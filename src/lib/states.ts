/**
 * Own objects of the adapter (besides info.connection from io-package.json).
 */

/** Definition of an own state. */
export interface OwnState {
    id: string;
    name: ioBroker.StringOrTranslated;
    type: ioBroker.CommonType;
    role: string;
    unit?: string;
    states?: Record<string, string>;
    desc?: ioBroker.StringOrTranslated;
}

/** Channels with their names. */
export const CHANNELS: { id: string; name: ioBroker.StringOrTranslated }[] = [
    { id: 'status', name: { en: 'Rating of the local grid', de: 'Bewertung des Ortsnetzes' } },
    { id: 'redispatch', name: { en: 'Redispatch within 50 km', de: 'Redispatch im Umkreis von 50 km' } },
];

const LIGHT_STATES: Record<string, string> = {
    green: 'green',
    yellow: 'yellow',
    red: 'red',
    unavailable: 'unavailable',
};

const LIGHT_DESC: ioBroker.StringOrTranslated = {
    en: 'green = normal, yellow = warning, red = critical, unavailable = not measured',
    de: 'green = normal, yellow = Warnung, red = kritisch, unavailable = nicht gemessen',
};

/** States below the instance, created on start. */
export const OWN_STATES: OwnState[] = [
    {
        id: 'info.lastUpload',
        name: { en: 'Last accepted measurement', de: 'Letzte angenommene Messung' },
        type: 'number',
        role: 'value.time',
    },
    {
        id: 'info.lastError',
        name: { en: 'Last problem (empty = all fine)', de: 'Letztes Problem (leer = alles in Ordnung)' },
        type: 'string',
        role: 'text',
    },
    {
        id: 'info.lastPayload',
        name: { en: 'Last transmitted data', de: 'Zuletzt übertragene Daten' },
        type: 'string',
        role: 'json',
    },
    {
        id: 'info.sentSiteData',
        name: { en: 'Site data stored on the server', de: 'Auf dem Server gespeicherte Anlagendaten' },
        type: 'string',
        role: 'json',
        desc: {
            en: 'Last accepted PV size, battery capacity and meter model; used to delete them on the server when a field is emptied',
            de: 'Zuletzt angenommene PV-Leistung, Akkukapazität und Zählermodell; damit werden sie auf dem Server gelöscht, wenn ein Feld geleert wird',
        },
    },
    {
        id: 'status.overall',
        name: { en: 'Traffic light overall', de: 'Ampel gesamt' },
        type: 'string',
        role: 'text',
        states: LIGHT_STATES,
        desc: LIGHT_DESC,
    },
    {
        id: 'status.l1',
        name: { en: 'Traffic light L1', de: 'Ampel L1' },
        type: 'string',
        role: 'text',
        states: LIGHT_STATES,
        desc: LIGHT_DESC,
    },
    {
        id: 'status.l2',
        name: { en: 'Traffic light L2', de: 'Ampel L2' },
        type: 'string',
        role: 'text',
        states: LIGHT_STATES,
        desc: LIGHT_DESC,
    },
    {
        id: 'status.l3',
        name: { en: 'Traffic light L3', de: 'Ampel L3' },
        type: 'string',
        role: 'text',
        states: LIGHT_STATES,
        desc: LIGHT_DESC,
    },
    {
        id: 'status.storageRecommendation',
        name: { en: 'Storage recommendation', de: 'Speicherempfehlung' },
        type: 'string',
        role: 'text',
        states: { charge: 'charge', discharge: 'discharge', none: 'none' },
        desc: {
            en: 'charge = voltage too high, charging a battery helps; discharge = voltage too low, discharging helps; none = no action',
            de: 'charge = Spannung zu hoch, Laden eines Akkus hilft; discharge = Spannung zu niedrig, Entladen hilft; none = nichts tun',
        },
    },
    {
        id: 'redispatch.active',
        name: { en: 'Redispatch active nearby', de: 'Redispatch in der Nähe aktiv' },
        type: 'boolean',
        role: 'indicator',
        desc: {
            en: 'true = at least 3 plants and 2 measures within 50 km in the last hour; null = unknown',
            de: 'true = mindestens 3 Anlagen und 2 Maßnahmen im Umkreis von 50 km in der letzten Stunde; null = unbekannt',
        },
    },
    {
        id: 'redispatch.affectedUnits',
        name: { en: 'Affected PV/wind plants', de: 'Betroffene PV-/Windanlagen' },
        type: 'number',
        role: 'value',
    },
    {
        id: 'redispatch.activeMeasures',
        name: { en: 'Redispatch measures', de: 'Redispatch-Maßnahmen' },
        type: 'number',
        role: 'value',
    },
    {
        id: 'redispatch.dataUpdated',
        name: { en: 'Redispatch data as of', de: 'Stand der Redispatch-Daten' },
        type: 'number',
        role: 'value.time',
    },
];
