/*
 * ioBroker.ortsnetz-auslastung - sends the grid voltage of the house connection to ortsnetz-auslastung.de
 * and stores the rating the server returns.
 */
import * as utils from '@iobroker/adapter-core';
import { DISCOVERY_PATTERNS, findVoltageCandidates } from './lib/discovery';
import { buildPayload, parseSiteData, type Readings, type SiteData } from './lib/payload';
import { checkReachable, connectionErrorText, type HttpAnswer, postText } from './lib/http';
import { errorText, type MeasurementResponse, parseResponse } from './lib/response';
import { parseSettings, type Settings, SLOW_MAX_AGE_MS } from './lib/settings';
import {
    normalize,
    SOURCE_KINDS,
    type SourceKind,
    STATISTIC_KINDS,
    toBoolean,
    toNumber,
    unitFactor,
} from './lib/sources';
import { CHANNELS, OWN_STATES } from './lib/states';
import { StatsCollector } from './lib/statistics';
import { INTERVAL_MS, msUntilNextUpload, siteDataDue } from './lib/timing';

const API_URL = 'https://www.ortsnetz-auslastung.de/v1/measurements';
const REQUEST_TIMEOUT_MS = 15_000;
/**
 * First upload after start: late enough to collect a few values for min/max/avg.
 * The instance turns green before that through {@link checkReachable}.
 */
const FIRST_UPLOAD_DELAY_MS = 60_000;
/** Home page, only asked with HEAD at the start to show the connection state right away. */
const SITE_URL = 'https://www.ortsnetz-auslastung.de/';
/** Emergency-power changes are sent right away (API.md), debounced against flapping states. */
const EMERGENCY_DEBOUNCE_MS = 3_000;
/** After emergency power ends, how long to wait for the meter to report a voltage measured on the grid again. */
const EMERGENCY_END_WAIT_MS = 60_000;

/** Messages for configuration problems, by key from {@link parseSettings}. */
const PROBLEM_TEXT: Record<string, string> = {
    noVoltageConfigured:
        'No voltage data point configured - please select at least one in the settings (tab "Measurements").',
    badLatitude: 'Latitude missing or invalid (-90 to 90) - please check the settings (tab "Location").',
    badLongitude: 'Longitude missing or invalid (-180 to 180) - please check the settings (tab "Location").',
    badPlantCapacity: 'PV size must be above 0 and at most 1000 kWp - the value is not sent.',
    badBatteryCapacity: 'Battery capacity must be 0 to 150 kWh - the value is not sent.',
    forecastNeedsPlantCapacity: 'The PV forecast is only sent when the PV size (kWp) is set.',
};

/** Log texts for values left out of a measurement, by note key from {@link buildPayload}. */
const NOTE_TEXT: Record<string, string> = {
    powerFactorWithoutApparentPower: 'power factor left out because the apparent power is 0',
    forecastWithoutPlantCapacity: 'PV forecast left out because the PV size is not set',
    forecastTooHigh:
        'PV forecast left out because it is above 10 kWh per kWp (the server would reject the measurement)',
    plantCapacityDeleted: 'PV size deleted on the server because the field is empty now',
    batteryCapacityDeleted: 'battery capacity deleted on the server because the field is empty now',
    smartmeterModelDeleted: 'meter model deleted on the server because the field is empty now',
};

/** Unit of each measurement, for the preview. */
const UNIT: Record<SourceKind, string> = {
    voltageL1: 'V',
    voltageL2: 'V',
    voltageL3: 'V',
    frequency: 'Hz',
    currentL1: 'A',
    currentL2: 'A',
    currentL3: 'A',
    gridPower: 'W',
    apparentPower: 'VA',
    powerFactor: '',
    batterySoc: '%',
    pvForecast: 'kWh',
    emergencyPower: '',
};

/** One measurement read for an upload or the preview. */
interface Reading {
    value: number | boolean | null;
    /** Why the value is missing: not configured, unknown id, too old or out of range. */
    problem?: 'notFound' | 'tooOld' | 'invalid' | 'notAcked';
}

