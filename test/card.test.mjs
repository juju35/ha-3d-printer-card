import assert from "node:assert/strict";
import { test } from "node:test";
import { devices, entities, failed, finished, history, hybrid, NOW, paused, preparing, states } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const pc = load();
// Objects made in the sandbox compared by value.
const plain = (x) => JSON.parse(JSON.stringify(x));

const makeHass = (overrides = {}) => {
  const calls = [];
  const st = { ...states };
  for (const [id, o] of Object.entries(overrides)) st[id] = { ...st[id], ...o };
  return { calls, entities, devices, states: st, language: "en", callService: (...a) => calls.push(JSON.parse(JSON.stringify(a))) };
};

const newCard = (config = {}, hass = makeHass(), Card = pc.PrinterCard) => {
  const card = new Card();
  card.setConfig({ device: "X1 Carbon", ...config });
  card.hass = hass;
  return card;
};
const html = (card) => card.shadowRoot.innerHTML;

// A click on an element of the card, as composedPath() would report it.
const click = (card, dataset, extra = []) => card._onClick({ composedPath: () => [{ dataset }, ...extra], stopPropagation() {} });

test("every supported integration is found, with its main entities", () => {
  const m = pc.resolve(makeHass());
  const by = Object.fromEntries(m.printers.map((p) => [p.platform, p]));
  assert.deepEqual(Object.keys(by).sort(), ["anycubic_cloud", "bambu_lab", "dremel_3d_printer", "elegoo_printer", "ha_creality_ws", "moonraker", "octoprint", "prusalink", "snapmaker", "snapmaker_u1"]);
  for (const p of ["bambu_lab", "ha_creality_ws", "moonraker", "octoprint", "prusalink"].map((k) => by[k])) {
    for (const key of ["status", "progress", "nozzle", "bed", "pause", "resume", "stop"]) assert.ok(p.e[key], `${p.platform}: ${key}`);
  }
  assert.equal(by.octoprint.e.progress, "sensor.octoprint_job_percentage");
  assert.equal(by.octoprint.e.start_time, "sensor.octoprint_start_time");
  assert.equal(by.octoprint.e.end_time, "sensor.octoprint_estimated_finish_time");
  assert.equal(by.moonraker.e.nozzle_target, "number.voron_2_4_extruder_target");
  assert.equal(by.moonraker.e.cover, "camera.voron_2_4_thumbnail");
  assert.equal(by.moonraker.e.camera, undefined, "the thumbnail is not taken as the camera");
  assert.equal(by.moonraker.e.light, "light.voron_2_4_caselight");
  assert.equal(by.prusalink.e.cover, "camera.prusa_mk4_preview");
  assert.equal(by.ha_creality_ws.e.cover, "image.k2_plus_current_print_preview");
  assert.equal(by.ha_creality_ws.e.nozzle_target, "number.k2_plus_nozzle_target");
  assert.equal(by.ha_creality_ws.e.fanctl_cooling, "fan.k2_plus_model_fan");
});

test("the Creality CFS becomes an AMS unit, each slot read from its three sensors (#46)", () => {
  const hass = makeHass();
  const k2 = pc.resolve(hass).printers.find((p) => p.platform === "ha_creality_ws");
  assert.equal(k2.ams.length, 1);
  assert.equal(k2.ams[0].name, "CFS 1");
  assert.equal(k2.ams[0].e.humidity, "sensor.k2_plus_cfs_box_1_humidity");
  assert.deepEqual(plain(k2.ams[0].trays), [1, 2, 3, 4].map((n) => `sensor.k2_plus_cfs_box_1_slot_${n}_filament`));
  assert.deepEqual(plain(k2.spools), ["sensor.k2_plus_cfs_external_filament"]);
  const t1 = pc.trayState(hass.states, k2, k2.ams[0].trays[0]);
  assert.deepEqual(plain(t1.attributes), { type: "PLA", color: "#1e1e1e", remain: 72, active: true, empty: false });
  assert.equal(t1.state, "Hyper PLA");
  assert.equal(pc.trayState(hass.states, k2, k2.ams[0].trays[3]).attributes.empty, true);
  const h = html(newCard({ device: "K2 Plus", collapsed: [] }));
  assert.match(h, /CFS 1/);
  assert.match(h, /PETG/);
  assert.match(h, /88 %/);
  assert.match(h, /cable_clip/);
  assert.match(h, /Layer 57 \/ 168/);
  assert.match(h, /Current object/);
  assert.match(h, /clip_2\.stl/);
  assert.match(h, /18\.6 g/);
  assert.match(h, /214 mm\/s/, "the speed in mm/s over the percentage");
  assert.match(h, />1A</, "the CFS slots named as Creality does");
  // The filament ran out: the error line says so.
  assert.match(html(newCard({ device: "K2 Plus" }, makeHass({ "sensor.k2_plus_filament_status": { state: "runout" } }))), /Filament run out/);
});

test("each brand's extra data and controls: fans, flow, targets to set, Creality speed modes", () => {
  const by = Object.fromEntries(pc.resolve(makeHass()).printers.map((p) => [p.platform, p]));
  assert.equal(by.moonraker.e.fan_cooling, "sensor.voron_2_4_fan_speed", "Klipper's part fan, not the hotend fan");
  assert.equal(by.moonraker.e.fanctl_cooling, "number.voron_2_4_fan_speed_2");
  assert.equal(by.moonraker.e.elapsed, "sensor.voron_2_4_print_duration");
  assert.equal(by.prusalink.e.fan_heatbreak, "sensor.prusa_mk4_hotend_fan");
  assert.equal(by.bambu_lab.e.bed_set, "number.x1_carbon_bed_target");
  // PrusaLink fans in rpm, the flow.
  const prusa = html(newCard({ device: "Prusa MK4", collapsed: [] }));
  assert.match(prusa, /5,200 rpm/);
  assert.match(prusa, /Flow/);
  assert.match(prusa, /95 %/);
  // A press on a temperature opens its target to set (a number entity).
  const voron = html(newCard({ device: "Voron 2.4", collapsed: [] }));
  assert.match(voron, /data-entity="number\.voron_2_4_extruder_target"/);
  assert.match(voron, /Part cooling/);
  // Creality: the speed modes set the speed percentage, the current one (130 %) lit.
  const hass = makeHass();
  const card = newCard({ device: "K2 Plus", collapsed: [] }, hass);
  assert.match(html(card), /class="sopt on"[^>]*data-value="130"/);
  click(card, { action: "speed", entity: "number.k2_plus_print_tuning", value: "160" });
  assert.deepEqual(hass.calls.at(-1), ["number", "set_value", { entity_id: "number.k2_plus_print_tuning", value: 160 }]);
});

test("Creality models are drawn as themselves", () => {
  const kinds = { "CR-K1": "k1", K1C: "k1c", "K1 SE": "k1se", "CR-K1 Max": "k1max", K2: "k2", "K2 Pro": "k2pro", "K2 Plus": "k2plus", F008: "k2plus", "Ender-3 V3": "e3v3", "Ender 3 V3 KE": "e3v3ke", "Ender-3 V3 Plus": "e3v3plus", "Creality Hi": "hi", "Something else": null };
  for (const [model, kind] of Object.entries(kinds)) assert.equal(pc.crealityModel(model), kind, model);
  const h = html(newCard({ device: "K2 Plus", show_camera: false }));
  assert.match(h, /<svg class="mscene"/, "the model stage is drawn");
  assert.doesNotMatch(html(newCard({ device: "K2 Plus", printer_picture: "drawn", show_camera: false })), /<svg class="mscene"/);
});

test("the Snapmaker U1's four tools: the nozzle of the tool in use, their filaments as one unit", () => {
  const hass = makeHass();
  const u1 = pc.resolve(hass).printers.find((p) => p.platform === "snapmaker_u1");
  for (const key of ["status", "progress", "bed", "pause", "resume", "stop", "cover", "light", "active_tool"]) assert.ok(u1.e[key], key);
  assert.equal(u1.e.speed_set, undefined, "no Creality speed modes");
  assert.equal(u1.tools.length, 4);
  assert.equal(u1.tools[2].nozzle_set, "number.snapmaker_u1_t2_target_temperature");
  assert.deepEqual(plain(u1.ams[0].trays), [0, 1, 2, 3].map((n) => `sensor.snapmaker_u1_t${n}_filament`));
  const dev = pc.findPrinter(hass, { device: "Snapmaker U1" }).dev;
  assert.equal(dev.e.nozzle, "sensor.snapmaker_u1_t1_nozzle_temperature", "T1 is in use");
  assert.equal(dev.e.nozzle_set, "number.snapmaker_u1_t1_target_temperature");
  assert.deepEqual(plain(pc.trayState(hass.states, u1, u1.ams[0].trays[1]).attributes), { type: "PLA", color: "#F2C230", empty: false, active: true });
  const h = html(newCard({ device: "Snapmaker U1", show_camera: false, collapsed: [] }));
  assert.match(h, /<svg class="mscene"/, "drawn as itself");
  assert.doesNotMatch(h, /data-action="speed"/, "no speed modes");
  assert.match(h, /class="ftype">T1 · PLA</, "each slot named after its tool");
  // A tool without entities leaves its place: T2's filament stays T2's.
  const sparse = Object.fromEntries(Object.entries(hass.entities).filter(([id]) => !id.includes("_t1_")));
  const u = pc.resolve({ ...hass, entities: sparse }).printers.find((p) => p.platform === "snapmaker_u1");
  assert.equal(u.tools[1], undefined);
  assert.equal(u.tools[2].filament, "sensor.snapmaker_u1_t2_filament");
});

test("Snapmaker 2.0 entities are found by their names, durations read as clocks", () => {
  const hass = makeHass();
  const a = pc.resolve(hass).printers.find((p) => p.platform === "snapmaker");
  for (const key of ["status", "progress", "remaining", "elapsed", "file", "nozzle", "nozzle_target", "bed", "bed_target", "runout", "door", "enclosure"]) assert.ok(a.e[key], key);
  assert.equal(pc.phaseOf(a, hass.states), "printing");
  assert.equal(pc.hoursOf({ state: "1:24:30" }), 1 + 24 / 60 + 30 / 3600);
  assert.equal(pc.hoursOf({ state: "1 day, 2:00:00" }), 26);
  assert.match(html(newCard({ device: "Snapmaker A350", show_camera: false })), /<svg class="mscene"/);
});

test("Snapmaker models are drawn as themselves", () => {
  const kinds = { "Snapmaker 2.0 A350T": "a350", A250: "a250", "Snapmaker 2.0 A150": "a150", "Snapmaker J1s": "j1", "Snapmaker Artisan": "artisan", U1: "u1", "Something else": null };
  for (const [model, kind] of Object.entries(kinds)) assert.equal(pc.snapmakerModel(model), kind, model);
  const phase = (platform, state) => pc.phaseOf({ platform, e: { status: "s" } }, { s: { state } });
  assert.equal(phase("snapmaker", "RUNNING"), "printing");
  assert.equal(phase("snapmaker", "STOPPED"), "cancelled");
  assert.equal(phase("snapmaker_u1", "complete"), "finished");
});

