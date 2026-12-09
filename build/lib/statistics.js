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
var statistics_exports = {};
__export(statistics_exports, {
  StatsCollector: () => StatsCollector
});
module.exports = __toCommonJS(statistics_exports);
class StatsCollector {
  windows = /* @__PURE__ */ new Map();
  /**
   * Adds a valid value.
   *
   * @param key measurement key
   * @param value value in API units
   */
  add(key, value) {
    const w = this.windows.get(key);
    if (!w) {
      this.windows.set(key, { min: value, max: value, sum: value, count: 1 });
      return;
    }
    w.min = Math.min(w.min, value);
    w.max = Math.max(w.max, value);
    w.sum += value;
    w.count++;
  }
  /**
   * Returns the statistics of a key, or null with fewer than two values: one value is
   * just the current reading and adds nothing to the transmitted measurement.
   *
   * @param key measurement key
   */
  get(key) {
    const w = this.windows.get(key);
    if (!w || w.count < 2) {
      return null;
    }
    return { min: w.min, max: w.max, avg: w.sum / w.count, count: w.count };
  }
  /** Starts a new interval. */
  reset() {
    this.windows.clear();
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  StatsCollector
});
//# sourceMappingURL=statistics.js.map