/** Adapter instance: reads the meter values, sends them and stores the answer. */
class OrtsnetzAuslastung extends utils.Adapter {
    private settings: Settings | null = null;
    private location: { latitude: number; longitude: number } | null = null;
    private readonly factors = new Map<SourceKind, number>();
    /** Foreign id → measurements fed by it (one id may serve several, e.g. the same voltage for two phases). */
    private readonly subscribed = new Map<string, SourceKind[]>();
    private readonly stats = new StatsCollector();
    private uploadTimer: ioBroker.Timeout | undefined = undefined;
    private emergencyTimer: ioBroker.Timeout | undefined = undefined;
    private lastEmergency: boolean | null = null;
    /** Time of the last emergency-power change; values measured before it belong to the other supply. */
    private emergencyChangedAt = 0;
    /** Offset after each full 5 minutes, chosen once per start and spread over the whole interval. */
    private readonly offsetMs = 5_000 + Math.floor(Math.random() * (INTERVAL_MS - 10_000));
    /** Time the pending regular upload is planned for; a late timer must not shift the schedule. */
    private plannedAt = 0;
    /** Time of the last accepted measurement with site data, 0 = send it with the next one (see siteDataDue). */
    private siteSentAt = 0;
    /** Site data the server has from the last accepted request, null when unknown. */
    private previousSite: SiteData | null = null;
    private busy = false;
    /** An emergency-power change arrived during a running upload and has to be sent afterwards. */
    private uploadPending = false;
    /** Set in onUnload: no new uploads or timers after that. */
    private unloading = false;
    /** Aborts a running request when the adapter stops. */
    private readonly abort = new AbortController();
    private lastProblem = '';
    /** Measurements in a row that did not get through because of the connection or the server. */
    private failedSends = 0;

    /**
     * Creates the adapter instance.
     *
     * @param options adapter options
     */
    public constructor(options: Partial<utils.AdapterOptions> = {}) {
        super({ ...options, name: 'ortsnetz-auslastung' });
        this.on('ready', this.onReady.bind(this));
        this.on('stateChange', this.onStateChange.bind(this));
        this.on('message', this.onMessage.bind(this));
        this.on('unload', this.onUnload.bind(this));
    }

    /** Starts the adapter: checks the settings, creates the states and schedules the uploads. */
    private async onReady(): Promise<void> {
        await this.setState('info.connection', false, true);
        await this.createOwnObjects();

        const settings = parseSettings(this.config);
        this.settings = settings;
        // A missing voltage is reported by setProblem below, the other problems only here.
        for (const p of settings.problems.filter(x => x.key !== 'noVoltageConfigured')) {
            this.log.warn(`${PROBLEM_TEXT[p.key] ?? p.key}${p.detail ? ` (${p.detail})` : ''}`);
        }
        if (!settings.sources.voltageL1 && !settings.sources.voltageL2 && !settings.sources.voltageL3) {
            await this.setProblem(PROBLEM_TEXT.noVoltageConfigured);
            return;
        }

        this.location = await this.resolveLocation(settings);
        if (!this.location) {
            await this.setProblem(
                'No location: set latitude/longitude in the ioBroker system settings or in the adapter settings.',
            );
            return;
        }

        await this.readUnits(settings);
        this.previousSite = parseSiteData((await this.getStateAsync('info.sentSiteData'))?.val);
        await this.subscribeSources(settings);

        if (settings.dryRun) {
            this.log.warn('Test mode is on: measurements are only written to the log, nothing is sent.');
        }
        this.log.info(
            `Sending ${this.describeSources(settings)} every 5 minutes to ortsnetz-auslastung.de (first measurement in about 1 minute).`,
        );
        this.plannedAt = Date.now() + FIRST_UPLOAD_DELAY_MS;
        this.uploadTimer = this.setTimeout(() => this.runUpload(), FIRST_UPLOAD_DELAY_MS);
        // Green right away when the server answers; the first measurement then confirms or corrects it.
        // In test mode nothing is sent, so the instance stays yellow on purpose.
        if (!settings.dryRun) {
            const reason = await checkReachable(SITE_URL, REQUEST_TIMEOUT_MS);
            if (reason) {
                this.log.warn(
                    `ortsnetz-auslastung.de not reachable (${reason}) - trying again with the first measurement.`,
                );
            } else if (!this.lastProblem) {
                await this.setState('info.connection', true, true);
            }
        }
    }

