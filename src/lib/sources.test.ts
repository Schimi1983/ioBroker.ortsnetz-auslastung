import { expect } from 'chai';
import { normalize, toBoolean, toNumber, unitFactor } from './sources';

describe('sources', () => {
    it('reads numbers and numeric text', () => {
        expect(toNumber(230.5)).to.equal(230.5);
        expect(toNumber('230,5')).to.equal(230.5);
        expect(toNumber(' 50.01 ')).to.equal(50.01);
        expect(toNumber('')).to.equal(null);
        expect(toNumber('abc')).to.equal(null);
        expect(toNumber(NaN)).to.equal(null);
        expect(toNumber(true)).to.equal(null);
    });

    it('reads switch values', () => {
        expect(toBoolean(true)).to.equal(true);
        expect(toBoolean(0)).to.equal(false);
        expect(toBoolean('on')).to.equal(true);
        expect(toBoolean('aus')).to.equal(false);
        expect(toBoolean('maybe')).to.equal(null);
        expect(toBoolean(2)).to.equal(null);
    });

    it('converts units', () => {
        expect(unitFactor('gridPower', 'kW')).to.equal(1000);
        expect(unitFactor('gridPower', 'W')).to.equal(1);
        expect(unitFactor('currentL1', 'mA')).to.equal(0.001);
        expect(unitFactor('powerFactor', '%')).to.equal(0.01);
        expect(unitFactor('pvForecast', 'Wh')).to.equal(0.001);
        expect(unitFactor('voltageL1', undefined)).to.equal(1);
    });

    it('treats -1 as not measured for voltages and currents', () => {
        expect(normalize('voltageL1', -1, 1)).to.equal(null);
        expect(normalize('currentL1', -1, 1)).to.equal(null);
        expect(normalize('gridPower', -1, 1)).to.equal(-1);
    });

    it('drops implausible voltages and frequencies', () => {
        expect(normalize('voltageL1', 0, 1)).to.equal(null);
        expect(normalize('voltageL1', 149, 1)).to.equal(null);
        expect(normalize('voltageL1', 234.7, 1)).to.equal(234.7);
        expect(normalize('frequency', 60.5, 1)).to.equal(null);
    });

    it('uses magnitudes for currents and power factor', () => {
        expect(normalize('currentL2', -3.2, 1)).to.equal(3.2);
        expect(normalize('powerFactor', -98, 0.01)).to.equal(0.98);
        expect(normalize('powerFactor', 1.5, 1)).to.equal(null);
    });
});
