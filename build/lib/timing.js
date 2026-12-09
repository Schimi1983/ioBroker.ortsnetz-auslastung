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
var timing_exports = {};
__export(timing_exports, {
  INTERVAL_MS: () => INTERVAL_MS,
  msUntilNextUpload: () => msUntilNextUpload
});
module.exports = __toCommonJS(timing_exports);
const INTERVAL_MS = 5 * 6e4;
function msUntilNextUpload(now, offsetMs) {
  const next = Math.floor(now / INTERVAL_MS) * INTERVAL_MS + offsetMs;
  const ms = next > now ? next - now : next + INTERVAL_MS - now;
  return ms < INTERVAL_MS / 2 ? ms + INTERVAL_MS : ms;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  INTERVAL_MS,
  msUntilNextUpload
});
//# sourceMappingURL=timing.js.map