    /** Creates channels and states that are not defined in io-package.json. */
    private async createOwnObjects(): Promise<void> {
        for (const c of CHANNELS) {
            await this.extendObject(c.id, { type: 'channel', common: { name: c.name }, native: {} });
        }
        for (const s of OWN_STATES) {
            const common: ioBroker.StateCommon = {
                name: s.name,
                type: s.type,
                role: s.role,
                read: true,
                write: false,
            };
            if (s.unit) {
                common.unit = s.unit;
            }
            if (s.states) {
                common.states = s.states;
            }
            if (s.desc) {
                common.desc = s.desc;
            }
            await this.extendObject(s.id, { type: 'state', common, native: {} });
        }
    }

    /**
     * Location from the ioBroker system settings or from the adapter settings.
     *
     * @param settings checked settings
     */
    private async resolveLocation(settings: Settings): Promise<{ latitude: number; longitude: number } | null> {
        if (!settings.useSystemLocation) {
            return settings.latitude !== null && settings.longitude !== null
                ? { latitude: settings.latitude, longitude: settings.longitude }
                : null;
        }
        const sys = await this.getForeignObjectAsync('system.config');
        const lat = toNumber(sys?.common?.latitude);
        const lon = toNumber(sys?.common?.longitude);
        if (
            lat === null ||
            lon === null ||
            lat < -90 ||
            lat > 90 ||
            lon < -180 ||
            lon > 180 ||
            (lat === 0 && lon === 0)
        ) {
            return null;
        }
        return { latitude: lat, longitude: lon };
    }

    /**
     * Reads the unit of every configured state once, so kW, mA, % etc. are converted.
     *
     * @param settings checked settings
     */
    private async readUnits(settings: Settings): Promise<void> {
        for (const kind of SOURCE_KINDS) {
            const id = settings.sources[kind];
            if (!id) {
                continue;
            }
            const obj = await this.getForeignObjectAsync(id);
            if (!obj) {
                this.log.warn(`Data point "${id}" (${kind}) does not exist - please check the settings.`);
                continue;
            }
            const unit = (obj.common as ioBroker.StateCommon | undefined)?.unit;
            const factor = unitFactor(kind, unit);
            this.factors.set(kind, factor);
            if (factor !== 1) {
                this.log.debug(`${kind}: unit "${unit}" of ${id} converted with factor ${factor}`);
            }
        }
    }

    /**
     * Subscribes only to what needs every change: values for min/max/avg and the emergency-power state.
     * All other values are read once per upload.
     *
     * @param settings checked settings
     */
    private async subscribeSources(settings: Settings): Promise<void> {
        const kinds: SourceKind[] = settings.sendStatistics ? [...STATISTIC_KINDS] : [];
        kinds.push('emergencyPower');
        for (const kind of kinds) {
            const id = settings.sources[kind];
            if (!id) {
                continue;
            }
            const list = this.subscribed.get(id);
            if (list) {
                list.push(kind);
            } else {
                this.subscribed.set(id, [kind]);
                await this.subscribeForeignStatesAsync(id);
            }
        }
        const emergencyId = settings.sources.emergencyPower;
        if (emergencyId) {
            const st = await this.getForeignStateAsync(emergencyId);
            // Only confirmed values count, see onStateChange.
            this.lastEmergency = st?.ack ? toBoolean(st.val) : null;
        }
    }