test("Creality's states map to the card's phases", () => {
  const phase = (state) => pc.phaseOf({ platform: "ha_creality_ws", e: { status: "s" } }, { s: { state } });
  assert.equal(phase("printing"), "printing");
  assert.equal(phase("processing"), "preparing");
  assert.equal(phase("self-testing"), "preparing");
  assert.equal(phase("completed"), "finished");
  assert.equal(phase("stopped"), "cancelled");
  assert.equal(phase("off"), "offline");
});

test("a printer of any integration is built from `entities` alone (#46)", () => {
  const hass = makeHass();
  hass.devices = { ...hass.devices, other: { id: "other", name: "Shop printer", model: "Ender 3", name_by_user: null } };
  const config = { device: "other", entities: { status: "sensor.voron_2_4_current_print_state", progress: "sensor.voron_2_4_progress" } };
  const { dev } = pc.findPrinter(hass, config);
  assert.equal(dev.platform, "generic");
  assert.equal(dev.name, "Shop printer");
  assert.equal(dev.model, "Ender 3");
  assert.equal(pc.phaseOf(dev, hass.states), "printing");
  const h = html(newCard(config, hass));
  assert.match(h, /Shop printer/);
  assert.match(h, /23/);
  assert.doesNotMatch(h, /href=""/);
  // Without its status or progress, still an unknown device.
  assert.equal(pc.findPrinter(hass, { device: "other" }).error, "unknown_device");
  // No supported printer at all: built all the same.
  const empty = { ...hass, entities: {} };
  assert.equal(pc.findPrinter(empty, config).dev.name, "Shop printer");
  assert.equal(pc.findPrinter(empty, {}).error, "no_device");
  // No device: named after its status entity.
  assert.equal(pc.findPrinter(empty, { entities: config.entities }).dev.name, "Voron 2.4 Current Print State");
});

test("the Bambu Lab AMS is merged into its printer, with its trays in order", () => {
  const x1 = pc.resolve(makeHass()).printers.find((p) => p.name === "X1 Carbon");
  assert.equal(x1.ams.length, 1);
  assert.equal(x1.ams[0].name, "AMS 1");
  assert.equal(x1.ams[0].trays.length, 4);
  assert.equal(x1.ams[0].e.humidity, "sensor.x1_carbon_ams_1_humidity");
  assert.deepEqual(plain(x1.spools), ["sensor.x1_carbon_external_spool"]);
});

test("each integration's states map to the card's phases", () => {
  const phase = (platform, state) => pc.phaseOf({ platform, e: { status: "s" } }, { s: { state } });
  assert.equal(phase("bambu_lab", "running"), "printing");
  assert.equal(phase("bambu_lab", "prepare"), "preparing");
  assert.equal(phase("bambu_lab", "pause"), "paused");
  assert.equal(phase("bambu_lab", "finish"), "finished");
  assert.equal(phase("bambu_lab", "failed"), "failed");
  assert.equal(phase("octoprint", "printing_sd"), "printing");
  assert.equal(phase("octoprint", "operational"), "idle");
  assert.equal(phase("octoprint", "cancelling"), "stopping");
  assert.equal(phase("moonraker", "complete"), "finished");
  assert.equal(phase("moonraker", "standby"), "idle");
  assert.equal(phase("prusalink", "attention"), "attention");
  assert.equal(phase("prusalink", "stopped"), "cancelled");
  assert.equal(phase("prusalink", "unavailable"), "offline");
  assert.equal(phase("prusalink", "something_new"), "unknown");
  // Moonraker without a print state: Klipper's own state.
  assert.equal(pc.phaseOf({ platform: "moonraker", e: { printer_state: "k" } }, { k: { state: "shutdown" } }), "offline");
});

test("the full card shows progress, remaining time, layers, temperatures and filaments", () => {
  const h = html(newCard({ collapsed: [], printer_picture: "drawn" }));
  assert.match(h, /aria-label="Progress 47 %"/);
  assert.match(h, /47<small>%<\/small>/);
  assert.match(h, /1 hr 23 min/);
  assert.match(h, /Layer 112 \/ 238/);
  assert.match(h, /Nozzle/);
  assert.match(h, /220°C <small>\/ 220°C<\/small>/);
  assert.match(h, /Chamber/);
  assert.match(h, /AMS 1/);
  assert.match(h, /Bambu PETG HF/);
  assert.match(h, /class="slot clickable active feeding"/);
  assert.match(h, /class="slot clickable empty"/);
  assert.match(h, /External spool/);
  assert.match(h, /Desk organizer/);
  assert.match(h, /class="media print clickable"/);
  // The spools: drawn in their color, as full as what is left; the one in use turns while printing.
  assert.match(h, /<span class="fleft warn">18 %<\/span>/);
  assert.match(h, /class="ghost"/);
  assert.match(h, /anim-printing/);
  // Percentages are whole numbers.
  assert.doesNotMatch(h, /\d+\.\d+ %/);
});

test("OctoPrint's remaining time comes from its estimated finish time", () => {
  const card = newCard({ device: "Workshop printer" });
  const { hours } = card._times(card._dev);
  // The card's clock is frozen at NOW (test/load.mjs); the finish time is 38 minutes later.
  const expected = (Date.parse(states["sensor.octoprint_estimated_finish_time"].state) - NOW) / 3600e3;
  assert.ok(Math.abs(expected - 38 / 60) < 1e-9);
  assert.ok(Math.abs(hours - expected) < 0.01, `${hours} h left`);
  assert.match(html(card), /72<small>%<\/small>/, "72.4 % shows as 72 %");
});

test("Moonraker's remaining time in hours and its layers", () => {
  const h = html(newCard({ device: "Voron 2.4" }));
  assert.match(h, /2 hr 36 min/);
  assert.match(h, /Layer 41 \/ 180/);
  assert.match(h, /fan_duct_v3/);
});

test("pause asks for confirmation at the top of the card, Cancel does nothing", () => {
  const hass = makeHass();
  const card = newCard({}, hass);
  click(card, { action: "job", cmd: "pause", entity: "button.x1_carbon_pause_printing" });
  assert.equal(hass.calls.length, 0);
  assert.match(html(card), /class="dialog-open"/);
  assert.match(html(card), /Pause the print on X1 Carbon\?/);
  click(card, { action: "confirm_cancel" });
  assert.equal(hass.calls.length, 0);
  assert.doesNotMatch(html(card), /dialog-open/);
});

test("confirming stop presses the stop button once; other clicks wait while the popup is open", () => {
  const hass = makeHass();
  const card = newCard({}, hass);
  click(card, { action: "job", cmd: "stop", entity: "button.x1_carbon_stop_printing" });
  assert.match(html(card), /It cannot be resumed afterwards/);
  click(card, { action: "light", entity: "light.x1_carbon_chamber_light" });
  assert.equal(hass.calls.length, 0);
  click(card, { action: "confirm_ok" });
  assert.deepEqual(hass.calls, [["button", "press", { entity_id: "button.x1_carbon_stop_printing" }]]);
  assert.doesNotMatch(html(card), /dialog-open/);
});

// Times are shown as Home Assistant's profile asks: 12 or 24 h (hass.locale.time_format) and in the browser's or the
// server's time zone (hass.locale.time_zone, hass.config.time_zone). Every expectation holds whatever the TZ of the run.
const tzHass = (locale, timeZone = "UTC") => ({ ...makeHass(), locale: { language: "en", ...locale }, config: { time_zone: timeZone } });

test("clock times follow Home Assistant's 12 / 24 h setting", () => {
  const server = { time_zone: "server" };
  const at = NOW + 83 * 60e3; // 14:28 UTC, 16:28 in Paris
  assert.equal(pc.fmtClock(at, "en", tzHass({ ...server, time_format: "24" }, "Europe/Paris")), "16:28");
  assert.equal(pc.fmtClock(at, "en", tzHass({ ...server, time_format: "12" }, "Europe/Paris")), "04:28 PM");
  // "language": the language's habit; midnight in 24 h is 00, not 24.
  assert.equal(pc.fmtClock(at, "en", tzHass({ ...server, time_format: "language" })), "02:28 PM");
  assert.equal(pc.fmtClock(at, "fr", tzHass({ ...server, time_format: "language" })), "14:28");
  assert.equal(pc.fmtClock(at, "en", tzHass({ ...server, time_format: "24" }, "Asia/Kolkata")), "19:58");
  assert.equal(pc.fmtClock(Date.parse("2026-06-12T00:30:00Z"), "en", tzHass({ ...server, time_format: "24" })), "00:30");
  // "system": the browser's habit, as Intl tells it.
  const sys = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
  assert.equal(pc.fmtClock(at, "en", tzHass({ ...server, time_format: "system" })), sys ? "02:28 PM" : "14:28");
  // In the card: the estimated end of the X1 Carbon's print.
  assert.match(html(newCard({}, tzHass({ ...server, time_format: "24" }, "Europe/Paris"))), /Ends 16:28/);
  assert.match(html(newCard({}, tzHass({ ...server, time_format: "12" }, "Europe/Paris"))), /Ends 04:28 PM/);
});

