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
var sources_exports = {};
__export(sources_exports, {
  SOURCE_KINDS: () => SOURCE_KINDS,
  STATISTIC_KINDS: () => STATISTIC_KINDS,
  normalize: () => normalize,
  toBoolean: () => toBoolean,
  toNumber: () => toNumber,
  unitFactor: () => unitFactor
});
module.exports = __toCommonJS(sources_exports);
const SOURCE_KINDS = [
  "voltageL1",
  "voltageL2",
  "voltageL3",
  "frequency",
  "currentL1",
  "currentL2",
  "currentL3",
  "gridPower",
  "apparentPower",
  "powerFactor",
  "batterySoc",
  "pvForecast",
  "emergencyPower"
];
const STATISTIC_KINDS = ["voltageL1", "voltageL2", "voltageL3", "frequency"];
const BASE_UNIT = {
  voltageL1: "V",
  voltageL2: "V",
  voltageL3: "V",
  frequency: "Hz",
  currentL1: "A",
  currentL2: "A",
  currentL3: "A",
  gridPower: "W",
  apparentPower: "VA",
  powerFactor: "ratio",
  batterySoc: "%",
  pvForecast: "kWh",
  emergencyPower: "bool"
};
function unitFactor(kind, unit) {
  const u = (unit != null ? unit : "").trim().toLowerCase();
  switch (BASE_UNIT[kind]) {
    case "V":
      return u === "kv" ? 1e3 : u === "mv" ? 1e-3 : 1;
    case "Hz":
      return u === "mhz" ? 1e-3 : 1;
    case "A":
      return u === "ma" ? 1e-3 : u === "ka" ? 1e3 : 1;
    case "W":
      return u === "kw" ? 1e3 : u === "mw" ? 1e6 : 1;
    case "VA":
      return u === "kva" ? 1e3 : 1;
    case "ratio":
      return u === "%" ? 0.01 : 1;
    case "kWh":
      return u === "wh" ? 1e-3 : u === "mwh" ? 1e3 : 1;
    default:
      return 1;
  }
}
function toNumber(val) {
  if (typeof val === "number") {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val.trim().replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
function toBoolean(val) {
  if (typeof val === "boolean") {
    return val;
  }
  if (typeof val === "number") {
    return val === 1 ? true : val === 0 ? false : null;
  }
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    if (["true", "on", "1", "an", "ein"].includes(s)) {
      return true;
    }
    if (["false", "off", "0", "aus"].includes(s)) {
      return false;
    }
  }
  return null;
}
const RANGE = {
  voltageL1: [150, 300],
  voltageL2: [150, 300],
  voltageL3: [150, 300],
  frequency: [45, 55],
  currentL1: [0, 1e4],
  currentL2: [0, 1e4],
  currentL3: [0, 1e4],
  gridPower: [-1e7, 1e7],
  apparentPower: [0, 1e7],
  powerFactor: [0, 1],
  batterySoc: [0, 100],
  pvForecast: [0, 1e5]
};
function normalize(kind, raw, factor) {
  const isPhase = kind.startsWith("voltage") || kind.startsWith("current");
  if (isPhase && raw === -1) {
    return null;
  }
  let v = raw * factor;
  if (kind.startsWith("current") || kind === "powerFactor" || kind === "apparentPower") {
    v = Math.abs(v);
  }
  const [lo, hi] = RANGE[kind];
  return v >= lo && v <= hi ? v : null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SOURCE_KINDS,
  STATISTIC_KINDS,
  normalize,
  toBoolean,
  toNumber,
  unitFactor
});
//# sourceMappingURL=sources.js.map