    /**
     * Short list of the configured measurements for the start message.
     *
     * @param settings checked settings
     */
    private describeSources(settings: Settings): string {
        const phases = (['voltageL1', 'voltageL2', 'voltageL3'] as const).filter(k => settings.sources[k]).length;
        const extra = SOURCE_KINDS.filter(k => !k.startsWith('voltage') && settings.sources[k]);
        return `voltage of ${phases} phase${phases === 1 ? '' : 's'}${extra.length ? ` and ${extra.join(', ')}` : ''}`;
    }

    /**
     * Collects values for min/max/avg and reacts to emergency-power changes.
     * Only confirmed values (ack: true) are measurements; a write with ack: false is a command or not confirmed yet.
     * Values measured during emergency power are not collected, so backup-power voltages never reach the statistics.
     *
     * @param id state id
     * @param state new state or null when deleted
     */
    private onStateChange(id: string, state: ioBroker.State | null | undefined): void {
        const kinds = this.subscribed.get(id);
        if (!kinds || !state?.ack) {
            return;
        }
        for (const kind of kinds) {
            if (kind === 'emergencyPower') {
                const now = toBoolean(state.val);
                if (now !== null && now !== this.lastEmergency) {
                    this.lastEmergency = now;
                    this.emergencyChangedAt = Date.now();
                    // The values collected so far belong to the other supply; start a new interval.
                    this.stats.reset();
                    this.log.info(
                        `Emergency power ${now ? 'active' : 'no longer active'} - sending a measurement now.`,
                    );
                    if (this.emergencyTimer) {
                        this.clearTimeout(this.emergencyTimer);
                    }
                    this.emergencyTimer = this.setTimeout(() => {
                        this.emergencyTimer = undefined;
                        this.upload().catch(e => this.logUnexpected(e));
                    }, EMERGENCY_DEBOUNCE_MS);
                }
                continue;
            }
            const n = toNumber(state.val);
            if (n === null || this.lastEmergency === true) {
                continue;
            }
            const v = normalize(kind, n, this.factors.get(kind) ?? 1);
            if (v !== null) {
                this.stats.add(kind, v);
            }
        }
    }

    /**
     * Reads one configured measurement.
     *
     * @param settings checked settings
     * @param kind measurement
     * @param factor unit factor to use instead of the one read at start (preview of unsaved settings)
     */
    private async readOne(settings: Settings, kind: SourceKind, factor?: number): Promise<Reading> {
        const id = settings.sources[kind];
        if (!id) {
            return { value: null };
        }
        const st = await this.getForeignStateAsync(id);
        if (!st || st.val === null || st.val === undefined) {
            return { value: null, problem: 'notFound' };
        }
        if (!st.ack) {
            return { value: null, problem: 'notAcked' };
        }
        // The emergency state may be old (it changes rarely); a known value stays valid.
        if (kind === 'emergencyPower') {
            const b = toBoolean(st.val);
            return b === null ? { value: null, problem: 'invalid' } : { value: b };
        }
        const slow = kind === 'batterySoc' || kind === 'pvForecast';
        const maxAge = slow ? SLOW_MAX_AGE_MS : settings.maxAgeMs;
        // Meter values from before the last emergency-power change were measured on the other supply.
        if (Date.now() - st.ts > maxAge || (!slow && st.ts < this.emergencyChangedAt)) {
            return { value: null, problem: 'tooOld' };
        }
        const n = toNumber(st.val);
        if (n === null) {
            return { value: null, problem: 'invalid' };
        }
        let v = normalize(kind, n, factor ?? this.factors.get(kind) ?? 1);
        if (v !== null && kind === 'gridPower' && settings.gridPowerInvert) {
            v = -v;
        }
        return v === null ? { value: null, problem: 'invalid' } : { value: v };
    }

