# ha-3d-printer-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-3d-printer-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-3d-printer-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-3d-printer-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-3d-printer-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-3d-printer-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-3d-printer-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-3d-printer-card)](https://github.com/juju35/ha-3d-printer-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-3d-printer-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/icon.svg" alt="3D Printer Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-3d-printer-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://bambulab.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/bambu_lab.png" alt="Bambu Lab" width="64"></a>&nbsp;&nbsp;
  <a href="https://octoprint.org"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/octoprint.png" alt="OctoPrint" width="64"></a>&nbsp;&nbsp;
  <a href="https://moonraker.readthedocs.io"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/moonraker.png" alt="Moonraker" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.prusa3d.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/prusalink.png" alt="PrusaLink" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.creality.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/creality.png" alt="Creality" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.snapmaker.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/snapmaker.png" alt="Snapmaker" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.elegoo.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/elegoo.png" alt="Elegoo" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.anycubic.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/anycubic.png" alt="Anycubic" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.dremel.com"><img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/dremel.png" alt="Dremel" width="64"></a>
</p>

Lovelace cards for Home Assistant to follow and control **3D printers**: **[Bambu Lab](https://bambulab.com)**, **[OctoPrint](https://octoprint.org)**, **[Klipper](https://www.klipper3d.org) through [Moonraker](https://moonraker.readthedocs.io)**, **[Prusa](https://www.prusa3d.com) through PrusaLink**, **[Creality](https://www.creality.com) K1 / K2 / Hi / 3V3**, **[Snapmaker](https://www.snapmaker.com) U1 / J1 / Artisan / 2.0**, **[Elegoo](https://www.elegoo.com) Centauri / Neptune**, **[Anycubic](https://www.anycubic.com) Kobra** and **[Dremel](https://www.dremel.com) 3D20 / 3D40 / 3D45** — or any other printer, from its entities. State, the print's preview filling up layer by layer or the live camera, progress bar, remaining time and estimated end, layers, nozzle / bed / chamber temperatures, Bambu Lab AMS, Creality CFS, Snapmaker U1, Elegoo Canvas and Anycubic ACE spools, the job's cost, and pause / resume / stop buttons with a confirmation, at a glance.

The cards work on top of the integrations you already use — [Bambu Lab](https://github.com/greghesp/ha-bambulab), [OctoPrint](https://www.home-assistant.io/integrations/octoprint/), [Moonraker](https://github.com/marcolivierarsenault/moonraker-home-assistant), [PrusaLink](https://www.home-assistant.io/integrations/prusalink/), [Creality](https://github.com/3dg1luk43/ha_creality_ws), Snapmaker ([U1](https://github.com/kbaker827/ha-snapmaker-u1), [2.0 / J1 / Artisan](https://github.com/conallob/homeassistant-snapmaker)), [Elegoo](https://github.com/danielcherubini/elegoo-homeassistant), [Anycubic Cloud](https://github.com/WaresWichall/hass-anycubic_cloud) and [Dremel 3D Printer](https://www.home-assistant.io/integrations/dremel_3d_printer/). Entities are **discovered automatically** from the Home Assistant registries: you don't pick them one by one, and it works whatever your entity ids. The drawn printer in the header (and in the mini card's ring) is animated by what the printer is doing.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-3d-printer-card&category=plugin)

| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/bambu_lab.png" alt="" width="20"> Bambu Lab | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/octoprint.png" alt="" width="20"> OctoPrint |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card.png" alt="bambu lab card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-octoprint-light.png" alt="octoprint card" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card.png" alt="bambu lab mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-octoprint-light.png" alt="octoprint mini card" width="380"> |

| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/moonraker.png" alt="" width="20"> Moonraker / Klipper | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/prusalink.png" alt="" width="20"> PrusaLink |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-moonraker.png" alt="moonraker card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-prusalink-light.png" alt="prusalink card" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-moonraker.png" alt="moonraker mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-prusalink-light.png" alt="prusalink mini card" width="380"> |

| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/creality.png" alt="" width="20"> Creality | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/snapmaker.png" alt="" width="20"> Snapmaker |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-creality.png" alt="creality card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-snapmaker-u1.png" alt="snapmaker card" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-creality-light.png" alt="creality mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-snapmaker.png" alt="snapmaker mini card" width="380"> |

| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/elegoo.png" alt="" width="20"> Elegoo | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/anycubic.png" alt="" width="20"> Anycubic |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-elegoo.png" alt="elegoo card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-anycubic-light.png" alt="anycubic card" width="400"> |

## Features

- Two cards: a full **3D Printer Card** (`custom:printer-3d-card`) and a compact **3D Printer Mini Card** (`custom:printer-3d-mini-card`)
- Bambu Lab, OctoPrint, Moonraker (Klipper), PrusaLink, Creality and Snapmaker printers, several printers supported, the Bambu Lab AMS units and Creality CFS boxes merged with their printer, the Snapmaker U1's four tools with theirs; any other printer built from its entities (`entities`)
- Illustrated header (90 px, full and mini card): the drawn printer on a workshop bench, animated by its state, the name and the status (with the progress while printing) on the wall, a bench strip at the bottom; night picture with a dark Home Assistant theme, day picture with a light one, or forced with `illustration_theme`; `illustration: false` brings back the classic header
- **Bambu Lab printers drawn as themselves** (`printer_picture: model`, the default for a Bambu Lab printer): A1 and A1 mini (open bed-slingers, by an AMS Lite), P1P (open frame), P1S, X1 Carbon / X1E and H2D (enclosed, on an AMS), recognized from the device's model, in the header and on the stage; the light on or off as the printer's (chamber) light. The live data is placed where it belongs on the drawing: the nozzle temperature on the toolhead and the bed's on the bed (with their target while heating), the status on the printer's screen, a light button on the light, the Wi-Fi signal in the corner (green to red with the dBm), the print's preview standing on the bed and filled up to the layer printed, and the AMS under the printer with the slot in use outlined and its humidity beside it. The camera shows **through the printer's window** (its glass door, or the frame of an open printer), the temperatures in its corners — or, with `camera_layout: wide`, in a **full-width 16:9 frame**, the temperatures in its bottom corners and the AMS in use, its slots and the Wi-Fi signal under it; the cube button returns to the drawing. **Creality printers** are drawn as themselves the same way: K1, K1C, K1 SE (open frame) and K1 Max (its lidar beside the nozzle), K2, K2 Pro and K2 Plus (enclosed, a CFS box under them), Ender-3 V3, V3 KE and V3 Plus and Hi (bed-slingers). **Snapmaker printers** too: the U1 tool changer (its four spools hung on its sides in their colors, the one in use outlined, the other heads docked at the back and the nozzle of the tool in use), the J1 / J1s (IDEX: the head in use over the bed, the other one parked), the Artisan and the Snapmaker 2.0 A150, A250 and A350 (open linear modules, under their enclosure when the integration reports one), the glass door swung open with the door sensor. Other brands and unknown models keep the generic drawn printer (`printer_picture: drawn` for everyone)
- Bambu Lab speed profile as buttons (Silent / Standard / Sport / Ludicrous) during a print, that set it through the integration's speed select; shown as a locked profile when the printer takes no change (cloud mode with no select, controls blocked)
- Bambu Lab hybrid / developer mode: when it blocks the controls, a notice says why Pause, Resume and Stop are missing instead of hiding them silently
- Power and current of the printer's smart plug (the power and current sensors of the `power_entity`'s device, or set in `entities`), and an optional 24 h history (`show_history`): the plug's power, the nozzle and bed temperatures, the AMS temperature and humidity — fetched only once its section is unfolded
- Health line: offline status, HMS all-clear (active errors appear in a clickable alert), a firmware update available, the door or the top cover open, and the hours of printing (Bambu Lab)
- The drawing follows the printer: the glass door swings open and the top cover lifts with their sensors, the toolhead's fan turns with the part cooling fan, the two nozzles of a dual-nozzle printer with the one in use lit (and L / R on their temperatures), multi-color filaments in bands, an AMS that dries warmed up with heat rising from it, and the count of the other AMS units
- Fans (part cooling, auxiliary, chamber, exhaust): their speed in the tiles, the icon turning faster with it; a press opens the fan's own controls when the printer has one
- The print's objects (Bambu Lab): a press skips one after a confirmation, the skipped ones crossed out — a section folded by default, shown while a print with two objects or more runs
- AMS drying (AMS 2 Pro, AMS HT): « Drying · 55 °C · 3 h 10 min left » on the unit; each spool's tooltip with its nozzle temperatures and K factor
- The print's stage: its preview (Bambu Lab cover image, PrusaLink and Moonraker previews) filling up layer by layer — what is left faded, the printed part in color under a level line in the state's color — or the camera, **live** through Home Assistant's own player (WebRTC, HLS or MJPEG), switched by the round button in the corner (the choice is kept per printer in the browser) and opened full size by the other one; the drawn printer when there is neither
- Big percentage, remaining time and estimated end above a progress bar in the state's color, animated by the state (see [Animations](#animations)): a highlight runs along it while printing, stripes slide while preparing, it breathes when paused
- Mini card: a progress ring around a drawn printer, animated by its state: the toolhead sweeps across and the spool turns while printing, heat rises while preparing, the toolhead parks when paused, the part sparkles when finished, the alert badge blinks on an error
- Header icon of a 3D printer with the integration's logo as a badge (opens its site), tinted with the printer state: blue printing or preparing, orange paused, green finished, red on an error or offline, grey idle; buttons in the integration's color
- Remaining time and estimated end (computed from each other when the integration gives only one), current / total layers, the Bambu Lab stage (heating, levelling, filament change…) and its HMS error messages
- Nozzle (or left and right nozzles on a dual-nozzle Bambu Lab), bed and chamber temperatures, with their target while heating
- Bambu Lab AMS and external spool: each spool drawn in its filament's color, as full as what is left, with its type, name and remaining percentage (amber, then red when running low); the spool in use outlined and turning while printing; the empty slot dashed; AMS humidity and temperature as gauges, with the humidity level (1 to 5)
- Print job details: start time, elapsed time, weight, filament length, speed, material, the nozzle fitted (diameter and type), the build plate and the file
- Pause / resume / stop buttons, each with a confirmation at the top of the card, and a light button (chamber light, case light…)
- Collapsible sections (print job folded by default), folded back by a click anywhere else
- Sections view: the full card takes 12 columns by default and at least 6, the mini card 6; narrow widths get their own layout (see [Screenshots](#screenshots))
- Detail button on the mini card (top right): it switches the mini card to the full card's content and back; a click anywhere outside the card brings the compact view back
- Click any value to open its Home Assistant history (more-info dialog)
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode, English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek, each language loaded only when needed
- Single file, no external dependency, the logos are embedded

## Supported integrations

| Integration | Printers | What the cards show |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/bambu_lab.png" alt="" width="16"> [Bambu Lab](https://github.com/greghesp/ha-bambulab) (custom, `bambu_lab`) | Bambu Lab X1, P1, A1, H2D… | Everything: state and stage, progress, remaining time and end, layers, nozzle(s) / bed / chamber, **AMS and external spool**, HMS errors, cover image, camera, chamber light, pause / resume / stop, weight, length, speed profile and its select, Wi-Fi signal, online, firmware update, hybrid mode, door and top cover, fans, active nozzle, nozzle type and diameter, build plate, elapsed time, hours of use, printable and skipped objects, AMS drying, hotend (heatbreak) fan, nozzle / bed / chamber targets to set |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/octoprint.png" alt="" width="16"> [OctoPrint](https://www.home-assistant.io/integrations/octoprint/) (core) | Any printer driven by OctoPrint | State, progress, estimated finish and start time, tool and bed (and chamber) temperatures, file, printing error, camera, pause / resume / stop |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/moonraker.png" alt="" width="16"> [Moonraker](https://github.com/marcolivierarsenault/moonraker-home-assistant) (custom, `moonraker`) | Klipper printers (Voron, Creality K1 with Moonraker, RatRig…) | Print state (or Klipper state), progress, time left and ETA, layers, extruder / bed / chamber temperatures and targets (set from the card), file, filament used, speed, print duration, part cooling fan (set from the card), thumbnail, cameras, lights, pause / resume / cancel |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/prusalink.png" alt="" width="16"> [PrusaLink](https://www.home-assistant.io/integrations/prusalink/) (core) | Prusa MK4, MK3.9, XL, MINI, CORE One… | State, progress, start and finish time, nozzle and bed temperatures and targets, file, material, speed, flow, print and hotend fans (rpm), job preview, pause / resume / cancel |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/creality.png" alt="" width="16"> [Creality](https://github.com/3dg1luk43/ha_creality_ws) (custom, `ha_creality_ws`) | Creality K1, K1C, K1 Max, K2, K2 Plus, Hi, Ender 3 V3… (local WebSocket, no Moonraker) | Drawn as themselves; state, progress, time left, elapsed time, layers, nozzle / bed / chamber temperatures and targets, file, current object, filament used and expected weight, speed (mm/s, else %), **speed modes** (silent / standard / sport / ludicrous, set from the card), flow (set from the card), nozzle / bed / chamber targets to set, filament run-out, **CFS boxes and external spool** (filament, color, level left, slot in use, box temperature and humidity), print preview, camera, light, fans, pause / resume / stop |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/snapmaker.png" alt="" width="16"> [Snapmaker U1](https://github.com/kbaker827/ha-snapmaker-u1) (custom, `snapmaker_u1`) | Snapmaker U1 (four-tool changer) | Drawn as itself; print state (or Klipper state), progress, time left and ETA, elapsed time, layers, the **nozzle of the tool in use** (its target set from the card), bed and chamber, file, filament used and weight, speed, flow, part cooling fan (set from the card), current object, **the four tools' filaments** (T0–T3: material, color, the one in use), print preview, webcam, work light, pause / resume / cancel |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/snapmaker.png" alt="" width="16"> [Snapmaker](https://github.com/conallob/homeassistant-snapmaker) (custom, `snapmaker`) | Snapmaker 2.0 A150 / A250 / A350, J1 / J1s, Artisan | Drawn as themselves; state, progress, time left and elapsed time, file, nozzle (or both nozzles of a dual extruder) and bed temperatures and targets, filament run-out, door, enclosure |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/elegoo.png" alt="" width="16"> [Elegoo](https://github.com/danielcherubini/elegoo-homeassistant) (custom, `elegoo_printer`) | Elegoo Centauri Carbon (2), Neptune 4 / Pro / Plus / Max (resin printers: the plain drawing) | Centauri and Neptune drawn as themselves; print status, progress, time left and end, elapsed time, layers, nozzle / bed / box temperatures and targets, file, speed, fans, **Canvas slots** (A1–A4: type, color, name, the one in use), cover image, chamber camera and light, pause / resume / stop |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/anycubic.png" alt="" width="16"> [Anycubic Cloud](https://github.com/WaresWichall/hass-anycubic_cloud) (custom, `anycubic_cloud`) | Anycubic Kobra 2 / 3 / 3 Max, Kobra S1 | Drawn as themselves; job state, progress, time left and ETA, elapsed time, layers, nozzle and bed temperatures and targets, job name and image, speed, fan, online, **ACE units** (four slots each: material, color, empty slot; the unit's temperature), pause / resume / cancel |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/dremel.png" alt="" width="16"> [Dremel 3D Printer](https://www.home-assistant.io/integrations/dremel_3d_printer/) (core) | Dremel 3D20, 3D40, 3D45 | Drawn as themselves; job phase, progress, completion time, elapsed time, extruder and platform temperatures and targets, job name, filament, camera, door, pause / resume / cancel |

OctoPrint, Moonraker, Elegoo and the Snapmaker 2.0 integration give most of their entities no translation key: the card recognizes them by their names, which these integrations write in English (`Job Percentage`, `Print Time Left`…). If you renamed one, set it by hand with [`entities`](#options-reference). Details in [How it works](#how-it-works).

**Another integration?** A printer of any other integration can be built from its entities alone: point `device` at its device (any device, by id or name, for its name and model) and set at least its `status` or `progress` in [`entities`](#options-reference) — the other keys as you have them. Its states are read with every supported integration's words (`printing`, `paused`, `idle`, `complete`…, see [States](#states)), and a state none of them knows is guessed from its words (`Printing from SD`, `heating_bed`, `Print cancelled`…):

```yaml
type: custom:printer-3d-card
device: Ender 3
entities:
  status: sensor.ender_3_print_status
  progress: sensor.ender_3_progress
  remaining: sensor.ender_3_time_left
  nozzle: sensor.ender_3_nozzle_temperature
  bed: sensor.ender_3_bed_temperature
  camera: camera.ender_3
  pause: button.ender_3_pause
  resume: button.ender_3_resume
  stop: button.ender_3_stop
```

## Prerequisites

Home Assistant 2024.8 or later, with at least one of the [supported integrations](#supported-integrations) configured.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-3d-printer-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-3d-printer-card` — Type: **Dashboard**
3. Open **3D Printer Card** and click **Install**
4. Check that **Settings → Dashboards → ⋮ → Resources** lists `/local/community/ha-3d-printer-card/3d-printer-card.js`, then clear your browser cache and refresh

### Manual

1. Download `3d-printer-card.js` and the `3d-printer-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-3d-printer-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/3d-printer-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| 3D Printer Card | `custom:printer-3d-card` |
| 3D Printer Mini Card | `custom:printer-3d-mini-card` |

> [!NOTE]
> A custom element name must start with a letter, so the types cannot be `3d-printer-card`: they are `printer-3d-card` and `printer-3d-mini-card` (the file keeps the repository's name, `3d-printer-card.js`).

### Visual editor

Edit a dashboard, click **Add card** and search for **3D Printer Card** or **3D Printer Mini Card**. The first printer is preselected; pick another one in the list if you have several, set an optional title, the sections to display, a camera or light entity of your own and the language. The preview updates live, and options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:printer-3d-card
```

```yaml
type: custom:printer-3d-mini-card
```

### Full options

```yaml
type: custom:printer-3d-card
device: X1 Carbon
title: Workshop X1
show_title: true
show_subtitle: true
show_controls: true
show_light: true
show_thumbnail: true
show_temperatures: true
show_ams: true
show_job: true
show_camera: true
show_speed: true
show_health: true
show_history: true
printer_picture: model
media_view: print
camera_layout: window
camera_view: live
preview_progress: layer
collapsed:
  - job
  - objects
camera_entity: camera.x1_carbon_camera
light_entity: light.x1_carbon_chamber_light
power_entity: switch.x1_carbon_plug
filament_price: 20
energy_price: 0.2
energy_price_entity: sensor.electricity_price
entities:
  chamber: sensor.enclosure_temperature
  power_w: sensor.x1_carbon_plug_power
  current: sensor.x1_carbon_plug_current
language: fr
```

```yaml
type: custom:printer-3d-mini-card
device: Voron 2.4
title: Voron
show_controls: true
show_light: false
zoom: true
language: fr
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `device` | both | First printer | Printer to display: its name (as shown in Home Assistant) or its device id (set by the visual editor) |
| `title` | both | Device name | Card title |
| `illustration` | both | `true` | Illustrated header: the printer on its workshop bench, drawn in its state, with the status pill on the title's line. `false`: classic header with the status chip |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Picture of the illustrated header: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `printer_picture` | both | `model` | Picture of a Bambu Lab, Creality or Snapmaker printer: `model` draws it as itself (Bambu Lab A1, A1 mini, P1P, P1S, X1 / X1E, H2D; Creality K1, K1C, K1 SE, K1 Max, K2, K2 Pro, K2 Plus, Ender-3 V3, V3 KE, V3 Plus, Hi; Snapmaker U1, J1 / J1s, Artisan, 2.0 A150 / A250 / A350; recognized from its device's model) with the live data placed on it and the camera through its window (or at full width, see `camera_layout`); `drawn` keeps the generic drawn printer and the plain stage. Other printers always get the generic one. The drawn stage keeps its shape, at most 440 px high, centred on a wide card |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the subtitle under the title: the file being printed, else the printer model (compact mini card with the illustration: the progress) |
| `show_controls` | both | `true` | Pause / resume / stop buttons while a print is under way, each asking for a confirmation |
| `show_light` | both | `true` | Light button (the printer's light, or `light_entity`) |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options, so `show_ams`, `collapsed`, `camera_entity`… can be set on the mini card too, in its visual editor as well) and switches back to the compact view; a click outside the card also brings the compact view back. `false` removes the button |
| `show_thumbnail` | both | `true` | The print's preview on the stage (cover image or job preview), filling up as the print goes (see `preview_progress`) |
| `show_temperatures` | both | `true` | Nozzle, bed and chamber temperatures |
| `show_ams` | both | `true` | Filaments of the Bambu Lab AMS units and external spool |
| `show_job` | both | `true` | Print job details: start time, weight, filament length, speed, material, file |
| `show_fans` | both | `true` | Fan speeds in the tiles (part cooling, auxiliary, chamber, exhaust) |
| `show_objects` | both | `true` | The print's objects, to skip one (Bambu Lab, while printing two objects or more) |
| `show_speed` | both | `true` | Bambu Lab speed profile as buttons during a print (read-only when the printer takes no change); out of a print, the profile stays a tile of the print job |
| `show_health` | both | `true` | Health line: offline status, HMS all-clear (active errors appear in a clickable alert), firmware update (and the Wi-Fi signal when the picture does not show it) |
| `show_history` | both | `false` | 24 h history section (folded by default, see `collapsed`): smart plug power, nozzle and bed temperatures, AMS temperature and humidity, from Home Assistant's history |
| `show_camera` | both | `true` | The camera on the stage (click it, or its corner button, to open it full size) |
| `media_view` | both | `print` | Picture the stage shows first: `print` (the preview) or `camera`. Once switched with the corner button, the choice is kept per printer in the browser. The other one shows when the first has no picture |
| `camera_layout` | both | `window` | Camera of a printer drawn as itself (`printer_picture: model`): `window` shows it through the printer's window, `wide` in a 16:9 frame across the card, the temperatures in its corners and the AMS / CFS in use and the Wi-Fi signal under it |
| `camera_view` | both | `live` | `live`: the camera streams through Home Assistant's player (its snapshot, refreshed every 10 s, until the player is loaded); `auto`: the camera's snapshot, refreshed every 10 s |
| `preview_progress` | both | `layer` | How far the print's preview (its colored part and level line, on the plain stage and on the drawn Bambu Lab model) is filled while printing: `layer` follows the current layer out of the total, `percent` follows the progress percentage, like the progress bar (useful when the layers are uneven, e.g. a wide base and a thin top). Either falls back on the other when its sensor is missing; « Layer 25 / 74 » still shows the actual layer |
| `collapsed` | both | `[job, objects, history]` | Sections folded by default, among `ams`, `job`, `objects` and `history` (the former `camera` is ignored; `[]` to unfold everything). Click a section title (or Tab to it and press Enter or Space) to fold or unfold it; a click anywhere else folds them back |
| `camera_entity` | both | — | Camera or image entity to show instead of the integration's camera |
| `filament_price` | both | — | Price of a kilo of filament: adds the estimated **cost of the whole job** to the print job section (its filament weight, as the slicer gives it for the whole print, at this price, plus the electricity below), « ≈ », in Home Assistant's currency |
| `energy_price` | both | — | Price of a kWh: adds the electricity to the job's cost — the job's whole duration (elapsed + remaining) at the smart plug's power while it prints (`power_entity`, or `power_w` in `entities`); after the end, the last estimate stays |
| `energy_price_entity` | both | — | Entity giving the current price of a kWh (a `sensor`, `input_number` or `number`), instead of the fixed `energy_price`, which is used while the entity is unavailable ([#54](https://github.com/juju35/ha-3d-printer-card/issues/54)) — the same one as *Use an entity with current price* in the Energy dashboard. Its unit is read: €/kWh, ct/kWh, €/MWh…; no unit counts as your currency per kWh. The whole job is priced at the current rate. A sensor of the **total cost** in € is not a price and is ignored |
| `light_entity` | both | — | Light or switch entity for the light button |
| `power_entity` | both | — | Switch (a smart plug, Zigbee or other), light or input boolean that powers the printer: adds a power button. Turning it on is immediate; turning it off asks for a confirmation (which warns when a print is under way). The button stays while the printer is off or offline. The power (W) and current (A) sensors of the same device show as tiles |
| `entities` | both | — | Entities set by hand, by key, on top of the ones found: `status`, `progress`, `remaining`, `end_time`, `start_time`, `layer`, `total_layers`, `nozzle`, `nozzle_target`, `bed`, `bed_target`, `chamber`, `chamber_target`, `file`, `cover`, `camera`, `light`, `power`, `power_w`, `current`, `wifi`, `online`, `firmware`, `hybrid`, `speed_select`, `door`, `top_cover`, `fan_cooling`, `fan_aux`, `fan_chamber`, `fan_exhaust`, `elapsed`, `nozzle_type`, `nozzle_diameter`, `bed_type`, `usage_hours`, `objects`, `skipped`, `pause`, `resume`, `continue`, `stop`, `weight`, `length`, `speed`, `material`. YAML only (the visual editor keeps it) |
| `language` | both | Auto | Force language: `fr`, `en`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## Screenshots

All captures are rendered from mock data by `npm run screenshots`, in English, each in the light and the dark theme.

### Animations

The drawn printer in the header (and in the mini card's ring), the preview's level line and the progress bar animate to match what the printer is doing and settle back to a still picture once it is idle. Each state plays its own animation, and every one of them honours `prefers-reduced-motion`.

While printing, the toolhead sweeps across the bed with a glowing nozzle tip, the spool turns, the top layer of the part glows, the preview's level line pulses and a highlight runs along the progress bar; the part grows with the progress:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/printing.gif" alt="printing animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/printing-dark.gif" alt="printing animation dark" width="400"> |

While preparing (heating, levelling, loading filament), heat rises from the bed, the nozzle glows and stripes slide in the progress bar; Pause and Stop stay greyed out until the printer accepts them:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/preparing-light.gif" alt="preparing animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/preparing.gif" alt="preparing animation dark" width="400"> |

Paused, the toolhead waits parked at the side while the progress bar and the pause badge breathe:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/paused.gif" alt="paused animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/paused-dark.gif" alt="paused animation dark" width="400"> |

Finished, the check mark draws itself in a green badge and the finished part sparkles:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/finished-light.gif" alt="finished animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/finished.gif" alt="finished animation dark" width="400"> |

On a failed print or an error, the red alert badge blinks and the header icon turns red, with the printer's message (Bambu Lab HMS) under the title:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/failed.gif" alt="failed animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/failed-dark.gif" alt="failed animation dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/bambu_lab.png" alt="" width="24"> Bambu Lab

X1 Carbon with its AMS, printing, drawn as itself: the nozzle and bed temperatures on the drawing, the status on its screen, the light button on the light, the Wi-Fi signal, the part fan turning, the preview on the bed filled up to layer 112 of 238; under it remaining time and end, progress bar, the speed profile, the fans, the health line, the four AMS spools (one multi-color) (the active one outlined, the empty one dashed, the low one in amber) and the external spool, print job details and the print's objects (one skipped):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card.png" alt="bambu lab card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-dark.png" alt="bambu lab card dark" width="400"> |

The camera through the printer's glass door, after the corner button: live through Home Assistant's player (here its snapshot), the temperatures in its corners, with the buttons to go back to the drawing and to open the camera full size:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-camera-light.png" alt="camera on the stage" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-camera.png" alt="camera on the stage dark" width="400"> |

The same camera with `camera_layout: wide`: a 16:9 frame across the card, the temperatures in its bottom corners, the AMS in use (its slots, the one in use outlined) and the Wi-Fi signal under it:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-camera-wide-light.png" alt="full-width camera" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-camera-wide.png" alt="full-width camera dark" width="400"> |

A1 with its AMS Lite, powered through a smart plug: the open bed-slinger with its light cone, the plug's power and current, a firmware update on the health line:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-a1.png" alt="bambu lab a1 card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-a1-dark.png" alt="bambu lab a1 card dark" width="400"> |

The A1's camera through its frame, and the A1 while its hybrid / developer mode blocks the controls (a notice instead of Pause and Stop, the speed profile read-only):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-a1-camera-light.png" alt="a1 camera through its frame" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-a1-camera.png" alt="a1 camera through its frame dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-a1-hybrid.png" alt="controls blocked by the hybrid mode" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-a1-hybrid-dark.png" alt="controls blocked by the hybrid mode dark" width="400"> |

H2D with its two nozzles (the right one in use), its door open and its AMS 2 Pro drying, an AMS HT beside it:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-h2d-light.png" alt="bambu lab h2d card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-h2d.png" alt="bambu lab h2d card dark" width="400"> |

The 24 h history (`show_history`), unfolded: the plug's power, the nozzle and bed temperatures:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-history.png" alt="24 h history" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-history-dark.png" alt="24 h history dark" width="400"> |

Mini card, and its detail view (detail button at the top right):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card.png" alt="bambu lab mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-dark.png" alt="bambu lab mini card dark" width="380"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-zoom.png" alt="mini card detail view" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card detail view dark" width="400"> |

Finished print, and the confirmation asked before stopping a print (also before pausing and resuming), at the top of the card:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-finished.png" alt="finished card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-finished-dark.png" alt="finished card dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-confirm-light.png" alt="stop confirmation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-confirm.png" alt="stop confirmation dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/octoprint.png" alt="" width="24"> OctoPrint

A printer driven by OctoPrint: the remaining time comes from the estimated finish time, and with no print preview the webcam takes the stage:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-octoprint-light.png" alt="octoprint card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-octoprint.png" alt="octoprint card dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-octoprint-light.png" alt="octoprint mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-octoprint.png" alt="octoprint mini card dark" width="380"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/moonraker.png" alt="" width="24"> Moonraker / Klipper

A Klipper printer through Moonraker: time left and ETA, layers, extruder, bed and chamber temperatures with their targets, the file's thumbnail and the case light:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-moonraker.png" alt="moonraker card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-moonraker-dark.png" alt="moonraker card dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-moonraker.png" alt="moonraker mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-moonraker-dark.png" alt="moonraker mini card dark" width="380"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/prusalink.png" alt="" width="24"> PrusaLink

A paused Prusa MK4: Resume and Stop, the job preview, material and speed:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-prusalink-light.png" alt="prusalink card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-prusalink.png" alt="prusalink card dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-prusalink-light.png" alt="prusalink mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-prusalink.png" alt="prusalink mini card dark" width="380"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/creality.png" alt="" width="24"> Creality

A Creality K2 Plus over its local WebSocket, drawn as itself with its CFS box under it: time left and elapsed time, layers, the chamber, its fans, the CFS slots (1A–1D, the one in use outlined, the box's temperature and humidity) and the object being printed. The printer's power switch set in the integration's options is not an entity of the printer: set it as `power_entity` for the power button:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-creality.png" alt="creality card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-creality-dark.png" alt="creality card dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-creality-light.png" alt="creality mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-creality.png" alt="creality mini card dark" width="380"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/snapmaker.png" alt="" width="24"> Snapmaker

A Snapmaker U1 tool changer drawn as itself: its four spools hung on its sides in their colors (T1 in use, outlined), the other heads docked at the back, the nozzle of the tool in use with its target, the four filaments (T0–T3) in the spools section. And a Snapmaker 2.0 A350 under its enclosure, its durations read as the integration writes them (`1:24:30`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-snapmaker-u1.png" alt="snapmaker u1 card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-snapmaker-u1-dark.png" alt="snapmaker u1 card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-snapmaker-a350-light.png" alt="snapmaker a350 card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-snapmaker-a350.png" alt="snapmaker a350 card dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-snapmaker.png" alt="snapmaker mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-snapmaker-dark.png" alt="snapmaker mini card dark" width="380"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/elegoo.png" alt="" width="24"> Elegoo, <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/anycubic.png" alt="" width="24"> Anycubic and <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/images/dremel.png" alt="" width="24"> Dremel

An Elegoo Centauri Carbon 2 with its Canvas (A2 in use), an Anycubic Kobra 3 with its ACE Pro (the unit's temperature, an empty slot) and a Dremel 3D45, each drawn as itself:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-elegoo.png" alt="elegoo card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-elegoo-dark.png" alt="elegoo card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-anycubic-light.png" alt="anycubic card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-anycubic.png" alt="anycubic card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-dremel.png" alt="dremel card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-dremel-dark.png" alt="dremel card dark" width="400"> |

### Narrow cards

The full card in a narrow column (238 px) and the mini card at 6 columns of a phone's Sections view (170 px): the stage's picture turns 4:3, the remaining time goes under the percentage, the AMS spools go two by two and the status chip keeps its colored dot:

| Full card | Mini card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-narrow.png" alt="narrow card" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-narrow.png" alt="narrow mini card" width="170"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/card-narrow-dark.png" alt="narrow card dark" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-3d-printer-card/main/screenshots/mini-card-narrow-dark.png" alt="narrow mini card dark" width="170"> |

## How it works

### Entity discovery

The card reads the entity and device registries (`hass.entities`, `hass.devices`): every entity of a supported integration (its `platform`) is attached to its device, and recognized by its `translation_key` (Bambu Lab, PrusaLink, Creality, the OctoPrint state and file) or, for the integrations that have none, by its name (OctoPrint, Moonraker). A device with a state or progress entity is a printer; a Bambu Lab AMS or external spool (each a device of its own, linked to its printer) brings its trays, humidity or spool to its printer. A Creality CFS box is part of the printer's own device: its slots (three sensors each — filament, color and level left — paired by box and slot) become an AMS unit, the external filament the external spool. A Snapmaker U1's four tools (T0–T3) share one translation key per sensor and are told apart by their names: each tool's nozzle, its target and its filament; the nozzle shown is the one of the tool in use (the integration's active tool select), the four filaments become one unit of four slots. An Elegoo Canvas's slots (A1–A4) are told apart by their names (`A2 Color`, `A2 Name`, `A2 Attributes`), the slot in use by `Active Tray ID`; an Anycubic ACE's four slots are the items of its spools sensor's `spool_info` attribute. A printer of no supported integration is built from `entities` alone (with its `status` or `progress`), its states read with every supported integration's words, else guessed from the words of the state. On Moonraker, a Klipper `shutdown` or `error` wins over the print state. Entity ids and the Home Assistant language do not matter.

### States

Each integration's states are mapped to the card's phases, which set the chip, the icon color, the buttons and the animation:

| Phase | Bambu Lab | OctoPrint | Moonraker | PrusaLink | Creality | Snapmaker U1 | Snapmaker 2.0 / J1 / Artisan |
|---|---|---|---|---|---|---|---|
| Printing | `running` | `printing`, `printing_sd`, `finishing`, `resuming` | `printing` | `printing` | `printing` | `printing` | `RUNNING` |
| Preparing | `prepare`, `slicing`, `init` | `starting`, `connecting`, `transferring_file` | (Klipper `startup`) | `busy` | `processing`, `self-testing` | (Klipper `startup`) | — |
| Paused | `pause` | `pausing`, `paused` | `paused` | `paused`; `attention` (needs attention) | `paused` | `paused` | `PAUSED` |
| Finished | `finish` | — | `complete` | `finished` | `completed` | `complete` | `COMPLETED` |
| Failed / error | `failed` | `error`, `offline_after_error` | `error`, Klipper `error` | `error` | `error` | `error`, Klipper `error` | — |
| Cancelled / stopping | — | `cancelling` | `cancelled` | `stopped` | `stopped` | `cancelled` | `STOPPED` |
| Idle | `idle` | `operational` | `standby` (Klipper `ready`) | `idle`, `ready` | `idle` | `standby` (Klipper `ready`) | `IDLE` |
| Offline | `offline`, unavailable | `offline`, unavailable | Klipper `shutdown` (over the print state), unavailable | unavailable | `off`, unavailable | Klipper `shutdown`, unavailable | `OFFLINE`, unavailable |

Elegoo: `printing`, `dropping`, `lifting`, `resuming`, `print_started` → printing; `homing`, `preheating`, `leveling`, `file_checking`, `loading`, `auto_feeding`… → preparing; `pausing`, `paused` → paused; `recovery`, `filament_unload_abnormal` → needs attention; `complete` → finished; `stopping`, `stopped` → stopping / cancelled; `error` → error; `idle` → idle. Anycubic: `printing`, `paused`, `finished`; `downloading`, `checking`, `preheating`, `slicing` → preparing; `failed` (its name for a cancelled job) → cancelled. Dremel: `building`, `resuming` → printing; `preparing`; `pausing`, `paused` → paused; `completed` → finished; `abort` → cancelled; `idle`. A state that no table names is guessed from its words (`print`, `heat`, `pause`, `cancel`, `complete`, `error`, `idle`…), else « unknown ».

### Controls

Pause, Resume and Stop press the integration's own button entities (`button.press`), after a confirmation at the top of the card; Escape or Cancel closes it. They show only while a print is under way: Pause and Stop while printing or preparing, Resume and Stop while paused (on a PrusaLink printer that needs attention, Resume presses its **Continue** button). Bambu Lab and PrusaLink make a button unavailable when the printer cannot take it — no Pause or Stop while a Bambu Lab printer heats and levels, for instance: the card then greys it out. Skipping an object calls `bambu_lab.skip_objects` with the printer's device and the object's id, after a confirmation at the top of the card. On a Bambu Lab printer, the speed buttons call `select.select_option` on the integration's speed select; with no select, or while it is unavailable or the hybrid mode blocks the controls, they only show the profile. A press on a temperature opens its target when the integration lets it be set (a number entity: Bambu Lab, Creality, Moonraker), else the temperature; the same for a fan set as a number (Moonraker) and the flow (Creality). On a Creality printer, the speed buttons are its speed modes — silent, standard, sport, ludicrous — and set the speed percentage they stand for (50, 100, 130, 160 %) with `number.set_value`. The light button toggles the light (or switch) entity (on the model stage, the button on the drawn light): the light the integration names (Bambu Lab chamber light), else the printer's first light, or `light_entity`. With `power_entity` (the printer's smart plug), a power button turns the printer on at once and off after a confirmation at the top of the card — « The print under way will be lost » while a job runs; it stays shown while the printer is off or offline, so it can be turned back on from the card.

## Development

```bash
npm install
npm run build        # bundles src/3d-printer-card.js + the logos of images/ into dist/3d-printer-card.js and its translation files
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards (and one GIF per animated state, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The **Screenshots** workflow renders the captures on every pull request and commits them to its branch when a pixel changed.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-3d-printer-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `3d-printer-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. English is in the card itself; every other language is a small file next to it, loaded only when a card needs it. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

Bambu Lab and its logo are trademarks of Shenzhen Tuozhu Technology; OctoPrint and its logo belong to the OctoPrint project; Prusa and PrusaLink are trademarks of Prusa Research; Moonraker and Klipper belong to their projects; Creality and its logo are trademarks of Shenzhen Creality 3D Technology; Snapmaker and its logo are trademarks of Snapmaker. Moonraker has no logo of its own, so its badge shows the mark of the [Klipper logo](https://github.com/Klipper3d/klipper/blob/master/docs/img/klipper.svg) (without its word mark, unreadable at badge size). The PrusaLink word mark is unreadable at badge size too, so its badge shows a plain monogram: a white P on orange. Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/). This project is not affiliated with any of them.

## License

[MIT](https://github.com/juju35/ha-3d-printer-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
