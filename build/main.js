"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var utils = __toESM(require("@iobroker/adapter-core"));
var import_discovery = require("./lib/discovery");
var import_payload = require("./lib/payload");
var import_http = require("./lib/http");
var import_response = require("./lib/response");
var import_settings = require("./lib/settings");
var import_sources = require("./lib/sources");
var import_states = require("./lib/states");
var import_statistics = require("./lib/statistics");
var import_timing = require("./lib/timing");
const API_URL = "https://www.ortsnetz-auslastung.de/v1/measurements";
const REQUEST_TIMEOUT_MS = 15e3;
const FIRST_UPLOAD_DELAY_MS = 6e4;
const SITE_URL = "https://www.ortsnetz-auslastung.de/";
const EMERGENCY_DEBOUNCE_MS = 3e3;
const PROBLEM_TEXT = {
  noVoltageConfigured: 'No voltage data point configured - please select at least one in the settings (tab "Measurements").',
  badLatitude: 'Latitude missing or invalid (-90 to 90) - please check the settings (tab "Location").',
  badLongitude: 'Longitude missing or invalid (-180 to 180) - please check the settings (tab "Location").',
  badPlantCapacity: "PV size must be above 0 and at most 1000 kWp - the value is not sent.",
  badBatteryCapacity: "Battery capacity must be 0 to 150 kWh - the value is not sent.",
  forecastNeedsPlantCapacity: "The PV forecast is only sent when the PV size (kWp) is set."
};
const NOTE_TEXT = {
  powerFactorWithoutApparentPower: "power factor left out because the apparent power is 0",
  forecastWithoutPlantCapacity: "PV forecast left out because the PV size is not set",
  forecastTooHigh: "PV forecast left out because it is above 10 kWh per kWp (the server would reject the measurement)",
  plantCapacityDeleted: "PV size deleted on the server because the field is empty now",
  batteryCapacityDeleted: "battery capacity deleted on the server because the field is empty now",
  smartmeterModelDeleted: "meter model deleted on the server because the field is empty now"
};
const UNIT = {
  voltageL1: "V",
  voltageL2: "V",
  voltageL3: "V",
  frequency: "Hz",
  currentL1: "A",
  currentL2: "A",
  currentL3: "A",
  gridPower: "W",
  apparentPower: "VA",
  powerFactor: "",
  batterySoc: "%",
  pvForecast: "kWh",
  emergencyPower: ""
};
class OrtsnetzAuslastung extends utils.Adapter {
  settings = null;
  location = null;
  factors = /* @__PURE__ */ new Map();
  /** Foreign id → measurements fed by it (one id may serve several, e.g. the same voltage for two phases). */
  subscribed = /* @__PURE__ */ new Map();
  stats = new import_statistics.StatsCollector();
  uploadTimer = void 0;
  emergencyTimer = void 0;
  lastEmergency = null;
  /** Offset after each full 5 minutes, chosen once per start. */
  offsetMs = 5e3 + Math.floor(Math.random() * 55e3);
  /** Site data is sent with the first accepted measurement after a start (API.md, "Statische Standortangaben"). */
  siteSent = false;
  /** Site data the server has from the last accepted request, null when unknown. */
  previousSite = null;
  busy = false;
  lastProblem = "";
  /**
   * Creates the adapter instance.
   *
   * @param options adapter options
   */
  constructor(options = {}) {
    super({ ...options, name: "ortsnetz-auslastung" });
    this.on("ready", this.onReady.bind(this));
    this.on("stateChange", this.onStateChange.bind(this));
    this.on("message", this.onMessage.bind(this));
    this.on("unload", this.onUnload.bind(this));
  }
  /** Starts the adapter: checks the settings, creates the states and schedules the uploads. */
  async onReady() {
    var _a, _b;
    await this.setState("info.connection", false, true);
    await this.createOwnObjects();
    const settings = (0, import_settings.parseSettings)(this.config);
    this.settings = settings;
    for (const p of settings.problems.filter((x) => x.key !== "noVoltageConfigured")) {
      this.log.warn(`${(_a = PROBLEM_TEXT[p.key]) != null ? _a : p.key}${p.detail ? ` (${p.detail})` : ""}`);
    }
    if (!settings.sources.voltageL1 && !settings.sources.voltageL2 && !settings.sources.voltageL3) {
      await this.setProblem(PROBLEM_TEXT.noVoltageConfigured);
      return;
    }
    this.location = await this.resolveLocation(settings);
    if (!this.location) {
      await this.setProblem(
        "No location: set latitude/longitude in the ioBroker system settings or in the adapter settings."
      );
      return;
    }
    await this.readUnits(settings);
    this.previousSite = (0, import_payload.parseSiteData)((_b = await this.getStateAsync("info.sentSiteData")) == null ? void 0 : _b.val);
    await this.subscribeSources(settings);
    if (settings.dryRun) {
      this.log.warn("Test mode is on: measurements are only written to the log, nothing is sent.");
    }
    this.log.info(
      `Sending ${this.describeSources(settings)} every 5 minutes to ortsnetz-auslastung.de (first measurement in about 1 minute).`
    );
    this.uploadTimer = this.setTimeout(() => this.runUpload(), FIRST_UPLOAD_DELAY_MS);
    if (!settings.dryRun) {
      const reason = await (0, import_http.checkReachable)(SITE_URL, REQUEST_TIMEOUT_MS);
      if (reason) {
        this.log.warn(
          `ortsnetz-auslastung.de not reachable (${reason}) - trying again with the first measurement.`
        );
      } else if (!this.lastProblem) {
        await this.setState("info.connection", true, true);
      }
    }
  }
  /** Creates channels and states that are not defined in io-package.json. */
  async createOwnObjects() {
    for (const c of import_states.CHANNELS) {
      await this.extendObject(c.id, { type: "channel", common: { name: c.name }, native: {} });
    }
    for (const s of import_states.OWN_STATES) {
      const common = {
        name: s.name,
        type: s.type,
        role: s.role,
        read: true,
        write: false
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
      await this.extendObject(s.id, { type: "state", common, native: {} });
    }
  }
  /**
   * Location from the ioBroker system settings or from the adapter settings.
   *
   * @param settings checked settings
   */
  async resolveLocation(settings) {
    var _a, _b;
    if (!settings.useSystemLocation) {
      return settings.latitude !== null && settings.longitude !== null ? { latitude: settings.latitude, longitude: settings.longitude } : null;
    }
    const sys = await this.getForeignObjectAsync("system.config");
    const lat = (0, import_sources.toNumber)((_a = sys == null ? void 0 : sys.common) == null ? void 0 : _a.latitude);
    const lon = (0, import_sources.toNumber)((_b = sys == null ? void 0 : sys.common) == null ? void 0 : _b.longitude);
    if (lat === null || lon === null || lat < -90 || lat > 90 || lon < -180 || lon > 180 || lat === 0 && lon === 0) {
      return null;
    }
    return { latitude: lat, longitude: lon };
  }
  /**
   * Reads the unit of every configured state once, so kW, mA, % etc. are converted.
   *
   * @param settings checked settings
   */
  async readUnits(settings) {
    var _a;
    for (const kind of import_sources.SOURCE_KINDS) {
      const id = settings.sources[kind];
      if (!id) {
        continue;
      }
      const obj = await this.getForeignObjectAsync(id);
      if (!obj) {
        this.log.warn(`Data point "${id}" (${kind}) does not exist - please check the settings.`);
        continue;
      }
      const unit = (_a = obj.common) == null ? void 0 : _a.unit;
      const factor = (0, import_sources.unitFactor)(kind, unit);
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
  async subscribeSources(settings) {
    const kinds = settings.sendStatistics ? [...import_sources.STATISTIC_KINDS] : [];
    kinds.push("emergencyPower");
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
      this.lastEmergency = (0, import_sources.toBoolean)(st == null ? void 0 : st.val);
    }
  }
  /**
   * Short list of the configured measurements for the start message.
   *
   * @param settings checked settings
   */
  describeSources(settings) {
    const phases = ["voltageL1", "voltageL2", "voltageL3"].filter((k) => settings.sources[k]).length;
    const extra = import_sources.SOURCE_KINDS.filter((k) => !k.startsWith("voltage") && settings.sources[k]);
    return `voltage of ${phases} phase${phases === 1 ? "" : "s"}${extra.length ? ` and ${extra.join(", ")}` : ""}`;
  }
  /**
   * Collects values for min/max/avg and reacts to emergency-power changes.
   *
   * @param id state id
   * @param state new state or null when deleted
   */
  onStateChange(id, state) {
    var _a;
    const kinds = this.subscribed.get(id);
    if (!kinds || !state) {
      return;
    }
    for (const kind of kinds) {
      if (kind === "emergencyPower") {
        const now = (0, import_sources.toBoolean)(state.val);
        if (now !== null && now !== this.lastEmergency) {
          this.lastEmergency = now;
          this.log.info(
            `Emergency power ${now ? "active" : "no longer active"} - sending a measurement now.`
          );
          if (this.emergencyTimer) {
            this.clearTimeout(this.emergencyTimer);
          }
          this.emergencyTimer = this.setTimeout(() => {
            this.emergencyTimer = void 0;
            this.upload().catch((e) => this.logUnexpected(e));
          }, EMERGENCY_DEBOUNCE_MS);
        }
        continue;
      }
      const n = (0, import_sources.toNumber)(state.val);
      if (n === null) {
        continue;
      }
      const v = (0, import_sources.normalize)(kind, n, (_a = this.factors.get(kind)) != null ? _a : 1);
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
   */
  async readOne(settings, kind) {
    var _a;
    const id = settings.sources[kind];
    if (!id) {
      return { value: null };
    }
    const st = await this.getForeignStateAsync(id);
    if (!st || st.val === null || st.val === void 0) {
      return { value: null, problem: "notFound" };
    }
    if (kind === "emergencyPower") {
      const b = (0, import_sources.toBoolean)(st.val);
      return b === null ? { value: null, problem: "invalid" } : { value: b };
    }
    const maxAge = kind === "batterySoc" || kind === "pvForecast" ? import_settings.SLOW_MAX_AGE_MS : settings.maxAgeMs;
    if (Date.now() - st.ts > maxAge) {
      return { value: null, problem: "tooOld" };
    }
    const n = (0, import_sources.toNumber)(st.val);
    if (n === null) {
      return { value: null, problem: "invalid" };
    }
    let v = (0, import_sources.normalize)(kind, n, (_a = this.factors.get(kind)) != null ? _a : 1);
    if (v !== null && kind === "gridPower" && settings.gridPowerInvert) {
      v = -v;
    }
    return v === null ? { value: null, problem: "invalid" } : { value: v };
  }
  /**
   * Reads all configured measurements.
   *
   * @param settings checked settings
   */
  async readAll(settings) {
    const out = {};
    for (const kind of import_sources.SOURCE_KINDS) {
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
  payloadFor(settings, readings, withSite) {
    var _a;
    const num = (k) => typeof readings[k].value === "number" ? readings[k].value : null;
    const values = {
      voltageL1: num("voltageL1"),
      voltageL2: num("voltageL2"),
      voltageL3: num("voltageL3"),
      frequency: num("frequency"),
      currentL1: num("currentL1"),
      currentL2: num("currentL2"),
      currentL3: num("currentL3"),
      gridPower: num("gridPower"),
      apparentPower: num("apparentPower"),
      powerFactor: num("powerFactor"),
      batterySoc: num("batterySoc"),
      pvForecast: num("pvForecast"),
      emergencyPower: typeof readings.emergencyPower.value === "boolean" ? readings.emergencyPower.value : null
    };
    const loc = (_a = this.location) != null ? _a : { latitude: 0, longitude: 0 };
    return (0, import_payload.buildPayload)({
      observedAt: /* @__PURE__ */ new Date(),
      latitude: loc.latitude,
      longitude: loc.longitude,
      coordinateDecimals: settings.coordinateDecimals,
      readings: values,
      stats: settings.sendStatistics ? {
        voltageL1: this.stats.get("voltageL1"),
        voltageL2: this.stats.get("voltageL2"),
        voltageL3: this.stats.get("voltageL3"),
        frequency: this.stats.get("frequency")
      } : {},
      site: withSite ? settings.site : null,
      previousSite: this.previousSite,
      plantCapacityKwp: settings.site.plantCapacityKwp,
      integrationVersion: `iobroker-${this.version}`
    });
  }
  /** Timer callback: runs one upload cycle and logs anything unexpected instead of leaving the promise unhandled. */
  runUpload() {
    this.uploadAndReschedule().catch((e) => this.logUnexpected(e));
  }
  /**
   * Logs an error that escaped the regular error handling (e.g. a state write while the adapter stops).
   *
   * @param e the error
   */
  logUnexpected(e) {
    this.log.error(`Unexpected error: ${e instanceof Error ? e.message : String(e)}`);
  }
  /** Uploads and schedules the next regular upload. */
  async uploadAndReschedule() {
    this.uploadTimer = void 0;
    try {
      await this.upload();
    } finally {
      this.uploadTimer = this.setTimeout(() => this.runUpload(), (0, import_timing.msUntilNextUpload)(Date.now(), this.offsetMs));
    }
  }
  /** Reads the values, sends one measurement and stores the answer. */
  async upload() {
    var _a, _b;
    const settings = this.settings;
    if (!settings || !this.location || this.busy) {
      return;
    }
    this.busy = true;
    try {
      const readings = await this.readAll(settings);
      const result = this.payloadFor(settings, readings, !this.siteSent);
      this.stats.reset();
      if (!result.payload) {
        const missing = ["voltageL1", "voltageL2", "voltageL3"].filter((k) => settings.sources[k]).map((k) => {
          var _a2;
          return `${k.slice(-2)}: ${(_a2 = readings[k].problem) != null ? _a2 : "missing"}`;
        }).join(", ");
        await this.setProblem(`No current voltage, nothing sent (${missing}).`);
        await this.setState("info.connection", false, true);
        return;
      }
      for (const n of result.notes) {
        if (n.endsWith("Deleted")) {
          this.log.info(`Measurement: ${(_a = NOTE_TEXT[n]) != null ? _a : n}`);
        } else {
          this.log.debug(`Measurement: ${(_b = NOTE_TEXT[n]) != null ? _b : n}`);
        }
      }
      const body = JSON.stringify(result.payload);
      if (settings.dryRun) {
        this.log.info(`Test mode, not sent: ${body}`);
        await this.setState("info.lastPayload", body, true);
        return;
      }
      await this.send(body);
    } catch (e) {
      await this.setProblem(`Measurement failed: ${e instanceof Error ? e.message : String(e)}`);
      await this.setState("info.connection", false, true);
    } finally {
      this.busy = false;
    }
  }
  /**
   * Sends the request and stores the answer.
   *
   * @param body request body as JSON
   */
  async send(body) {
    let res;
    try {
      res = await (0, import_http.postText)(
        API_URL,
        body,
        {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": `ioBroker.ortsnetz-auslastung/${this.version}`
        },
        REQUEST_TIMEOUT_MS
      );
    } catch (e) {
      const cause = e instanceof Error ? e.message : String(e);
      await this.setProblem(`ortsnetz-auslastung.de not reachable (${cause}) - trying again in 5 minutes.`);
      await this.setState("info.connection", false, true);
      return;
    }
    const text = res.text;
    if (res.status !== 202 && res.status !== 200) {
      const reason = (0, import_response.errorText)(res.status, text);
      const hint = res.status === 403 ? " The server blocks this location - check latitude/longitude or contact the operator of ortsnetz-auslastung.de." : res.status === 422 ? " The server rejected the values - please check the settings." : "";
      await this.setProblem(`Measurement not accepted: ${reason}.${hint}`);
      await this.setState("info.connection", false, true);
      return;
    }
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      this.log.debug(`Answer is no JSON: ${text.slice(0, 200)}`);
    }
    await this.storeAnswer((0, import_response.parseResponse)(parsed));
    if (!this.siteSent && this.settings) {
      this.previousSite = { ...this.settings.site };
      await this.setState("info.sentSiteData", JSON.stringify(this.previousSite), true);
    }
    this.siteSent = true;
    await this.setState("info.lastUpload", Date.now(), true);
    await this.setState("info.lastPayload", body, true);
    await this.setState("info.connection", true, true);
    if (this.lastProblem) {
      this.log.info("Measurements are accepted again.");
      this.lastProblem = "";
    }
    await this.setState("info.lastError", "", true);
  }
  /**
   * Writes the rating of the server into the states.
   *
   * @param r parsed answer
   */
  async storeAnswer(r) {
    await this.setState("status.overall", r.status.overall, true);
    await this.setState("status.l1", r.status.l1, true);
    await this.setState("status.l2", r.status.l2, true);
    await this.setState("status.l3", r.status.l3, true);
    await this.setState("status.storageRecommendation", r.storageRecommendation, true);
    await this.setState("redispatch.active", r.redispatch.active, true);
    await this.setState("redispatch.affectedUnits", r.redispatch.affectedUnits, true);
    await this.setState("redispatch.activeMeasures", r.redispatch.activeMeasures, true);
    await this.setState("redispatch.dataUpdated", r.redispatch.dataUpdatedAt, true);
  }
  /**
   * Logs a problem once (repeats only in the debug log) and stores it in info.lastError.
   *
   * @param text problem
   */
  async setProblem(text) {
    if (text !== this.lastProblem) {
      this.log.warn(text);
      this.lastProblem = text;
    } else {
      this.log.debug(text);
    }
    await this.setState("info.lastError", text, true);
  }
  /**
   * Answers the "Show values" button of the settings with the measurement as it would be sent now.
   *
   * @param obj message from the admin
   */
  async onMessage(obj) {
    if (!(obj == null ? void 0 : obj.command) || !obj.callback) {
      return;
    }
    try {
      if (obj.command === "findVoltage") {
        this.sendTo(obj.from, obj.command, await this.findVoltage(), obj.callback);
        return;
      }
      if (obj.command !== "preview") {
        this.sendTo(obj.from, obj.command, { error: `Unknown command ${obj.command}` }, obj.callback);
        return;
      }
      const message = obj.message;
      const settings = message && typeof message === "object" ? (0, import_settings.parseSettings)(message) : this.settings;
      if (!settings) {
        this.sendTo(obj.from, obj.command, { error: "Settings not loaded" }, obj.callback);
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
  async findVoltage() {
    const ids = [];
    for (const pattern of import_discovery.DISCOVERY_PATTERNS) {
      ids.push(...Object.keys(await this.getForeignObjectsAsync(pattern, "state")));
    }
    const [best, ...others] = (0, import_discovery.findVoltageCandidates)(ids);
    if (!best) {
      return { result: "result_voltageNone", args: [] };
    }
    return {
      result: others.length ? "result_voltageFoundMore" : "result_voltageFound",
      args: [best.label, others.map((o) => o.label).join(", ")],
      native: { voltageL1: best.voltageL1, voltageL2: best.voltageL2, voltageL3: best.voltageL3 }
    };
  }
  /**
   * Readable list of the values that would be sent now, in German or English.
   *
   * @param settings settings from the form
   */
  async previewText(settings) {
    var _a, _b;
    const sys = await this.getForeignObjectAsync("system.config");
    const de = ((_a = sys == null ? void 0 : sys.common) == null ? void 0 : _a.language) === "de";
    const t = (en, deText) => de ? deText : en;
    const lines = [];
    for (const kind of import_sources.SOURCE_KINDS) {
      const id = settings.sources[kind];
      if (!id) {
        continue;
      }
      if (!this.factors.has(kind)) {
        const o = await this.getForeignObjectAsync(id);
        this.factors.set(kind, (0, import_sources.unitFactor)(kind, (_b = o == null ? void 0 : o.common) == null ? void 0 : _b.unit));
      }
      const r = await this.readOne(settings, kind);
      let text;
      if (r.value === null) {
        text = r.problem === "tooOld" ? t("too old, not sent", "zu alt, wird nicht gesendet") : r.problem === "notFound" ? t("no value / data point not found", "kein Wert / Datenpunkt nicht gefunden") : t("implausible, not sent", "unplausibel, wird nicht gesendet");
      } else if (typeof r.value === "boolean") {
        text = r.value ? t("yes", "ja") : t("no", "nein");
      } else {
        text = `${Math.round(r.value * 1e3) / 1e3} ${UNIT[kind]}`.trim();
      }
      lines.push(`${kind}: ${text}`);
    }
    if (!lines.length) {
      return t("No data points selected.", "Keine Datenpunkte ausgew\xE4hlt.");
    }
    const loc = await this.resolveLocation(settings);
    lines.push(
      loc ? `${t("Location", "Standort")}: ${loc.latitude.toFixed(settings.coordinateDecimals)}, ${loc.longitude.toFixed(settings.coordinateDecimals)}` : t("Location: missing", "Standort: fehlt")
    );
    return lines.join("\n");
  }
  /**
   * Stops the timers.
   *
   * @param callback must be called in any case
   */
  onUnload(callback) {
    try {
      if (this.uploadTimer) {
        this.clearTimeout(this.uploadTimer);
      }
      if (this.emergencyTimer) {
        this.clearTimeout(this.emergencyTimer);
      }
      this.setState("info.connection", false, true).catch(() => void 0);
    } finally {
      callback();
    }
  }
}
if (require.main !== module) {
  module.exports = (options) => new OrtsnetzAuslastung(options);
} else {
  (() => new OrtsnetzAuslastung())();
}
//# sourceMappingURL=main.js.map