test("clock times follow Home Assistant's time zone setting, the weekday too", () => {
  const h24 = { time_format: "24" };
  // Server zone: the server's clock, and "today" is the server's day.
  const server = (tz) => tzHass({ ...h24, time_zone: "server" }, tz);
  assert.equal(pc.fmtClock(NOW + 12 * 3600e3, "en", server("Europe/Paris")), "Sat 03:05");
  assert.equal(pc.fmtClock(NOW + 12 * 3600e3, "en", server("Pacific/Honolulu")), "15:05");
  assert.equal(pc.fmtClock(NOW - 4 * 3600e3, "en", server("Pacific/Honolulu")), "Thu 23:05");
  // Kiritimati (UTC+14): NOW is already Saturday 03:05 there.
  assert.equal(pc.fmtClock(NOW - 4 * 3600e3, "en", server("Pacific/Kiritimati")), "Fri 23:05");
  assert.equal(pc.fmtClock(NOW + 12 * 3600e3, "en", server("Pacific/Kiritimati")), "15:05");
  // Local zone (the default, or a server zone unknown to Intl): the browser's clock and day, whatever the server's.
  const local = (ms) => {
    const today = new Date(NOW).toDateString() === new Date(ms).toDateString();
    return new Intl.DateTimeFormat("en", { ...(today ? {} : { weekday: "short" }), hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
  };
  for (const ms of [NOW, NOW + 12 * 3600e3, NOW - 4 * 3600e3, NOW + 11 * 3600e3]) {
    assert.equal(pc.fmtClock(ms, "en", tzHass({ ...h24, time_zone: "local" }, "Asia/Tokyo")), local(ms));
    assert.equal(pc.fmtClock(ms, "en", tzHass(h24, "Asia/Tokyo")), local(ms));
    assert.equal(pc.fmtClock(ms, "en", tzHass({ ...h24, time_zone: "server" }, "Not/AZone")), local(ms));
  }
});

test("the buttons follow the phase: Pause while printing, Resume while paused, none when idle", () => {
  assert.match(html(newCard()), /data-cmd="pause"/);
  const p = html(newCard({}, makeHass(paused)));
  assert.match(p, /data-cmd="resume"/);
  assert.doesNotMatch(p, /data-cmd="pause"/);
  assert.match(p, /anim-paused/);
  const f = html(newCard({}, makeHass(finished)));
  assert.doesNotMatch(f, /data-cmd=/);
  assert.match(f, /Finished 25 minutes ago/);
  assert.match(f, /ph-finished/);
  assert.match(html(newCard({ show_controls: false })), /^(?![\s\S]*data-cmd=)/);
});

test("a button the integration made unavailable is disabled and asks nothing", () => {
  const hass = makeHass(preparing);
  const card = newCard({}, hass);
  assert.match(html(card), /data-cmd="pause"[^>]*disabled/);
  assert.match(html(card), /data-cmd="stop"[^>]*disabled/);
  click(card, { action: "job", cmd: "stop", entity: "button.x1_carbon_stop_printing" });
  assert.doesNotMatch(html(card), /dialog-open/);
  assert.equal(hass.calls.length, 0);
  // PrusaLink: paused, Pause is unavailable but Resume and Stop are not.
  const mk4 = html(newCard({ device: "Prusa MK4" }));
  assert.match(mk4, /data-cmd="resume" data-entity="button.prusa_mk4_resume_job"(?![^>]*disabled)/);
  assert.match(mk4, /data-cmd="stop"(?![^>]*disabled)/);
});

test("a PrusaLink printer that needs attention resumes with its Continue button", () => {
  const card = newCard(
    { device: "Prusa MK4" },
    makeHass({ "sensor.prusa_mk4": { state: "attention" }, "button.prusa_mk4_continue_job": { state: "unknown" }, "button.prusa_mk4_resume_job": { state: "unavailable" } }),
  );
  assert.match(html(card), /data-cmd="resume" data-entity="button.prusa_mk4_continue_job"(?![^>]*disabled)/);
});

test("Bambu Lab: the external spool device joins its printer; the named light wins over other lights", () => {
  const ents = {
    ...entities,
    "light.x1_carbon_heatbed_light": { entity_id: "light.x1_carbon_heatbed_light", device_id: "x1c", platform: "bambu_lab", translation_key: "heatbed_light" },
  };
  // The heatbed light listed before the chamber light.
  const ordered = Object.fromEntries([["light.x1_carbon_heatbed_light", ents["light.x1_carbon_heatbed_light"]], ...Object.entries(entities)]);
  const x1 = pc.resolve({ ...makeHass(), entities: ordered }).printers.find((p) => p.name === "X1 Carbon");
  assert.equal(x1.e.light, "light.x1_carbon_chamber_light");
  assert.deepEqual(plain(x1.spools), ["sensor.x1_carbon_external_spool"]);
  assert.equal(x1.ams.length, 1, "the external spool is not an AMS unit");
});

test("Moonraker: a Klipper shutdown or error wins over the print state", () => {
  const dev = { platform: "moonraker", e: { status: "s", printer_state: "k" } };
  assert.equal(pc.phaseOf(dev, { s: { state: "printing" }, k: { state: "shutdown" } }), "offline");
  assert.equal(pc.phaseOf(dev, { s: { state: "printing" }, k: { state: "error" } }), "error");
  assert.equal(pc.phaseOf(dev, { s: { state: "printing" }, k: { state: "ready" } }), "printing");
});

test("an offline printer gets no command", () => {
  const hass = makeHass({ "sensor.x1_carbon_print_status": { state: "unavailable" } });
  const card = newCard({}, hass);
  assert.match(html(card), /Offline/);
  click(card, { action: "job", cmd: "stop", entity: "button.x1_carbon_stop_printing" });
  assert.doesNotMatch(html(card), /dialog-open/);
});

test("the light button toggles the light, with no confirmation", () => {
  const hass = makeHass();
  const card = newCard({}, hass);
  assert.match(html(card), /data-action="light" data-entity="light.x1_carbon_chamber_light"[^>]*aria-pressed="true"/);
  click(card, { action: "light", entity: "light.x1_carbon_chamber_light" });
  assert.deepEqual(hass.calls, [["light", "toggle", { entity_id: "light.x1_carbon_chamber_light" }]]);
  assert.doesNotMatch(html(newCard({ show_light: false })), /data-action="light"/);
});

test("preparing spins the ring and shows the stage; a failed print shows the HMS message", () => {
  const p = html(newCard({}, makeHass(preparing)));
  assert.match(p, /anim-preparing/);
  assert.match(p, /Heatbed preheating/);
  const f = html(newCard({}, makeHass(failed)));
  assert.match(f, /AMS slot 3 ran out of filament/);
  assert.match(f, /class="alert-line clickable" role="button" tabindex="0" data-entity="binary_sensor.x1_carbon_hms_errors"/);
  assert.equal(f.match(/data-entity="binary_sensor.x1_carbon_hms_errors"/g).length, 1);
  assert.match(f, /type-icon crit/);
  assert.match(f, /ph-failed/);
});

test("sections fold and unfold, and fold back on a click elsewhere", () => {
  const card = newCard();
  card.connectedCallback();
  assert.match(html(card), /data-section="job" aria-expanded="false"/);
  assert.match(html(card), /data-section="ams" aria-expanded="true"/);
  click(card, { action: "toggle_section", section: "job" });
  assert.match(html(card), /data-section="job" aria-expanded="true"/);
  card._outside.tap({ composedPath: () => [{ tagName: "HA-MORE-INFO-DIALOG" }] });
  assert.match(html(card), /data-section="job" aria-expanded="true"/, "a click in the more-info dialog keeps it");
  card._outside.tap({ composedPath: () => [{ tagName: "DIV" }] });
  assert.match(html(card), /data-section="job" aria-expanded="false"/);
  card.disconnectedCallback();
});

test("folding: a tap elsewhere (pointer), not a press inside released outside; leaving the page folds back", () => {
  const card = newCard();
  card.connectedCallback();
  click(card, { action: "toggle_section", section: "job" });
  // Pressed in the card (a slider dragged out of it): nothing folds.
  card._outside.tap({ composedPath: () => [card] });
  assert.match(html(card), /data-section="job" aria-expanded="true"/);
  // A tap on a spot that sends no click (iOS): the pointer alone folds it.
  card._outside.tap({ composedPath: () => [] });
  assert.match(html(card), /data-section="job" aria-expanded="false"/);
  // Left with a section open and back: folded.
  click(card, { action: "toggle_section", section: "job" });
  card.disconnectedCallback();
  card.connectedCallback();
  assert.match(html(card), /data-section="job" aria-expanded="false"/);
  card.disconnectedCallback();
  // The mini card comes back compact.
  const mini = newCard({}, makeHass(), pc.PrinterMiniCard);
  mini.connectedCallback();
  click(mini, { action: "zoom" });
  assert.match(html(mini), /class="tiles"/);
  mini.disconnectedCallback();
  mini.connectedCallback();
  assert.doesNotMatch(html(mini), /class="tiles"/);
  mini.disconnectedCallback();
});

test("no rewrite under a press: the click renders at once, a release without a click draws what was held", async () => {
  const hass = makeHass();
  const card = newCard({}, hass);
  card.connectedCallback();
  const id = "sensor.x1_carbon_print_progress";
  const before = html(card);
  card.shadowRoot.listeners.pointerdown({});
  card.hass = { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], state: "48" } } };
  assert.equal(html(card), before, "no rewrite under the pointer");
  pc.window.fire("pointerup", {});
  click(card, { action: "toggle_section", section: "job" });
  assert.match(html(card), /48<small>%<\/small>/, "the click renders at once");
  assert.match(html(card), /data-section="job" aria-expanded="true"/);
  // Pressed and released elsewhere (no click): the held update is drawn after the release.
  card.shadowRoot.listeners.pointerdown({});
  card.hass = { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], state: "49" } } };
  assert.doesNotMatch(html(card), /49<small>%/);
  pc.window.fire("pointerup", {});
  await new Promise((r) => setTimeout(r, 0));
  assert.match(html(card), /49<small>%<\/small>/);
  card.disconnectedCallback();
});

test("an unrelated state change does not rebuild the card", () => {
  const hass = makeHass();
  const card = newCard({}, hass);
  let renders = 0;
  const render = card._render.bind(card);
  card._render = () => {
    renders++;
    return render();
  };
  card.hass = { ...hass, states: { ...hass.states, "light.elsewhere": { entity_id: "light.elsewhere", state: "on", attributes: {} } } };
  assert.equal(renders, 0);
  const id = "sensor.x1_carbon_print_progress";
  card.hass = { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], state: "48" } } };
  assert.equal(renders, 1);
  assert.match(html(card), /48<small>%<\/small>/);
});

test("the mini card shows a compact ring and switches to the full card and back", () => {
  const card = newCard({}, makeHass(), pc.PrinterMiniCard);
  card.connectedCallback();
  assert.match(html(card), /class="pct-in">47<small>%<\/small>/);
  assert.match(html(card), /data-action="zoom"/);
  assert.doesNotMatch(html(card), /class="tiles"/);
  click(card, { action: "zoom" });
  assert.match(html(card), /class="tiles"/);
  card._unzoom.tap({ composedPath: () => [{ tagName: "DIV" }] });
  assert.doesNotMatch(html(card), /class="tiles"/);
  assert.doesNotMatch(html(newCard({ zoom: false }, makeHass(), pc.PrinterMiniCard)), /data-action="zoom"/);
  card.disconnectedCallback();
});

test("entities set by hand replace the ones found", () => {
  const card = newCard({ camera_entity: "camera.octoprint_camera", light_entity: "light.voron_2_4_caselight", entities: { chamber: "sensor.voron_2_4_chamber_temperature" } });
  assert.equal(card._dev.e.camera, "camera.octoprint_camera");
  assert.equal(card._dev.e.light, "light.voron_2_4_caselight");
  assert.match(html(card), /47°C/);
});

test("errors: no registry, no printer, unknown printer", () => {
  const none = new pc.PrinterCard();
  none.setConfig({});
  none.hass = { states: {}, language: "en" };
  assert.match(html(none), /Home Assistant 2024.8/);
  const empty = new pc.PrinterCard();
  empty.setConfig({});
  empty.hass = { states: {}, entities: {}, devices: {}, language: "en" };
  assert.match(html(empty), /No 3D printer found/);
  assert.match(html(newCard({ device: "Nope" })), /3D printer not found: Nope/);
});

test("stub config and card size for the dashboard", () => {
  assert.ok(pc.PrinterCard.getStubConfig(makeHass()).device);
  assert.deepEqual(plain(pc.PrinterCard.getStubConfig({ states: {} })), {});
  assert.equal(newCard().getGridOptions().columns, 12);
  assert.equal(newCard({}, makeHass(), pc.PrinterMiniCard).getGridOptions().columns, 6);
});

test("the editor keeps the YAML minimal", () => {
  const ed = new pc.PrinterCardEditor();
  ed.setConfig({ type: "custom:printer-3d-card" });
  ed.hass = makeHass();
  const events = [];
  ed.dispatchEvent = (ev) => events.push(ev);
  ed._form.listeners["value-changed"]({ stopPropagation() {}, detail: { value: { type: "custom:printer-3d-card", device: "x1c", show_ams: true, show_job: false, title: "", collapsed: ["job", "objects", "history"], printer_picture: "model", preview_progress: "layer", show_history: false } } });
  assert.deepEqual(plain(events[0].detail.config), { type: "custom:printer-3d-card", device: "x1c", show_job: false });
});