    /**
     * Reads all configured measurements.
     *
     * @param settings checked settings
     */
    private async readAll(settings: Settings): Promise<Record<SourceKind, Reading>> {
        const out = {} as Record<SourceKind, Reading>;
        for (const kind of SOURCE_KINDS) {
            out[kind] = await this.readOne(settings, kind);
        }
        return out;
    }

    /**
     * Builds the request body from the current values.
     *
     * @param settings checked settings
     * @param readings values from {@link readAll}
     * @param withSite whether the site data should be included
     */
    private payloadFor(
        settings: Settings,
        readings: Record<SourceKind, Reading>,
        withSite: boolean,
    ): ReturnType<typeof buildPayload> {
        const num = (k: SourceKind): number | null =>
            typeof readings[k].value === 'number' ? readings[k].value : null;
        const values: Readings = {
            voltageL1: num('voltageL1'),
            voltageL2: num('voltageL2'),
            voltageL3: num('voltageL3'),
            frequency: num('frequency'),
            currentL1: num('currentL1'),
            currentL2: num('currentL2'),
            currentL3: num('currentL3'),
            gridPower: num('gridPower'),
            apparentPower: num('apparentPower'),
            powerFactor: num('powerFactor'),
            batterySoc: num('batterySoc'),
            pvForecast: num('pvForecast'),
            emergencyPower: typeof readings.emergencyPower.value === 'boolean' ? readings.emergencyPower.value : null,
        };
        const loc = this.location ?? { latitude: 0, longitude: 0 };
        return buildPayload({
            observedAt: new Date(),
            latitude: loc.latitude,
            longitude: loc.longitude,
            coordinateDecimals: settings.coordinateDecimals,
            readings: values,
            stats: settings.sendStatistics
                ? Object.fromEntries(STATISTIC_KINDS.map(kind => [kind, this.stats.get(kind)]))
                : {},
            site: withSite ? settings.site : null,
            previousSite: this.previousSite,
            plantCapacityKwp: settings.site.plantCapacityKwp,
            publishEnergyData: settings.publishEnergyData,
            integrationVersion: `iobroker-${this.version}`,
        });
    }

    /** Timer callback: runs one upload cycle and logs anything unexpected instead of leaving the promise unhandled. */
    private runUpload(): void {
        this.uploadAndReschedule().catch(e => this.logUnexpected(e));
    }

    /** Sends the measurement after an emergency-power change again in 5 s (see upload). */
    private retryEmergencyUpload(): void {
        if (this.emergencyTimer) {
            this.clearTimeout(this.emergencyTimer);
        }
        this.emergencyTimer = this.setTimeout(() => {
            this.emergencyTimer = undefined;
            this.upload().catch(e => this.logUnexpected(e));
        }, 5_000);
    }

    /**
     * Logs an error that escaped the regular error handling (e.g. a state write while the adapter stops).
     *
     * @param e the error
     */
    private logUnexpected(e: unknown): void {
        this.log.error(`Unexpected error: ${e instanceof Error ? e.message : String(e)}`);
    }

    /** Uploads and schedules the next regular upload. */
    private async uploadAndReschedule(): Promise<void> {
        this.uploadTimer = undefined;
        // The planned time, not the actual one: a timer firing a few ms late must not skip the next slot.
        const started = this.plannedAt || Date.now();
        try {
            await this.upload();
        } finally {
            if (!this.unloading) {
                const ms = msUntilNextUpload(Date.now(), this.offsetMs, started);
                this.plannedAt = Date.now() + ms;
                this.uploadTimer = this.setTimeout(() => this.runUpload(), ms);
            }
        }
    }

