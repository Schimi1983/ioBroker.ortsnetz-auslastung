/**
 * Finds the voltage data points of common meters, so beginners do not have to search the object tree.
 */

/** Voltage data points of one meter. */
export interface VoltageCandidate {
    /** Readable name for the result message, e.g. "Tibber Pulse (tibberlink.0)". */
    label: string;
    voltageL1: string;
    voltageL2: string;
    voltageL3: string;
    /** Number of phases found (1-3). */
    phases: number;
}

/** A known way how adapters name the phase voltages. Lower rank = more likely the house connection. */
interface Pattern {
    rank: number;
    regex: RegExp;
    /** Phase number (1-3) from the captured phase part. */
    phase: (p: string) => number;
    label: (group: string) => string;
}

const PATTERNS: Pattern[] = [
    {
        // Tibber Pulse reads the meter at the house connection itself.
        rank: 0,
        regex: /^(tibberlink\.\d+\.LocalPulse\.\d+)\.Voltage_L([123])$/,
        phase: p => Number(p),
        label: g => `Tibber Pulse (${g})`,
    },
    {
        // Reading head on the meter, OBIS 1-0:32.7.0 / 52.7.0 / 72.7.0.
        rank: 1,
        regex: /^(smartmeter\.\d+)\..*1-0:([357])2_7_0__255\.value$/,
        phase: p => ({ 3: 1, 5: 2, 7: 3 })[p] ?? 0,
        label: g => `Smartmeter (${g})`,
    },
    {
        // Shelly Pro 3EM / 3EM-63 Gen3: EM0.VoltageA/B/C.
        rank: 2,
        regex: /^(shelly\.\d+\.[^.]+\.EM\d*)\.Voltage([ABC])$/,
        phase: p => ({ A: 1, B: 2, C: 3 })[p] ?? 0,
        label: g => `Shelly (${g.split('.').slice(0, 3).join('.')})`,
    },
    {
        // Shelly 3EM Gen1: Emeter0/1/2.Voltage.
        rank: 2,
        regex: /^(shelly\.\d+\.[^.]+)\.Emeter([012])\.Voltage$/,
        phase: p => Number(p) + 1,
        label: g => `Shelly (${g})`,
    },
];

/** Object id patterns to load for {@link findVoltageCandidates}. */
export const DISCOVERY_PATTERNS = ['tibberlink.*.Voltage_L*', 'smartmeter.*_7_0__255.value', 'shelly.*.Voltage*'];

/**
 * Groups voltage data points into meters, best first: meters at the house connection before Shellys
 * (a Shelly may sit on a single circuit), complete three-phase meters before partial ones.
 *
 * @param ids ids of existing state objects
 */
export function findVoltageCandidates(ids: string[]): VoltageCandidate[] {
    const groups = new Map<string, { rank: number; label: string; phases: Record<number, string> }>();
    for (const id of ids) {
        for (const p of PATTERNS) {
            const m = p.regex.exec(id);
            if (!m?.[1] || !m[2]) {
                continue;
            }
            const phase = p.phase(m[2]);
            if (phase < 1 || phase > 3) {
                continue;
            }
            const g = groups.get(m[1]) ?? { rank: p.rank, label: p.label(m[1]), phases: {} };
            g.phases[phase] = id;
            groups.set(m[1], g);
            break;
        }
    }
    return [...groups.values()]
        .map(g => ({
            rank: g.rank,
            label: g.label,
            voltageL1: g.phases[1] ?? '',
            voltageL2: g.phases[2] ?? '',
            voltageL3: g.phases[3] ?? '',
            phases: Object.keys(g.phases).length,
        }))
        .sort((a, b) => a.rank - b.rank || b.phases - a.phases || a.label.localeCompare(b.label))
        .map(({ rank: _rank, ...c }) => c);
}
