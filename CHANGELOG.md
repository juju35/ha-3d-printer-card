# Changelog

## 1.12.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.11.2 - 2026-12-29

### Performance
- The card is a quarter lighter (404 → 304 KB, 175 → 101 KB compressed): the brand logos it carries are stored at the size they are shown, in fewer colors.

## 1.11.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.11.0 - 2026-12-21

### Features
- Job cost: the new `energy_price_entity` option (both cards, also in the visual editor) reads the price of a kWh from an entity, the one of the Energy dashboard for instance (#54), in €/kWh, ct/kWh or €/MWh. The fixed `energy_price` still works, and takes over while the entity is unavailable.

## 1.10.1 - 2026-12-19

### Fixes
- Job cost: an estimate of the whole job — the filament weight of the print, plus its whole duration (elapsed + remaining) at the plug's power while printing; no longer recomputed from the idle power once the print has ended.
- A state guessed from its words: offline before printing (« printer_offline »), a negated state (« not_printing ») is idle.
- Anycubic: a second ACE that is not connected is no longer drawn as four empty slots; the firmware update shows.

## 1.10.0 - 2026-12-19

### Features
- Elegoo printers (elegoo_printer): Centauri Carbon and Neptune 4 drawn as themselves, the Canvas slots A1–A4 with the one in use, times in milliseconds, the chamber camera and light, pause / resume / stop.
- Anycubic printers (anycubic_cloud): Kobra 2 / 3 / 3 Max and Kobra S1 drawn as themselves, the ACE units' four slots and temperature, job image, pause / resume / cancel.
- Dremel printers (dremel_3d_printer): 3D20, 3D40 and 3D45 drawn as themselves, with their camera, door, job and temperatures.
- Job cost: new `filament_price` and `energy_price` options add the cost of the print so far to the print job section (weight at the filament price, time printed at the plug's power).
- A printer state that no integration table knows is guessed from its words instead of « unknown ».

## 1.9.0 - 2026-12-19

### Features
- New `camera_layout` option: `wide` shows the camera of a printer drawn as itself in a 16:9 frame across the card, the temperatures in its bottom corners and the AMS / CFS in use and the Wi-Fi signal under it (`window`, the default, keeps it through the printer's window). A press on the wide camera opens it.
- Bambu Lab AMS: slots labelled A1…D4, the slot in use highlighted, a gauge of the filament left, and an unknown remaining amount no longer shown as 0 %.
- Folded sections sum themselves up: the AMS slots as dots (and the number of units), the weight and length of the print job, the objects left.
- Temperature tiles and pills coloured by state (at the target, heating, warm, cool), fan tiles tinted with their speed.
- HMS errors: the full message in the alert under the progress, a press opens the HMS sensor; the health line shows the printer only when offline.
- Speed profile: a locked profile line in place of disabled buttons when the printer takes no change.

## 1.8.0 - 2026-12-14

### Features
- **Snapmaker printers**: the [Snapmaker U1 integration](https://github.com/kbaker827/ha-snapmaker-u1) (`snapmaker_u1`) is supported — print state (or Klipper state), progress, time left and ETA, elapsed time, layers, bed and chamber, file, filament used and weight, speed, flow, part cooling fan, current object, print preview, webcam, work light, pause / resume / cancel. Its four tools are told apart by their names: the nozzle shown is the one of the tool in use (its target set from the card), and the four filaments (T0–T3: material, color, the one in use) become one unit. The [Snapmaker integration](https://github.com/conallob/homeassistant-snapmaker) (`snapmaker`: Snapmaker 2.0 A150 / A250 / A350, J1, Artisan) is supported too, its entities recognized by their English names: state, progress, time left and elapsed time, file, nozzle (or both nozzles of a dual extruder) and bed temperatures and targets, filament run-out, door and enclosure
- **Snapmaker printers drawn as themselves**: the U1 tool changer (its four spools hung on its sides in their colors, the one in use outlined, the other heads docked at the back), the J1 / J1s (IDEX: the head in use over the bed, the other one parked), the Artisan and the Snapmaker 2.0 A150, A250 and A350 (open linear modules, its touchscreen beside it, under the enclosure when the integration reports one), with the glass door swung open with the door sensor; a U1 through Moonraker is drawn as a U1 too when its device's model or name says so
- **Durations written as a clock** (`1:24:30`, `1 day, 2:03:04`) are read as durations, whatever the integration

## 1.7.0 - 2026-12-13

### Features
- **Creality printers** (#46): the [Creality WebSocket integration](https://github.com/3dg1luk43/ha_creality_ws) (`ha_creality_ws`: K1, K2, K2 Plus, Hi, Ender 3 V3… over their local WebSocket, no Moonraker) is supported — state, progress, time left and elapsed time, layers, nozzle / bed / chamber temperatures and targets, file, filament used, speed, print preview, camera, light, fans, pause / resume / stop. Each CFS box becomes a filament unit beside the printer (its slots in their color with the level left, the slot in use outlined, the box's temperature and humidity), the external filament its spool. Also the current object, the expected filament weight, the speed (mm/s, else as a percentage) and a filament run-out in the error line
- **Creality printers drawn as themselves**: K1, K1C, K1 SE, K1 Max (with its lidar), K2, K2 Pro, K2 Plus, Ender-3 V3, V3 KE, V3 Plus and Hi, recognized from the device's model, in the header and on the stage (`printer_picture: model`, the default), the live data placed on the drawing and the CFS box under the printer, its slots named 1A–1D as on the printer
- **Creality speed modes**: silent / standard / sport / ludicrous buttons while printing, setting the speed percentage of each mode (50, 100, 130, 160 %); the flow in the print job, a press opening it to set
- **More from each integration**: a press on a nozzle, bed or chamber temperature opens its target to set when the integration has one (Bambu Lab, Creality, Moonraker); the hotend (heatbreak) fan of Bambu Lab and PrusaLink (in rpm), PrusaLink's print fan and flow, Moonraker's part cooling fan (set from the card) and print duration
- **Any other printer, from its entities** (#46): when `device` names no printer of a supported integration (any device, by id or name), a printer is built from `entities` alone as soon as they hold its `status` or `progress`; its states are read with the words of every supported integration

## 1.6.3 - 2026-12-12

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its labels again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load is fetched again a few times, with a growing delay.
- **Outlined buttons, as in the other ha-\* cards**: Pause / Resume / Stop, the light and power buttons, the buttons of the confirmation popup, the objects to skip and the current speed profile are no longer filled — an outline on a see-through face, tinted lightly on hover; the main or active one is outlined in the accent color, and a destructive confirmation (stop the print, power off, skip an object) in red.

## 1.6.2 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.

## 1.6.1 - 2026-11-30

### Fixes
- Clock times (« Ends … », the start time tile) follow Home Assistant's profile: 12 or 24 h as its time format says, and the server's time zone when it is chosen there; « today » (no weekday) is the day in that zone

### Maintenance
- Tests run on a clock frozen at the mock data's moment, so the remaining time, « Finished … ago » and the 24 h history are actually checked

## 1.6.0 - 2026-11-30

### Features
- The print's preview can follow the progress percentage (#36): new option `preview_progress` (`layer`, the default, or `percent`), in the visual editor of both cards, so the preview's colored part and level line match the progress bar when the layers are uneven; « Layer n / total » still shows the actual layer. Either falls back on the other when its sensor is missing. Works with every supported integration, on the plain stage and the drawn Bambu Lab model, whose printed block in the header follows the same measure

## 1.5.0 - 2026-11-29

### Features
- Skip an object of the print (Bambu Lab): the print's objects in a section folded by default, a press skips one after a confirmation, the skipped ones crossed out. New option `show_objects`
- Fans: part cooling, auxiliary, chamber and exhaust fan speeds in the tiles, the icon turning faster with the speed; a press opens the fan's controls. New option `show_fans`
- The drawing follows the printer: the glass door swings open and the top cover lifts with their sensors, the toolhead's fan turns with the part cooling fan, the nozzle in use lit on a dual-nozzle printer (L / R on the temperatures), multi-color filaments in bands, an AMS drying warmed up, the count of the other AMS units
- AMS drying: « Drying · temperature · time left » on the unit; each spool's tooltip with its nozzle temperatures and K factor; multi-color spools in the section too
- Print job: elapsed time, the nozzle fitted (diameter and type) and the build plate; health line: door and top cover open, hours of printing
- Drawings for the newer models: P2S, H2S, H2C, H2D Pro, X2D; two nozzles drawn whenever the printer reports both

## 1.4.0 - 2026-11-29

### Features
- Bambu Lab printers drawn as themselves (#33): A1 and A1 mini (open bed-slingers by an AMS Lite), P1P (open frame), P1S, X1 Carbon / X1E and H2D (enclosed, on an AMS), recognized from the device's model, in the header and on the stage, with the light on or off as the printer's. New option `printer_picture` (`model`, the default, or `drawn` for the generic printer), in the visual editor too. **Changes the look of existing Bambu Lab cards**: the nozzle and bed temperatures move from their tiles onto the drawing and the light button onto the drawn light; `printer_picture: drawn` brings back the previous stage
- The live data placed on the drawing: nozzle temperature on the toolhead and bed temperature on the bed (with their target while heating), the status on the printer's screen, a light button on the light, the Wi-Fi signal coloured by its strength, the print's preview on the bed filled up to the layer printed, the AMS under the printer with the slot in use outlined and its humidity
- The camera through the printer's window (its glass door, or the frame of an open printer), filling it, with the temperatures in its corners
- Speed profile as buttons (Silent / Standard / Sport / Ludicrous) through the integration's speed select; read-only with a note when the printer takes no change. New option `show_speed`
- Notice when Bambu Lab's hybrid / developer mode blocks Pause, Resume and Stop, instead of hiding them silently
- Power and current of the printer's smart plug: the power and current sensors of the `power_entity`'s device, or `entities.power_w` / `entities.current`
- Health line: online, HMS errors and a firmware update available. New option `show_health`
- AMS temperature and humidity as gauges, with the humidity level
- Optional 24 h history (`show_history`, a section folded by default): the plug's power, the nozzle and bed temperatures, the AMS temperature and humidity, fetched only once unfolded

## 1.3.2 - 2026-11-27

### Fixes
- Updates of Home Assistant no longer rewrite the whole card: it is brought up to date in place, so the page no longer jumps under you, the animations no longer start over and the focus, hover and inner scroll stay.

## 1.3.1 - 2026-11-27

### Fixes
- Idle states use the theme's secondary text colour (`--secondary-text-color`), like every ha-* card.

## 1.3.0 - 2026-11-26

### Features
- The print's stage on the full card (and the mini card's detail view), in place of the ring, the thumbnail and the camera section: the print's preview filling up layer by layer — what is left faded, the printed part in color under a level line in the state's color — or the camera, switched by a round button in its corner and kept per printer in the browser. Under it, the big percentage, the remaining time and estimated end, and a progress bar in the state's color (a highlight runs along it while printing, stripes slide while preparing, it breathes when paused). With neither picture, the drawn printer takes the stage
- Live camera: the camera streams through Home Assistant's own player (WebRTC, HLS or MJPEG), kept running across the card's updates and stopped as soon as it leaves the screen; a « Live » tag, and a button to open it full size. New options `media_view` (`print` or `camera`, the picture shown first) and `camera_view` (`live` or `auto` for the snapshot alone, refreshed every 10 s like the snapshot shown until the player is loaded), in the visual editor too
- AMS and external spool: each spool drawn in its filament's color, as full as what is left, with its remaining percentage (amber, then red when running low); the spool in use turns while printing; AMS temperature with its icon
- Preparing before the first percent: the state as the big word over a striped bar that waits
- The `camera` section is gone (the camera is on the stage): `collapsed` keeps `ams` and `job`, a former `camera` value is ignored (the visual editor drops it too)

## 1.2.0 - 2026-11-24

### Features
- Power button: the new `power_entity` option (a switch such as a Zigbee smart plug, a light or an input boolean, also in the visual editor and as the `power` key of `entities`) adds a power button next to the light button, on the full and the mini card. Turning the printer on is immediate; turning it off asks for a confirmation at the top of the card, which warns that the print under way will be lost while a job runs. The button stays while the printer is off or offline (#25)

## 1.1.5 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/` (entry `src/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.1.4 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.1.3 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.1.2 - 2026-11-20

### Fixes
- The frosted expand / collapse button of the illustrated header keeps its blur on Safari before 18 (WebKit prefix).
- A status pill measurement still pending when the card leaves the page is cancelled.

### Maintenance
- Tests: the coverage of the card source is now measured (`node --test --experimental-test-coverage`).

## 1.1.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.1.0 - 2026-11-17

### Features
- **Illustrated header**: the full and the mini card open on a 90 px banner. The card's own drawn printer stands on a workshop bench at the right (pegboard, filament spools, window), with its animations of the state: the toolhead sweeps and the spool turns while printing, heat rises while preparing, the toolhead parks when paused, the part sparkles when finished. The name and the status (with the progress while a job runs) sit on the wall at the left, next to the round printer icon and its integration logo badge; a 10 px bench strip runs edge to edge at the bottom.
- **Status color on the icon**: the round icon always tells the state, day and night: blue printing or preparing, amber paused, green finished, red on an error or offline, grey idle.
- **Night picture**: after sunset (`sun.sun`) or with the dark theme; `illustration_theme: day | night` forces one. `illustration: false` brings back the classic header. Both options are in the visual editors, translated in every language. Animations stop with `prefers-reduced-motion`.
- **No repeated progress**: where the body's ring shows the big progress (full card, expanded mini card), the header's subtitle names the print being made (else the model) instead of repeating the percentage, and the progress lines no longer repeat the name; the compact mini card, which has no room for the name, keeps the progress in its subtitle.
- **Status pill**: the colored status pill (same color as the icon) is back on the name's line, right after the name, on the full and the mini card, with or without the illustration, as long as the name stays whole and the pill keeps its whole label beside it (measured by the card in every language, no fixed width threshold). Otherwise it takes its own line under the subtitle, which then keeps one line; it keeps only its dot when even that does not fit the banner, and below 200 px.
- **Mini card detail button**: a 24 px glass disc in the banner's top-right corner, the printer drawn clear of it (smaller and below the button on a card of 300 px or less).
- **Night picture with the dark theme even while the sun is up**: in `auto`, the banner shows the night picture when the sun is below the horizon or Home Assistant's theme is dark.

## 1.0.3 - 2026-11-14

### Fixes
- **Mini card visual editor**: its detail view is the full card, but its editor offered only the header, controls, light and detail button options. It now offers every option of the full card too: thumbnail, temperatures, AMS, job and camera sections, folded sections and camera entity.
- **README**: these options are marked as working on both cards, and `entities` is marked as YAML only (the visual editor keeps it).

## 1.0.2 - 2026-11-13

### Fixes
- **Clicks lost under an update**: Home Assistant updates the card several times a second. When an update rewrote the card between the press and the release, the element pressed was replaced and the click landed on the card itself, doing nothing (a section, the light or a print control that did not react). The card is no longer rewritten while a press is in progress; the pending update is drawn right after the click, or after the release when no click follows.
- **Focus ring after a mouse click**: the focus was put back on the clicked element after each update, which drew the focus ring. It is now kept across updates for the keyboard only.

## 1.0.1 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so the unfolded sections, the confirmation popup and the detailed view of the mini card stayed open. The press and the release are caught instead; a press in the card released outside of it and a scroll do not fold anything.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state: sections folded as configured, popup closed, mini card compact.

## 1.0.0 - 2026-11-13

### Features
- Two cards: a full **3D Printer Card** (`custom:printer-3d-card`) and a compact **3D Printer Mini Card** (`custom:printer-3d-mini-card`) with a detail button that switches it to the full card's content and back.
- Bambu Lab (ha-bambulab), OctoPrint, Moonraker / Klipper and PrusaLink printers, found automatically from the Home Assistant registries.
- Progress ring around a drawn printer animated by its state: the toolhead sweeps and the spool turns while printing, heat rises while preparing, the toolhead parks when paused, the part sparkles when finished, the alert badge blinks on an error.
- Remaining time and estimated end (each computed from the other when the integration gives only one), current and total layers, Bambu Lab stage and HMS errors.
- Nozzle (single or dual), bed and chamber temperatures with their targets.
- Bambu Lab AMS units and external spool: filament color, type, name, remaining amount, active slot, AMS humidity and temperature.
- Print job details: start time, weight, filament length, speed, material, file.
- Print thumbnail (cover image) and camera.
- Pause / resume / stop buttons with an in-card confirmation, and a light button.
- Collapsible sections, visual editor, light and dark themes, 22 languages loaded on demand.
