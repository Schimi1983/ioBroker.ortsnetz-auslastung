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
var states_exports = {};
__export(states_exports, {
  CHANNELS: () => CHANNELS,
  OWN_STATES: () => OWN_STATES
});
module.exports = __toCommonJS(states_exports);
const CHANNELS = [
  { id: "status", name: { en: "Rating of the local grid", de: "Bewertung des Ortsnetzes" } },
  { id: "redispatch", name: { en: "Redispatch within 50 km", de: "Redispatch im Umkreis von 50 km" } }
];
const LIGHT_STATES = {
  green: "green",
  yellow: "yellow",
  red: "red",
  unavailable: "unavailable"
};
const LIGHT_DESC = {
  en: "green = normal, yellow = warning, red = critical, unavailable = not measured",
  de: "green = normal, yellow = Warnung, red = kritisch, unavailable = nicht gemessen"
};
const OWN_STATES = [
  {
    id: "info.lastUpload",
    name: { en: "Last accepted measurement", de: "Letzte angenommene Messung" },
    type: "number",
    role: "value.time"
  },
  {
    id: "info.lastError",
    name: { en: "Last problem (empty = all fine)", de: "Letztes Problem (leer = alles in Ordnung)" },
    type: "string",
    role: "text"
  },
  {
    id: "info.lastPayload",
    name: { en: "Last transmitted data", de: "Zuletzt \xFCbertragene Daten" },
    type: "string",
    role: "json"
  },
  {
    id: "info.sentSiteData",
    name: { en: "Site data stored on the server", de: "Auf dem Server gespeicherte Anlagendaten" },
    type: "string",
    role: "json",
    desc: {
      en: "Last accepted PV size, battery capacity and meter model; used to delete them on the server when a field is emptied",
      de: "Zuletzt angenommene PV-Leistung, Akkukapazit\xE4t und Z\xE4hlermodell; damit werden sie auf dem Server gel\xF6scht, wenn ein Feld geleert wird"
    }
  },
  {
    id: "status.overall",
    name: { en: "Traffic light overall", de: "Ampel gesamt" },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.l1",
    name: { en: "Traffic light L1", de: "Ampel L1" },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.l2",
    name: { en: "Traffic light L2", de: "Ampel L2" },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.l3",
    name: { en: "Traffic light L3", de: "Ampel L3" },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.storageRecommendation",
    name: { en: "Storage recommendation", de: "Speicherempfehlung" },
    type: "string",
    role: "text",
    states: { charge: "charge", discharge: "discharge", none: "none" },
    desc: {
      en: "charge = voltage too high, charging a battery helps; discharge = voltage too low, discharging helps; none = no action",
      de: "charge = Spannung zu hoch, Laden eines Akkus hilft; discharge = Spannung zu niedrig, Entladen hilft; none = nichts tun"
    }
  },
  {
    id: "redispatch.active",
    name: { en: "Redispatch active nearby", de: "Redispatch in der N\xE4he aktiv" },
    type: "boolean",
    role: "indicator",
    desc: {
      en: "true = at least 3 plants and 2 measures within 50 km in the last hour; null = unknown",
      de: "true = mindestens 3 Anlagen und 2 Ma\xDFnahmen im Umkreis von 50 km in der letzten Stunde; null = unbekannt"
    }
  },
  {
    id: "redispatch.affectedUnits",
    name: { en: "Affected PV/wind plants", de: "Betroffene PV-/Windanlagen" },
    type: "number",
    role: "value"
  },
  {
    id: "redispatch.activeMeasures",
    name: { en: "Redispatch measures", de: "Redispatch-Ma\xDFnahmen" },
    type: "number",
    role: "value"
  },
  {
    id: "redispatch.dataUpdated",
    name: { en: "Redispatch data as of", de: "Stand der Redispatch-Daten" },
    type: "number",
    role: "value.time"
  }
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CHANNELS,
  OWN_STATES
});
//# sourceMappingURL=states.js.map
