# ioBroker.ortsnetz-auslastung – Anleitung

[![GitHub Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-Schimi1983-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Schimi1983)
[![PayPal](https://img.shields.io/badge/PayPal-Spenden-00457C?logo=paypal&logoColor=white)](https://paypal.me/Schimi1983)

[ortsnetz-auslastung.de](https://www.ortsnetz-auslastung.de/) sammelt Spannungsmessungen, die Menschen freiwillig von ihrem Hausanschluss teilen (Deutschland, Österreich, Schweiz), und zeigt auf einer Karte, wie stark die Ortsnetze ausgelastet sind. Dieser Adapter nimmt die Spannung, die dein Zähler in ioBroker schon misst, und sendet sie alle 5 Minuten dorthin. Zurück bekommst du:

- eine **Ampel** je Phase und gesamt (grün = normal, gelb = Warnung, rot = kritisch),
- eine **Speicherempfehlung**: Akku laden, wenn die Spannung zu hoch ist, entladen, wenn sie zu niedrig ist,
- **Redispatch**-Informationen: ob Netzbetreiber in der letzten Stunde PV- oder Windanlagen im Umkreis von 50 km abgeregelt haben.

> ℹ️ ortsnetz-auslastung.de ist ein unabhängiges Community-Projekt. Dieser Adapter steht in keiner Verbindung dazu und ist nicht das Skript aus dessen Repository.

> ⚠️ **Nutzung auf eigene Gefahr.** Es gibt keine Gewährleistung und keine Haftung für Folgen der Nutzung des Adapters oder der angezeigten Informationen.

## Was du brauchst

- Einen Zähler in ioBroker, der die **Spannung an deinem Hausanschluss** anzeigt, z. B. einen **Tibber Pulse** (tibberlink-Adapter), einen **Lesekopf** am Stromzähler (Smartmeter-Adapter), einen **Shelly 3EM / Pro 3EM** im Verteiler oder den Energiezähler deines Wechselrichters oder deiner Wallbox.
- Den Standort deines Hauses in den ioBroker-Systemeinstellungen (meist schon eingetragen).

Eine Phase reicht, drei Phasen sind besser.

## Einrichtung in zwei Schritten

Öffne die Einstellungen der Instanz. Alles Nötige steht auf dem ersten Reiter **Einrichtung**:

1. **Spannung auswählen:** auf **Zähler suchen** drücken – er trägt einen Tibber Pulse, Lesekopf oder Shelly 3EM selbst ein. Sonst die Spannung von L1, L2 und L3 über das Symbol neben dem Feld auswählen. Phasen, die du nicht misst, leer lassen – eine einzelne Phase ist vorgesehen und wird genauso ausgewertet, drei sind besser.
2. **Speichern und prüfen:** speichern, dann auf **Werte anzeigen** drücken – so siehst du, was gesendet wird.

Das war's. Die erste Messung geht etwa 1 Minute nach dem Start raus, danach alle 5 Minuten. Zählermodell, PV-Leistung und Akkukapazität darunter sind freiwillig.

## Was du in ioBroker siehst

| Datenpunkt | Bedeutung |
| --- | --- |
| `status.overall` | Ampel für dein Ortsnetz: `green` = normal, `yellow` = Warnung, `red` = kritisch |
| `status.l1` … `status.l3` | dasselbe je Phase (`unavailable` = nicht gemessen) |
| `status.storageRecommendation` | `charge` = Spannung zu hoch, Laden eines Akkus hilft; `discharge` = zu niedrig, Entladen hilft; `none` = nichts zu tun |
| `redispatch.active` | `true` = Netzbetreiber haben in der letzten Stunde mehrere PV- oder Windanlagen im Umkreis von 50 km abgeregelt (mindestens 3 Anlagen und 2 Maßnahmen), `false` = nein, leer = unbekannt |
| `info.connection` | die letzte Messung wurde angenommen |
| `info.lastError` | das letzte Problem in Klartext, leer wenn alles in Ordnung ist |

Ampel, Speicherempfehlung und Redispatch behalten die letzte Antwort des Servers. Ist `info.connection` `false`, können sie veraltet sein – prüfe das in deinen Automationen mit.

## Fragen und Antworten

**Mein Zähler steht nicht in der Liste der Zählermodelle / ich kenne ihn nicht.**
Tipp einfach Hersteller und Modell ein, wie sie auf deinem Stromzähler stehen, z. B. „Iskra MT 691“. Weißt du es nicht, lass das Feld leer – die Messungen werden genauso gesendet und ausgewertet. Das Feld hilft nur dem Betreiber bei der Einordnung.

**„Zähler suchen“ findet nichts oder den falschen Zähler.**
Er kennt den Tibber Pulse, Leseköpfe des Smartmeter-Adapters und Shelly 3EM. Bei anderen Zählern wählst du die Spannung selbst aus. Ein Shelly 3EM passt nur, wenn er den ganzen Hausanschluss misst und nicht einen einzelnen Stromkreis.

**Was wird gesendet? (Datenschutz)**
Der Standort, die Messwerte und – nach jedem Start und einmal am Tag – Zählermodell, PV-Leistung und Akkukapazität, falls du sie eingetragen hast. Keine Zählernummern, Gerätekennungen, Zählerstände oder IP-Adressen. Die öffentliche Karte zeigt Standorte auf etwa 100 m gerundet. Leerst du später eines dieser Felder, löscht der Adapter den Wert auch auf dem Server.
Gibst du Akkukapazität, Ladestand oder Netzleistung an, sind sie an deinem Punkt auf der Karte für alle sichtbar (letzte 24 Stunden). Möchtest du das nicht, schalte **Akku- und Netzdaten öffentlich zeigen** aus (Reiter **Für Fortgeschrittene**, standardmäßig an). Ausschalten blendet auch den bisherigen Verlauf aus. **Werte anzeigen** sagt dir, welche Akku- und Netzdaten öffentlich sind.

**Meine Spannung kommt aus einem Skript oder Alias.**
Der Adapter nimmt nur bestätigte Werte (`ack: true`), so wie Adapter sie schreiben. Im Skript schreibst du den Wert mit `setState(id, wert, true)`.

**Die Instanz bleibt gelb / in `info.lastError` steht etwas.**
Der Text sagt, was fehlt, z. B. „No current voltage“, wenn der Zähler seit 10 Minuten keine Werte geliefert hat. Der Knopf **Werte anzeigen** zeigt, welcher Wert fehlt.

## Für Fortgeschrittene

Alles auf dem Reiter **Für Fortgeschrittene** ist freiwillig:

- **Standort:** ein anderer Standort als in den Systemeinstellungen (z. B. ein zweites Haus mit einer zweiten Instanz) und wie genau er gesendet wird (Standard etwa 10 m, die öffentliche Karte zeigt immer nur etwa 100 m).
- **Weitere Werte** – wähle nur, was dein Zähler am Hausanschluss wirklich misst:

| Wert | Hinweis |
| --- | --- |
| Netzfrequenz | nur mit zwei Nachkommastellen (z. B. 50,01 Hz); viele Stromzähler melden nur 49,9 / 50,0 Hz, das ist zu grob |
| Strom L1–L3 | in A |
| Netzleistung | alle Phasen zusammen, **positiv = Bezug, negativ = Einspeisung** („Vorzeichen umdrehen“, wenn dein Zähler es andersherum macht); nicht die Wechselrichterleistung |
| Scheinleistung, Leistungsfaktor | am Hausanschluss |
| Akku-Ladestand | in % |
| PV-Prognose für heute | kWh des ganzen Tages, z. B. `pvforecast.0.summary.energy.today`; braucht die PV-Leistung |
| Notstrom aktiv | `true`, solange deine Anlage im Notstrombetrieb läuft – wird bei einer Änderung sofort gesendet |

Übliche Einheiten rechnet der Adapter selbst um (kW → W, mA → A, % → Leistungsfaktor, Wh → kWh). Den Wert `-1`, den z. B. der Tibber Pulse für eine Phase meldet, die er nicht bekommt, wertet er als „nicht gemessen“.

- **Senden:** Minimum/Maximum/Mittelwert von Spannung, Strom und Frequenz zwischen zwei Übertragungen (zeigt kurze Einbrüche und Spitzen, standardmäßig an), ob Akku- und Netzdaten öffentlich an deinem Punkt auf der Karte erscheinen (standardmäßig an), maximales Alter der Werte (Standard 10 Minuten; Ladestand und PV-Prognose dürfen 24 Stunden alt sein) und ein Testbetrieb, der nur ins Log schreibt.

Weitere Datenpunkte: Redispatch-Details (`redispatch.affectedUnits`, `redispatch.activeMeasures`, `redispatch.dataUpdated`), `info.lastUpload` (Zeit der letzten angenommenen Messung), `info.lastPayload` (zuletzt gesendete Daten), `info.sentSiteData` (auf dem Server gespeicherte Anlagendaten).

## Unterstützung

Der Adapter ist kostenlos und bleibt es. Wenn er dir nützt und du Danke sagen möchtest, kannst du die Entwicklung unterstützen:

[![GitHub Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-Schimi1983-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Schimi1983)
[![PayPal](https://img.shields.io/badge/PayPal-Spenden-00457C?logo=paypal&logoColor=white)](https://paypal.me/Schimi1983)

Fehlermeldungen und Ideen in den [Issues](https://github.com/Schimi1983/ioBroker.ortsnetz-auslastung/issues) helfen genauso.
