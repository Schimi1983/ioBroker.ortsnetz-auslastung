import { expect } from 'chai';
import { native } from '../../io-package.json';
import { parseSettings } from './settings';

const base = (): Record<string, unknown> => ({ ...native });

describe('parseSettings', () => {
    it('reports a missing voltage with the defaults', () => {
        const s = parseSettings(base());
        expect(s.problems.map(p => p.key)).to.deep.equal(['noVoltageConfigured']);
        expect(s.useSystemLocation).to.equal(true);
        expect(s.coordinateDecimals).to.equal(4);
        expect(s.maxAgeMs).to.equal(600_000);
        expect(s.sendStatistics).to.equal(true);
    });

    it('collects the configured data points', () => {
        const s = parseSettings({ ...base(), voltageL1: ' tibberlink.0.LocalPulse.0.Voltage_L1 ', frequency: 'x.0.f' });
        expect(s.sources).to.deep.equal({ voltageL1: 'tibberlink.0.LocalPulse.0.Voltage_L1', frequency: 'x.0.f' });
        expect(s.problems).to.deep.equal([]);
    });

    it('checks an own location', () => {
        const s = parseSettings({
            ...base(),
            voltageL1: 'a',
            useSystemLocation: false,
            latitude: 95,
            longitude: '6,4',
        });
        expect(s.problems.map(p => p.key)).to.deep.equal(['badLatitude']);
        expect(s.longitude).to.equal(6.4);
    });

    it('checks PV size and battery capacity', () => {
        const s = parseSettings({
            ...base(),
            voltageL1: 'a',
            plantCapacityKwp: 0,
            batteryCapacityKwh: 200,
            pvForecast: 'pvforecast.0.summary.energy.today',
        });
        expect(s.problems.map(p => p.key)).to.deep.equal([
            'badPlantCapacity',
            'badBatteryCapacity',
            'forecastNeedsPlantCapacity',
        ]);
        expect(s.site.plantCapacityKwp).to.equal(null);
        expect(s.site.batteryCapacityKwh).to.equal(null);
    });

    it('keeps a battery capacity of 0 (valid for the API)', () => {
        expect(parseSettings({ ...base(), batteryCapacityKwh: 0 }).site.batteryCapacityKwh).to.equal(0);
        expect(parseSettings({ ...base(), batteryCapacityKwh: '' }).site.batteryCapacityKwh).to.equal(null);
    });

    it('falls back to sane values', () => {
        const s = parseSettings({ ...base(), coordinateDecimals: 7, maxAgeMin: 0 });
        expect(s.coordinateDecimals).to.equal(4);
        expect(s.maxAgeMs).to.equal(600_000);
    });
});
