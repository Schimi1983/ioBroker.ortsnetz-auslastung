import assert from 'node:assert/strict';
import { normalize, toBoolean, toNumber, unitFactor } from './sources';

describe('sources', () => {
    it('reads numbers and numeric text', () => {
        assert.equal(toNumber(230.5), 230.5);
        assert.equal(toNumber('230,5'), 230.5);
        assert.equal(toNumber(' 50.01 '), 50.01);
        assert.equal(toNumber(''), null);
        assert.equal(toNumber('abc'), null);
        assert.equal(toNumber(NaN), null);
        assert.equal(toNumber(true), null);
    });

    it('reads switch values', () => {
        assert.equal(toBoolean(true), true);
        assert.equal(toBoolean(0), false);
        assert.equal(toBoolean('on'), true);
        assert.equal(toBoolean('aus'), false);
        assert.equal(toBoolean('maybe'), null);
        assert.equal(toBoolean(2), null);
    });

    it('converts units', () => {
        assert.equal(unitFactor('gridPower', 'kW'), 1000);
        assert.equal(unitFactor('gridPower', 'W'), 1);
        assert.equal(unitFactor('currentL1', 'mA'), 0.001);
        assert.equal(unitFactor('powerFactor', '%'), 0.01);
        assert.equal(unitFactor('pvForecast', 'Wh'), 0.001);
        assert.equal(unitFactor('voltageL1', undefined), 1);
    });

    it('treats -1 as not measured for voltages and currents', () => {
        assert.equal(normalize('voltageL1', -1, 1), null);
        assert.equal(normalize('currentL1', -1, 1), null);
        assert.equal(normalize('gridPower', -1, 1), -1);
    });

    it('drops implausible voltages and frequencies', () => {
        assert.equal(normalize('voltageL1', 0, 1), null);
        assert.equal(normalize('voltageL1', 149, 1), null);
        assert.equal(normalize('voltageL1', 234.7, 1), 234.7);
        assert.equal(normalize('frequency', 60.5, 1), null);
    });

    it('uses magnitudes for currents and power factor', () => {
        assert.equal(normalize('currentL2', -3.2, 1), 3.2);
        assert.equal(normalize('powerFactor', -98, 0.01), 0.98);
        assert.equal(normalize('powerFactor', 1.5, 1), null);
    });
});