    /** Reads the values, sends one measurement and stores the answer. */
    private async upload(): Promise<void> {
        const settings = this.settings;
        if (!settings || !this.location || this.unloading) {
            return;
        }
        if (this.busy) {
            // Only an emergency-power change can overlap a running upload; send it right after.
            this.uploadPending = true;
            return;
        }
        this.busy = true;
        try {
            const readings = await this.readAll(settings);
            const withSite = siteDataDue(Date.now(), this.siteSentAt);
            const result = this.payloadFor(settings, readings, withSite);
            // A new interval starts now, whatever happens with this measurement.
            this.stats.reset();

            if (!result.payload) {
                // Right after emergency power ends the meter may not have reported a grid voltage yet; try again shortly.
                if (this.lastEmergency === false && Date.now() - this.emergencyChangedAt < EMERGENCY_END_WAIT_MS) {
                    this.log.debug('No voltage measured on the grid yet after emergency power - trying again in 5 s.');
                    this.retryEmergencyUpload();
                    return;
                }
                const missing = (['voltageL1', 'voltageL2', 'voltageL3'] as const)
                    .filter(k => settings.sources[k])
                    .map(k => `${k.slice(-2)}: ${readings[k].problem ?? 'missing'}`)
                    .join(', ');
                await this.setProblem(`No current voltage, nothing sent (${missing}).`);
                await this.setState('info.connection', false, true);
                return;
            }
            for (const n of result.notes) {
                // Deleting site data is a change the user made on purpose and should see; the rest is routine.
                if (n.endsWith('Deleted')) {
                    this.log.info(`Measurement: ${NOTE_TEXT[n] ?? n}`);
                } else {
                    this.log.debug(`Measurement: ${NOTE_TEXT[n] ?? n}`);
                }
            }

            const body = JSON.stringify(result.payload);
            if (settings.dryRun) {
                // The location stays out of the log, logs are often shared in forums.
                const { latitude: _lat, longitude: _lon, ...shown } = result.payload;
                this.log.info(`Test mode, not sent (location left out here): ${JSON.stringify(shown)}`);
                await this.setState('info.lastPayload', body, true);
                return;
            }
            await this.send(body, withSite);
        } catch (e) {
            await this.setProblem(`Measurement failed: ${e instanceof Error ? e.message : String(e)}`);
            await this.setState('info.connection', false, true);
        } finally {
            this.busy = false;
            if (this.uploadPending && !this.unloading) {
                this.uploadPending = false;
                await this.upload();
            }
        }
    }

    /**
     * Sends the request and stores the answer.
     *
     * @param body request body as JSON
     * @param withSite whether the site data is part of the request
     */
    private async send(body: string, withSite: boolean): Promise<void> {
        let res: HttpAnswer;
        try {
            res = await postText(
                API_URL,
                body,
                {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'User-Agent': `ioBroker.ortsnetz-auslastung/${this.version}`,
                },
                REQUEST_TIMEOUT_MS,
                this.abort.signal,
            );
        } catch (e) {
            if (this.unloading) {
                return;
            }
            await this.setSendProblem(
                `ortsnetz-auslastung.de not reachable (${connectionErrorText(e)}) - trying again in 5 minutes.`,
            );
            await this.setState('info.connection', false, true);
            return;
        }
        const text = res.text;
        if (res.status !== 202 && res.status !== 200) {
            if (res.status === 422) {
                // The server may have lost the PV size, without it every measurement with a forecast is rejected.
                this.siteSentAt = 0;
            }
            const reason = errorText(res.status, text);
            const hint =
                res.status === 403
                    ? ' The server blocks this location - check latitude/longitude or contact the operator of ortsnetz-auslastung.de.'
                    : res.status === 422
                      ? ' The server rejected the values - please check the settings.'
                      : '';
            const problem = `Measurement not accepted: ${reason}.${hint}`;
            // 5xx: the server has a problem, not the measurement.
            await (res.status >= 500 ? this.setSendProblem(problem) : this.setProblem(problem));
            await this.setState('info.connection', false, true);
            return;
        }

        let parsed: unknown = null;
        try {
            parsed = text ? JSON.parse(text) : null;
        } catch {
            this.log.debug(`Answer is no JSON: ${text.slice(0, 200)}`);
        }
        await this.storeAnswer(parseResponse(parsed));
        // The site data went with this request (see payloadFor) and is stored on the server now.
        if (withSite && this.settings) {
            this.siteSentAt = Date.now();
            this.previousSite = { ...this.settings.site };
            await this.setState('info.sentSiteData', JSON.stringify(this.previousSite), true);
        }
        await this.setState('info.lastUpload', Date.now(), true);
        await this.setState('info.lastPayload', body, true);
        await this.setState('info.connection', true, true);
        this.failedSends = 0;
        if (this.lastProblem) {
            this.log.info('Measurements are accepted again.');
            this.lastProblem = '';
        }
        await this.setState('info.lastError', '', true);
    }

