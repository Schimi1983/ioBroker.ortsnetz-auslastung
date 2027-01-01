import assert from 'node:assert/strict';
import { native } from '../../io-package.json';
import { parseSettings } from './settings';

const base = (): Record<string, unknown> => ({ ...native });

describe('parseSettings', () => {
    it('reports a missing voltage with the defaults', () => {
        const s = parseSettings(base());
        assert.deepEqual(
            s.problems.map(p => p.key),
            ['noVoltageConfigured'],
        );
        assert.equal(s.useSystemLocation, true);
        assert.equal(s.coordinateDecimals, 4);
        assert.equal(s.maxAgeMs, 600_000);
        assert.equal(s.sendStatistics, true);
        assert.equal(s.publishEnergyData, true);
    });

    it('publishes battery and grid data only when the option is set', () => {
        assert.equal(parseSettings({ ...base(), publishEnergyData: false }).publishEnergyData, false);
        assert.equal(parseSettings({ ...base(), publishEnergyData: undefined }).publishEnergyData, false);
    });

    it('collects the configured data points', () => {
        const s = parseSettings({ ...base(), voltageL1: ' tibberlink.0.LocalPulse.0.Voltage_L1 ', frequency: 'x.0.f' });
        assert.deepEqual(s.sources, { voltageL1: 'tibberlink.0.LocalPulse.0.Voltage_L1', frequency: 'x.0.f' });
        assert.deepEqual(s.problems, []);
    });

    it('removes a dot typed at the end of a data point', () => {
        const s = parseSettings({
            ...base(),
            voltageL1: 'sourceanalytix.0.voltage. ',
            voltageL2: 'x.0.l2 ..',
            gridPower: '.',
        });
        assert.deepEqual(s.sources, { voltageL1: 'sourceanalytix.0.voltage', voltageL2: 'x.0.l2' });
    });

    it('checks an own location', () => {
        const s = parseSettings({
            ...base(),
            voltageL1: 'a',
            useSystemLocation: false,
            latitude: 95,
            longitude: '6,4',
        });
        assert.deepEqual(
            s.problems.map(p => p.key),
            ['badLatitude'],
        );
        assert.equal(s.longitude, 6.4);
    });

    it('checks PV size and battery capacity', () => {
        const s = parseSettings({
            ...base(),
            voltageL1: 'a',
            plantCapacityKwp: 0,
            batteryCapacityKwh: 200,
            pvForecast: 'pvforecast.0.summary.energy.today',
        });
        assert.deepEqual(
            s.problems.map(p => p.key),
            ['badPlantCapacity', 'badBatteryCapacity', 'forecastNeedsPlantCapacity'],
        );
        assert.equal(s.site.plantCapacityKwp, null);
        assert.equal(s.site.batteryCapacityKwh, null);
    });

    it('keeps a battery capacity of 0 (valid for the API)', () => {
        assert.equal(parseSettings({ ...base(), batteryCapacityKwh: 0 }).site.batteryCapacityKwh, 0);
        assert.equal(parseSettings({ ...base(), batteryCapacityKwh: '' }).site.batteryCapacityKwh, null);
    });

    it('falls back to sane values', () => {
        const s = parseSettings({ ...base(), coordinateDecimals: 7, maxAgeMin: 0 });
        assert.equal(s.coordinateDecimals, 4);
        assert.equal(s.maxAgeMs, 600_000);
    });
});
