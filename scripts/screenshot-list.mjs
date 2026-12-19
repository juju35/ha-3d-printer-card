// The README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the other theme ("-dark" for a light capture, "-light" for a dark one) that shows
// exactly the same state: only the theme differs (checked by test/screenshots.test.mjs).
import { failed, finished, hybrid, paused, preparing, printing } from "./mock-states.mjs";

const twins = (list) =>
  list.flatMap((s) => [s, { ...s, file: `${s.file}-${s.theme === "light" ? "dark" : "light"}`, theme: s.theme === "light" ? "dark" : "light" }]);

const FULL = { type: "printer-3d-card", width: 460 };
const MINI = { type: "printer-3d-mini-card", width: 380 };

export const shots = twins([
  // The job's cost from the filament price (filament_price).
  { file: "card", theme: "light", ...FULL, config: { device: "X1 Carbon", collapsed: [], filament_price: 20 } },
  { file: "card-camera", theme: "dark", ...FULL, config: { device: "X1 Carbon", media_view: "camera", show_ams: false, show_job: false } },
  // camera_layout: wide: the camera at full width, the AMS in use and the Wi-Fi under it.
  { file: "card-camera-wide", theme: "dark", ...FULL, config: { device: "X1 Carbon", media_view: "camera", camera_layout: "wide", show_job: false } },
  // Bambu Lab A1 with its AMS Lite: the model drawn with its live data, the camera through its frame, the controls
  // blocked by the hybrid mode, the plug's 24 h history.
  { file: "card-a1", theme: "light", ...FULL, config: { device: "Bambu A1", power_entity: "switch.a1_plug" } },
  { file: "card-a1-camera", theme: "dark", ...FULL, config: { device: "Bambu A1", media_view: "camera", show_ams: false, show_job: false } },
  { file: "card-a1-hybrid", theme: "light", ...FULL, config: { device: "Bambu A1", show_ams: false, show_job: false }, overrides: hybrid },
  // H2D: two nozzles (the one in use lit), its door open, its AMS 2 Pro drying, an AMS HT beside it.
  { file: "card-h2d", theme: "dark", ...FULL, config: { device: "Bambu H2D", collapsed: [] } },
  { file: "card-history", theme: "light", ...FULL, history: true, config: { device: "Bambu A1", power_entity: "switch.a1_plug", show_history: true, collapsed: ["job"], show_ams: false, show_job: false } },
  { file: "card-octoprint", theme: "dark", ...FULL, config: { device: "Workshop printer" } },
  { file: "card-moonraker", theme: "light", ...FULL, config: { device: "Voron 2.4", collapsed: [] } },
  { file: "card-prusalink", theme: "dark", ...FULL, config: { device: "Prusa MK4", collapsed: [] } },
  { file: "card-creality", theme: "light", ...FULL, config: { device: "K2 Plus", collapsed: [] } },
  // Snapmaker: the U1 tool changer (its four spools on its sides, T1 in use) and a 2.0 A350 under its enclosure.
  { file: "card-snapmaker-u1", theme: "light", ...FULL, config: { device: "Snapmaker U1", collapsed: [] } },
  { file: "card-snapmaker-a350", theme: "dark", ...FULL, config: { device: "Snapmaker A350" } },
  // Elegoo Centauri Carbon 2 with its Canvas, Anycubic Kobra 3 with its ACE Pro, Dremel 3D45.
  { file: "card-elegoo", theme: "light", ...FULL, config: { device: "Centauri Carbon", collapsed: [] } },
  { file: "card-anycubic", theme: "dark", ...FULL, config: { device: "Kobra 3", collapsed: [] } },
  { file: "card-dremel", theme: "light", ...FULL, config: { device: "Dremel 3D45" } },
  { file: "card-finished", theme: "light", ...FULL, config: { device: "X1 Carbon", show_camera: false, show_ams: false }, overrides: finished },
  { file: "card-confirm", theme: "dark", ...FULL, config: { device: "X1 Carbon", show_camera: false }, clicks: ['[data-cmd="stop"]'] },
  { file: "mini-card", theme: "light", ...MINI, config: { device: "X1 Carbon" } },
  { file: "mini-card-octoprint", theme: "dark", ...MINI, config: { device: "Workshop printer" } },
  { file: "mini-card-moonraker", theme: "light", ...MINI, config: { device: "Voron 2.4" } },
  { file: "mini-card-prusalink", theme: "dark", ...MINI, config: { device: "Prusa MK4" } },
  { file: "mini-card-creality", theme: "dark", ...MINI, config: { device: "K2 Plus" } },
  { file: "mini-card-snapmaker", theme: "light", ...MINI, config: { device: "Snapmaker U1" } },
  { file: "mini-card-zoom", theme: "light", ...MINI, width: 460, config: { device: "X1 Carbon", show_camera: false }, clicks: [".zoom"] },
  // Narrow cards: the full card at 6 of 12 columns of a phone's Sections view (~170 px is the mini card's; the full
  // card is shown at 238 px) with the stage, tiles and spools laid out for that width.
  { file: "card-narrow", theme: "light", ...FULL, width: 238, config: { device: "X1 Carbon", show_camera: false, collapsed: [] } },
  { file: "mini-card-narrow", theme: "light", ...MINI, width: 170, config: { device: "X1 Carbon" } },
]);

// One looping GIF per animated state (each plays different keyframes):
//   printing  — the toolhead sweeps across the bed in the header, the layer line glows on the preview and a highlight
//               runs along the progress bar
//   preparing — heat waves rise from the bed, the nozzle glows and stripes slide in the progress bar
//   paused    — the toolhead parks at the side, the progress bar and the pause badge breathe
//   finished  — the check mark draws itself and the part sparkles
//   failed    — the alert badge blinks (print error, HMS message)
const GIF = { ...FULL, config: { device: "X1 Carbon", show_camera: false, show_ams: false, show_job: false } };
export const gifs = twins([
  { file: "printing", theme: "light", ...GIF, overrides: printing },
  { file: "preparing", theme: "dark", ...GIF, overrides: preparing },
  { file: "paused", theme: "light", ...GIF, overrides: paused },
  { file: "finished", theme: "dark", ...GIF, overrides: finished },
  { file: "failed", theme: "light", ...GIF, overrides: failed },
]);
