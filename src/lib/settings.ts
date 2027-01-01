/**
 * Turns the raw instance settings into checked, typed values.
 */
import { MAX_BATTERY_CAPACITY_KWH, type SiteData } from './payload';
import { SOURCE_KINDS, type SourceKind, toNumber } from './sources';

/** Checked settings. */
export interface Settings {
    useSystemLocation: boolean;
    latitude: number | null;
    longitude: number | null;
    coordinateDecimals: 3 | 4 | 5;
    site: SiteData;
    /** Foreign state id per configured measurement. */
    sources: Partial<Record<SourceKind, string>>;
    gridPowerInvert: boolean;
    sendStatistics: boolean;
    /** Show battery and grid data publicly at the measuring point; on by default, a missing value counts as off. */
    publishEnergyData: boolean;
    /** Values older than this count as not measured (voltage, frequency, currents, power). */
    maxAgeMs: number;
    dryRun: boolean;
    /** Problems the user should fix, as message keys with an optional detail. */
    problems: { key: string; detail?: string }[];
}

/** Battery state of charge and PV forecast change rarely and often are only written on change. */
export const SLOW_MAX_AGE_MS = 24 * 3600_000;

/**
 * Reads an optional number field; empty fields come as null, '' or undefined from the admin.
 *
 * @param v raw value
 */
function optionalNumber(v: unknown): number | null {
    if (v === null || v === undefined || v === '') {
        return null;
    }
    return toNumber(v);
}

/**
 * Checks the raw settings.
 *
 * @param raw instance configuration (`adapter.config`)
 */
export function parseSettings(raw: Record<string, unknown>): Settings {
    const problems: Settings['problems'] = [];

    const sources: Partial<Record<SourceKind, string>> = {};
    for (const kind of SOURCE_KINDS) {
        // The id can be typed. js-controller throws on an id that ends with a dot, which would stop the instance.
        const id = typeof raw[kind] === 'string' ? raw[kind].trim().replace(/[.\s]+$/, '') : '';
        if (id) {
            sources[kind] = id;
        }
    }
    if (!sources.voltageL1 && !sources.voltageL2 && !sources.voltageL3) {
        problems.push({ key: 'noVoltageConfigured' });
    }

    const useSystemLocation = raw.useSystemLocation !== false;
    let latitude = optionalNumber(raw.latitude);
    let longitude = optionalNumber(raw.longitude);
    if (!useSystemLocation) {
        if (latitude === null || latitude < -90 || latitude > 90) {
            problems.push({ key: 'badLatitude' });
            latitude = null;
        }
        if (longitude === null || longitude < -180 || longitude > 180) {
            problems.push({ key: 'badLongitude' });
            longitude = null;
        }
    }

    const decimals = toNumber(raw.coordinateDecimals);
    const coordinateDecimals = decimals === 3 || decimals === 5 ? decimals : 4;

    let plantCapacityKwp = optionalNumber(raw.plantCapacityKwp);
    if (plantCapacityKwp !== null && (plantCapacityKwp <= 0 || plantCapacityKwp > 1000)) {
        problems.push({ key: 'badPlantCapacity', detail: String(plantCapacityKwp) });
        plantCapacityKwp = null;
    }
    let batteryCapacityKwh = optionalNumber(raw.batteryCapacityKwh);
    if (batteryCapacityKwh !== null && (batteryCapacityKwh < 0 || batteryCapacityKwh > MAX_BATTERY_CAPACITY_KWH)) {
        problems.push({ key: 'badBatteryCapacity', detail: String(batteryCapacityKwh) });
        batteryCapacityKwh = null;
    }
    if (sources.pvForecast && plantCapacityKwp === null) {
        problems.push({ key: 'forecastNeedsPlantCapacity' });
    }

    const maxAgeMin = toNumber(raw.maxAgeMin);
    const maxAgeMs = (maxAgeMin !== null && maxAgeMin >= 1 && maxAgeMin <= 60 ? maxAgeMin : 10) * 60_000;

    return {
        useSystemLocation,
        latitude,
        longitude,
        coordinateDecimals,
        site: {
            plantCapacityKwp,
            batteryCapacityKwh,
            smartmeterModel: typeof raw.smartmeterModel === 'string' ? raw.smartmeterModel.trim().slice(0, 120) : '',
        },
        sources,
        gridPowerInvert: raw.gridPowerInvert === true,
        sendStatistics: raw.sendStatistics !== false,
        publishEnergyData: raw.publishEnergyData === true,
        maxAgeMs,
        dryRun: raw.dryRun === true,
        problems,
    };
}
