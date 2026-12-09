"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var settings_exports = {};
__export(settings_exports, {
  SLOW_MAX_AGE_MS: () => SLOW_MAX_AGE_MS,
  parseSettings: () => parseSettings
});
module.exports = __toCommonJS(settings_exports);
var import_payload = require("./payload");
var import_sources = require("./sources");
const SLOW_MAX_AGE_MS = 24 * 36e5;
function optionalNumber(v) {
  if (v === null || v === void 0 || v === "") {
    return null;
  }
  return (0, import_sources.toNumber)(v);
}
function parseSettings(raw) {
  const problems = [];
  const sources = {};
  for (const kind of import_sources.SOURCE_KINDS) {
    const id = typeof raw[kind] === "string" ? raw[kind].trim() : "";
    if (id) {
      sources[kind] = id;
    }
  }
  if (!sources.voltageL1 && !sources.voltageL2 && !sources.voltageL3) {
    problems.push({ key: "noVoltageConfigured" });
  }
  const useSystemLocation = raw.useSystemLocation !== false;
  let latitude = optionalNumber(raw.latitude);
  let longitude = optionalNumber(raw.longitude);
  if (!useSystemLocation) {
    if (latitude === null || latitude < -90 || latitude > 90) {
      problems.push({ key: "badLatitude" });
      latitude = null;
    }
    if (longitude === null || longitude < -180 || longitude > 180) {
      problems.push({ key: "badLongitude" });
      longitude = null;
    }
  }
  const decimals = (0, import_sources.toNumber)(raw.coordinateDecimals);
  const coordinateDecimals = decimals === 3 || decimals === 5 ? decimals : 4;
  let plantCapacityKwp = optionalNumber(raw.plantCapacityKwp);
  if (plantCapacityKwp !== null && (plantCapacityKwp <= 0 || plantCapacityKwp > 1e3)) {
    problems.push({ key: "badPlantCapacity", detail: String(plantCapacityKwp) });
    plantCapacityKwp = null;
  }
  let batteryCapacityKwh = optionalNumber(raw.batteryCapacityKwh);
  if (batteryCapacityKwh !== null && (batteryCapacityKwh < 0 || batteryCapacityKwh > import_payload.MAX_BATTERY_CAPACITY_KWH)) {
    problems.push({ key: "badBatteryCapacity", detail: String(batteryCapacityKwh) });
    batteryCapacityKwh = null;
  }
  if (sources.pvForecast && plantCapacityKwp === null) {
    problems.push({ key: "forecastNeedsPlantCapacity" });
  }
  const maxAgeMin = (0, import_sources.toNumber)(raw.maxAgeMin);
  const maxAgeMs = (maxAgeMin !== null && maxAgeMin >= 1 && maxAgeMin <= 60 ? maxAgeMin : 10) * 6e4;
  return {
    useSystemLocation,
    latitude,
    longitude,
    coordinateDecimals,
    site: {
      plantCapacityKwp,
      batteryCapacityKwh,
      smartmeterModel: typeof raw.smartmeterModel === "string" ? raw.smartmeterModel.trim().slice(0, 120) : ""
    },
    sources,
    gridPowerInvert: raw.gridPowerInvert === true,
    sendStatistics: raw.sendStatistics !== false,
    maxAgeMs,
    dryRun: raw.dryRun === true,
    problems
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SLOW_MAX_AGE_MS,
  parseSettings
});
//# sourceMappingURL=settings.js.map
