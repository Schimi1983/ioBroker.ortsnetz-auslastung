/**
 * Reads the answer of POST /v1/measurements. Unknown fields are ignored and missing ones become null,
 * as API.md asks clients to do (older servers send no redispatch object).
 */

/** Traffic light values of the API. */
export type Light = 'green' | 'yellow' | 'red' | 'unavailable';

/** Storage recommendation values of the API. */
export type Recommendation = 'charge' | 'discharge' | 'none';

/** Parsed answer. */
export interface MeasurementResponse {
    status: { l1: Light | null; l2: Light | null; l3: Light | null; overall: Light | null };
    storageRecommendation: Recommendation | null;
    redispatch: {
        active: boolean | null;
        affectedUnits: number | null;
        activeMeasures: number | null;
        /** Time of the redispatch data snapshot in ms, or null. */
        dataUpdatedAt: number | null;
    };
}

const LIGHTS: readonly string[] = ['green', 'yellow', 'red', 'unavailable'];
const RECOMMENDATIONS: readonly string[] = ['charge', 'discharge', 'none'];

/**
 * Picks a value from a list of known values.
 *
 * @param v raw value
 * @param allowed known values
 */
function pick<T extends string>(v: unknown, allowed: readonly string[]): T | null {
    return typeof v === 'string' && allowed.includes(v) ? (v as T) : null;
}

/**
 * Returns a non-negative integer or null.
 *
 * @param v raw value
 */
function count(v: unknown): number | null {
    return typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null;
}

/**
 * Returns a record or an empty one.
 *
 * @param v raw value
 */
function obj(v: unknown): Record<string, unknown> {
    return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

/**
 * Parses the body of a 202 answer.
 *
 * @param body parsed JSON body (any shape)
 */
export function parseResponse(body: unknown): MeasurementResponse {
    const b = obj(body);
    const s = obj(b.status);
    const rd = obj(b.redispatch);
    const updated = typeof rd.data_updated_at === 'string' ? Date.parse(rd.data_updated_at) : NaN;
    return {
        status: {
            l1: pick<Light>(s.l1, LIGHTS),
            l2: pick<Light>(s.l2, LIGHTS),
            l3: pick<Light>(s.l3, LIGHTS),
            overall: pick<Light>(s.overall, LIGHTS),
        },
        storageRecommendation: pick<Recommendation>(b.storage_recommendation, RECOMMENDATIONS),
        redispatch: {
            active: typeof rd.active === 'boolean' ? rd.active : null,
            affectedUnits: count(rd.affected_units),
            activeMeasures: count(rd.active_measures),
            dataUpdatedAt: Number.isFinite(updated) ? updated : null,
        },
    };
}

/**
 * Short, readable reason of an error answer (FastAPI-style `detail` or plain text).
 *
 * @param status HTTP status
 * @param body response text
 */
export function errorText(status: number, body: string): string {
    let detail = body.trim();
    try {
        const j = obj(JSON.parse(body));
        if (typeof j.detail === 'string') {
            detail = j.detail;
        } else if (Array.isArray(j.detail)) {
            detail = j.detail
                .map(d => {
                    const o = obj(d);
                    const loc = Array.isArray(o.loc) ? o.loc.filter(x => x !== 'body').join('.') : '';
                    return `${loc ? `${loc}: ` : ''}${typeof o.msg === 'string' ? o.msg : JSON.stringify(d)}`;
                })
                .join('; ');
        } else if (typeof j.message === 'string') {
            detail = j.message;
        }
    } catch {
        // not JSON - keep the text
    }
    return `HTTP ${status}${detail ? `: ${detail.slice(0, 300)}` : ''}`;
}
