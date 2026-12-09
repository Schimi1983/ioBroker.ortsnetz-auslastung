# ioBroker.ortsnetz-auslastung – Anleitung

[ortsnetz-auslastung.de](https://www.ortsnetz-auslastung.de/) sammelt Spannungsmessungen, die Menschen freiwillig von ihrem Hausanschluss teilen (Deutschland, Österreich, Schweiz), und zeigt auf einer Karte, wie stark die Ortsnetze ausgelastet sind. Dieser Adapter nimmt die Spannung, die dein Zähler in ioBroker schon misst, und sendet sie alle 5 Minuten dorthin. Zurück bekommst du:

- eine **Ampel** je Phase und gesamt (grün = normal, gelb = Warnung, rot = kritisch),
- eine **Speicherempfehlung**: Akku laden, wenn die Spannung zu hoch ist, entladen, wenn sie zu niedrig ist,
- **Redispatch**-Informationen: ob Netzbetreiber in der letzten Stunde PV- oder Windanlagen im Umkreis von 50 km abgeregelt haben.

> ℹ️ ortsnetz-auslastung.de ist ein unabhängiges Community-Projekt. Dieser Adapter steht in keiner Verbindung dazu und ist nicht das Skript aus dessen Repository.

> ⚠️ **Nutzung auf eigene Gefahr.** Es gibt keine Gewährleistung und keine Haftung für Folgen der Nutzung des Adapters oder der angezeigten Informationen.

## Was du brauchst

- Einen Zähler in ioBroker, der die **Spannung an deinem Hausanschluss** in Volt anzeigt, zum Beispiel
    - einen **Tibber Pulse** mit lokalen Daten (tibberlink-Adapter),
    - einen **Lesekopf** am Stromzähler (z. B. Smartmeter-Adapter),
    - einen **Shelly 3EM / Pro 3EM** im Verteiler,
    - den **Energiezähler deines Wechselrichters oder deiner Wallbox** (z. B. über den modbus-Adapter).
- Den Standort deines Hauses in den ioBroker-Systemeinstellungen (oder im Adapter eingetragen).

Eine Phase reicht, drei Phasen sind besser.

## Einrichtung

1. Adapter installieren und die Einstellungen der Instanz öffnen.
2. Reiter **Standort & Anlage**: meist nichts zu tun – der Standort kommt aus den ioBroker-Systemeinstellungen. Optional Zählermodell, PV-Leistung und Akkukapazität eintragen.
3. Reiter **Messwerte**: die Spannung von L1, L2 und L3 auswählen (Phasen, die du nicht misst, leer lassen). Optional die Netzfrequenz und weitere Werte wählen.
4. Speichern. Mit dem Knopf **Aktuelle Werte anzeigen** siehst du, was gesendet würde.

Die erste Messung geht etwa 1 Minute nach dem Start raus, danach alle 5 Minuten.

### Weitere Werte (optional)

Wähle nur Werte, die dein Zähler am Hausanschluss wirklich misst – keine geschätzten oder berechneten Werte:

| Wert | Hinweis |
| --- | --- |
| Netzfrequenz | je feiner, desto besser (z. B. 50,01 Hz statt 50,0 Hz) |
| Strom L1–L3 | in A |
| Netzleistung | alle Phasen zusammen, **positiv = Bezug, negativ = Einspeisung** (Haken bei „Vorzeichen umdrehen“, wenn dein Zähler es andersherum macht). Nicht die Wechselrichterleistung. |
| Scheinleistung, Leistungsfaktor | am Hausanschluss |
| Akku-Ladestand | in % |
| PV-Prognose für heute | kWh des ganzen Tages, z. B. `pvforecast.0.summary.energy.today`; braucht die PV-Leistung |
| Notstrom aktiv | `true`, solange deine Anlage im Notstrombetrieb läuft – wird bei einer Änderung sofort gesendet |

Übliche Einheiten rechnet der Adapter selbst um (kW → W, mA → A, % → Leistungsfaktor, Wh → kWh). Den Wert `-1`, den z. B. der Tibber Pulse für eine Phase meldet, die er nicht bekommt, wertet er als „nicht gemessen“.

## Was du in ioBroker siehst

| Datenpunkt | Bedeutung |
| --- | --- |
| `status.overall`, `status.l1` … `status.l3` | Ampel: `green`, `yellow`, `red`, `unavailable` (nicht gemessen) |
| `status.storageRecommendation` | `charge` (laden), `discharge` (entladen) oder `none` (nichts tun) |
| `redispatch.active` | `true` = Abregelung in der Nähe in der letzten Stunde, `false` = keine, leer = unbekannt |
| `redispatch.affectedUnits`, `redispatch.activeMeasures` | Anzahl betroffener Anlagen und Maßnahmen |
| `redispatch.dataUpdated` | Stand der Redispatch-Daten |
| `info.connection` | letzte Messung angenommen |
| `info.lastUpload` | Zeit der letzten angenommenen Messung |
| `info.lastError` | letztes Problem, leer wenn alles in Ordnung ist |
| `info.lastPayload` | zuletzt gesendete Daten (zum Nachsehen) |
| `info.sentSiteData` | PV-Leistung, Akkukapazität und Zählermodell, die der Server gespeichert hat |

## Datenschutz

Gesendet werden der Standort, die Messwerte und – einmal nach jedem Start – Zählermodell, PV-Leistung und Akkukapazität, falls du sie eingetragen hast. Leerst du später eines dieser Felder, löscht der Adapter den Wert auch auf dem Server. Keine Zählernummern, Gerätekennungen, Zählerstände oder IP-Adressen. Die öffentliche Karte zeigt Standorte auf etwa 100 m gerundet. Mit „Genauigkeit des gesendeten Standorts“ legst du fest, wie genau der Server deinen Standort bekommt (Standard etwa 10 m, damit du dem richtigen Ortsnetz zugeordnet wirst).

## Experten-Einstellungen

- **Minimum, Maximum und Mittelwert:** Der Adapter sammelt alle Spannungs- und Frequenzwerte zwischen zwei Übertragungen und sendet Minimum, Maximum und Mittelwert – kurze Einbrüche und Spitzen werden so sichtbar.
- **Ältere Werte werden nicht gesendet:** Spannung, Frequenz, Strom und Leistung, die älter sind (Standard 10 Minuten), werden nicht gesendet. Ladestand und PV-Prognose dürfen bis zu 24 Stunden alt sein.
- **Testbetrieb:** schreibt die Daten ins Log, statt sie zu senden.

## Unterstützung

Der Adapter ist kostenlos und bleibt es. Wenn er dir nützt und du Danke sagen möchtest, kannst du die Entwicklung unterstützen:

[![GitHub Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-Schimi1983-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Schimi1983)
[![PayPal](https://img.shields.io/badge/PayPal-Spenden-00457C?logo=paypal&logoColor=white)](https://paypal.me/Schimi1983)

Fehlermeldungen und Ideen in den [Issues](https://github.com/Schimi1983/ioBroker.ortsnetz-auslastung/issues) helfen genauso.
