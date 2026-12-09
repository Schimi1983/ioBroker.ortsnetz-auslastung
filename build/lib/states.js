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
  {
    id: "status",
    name: {
      en: "Rating of the local grid",
      de: "Bewertung des Ortsnetzes",
      ru: "\u041E\u0446\u0435\u043D\u043A\u0430 \u043C\u0435\u0441\u0442\u043D\u043E\u0439 \u0441\u0435\u0442\u0438",
      pt: "Avalia\xE7\xE3o da rede local",
      nl: "Beoordeling van het lokale net",
      fr: "\xC9valuation du r\xE9seau local",
      it: "Valutazione della rete locale",
      es: "Valoraci\xF3n de la red local",
      pl: "Ocena sieci lokalnej",
      uk: "\u041E\u0446\u0456\u043D\u043A\u0430 \u043C\u0456\u0441\u0446\u0435\u0432\u043E\u0457 \u043C\u0435\u0440\u0435\u0436\u0456",
      "zh-cn": "\u672C\u5730\u7535\u7F51\u8BC4\u4F30"
    }
  },
  {
    id: "redispatch",
    name: {
      en: "Redispatch within 50 km",
      de: "Redispatch im Umkreis von 50 km",
      ru: "\u0420\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0432 \u0440\u0430\u0434\u0438\u0443\u0441\u0435 50 \u043A\u043C",
      pt: "Redispatch num raio de 50 km",
      nl: "Redispatch binnen 50 km",
      fr: "Redispatch dans un rayon de 50 km",
      it: "Redispatch entro 50 km",
      es: "Redispatch en un radio de 50 km",
      pl: "Redispatch w promieniu 50 km",
      uk: "\u0420\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0456\u044F \u0432 \u0440\u0430\u0434\u0456\u0443\u0441\u0456 50 \u043A\u043C",
      "zh-cn": "50 \u516C\u91CC\u5185\u7684\u518D\u8C03\u5EA6"
    }
  }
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
    name: {
      en: "Last accepted measurement",
      de: "Letzte angenommene Messung",
      ru: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0435\u0435 \u043F\u0440\u0438\u043D\u044F\u0442\u043E\u0435 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u0435",
      pt: "\xDAltima medi\xE7\xE3o aceite",
      nl: "Laatst geaccepteerde meting",
      fr: "Derni\xE8re mesure accept\xE9e",
      it: "Ultima misura accettata",
      es: "\xDAltima medici\xF3n aceptada",
      pl: "Ostatni przyj\u0119ty pomiar",
      uk: "\u041E\u0441\u0442\u0430\u043D\u043D\u0454 \u043F\u0440\u0438\u0439\u043D\u044F\u0442\u0435 \u0432\u0438\u043C\u0456\u0440\u044E\u0432\u0430\u043D\u043D\u044F",
      "zh-cn": "\u4E0A\u6B21\u88AB\u63A5\u53D7\u7684\u6D4B\u91CF"
    },
    type: "number",
    role: "value.time"
  },
  {
    id: "info.lastError",
    name: {
      en: "Last problem (empty = all fine)",
      de: "Letztes Problem (leer = alles in Ordnung)",
      ru: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u0430 (\u043F\u0443\u0441\u0442\u043E = \u0432\u0441\u0451 \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435)",
      pt: "\xDAltimo problema (vazio = tudo bem)",
      nl: "Laatste probleem (leeg = alles in orde)",
      fr: "Dernier probl\xE8me (vide = tout va bien)",
      it: "Ultimo problema (vuoto = tutto ok)",
      es: "\xDAltimo problema (vac\xEDo = todo bien)",
      pl: "Ostatni problem (pusto = wszystko w porz\u0105dku)",
      uk: "\u041E\u0441\u0442\u0430\u043D\u043D\u044F \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u0430 (\u043F\u043E\u0440\u043E\u0436\u043D\u044C\u043E = \u0432\u0441\u0435 \u0433\u0430\u0440\u0430\u0437\u0434)",
      "zh-cn": "\u6700\u8FD1\u7684\u95EE\u9898\uFF08\u7A7A = \u4E00\u5207\u6B63\u5E38\uFF09"
    },
    type: "string",
    role: "text"
  },
  {
    id: "info.lastPayload",
    name: {
      en: "Last transmitted data",
      de: "Zuletzt \xFCbertragene Daten",
      ru: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435",
      pt: "\xDAltimos dados enviados",
      nl: "Laatst verzonden gegevens",
      fr: "Derni\xE8res donn\xE9es envoy\xE9es",
      it: "Ultimi dati inviati",
      es: "\xDAltimos datos enviados",
      pl: "Ostatnio wys\u0142ane dane",
      uk: "\u041E\u0441\u0442\u0430\u043D\u043D\u0456 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u043D\u0456 \u0434\u0430\u043D\u0456",
      "zh-cn": "\u4E0A\u6B21\u53D1\u9001\u7684\u6570\u636E"
    },
    type: "string",
    role: "json"
  },
  {
    id: "info.sentSiteData",
    name: {
      en: "Site data stored on the server",
      de: "Auf dem Server gespeicherte Anlagendaten",
      ru: "\u0414\u0430\u043D\u043D\u044B\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0438, \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435",
      pt: "Dados da instala\xE7\xE3o guardados no servidor",
      nl: "Op de server opgeslagen installatiegegevens",
      fr: "Donn\xE9es de l\u2019installation enregistr\xE9es sur le serveur",
      it: "Dati dell\u2019impianto salvati sul server",
      es: "Datos de la instalaci\xF3n guardados en el servidor",
      pl: "Dane instalacji zapisane na serwerze",
      uk: "\u0414\u0430\u043D\u0456 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0438, \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u0456 \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0456",
      "zh-cn": "\u670D\u52A1\u5668\u4E0A\u4FDD\u5B58\u7684\u7CFB\u7EDF\u6570\u636E"
    },
    type: "string",
    role: "json",
    desc: {
      en: "Last accepted PV size, battery capacity and meter model; used to delete them on the server when a field is emptied",
      de: "Zuletzt angenommene PV-Leistung, Akkukapazit\xE4t und Z\xE4hlermodell; damit werden sie auf dem Server gel\xF6scht, wenn ein Feld geleert wird"
    }
  },
  {
    id: "status.overall",
    name: {
      en: "Traffic light overall",
      de: "Ampel gesamt",
      ru: "\u0421\u0432\u0435\u0442\u043E\u0444\u043E\u0440 \u043E\u0431\u0449\u0438\u0439",
      pt: "Sem\xE1foro geral",
      nl: "Stoplicht totaal",
      fr: "Feu tricolore global",
      it: "Semaforo complessivo",
      es: "Sem\xE1foro general",
      pl: "Sygnalizator og\xF3lny",
      uk: "\u0421\u0432\u0456\u0442\u043B\u043E\u0444\u043E\u0440 \u0437\u0430\u0433\u0430\u043B\u044C\u043D\u0438\u0439",
      "zh-cn": "\u603B\u4F53\u4EA4\u901A\u706F"
    },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.l1",
    name: {
      en: "Traffic light L1",
      de: "Ampel L1",
      ru: "\u0421\u0432\u0435\u0442\u043E\u0444\u043E\u0440 L1",
      pt: "Sem\xE1foro L1",
      nl: "Stoplicht L1",
      fr: "Feu tricolore L1",
      it: "Semaforo L1",
      es: "Sem\xE1foro L1",
      pl: "Sygnalizator L1",
      uk: "\u0421\u0432\u0456\u0442\u043B\u043E\u0444\u043E\u0440 L1",
      "zh-cn": "\u4EA4\u901A\u706F L1"
    },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.l2",
    name: {
      en: "Traffic light L2",
      de: "Ampel L2",
      ru: "\u0421\u0432\u0435\u0442\u043E\u0444\u043E\u0440 L2",
      pt: "Sem\xE1foro L2",
      nl: "Stoplicht L2",
      fr: "Feu tricolore L2",
      it: "Semaforo L2",
      es: "Sem\xE1foro L2",
      pl: "Sygnalizator L2",
      uk: "\u0421\u0432\u0456\u0442\u043B\u043E\u0444\u043E\u0440 L2",
      "zh-cn": "\u4EA4\u901A\u706F L2"
    },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.l3",
    name: {
      en: "Traffic light L3",
      de: "Ampel L3",
      ru: "\u0421\u0432\u0435\u0442\u043E\u0444\u043E\u0440 L3",
      pt: "Sem\xE1foro L3",
      nl: "Stoplicht L3",
      fr: "Feu tricolore L3",
      it: "Semaforo L3",
      es: "Sem\xE1foro L3",
      pl: "Sygnalizator L3",
      uk: "\u0421\u0432\u0456\u0442\u043B\u043E\u0444\u043E\u0440 L3",
      "zh-cn": "\u4EA4\u901A\u706F L3"
    },
    type: "string",
    role: "text",
    states: LIGHT_STATES,
    desc: LIGHT_DESC
  },
  {
    id: "status.storageRecommendation",
    name: {
      en: "Storage recommendation",
      de: "Speicherempfehlung",
      ru: "\u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0438\u044F \u0434\u043B\u044F \u0430\u043A\u043A\u0443\u043C\u0443\u043B\u044F\u0442\u043E\u0440\u0430",
      pt: "Recomenda\xE7\xE3o para a bateria",
      nl: "Opslagadvies",
      fr: "Recommandation pour la batterie",
      it: "Raccomandazione per la batteria",
      es: "Recomendaci\xF3n para la bater\xEDa",
      pl: "Zalecenie dla magazynu energii",
      uk: "\u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0456\u044F \u0434\u043B\u044F \u0430\u043A\u0443\u043C\u0443\u043B\u044F\u0442\u043E\u0440\u0430",
      "zh-cn": "\u50A8\u80FD\u7535\u6C60\u5EFA\u8BAE"
    },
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
    name: {
      en: "Redispatch active nearby",
      de: "Redispatch in der N\xE4he aktiv",
      ru: "\u0420\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u043F\u043E\u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u0430",
      pt: "Redispatch ativo nas proximidades",
      nl: "Redispatch actief in de buurt",
      fr: "Redispatch actif \xE0 proximit\xE9",
      it: "Redispatch attivo nelle vicinanze",
      es: "Redispatch activo cerca",
      pl: "Redispatch aktywny w pobli\u017Cu",
      uk: "\u0420\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0456\u044F \u043F\u043E\u0431\u043B\u0438\u0437\u0443 \u0430\u043A\u0442\u0438\u0432\u043D\u0430",
      "zh-cn": "\u9644\u8FD1\u518D\u8C03\u5EA6\u5DF2\u542F\u7528"
    },
    type: "boolean",
    role: "indicator",
    desc: {
      en: "true = at least 3 plants and 2 measures within 50 km in the last hour; null = unknown",
      de: "true = mindestens 3 Anlagen und 2 Ma\xDFnahmen im Umkreis von 50 km in der letzten Stunde; null = unbekannt"
    }
  },
  {
    id: "redispatch.affectedUnits",
    name: {
      en: "Affected PV/wind plants",
      de: "Betroffene PV-/Windanlagen",
      ru: "\u0417\u0430\u0442\u0440\u043E\u043D\u0443\u0442\u044B\u0435 \u0441\u043E\u043B\u043D\u0435\u0447\u043D\u044B\u0435/\u0432\u0435\u0442\u0440\u043E\u0432\u044B\u0435 \u0441\u0442\u0430\u043D\u0446\u0438\u0438",
      pt: "Centrais FV/e\xF3licas afetadas",
      nl: "Getroffen PV-/windinstallaties",
      fr: "Centrales PV/\xE9oliennes concern\xE9es",
      it: "Impianti FV/eolici interessati",
      es: "Plantas FV/e\xF3licas afectadas",
      pl: "Obj\u0119te instalacje PV/wiatrowe",
      uk: "\u0417\u0430\u0434\u0456\u044F\u043D\u0456 \u0441\u043E\u043D\u044F\u0447\u043D\u0456/\u0432\u0456\u0442\u0440\u043E\u0432\u0456 \u0441\u0442\u0430\u043D\u0446\u0456\u0457",
      "zh-cn": "\u53D7\u5F71\u54CD\u7684\u5149\u4F0F/\u98CE\u7535\u7AD9"
    },
    type: "number",
    role: "value"
  },
  {
    id: "redispatch.activeMeasures",
    name: {
      en: "Redispatch measures",
      de: "Redispatch-Ma\xDFnahmen",
      ru: "\u041C\u0435\u0440\u044B \u0440\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0438\u0438",
      pt: "Medidas de redispatch",
      nl: "Redispatch-maatregelen",
      fr: "Mesures de redispatch",
      it: "Misure di redispatch",
      es: "Medidas de redispatch",
      pl: "Dzia\u0142ania redispatch",
      uk: "\u0417\u0430\u0445\u043E\u0434\u0438 \u0440\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0456\u0457",
      "zh-cn": "\u518D\u8C03\u5EA6\u63AA\u65BD"
    },
    type: "number",
    role: "value"
  },
  {
    id: "redispatch.dataUpdated",
    name: {
      en: "Redispatch data as of",
      de: "Stand der Redispatch-Daten",
      ru: "\u0414\u0430\u043D\u043D\u044B\u0435 \u0440\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0438\u0438 \u043D\u0430",
      pt: "Dados de redispatch de",
      nl: "Redispatch-gegevens per",
      fr: "Donn\xE9es de redispatch au",
      it: "Dati di redispatch al",
      es: "Datos de redispatch a fecha de",
      pl: "Dane redispatch z dnia",
      uk: "\u0414\u0430\u043D\u0456 \u0440\u0435\u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0438\u0437\u0430\u0446\u0456\u0457 \u043D\u0430",
      "zh-cn": "\u518D\u8C03\u5EA6\u6570\u636E\u65F6\u95F4"
    },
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
