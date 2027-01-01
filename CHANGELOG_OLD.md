# Older changes
## 0.3.7 (2026-12-10)

- (Schimi1983) Only confirmed values (`ack: true`) are used as measurements; values from scripts must be written with `ack: true`
- (Schimi1983) Emergency power: voltages measured on backup power no longer reach the statistics, a missing voltage without emergency power is reported as a problem instead of being sent
- (Schimi1983) An emergency-power change during a running upload is sent right afterwards; stopping the adapter cancels a running upload
- (Schimi1983) At least 5 minutes between the first and the second measurement after a start
- (Schimi1983) "Show values" uses the settings shown in the form, unsaved changes included
- (Schimi1983) The compiled code is no longer stored in git (`common.nogit`)

## 0.3.6 (2026-12-09)

- (Schimi1983) Errors that escape the regular error handling of the upload timers are logged instead of being left unhandled
- (Schimi1983) The German manual is registered in io-package.json (`common.docs`) so it also appears on iobroker.net
- (Schimi1983) Configuration page: the tab bar keeps room for the buttons on small screens (responsive design)

## 0.3.5 (2026-12-09)

- (Schimi1983) Descriptions of the traffic light, storage recommendation, redispatch and site data states are translated into all admin languages

## 0.3.4 (2026-12-09)

- (Schimi1983) Request time limit uses AbortSignal instead of a plain timer (adapter checker E5005)

## 0.3.3 (2026-12-09)

- (Schimi1983) The instance turns green about one second after the start (quick check whether ortsnetz-auslastung.de answers); the first measurement follows after one minute again, with min/max/avg

## 0.3.2 (2026-12-09)

- (Schimi1983) Donation button in the settings shows the PayPal icon again
- (Schimi1983) Object names are now available in all admin languages
- (Schimi1983) First measurement is sent 10 seconds after the start (was 60), so the instance turns green sooner
- (Schimi1983) Lower memory use: the request is sent without the fetch library, answers are limited in size
- (Schimi1983) CI: macOS only tested with the minimum Node.js version, so a hanging runner no longer blocks the release

## 0.3.1 (2026-12-09)

- (Schimi1983) Settings: all texts of the new setup page translated into every admin language; note that a single phase is enough.

## 0.3.0 (2026-12-09)

- (Schimi1983) Settings: everything needed on one tab "Setup" in two steps, all optional values on the tab "Advanced".
- (Schimi1983) Button "Find meter" fills in the voltage of a Tibber Pulse, a reading head (smartmeter adapter) or a Shelly 3EM.
- (Schimi1983) README: setup in two steps, questions and answers for beginners.
- (Schimi1983) Fixed: after a start, a second measurement could follow a few seconds after the first one (now at least 2.5 minutes apart).

## 0.2.0 (2026-12-09)

- (Schimi1983) PV size, battery capacity or meter model emptied in the settings are now deleted on ortsnetz-auslastung.de as well (until now the old value stayed there).

## 0.1.0 (2026-12-09)

- (Schimi1983) First version: sends the grid voltage (and optional frequency, currents, grid power, battery state of charge, PV forecast, emergency power) every 5 minutes to ortsnetz-auslastung.de and stores traffic light, storage recommendation and redispatch information.