test("the mini card editor offers the options of its detail view", () => {
  const names = (schema) => schema.flatMap((s) => (s.schema ? names(s.schema) : [s.name]));
  const full = new pc.PrinterCardEditor();
  full.setConfig({ type: "custom:printer-3d-card" });
  full.hass = makeHass();
  const mini = new pc.PrinterMiniCardEditor();
  mini.setConfig({ type: "custom:printer-3d-mini-card" });
  mini.hass = makeHass();
  const miniNames = names(mini._form.schema);
  for (const name of names(full._form.schema)) assert.ok(miniNames.includes(name), `mini editor misses ${name}`);
  assert.ok(miniNames.includes("zoom"));
  assert.ok(!miniNames.includes("entities"));
  assert.deepEqual(plain(mini._form.data.collapsed), ["job", "objects", "history"]);
});

test("every language has every text, and the language list matches the translations", () => {
  const keys = Object.keys(pc.STRINGS.en);
  for (const [l, table] of Object.entries(pc.STRINGS)) {
    assert.deepEqual(plain(Object.keys(table).filter((k) => !keys.includes(k))), [], `${l}: extra keys`);
    assert.deepEqual(plain(keys.filter((k) => !(k in table))), [], `${l}: missing keys`);
    for (const k of keys) {
      const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      assert.deepEqual(plain(vars(table[k])), plain(vars(pc.STRINGS.en[k])), `${l}.${k}: placeholders`);
    }
  }
  assert.deepEqual(plain(pc.LANGUAGES.map(([l]) => l).sort()), plain(Object.keys(pc.STRINGS).sort()));
  assert.equal(Object.keys(pc.STRINGS).length, 22);
});

test("the card follows the configured language", () => {
  const h = html(newCard({ language: "fr", collapsed: [] }));
  assert.match(h, /Buse/);
  assert.match(h, /Couche 112 \/ 238/);
  assert.equal(pc.lang({ language: "pt-BR" }, {}), "pt");
  assert.equal(pc.lang({ language: "sr-Latn" }, {}), "sr-Latn");
  assert.equal(pc.intlLocale({ language: "pt" }, {}), "pt-PT");
});

