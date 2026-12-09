import { expect } from 'chai';
import { StatsCollector } from './statistics';
import { INTERVAL_MS, msUntilNextUpload } from './timing';

describe('msUntilNextUpload', () => {
    const t0 = Date.parse('2026-12-09T12:00:00Z');

    it('waits for the offset after the current full 5 minutes, but never less than half an interval', () => {
        expect(msUntilNextUpload(t0 + 10_000, 30_000)).to.equal(20_000 + INTERVAL_MS);
        expect(msUntilNextUpload(t0 + 2 * 60_000 + 30_000, 0)).to.equal(INTERVAL_MS / 2);
    });

    it('moves to the next 5 minutes when the offset has passed', () => {
        expect(msUntilNextUpload(t0 + 3 * 60_000, 30_000)).to.equal(INTERVAL_MS - 3 * 60_000 + 30_000);
        expect(msUntilNextUpload(t0 + 30_000, 30_000)).to.equal(INTERVAL_MS);
    });
});

describe('StatsCollector', () => {
    it('needs two values and resets', () => {
        const c = new StatsCollector();
        c.add('voltageL1', 230);
        expect(c.get('voltageL1')).to.equal(null);
        c.add('voltageL1', 232);
        c.add('voltageL1', 228);
        expect(c.get('voltageL1')).to.deep.equal({ min: 228, max: 232, avg: 230, count: 3 });
        c.reset();
        expect(c.get('voltageL1')).to.equal(null);
    });
});
