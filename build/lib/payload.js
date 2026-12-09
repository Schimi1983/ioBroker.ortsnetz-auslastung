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
var payload_exports = {};
__export(payload_exports, {
  MAX_BATTERY_CAPACITY_KWH: () => MAX_BATTERY_CAPACITY_KWH,
  MAX_FORECAST_KWH_PER_KWP: () => MAX_FORECAST_KWH_PER_KWP,
  buildPayload: () => buildPayload,
  parseSiteData: () => parseSiteData,
  round: () => round
});
module.exports = __toCommonJS(payload_exports);
const MAX_FORECAST_KWH_PER_KWP = 10;
function parseSiteData(json) {
  if (typeof json !== "string" || !json) {
    return null;
  }
  try {
    const o = JSON.parse(json);
    return {
      plantCapacityKwp: typeof o.plantCapacityKwp === "number" ? o.plantCapacityKwp : null,
      batteryCapacityKwh: typeof o.batteryCapacityKwh === "number" ? o.batteryCapacityKwh : null,
      smartmeterModel: typeof o.smartmeterModel === "string" ? o.smartmeterModel : ""
    };
  } catch {
    return null;
  }
}
const MAX_BATTERY_CAPACITY_KWH = 150;
function round(v, decimals) {
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
}
function addStats(p, field, s, decimals) {
  if (!s) {
    return;
  }
  p[`${field}_min`] = round(s.min, decimals);
  p[`${field}_max`] = round(s.max, decimals);
  p[`${field}_avg`] = round(s.avg, decimals);
}
function buildPayload(input) {
  const r = input.readings;
  const notes = [];
  const phases = [r.voltageL1, r.voltageL2, r.voltageL3];
  if (phases.every((v) => v === null) && r.emergencyPower === null) {
    return { payload: null, reason: "noVoltage", notes };
  }
  const p = {
    observed_at: input.observedAt.toISOString(),
    latitude: round(input.latitude, input.coordinateDecimals),
    longitude: round(input.longitude, input.coordinateDecimals),
    l1_v: r.voltageL1 === null ? -1 : round(r.voltageL1, 2),
    l2_v: r.voltageL2 === null ? -1 : round(r.voltageL2, 2),
    l3_v: r.voltageL3 === null ? -1 : round(r.voltageL3, 2)
  };
  if (r.voltageL1 !== null) {
    addStats(p, "l1_v", input.stats.voltageL1, 2);
  }
  if (r.voltageL2 !== null) {
    addStats(p, "l2_v", input.stats.voltageL2, 2);
  }
  if (r.voltageL3 !== null) {
    addStats(p, "l3_v", input.stats.voltageL3, 2);
  }
  if (r.frequency !== null) {
    p.grid_frequency_hz = round(r.frequency, 3);
    addStats(p, "grid_frequency_hz", input.stats.frequency, 3);
  }
  if (r.currentL1 !== null) {
    p.l1_a = round(r.currentL1, 2);
  }
  if (r.currentL2 !== null) {
    p.l2_a = round(r.currentL2, 2);
  }
  if (r.currentL3 !== null) {
    p.l3_a = round(r.currentL3, 2);
  }
  if (r.gridPower !== null) {
    p.grid_power_w = round(r.gridPower, 1);
  }
  if (r.apparentPower !== null) {
    p.apparent_power_va = round(r.apparentPower, 1);
  }
  if (r.powerFactor !== null) {
    if (p.apparent_power_va === 0) {
      notes.push("powerFactorWithoutApparentPower");
    } else {
      p.power_factor = round(r.powerFactor, 3);
    }
  }
  if (r.batterySoc !== null) {
    p.battery_soc_percent = round(r.batterySoc, 1);
  }
  if (r.pvForecast !== null) {
    const kwp = input.plantCapacityKwp;
    if (kwp === null) {
      notes.push("forecastWithoutPlantCapacity");
    } else if (r.pvForecast > kwp * MAX_FORECAST_KWH_PER_KWP) {
      notes.push("forecastTooHigh");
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
    } else if ((prev == null ? void 0 : prev.plantCapacityKwp) != null) {
      p.plant_capacity_kwp = null;
      notes.push("plantCapacityDeleted");
    }
    if (s.batteryCapacityKwh !== null) {
      p.battery_capacity = round(s.batteryCapacityKwh, 3);
    } else if ((prev == null ? void 0 : prev.batteryCapacityKwh) != null) {
      p.battery_capacity = null;
      notes.push("batteryCapacityDeleted");
    }
    if (s.smartmeterModel) {
      p.smartmeter_model = s.smartmeterModel.slice(0, 120);
    } else if (prev == null ? void 0 : prev.smartmeterModel) {
      p.smartmeter_model = null;
      notes.push("smartmeterModelDeleted");
    }
  }
  p.integration_version = input.integrationVersion.slice(0, 32);
  return { payload: p, notes };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_BATTERY_CAPACITY_KWH,
  MAX_FORECAST_KWH_PER_KWP,
  buildPayload,
  parseSiteData,
  round
});
//# sourceMappingURL=payload.js.map
