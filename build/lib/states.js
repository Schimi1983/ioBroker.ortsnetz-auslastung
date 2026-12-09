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
  de: "green = normal, yellow = Warnung, red = kritisch, unavailable = nicht gemessen",
  ru: "green = \u043D\u043E\u0440\u043C\u0430, yellow = \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435, red = \u043A\u0440\u0438\u0442\u0438\u0447\u043D\u043E, unavailable = \u043D\u0435 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u043E",
  pt: "green = normal, yellow = aviso, red = cr\xEDtico, unavailable = n\xE3o medido",
  nl: "green = normaal, yellow = waarschuwing, red = kritiek, unavailable = niet gemeten",
  fr: "green = normal, yellow = avertissement, red = critique, unavailable = non mesur\xE9",
  it: "green = normale, yellow = avviso, red = critico, unavailable = non misurato",
  es: "green = normal, yellow = advertencia, red = cr\xEDtico, unavailable = no medido",
  pl: "green = normalnie, yellow = ostrze\u017Cenie, red = krytycznie, unavailable = brak pomiaru",
  uk: "green = \u043D\u043E\u0440\u043C\u0430, yellow = \u043F\u043E\u043F\u0435\u0440\u0435\u0434\u0436\u0435\u043D\u043D\u044F, red = \u043A\u0440\u0438\u0442\u0438\u0447\u043D\u043E, unavailable = \u043D\u0435 \u0432\u0438\u043C\u0456\u0440\u044F\u043D\u043E",
  "zh-cn": "green = \u6B63\u5E38\uFF0Cyellow = \u8B66\u544A\uFF0Cred = \u4E25\u91CD\uFF0Cunavailable = \u672A\u6D4B\u91CF"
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
      de: "Zuletzt angenommene PV-Leistung, Akkukapazit\xE4t und Z\xE4hlermodell; damit werden sie auf dem Server gel\xF6scht, wenn ein Feld geleert wird",
      ru: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u043F\u0440\u0438\u043D\u044F\u0442\u044B\u0435 \u043C\u043E\u0449\u043D\u043E\u0441\u0442\u044C \u0424\u042D\u0421, \u0451\u043C\u043A\u043E\u0441\u0442\u044C \u0430\u043A\u043A\u0443\u043C\u0443\u043B\u044F\u0442\u043E\u0440\u0430 \u0438 \u043C\u043E\u0434\u0435\u043B\u044C \u0441\u0447\u0451\u0442\u0447\u0438\u043A\u0430; \u043D\u0443\u0436\u043D\u044B, \u0447\u0442\u043E\u0431\u044B \u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0438\u0445 \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435, \u0435\u0441\u043B\u0438 \u043F\u043E\u043B\u0435 \u043E\u0447\u0438\u0449\u0435\u043D\u043E",
      pt: "\xDAltima pot\xEAncia FV, capacidade da bateria e modelo do contador aceites; usados para os apagar no servidor quando um campo \xE9 esvaziado",
      nl: "Laatst geaccepteerd PV-vermogen, accucapaciteit en metermodel; worden gebruikt om ze op de server te wissen als een veld leeg wordt gemaakt",
      fr: "Derni\xE8res puissance PV, capacit\xE9 de batterie et mod\xE8le de compteur accept\xE9s ; servent \xE0 les supprimer sur le serveur lorsqu\u2019un champ est vid\xE9",
      it: "Ultimi potenza FV, capacit\xE0 della batteria e modello del contatore accettati; servono a cancellarli sul server quando un campo viene svuotato",
      es: "\xDAltima potencia FV, capacidad de bater\xEDa y modelo de contador aceptados; se usan para borrarlos en el servidor cuando se vac\xEDa un campo",
      pl: "Ostatnio przyj\u0119ta moc PV, pojemno\u015B\u0107 akumulatora i model licznika; s\u0142u\u017C\u0105 do usuni\u0119cia ich na serwerze, gdy pole zostanie wyczyszczone",
      uk: "\u041E\u0441\u0442\u0430\u043D\u043D\u0456 \u043F\u0440\u0438\u0439\u043D\u044F\u0442\u0456 \u043F\u043E\u0442\u0443\u0436\u043D\u0456\u0441\u0442\u044C \u0421\u0415\u0421, \u0454\u043C\u043D\u0456\u0441\u0442\u044C \u0430\u043A\u0443\u043C\u0443\u043B\u044F\u0442\u043E\u0440\u0430 \u0442\u0430 \u043C\u043E\u0434\u0435\u043B\u044C \u043B\u0456\u0447\u0438\u043B\u044C\u043D\u0438\u043A\u0430; \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u0456, \u0449\u043E\u0431 \u0432\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u0457\u0445 \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0456, \u044F\u043A\u0449\u043E \u043F\u043E\u043B\u0435 \u043E\u0447\u0438\u0449\u0435\u043D\u043E",
      "zh-cn": "\u4E0A\u6B21\u88AB\u63A5\u53D7\u7684\u5149\u4F0F\u529F\u7387\u3001\u7535\u6C60\u5BB9\u91CF\u548C\u7535\u8868\u578B\u53F7\uFF1B\u6E05\u7A7A\u67D0\u4E2A\u5B57\u6BB5\u65F6\u7528\u4E8E\u5728\u670D\u52A1\u5668\u4E0A\u5220\u9664\u5B83\u4EEC"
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
      de: "charge = Spannung zu hoch, Laden eines Akkus hilft; discharge = Spannung zu niedrig, Entladen hilft; none = nichts tun",
      ru: "charge = \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0432\u044B\u0441\u043E\u043A\u043E\u0435, \u043F\u043E\u043C\u043E\u0433\u0430\u0435\u0442 \u0437\u0430\u0440\u044F\u0434\u043A\u0430 \u0430\u043A\u043A\u0443\u043C\u0443\u043B\u044F\u0442\u043E\u0440\u0430; discharge = \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u043D\u0438\u0437\u043A\u043E\u0435, \u043F\u043E\u043C\u043E\u0433\u0430\u0435\u0442 \u0440\u0430\u0437\u0440\u044F\u0434\u043A\u0430; none = \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u0434\u0435\u043B\u0430\u0442\u044C",
      pt: "charge = tens\xE3o demasiado alta, carregar uma bateria ajuda; discharge = tens\xE3o demasiado baixa, descarregar ajuda; none = nenhuma a\xE7\xE3o",
      nl: "charge = spanning te hoog, een accu laden helpt; discharge = spanning te laag, ontladen helpt; none = niets doen",
      fr: "charge = tension trop \xE9lev\xE9e, charger une batterie aide ; discharge = tension trop basse, d\xE9charger aide ; none = aucune action",
      it: "charge = tensione troppo alta, caricare una batteria aiuta; discharge = tensione troppo bassa, scaricare aiuta; none = nessuna azione",
      es: "charge = tensi\xF3n demasiado alta, cargar una bater\xEDa ayuda; discharge = tensi\xF3n demasiado baja, descargar ayuda; none = ninguna acci\xF3n",
      pl: "charge = napi\u0119cie za wysokie, \u0142adowanie akumulatora pomaga; discharge = napi\u0119cie za niskie, roz\u0142adowanie pomaga; none = nic nie robi\u0107",
      uk: "charge = \u043D\u0430\u043F\u0440\u0443\u0433\u0430 \u0437\u0430\u0432\u0438\u0441\u043E\u043A\u0430, \u0434\u043E\u043F\u043E\u043C\u0430\u0433\u0430\u0454 \u0437\u0430\u0440\u044F\u0434\u0436\u0430\u043D\u043D\u044F \u0430\u043A\u0443\u043C\u0443\u043B\u044F\u0442\u043E\u0440\u0430; discharge = \u043D\u0430\u043F\u0440\u0443\u0433\u0430 \u0437\u0430\u043D\u0438\u0437\u044C\u043A\u0430, \u0434\u043E\u043F\u043E\u043C\u0430\u0433\u0430\u0454 \u0440\u043E\u0437\u0440\u044F\u0434\u0436\u0430\u043D\u043D\u044F; none = \u043D\u0456\u0447\u043E\u0433\u043E \u043D\u0435 \u0440\u043E\u0431\u0438\u0442\u0438",
      "zh-cn": "charge = \u7535\u538B\u8FC7\u9AD8\uFF0C\u7ED9\u7535\u6C60\u5145\u7535\u6709\u5E2E\u52A9\uFF1Bdischarge = \u7535\u538B\u8FC7\u4F4E\uFF0C\u653E\u7535\u6709\u5E2E\u52A9\uFF1Bnone = \u65E0\u9700\u64CD\u4F5C"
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
      de: "true = mindestens 3 Anlagen und 2 Ma\xDFnahmen im Umkreis von 50 km in der letzten Stunde; null = unbekannt",
      ru: "true = \u043D\u0435 \u043C\u0435\u043D\u0435\u0435 3 \u0441\u0442\u0430\u043D\u0446\u0438\u0439 \u0438 2 \u043C\u0435\u0440 \u0432 \u0440\u0430\u0434\u0438\u0443\u0441\u0435 50 \u043A\u043C \u0437\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0447\u0430\u0441; null = \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",
      pt: "true = pelo menos 3 centrais e 2 medidas num raio de 50 km na \xFAltima hora; null = desconhecido",
      nl: "true = minstens 3 installaties en 2 maatregelen binnen 50 km in het afgelopen uur; null = onbekend",
      fr: "true = au moins 3 centrales et 2 mesures dans un rayon de 50 km au cours de la derni\xE8re heure ; null = inconnu",
      it: "true = almeno 3 impianti e 2 misure entro 50 km nell\u2019ultima ora; null = sconosciuto",
      es: "true = al menos 3 plantas y 2 medidas en un radio de 50 km en la \xFAltima hora; null = desconocido",
      pl: "true = co najmniej 3 instalacje i 2 dzia\u0142ania w promieniu 50 km w ostatniej godzinie; null = nieznane",
      uk: "true = \u0449\u043E\u043D\u0430\u0439\u043C\u0435\u043D\u0448\u0435 3 \u0441\u0442\u0430\u043D\u0446\u0456\u0457 \u0442\u0430 2 \u0437\u0430\u0445\u043E\u0434\u0438 \u0432 \u0440\u0430\u0434\u0456\u0443\u0441\u0456 50 \u043A\u043C \u0437\u0430 \u043E\u0441\u0442\u0430\u043D\u043D\u044E \u0433\u043E\u0434\u0438\u043D\u0443; null = \u043D\u0435\u0432\u0456\u0434\u043E\u043C\u043E",
      "zh-cn": "true = \u8FC7\u53BB\u4E00\u5C0F\u65F6\u5185 50 \u516C\u91CC\u8303\u56F4\u5185\u81F3\u5C11 3 \u5EA7\u7535\u7AD9\u548C 2 \u9879\u63AA\u65BD\uFF1Bnull = \u672A\u77E5"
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