    /**
     * Writes the rating of the server into the states.
     *
     * @param r parsed answer
     */
    private async storeAnswer(r: MeasurementResponse): Promise<void> {
        await this.setState('status.overall', r.status.overall, true);
        await this.setState('status.l1', r.status.l1, true);
        await this.setState('status.l2', r.status.l2, true);
        await this.setState('status.l3', r.status.l3, true);
        await this.setState('status.storageRecommendation', r.storageRecommendation, true);
        await this.setState('redispatch.active', r.redispatch.active, true);
        await this.setState('redispatch.affectedUnits', r.redispatch.affectedUnits, true);
        await this.setState('redispatch.activeMeasures', r.redispatch.activeMeasures, true);
        await this.setState('redispatch.dataUpdated', r.redispatch.dataUpdatedAt, true);
    }

    /**
     * Problem with the connection or the server. A single lost measurement is harmless and the user cannot do
     * anything about it, so it only becomes a warning when the next measurement fails, too.
     *
     * @param text problem
     */
    private async setSendProblem(text: string): Promise<void> {
        this.failedSends++;
        if (this.failedSends > 1) {
            await this.setProblem(text);
            return;
        }
        this.log.debug(text);
        await this.setState('info.lastError', text, true);
    }

    /**
     * Logs a problem once (repeats only in the debug log) and stores it in info.lastError.
     *
     * @param text problem
     */
    private async setProblem(text: string): Promise<void> {
        if (text !== this.lastProblem) {
            this.log.warn(text);
            this.lastProblem = text;
        } else {
            this.log.debug(text);
        }
        await this.setState('info.lastError', text, true);
    }

    /**
     * Answers the "Show values" button of the settings with the measurement as it would be sent now.
     *
     * @param obj message from the admin
     */
    private async onMessage(obj: ioBroker.Message): Promise<void> {
        if (!obj?.command || !obj.callback) {
            return;
        }
        try {
            if (obj.command === 'findVoltage') {
                this.sendTo(obj.from, obj.command, await this.findVoltage(), obj.callback);
                return;
            }
            if (obj.command !== 'preview') {
                this.sendTo(obj.from, obj.command, { error: `Unknown command ${obj.command}` }, obj.callback);
                return;
            }
            const message = obj.message as Record<string, unknown> | undefined;
            // The button sends the settings shown in the form (jsonData in jsonConfig), so unsaved changes can be checked too.
            const settings = message && typeof message === 'object' ? parseSettings(message) : this.settings;
            if (!settings) {
                this.sendTo(obj.from, obj.command, { error: 'Settings not loaded' }, obj.callback);
                return;
            }
            this.sendTo(obj.from, obj.command, { result: await this.previewText(settings) }, obj.callback);
        } catch (e) {
            this.sendTo(obj.from, obj.command, { error: e instanceof Error ? e.message : String(e) }, obj.callback);
        }
    }

    /**
     * Answers the "Find meter" button: fills the voltage fields with the best meter found.
     * Only runs on a button press, so loading the object lists does not cost anything in normal operation.
     */
    private async findVoltage(): Promise<{ result: string; args: string[]; native?: Record<string, string> }> {
        const ids: string[] = [];
        for (const pattern of DISCOVERY_PATTERNS) {
            ids.push(...Object.keys(await this.getForeignObjectsAsync(pattern, 'state')));
        }
        const [best, ...others] = findVoltageCandidates(ids);
        if (!best) {
            return { result: 'result_voltageNone', args: [] };
        }
        return {
            result: others.length ? 'result_voltageFoundMore' : 'result_voltageFound',
            args: [best.label, others.map(o => o.label).join(', ')],
            native: { voltageL1: best.voltageL1, voltageL2: best.voltageL2, voltageL3: best.voltageL3 },
        };
    }

