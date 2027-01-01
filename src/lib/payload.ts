/**
 * Builds the request body for POST /v1/measurements of ortsnetz-auslastung.de.
 * Field names, ranges and rules follow API.md of
 * https://github.com/thomaslehmann1234/datenerfassung-ortsnetz-auslastung (state of 2027-01-01).
 */
import type { STATISTIC_KINDS } from './sources';
import type { Stats } from './statistics';

/** Request body. Optional fields are left out when they are not measured. */
export interface MeasurementPayload {
    observed_at: string;
    latitude: number;
    longitude: number;
    l1_v: number;
    l2_v: number;
    l3_v: number;
    [field: string]: string | number | boolean | null;
}

/** Current values in API units; null = not configured, too old or implausible. */
export interface Readings {
    voltageL1: number | null;
    voltageL2: number | null;
    voltageL3: number | null;
    frequency: number | null;
    currentL1: number | null;
    currentL2: number | null;
    currentL3: number | null;
    gridPower: number | null;
    apparentPower: number | null;
    powerFactor: number | null;
    batterySoc: number | null;
    pvForecast: number | null;
    emergencyPower: boolean | null;
}

/** Site data the server stores; sent after a start and once a day, see API.md "Statische Standortangaben". */
export interface SiteData {
    plantCapacityKwp: number | null;
    batteryCapacityKwh: number | null;
    smartmeterModel: string;
}

/** Everything needed for one request. */
export interface PayloadInput {
    observedAt: Date;
    latitude: number;
    longitude: number;
    coordinateDecimals: number;
    readings: Readings;
    /** Min/max/avg since the last request; empty when switched off. */
    stats: Partial<Record<(typeof STATISTIC_KINDS)[number], Stats | null>>;
    /** Site data; only set when it should be (re)sent with this request. */
    site: SiteData | null;
    /**
     * Site data of the last accepted request, or null when unknown. A value set there but empty now is
     * deleted on the server with an explicit null (API.md, "Statische Standortangaben").
     */
    previousSite: SiteData | null;
    /** Configured PV size, needed to check the forecast limit even when the site data is not sent. */
    plantCapacityKwp: number | null;
    /**
     * Show battery capacity, state of charge and grid power publicly at the measuring point (API.md,
     * "Optionale Veröffentlichung von Batterie- und Netzdaten"). Sent with every request: true keeps the
     * consent for this measurement, false revokes it (a no-op when it was never given).
     */
    publishEnergyData?: boolean;
    integrationVersion: string;
}

/** Result of {@link buildPayload}. */
export interface PayloadResult {
    /** Body to send, or null when nothing may be sent. */
    payload: MeasurementPayload | null;
    /** Values left out on purpose, as short notes for the log. */
    notes: string[];
}

/** Maximum PV forecast per kWp and day accepted by the server; above it the whole request fails (HTTP 422). */
export const MAX_FORECAST_KWH_PER_KWP = 10;

/**
 * Reads stored site data (JSON of {@link SiteData}); anything else counts as unknown.
 *
 * @param json stored text
 */
export function parseSiteData(json: unknown): SiteData | null {
    if (typeof json !== 'string' || !json) {
        return null;
    }
    try {
        const o = JSON.parse(json) as Partial<SiteData>;
        return {
            plantCapacityKwp: typeof o.plantCapacityKwp === 'number' ? o.plantCapacityKwp : null,
            batteryCapacityKwh: typeof o.batteryCapacityKwh === 'number' ? o.batteryCapacityKwh : null,
            smartmeterModel: typeof o.smartmeterModel === 'string' ? o.smartmeterModel : '',
        };
    } catch {
        return null;
    }
}

/** Maximum usable battery capacity accepted by the server. */
export const MAX_BATTERY_CAPACITY_KWH = 150;

/**
 * Rounds to a fixed number of decimals.
 *
 * @param v value
 * @param decimals decimals
 */
export function round(v: number, decimals: number): number {
    const f = 10 ** decimals;
    return Math.round(v * f) / f;
}

/**
 * Adds _min/_max/_avg of one measurement. The average of equal values can be a tiny bit below or above them
 * (floating point), and rounding turns that into a full step. API.md rejects the measurement (HTTP 422) unless
 * min <= avg <= max, so the rounded average is kept within the rounded limits.
 *
 * @param p payload
 * @param field base field name, e.g. l1_v
 * @param s statistics or null
 * @param decimals decimals
 */
function addStats(p: MeasurementPayload, field: string, s: Stats | null | undefined, decimals: number): void {
    if (!s) {
        return;
    }
    const min = round(s.min, decimals);
    const max = round(s.max, decimals);
    p[`${field}_min`] = min;
    p[`${field}_max`] = max;
    p[`${field}_avg`] = Math.min(max, Math.max(min, round(s.avg, decimals)));
}

