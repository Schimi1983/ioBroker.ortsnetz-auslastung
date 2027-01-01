/**
 * The measurements the adapter can read from foreign states, and how a raw state value
 * becomes a value the API accepts.
 */

/** Every measurement a user can map to a foreign state. */
export type SourceKind =
    | 'voltageL1'
    | 'voltageL2'
    | 'voltageL3'
    | 'frequency'
    | 'currentL1'
    | 'currentL2'
    | 'currentL3'
    | 'gridPower'
    | 'apparentPower'
    | 'powerFactor'
    | 'batterySoc'
    | 'pvForecast'
    | 'emergencyPower';

/** All kinds in the order they appear in the settings. */
export const SOURCE_KINDS: readonly SourceKind[] = [
    'voltageL1',
    'voltageL2',
    'voltageL3',
    'frequency',
    'currentL1',
    'currentL2',
    'currentL3',
    'gridPower',
    'apparentPower',
    'powerFactor',
    'batterySoc',
    'pvForecast',
    'emergencyPower',
];

/** Kinds whose min/max/avg over the upload interval the API accepts. */
export const STATISTIC_KINDS = [
    'voltageL1',
    'voltageL2',
    'voltageL3',
    'frequency',
    'currentL1',
    'currentL2',
    'currentL3',
] as const satisfies readonly SourceKind[];

/** Unit the API expects for a kind, used to scale values of states that use a different unit. */
type BaseUnit = 'V' | 'Hz' | 'A' | 'W' | 'VA' | 'ratio' | '%' | 'kWh' | 'bool';

const BASE_UNIT: Record<SourceKind, BaseUnit> = {
    voltageL1: 'V',
    voltageL2: 'V',
    voltageL3: 'V',
    frequency: 'Hz',
    currentL1: 'A',
    currentL2: 'A',
    currentL3: 'A',
    gridPower: 'W',
    apparentPower: 'VA',
    powerFactor: 'ratio',
    batterySoc: '%',
    pvForecast: 'kWh',
    emergencyPower: 'bool',
};

/**
 * Factor that converts a value in the given state unit into the unit the API expects.
 * Unknown or missing units count as the expected unit, because most adapters do not set one.
 *
 * @param kind measurement
 * @param unit `common.unit` of the foreign state
 */
export function unitFactor(kind: SourceKind, unit: string | undefined): number {
    const u = (unit ?? '').trim().toLowerCase();
    switch (BASE_UNIT[kind]) {
        case 'V':
            return u === 'kv' ? 1000 : u === 'mv' ? 0.001 : 1;
        case 'Hz':
            return u === 'mhz' ? 0.001 : 1;
        case 'A':
            return u === 'ma' ? 0.001 : u === 'ka' ? 1000 : 1;
        case 'W':
            return u === 'kw' ? 1000 : u === 'mw' ? 1e6 : 1;
        case 'VA':
            return u === 'kva' ? 1000 : 1;
        case 'ratio':
            // Some meters report the power factor in percent (e.g. 98 %).
            return u === '%' ? 0.01 : 1;
        case 'kWh':
            return u === 'wh' ? 0.001 : u === 'mwh' ? 1000 : 1;
        default:
            return 1;
    }
}

/**
 * Turns a raw state value into a finite number. Accepts numbers and numeric strings with a decimal
 * comma or point, because several adapters store measurements as text.
 *
 * @param val raw state value
 */
export function toNumber(val: unknown): number | null {
    if (typeof val === 'number') {
        return Number.isFinite(val) ? val : null;
    }
    if (typeof val === 'string' && val.trim() !== '') {
        const n = Number(val.trim().replace(',', '.'));
        return Number.isFinite(n) ? n : null;
    }
    return null;
}

/**
 * Turns a raw state value into true/false, or null when the state does not tell.
 *
 * @param val raw state value
 */
export function toBoolean(val: unknown): boolean | null {
    if (typeof val === 'boolean') {
        return val;
    }
    if (typeof val === 'number') {
        return val === 1 ? true : val === 0 ? false : null;
    }
    if (typeof val === 'string') {
        const s = val.trim().toLowerCase();
        if (['true', 'on', '1', 'an', 'ein'].includes(s)) {
            return true;
        }
        if (['false', 'off', '0', 'aus'].includes(s)) {
            return false;
        }
    }
    return null;
}

/**
 * Lowest/highest plausible value per kind after unit conversion. Values outside count as "not measured".
 * Voltages use 150-300 V like the reference integrations of ortsnetz-auslastung.de: readings outside are
 * almost always a broken or disconnected meter and would distort the map. The API itself allows up to 500 V.
 */
const RANGE: Record<Exclude<SourceKind, 'emergencyPower'>, [number, number]> = {
    voltageL1: [150, 300],
    voltageL2: [150, 300],
    voltageL3: [150, 300],
    frequency: [45, 55],
    currentL1: [0, 10000],
    currentL2: [0, 10000],
    currentL3: [0, 10000],
    gridPower: [-1e7, 1e7],
    apparentPower: [0, 1e7],
    powerFactor: [0, 1],
    batterySoc: [0, 100],
    pvForecast: [0, 100000],
};

/**
 * Converts and checks one measurement. Returns null when the value is missing or implausible.
 * The value -1 counts as missing for voltages and currents: Tibber Pulse and others report -1 for a phase
 * their meter does not deliver, and the API uses -1 the same way.
 *
 * @param kind measurement
 * @param raw value already converted to a number
 * @param factor unit factor from {@link unitFactor}
 */
export function normalize(kind: Exclude<SourceKind, 'emergencyPower'>, raw: number, factor: number): number | null {
    const isPhase = kind.startsWith('voltage') || kind.startsWith('current');
    if (isPhase && raw === -1) {
        return null;
    }
    let v = raw * factor;
    if (kind.startsWith('current') || kind === 'powerFactor' || kind === 'apparentPower') {
        // Some meters sign currents/power factors by energy direction; the API wants magnitudes.
        v = Math.abs(v);
    }
    const [lo, hi] = RANGE[kind];
    return v >= lo && v <= hi ? v : null;
}
