import assert from 'node:assert/strict';
import { findVoltageCandidates } from './discovery';

describe('findVoltageCandidates', () => {
    it('prefers a Tibber Pulse over Shellys and finds all phases', () => {
        const c = findVoltageCandidates([
            'shelly.0.SHEM-3#8CAAB5619A05#1.Emeter0.Voltage',
            'shelly.0.SHEM-3#8CAAB5619A05#1.Emeter1.Voltage',
            'shelly.0.SHEM-3#8CAAB5619A05#1.Emeter2.Voltage',
            'shelly.0.SHEM-3#8CAAB5619A05#1.Total.Voltage',
            'shelly.0.shellyplugsg3#d0cf13daf7f0#1.Relay0.Voltage',
            'tibberlink.0.LocalPulse.0.Voltage_L1',
            'tibberlink.0.LocalPulse.0.Voltage_L2',
            'tibberlink.0.LocalPulse.0.Voltage_L3',
        ]);
        assert.equal(c.length, 2);
        assert.deepEqual(c[0], {
            label: 'Tibber Pulse (tibberlink.0.LocalPulse.0)',
            voltageL1: 'tibberlink.0.LocalPulse.0.Voltage_L1',
            voltageL2: 'tibberlink.0.LocalPulse.0.Voltage_L2',
            voltageL3: 'tibberlink.0.LocalPulse.0.Voltage_L3',
            phases: 3,
        });
        assert.equal(c[1].voltageL2, 'shelly.0.SHEM-3#8CAAB5619A05#1.Emeter1.Voltage');
    });

    it('maps reading heads and Shelly Gen3 phases', () => {
        const c = findVoltageCandidates([
            'shelly.0.shelly3em63g3#d885ac0cac5c#1.EM0.VoltageA',
            'shelly.0.shelly3em63g3#d885ac0cac5c#1.EM0.VoltageC',
            'smartmeter.0.1-0:32_7_0__255.value',
            'smartmeter.0.1-0:52_7_0__255.value',
            'smartmeter.0.1-0:72_7_0__255.value',
        ]);
        assert.partialDeepStrictEqual(c[0], {
            label: 'Smartmeter (smartmeter.0)',
            voltageL3: 'smartmeter.0.1-0:72_7_0__255.value',
            phases: 3,
        });
        assert.partialDeepStrictEqual(c[1], {
            label: 'Shelly (shelly.0.shelly3em63g3#d885ac0cac5c#1)',
            voltageL2: '',
            phases: 2,
        });
    });

    it('finds nothing in unrelated objects', () => {
        assert.deepEqual(findVoltageCandidates(['opendtu.0.112183217842.ac.phase_1.voltage']), []);
    });
});
