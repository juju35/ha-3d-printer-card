// Mock Home Assistant registries and states shaped like the Bambu Lab (an X1 Carbon with its AMS), OctoPrint,
// Moonraker (a Klipper printer), PrusaLink, Creality, Snapmaker, Elegoo, Anycubic and Dremel integrations, used by the tests and to render the screenshots.
// Every time is relative to NOW, the moment the screenshot harness freezes the page clock at, so the captures do not
// change from one run to the next. Names are neutral.
export const NOW = Date.parse("2026-06-12T13:05:00Z");
export const states = {};
export const entities = {};
export const devices = {};

const device = (id, name, model, platform, via = null) =>
  (devices[id] = { id, name, model, identifiers: [[platform, id]], name_by_user: null, via_device_id: via });
const entity = (entity_id, device_id, platform, translation_key, state, attributes = {}) => {
  entities[entity_id] = { entity_id, device_id, platform, translation_key: translation_key || null };
  states[entity_id] = { entity_id, state: String(state), attributes };
};
const at = (minutes) => new Date(NOW + minutes * 60e3).toISOString();
const svg = (body) => `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${body}</svg>`).toString("base64")}`;

// Plate previews of the print files, as the integrations show them.
// Bambu Lab's cover image is the slicer's render of the plate's objects on a transparent background.
const PREVIEW_ORGANIZER = svg(`<path d="M24 52l36-18 36 18v30l-36 18-36-18z" fill="#2e9e5b"/><path d="M24 52l36 18 36-18-36-18z" fill="#4cc27c"/><path d="M60 70v30l36-18V52z" fill="#25834b"/>
  <path d="M38 52l22 11 22-11-22-11z" fill="#1b5e36"/><path d="M47 47l13 6.5 13-6.5" fill="none" stroke="#4cc27c" stroke-width="2"/>`);
const PREVIEW_DUCT = svg(`<rect width="120" height="120" fill="#2c3440"/><ellipse cx="60" cy="94" rx="40" ry="10" fill="#1f252e"/>
  <path d="M30 88V46q0-14 14-14h32q14 0 14 14v42z" fill="#d84a3a"/><path d="M40 88V50q0-8 8-8h24q8 0 8 8v38z" fill="#9e2f24"/><rect x="30" y="84" width="60" height="6" rx="2" fill="#f06a55"/>`);
const PREVIEW_CLIP = svg(`<rect width="120" height="120" fill="#2c3440"/><ellipse cx="60" cy="90" rx="38" ry="10" fill="#1f252e"/>
  <path d="M34 84V54a26 26 0 0 1 52 0v30H74V54a14 14 0 0 0-28 0v30z" fill="#f28b30"/><path d="M34 84h12v4H34zM74 84h12v4H74z" fill="#c86a1c"/>`);
// Camera picture of the build plate, 16:9.
const CAMERA_VIEW = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#1b1f24"/>
  <path d="M0 72h160v18H0z" fill="#2a3038"/><rect x="18" y="68" width="124" height="6" rx="1" fill="#4a525c"/>
  <rect x="66" y="46" width="28" height="22" rx="2" fill="#2e9e5b"/><path d="M66 50h28M66 55h28M66 60h28" stroke="#4cc27c" stroke-width=".8"/>
  <rect x="10" y="14" width="140" height="4" fill="#5d6670"/><rect x="88" y="12" width="14" height="14" rx="2" fill="#8a949f"/><path d="M93 26h4l-2 5z" fill="#cfd4da"/>
  <circle cx="8" cy="8" r="2.4" fill="#e5484d"/></svg>`).toString("base64")}`;

// Bambu Lab X1 Carbon with an AMS (ha-bambulab)
device("x1c", "X1 Carbon", "X1C", "bambu_lab");
const bambu = (id, key, state, attributes) => entity(id, "x1c", "bambu_lab", key, state, attributes);
bambu("sensor.x1_carbon_print_status", "print_status", "running");
bambu("sensor.x1_carbon_current_stage", "stage", "printing");
bambu("sensor.x1_carbon_print_progress", "print_progress", "47", { unit_of_measurement: "%" });
bambu("sensor.x1_carbon_remaining_time", "remaining_time", "83", { unit_of_measurement: "min", device_class: "duration" });
bambu("sensor.x1_carbon_end_time", "end_time", at(83), { device_class: "timestamp" });
bambu("sensor.x1_carbon_start_time", "start_time", at(-74), { device_class: "timestamp" });
bambu("sensor.x1_carbon_current_layer", "current_layer", "112");
bambu("sensor.x1_carbon_total_layer_count", "total_layers", "238");
bambu("sensor.x1_carbon_nozzle_temperature", "nozzle_temp", "220", { unit_of_measurement: "°C" });
bambu("sensor.x1_carbon_nozzle_target_temperature", "target_nozzle_temp", "220", { unit_of_measurement: "°C" });
bambu("sensor.x1_carbon_bed_temperature", "bed_temp", "55", { unit_of_measurement: "°C" });
bambu("sensor.x1_carbon_target_bed_temperature", "target_bed_temp", "55", { unit_of_measurement: "°C" });
bambu("sensor.x1_carbon_chamber_temperature", "chamber_temp", "38", { unit_of_measurement: "°C" });
bambu("sensor.x1_carbon_task_name", "subtask_name", "Desk organizer");
bambu("sensor.x1_carbon_gcode_filename", "gcode_file", "desk_organizer.gcode.3mf");
bambu("sensor.x1_carbon_speed_profile", "speed_profile", "standard");
bambu("select.x1_carbon_printing_speed", "printing_speed", "standard", { options: ["silent", "standard", "sport", "ludicrous"] });
bambu("sensor.x1_carbon_wi_fi_signal", "wifi_signal", "-52", { unit_of_measurement: "dBm", device_class: "signal_strength" });
bambu("binary_sensor.x1_carbon_online", "online", "on", { device_class: "connectivity" });
bambu("binary_sensor.x1_carbon_door", "door_open", "off", { device_class: "door" });
bambu("sensor.x1_carbon_cooling_fan", "cooling_fan_speed", "80", { unit_of_measurement: "%" });
bambu("sensor.x1_carbon_heatbreak_fan", "heatbreak_fan_speed", "100", { unit_of_measurement: "%" });
bambu("number.x1_carbon_nozzle_target", "target_nozzle_temperature", "220", { unit_of_measurement: "°C" });
bambu("number.x1_carbon_bed_target", "target_bed_temperature", "55", { unit_of_measurement: "°C" });
bambu("sensor.x1_carbon_aux_fan", "aux_fan_speed", "40", { unit_of_measurement: "%" });
bambu("sensor.x1_carbon_chamber_fan", "chamber_fan_speed", "0", { unit_of_measurement: "%" });
bambu("fan.x1_carbon_cooling_fan", "cooling_fan", "on", { percentage: 80 });
bambu("sensor.x1_carbon_print_elapsed_time", "print_elapsed_time", "74", { unit_of_measurement: "min", device_class: "duration" });
bambu("sensor.x1_carbon_nozzle_diameter", "nozzle_diameter", "0.4", { unit_of_measurement: "mm" });
bambu("sensor.x1_carbon_nozzle_type", "nozzle_type", "hardened_steel");
bambu("sensor.x1_carbon_print_bed_type", "print_bed_type", "textured_plate");
bambu("sensor.x1_carbon_total_usage", "total_usage_hours", "1284", { unit_of_measurement: "h" });
// The plate's objects (identify id → name) and the ones skipped.
bambu("sensor.x1_carbon_printable_objects", "printable_objects", "4", { objects: { 409: "Organizer tray", 1463: "Pen cup", 1871: "Card holder", 2205: "Phone stand" } });
bambu("sensor.x1_carbon_skipped_objects", "skipped_objects", "1", { objects: [2205] });
bambu("sensor.x1_carbon_print_weight", "print_weight", "86.4", { unit_of_measurement: "g" });
bambu("sensor.x1_carbon_print_length", "print_length", "28.91", { unit_of_measurement: "m" });
bambu("binary_sensor.x1_carbon_print_error", "print_error", "off");
bambu("binary_sensor.x1_carbon_hms_errors", "hms_errors", "off");
bambu("button.x1_carbon_pause_printing", "pause", "unknown");
// Bambu Lab makes a button unavailable when the printer cannot take it: no Resume while running.
bambu("button.x1_carbon_resume_printing", "resume", "unavailable");
bambu("button.x1_carbon_stop_printing", "stop", "unknown");
bambu("light.x1_carbon_chamber_light", "chamber_light", "on");
bambu("image.x1_carbon_cover_image", "cover_image", at(-74), { entity_picture: PREVIEW_ORGANIZER });
bambu("camera.x1_carbon_camera", "camera", "idle", { entity_picture: CAMERA_VIEW });
// The external spool is a device of its own, linked to the printer, like the AMS.
device("x1c_spool", "X1 Carbon External Spool", "External Spool", "bambu_lab", "x1c");
entity("sensor.x1_carbon_external_spool", "x1c_spool", "bambu_lab", "external_spool", "Generic TPU", {
  active: false, color: "#3A3A3AFF", empty: false, remain: -1, type: "TPU", name: "Generic TPU",
});
device("ams1", "AMS 1", "AMS", "bambu_lab", "x1c");
const ams = (id, key, state, attributes) => entity(id, "ams1", "bambu_lab", key, state, attributes);
ams("sensor.x1_carbon_ams_1_humidity_index", "humidity_index", "2");
ams("sensor.x1_carbon_ams_1_humidity", "humidity", "18", { unit_of_measurement: "%" });
ams("sensor.x1_carbon_ams_1_temperature", "ams_temp", "27", { unit_of_measurement: "°C" });
for (const [n, name, type, color, remain, active, empty] of [
  [1, "Bambu PLA Basic", "PLA", "#2E9E5BFF", 64, true, false],
  [2, "Bambu PLA Silk Multi-Color", "PLA", "#F4F1EAFF", 92, false, false],
  [3, "Bambu PETG HF", "PETG", "#F28B30FF", 18, false, false],
  [4, "Empty", "", "#00000000", 0, false, true],
]) {
  // Slot 2: a multi-color filament, its colors listed.
  const cols = n === 2 ? ["#F4F1EAFF", "#5B8DEFFF", "#E25A3CFF"] : [color];
  ams(`sensor.x1_carbon_ams_1_tray_${n}`, "tray", name, {
    slot: n, name, type, color, cols, remain, active, empty, nozzle_temp_min: empty ? 0 : 190, nozzle_temp_max: empty ? 0 : 240, k_value: empty ? 0 : 0.02,
  });
}

// Bambu Lab A1 with an AMS Lite, in cloud mode, powered through a smart plug (Zigbee2MQTT)
const PREVIEW_STAND = svg(`<path d="M32 86l28 14 28-14-28-14z" fill="#e25a3c"/><path d="M32 86v-6l28 14v6z" fill="#b8432a"/><path d="M88 86v-6L60 94v6z" fill="#9c3722"/>
  <path d="M46 78l14-34 14 34-14 7z" fill="#f07250"/><path d="M60 44l14 34-14 7z" fill="#c94a30"/>`);
device("a1", "Bambu A1", "A1", "bambu_lab");
const a1 = (id, key, state, attributes) => entity(id, "a1", "bambu_lab", key, state, attributes);
a1("sensor.bambu_a1_print_status", "print_status", "running");
a1("sensor.bambu_a1_current_stage", "stage", "printing");
a1("sensor.bambu_a1_print_progress", "print_progress", "63", { unit_of_measurement: "%" });
a1("sensor.bambu_a1_remaining_time", "remaining_time", "41", { unit_of_measurement: "min", device_class: "duration" });
a1("sensor.bambu_a1_end_time", "end_time", at(41), { device_class: "timestamp" });
a1("sensor.bambu_a1_start_time", "start_time", at(-70), { device_class: "timestamp" });
a1("sensor.bambu_a1_current_layer", "current_layer", "96");
a1("sensor.bambu_a1_total_layer_count", "total_layers", "152");
a1("sensor.bambu_a1_nozzle_temperature", "nozzle_temp", "220", { unit_of_measurement: "°C" });
a1("sensor.bambu_a1_nozzle_target_temperature", "target_nozzle_temp", "220", { unit_of_measurement: "°C" });
a1("sensor.bambu_a1_bed_temperature", "bed_temp", "59", { unit_of_measurement: "°C" });
a1("sensor.bambu_a1_target_bed_temperature", "target_bed_temp", "60", { unit_of_measurement: "°C" });
a1("sensor.bambu_a1_task_name", "subtask_name", "Phone stand");
a1("sensor.bambu_a1_gcode_filename", "gcode_file", "phone_stand.gcode.3mf");
a1("sensor.bambu_a1_speed_profile", "speed_profile", "standard");
a1("select.bambu_a1_printing_speed", "printing_speed", "standard", { options: ["silent", "standard", "sport", "ludicrous"] });
a1("sensor.bambu_a1_wi_fi_signal", "wifi_signal", "-63", { unit_of_measurement: "dBm", device_class: "signal_strength" });
a1("binary_sensor.bambu_a1_online", "online", "on", { device_class: "connectivity" });
a1("binary_sensor.bambu_a1_hms_errors", "hms_errors", "off");
a1("update.bambu_a1_firmware_update", "firmware_update", "on", { installed_version: "01.04.00.00", latest_version: "01.05.00.00" });
a1("binary_sensor.bambu_a1_hybrid_mode_blocks_control", "hybrid_mode_blocks_control", "off");
a1("button.bambu_a1_pause_printing", "pause", "unknown");
a1("button.bambu_a1_resume_printing", "resume", "unavailable");
a1("button.bambu_a1_stop_printing", "stop", "unknown");
a1("light.bambu_a1_chamber_light", "chamber_light", "on");
a1("image.bambu_a1_cover_image", "cover_image", at(-70), { entity_picture: PREVIEW_STAND });
a1("camera.bambu_a1_camera", "camera", "idle", { entity_picture: CAMERA_VIEW });
device("a1_ams", "AMS Lite", "AMS Lite", "bambu_lab", "a1");
const lite = (id, key, state, attributes) => entity(id, "a1_ams", "bambu_lab", key, state, attributes);
for (const [n, name, type, color, remain, active] of [
  [1, "Bambu PLA Basic", "PLA", "#E25A3CFF", 71, true],
  [2, "Bambu PLA Basic", "PLA", "#1F1F1FFF", 45, false],
  [3, "Bambu PLA Matte", "PLA", "#F4F1EAFF", 88, false],
  [4, "Bambu PETG HF", "PETG", "#3F7FD9FF", 22, false],
]) lite(`sensor.bambu_a1_ams_lite_tray_${n}`, "tray", name, { slot: n, name, type, color, remain, active, empty: false });
device("a1_spool", "Bambu A1 External Spool", "External Spool", "bambu_lab", "a1");
entity("sensor.bambu_a1_external_spool", "a1_spool", "bambu_lab", "external_spool", "Empty", { active: false, color: "#00000000", empty: true, remain: -1, type: "" });
device("plug_a1", "A1 plug", "Smart plug", "mqtt");
entity("switch.a1_plug", "plug_a1", "mqtt", null, "on");
entity("sensor.a1_plug_power", "plug_a1", "mqtt", null, "142", { unit_of_measurement: "W", device_class: "power" });
entity("sensor.a1_plug_current", "plug_a1", "mqtt", null, "0.64", { unit_of_measurement: "A", device_class: "current" });

// 24 h history of the A1 (history/history_during_period, minimal response), relative to NOW: heat-up, a long print, cool-down.
const SERIES = {
  "sensor.a1_plug_power": (h) => (h > 6 && h < 22 ? 120 + 30 * Math.sin(h * 3) : 4),
  "sensor.bambu_a1_nozzle_temperature": (h) => (h > 6 && h < 22 ? 220 : 26),
  "sensor.bambu_a1_bed_temperature": (h) => (h > 6 && h < 22 ? 60 : 24),
};
export const history = Object.fromEntries(
  Object.entries(SERIES).map(([id, f]) => [id, Array.from({ length: 97 }, (_, i) => ({ s: String(Math.round(f(i / 4) * 10) / 10), lu: (NOW - 864e5 + i * 9e5) / 1000 }))]),
);

// Bambu Lab H2D (two nozzles), idle with its door open, its AMS 2 Pro drying and an AMS HT
device("h2d", "Bambu H2D", "H2D", "bambu_lab");
const h2 = (id, key, state, attributes) => entity(id, "h2d", "bambu_lab", key, state, attributes);
h2("sensor.bambu_h2d_print_status", "print_status", "idle");
h2("sensor.bambu_h2d_left_nozzle_temperature", "left_nozzle_temp", "34", { unit_of_measurement: "°C" });
h2("sensor.bambu_h2d_left_target_nozzle_temperature", "left_target_nozzle_temp", "0", { unit_of_measurement: "°C" });
h2("sensor.bambu_h2d_right_nozzle_temperature", "right_nozzle_temp", "31", { unit_of_measurement: "°C" });
h2("sensor.bambu_h2d_right_target_nozzle_temperature", "right_target_nozzle_temp", "0", { unit_of_measurement: "°C" });
h2("sensor.bambu_h2d_active_nozzle", "active_nozzle", "right", { options: ["left", "right"] });
h2("sensor.bambu_h2d_left_nozzle_diameter", "left_nozzle_diameter", "0.4", { unit_of_measurement: "mm" });
h2("sensor.bambu_h2d_right_nozzle_diameter", "right_nozzle_diameter", "0.6", { unit_of_measurement: "mm" });
h2("sensor.bambu_h2d_nozzle_type", "nozzle_type", "hardened_steel");
h2("sensor.bambu_h2d_bed_temperature", "bed_temp", "27", { unit_of_measurement: "°C" });
h2("sensor.bambu_h2d_target_bed_temperature", "target_bed_temp", "0", { unit_of_measurement: "°C" });
h2("sensor.bambu_h2d_chamber_temperature", "chamber_temp", "24", { unit_of_measurement: "°C" });
h2("binary_sensor.bambu_h2d_door", "door_open", "on", { device_class: "door" });
h2("binary_sensor.bambu_h2d_online", "online", "on", { device_class: "connectivity" });
h2("binary_sensor.bambu_h2d_hms_errors", "hms_errors", "off");
h2("sensor.bambu_h2d_wi_fi_signal", "wifi_signal", "-48", { unit_of_measurement: "dBm" });
h2("sensor.bambu_h2d_total_usage", "total_usage_hours", "312", { unit_of_measurement: "h" });
h2("sensor.bambu_h2d_cooling_fan", "cooling_fan_speed", "0", { unit_of_measurement: "%" });
h2("light.bambu_h2d_chamber_light", "chamber_light", "off");
device("h2d_ams", "AMS 2 Pro", "AMS 2 Pro", "bambu_lab", "h2d");
const pro = (id, key, state, attributes) => entity(id, "h2d_ams", "bambu_lab", key, state, attributes);
pro("binary_sensor.bambu_h2d_ams_1_drying", "drying", "on", { device_class: "running" });
pro("sensor.bambu_h2d_ams_1_remaining_drying_time", "remaining_drying_time", "190", { unit_of_measurement: "min", device_class: "duration" });
pro("sensor.bambu_h2d_ams_1_drying_temperature", "drying_temperature", "55", { unit_of_measurement: "°C" });
pro("sensor.bambu_h2d_ams_1_humidity", "humidity", "31", { unit_of_measurement: "%" });
pro("sensor.bambu_h2d_ams_1_temperature", "ams_temp", "52", { unit_of_measurement: "°C" });
for (const [n, name, type, color, remain] of [
  [1, "Bambu PETG HF", "PETG", "#2F6FB5FF", 54],
  [2, "Bambu PLA Basic", "PLA", "#F2C230FF", 81],
  [3, "Bambu PLA Basic", "PLA", "#FFFFFFFF", 33],
  [4, "Bambu ABS", "ABS", "#3A3A3AFF", 67],
]) pro(`sensor.bambu_h2d_ams_1_tray_${n}`, "tray", name, { slot: n, name, type, color, remain, active: false, empty: false });
device("h2d_ht", "AMS HT", "AMS HT", "bambu_lab", "h2d");
entity("sensor.bambu_h2d_ams_ht_tray_1", "h2d_ht", "bambu_lab", "tray", "Bambu PA6-CF", { slot: 1, name: "Bambu PA6-CF", type: "PA6-CF", color: "#2B2B2BFF", remain: 90, active: false, empty: false });

// OctoPrint (core): most entities have no translation key, and are known by their name
device("octo", "Workshop printer", "OctoPrint", "octoprint");
const octo = (id, key, state, attributes = {}) =>
  entity(id, "octo", "octoprint", key, state, { friendly_name: `OctoPrint ${id.split(".")[1].replace(/^octoprint_/, "").replace(/_/g, " ")}`, ...attributes });
octo("sensor.octoprint_current_state", "status", "printing");
octo("sensor.octoprint_job_percentage", null, "72.4", { unit_of_measurement: "%" });
octo("sensor.octoprint_estimated_finish_time", null, at(38), { device_class: "timestamp" });
octo("sensor.octoprint_start_time", null, at(-98), { device_class: "timestamp" });
octo("sensor.octoprint_actual_tool0_temp", null, "212.3", { unit_of_measurement: "°C" });
octo("sensor.octoprint_target_tool0_temp", null, "215", { unit_of_measurement: "°C" });
octo("sensor.octoprint_actual_bed_temp", null, "59.8", { unit_of_measurement: "°C" });
octo("sensor.octoprint_target_bed_temp", null, "60", { unit_of_measurement: "°C" });
octo("sensor.octoprint_current_file", "file_name", "phone_stand.gcode");
octo("button.octoprint_pause_job", null, "unknown");
octo("button.octoprint_resume_job", null, "unknown");
octo("button.octoprint_stop_job", null, "unknown");
octo("binary_sensor.octoprint_printing_error", null, "off");
octo("camera.octoprint_camera", null, "idle", { entity_picture: CAMERA_VIEW });

// Moonraker / Klipper (custom): entity names under the printer's device name
device("voron", "Voron 2.4", "Klipper", "moonraker");
const moon = (suffix, domain, name, state, attributes = {}) =>
  entity(`${domain}.voron_2_4_${suffix}`, "voron", "moonraker", null, state, { friendly_name: `Voron 2.4 ${name}`, ...attributes });
moon("current_print_state", "sensor", "Current Print State", "printing");
moon("printer_state", "sensor", "Printer State", "ready");
moon("progress", "sensor", "Progress", "23", { unit_of_measurement: "%" });
moon("print_time_left", "sensor", "Print Time Left", "2.6", { unit_of_measurement: "h", device_class: "duration" });
moon("print_eta", "sensor", "Print ETA", at(156), { device_class: "timestamp" });
moon("current_layer", "sensor", "Current Layer", "41");
moon("total_layer", "sensor", "Total Layer", "180");
moon("extruder_temperature", "sensor", "Extruder Temperature", "245.1", { unit_of_measurement: "°C" });
moon("extruder_target", "number", "Extruder Target", "245", { unit_of_measurement: "°C" });
moon("bed_temperature", "sensor", "Bed Temperature", "99.6", { unit_of_measurement: "°C" });
moon("bed_target", "number", "Bed Target", "100", { unit_of_measurement: "°C" });
moon("chamber_temperature", "sensor", "Chamber Temperature", "47.2", { unit_of_measurement: "°C" });
moon("filename", "sensor", "Filename", "fan_duct_v3.gcode");
moon("filament_used", "sensor", "Filament Used", "4.21", { unit_of_measurement: "m" });
moon("print_speed", "sensor", "Print Speed", "150", { unit_of_measurement: "mm/s" });
moon("print_duration", "sensor", "Print Duration", "52", { unit_of_measurement: "min", device_class: "duration" });
moon("fan_speed", "sensor", "Fan Speed", "60", { unit_of_measurement: "%" });
moon("fan_speed_2", "number", "Fan Speed", "60", { unit_of_measurement: "%" });
moon("hotend_fan_speed", "sensor", "Hotend Fan Speed", "100", { unit_of_measurement: "%" });
moon("pause_print", "button", "Pause Print", "unknown");
moon("resume_print", "button", "Resume Print", "unknown");
moon("cancel_print", "button", "Cancel Print", "unknown");
moon("caselight", "light", "Caselight", "off");
moon("thumbnail", "camera", "Thumbnail", "idle", { entity_picture: PREVIEW_DUCT });

// PrusaLink (core)
device("mk4", "Prusa MK4", "MK4", "prusalink");
const prusa = (id, key, state, attributes) => entity(id, "mk4", "prusalink", key, state, attributes);
prusa("sensor.prusa_mk4", "printer_state", "paused");
prusa("sensor.prusa_mk4_progress", "progress", "61", { unit_of_measurement: "%" });
prusa("sensor.prusa_mk4_print_start", "print_start", at(-64), { device_class: "timestamp" });
prusa("sensor.prusa_mk4_print_finish", "print_finish", at(52), { device_class: "timestamp" });
prusa("sensor.prusa_mk4_nozzle_temperature", "nozzle_temperature", "215", { unit_of_measurement: "°C" });
prusa("sensor.prusa_mk4_nozzle_target_temperature", "nozzle_target_temperature", "215", { unit_of_measurement: "°C" });
prusa("sensor.prusa_mk4_heatbed_temperature", "heatbed_temperature", "60", { unit_of_measurement: "°C" });
prusa("sensor.prusa_mk4_heatbed_target_temperature", "heatbed_target_temperature", "60", { unit_of_measurement: "°C" });
prusa("sensor.prusa_mk4_filename", "filename", "cable_clip.bgcode");
prusa("sensor.prusa_mk4_material", "material", "PETG");
prusa("sensor.prusa_mk4_print_speed", "print_speed", "100", { unit_of_measurement: "%" });
prusa("sensor.prusa_mk4_print_flow", "print_flow", "95", { unit_of_measurement: "%" });
prusa("sensor.prusa_mk4_print_fan", "fan_print", "0", { unit_of_measurement: "rpm" });
prusa("sensor.prusa_mk4_hotend_fan", "fan_hotend", "5200", { unit_of_measurement: "rpm" });
prusa("button.prusa_mk4_pause_job", "pause_job", "unavailable");
prusa("button.prusa_mk4_resume_job", "resume_job", "unknown");
prusa("button.prusa_mk4_cancel_job", "cancel_job", "unknown");
prusa("button.prusa_mk4_continue_job", "continue_job", "unavailable");
prusa("camera.prusa_mk4_preview", "job_preview", "idle", { entity_picture: PREVIEW_CLIP });

// Creality (custom, ha_creality_ws): a K2 Plus with one CFS box (each slot: filament, color and percent sensors).
device("k2", "K2 Plus", "K2 Plus", "ha_creality_ws");
const crea = (id, key, state, attributes = {}) => entity(id, "k2", "ha_creality_ws", key, state, attributes);
crea("sensor.k2_plus_print_status", "print_status", "printing", { file: "/mnt/UDISK/printer_data/gcodes/cable_clip.gcode", paused_flag: false });
crea("sensor.k2_plus_print_progress", "print_progress", "34", { unit_of_measurement: "%" });
crea("sensor.k2_plus_print_time_left", "print_left_time", "4980", { unit_of_measurement: "s", device_class: "duration" });
crea("sensor.k2_plus_print_job_time", "print_job_time", "2580", { unit_of_measurement: "s", device_class: "duration" });
crea("sensor.k2_plus_working_layer", "current_layer", "57");
crea("sensor.k2_plus_total_layers", "total_layers", "168");
crea("sensor.k2_plus_nozzle_temperature", "nozzle_temperature", "219.6", { unit_of_measurement: "°C" });
crea("number.k2_plus_nozzle_target", "nozzle_target", "220", { unit_of_measurement: "°C" });
crea("sensor.k2_plus_bed_temperature", "bed_temperature", "60.1", { unit_of_measurement: "°C" });
crea("number.k2_plus_bed_target", "bed_target", "60", { unit_of_measurement: "°C" });
crea("sensor.k2_plus_chamber_temperature", "chamber_temperature", "38.4", { unit_of_measurement: "°C" });
crea("number.k2_plus_chamber_target", "chamber_target", "0", { unit_of_measurement: "°C" });
crea("sensor.k2_plus_used_material_length", "used_material_length", "3.84", { unit_of_measurement: "m" });
crea("sensor.k2_plus_print_speed", "real_time_speed", "214", { unit_of_measurement: "mm/s" });
crea("sensor.k2_plus_feedrate", "feedrate_pct", "100", { unit_of_measurement: "%" });
crea("number.k2_plus_print_tuning", "print_tuning_pct", "130", { unit_of_measurement: "%" });
crea("sensor.k2_plus_flowrate", "flowrate_pct", "100", { unit_of_measurement: "%" });
crea("number.k2_plus_flow_rate", "flow_rate_pct", "100", { unit_of_measurement: "%" });
crea("sensor.k2_plus_expected_material_weight", "expected_material_weight", "18.6", { unit_of_measurement: "g" });
crea("sensor.k2_plus_filament_status", "filament_status", "normal");
crea("sensor.k2_plus_current_object", "current_object", "clip_2.stl");
crea("camera.k2_plus_printer_camera", "printer_camera", "idle", { entity_picture: CAMERA_VIEW });
crea("image.k2_plus_current_print_preview", "current_print_preview", at(-43), { entity_picture: PREVIEW_CLIP });
crea("light.k2_plus_light", "light", "on");
crea("button.k2_plus_pause_print", "pause_print", "unknown");
crea("button.k2_plus_resume_print", "resume_print", "unavailable");
crea("button.k2_plus_stop_print", "stop_print", "unknown");
crea("fan.k2_plus_model_fan", "model_fan", "on", { percentage: 80 });
crea("fan.k2_plus_side_fan", "side_fan", "off", { percentage: 0 });
crea("fan.k2_plus_case_fan", "case_fan", "on", { percentage: 40 });
crea("sensor.k2_plus_cfs_box_1_temp", "cfs_box_temp", "26.3", { unit_of_measurement: "°C", box_id: 1 });
crea("sensor.k2_plus_cfs_box_1_humidity", "cfs_box_humidity", "31", { unit_of_measurement: "%", box_id: 1 });
const CFS = [
  ["Hyper PLA", "PLA", "#1e1e1e", 72, 1],
  ["Hyper PLA", "PLA", "#f2f2f2", 45, 0],
  ["CR-PETG", "PETG", "#2a7bd4", 88, 0],
  null,
];
CFS.forEach((f, i) => {
  const attrs = f ? { vendor: "Creality", type: f[1], name: f[0], color_hex: f[2], selected: f[4], box_id: 1, slot_id: i } : {};
  const slot = `sensor.k2_plus_cfs_box_1_slot_${i + 1}`;
  crea(`${slot}_filament`, "cfs_slot_filament", f ? f[0] : "-", attrs);
  crea(`${slot}_color`, "cfs_slot_color", f ? f[2] : "unknown", attrs);
  crea(`${slot}_percent`, "cfs_slot_percent", f ? f[3] : "0", { unit_of_measurement: "%", ...attrs });
});
crea("sensor.k2_plus_cfs_external_filament", "cfs_ext_filament", "-");
crea("sensor.k2_plus_cfs_external_color", "cfs_ext_color", "unknown");
crea("sensor.k2_plus_cfs_external_percent", "cfs_ext_percent", "0", { unit_of_measurement: "%" });

// Snapmaker U1 (custom, snapmaker_u1): a four-tool changer, each tool with its nozzle and its loaded filament; T1 in use.
device("u1", "Snapmaker U1", "U1", "snapmaker_u1");
const u1 = (id, key, state, attributes = {}) => entity(id, "u1", "snapmaker_u1", key, state, attributes);
u1("sensor.snapmaker_u1_print_state", "print_state", "printing");
u1("sensor.snapmaker_u1_klipper_state", "klipper_state", "ready");
u1("sensor.snapmaker_u1_print_progress", "print_progress", "62", { unit_of_measurement: "%" });
u1("sensor.snapmaker_u1_time_remaining", "time_remaining", "2460", { unit_of_measurement: "s", device_class: "duration" });
u1("sensor.snapmaker_u1_print_eta", "print_eta", at(41), { device_class: "timestamp" });
u1("sensor.snapmaker_u1_print_duration", "print_duration", "4020", { unit_of_measurement: "s", device_class: "duration" });
u1("sensor.snapmaker_u1_current_layer", "current_layer", "131");
u1("sensor.snapmaker_u1_total_layers", "total_layers", "212");
u1("sensor.snapmaker_u1_bed_temperature", "bed_temperature", "60.2", { unit_of_measurement: "°C" });
u1("sensor.snapmaker_u1_bed_target", "bed_target", "60", { unit_of_measurement: "°C" });
u1("sensor.snapmaker_u1_filename", "filename", "desk_organizer_4color.gcode");
u1("sensor.snapmaker_u1_speed_factor", "speed_factor", "100", { unit_of_measurement: "%" });
u1("sensor.snapmaker_u1_fan_speed", "fan_speed", "70", { unit_of_measurement: "%" });
u1("select.snapmaker_u1_active_tool", "active_tool", "T1", { options: ["T0", "T1", "T2", "T3"] });
u1("switch.snapmaker_u1_work_light", "work_light", "on");
u1("image.snapmaker_u1_print_preview", "print_preview", at(-67), { entity_picture: PREVIEW_ORGANIZER });
u1("button.snapmaker_u1_pause_print", "pause_print", "unknown");
u1("button.snapmaker_u1_resume_print", "resume_print", "unknown");
u1("button.snapmaker_u1_cancel_print", "cancel_print", "unknown");
const U1_TOOLS = [
  ["PLA Basic", "PLA", "#1E1E1E", 210],
  ["PLA Basic", "PLA", "#F2C230", 221],
  ["PETG", "PETG", "#F2F2F2", 0],
  ["PLA Matte", "PLA", "#D8352A", 0],
];
U1_TOOLS.forEach(([name, material, color, temp], i) => {
  u1(`sensor.snapmaker_u1_t${i}_nozzle_temperature`, "nozzle_temperature", String(temp || 32), { unit_of_measurement: "°C" });
  u1(`sensor.snapmaker_u1_t${i}_nozzle_target`, "nozzle_target", String(temp ? 220 : 0), { unit_of_measurement: "°C" });
  u1(`number.snapmaker_u1_t${i}_target_temperature`, "nozzle_target_setpoint", String(temp ? 220 : 0), { unit_of_measurement: "°C" });
  u1(`sensor.snapmaker_u1_t${i}_filament`, null, name, { color, material, loaded: true, vendor: "Snapmaker" });
});

// Snapmaker 2.0 A350 under its enclosure (custom, snapmaker): its entities named in English, durations as clocks.
device("a350", "Snapmaker A350", "Snapmaker 2.0 A350T", "snapmaker");
const sm2 = (id, state, attributes = {}) => entity(id, "a350", "snapmaker", null, state, attributes);
sm2("sensor.snapmaker_a350_status", "RUNNING");
sm2("sensor.snapmaker_a350_progress", "38.5", { unit_of_measurement: "%" });
sm2("sensor.snapmaker_a350_elapsed_time", "0:52:10");
sm2("sensor.snapmaker_a350_remaining_time", "1:24:30");
sm2("sensor.snapmaker_a350_file_name", "cable_clip.gcode");
sm2("sensor.snapmaker_a350_nozzle_temperature", "205", { unit_of_measurement: "°C" });
sm2("sensor.snapmaker_a350_nozzle_target_temperature", "205", { unit_of_measurement: "°C" });
sm2("sensor.snapmaker_a350_bed_temperature", "60", { unit_of_measurement: "°C" });
sm2("sensor.snapmaker_a350_bed_target_temperature", "60", { unit_of_measurement: "°C" });
sm2("sensor.snapmaker_a350_tool_head", "Extruder");
sm2("binary_sensor.snapmaker_a350_filament_runout", "off");
sm2("binary_sensor.snapmaker_a350_door", "off");
sm2("binary_sensor.snapmaker_a350_enclosure", "on");

// State overrides for the animated states of the X1 Carbon (one GIF each).
// Elegoo Centauri Carbon 2 (custom, elegoo_printer): its entities named in English (no translation key but the print
// status), times in milliseconds, its Canvas with four slots (A2 in use, tray 1 from 0).
device("cc", "Centauri Carbon", "Centauri Carbon 2", "elegoo_printer");
const el = (domain, suffix, name, state, attributes = {}, key = null) =>
  entity(`${domain}.centauri_carbon_${suffix}`, "cc", "elegoo_printer", key, state, { friendly_name: `Centauri Carbon ${name}`, ...attributes });
el("sensor", "print_status", "Print Status", "printing", {}, "print_status");
el("sensor", "percent_complete", "Percent Complete", "58", { unit_of_measurement: "%" });
el("sensor", "remaining_print_time", "Remaining Print Time", "3120000", { unit_of_measurement: "ms", device_class: "duration" });
el("sensor", "current_print_time", "Current Print Time", "4300000", { unit_of_measurement: "ms", device_class: "duration" });
el("sensor", "end_time", "End Time", at(52), { device_class: "timestamp" }, "end_time");
el("sensor", "current_layer", "Current Layer", "112");
el("sensor", "total_layers", "Total Layers", "190");
el("sensor", "nozzle_temperature", "Nozzle Temperature", "219.8", { unit_of_measurement: "°C" });
el("sensor", "target_nozzle_temp", "Target Nozzle Temp", "220", { unit_of_measurement: "°C" });
el("sensor", "bed_temperature", "Bed Temperature", "60.2", { unit_of_measurement: "°C" });
el("sensor", "target_bed_temp", "Target Bed Temp", "60", { unit_of_measurement: "°C" });
el("sensor", "box_temp", "Box Temp", "34.1", { unit_of_measurement: "°C" });
el("sensor", "file_name", "File Name", "headphone_stand.gcode");
el("sensor", "print_speed", "Print Speed", "100", { unit_of_measurement: "%" });
el("sensor", "model_fan_speed", "Model Fan Speed", "80", { unit_of_measurement: "%" });
el("sensor", "active_tray_id", "Active Tray ID", "1");
el("image", "cover_image", "Cover Image", at(-71), { entity_picture: PREVIEW_STAND });
el("camera", "chamber_camera", "Chamber Camera", "idle", { entity_picture: CAMERA_VIEW });
el("light", "chamber_light", "Chamber Light", "on");
el("button", "pause_print", "Pause Print", "unknown");
el("button", "resume_print", "Resume Print", "unavailable");
el("button", "stop_print", "Stop Print", "unknown");
[["PLA", "#e5484d", "ELEGOO PLA"], ["PLA", "#f2f2f2", "ELEGOO PLA"], ["PETG", "#2a7bd4", "Rapid PETG"], null].forEach((f, i) => {
  el("sensor", `a${i + 1}_attributes`, `A${i + 1} Attributes`, f ? f[0] : "unknown");
  el("sensor", `a${i + 1}_color`, `A${i + 1} Color`, f ? f[1] : "unknown");
  el("sensor", `a${i + 1}_name`, `A${i + 1} Name`, f ? f[2] : "unknown");
});

// Anycubic Kobra 3 with an ACE Pro (custom, anycubic_cloud): the ACE's four slots in the spool_info attribute of
// one sensor (colors as [r, g, b]).
device("kobra", "Kobra 3", "Anycubic Kobra 3", "anycubic_cloud");
const ac = (id, key, state, attributes = {}) => entity(id, "kobra", "anycubic_cloud", key, state, attributes);
ac("sensor.kobra_3_job_state", "job_state", "printing");
ac("sensor.kobra_3_job_progress", "job_progress", "36", { unit_of_measurement: "%" });
ac("sensor.kobra_3_job_time_remaining", "job_time_remaining", "96", { unit_of_measurement: "min", device_class: "duration" });
ac("sensor.kobra_3_job_time_elapsed", "job_time_elapsed", "54", { unit_of_measurement: "min", device_class: "duration" });
ac("sensor.kobra_3_job_current_layer", "job_current_layer", "64");
ac("sensor.kobra_3_job_total_layers", "job_total_layers", "176");
ac("sensor.kobra_3_curr_nozzle_temp", "curr_nozzle_temp", "210", { unit_of_measurement: "°C" });
ac("sensor.kobra_3_target_nozzle_temp", "target_nozzle_temp", "210", { unit_of_measurement: "°C" });
ac("sensor.kobra_3_curr_hotbed_temp", "curr_hotbed_temp", "60", { unit_of_measurement: "°C" });
ac("sensor.kobra_3_target_hotbed_temp", "target_hotbed_temp", "60", { unit_of_measurement: "°C" });
ac("sensor.kobra_3_job_name", "job_name", "cable_organizer");
ac("sensor.kobra_3_print_speed_pct", "print_speed_pct", "100", { unit_of_measurement: "%" });
ac("button.kobra_3_pause_print", "pause_print", "unknown");
ac("button.kobra_3_resume_print", "resume_print", "unavailable");
ac("button.kobra_3_cancel_print", "cancel_print", "unknown");
ac("sensor.kobra_3_ace_current_temperature", "ace_current_temperature", "31", { unit_of_measurement: "°C" });
ac("sensor.kobra_3_ace_spools", "ace_spools", "active", {
  spool_info: [
    { material_type: "PLA", color: [255, 196, 0], status: 5, spool_loaded: true },
    { material_type: "PLA", color: [30, 30, 30], status: 5, spool_loaded: true },
    { material_type: "PETG", color: [46, 158, 91], status: 5, spool_loaded: true },
    { material_type: "", color: [0, 0, 0], status: 0, spool_loaded: false },
  ],
});

// Dremel 3D45 (core, dremel_3d_printer): its camera and door named in English.
device("d45", "Dremel 3D45", "3D45", "dremel_3d_printer");
const dr = (id, key, state, attributes = {}) => entity(id, "d45", "dremel_3d_printer", key, state, attributes);
dr("sensor.dremel_3d45_job_phase", "job_phase", "building");
dr("sensor.dremel_3d45_progress", "progress", "71", { unit_of_measurement: "%" });
dr("sensor.dremel_3d45_completion_time", "completion_time", at(38), { device_class: "timestamp" });
dr("sensor.dremel_3d45_elapsed_time", "elapsed_time", "5520", { unit_of_measurement: "s", device_class: "duration" });
dr("sensor.dremel_3d45_extruder", "extruder", "229", { unit_of_measurement: "°C" });
dr("sensor.dremel_3d45_target_extruder_temperature", "target_extruder_temperature", "230", { unit_of_measurement: "°C" });
dr("sensor.dremel_3d45_platform_temperature", "platform_temperature", "60", { unit_of_measurement: "°C" });
dr("sensor.dremel_3d45_target_platform_temperature", "target_platform_temperature", "60", { unit_of_measurement: "°C" });
dr("sensor.dremel_3d45_job_name", "job_name", "pencil_cup");
dr("sensor.dremel_3d45_filament", "filament", "PLA");
dr("button.dremel_3d45_pause_job", "pause_job", "unknown");
dr("button.dremel_3d45_resume_job", "resume_job", "unknown");
dr("button.dremel_3d45_cancel_job", "cancel_job", "unknown");
entities["camera.dremel_3d45_camera"] = { entity_id: "camera.dremel_3d45_camera", device_id: "d45", platform: "dremel_3d_printer", translation_key: null };
states["camera.dremel_3d45_camera"] = { entity_id: "camera.dremel_3d45_camera", state: "idle", attributes: { friendly_name: "Dremel 3D45 Camera", entity_picture: CAMERA_VIEW } };

const s = (id, state, attributes) => ({ [id]: { ...states[id], state: String(state), ...(attributes ? { attributes: { ...states[id].attributes, ...attributes } } : {}) } });
export const printing = {};
export const preparing = {
  ...s("sensor.x1_carbon_print_status", "prepare"),
  ...s("sensor.x1_carbon_current_stage", "heatbed_preheating"),
  ...s("sensor.x1_carbon_print_progress", "0"),
  ...s("sensor.x1_carbon_current_layer", "0"),
  ...s("sensor.x1_carbon_remaining_time", "157"),
  ...s("sensor.x1_carbon_end_time", at(157)),
  ...s("sensor.x1_carbon_nozzle_temperature", "142"),
  ...s("sensor.x1_carbon_bed_temperature", "41"),
  ...s("sensor.x1_carbon_chamber_temperature", "29"),
  // Neither Pause nor Stop while heating and levelling.
  ...s("button.x1_carbon_pause_printing", "unavailable"),
  ...s("button.x1_carbon_stop_printing", "unavailable"),
};
export const paused = {
  ...s("sensor.x1_carbon_print_status", "pause"),
  ...s("sensor.x1_carbon_current_stage", "paused_user"),
  ...s("button.x1_carbon_pause_printing", "unavailable"),
  ...s("button.x1_carbon_resume_printing", "unknown"),
};
export const finished = {
  ...s("sensor.x1_carbon_print_status", "finish"),
  ...s("sensor.x1_carbon_current_stage", "idle"),
  ...s("sensor.x1_carbon_print_progress", "100"),
  ...s("sensor.x1_carbon_current_layer", "238"),
  ...s("sensor.x1_carbon_remaining_time", "0"),
  ...s("sensor.x1_carbon_end_time", at(-25)),
  ...s("sensor.x1_carbon_nozzle_target_temperature", "0"),
  ...s("sensor.x1_carbon_target_bed_temperature", "0"),
  ...s("sensor.x1_carbon_nozzle_temperature", "64"),
  ...s("sensor.x1_carbon_bed_temperature", "41"),
};
// The A1 while its hybrid / developer mode blocks the controls: no speed change, a notice instead of the buttons.
export const hybrid = {
  ...s("binary_sensor.bambu_a1_hybrid_mode_blocks_control", "on"),
  ...s("select.bambu_a1_printing_speed", "unavailable"),
  ...s("button.bambu_a1_pause_printing", "unavailable"),
  ...s("button.bambu_a1_stop_printing", "unavailable"),
};
export const failed = {
  ...s("sensor.x1_carbon_print_status", "failed"),
  ...s("binary_sensor.x1_carbon_hms_errors", "on", { "1-Error": "AMS slot 3 ran out of filament", "1-Severity": "serious" }),
  ...s("binary_sensor.x1_carbon_print_error", "on"),
};