    /**
     * Readable list of the values that would be sent now, in German or English.
     *
     * @param settings settings from the form
     */
    private async previewText(settings: Settings): Promise<string> {
        const sys = await this.getForeignObjectAsync('system.config');
        const de = sys?.common?.language === 'de';
        const t = (en: string, deText: string): string => (de ? deText : en);
        const lines: string[] = [];

        for (const kind of SOURCE_KINDS) {
            const id = settings.sources[kind];
            if (!id) {
                continue;
            }
            // Read the unit of the data point in the form each time: it may differ from the saved one.
            const o = await this.getForeignObjectAsync(id);
            const factor = unitFactor(kind, (o?.common as ioBroker.StateCommon | undefined)?.unit);
            const r = await this.readOne(settings, kind, factor);
            let text: string;
            if (r.value === null) {
                text =
                    r.problem === 'tooOld'
                        ? t('too old, not sent', 'zu alt, wird nicht gesendet')
                        : r.problem === 'notAcked'
                          ? t(
                                'not confirmed (ack: false), not sent',
                                'nicht bestätigt (ack: false), wird nicht gesendet',
                            )
                          : r.problem === 'notFound'
                            ? t('no value / data point not found', 'kein Wert / Datenpunkt nicht gefunden')
                            : t('implausible, not sent', 'unplausibel, wird nicht gesendet');
            } else if (typeof r.value === 'boolean') {
                text = r.value ? t('yes', 'ja') : t('no', 'nein');
            } else {
                text = `${Math.round(r.value * 1000) / 1000} ${UNIT[kind]}`.trim();
            }
            lines.push(`${kind}: ${text}`);
        }
        if (!lines.length) {
            return t('No data points selected.', 'Keine Datenpunkte ausgewählt.');
        }
        const loc = await this.resolveLocation(settings);
        lines.push(
            loc
                ? `${t('Location', 'Standort')}: ${loc.latitude.toFixed(settings.coordinateDecimals)}, ${loc.longitude.toFixed(settings.coordinateDecimals)}`
                : t('Location: missing', 'Standort: fehlt'),
        );
        if (settings.publishEnergyData) {
            const shown = [
                settings.site.batteryCapacityKwh !== null && t('battery capacity', 'Akkukapazität'),
                settings.sources.batterySoc && t('state of charge', 'Akku-Ladestand'),
                settings.sources.gridPower && t('grid power', 'Netzleistung'),
            ].filter(Boolean);
            if (shown.length) {
                lines.push(
                    `${t('Battery and grid data public on the map', 'Akku- und Netzdaten öffentlich auf der Karte')}: ${shown.join(', ')}`,
                );
            }
        }
        return lines.join('\n');
    }

    /**
     * Stops the timers.
     *
     * @param callback must be called in any case
     */
    private onUnload(callback: () => void): void {
        try {
            this.unloading = true;
            this.abort.abort();
            if (this.uploadTimer) {
                this.clearTimeout(this.uploadTimer);
            }
            if (this.emergencyTimer) {
                this.clearTimeout(this.emergencyTimer);
            }
            // Ignored on purpose: during shutdown the database may already be gone.
            this.setState('info.connection', false, true).catch(() => undefined);
        } finally {
            callback();
        }
    }
}

if (require.main !== module) {
    // Export the constructor in compact mode
    module.exports = (options: Partial<utils.AdapterOptions> | undefined) => new OrtsnetzAuslastung(options);
} else {
    // otherwise start the instance directly
    (() => new OrtsnetzAuslastung())();
}
