# Older changes
## 0.3.0 (2026-12-09)

- (Schimi1983) Settings: everything needed on one tab "Setup" in two steps, all optional values on the tab "Advanced".
- (Schimi1983) Button "Find meter" fills in the voltage of a Tibber Pulse, a reading head (smartmeter adapter) or a Shelly 3EM.
- (Schimi1983) README: setup in two steps, questions and answers for beginners.
- (Schimi1983) Fixed: after a start, a second measurement could follow a few seconds after the first one (now at least 2.5 minutes apart).

## 0.2.0 (2026-12-09)

- (Schimi1983) PV size, battery capacity or meter model emptied in the settings are now deleted on ortsnetz-auslastung.de as well (until now the old value stayed there).

## 0.1.0 (2026-12-09)

- (Schimi1983) First version: sends the grid voltage (and optional frequency, currents, grid power, battery state of charge, PV forecast, emergency power) every 5 minutes to ortsnetz-auslastung.de and stores traffic light, storage recommendation and redispatch information.