test("helpers: filament colors, durations and temperatures", () => {
  assert.equal(pc.filamentColor("#2E9E5BFF"), "#2e9e5b");
  assert.equal(pc.filamentColor("#00000000"), "rgba(0, 0, 0, 0.00)");
  assert.equal(pc.filamentColor("nope"), null);
  assert.equal(pc.hoursOf({ state: "90", attributes: { unit_of_measurement: "min" } }), 1.5);
  assert.equal(pc.hoursOf({ state: "2", attributes: { unit_of_measurement: "h" } }), 2);
  assert.equal(pc.hoursOf({ state: "unknown", attributes: {} }), null);
  assert.equal(pc.fmtHours(1.5, "en"), "1 hr 30 min");
  assert.equal(pc.fmtTemp({ state: "212.6", attributes: { unit_of_measurement: "°C" } }, "en"), "213°C");
  assert.equal(pc.esc('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
  assert.ok(NOW > 0);
});

test("the drawn printer's part grows with the progress", () => {
  const h = (pct) => Number(pc.printerSvg("printing", pct, "#fff").match(/<rect x="30" y="[\d.]+" width="20" height="(\d+)"/)[1]);
  assert.ok(h(10) < h(50) && h(50) < h(100));
  assert.doesNotMatch(pc.printerSvg("idle", 0, "#fff"), /class="part"/);
});

test("the illustrated header: printer on its bench, status and progress, brand badge, classic header with illustration: false", () => {
  const h = html(newCard());
  assert.match(h, /class="banner ph-printing anim-printing"/);
  // A Bambu Lab model the card knows stands on the bench as itself; any other printer as the generic one.
  assert.match(h, /<svg class="printer mprinter" x="120" y="6"/);
  assert.match(html(newCard({ printer_picture: "drawn" })), /<svg class="printer" x="126.4" y="8"/);
  assert.match(html(newCard({ device: "Voron 2.4" })), /<svg class="printer" x="126.4" y="8"/);
  assert.match(h, /class="ground"/);
  // The status pill on the title's line, in the icon's color; the ring shows the progress, so the subtitle names the
  // print (not the progress or the status again).
  assert.match(h, /<div class="tline">\s*<div class="name">X1 Carbon<\/div>\s*<span class="chip clickable active"[^>]*><span class="dot"><\/span><span class="chip-text">Printing<\/span>/);
  assert.match(h, /<div class="sub"[^>]*>Desk organizer<\/div>/);
  assert.doesNotMatch(h, /<div class="sub"[^>]*>47 %<\/div>/);
  assert.doesNotMatch(h, /Printing · 47 %/);
  assert.equal(h.match(/Desk organizer/g).length, 2, "the print's name once in the subtitle (text and tooltip), not again in the body");
  assert.match(h, /class="logo-link type-icon active"/);
  assert.match(h, /class="logo"/);
  assert.doesNotMatch(h, /class="header"/);
  assert.match(html(newCard({}, makeHass({ "sensor.x1_carbon_print_status": { state: "idle" } }))), /type-icon idle"/);
  const classic = html(newCard({ illustration: false }));
  assert.match(classic, /class="header"/);
  assert.doesNotMatch(classic, /class="banner/);
  const mini = html(newCard({}, makeHass(), pc.PrinterMiniCard));
  assert.match(mini, /class="banner has-zoom ph-printing/);
  assert.match(mini, /class="chip clickable active"/);
  // The compact mini card has no body for the print's name: its subtitle keeps the progress; expanded, it names the print.
  assert.match(mini, /<div class="sub"[^>]*>47 %<\/div>/);
  const zoomed = newCard({}, makeHass(), pc.PrinterMiniCard);
  zoomed._setZoom(true);
  assert.match(html(zoomed), /<div class="sub"[^>]*>Desk organizer<\/div>/);
});

test("the illustration's night: illustration_theme, else the dark mode alone", () => {
  const sun = (state) => ({ states: { "sun.sun": { state } }, themes: { darkMode: false } });
  assert.equal(pc.isNight(sun("below_horizon"), {}), false, "light theme after sunset: day");
  assert.equal(pc.isNight(sun("above_horizon"), {}), false);
  assert.equal(pc.isNight(sun("below_horizon"), { illustration_theme: "day" }), false);
  assert.equal(pc.isNight(sun("above_horizon"), { illustration_theme: "night" }), true);
  assert.equal(pc.isNight({ states: {}, themes: { darkMode: true } }, {}), true);
  const sunDark = (state) => ({ states: { "sun.sun": { state } }, themes: { darkMode: true } });
  assert.equal(pc.isNight(sunDark("above_horizon"), {}), true, "dark theme while the sun is up: night");
  assert.equal(pc.isNight(sunDark("below_horizon"), {}), true);
  assert.equal(pc.isNight(sun("above_horizon"), { illustration_theme: "auto" }), false, "light theme while the sun is up: day");
  assert.equal(pc.isNight(sunDark("above_horizon"), { illustration_theme: "day" }), false);
  assert.equal(pc.isNight(sun("above_horizon"), { illustration_theme: "night" }), true);
  assert.equal(pc.isNight({ states: { "sun.sun": { state: "unavailable" } }, themes: { darkMode: false } }, {}), false);
  assert.match(html(newCard({ illustration_theme: "night" })), /class="banner night /);
});

test("the power button turns the plug on at once, off only once confirmed, and stays while the printer is offline", () => {
  const plug = (state) => ({ "switch.printer_plug": { entity_id: "switch.printer_plug", state, attributes: {} } });
  assert.doesNotMatch(html(newCard()), /data-action="power"/, "no power_entity: no button");
  const hass = makeHass(plug("on"));
  const card = newCard({ power_entity: "switch.printer_plug" }, hass);
  assert.match(html(card), /data-action="power" data-entity="switch.printer_plug"[^>]*aria-pressed="true"/);
  click(card, { action: "power", entity: "switch.printer_plug" });
  assert.equal(hass.calls.length, 0);
  assert.match(html(card), /Turn X1 Carbon off\? The print under way will be lost\./);
  click(card, { action: "confirm_ok" });
  assert.deepEqual(hass.calls, [["switch", "turn_off", { entity_id: "switch.printer_plug" }]]);
  const off = makeHass({ ...plug("off"), "sensor.x1_carbon_print_status": { state: "unavailable" } });
  const mini = newCard({ power_entity: "switch.printer_plug" }, off, pc.PrinterMiniCard);
  assert.match(html(mini), /data-action="power"[^>]*aria-pressed="false"/);
  click(mini, { action: "power", entity: "switch.printer_plug" });
  assert.deepEqual(off.calls, [["switch", "turn_on", { entity_id: "switch.printer_plug" }]]);
});

test("the stage: the preview filled up to the layer printed, the camera at the button, live through Home Assistant's player", () => {
  const card = newCard({ printer_picture: "drawn" });
  let h = html(card);
  // Layer 112 of 238: 52.9 % of the preview still to print, faded, under the level line.
  assert.match(h, /class="pbox" data-ratio="image.x1_carbon_cover_image" style="--ar:1;--todo:52.9%"/);
  assert.match(h, /class="pic todo"[\s\S]*class="pic done"[\s\S]*class="level"/);
  assert.match(h, /data-action="media_view" data-view="camera"[^>]*aria-label="Show the camera"/);
  assert.doesNotMatch(h, /<slot name="live">/);
  // The camera, at the button: its snapshot until Home Assistant's player is there, then the player in the slot.
  click(card, { action: "media_view", view: "camera" });
  h = html(card);
  assert.match(h, /class="media camera clickable"/);
  assert.match(h, /<slot name="live"><\/slot>/);
  assert.doesNotMatch(h, /class="tag"/, "no Live tag while only the snapshot shows");
  assert.match(h, /data-view="print"[^>]*aria-label="Show the print"/);
  assert.match(h, /data-entity="camera.x1_carbon_camera" title="Open the camera"/);
  // Snapshots only: no slot.
  assert.doesNotMatch(html(newCard({ media_view: "camera", camera_view: "auto", printer_picture: "drawn" })), /<slot name="live">/);
  // Finished: the whole preview, no level line.
  const done = html(newCard({ show_camera: false, printer_picture: "drawn" }, makeHass(finished)));
  assert.match(done, /--todo:0%"><img class="pic"/);
  assert.doesNotMatch(done, /class="level"/);
  // No picture at all: the drawn printer, animated by the phase.
  assert.match(html(newCard({ show_camera: false, show_thumbnail: false, printer_picture: "drawn" })), /class="media art clickable"[^>]*><svg class="printer"/);
});

test("preview_progress: the preview follows the layer by default, the progress percentage on demand, each falling back on the other", () => {
  const todo = (config, overrides) => html(newCard({ printer_picture: "drawn", ...config }, makeHass(overrides))).match(/--todo:([\d.]+)%/)[1];
  // The issue's print (#36): 63 % done at layer 25 of 74 — the layer leaves 66.2 % to print, the progress 37 %.
  const uneven = { "sensor.x1_carbon_print_progress": { state: "63" }, "sensor.x1_carbon_current_layer": { state: "25" }, "sensor.x1_carbon_total_layer_count": { state: "74" } };
  assert.equal(todo({}, uneven), "66.2");
  assert.equal(todo({ preview_progress: "layer" }, uneven), "66.2");
  assert.equal(todo({ preview_progress: "percent" }, uneven), "37");
  assert.match(html(newCard({ printer_picture: "drawn", preview_progress: "percent" }, makeHass(uneven))), /Layer 25 \/ 74/);
  // No total of layers: the progress, in either mode.
  const noTotal = { ...uneven, "sensor.x1_carbon_total_layer_count": { state: "0" } };
  assert.equal(todo({}, noTotal), "37");
  assert.equal(todo({ preview_progress: "layer" }, noTotal), "37");
  // No layer: the progress; no progress: the layer, in either mode.
  assert.equal(todo({}, { ...uneven, "sensor.x1_carbon_current_layer": { state: "unknown" } }), "37");
  const noPct = { ...uneven, "sensor.x1_carbon_print_progress": { state: "unknown" } };
  assert.equal(todo({ preview_progress: "percent" }, noPct), "66.2");
  assert.equal(todo({}, noPct), "66.2");
  // The drawn model too: at 90 %, the A1's preview cut higher than at layer 96 of 152.
  const cut = (config) =>
    Number(html(newCard({ device: "Bambu A1", ...config }, makeHass({ "sensor.bambu_a1_print_progress": { state: "90" } }))).match(/<clipPath id="pcm-cut"><rect x="0" y="([\d.]+)"/)[1]);
  assert.ok(cut({ preview_progress: "percent" }) < cut({}), "90 % fills higher than 96 / 152");
});

test("preview_progress: the banner's printed block follows the same measure as the stage", () => {
  // The top of the block drawn on the banner's bench (smaller: higher).
  const top = (config, overrides) => {
    const scene = html(newCard({ device: "Bambu A1", ...config }, makeHass(overrides))).match(/<svg class="scene"[\s\S]*?<\/svg>/)[0];
    return Number(scene.match(/<g class="mblock"><path d="M[\d.]+ ([\d.]+)/)[1]);
  };
  const a1 = (pct, layer, total) => ({
    "sensor.bambu_a1_print_progress": { state: pct },
    "sensor.bambu_a1_current_layer": { state: layer },
    "sensor.bambu_a1_total_layer_count": { state: total },
  });
  // By layer (default): the progress does not move the block, the layer does.
  assert.equal(top({}, a1("63", "25", "74")), top({}, a1("10", "25", "74")));
  assert.ok(top({}, a1("63", "50", "74")) < top({}, a1("63", "25", "74")), "layer 50 higher than layer 25");
  // By progress: the layer does not move the block, the progress does.
  assert.equal(top({ preview_progress: "percent" }, a1("63", "25", "74")), top({ preview_progress: "percent" }, a1("63", "60", "74")));
  assert.ok(top({ preview_progress: "percent" }, a1("63", "25", "74")) < top({}, a1("63", "25", "74")), "63 % higher than layer 25 / 74");
});

test("the live view is Home Assistant's camera player, kept in the light DOM and stopped once off the page", () => {
  const added = [];
  class Stream {
    constructor() {
      this.dataset = {};
      this.attributes = {};
    }
    setAttribute(k, v) {
      this.attributes[k] = v;
    }
    remove() {
      this.removed = true;
    }
  }
  // A sandbox of its own: the player defined here stays out of the other tests.
  const own = load();
  own.window.customElements.define("ha-camera-stream", Stream);
  const card = new own.PrinterCard();
  card.appendChild = (el) => added.push(el);
  card.setConfig({ device: "X1 Carbon", media_view: "camera" });
  card.hass = makeHass();
  assert.equal(added.length, 1);
  const el = added[0];
  assert.equal(el.slot, "live");
  assert.equal(el.stateObj.entity_id, "camera.x1_carbon_camera");
  assert.equal(el.muted, true);
  assert.match(html(card), /class="tag"><span class="rec"><\/span>Live/);
  click(card, { action: "media_view", view: "print" });
  assert.equal(el.removed, true, "back to the print: the player stops");
  click(card, { action: "media_view", view: "camera" });
  assert.equal(added.length, 2);
  card.disconnectedCallback();
  assert.equal(added[1].removed, true, "off the page: the player stops");
});

test("the snapshot refreshes every 10 s while it shows, and stops with the player or off the page", () => {
  const sb = load();
  const card = new sb.PrinterCard();
  card.setConfig({ device: "X1 Carbon", media_view: "camera", camera_view: "auto" });
  card.hass = makeHass();
  assert.ok(card._snapTimer, "camera_view: auto starts the refresh");
  assert.equal(sb.window.intervals.has(card._snapTimer), true);
  click(card, { action: "media_view", view: "print" });
  assert.equal(card._snapTimer, null, "back to the print: no refresh");
  click(card, { action: "media_view", view: "camera" });
  const timer = card._snapTimer;
  card.disconnectedCallback();
  assert.equal(sb.window.intervals.has(timer), false, "off the page: no refresh");
});

test("the preview's shape is kept per entity, whatever its access token", () => {
  const card = newCard({ show_camera: false, printer_picture: "drawn" });
  const listener = card.shadowRoot.listeners.load;
  const img = { classList: { contains: (c) => c === "pic" }, closest: () => ({ dataset: { ratio: "image.x1_carbon_cover_image" } }), naturalWidth: 160, naturalHeight: 90 };
  listener({ target: img });
  assert.match(html(card), /data-ratio="image.x1_carbon_cover_image" style="--ar:1.778;/);
  const id = "image.x1_carbon_cover_image";
  const hass = makeHass();
  card.hass = { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], attributes: { entity_picture: "/api/image_proxy/x?token=new" } } } };
  assert.match(html(card), /--ar:1.778;/, "a new token keeps the shape");
});

test("a config still folding the former camera section works, and preparing before the first percent waits", () => {
  const card = newCard({ collapsed: ["camera", "job"] });
  assert.deepEqual(plain(card._config.collapsed), ["job"]);
  assert.deepEqual(plain(newCard({ collapsed: "camera" })._config.collapsed), []);
  const prep = html(newCard({}, makeHass({ ...preparing, "sensor.x1_carbon_print_progress": { state: "0" } })));
  assert.match(prep, /<div class="big word">Preparing<\/div>/);
  assert.match(prep, /class="pbar waiting"><div style="width:100%">/);
});

test("each Bambu Lab model has its own drawing; other models keep the generic printer", () => {
  const cases = { A1: "a1", "A1 Mini": "a1mini", A1M: "a1mini", P1P: "p1p", P1S: "p1s", P2S: "p1s", X1C: "x1", "X1 Carbon": "x1", X1E: "x1", H2D: "h2d", H2S: "h2d" };
  for (const [model, kind] of Object.entries(cases)) assert.equal(pc.bambuModel(model), kind, model);
  assert.equal(pc.bambuModel("MK4"), null);
  assert.equal(pc.bambuModel(""), null);
});

test("the model stage: the printer drawn with its live data placed on it, the preview on the bed, the AMS under it", () => {
  const hass = makeHass();
  const card = newCard({ device: "Bambu A1" }, hass);
  const h = html(card);
  assert.match(h, /<div class="mbox" style="--mh:320"><div class="media model print clickable"/);
  // The buttons on the drawing are in a layer beside the picture's own button, never inside it.
  const media = h.slice(h.indexOf('class="media model'), h.indexOf('<div class="mlayer">'));
  assert.doesNotMatch(media, /<button/);
  assert.match(h, /<svg class="mscene" viewBox="0 0 400 320"/);
  // Nozzle on the toolhead, bed on the bed, the status on the printer's screen, Wi-Fi in the corner coloured by signal.
  assert.match(h, /class="mpill thermal at-goal"[^>]*data-entity="sensor.bambu_a1_nozzle_temperature"[^>]*aria-label="Nozzle 220°C \/ 220°C"/);
  assert.match(h, /class="mpill thermal at-goal r"[^>]*data-entity="sensor.bambu_a1_bed_temperature"[^>]*aria-label="Bed 59°C \/ 60°C"/);
  assert.match(h, /class="mscreen"[^>]*>63 %<\/text>/);
  assert.match(h, /class="mpill corner w3"[^>]*data-entity="sensor.bambu_a1_wi_fi_signal"/);
  // The preview stands on the bed, coloured up to the layer printed (96 of 152).
  assert.match(h, /<image class="mpart todo"[\s\S]*<image class="mpart"[^>]*clip-path="url\(#pcm-cut\)"/);
  // AMS Lite (open printer): four slots, A1 in use outlined, its humidity beside it.
  assert.equal((h.match(/class="mactive"/g) || []).length, 1);
  assert.match(h, />A4<\/text>/);
  // The light: a button on the light itself (not again among the buttons), the light cone drawn when it is on.
  assert.match(h, /class="mlight on"[^>]*data-action="light" data-entity="light.bambu_a1_chamber_light"[^>]*aria-pressed="true"/);
  assert.doesNotMatch(h, /class="btn on" data-action="light"/);
  assert.match(h, /class="mglow"/);
  assert.doesNotMatch(html(newCard({ device: "Bambu A1" }, makeHass({ "light.bambu_a1_chamber_light": { state: "off" } }))), /class="mglow"/);
  click(card, { action: "light", entity: "light.bambu_a1_chamber_light" });
  assert.deepEqual(hass.calls, [["light", "toggle", { entity_id: "light.bambu_a1_chamber_light" }]]);
  // The nozzle and the bed are on the drawing: no tiles for them.
  assert.doesNotMatch(h, /<span>Nozzle<\/span>/);
  // Enclosed X1 Carbon: its AMS box, the chamber tile kept.
  const x1 = html(newCard());
  assert.match(x1, /<span>Chamber<\/span>/);
  assert.match(x1, /rgba\(120,150,175,.28\)/, "the AMS box's window");
  // No AMS: a shorter stage. Idle: nothing on the bed.
  const bare = html(newCard({ device: "Bambu A1", show_ams: false }, makeHass({ "sensor.bambu_a1_print_status": { state: "idle" } })));
  assert.match(bare, /class="mbox" style="--mh:240"/);
  assert.doesNotMatch(bare, /class="mpart/);
  assert.match(bare, /class="mscreen"[^>]*>Idle<\/text>/);
  // printer_picture: drawn, or another brand: the plain stage.
  assert.doesNotMatch(html(newCard({ device: "Bambu A1", printer_picture: "drawn" })), /class="media model/);
  assert.doesNotMatch(html(newCard({ device: "Prusa MK4" })), /class="media model/);
});

// A card with a live camera player stub, the elements it appends collected.
const cameraCard = (config) => {
  const added = [];
  const own = load();
  own.window.customElements.define(
    "ha-camera-stream",
    class {
      constructor() {
        this.dataset = {};
      }
      setAttribute() {}
      remove() {
        this.removed = true;
      }
    },
  );
  const card = new own.PrinterCard();
  card.appendChild = (el) => added.push(el);
  card.setConfig({ device: "Bambu A1", media_view: "camera", ...config });
  card.hass = makeHass();
  return { card, added };
};

test("the model stage's camera shows through the printer's window, filling it", () => {
  const { card, added } = cameraCard({});
  const h = card.shadowRoot.innerHTML;
  assert.match(h, /class="media model camera-in clickable"/);
  assert.doesNotMatch(h, /class="mbox[^"]* wide-camera"|<div class="camera-info">/);
  assert.match(h, /<div class="mwin" style="left:24%;top:15.63%;width:52%;height:48.75%"><img class="pic"[^>]*><slot name="live"><\/slot>/);
  assert.equal(added[0].fitMode, "cover");
  // The temperatures move into the window's corners; the buttons switch back to the drawing and open the camera.
  assert.match(h, /class="mpill thermal at-goal r glass"[^>]*data-entity="sensor.bambu_a1_nozzle_temperature"/);
  assert.match(h, /data-action="media_view" data-view="print"/);
  assert.match(h, /data-entity="camera.bambu_a1_camera" title="Open the camera"/);
  click(card, { action: "media_view", view: "print" });
  assert.equal(added[0].removed, true);
});

test("camera_layout: wide fills a 16:9 frame, the AMS and Wi-Fi under it, and returns to the model", () => {
  const { card, added } = cameraCard({ camera_layout: "wide" });
  const h = card.shadowRoot.innerHTML;
  assert.match(h, /class="media model camera-in clickable"[^>]+data-entity="camera.bambu_a1_camera"/);
  assert.match(h, /class="mbox[^"]* wide-camera"/);
  assert.doesNotMatch(h, /<svg class="mscene"/);
  assert.match(h, /<div class="mwin" style=""><img class="pic"[^>]*><slot name="live"><\/slot>/);
  assert.equal(added[0].fitMode, "cover");
  assert.match(h, /class="mpill thermal at-goal glass" style="left:8px;bottom:8px"[^>]*data-entity="sensor.bambu_a1_nozzle_temperature"/);
  assert.match(h, /<div class="camera-info"><div class="camera-ams">[^<]+<i /);
  assert.match(h, /class="camera-info">[\s\S]*data-entity="sensor.bambu_a1_wi_fi_signal"/);
  click(card, { action: "media_view", view: "print" });
  assert.equal(added[0].removed, true);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="mbox[^"]* wide-camera"/);
});

test("the wide camera respects hidden overlays and keeps the material summary", () => {
  const h = html(newCard({ media_view: "camera", camera_layout: "wide", show_ams: false, show_temperatures: false, show_light: false }));
  assert.match(h, /class="mbox[^"]* wide-camera"/);
  assert.doesNotMatch(h, /class="camera-ams"|class="mpill thermal|class="mlight|data-section="ams"/);
  assert.match(h, /class="summary"><b>86\.4\s*g · 28\.91\s*m<\/b>/);
});

test("section titles: a folded section sums itself up, an unfolded one does not repeat it", () => {
  const folded = html(newCard({ collapsed: ["ams"] }));
  assert.match(folded, /data-section="ams" aria-expanded="false">[\s\S]*?<span>Filaments<\/span><span class="summary"><i /);
  const open = html(newCard({ collapsed: [], show_history: true }));
  assert.match(open, /data-section="ams" aria-expanded="true">[\s\S]*?<span>Filaments<\/span><svg/);
  assert.doesNotMatch(open, /· 1 AMS/);
  assert.match(open, /<span>Objects · 3 \/ 4<\/span>/);
  assert.match(open, /<span>History · 24 h<\/span>/);
  assert.match(html(newCard({ show_history: true, collapsed: ["history"] })), /<span>History · 24 h<\/span><svg/);
});

test("Bambu AMS distinguishes unavailable remaining filament from an actual zero", () => {
  const id = "sensor.x1_carbon_ams_1_tray_1";
  const render = (remain) => html(newCard({ collapsed: [] }, makeHass({ [id]: { attributes: { ...states[id].attributes, remain } } })));
  assert.doesNotMatch(render(null), /class="fleft crit">0 %/);
  assert.match(render(0), /class="fleft crit">0 %/);
});

test("the speed profile: buttons that set it, read-only when the printer takes no change", () => {
  const hass = makeHass();
  const card = newCard({ device: "Bambu A1" }, hass);
  const h = html(card);
  assert.match(h, /<button class="sopt on" data-action="speed" data-entity="select.bambu_a1_printing_speed" data-option="standard" aria-pressed="true"/);
  assert.doesNotMatch(h, /<span>Speed<\/span>/, "no speed tile again in the job section");
  click(card, { action: "speed", entity: "select.bambu_a1_printing_speed", option: "sport" });
  assert.deepEqual(hass.calls, [["select", "select_option", { entity_id: "select.bambu_a1_printing_speed", option: "sport" }]]);
  // Not printing: no speed buttons (Bambu Lab's select is only there while the printer runs); the profile as a tile.
  const idle = html(newCard({ device: "Bambu A1", collapsed: [] }, makeHass({ "sensor.bambu_a1_print_status": { state: "idle" } })));
  assert.doesNotMatch(idle, /class="speed/);
  assert.match(idle, /<span>Speed<\/span>/);
  // Hybrid / developer mode: read-only, and a notice in place of Pause and Stop.
  const ro = html(newCard({ device: "Bambu A1" }, makeHass(hybrid)));
  assert.match(ro, /class="note speed-summary"/);
  assert.match(ro, /<strong>Standard<\/strong>/);
  assert.doesNotMatch(ro, /data-action="speed"/);
  assert.match(ro, /The speed can&#39;t be changed from Home Assistant right now/);
  assert.match(ro, /class="note notice" role="note"[\s\S]*Pause, resume and stop are blocked while the printer is in hybrid or developer mode\./);
  assert.doesNotMatch(ro, /data-cmd="pause"/);
  // No select at all (cloud mode): the profile from the sensor, read-only. Off: show_speed: false.
  const noSel = makeHass();
  delete noSel.states["select.bambu_a1_printing_speed"];
  assert.match(html(newCard({ device: "Bambu A1" }, noSel)), /class="note speed-summary"/);
  assert.doesNotMatch(html(newCard({ device: "Bambu A1", show_speed: false })), /class="speed/);
});

test("the smart plug's power and current, found on its device or set in entities", () => {
  const h = html(newCard({ device: "Bambu A1", power_entity: "switch.a1_plug" }));
  assert.match(h, /data-entity="sensor.a1_plug_power"[\s\S]*?<span>Power<\/span><\/div><div class="v">142 W<\/div>/);
  assert.match(h, /data-entity="sensor.a1_plug_current"[\s\S]*?<div class="v">0.64 A<\/div>/);
  // A sensor whose state comes after the first render is still found.
  const late = makeHass();
  const current = late.states["sensor.a1_plug_current"];
  delete late.states["sensor.a1_plug_current"];
  assert.equal(pc.findPrinter(late, { device: "Bambu A1", power_entity: "switch.a1_plug" }).dev.e.current, undefined);
  late.states["sensor.a1_plug_current"] = current;
  assert.equal(pc.findPrinter(late, { device: "Bambu A1", power_entity: "switch.a1_plug" }).dev.e.current, "sensor.a1_plug_current");
  const set = pc.findPrinter(makeHass(), { device: "Bambu A1", entities: { power_w: "sensor.other_power" }, power_entity: "switch.a1_plug" }).dev;
  assert.equal(set.e.power_w, "sensor.other_power");
  assert.equal(set.e.current, "sensor.a1_plug_current");
  assert.equal(pc.findPrinter(makeHass(), { device: "Bambu A1" }).dev.e.power_w, undefined);
});

test("the health line and the AMS gauges", () => {
  const h = html(newCard({ device: "Bambu A1" }));
  assert.doesNotMatch(h, />Online</);
  assert.match(h, /<div class="health">[\s\S]*No HMS error[\s\S]*class="chip clickable warn"[^>]*data-entity="update.bambu_a1_firmware_update"/);
  assert.doesNotMatch(html(newCard({ device: "Bambu A1", show_health: false })), /class="health"/);
  // The plain stage has no Wi-Fi on a picture: the line shows it.
  assert.match(html(newCard({ device: "Bambu A1", printer_picture: "drawn" })), /Wi-Fi -63 dBm/);
  const x1 = html(newCard({ collapsed: [] }));
  assert.match(x1, /class="gauge temp clickable"[\s\S]*27°C[\s\S]*class="gauge hum clickable"[\s\S]*18 %[\s\S]*class="gauge lvl clickable"[\s\S]*2 \/ 5/);
});

test("the 24 h history: folded by default, fetched once unfolded, drawn from Home Assistant's history", async () => {
  const hass = makeHass();
  const calls = [];
  hass.callWS = (msg) => {
    calls.push(msg);
    return Promise.resolve(history);
  };
  assert.doesNotMatch(html(newCard({ device: "Bambu A1" }, hass)), /data-section="history"/, "off unless show_history");
  const card = newCard({ device: "Bambu A1", show_history: true, power_entity: "switch.a1_plug" }, hass);
  assert.match(html(card), /data-section="history" aria-expanded="false"/);
  assert.equal(calls.length, 0, "folded: nothing fetched");
  click(card, { action: "toggle_section", section: "history" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].type, "history/history_during_period");
  assert.deepEqual(plain(calls[0].entity_ids), ["sensor.a1_plug_power", "sensor.bambu_a1_nozzle_temperature", "sensor.bambu_a1_bed_temperature"]);
  assert.match(html(card), /Loading…/);
  await new Promise((r) => setTimeout(r, 0));
  const h = html(card);
  assert.match(h, /<div class="hist clickable"[^>]*data-entity="sensor.a1_plug_power"/);
  assert.match(h, /<polyline points="/);
  // The mock history covers the 24 h before NOW: the lines follow the print (heat-up, print, cool-down), not flat.
  const ys = (pts) => new Set(pts.trim().split(" ").map((p) => p.split(",")[1]));
  const polylines = [...h.matchAll(/<polyline points="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(polylines.length, 3);
  for (const pts of polylines) {
    assert.equal(pts.trim().split(" ").length, 48, "48 half-hour steps over the 24 h");
    assert.ok(ys(pts).size > 1, `not flat: ${pts.slice(0, 60)}…`);
  }
  assert.match(h, /Nozzle 220°C/);
  card.hass = { ...hass, states: { ...hass.states } };
  assert.equal(calls.length, 1, "kept for 5 minutes");
  const noWs = newCard({ device: "Bambu A1", show_history: true, collapsed: [] });
  assert.match(html(noWs), /No history/);
  // A failed fetch: "No history", not "Loading…" for good.
  const bad = makeHass();
  bad.callWS = () => Promise.reject(new Error("boom"));
  const failing = newCard({ device: "Bambu A1", show_history: true, collapsed: [] }, bad);
  await new Promise((r) => setTimeout(r, 0));
  assert.match(html(failing), /No history/);
  assert.doesNotMatch(html(failing), /Loading…/);
});

test("the 24 h history covers the 24 h before now: earlier values carry in, later ones are left out", async () => {
  const hass = makeHass();
  const lu = (minutes) => (NOW + minutes * 60e3) / 1000;
  // Power known only from 2 h ago (50 W), plus a point after now that must not be drawn nor scale the chart.
  hass.callWS = () => Promise.resolve({ "sensor.a1_plug_power": [{ s: "50", lu: lu(-120) }, { s: "999", lu: lu(60) }] });
  const card = newCard({ device: "Bambu A1", show_history: true, collapsed: [], power_entity: "switch.a1_plug" }, hass);
  await new Promise((r) => setTimeout(r, 0));
  const pts = html(card).match(/<polyline points="([^"]+)"/)[1].trim().split(" ");
  // Steps end every half hour up to now: the last 5 (from 2 h ago) carry 50 W, at the top of a 0–50 scale.
  assert.deepEqual(pts, ["274.5,4", "280.9,4", "287.2,4", "293.6,4", "300,4"]);
  // A value from before the window is the one known at its start: the line spans the whole 24 h.
  hass.callWS = () => Promise.resolve({ "sensor.a1_plug_power": [{ s: "10", lu: lu(-25 * 60) }, { s: "50", lu: lu(-120) }] });
  const full = newCard({ device: "Bambu A1", show_history: true, collapsed: [], power_entity: "switch.a1_plug" }, hass);
  await new Promise((r) => setTimeout(r, 0));
  const all = html(full).match(/<polyline points="([^"]+)"/)[1].trim().split(" ");
  assert.equal(all.length, 48);
  assert.equal(all[0], "0,34.4");
  assert.equal(all.at(-1), "300,4");
});

test("the editor offers to fold the history only when it is shown", () => {
  const options = (config) => {
    const ed = new pc.PrinterCardEditor();
    ed.setConfig({ type: "custom:printer-3d-card", ...config });
    ed.hass = makeHass();
    return plain(ed._form.schema.find((f) => f.name === "collapsed").selector.select.options.map((o) => o.value));
  };
  assert.deepEqual(options({}), ["ams", "job", "objects"]);
  assert.deepEqual(options({ show_history: true }), ["ams", "job", "objects", "history"]);
});

test("the camera's snapshot refreshed every 10 s reaches the printer's window too", () => {
  const sb = load();
  const card = new sb.PrinterCard();
  card.setConfig({ device: "Bambu A1", media_view: "camera", camera_view: "auto" });
  // A proxied picture (data: pictures are not refreshed).
  card.hass = makeHass({ "camera.bambu_a1_camera": { attributes: { entity_picture: "/api/camera_proxy/camera.bambu_a1_camera?token=a" } } });
  const shown = { src: "" };
  const selectors = [];
  card.shadowRoot.querySelector = (sel) => (selectors.push(sel), shown);
  const realImage = sb.window.Image;
  sb.window.Image = class {
    set src(v) {
      this._src = v;
      this.onload();
    }
  };
  for (const fn of sb.window.intervals.values()) fn();
  sb.window.Image = realImage;
  assert.ok(selectors.some((sel) => sel.includes(".mwin .pic")));
  assert.match(shown.src, /_t=/);
});

test("AMS slot labels read on light, dark and see-through filaments", () => {
  const card = newCard({ device: "Bambu A1" });
  const dev = pc.findPrinter(makeHass(), { device: "Bambu A1" }).dev;
  const hass = makeHass({
    "sensor.bambu_a1_ams_lite_tray_1": { attributes: { color: "#FFFFFF33", active: true, empty: false } },
    "sensor.bambu_a1_ams_lite_tray_2": { attributes: { color: "#1F1F1FFF", empty: false } },
    "sensor.bambu_a1_ams_lite_tray_3": { attributes: { color: "#F4F1EAFF", empty: false } },
  });
  card._hass = hass;
  const slots = plain(card._amsSlots(dev, "a1").svg.slots);
  assert.deepEqual(slots.slice(0, 3).map((t) => t.dark), [false, true, false]);
});

test("newer Bambu Lab models get a drawing: P2S, H2S, H2C, H2D Pro, X2D", () => {
  const cases = { P2S: "p1s", H2S: "h2d", H2C: "h2d", "H2D Pro": "h2d", X2D: "x1" };
  for (const [model, kind] of Object.entries(cases)) assert.equal(pc.bambuModel(model), kind, model);
});

test("the drawing follows the printer: door and top cover open, the part fan turning, two nozzles and the one in use", () => {
  const h2 = html(newCard({ device: "Bambu H2D", collapsed: [] }));
  assert.match(h2, /class="mdoor"/);
  assert.match(h2, /class="chip clickable warn"[^>]*data-entity="binary_sensor.bambu_h2d_door"[\s\S]*?Door open/);
  assert.doesNotMatch(h2, /class="mlid"/);
  assert.match(html(newCard({ device: "Bambu H2D" }, makeHass({ "binary_sensor.bambu_h2d_door": { state: "off" } }))), /stroke="rgba\(255,255,255,.35\)"/, "closed: the glass door");
  // Two nozzles from the entities: L and R on the drawing; the left one, not in use, dimmed.
  assert.match(h2, /data-entity="sensor.bambu_h2d_left_nozzle_temperature"[^>]*><svg[\s\S]*?<span>L 34°C<\/span>/);
  assert.match(h2, /<span>R 31°C<\/span>/);
  assert.match(h2, /fill="#c9a24a" opacity=".45"/);
  // The part cooling fan at 80 %: its blades turn on the toolhead.
  assert.match(html(newCard()), /class="mblades on" style="--mspin:0.75s"/);
  assert.match(h2, /class="mblades"/);
  // The top cover open: lifted on the drawing (and in the banner, whose crop makes room for it), a warning chip.
  const cover = makeHass();
  const ents = { ...entities, "binary_sensor.bambu_h2d_top_cover": { entity_id: "binary_sensor.bambu_h2d_top_cover", device_id: "h2d", platform: "bambu_lab", translation_key: "top_cover_open" } };
  cover.states["binary_sensor.bambu_h2d_top_cover"] = { entity_id: "binary_sensor.bambu_h2d_top_cover", state: "on", attributes: { device_class: "door" } };
  const open = html(newCard({ device: "Bambu H2D" }, { ...cover, entities: ents }));
  assert.equal((open.match(/class="mlid"/g) || []).length, 2, "on the stage and in the banner");
  assert.match(open, /viewBox="68 2 300 234"/, "the banner's crop taller for the lid, wider for the door");
  assert.match(open, /data-entity="binary_sensor.bambu_h2d_top_cover"[\s\S]*?Top cover open/);
  cover.states["binary_sensor.bambu_h2d_top_cover"].state = "off";
  assert.doesNotMatch(html(newCard({ device: "Bambu H2D" }, { ...cover, entities: ents })), /class="mlid"/);
});

test("fans: their speed in the tiles, the icon turning with it; a press opens the fan's controls", () => {
  const h = html(newCard());
  assert.match(h, /class="tile clickable fan on" style="--spin:0.75s;--tint:13%" role="button" tabindex="0" data-entity="fan.x1_carbon_cooling_fan"[\s\S]*?Part cooling[\s\S]*?80 %/);
  assert.match(h, /data-entity="sensor.x1_carbon_aux_fan"[\s\S]*?Auxiliary fan[\s\S]*?40 %/);
  assert.match(h, /class="tile clickable fan" role="button" tabindex="0" data-entity="sensor.x1_carbon_chamber_fan"/);
  assert.doesNotMatch(html(newCard({ show_fans: false })), /class="tile clickable fan/);
});

test("AMS: drying with its temperature and time left, more units, multi-color filaments, a fuller tooltip", () => {
  const h2 = html(newCard({ device: "Bambu H2D", collapsed: [] }));
  assert.match(h2, /class="dry clickable"[^>]*>Drying · 55°C · 3 hr 10 min left<\/span>/);
  assert.match(h2, /class="mdry"/);
  assert.match(h2, />\+1<\/text>/, "the AMS HT counted beside the AMS drawn");
  assert.match(h2, /AMS HT/);
  const x1 = html(newCard({ collapsed: [] }));
  assert.match(x1, /<linearGradient id="pcm-mc1">/, "multi-color slot on the drawing");
  assert.match(x1, /<linearGradient id="pc-spool-sensor_x1_carbon_ams_1_tray_2-g">/, "and its spool in the section");
  assert.match(x1, /title="A1 · PLA, Bambu PLA Basic, 64 %, 190–240 °C, K 0.020"/);
});

test("the print's objects: folded by default, a press skips one once confirmed, the skipped ones crossed out", () => {
  const hass = makeHass();
  const card = newCard({}, hass);
  assert.match(html(card), /data-section="objects" aria-expanded="false"/);
  assert.match(html(card), /Objects<\/span><span class="summary"><b>3 \/ 4<\/b>/);
  const open = newCard({ collapsed: [] }, hass);
  const h = html(open);
  assert.match(h, /<button class="obj" data-action="skip" data-object="409" data-label="Organizer tray"/);
  assert.match(h, /<button class="obj" disabled title="Phone stand · Skipped">/);
  click(open, { action: "skip", object: "1463", label: "Pen cup" });
  assert.match(html(open), /Skip Pen cup on X1 Carbon\? It will not be printed\./);
  assert.equal(hass.calls.length, 0);
  click(open, { action: "confirm_ok" });
  assert.deepEqual(hass.calls, [["bambu_lab", "skip_objects", { device_id: "x1c", objects: "1463" }]]);
  // Not while idle, nor with show_objects: false.
  assert.doesNotMatch(html(newCard({ collapsed: [] }, makeHass({ "sensor.x1_carbon_print_status": { state: "idle" } }))), /data-section="objects"/);
  assert.doesNotMatch(html(newCard({ show_objects: false })), /data-section="objects"/);
});

test("print job details: elapsed time, nozzle fitted and plate; hours of printing on the health line", () => {
  const h = html(newCard({ collapsed: [] }));
  assert.match(h, /<span>Elapsed<\/span><\/div><div class="v">1 hr 14 min<\/div>/);
  assert.match(h, /<span>Nozzle<\/span><\/div><div class="v ellipsis" title="0.4 mm · Hardened steel">0.4 mm · Hardened steel<\/div>/);
  assert.match(h, /<span>Plate<\/span><\/div><div class="v ellipsis" title="Textured plate">Textured plate<\/div>/);
  assert.match(h, /class="chip clickable idle"[^>]*data-entity="sensor.x1_carbon_total_usage"[\s\S]*?1,284 h of printing/);
});

test("review fixes: one nozzle drawn when the printer reports one, a fair objects count, readable +N, the fan entity alone", () => {
  // A wide printer (H2S) that reports a single nozzle: one nozzle on the toolhead.
  const h2s = makeHass();
  const devs = { ...devices, h2d: { ...devices.h2d, model: "H2S" } };
  const ents = Object.fromEntries(Object.entries(entities).filter(([id]) => !/bambu_h2d_(left|right)_/.test(id)));
  ents["sensor.bambu_h2d_nozzle_temperature"] = { entity_id: "sensor.bambu_h2d_nozzle_temperature", device_id: "h2d", platform: "bambu_lab", translation_key: "nozzle_temp" };
  h2s.states["sensor.bambu_h2d_nozzle_temperature"] = { entity_id: "sensor.bambu_h2d_nozzle_temperature", state: "33", attributes: { unit_of_measurement: "°C" } };
  const one = html(newCard({ device: "Bambu H2D" }, { ...h2s, devices: devs, entities: ents }));
  // Counted on the stage's drawing (the banner draws the printer too).
  const nozzles = (h) => (h.slice(h.indexOf('class="mscene"')).match(/<path d="M[\d.]+ 102h8l-4 8z"/g) || []).length;
  assert.equal(nozzles(one), 1, "one nozzle");
  assert.equal(nozzles(html(newCard({ device: "Bambu H2D" }))), 2, "two on the H2D");
  // Skipped ids of an earlier print do not count.
  const stale = makeHass({ "sensor.x1_carbon_skipped_objects": { attributes: { objects: [2205, 9999, 8888] } } });
  assert.match(html(newCard({}, stale)), /Objects<\/span><span class="summary"><b>3 \/ 4<\/b>/);
  // The fan entity alone (no speed sensor): the tile and the toolhead's blades both follow it.
  const fanOnly = makeHass();
  delete fanOnly.states["sensor.x1_carbon_cooling_fan"];
  const h = html(newCard({}, fanOnly));
  assert.match(h, /class="mblades on" style="--mspin:0.75s"/);
  assert.match(h, /class="tile clickable fan on" style="--spin:0.75s;--tint:13%" role="button" tabindex="0" data-entity="fan.x1_carbon_cooling_fan"/);
});

test("review fixes: +N inside the AMS Lite's bar, the nozzle in use's diameter, L / R not spoken twice", () => {
  // A second AMS Lite unit: its count written inside the first one's dark base bar.
  const two = makeHass();
  const devs = { ...devices, a1_ams2: { id: "a1_ams2", name: "AMS Lite 2", model: "AMS Lite", identifiers: [], name_by_user: null, via_device_id: "a1" } };
  const ents = { ...entities, "sensor.bambu_a1_ams_lite_2_tray_1": { entity_id: "sensor.bambu_a1_ams_lite_2_tray_1", device_id: "a1_ams2", platform: "bambu_lab", translation_key: "tray" } };
  two.states["sensor.bambu_a1_ams_lite_2_tray_1"] = { entity_id: "sensor.bambu_a1_ams_lite_2_tray_1", state: "PLA", attributes: { color: "#FFFFFFFF", empty: false } };
  assert.match(html(newCard({ device: "Bambu A1" }, { ...two, devices: devs, entities: ents })), /y="308" text-anchor="end" font-size="8" font-weight="700" fill="#e6e9ee">\+1<\/text>/);
  const h2 = html(newCard({ device: "Bambu H2D", collapsed: [] }));
  // The right nozzle (0.6 mm) is the one in use.
  assert.match(h2, /<span>Nozzle<\/span><\/div><div class="v ellipsis" title="0.6 mm · Hardened steel">/);
  assert.match(h2, /aria-label="Left nozzle 34°C"[^>]*><svg[\s\S]*?<span>L 34°C<\/span>/);
});

test("Elegoo, Anycubic and Dremel printers are found with their slots and states", () => {
  const hass = makeHass();
  const by = Object.fromEntries(pc.resolve(hass).printers.map((p) => [p.platform, p]));
  const cc = by.elegoo_printer;
  assert.equal(cc.e.status, "sensor.centauri_carbon_print_status");
  assert.equal(cc.e.remaining, "sensor.centauri_carbon_remaining_print_time");
  assert.equal(cc.e.nozzle_target, "sensor.centauri_carbon_target_nozzle_temp");
  assert.equal(cc.e.camera, "camera.centauri_carbon_chamber_camera");
  assert.equal(cc.ams[0].name, "Canvas");
  const canvas = cc.ams[0].trays.map((id) => plain(pc.trayState(hass.states, cc, id).attributes));
  assert.deepEqual(plain(canvas.map((a) => [a.type, a.color, a.active, a.empty])), [
    ["PLA", "#e5484d", false, false],
    ["PLA", "#f2f2f2", true, false],
    ["PETG", "#2a7bd4", false, false],
    [null, null, false, true],
  ]);
  // Remaining time in milliseconds: 3,120,000 ms = 52 min.
  assert.equal(Math.round(pc.hoursOf(hass.states[cc.e.remaining]) * 60), 52);
  const kobra = by.anycubic_cloud;
  assert.equal(kobra.e.stop, "button.kobra_3_cancel_print");
  assert.equal(kobra.ams[0].model, "ACE");
  assert.equal(kobra.ams[0].e.ams_temp, "sensor.kobra_3_ace_current_temperature");
  const ace = kobra.ams[0].trays.map((id) => plain(pc.trayState(hass.states, kobra, id)));
  assert.equal(ace[0].attributes.color, "#ffc400");
  assert.equal(ace[2].attributes.type, "PETG");
  assert.ok(ace[3].attributes.empty);
  assert.equal(ace[0].entity_id, "sensor.kobra_3_ace_spools");
  const d45 = by.dremel_3d_printer;
  assert.equal(d45.e.camera, "camera.dremel_3d45_camera");
  assert.equal(d45.e.nozzle, "sensor.dremel_3d45_extruder");
  for (const p of [cc, kobra, d45]) assert.equal(pc.phaseOf(p, hass.states), "printing");
  assert.equal(pc.phaseOf(d45, { ...hass.states, "sensor.dremel_3d45_job_phase": { state: "abort" } }), "cancelled");
  assert.equal(pc.phaseOf(kobra, { ...hass.states, "sensor.kobra_3_job_state": { state: "failed" } }), "cancelled");
});

test("their models are drawn", () => {
  assert.equal(pc.elegooModel("Centauri Carbon 2"), "centauri");
  assert.equal(pc.elegooModel("Neptune 4 Pro"), "neptune4");
  assert.equal(pc.elegooModel("Neptune 4 Max"), "neptune4max");
  assert.equal(pc.elegooModel("Saturn 4 Ultra"), null); // a resin printer: the generic drawing
  assert.equal(pc.anycubicModel("Anycubic Kobra S1"), "kobras1");
  assert.equal(pc.anycubicModel("Kobra 3 Max"), "kobra3max");
  assert.equal(pc.anycubicModel("Kobra 3"), "kobra3");
  assert.equal(pc.anycubicModel("Kobra 2 Neo"), "kobra2");
  assert.equal(pc.dremelModel("3D45"), "dremel3d45");
  assert.equal(pc.dremelModel("DigiLab 3D20"), "dremel3d20");
  for (const device of ["Centauri Carbon", "Kobra 3", "Dremel 3D45"]) {
    const card = newCard({ device });
    assert.ok(html(card).includes('class="mscene"'), device);
  }
});

test("a status no table knows is guessed from its words", () => {
  assert.equal(pc.guessPhase("Printing from SD"), "printing");
  assert.equal(pc.guessPhase("heating_bed"), "preparing");
  assert.equal(pc.guessPhase("Print cancelled"), "cancelled");
  assert.equal(pc.guessPhase("job_complete"), "finished");
  assert.equal(pc.guessPhase("Standby"), "idle");
  assert.equal(pc.guessPhase("brand new state"), "unknown");
});

test("the job's cost follows the prices, only when one is set", () => {
  assert.ok(!html(newCard({ collapsed: [] })).includes(">Cost<"));
  // 86.4 g at 20 per kg.
  assert.ok(html(newCard({ collapsed: [], filament_price: 20 })).includes("≈ €1.73"));
  // Electricity alone needs the plug's power: none on this printer, so no cost.
  assert.ok(!html(newCard({ collapsed: [], energy_price: 0.25 })).includes("≈"));
});

test("the kWh price comes from `energy_price_entity`, its unit read, else from `energy_price` (#54)", () => {
  const price = (state, attributes = {}, config = {}) =>
    pc.energyPrice({ states: { "sensor.price": { state, attributes } } }, { energy_price_entity: "sensor.price", ...config });
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  near(price("0.21", { unit_of_measurement: "€/kWh" }), 0.21);
  near(price("0.21"), 0.21);
  near(price("21", { unit_of_measurement: "ct/kWh" }), 0.21);
  near(price("210", { unit_of_measurement: "EUR/MWh" }), 0.21);
  near(price("1.5", { unit_of_measurement: "CZK/kWh" }), 1.5);
  near(price("-0.02", { unit_of_measurement: "EUR/kWh" }), -0.02);
  // Unavailable, or a running total of money: the fixed price, else none.
  near(price("unavailable", {}, { energy_price: 0.25 }), 0.25);
  assert.equal(price("unavailable"), null);
  assert.equal(price("812.4", { unit_of_measurement: "EUR", device_class: "monetary", state_class: "total" }), null);
  assert.equal(pc.energyPrice({ states: {} }, {}), null);
  // On the card, kept while the entity drops out, and a new price redraws it.
  const h = makeHass({ "sensor.bambu_a1_print_elapsed_time": { state: "30", attributes: { unit_of_measurement: "min" } }, "sensor.price": { state: "100", attributes: { unit_of_measurement: "ct/kWh" } } });
  h.entities = { ...h.entities, "sensor.bambu_a1_print_elapsed_time": { entity_id: "sensor.bambu_a1_print_elapsed_time", device_id: "a1", platform: "bambu_lab", translation_key: "print_elapsed_time" } };
  const card = newCard({ device: "Bambu A1", power_entity: "switch.a1_plug", collapsed: [], energy_price_entity: "sensor.price" }, h);
  const kwh = ((0.5 + pc.hoursOf(h.states["sensor.bambu_a1_remaining_time"])) * 142) / 1000;
  assert.ok(html(card).includes(`≈ €${kwh.toFixed(2)}`));
  const at = (state) => ({ ...h, states: { ...h.states, "sensor.price": { state, attributes: { unit_of_measurement: "ct/kWh" } } } });
  card.hass = at("unavailable");
  assert.ok(html(card).includes(`≈ €${kwh.toFixed(2)}`));
  card.hass = at("200");
  assert.ok(html(card).includes(`≈ €${(2 * kwh).toFixed(2)}`));
  // A new job (its elapsed time gone back) while the entity is down: not the previous job's cost.
  const next = at("unavailable");
  next.states["sensor.bambu_a1_print_elapsed_time"] = { state: "1", attributes: { unit_of_measurement: "min" } };
  card.hass = next;
  assert.ok(!html(card).includes("≈"));
});

test("review fixes: guessed states, inactive ACE, whole-job cost", () => {
  assert.equal(pc.guessPhase("printer_offline"), "offline");
  assert.equal(pc.guessPhase("not_printing"), "idle");
  assert.equal(pc.guessPhase("No job"), "idle");
  // A second ACE whose spools sensor is inactive is not drawn.
  const hass = makeHass();
  hass.entities = { ...hass.entities, "sensor.kobra_3_secondary_ace_spools": { entity_id: "sensor.kobra_3_secondary_ace_spools", device_id: "kobra", platform: "anycubic_cloud", translation_key: "secondary_ace_spools" } };
  hass.states["sensor.kobra_3_secondary_ace_spools"] = { entity_id: "sensor.kobra_3_secondary_ace_spools", state: "inactive", attributes: {} };
  const { dev } = pc.findPrinter(hass, { device: "Kobra 3" });
  assert.equal(dev.ams.length, 1);
  // The A1 prints at 142 W, 30 min done and 41 min left: the whole 71 min at that power.
  const elapsed = { "sensor.bambu_a1_print_elapsed_time": { state: "30", attributes: { unit_of_measurement: "min" } } };
  const h = makeHass(elapsed);
  h.entities = { ...h.entities, "sensor.bambu_a1_print_elapsed_time": { entity_id: "sensor.bambu_a1_print_elapsed_time", device_id: "a1", platform: "bambu_lab", translation_key: "print_elapsed_time" } };
  const card = newCard({ device: "Bambu A1", power_entity: "switch.a1_plug", collapsed: [], energy_price: 1 }, h);
  const left = pc.hoursOf(h.states["sensor.bambu_a1_remaining_time"]);
  const expected = ((0.5 + left) * 142) / 1000;
  assert.ok(html(card).includes(`≈ €${expected.toFixed(2)}`), `${expected.toFixed(2)}`);
});
