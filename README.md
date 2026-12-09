<img src="admin/ortsnetz-auslastung.png" alt="Logo" width="100">

# ioBroker.ortsnetz-auslastung

[![NPM version](https://img.shields.io/npm/v/iobroker.ortsnetz-auslastung.svg)](https://www.npmjs.com/package/iobroker.ortsnetz-auslastung)
[![Downloads](https://img.shields.io/npm/dm/iobroker.ortsnetz-auslastung.svg)](https://www.npmjs.com/package/iobroker.ortsnetz-auslastung)
![Number of Installations](https://iobroker.live/badges/ortsnetz-auslastung-installed.svg)
![Current version in stable repository](https://iobroker.live/badges/ortsnetz-auslastung-stable.svg)

**Tests:** ![Test and Release](https://github.com/Schimi1983/ioBroker.ortsnetz-auslastung/workflows/Test%20and%20Release/badge.svg)

**🇩🇪 German manual: [doc/de/README.md](doc/de/README.md)**

[ortsnetz-auslastung.de](https://www.ortsnetz-auslastung.de/) collects voltage readings that people share voluntarily from their house connections (Germany, Austria, Switzerland) and shows on a map how loaded the local grids are. This adapter takes the voltage your meter already measures in ioBroker and sends it there every 5 minutes. In return you get:

- a **traffic light** per phase and overall (green = normal, yellow = warning, red = critical),
- a **storage recommendation**: charge a battery when the voltage is too high, discharge it when it is too low,
- **redispatch** information: whether grid operators curtailed PV or wind plants within 50 km in the last hour.

> ℹ️ ortsnetz-auslastung.de is an independent community project. This adapter is not affiliated with it and is not the script from its repository.

> ⚠️ **Use at your own risk.** There is no warranty and no liability for any consequences of using the adapter or the information it shows.

## What you need

- A meter in ioBroker that shows the **voltage at your house connection** in volts, for example
    - a **Tibber Pulse** with local data (tibberlink adapter),
    - a **reading head** on the electricity meter (e.g. smartmeter adapter),
    - a **Shelly 3EM / Pro 3EM** in the distribution board,
    - the **energy meter of your inverter or wallbox** (e.g. via the modbus adapter).
- The location of your house in the ioBroker system settings (or entered in the adapter).

One phase is enough; three phases are better.

## Setup

1. Install the adapter and open the settings of the instance.
2. Tab **Location & system**: usually nothing to do – the location comes from the ioBroker system settings. Optionally enter the meter model, the PV size and the battery capacity.
3. Tab **Measurements**: select the voltage of L1, L2 and L3 (leave phases you don't measure empty). Optionally select the grid frequency and further values.
4. Save. With the button **Show current values** you can check what would be sent.

The first measurement is sent about 1 minute after the start, then every 5 minutes.

### Further values (optional)

Only select values your meter really measures at the house connection – no estimated or calculated values:

| Value | Note |
| --- | --- |
| Grid frequency | the finer, the better (e.g. 50.01 Hz instead of 50.0 Hz) |
| Current L1–L3 | in A |
| Grid power | all phases together, **positive = drawing, negative = feeding in** (tick "Reverse sign" if your meter does it the other way round). Not the inverter power. |
| Apparent power, power factor | at the house connection |
| Battery state of charge | in % |
| PV forecast for today | total kWh of the day, e.g. `pvforecast.0.summary.energy.today`; needs the PV size |
| Emergency power active | `true` while your system runs on backup power – sent immediately when it changes |

The adapter converts common units automatically (kW → W, mA → A, % → power factor, Wh → kWh). The value `-1`, which e.g. the Tibber Pulse reports for a phase it does not get, counts as "not measured".

## What you see in ioBroker

| State | Meaning |
| --- | --- |
| `status.overall`, `status.l1` … `status.l3` | traffic light: `green`, `yellow`, `red`, `unavailable` (not measured) |
| `status.storageRecommendation` | `charge`, `discharge` or `none` |
| `redispatch.active` | `true` = curtailment nearby in the last hour, `false` = none, empty = unknown |
| `redispatch.affectedUnits`, `redispatch.activeMeasures` | number of affected plants and measures |
| `redispatch.dataUpdated` | time of the redispatch data |
| `info.connection` | last measurement accepted |
| `info.lastUpload` | time of the last accepted measurement |
| `info.lastError` | last problem, empty when all is fine |
| `info.lastPayload` | the data sent last (for checking) |
| `info.sentSiteData` | PV size, battery capacity and meter model the server has stored |

## Privacy

Sent are the location, the measured values and – once after each start – meter model, PV size and battery capacity if you entered them. If you empty one of these fields later, the adapter deletes the value on the server, too. No meter numbers, device IDs, energy counters or IP addresses. The public map shows locations rounded to about 100 m. With "Accuracy of the transmitted location" you decide how exactly the server gets your location (default about 10 m, so you are assigned to the right local grid).

## Expert settings

- **Minimum, maximum and average:** the adapter collects all voltage and frequency values between two transmissions and sends their min/max/average – short drops and peaks become visible.
- **Values older than …:** voltage, frequency, current and power older than this (default 10 minutes) are not sent. State of charge and PV forecast may be up to 24 hours old.
- **Test mode:** writes the data to the log instead of sending it.

## Support

The adapter is free and stays free. If it is useful to you and you want to say thanks, you can support the development:

[![GitHub Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-Schimi1983-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Schimi1983)
[![PayPal](https://img.shields.io/badge/PayPal-Donate-00457C?logo=paypal&logoColor=white)](https://paypal.me/Schimi1983)

Bug reports and ideas in the [issues](https://github.com/Schimi1983/ioBroker.ortsnetz-auslastung/issues) help just as much.

## Changelog

<!--
    Placeholder for the next version (at the beginning of the line):
    ### **WORK IN PROGRESS**
-->
### **WORK IN PROGRESS**

- (Schimi1983) PV size, battery capacity or meter model emptied in the settings are now deleted on ortsnetz-auslastung.de as well (until now the old value stayed there).

### 0.1.0 (2026-12-09)

- (Schimi1983) First version: sends the grid voltage (and optional frequency, currents, grid power, battery state of charge, PV forecast, emergency power) every 5 minutes to ortsnetz-auslastung.de and stores traffic light, storage recommendation and redispatch information.

## License

MIT License

Copyright (c) 2026 Schimi <github@world-mg.de>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
