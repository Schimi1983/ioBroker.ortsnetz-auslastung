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
var response_exports = {};
__export(response_exports, {
  errorText: () => errorText,
  parseResponse: () => parseResponse
});
module.exports = __toCommonJS(response_exports);
const LIGHTS = ["green", "yellow", "red", "unavailable"];
const RECOMMENDATIONS = ["charge", "discharge", "none"];
function pick(v, allowed) {
  return typeof v === "string" && allowed.includes(v) ? v : null;
}
function count(v) {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null;
}
function obj(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function parseResponse(body) {
  const b = obj(body);
  const s = obj(b.status);
  const rd = obj(b.redispatch);
  const updated = typeof rd.data_updated_at === "string" ? Date.parse(rd.data_updated_at) : NaN;
  return {
    status: {
      l1: pick(s.l1, LIGHTS),
      l2: pick(s.l2, LIGHTS),
      l3: pick(s.l3, LIGHTS),
      overall: pick(s.overall, LIGHTS)
    },
    storageRecommendation: pick(b.storage_recommendation, RECOMMENDATIONS),
    redispatch: {
      active: typeof rd.active === "boolean" ? rd.active : null,
      affectedUnits: count(rd.affected_units),
      activeMeasures: count(rd.active_measures),
      dataUpdatedAt: Number.isFinite(updated) ? updated : null
    }
  };
}
function errorText(status, body) {
  let detail = body.trim();
  try {
    const j = obj(JSON.parse(body));
    if (typeof j.detail === "string") {
      detail = j.detail;
    } else if (Array.isArray(j.detail)) {
      detail = j.detail.map((d) => {
        const o = obj(d);
        const loc = Array.isArray(o.loc) ? o.loc.filter((x) => x !== "body").join(".") : "";
        return `${loc ? `${loc}: ` : ""}${typeof o.msg === "string" ? o.msg : JSON.stringify(d)}`;
      }).join("; ");
    } else if (typeof j.message === "string") {
      detail = j.message;
    }
  } catch {
  }
  return `HTTP ${status}${detail ? `: ${detail.slice(0, 300)}` : ""}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  errorText,
  parseResponse
});
//# sourceMappingURL=response.js.map
