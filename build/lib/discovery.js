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
var discovery_exports = {};
__export(discovery_exports, {
  DISCOVERY_PATTERNS: () => DISCOVERY_PATTERNS,
  findVoltageCandidates: () => findVoltageCandidates
});
module.exports = __toCommonJS(discovery_exports);
const PATTERNS = [
  {
    // Tibber Pulse reads the meter at the house connection itself.
    rank: 0,
    regex: /^(tibberlink\.\d+\.LocalPulse\.\d+)\.Voltage_L([123])$/,
    phase: (p) => Number(p),
    label: (g) => `Tibber Pulse (${g})`
  },
  {
    // Reading head on the meter, OBIS 1-0:32.7.0 / 52.7.0 / 72.7.0.
    rank: 1,
    regex: /^(smartmeter\.\d+)\..*1-0:([357])2_7_0__255\.value$/,
    phase: (p) => {
      var _a;
      return (_a = { "3": 1, "5": 2, "7": 3 }[p]) != null ? _a : 0;
    },
    label: (g) => `Smartmeter (${g})`
  },
  {
    // Shelly Pro 3EM / 3EM-63 Gen3: EM0.VoltageA/B/C.
    rank: 2,
    regex: /^(shelly\.\d+\.[^.]+\.EM\d*)\.Voltage([ABC])$/,
    phase: (p) => {
      var _a;
      return (_a = { A: 1, B: 2, C: 3 }[p]) != null ? _a : 0;
    },
    label: (g) => `Shelly (${g.split(".").slice(0, 3).join(".")})`
  },
  {
    // Shelly 3EM Gen1: Emeter0/1/2.Voltage.
    rank: 2,
    regex: /^(shelly\.\d+\.[^.]+)\.Emeter([012])\.Voltage$/,
    phase: (p) => Number(p) + 1,
    label: (g) => `Shelly (${g})`
  }
];
const DISCOVERY_PATTERNS = ["tibberlink.*.Voltage_L*", "smartmeter.*_7_0__255.value", "shelly.*.Voltage*"];
function findVoltageCandidates(ids) {
  var _a;
  const groups = /* @__PURE__ */ new Map();
  for (const id of ids) {
    for (const p of PATTERNS) {
      const m = p.regex.exec(id);
      if (!(m == null ? void 0 : m[1]) || !m[2]) {
        continue;
      }
      const phase = p.phase(m[2]);
      if (phase < 1 || phase > 3) {
        continue;
      }
      const g = (_a = groups.get(m[1])) != null ? _a : { rank: p.rank, label: p.label(m[1]), phases: {} };
      g.phases[phase] = id;
      groups.set(m[1], g);
      break;
    }
  }
  return [...groups.values()].map((g) => {
    var _a2, _b, _c;
    return {
      rank: g.rank,
      label: g.label,
      voltageL1: (_a2 = g.phases[1]) != null ? _a2 : "",
      voltageL2: (_b = g.phases[2]) != null ? _b : "",
      voltageL3: (_c = g.phases[3]) != null ? _c : "",
      phases: Object.keys(g.phases).length
    };
  }).sort((a, b) => a.rank - b.rank || b.phases - a.phases || a.label.localeCompare(b.label)).map(({ rank: _rank, ...c }) => c);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DISCOVERY_PATTERNS,
  findVoltageCandidates
});
//# sourceMappingURL=discovery.js.map
