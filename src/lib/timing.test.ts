import assert from 'node:assert/strict';
import { StatsCollector } from './statistics';
import { INTERVAL_MS, msUntilNextUpload, siteDataDue } from './timing';

describe('msUntilNextUpload', () => {
    const t0 = Date.parse('2026-12-09T12:00:00Z');

    it('waits for the offset after the current full 5 minutes, but never less than half an interval', () => {
        assert.equal(msUntilNextUpload(t0 + 10_000, 30_000), 20_000 + INTERVAL_MS);
        assert.equal(msUntilNextUpload(t0 + 2 * 60_000 + 30_000, 0), INTERVAL_MS / 2);
    });

    it('moves to the next 5 minutes when the offset has passed', () => {
        assert.equal(msUntilNextUpload(t0 + 3 * 60_000, 30_000), INTERVAL_MS - 3 * 60_000 + 30_000);
        assert.equal(msUntilNextUpload(t0 + 30_000, 30_000), INTERVAL_MS);
    });

    it('keeps at least 5 minutes after the previous upload', () => {
        // First upload 1 minute after a start at 12:01:10, offset 30 s: 12:05:30 would follow after 4:20.
        const start = t0 + 70_000;
        assert.equal(msUntilNextUpload(start + 2_000, 30_000, start), 4 * 60_000 + 18_000 + INTERVAL_MS);
        // Regular slot: upload started on time and took 2 s, the next slot follows exactly 5 minutes later.
        const slot = t0 + 30_000;
        assert.equal(msUntilNextUpload(slot + 2_000, 30_000, slot), INTERVAL_MS - 2_000);
        // The adapter passes the planned slot time, so a timer firing 1 ms late keeps the 5-minute rhythm.
        assert.equal(msUntilNextUpload(slot + 1 + 2_000, 30_000, slot), INTERVAL_MS - 2_001);
    });
});

describe('siteDataDue', () => {
    const t0 = Date.parse('2026-12-09T12:00:00Z');
    const hour = 60 * 60_000;

    it('is due after a start, once a day and after a long outage', () => {
        assert.equal(siteDataDue(t0, 0), true);
        assert.equal(siteDataDue(t0 + INTERVAL_MS, t0), false);
        assert.equal(siteDataDue(t0 + 24 * hour - 1, t0), false);
        assert.equal(siteDataDue(t0 + 24 * hour, t0), true);
        assert.equal(siteDataDue(t0 + 80 * hour, t0), true);
    });

    it('is due when the clock was set back', () => {
        assert.equal(siteDataDue(t0 - hour, t0), true);
    });
});

describe('StatsCollector', () => {
    it('needs two values and resets', () => {
        const c = new StatsCollector();
        c.add('voltageL1', 230);
        assert.equal(c.get('voltageL1'), null);
        c.add('voltageL1', 232);
        c.add('voltageL1', 228);
        assert.deepEqual(c.get('voltageL1'), { min: 228, max: 232, avg: 230, count: 3 });
        c.reset();
        assert.equal(c.get('voltageL1'), null);
    });
});