/**
 * Builds the request body.
 *
 * @param input values and settings
 */
export function buildPayload(input: PayloadInput): PayloadResult {
    const r = input.readings;
    const notes: string[] = [];
    const phases = [r.voltageL1, r.voltageL2, r.voltageL3];

    // API.md: at least one voltage must be valid, unless emergency power is active (then -1 marks the outage).
    // Without voltage and without active emergency power the meter is broken; that must not look like success.
    if (phases.every(v => v === null) && r.emergencyPower !== true) {
        return { payload: null, notes };
    }

    const p: MeasurementPayload = {
        observed_at: input.observedAt.toISOString(),
        latitude: round(input.latitude, input.coordinateDecimals),
        longitude: round(input.longitude, input.coordinateDecimals),
        l1_v: r.voltageL1 === null ? -1 : round(r.voltageL1, 2),
        l2_v: r.voltageL2 === null ? -1 : round(r.voltageL2, 2),
        l3_v: r.voltageL3 === null ? -1 : round(r.voltageL3, 2),
    };

    if (r.voltageL1 !== null) {
        addStats(p, 'l1_v', input.stats.voltageL1, 2);
    }
    if (r.voltageL2 !== null) {
        addStats(p, 'l2_v', input.stats.voltageL2, 2);
    }
    if (r.voltageL3 !== null) {
        addStats(p, 'l3_v', input.stats.voltageL3, 2);
    }
    if (r.frequency !== null) {
        p.grid_frequency_hz = round(r.frequency, 3);
        addStats(p, 'grid_frequency_hz', input.stats.frequency, 3);
    }

    if (r.currentL1 !== null) {
        p.l1_a = round(r.currentL1, 2);
        addStats(p, 'l1_a', input.stats.currentL1, 2);
    }
    if (r.currentL2 !== null) {
        p.l2_a = round(r.currentL2, 2);
        addStats(p, 'l2_a', input.stats.currentL2, 2);
    }
    if (r.currentL3 !== null) {
        p.l3_a = round(r.currentL3, 2);
        addStats(p, 'l3_a', input.stats.currentL3, 2);
    }
    if (r.gridPower !== null) {
        p.grid_power_w = round(r.gridPower, 1);
    }
    if (r.apparentPower !== null) {
        p.apparent_power_va = round(r.apparentPower, 1);
    }
    if (r.powerFactor !== null) {
        // API.md: a power factor together with an apparent power of 0 is rejected with HTTP 422.
        if (p.apparent_power_va === 0) {
            notes.push('powerFactorWithoutApparentPower');
        } else {
            p.power_factor = round(r.powerFactor, 3);
        }
    }
    if (r.batterySoc !== null) {
        p.battery_soc_percent = round(r.batterySoc, 1);
    }
    if (r.pvForecast !== null) {
        // A forecast without known PV size or above 10 kWh/kWp makes the server reject the whole measurement.
        const kwp = input.plantCapacityKwp;
        if (kwp === null) {
            notes.push('forecastWithoutPlantCapacity');
        } else if (r.pvForecast > kwp * MAX_FORECAST_KWH_PER_KWP) {
            notes.push('forecastTooHigh');
        } else {
            p.pv_forecast_kwh = round(r.pvForecast, 2);
        }
    }
    if (r.emergencyPower !== null) {
        p.emergency_power_active = r.emergencyPower;
    }

    if (input.site) {
        const s = input.site;
        const prev = input.previousSite;
        if (s.plantCapacityKwp !== null) {
            p.plant_capacity_kwp = round(s.plantCapacityKwp, 3);
        } else if (prev?.plantCapacityKwp != null) {
            // No forecast can be in this request: it needs a PV size (checked above), and the server would
            // reject a forecast together with deleting the PV size (HTTP 422).
            p.plant_capacity_kwp = null;
            notes.push('plantCapacityDeleted');
        }
        if (s.batteryCapacityKwh !== null) {
            p.battery_capacity = round(s.batteryCapacityKwh, 3);
        } else if (prev?.batteryCapacityKwh != null) {
            p.battery_capacity = null;
            notes.push('batteryCapacityDeleted');
        }
        if (s.smartmeterModel) {
            p.smartmeter_model = s.smartmeterModel.slice(0, 120);
        } else if (prev?.smartmeterModel) {
            p.smartmeter_model = null;
            notes.push('smartmeterModelDeleted');
        }
    }

    p.publish_energy_data = input.publishEnergyData === true;
    p.integration_version = input.integrationVersion.slice(0, 32);
    return { payload: p, notes };
}
