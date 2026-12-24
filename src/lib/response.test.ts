import assert from 'node:assert/strict';
import { errorText, parseResponse } from './response';

describe('parseResponse', () => {
    it('reads the full answer of API.md', () => {
        const r = parseResponse({
            accepted: true,
            created: true,
            status: { l1: 'green', l2: 'yellow', l3: 'unavailable', overall: 'yellow' },
            storage_recommendation: 'charge',
            redispatch: {
                active: true,
                affected_units: 3,
                active_measures: 2,
                data_updated_at: '2026-10-19T12:00:00Z',
            },
        });
        assert.deepEqual(r.status, { l1: 'green', l2: 'yellow', l3: 'unavailable', overall: 'yellow' });
        assert.equal(r.storageRecommendation, 'charge');
        assert.deepEqual(r.redispatch, {
            active: true,
            affectedUnits: 3,
            activeMeasures: 2,
            dataUpdatedAt: Date.parse('2026-10-19T12:00:00Z'),
        });
    });

    it('accepts older servers without redispatch and unknown values', () => {
        const r = parseResponse({ status: { overall: 'purple' } });
        assert.equal(r.status.overall, null);
        assert.equal(r.storageRecommendation, null);
        assert.deepEqual(r.redispatch, {
            active: null,
            affectedUnits: null,
            activeMeasures: null,
            dataUpdatedAt: null,
        });
    });

    it('copes with no body at all', () => {
        assert.equal(parseResponse(null).status.overall, null);
    });
});

describe('errorText', () => {
    it('shows validation details', () => {
        const t = errorText(422, JSON.stringify({ detail: [{ loc: ['body', 'pv_forecast_kwh'], msg: 'too high' }] }));
        assert.equal(t, 'HTTP 422: pv_forecast_kwh: too high');
    });

    it('shows plain text and plain detail', () => {
        assert.equal(errorText(403, '{"detail":"location blocked"}'), 'HTTP 403: location blocked');
        assert.equal(errorText(500, 'Internal Server Error'), 'HTTP 500: Internal Server Error');
        assert.equal(errorText(502, ''), 'HTTP 502');
    });
});
