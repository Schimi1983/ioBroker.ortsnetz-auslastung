import { expect } from 'chai';
import { buildPayload, parseSiteData, type PayloadInput, type Readings } from './payload';

const NONE: Readings = {
    voltageL1: null,
    voltageL2: null,
    voltageL3: null,
    frequency: null,
    currentL1: null,
    currentL2: null,
    currentL3: null,
    gridPower: null,
    apparentPower: null,
    powerFactor: null,
    batterySoc: null,
    pvForecast: null,
    emergencyPower: null,
};

/**
 * Test input with the given readings.
 *
 * @param readings measured values
 * @param extra other fields to override
 */
function input(readings: Partial<Readings>, extra: Partial<PayloadInput> = {}): PayloadInput {
    return {
        observedAt: new Date('2026-12-09T12:00:00Z'),
        latitude: 51.257342602689604,
        longitude: 6.403135657310487,
        coordinateDecimals: 4,
        readings: { ...NONE, ...readings },
        stats: {},
        site: null,
        previousSite: null,
        plantCapacityKwp: null,
        integrationVersion: 'iobroker-0.0.1',
        ...extra,
    };
}

describe('buildPayload', () => {
    it('sends nothing without any voltage', () => {
        const r = buildPayload(input({ frequency: 50 }));
        expect(r.payload).to.equal(null);
    });

    it('builds the required fields and rounds the location', () => {
        const p = buildPayload(input({ voltageL1: 234.71, voltageL2: 236.2, voltageL3: 235 })).payload!;
        expect(p).to.include({
            observed_at: '2026-12-09T12:00:00.000Z',
            latitude: 51.2573,
            longitude: 6.4031,
            l1_v: 234.71,
            l2_v: 236.2,
            l3_v: 235,
            integration_version: 'iobroker-0.0.1',
        });
    });

    it('sends the consent for public energy data with every measurement, off by default', () => {
        expect(buildPayload(input({ voltageL1: 230 })).payload!.publish_energy_data).to.equal(false);
        const p = buildPayload(input({ voltageL1: 230 }, { publishEnergyData: true })).payload!;
        expect(p.publish_energy_data).to.equal(true);
    });

    it('marks missing phases with -1 (single-phase measurement)', () => {
        const p = buildPayload(input({ voltageL2: 231 })).payload!;
        expect([p.l1_v, p.l2_v, p.l3_v]).to.deep.equal([-1, 231, -1]);
    });

    it('allows an emergency state without voltage', () => {
        const p = buildPayload(input({ emergencyPower: true })).payload!;
        expect(p.emergency_power_active).to.equal(true);
        expect([p.l1_v, p.l2_v, p.l3_v]).to.deep.equal([-1, -1, -1]);
    });

    it('sends nothing without voltage when emergency power is not active (broken meter)', () => {
        const r = buildPayload(input({ emergencyPower: false }));
        expect(r.payload).to.equal(null);
    });

    it('adds min/max/avg only for measured phases and keeps min <= avg <= max', () => {
        const s = { min: 229.994, max: 231.006, avg: 230.4999, count: 5 };
        const p = buildPayload(
            input(
                { voltageL1: 230, frequency: 50.01 },
                {
                    stats: {
                        voltageL1: s,
                        voltageL2: s,
                        frequency: { min: 49.98, max: 50.03, avg: 50.0049, count: 3 },
                    },
                },
            ),
        ).payload!;
        expect(p).to.include({ l1_v_min: 229.99, l1_v_max: 231.01, l1_v_avg: 230.5 });
        expect(p).not.to.have.property('l2_v_min');
        expect(p).to.include({ grid_frequency_hz: 50.01, grid_frequency_hz_min: 49.98, grid_frequency_hz_avg: 50.005 });
        expect((p.l1_v_min as number) <= (p.l1_v_avg as number)).to.equal(true);
        expect((p.l1_v_avg as number) <= (p.l1_v_max as number)).to.equal(true);
    });

    it('sends optional dynamic values', () => {
        const p = buildPayload(
            input({
                voltageL1: 230,
                currentL1: 1.234,
                currentL3: 0.95,
                gridPower: -3515.04,
                apparentPower: 4000,
                powerFactor: 0.9876,
                batterySoc: 62.55,
            }),
        ).payload!;
        expect(p).to.include({
            l1_a: 1.23,
            l3_a: 0.95,
            grid_power_w: -3515,
            apparent_power_va: 4000,
            power_factor: 0.988,
            battery_soc_percent: 62.6,
        });
        expect(p).not.to.have.property('l2_a');
    });

    it('leaves out the power factor when the apparent power is 0', () => {
        const r = buildPayload(input({ voltageL1: 230, apparentPower: 0, powerFactor: 0.9 }));
        expect(r.payload).not.to.have.property('power_factor');
        expect(r.notes).to.include('powerFactorWithoutApparentPower');
    });

    it('sends the PV forecast only with a known PV size and within 10 kWh/kWp', () => {
        expect(buildPayload(input({ voltageL1: 230, pvForecast: 20 })).notes).to.include(
            'forecastWithoutPlantCapacity',
        );
        expect(buildPayload(input({ voltageL1: 230, pvForecast: 160 }, { plantCapacityKwp: 15.2 })).notes).to.include(
            'forecastTooHigh',
        );
        expect(
            buildPayload(input({ voltageL1: 230, pvForecast: 2.781 }, { plantCapacityKwp: 15.2 })).payload,
        ).to.include({
            pv_forecast_kwh: 2.78,
        });
    });

    it('adds the site data only when asked to', () => {
        const site = { plantCapacityKwp: 15.2, batteryCapacityKwh: 0, smartmeterModel: 'Iskra MT 631' };
        expect(buildPayload(input({ voltageL1: 230 })).payload).not.to.have.property('plant_capacity_kwp');
        expect(buildPayload(input({ voltageL1: 230 }, { site })).payload).to.include({
            plant_capacity_kwp: 15.2,
            battery_capacity: 0,
            smartmeter_model: 'Iskra MT 631',
        });
    });

    it('deletes site data that was sent before and is empty now', () => {
        const prev = { plantCapacityKwp: 15.2, batteryCapacityKwh: 8.04, smartmeterModel: 'Iskra MT 691' };
        const site = { plantCapacityKwp: null, batteryCapacityKwh: null, smartmeterModel: '' };
        const r = buildPayload(input({ voltageL1: 230, pvForecast: 2 }, { site, previousSite: prev }));
        expect(r.payload).to.include({ plant_capacity_kwp: null, battery_capacity: null, smartmeter_model: null });
        expect(r.payload).not.to.have.property('pv_forecast_kwh');
    });

    it('sends no null when nothing was sent before or the site data is not due', () => {
        const site = { plantCapacityKwp: null, batteryCapacityKwh: null, smartmeterModel: '' };
        const p1 = buildPayload(input({ voltageL1: 230 }, { site, previousSite: null })).payload!;
        expect(p1).not.to.have.any.keys('plant_capacity_kwp', 'battery_capacity', 'smartmeter_model');
        const prev = { plantCapacityKwp: 15.2, batteryCapacityKwh: null, smartmeterModel: '' };
        const p2 = buildPayload(input({ voltageL1: 230 }, { site: null, previousSite: prev })).payload!;
        expect(p2).not.to.have.property('plant_capacity_kwp');
    });

    it('reads stored site data', () => {
        expect(parseSiteData('{"plantCapacityKwp":15.2,"smartmeterModel":"x"}')).to.deep.equal({
            plantCapacityKwp: 15.2,
            batteryCapacityKwh: null,
            smartmeterModel: 'x',
        });
        expect(parseSiteData('')).to.equal(null);
        expect(parseSiteData('{broken')).to.equal(null);
    });

    it('limits the integration version to 32 characters', () => {
        const p = buildPayload(input({ voltageL1: 230 }, { integrationVersion: 'x'.repeat(40) })).payload!;
        expect((p.integration_version as string).length).to.equal(32);
    });
});
