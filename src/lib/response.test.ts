import { expect } from 'chai';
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
        expect(r.status).to.deep.equal({ l1: 'green', l2: 'yellow', l3: 'unavailable', overall: 'yellow' });
        expect(r.storageRecommendation).to.equal('charge');
        expect(r.redispatch).to.deep.equal({
            active: true,
            affectedUnits: 3,
            activeMeasures: 2,
            dataUpdatedAt: Date.parse('2026-10-19T12:00:00Z'),
        });
    });

    it('accepts older servers without redispatch and unknown values', () => {
        const r = parseResponse({ status: { overall: 'purple' } });
        expect(r.status.overall).to.equal(null);
        expect(r.storageRecommendation).to.equal(null);
        expect(r.redispatch).to.deep.equal({
            active: null,
            affectedUnits: null,
            activeMeasures: null,
            dataUpdatedAt: null,
        });
    });

    it('copes with no body at all', () => {
        expect(parseResponse(null).status.overall).to.equal(null);
    });
});

describe('errorText', () => {
    it('shows validation details', () => {
        const t = errorText(422, JSON.stringify({ detail: [{ loc: ['body', 'pv_forecast_kwh'], msg: 'too high' }] }));
        expect(t).to.equal('HTTP 422: pv_forecast_kwh: too high');
    });

    it('shows plain text and plain detail', () => {
        expect(errorText(403, '{"detail":"location blocked"}')).to.equal('HTTP 403: location blocked');
        expect(errorText(500, 'Internal Server Error')).to.equal('HTTP 500: Internal Server Error');
        expect(errorText(502, '')).to.equal('HTTP 502');
    });
});
