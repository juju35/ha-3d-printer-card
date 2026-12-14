// ---------------------------------------------------------------------------
// Integrations
// ---------------------------------------------------------------------------
import { IMG_LOGO_BAMBU, IMG_LOGO_CREALITY, IMG_LOGO_MOONRAKER, IMG_LOGO_OCTOPRINT, IMG_LOGO_PRUSALINK, IMG_LOGO_SNAPMAKER } from "./core.js";

// Brand of each supported integration (platform): name, site, logo and accent color of the buttons.
export const BRANDS = {
  bambu_lab: { name: "Bambu Lab", site: "https://bambulab.com", logo: IMG_LOGO_BAMBU, accent: "#00ae42" },
  octoprint: { name: "OctoPrint", site: "https://octoprint.org", logo: IMG_LOGO_OCTOPRINT, accent: "#13a538" },
  moonraker: { name: "Moonraker", site: "https://moonraker.readthedocs.io", logo: IMG_LOGO_MOONRAKER, accent: "#d32f2f" },
  prusalink: { name: "PrusaLink", site: "https://www.prusa3d.com", logo: IMG_LOGO_PRUSALINK, accent: "#fa6831" },
  ha_creality_ws: { name: "Creality", site: "https://www.creality.com", logo: IMG_LOGO_CREALITY, accent: "#5c9a24" },
  // Snapmaker: the U1 (snapmaker_u1, over Moonraker) and the Snapmaker 2.0 A150 / A250 / A350, J1 and Artisan (snapmaker).
  snapmaker_u1: { name: "Snapmaker", site: "https://www.snapmaker.com", logo: IMG_LOGO_SNAPMAKER, accent: "#2f80ed" },
  snapmaker: { name: "Snapmaker", site: "https://www.snapmaker.com", logo: IMG_LOGO_SNAPMAKER, accent: "#2f80ed" },
};
// A printer built from the entities of the card's config alone (`entities`), whatever its integration: no logo.
export const GENERIC_BRAND = { name: "3D printer", site: "", logo: "", accent: "var(--primary-color, #03a9f4)" };
export const brandOf = (platform) => BRANDS[platform] || GENERIC_BRAND;

// translation_key of an entity → what the card calls it. Bambu Lab trays and external spools share one
// translation key per kind: they are collected in lists (see resolve).
export const KEYS = {
  bambu_lab: {
    print_status: "status",
    stage: "stage",
    print_progress: "progress",
    remaining_time: "remaining",
    end_time: "end_time",
    start_time: "start_time",
    current_layer: "layer",
    total_layers: "total_layers",
    nozzle_temp: "nozzle",
    target_nozzle_temp: "nozzle_target",
    left_nozzle_temp: "nozzle_left",
    left_target_nozzle_temp: "nozzle_left_target",
    right_nozzle_temp: "nozzle_right",
    right_target_nozzle_temp: "nozzle_right_target",
    bed_temp: "bed",
    target_bed_temp: "bed_target",
    chamber_temp: "chamber",
    target_chamber_temp: "chamber_target",
    subtask_name: "task",
    gcode_file: "file",
    cover_image: "cover",
    camera: "camera",
    p1p_camera: "camera",
    pause: "pause",
    resume: "resume",
    stop: "stop",
    chamber_light: "light",
    camera_light: "light",
    print_error: "error",
    hms_errors: "hms",
    print_weight: "weight",
    print_length: "length",
    speed_profile: "speed",
    humidity_index: "humidity_index",
    humidity: "humidity",
    ams_temp: "ams_temp",
    wifi_signal: "wifi",
    online: "online",
    firmware_update: "firmware",
    hybrid_mode_blocks_control: "hybrid",
    printing_speed: "speed_select",
    door_open: "door",
    top_cover_open: "top_cover",
    cooling_fan_speed: "fan_cooling",
    aux_fan_speed: "fan_aux",
    chamber_fan_speed: "fan_chamber",
    exhaust_fan_speed: "fan_exhaust",
    cooling_fan: "fanctl_cooling",
    aux_fan: "fanctl_aux",
    chamber_fan: "fanctl_chamber",
    exhaust_fan: "fanctl_exhaust",
    printable_objects: "objects",
    skipped_objects: "skipped",
    print_elapsed_time: "elapsed",
    nozzle_type: "nozzle_type",
    nozzle_diameter: "nozzle_diameter",
    left_nozzle_diameter: "nozzle_diameter_left",
    right_nozzle_diameter: "nozzle_diameter_right",
    print_bed_type: "bed_type",
    active_nozzle: "active_nozzle",
    total_usage_hours: "usage_hours",
    drying: "drying",
    remaining_drying_time: "drying_left",
    drying_temperature: "drying_temp",
    heatbreak_fan_speed: "fan_heatbreak",
    // The targets that can be set (number entities): a press on the temperature opens them.
    target_nozzle_temperature: "nozzle_set",
    target_bed_temperature: "bed_set",
    target_chamber_temperature: "chamber_set",
  },
  octoprint: { status: "status", file_name: "file" },
  moonraker: {},
  prusalink: {
    printer_state: "status",
    progress: "progress",
    print_start: "start_time",
    print_finish: "end_time",
    nozzle_temperature: "nozzle",
    nozzle_target_temperature: "nozzle_target",
    heatbed_temperature: "bed",
    heatbed_target_temperature: "bed_target",
    filename: "file",
    job_preview: "cover",
    pause_job: "pause",
    resume_job: "resume",
    cancel_job: "stop",
    continue_job: "continue",
    print_speed: "speed",
    material: "material",
    print_flow: "flow",
    fan_print: "fan_cooling",
    fan_hotend: "fan_heatbreak",
  },
  // Creality K1 / K2 / Hi / 3V3 over their local WebSocket. The CFS slots (three sensors each: filament, color,
  // percent) are collected per box in resolve.
  ha_creality_ws: {
    print_status: "status",
    print_progress: "progress",
    print_left_time: "remaining",
    print_job_time: "elapsed",
    current_layer: "layer",
    total_layers: "total_layers",
    nozzle_temperature: "nozzle",
    nozzle_target: "nozzle_target",
    bed_temperature: "bed",
    bed_target: "bed_target",
    chamber_temperature: "chamber",
    chamber_target: "chamber_target",
    used_material_length: "length",
    expected_material_weight: "weight",
    real_time_speed: "speed",
    // The speed as a percentage, used when the speed in mm/s (disabled by default) is not there (see resolve).
    feedrate_pct: "speed_pct",
    // The speed mode (silent / standard / sport / ludicrous, as a percentage) and the flow, both set from the card.
    print_tuning_pct: "speed_set",
    flowrate_pct: "flow",
    flow_rate_pct: "flow_set",
    filament_status: "runout",
    current_object: "object",
    printer_camera: "camera",
    current_print_preview: "cover",
    light: "light",
    pause_print: "pause",
    resume_print: "resume",
    stop_print: "stop",
    model_fan: "fanctl_cooling",
    side_fan: "fanctl_aux",
    case_fan: "fanctl_chamber",
  },
  // Snapmaker U1: its four toolheads (T0…T3) share one translation key per sensor, told apart by their name (see
  // SNAPMAKER_TOOLS); the nozzle shown is the one of the tool in use. Its speed factor (a number) is not mapped to
  // speed_set, which stands for Creality's speed modes.
  snapmaker_u1: {
    print_state: "status",
    klipper_state: "printer_state",
    print_progress: "progress",
    time_remaining: "remaining",
    print_eta: "end_time",
    print_start_time: "start_time",
    print_duration: "elapsed",
    current_layer: "layer",
    total_layers: "total_layers",
    bed_temperature: "bed",
    bed_target: "bed_target",
    chamber_temperature: "chamber",
    filename: "file",
    filament_used: "length",
    filament_weight: "weight",
    speed_factor: "speed",
    flow_rate: "flow",
    flow_rate_setpoint: "flow_set",
    fan_speed: "fan_cooling",
    fan_speed_setpoint: "fanctl_cooling",
    current_object: "object",
    print_preview: "cover",
    work_light: "light",
    pause_print: "pause",
    resume_print: "resume",
    cancel_print: "stop",
    active_tool: "active_tool",
    has_error: "error",
    online: "online",
    firmware: "firmware",
  },
  snapmaker: {},
};

// Snapmaker U1 toolheads: [domain, name pattern, part]; the tool's number is the pattern's first group.
export const SNAPMAKER_TOOLS = [
  ["sensor", /(^| )t(\d) nozzle temperature$/, "nozzle"],
  ["sensor", /(^| )t(\d) nozzle target( temperature)?$/, "nozzle_target"],
  ["number", /(^| )t(\d) (nozzle )?target( temperature| setpoint)?$/, "nozzle_set"],
  ["sensor", /(^| )t(\d) filament$/, "filament"],
];

// Creality CFS: translation key → [where, part] (box slot or external spool; filament, color or percent sensor).
export const CREALITY_CFS = {
  cfs_slot_filament: ["slot", "filament"],
  cfs_slot_color: ["slot", "color"],
  cfs_slot_percent: ["slot", "percent"],
  cfs_ext_filament: ["ext", "filament"],
  cfs_ext_color: ["ext", "color"],
  cfs_ext_percent: ["ext", "percent"],
  cfs_box_temp: ["box", "ams_temp"],
  cfs_box_humidity: ["box", "humidity"],
};

// OctoPrint and Moonraker give most of their entities no translation key: they are told apart by their name (the
// end of the friendly name, or of the entity id), which these integrations write in English.
// [domain, pattern, key]
export const NAMES = {
  octoprint: [
    ["sensor", /current state$/, "status"],
    ["sensor", /job percentage$/, "progress"],
    ["sensor", /estimated finish time$/, "end_time"],
    ["sensor", /start time$/, "start_time"],
    ["sensor", /file name$/, "file"],
    ["sensor", /actual tool0 temp$/, "nozzle"],
    ["sensor", /target tool0 temp$/, "nozzle_target"],
    ["sensor", /actual bed temp$/, "bed"],
    ["sensor", /target bed temp$/, "bed_target"],
    ["sensor", /actual chamber temp$/, "chamber"],
    ["sensor", /target chamber temp$/, "chamber_target"],
    ["button", /pause job$/, "pause"],
    ["button", /resume job$/, "resume"],
    ["button", /stop job$/, "stop"],
    ["binary_sensor", /printing error$/, "error"],
    ["camera", /./, "camera"],
  ],
  moonraker: [
    ["sensor", /current print state$/, "status"],
    ["sensor", /printer state$/, "printer_state"],
    ["sensor", /(^| )progress$/, "progress"],
    ["sensor", /(^| )print time left$/, "remaining"],
    ["sensor", /print eta$/, "end_time"],
    ["sensor", /current layer$/, "layer"],
    ["sensor", /total layer$/, "total_layers"],
    ["sensor", /extruder temperature$/, "nozzle"],
    ["number", /extruder target$/, "nozzle_target"],
    ["sensor", /bed temperature$/, "bed"],
    ["number", /bed target$/, "bed_target"],
    ["sensor", /chamber temp(erature)?$/, "chamber"],
    ["number", /chamber target$/, "chamber_target"],
    ["sensor", /(^| )filename$/, "file"],
    ["sensor", /filament used$/, "length"],
    ["sensor", /print speed$/, "speed"],
    ["sensor", /print duration$/, "elapsed"],
    // Klipper's part cooling fan ([fan]): named "Fan Speed" after the device's name only (other fans carry their own name).
    ["sensor", /^fan speed$/, "fan_cooling"],
    ["number", /^fan speed$/, "fanctl_cooling"],
    ["button", /pause print$/, "pause"],
    ["button", /resume print$/, "resume"],
    ["button", /cancel print$/, "stop"],
    ["camera", /thumbnail$/, "cover"],
    ["camera", /./, "camera"],
  ],
  // Snapmaker 2.0, J1, Artisan: one nozzle, or two (dual extruder: Nozzle 1 and Nozzle 2, the left and the right one).
  snapmaker: [
    ["sensor", /(^| )status$/, "status"],
    ["sensor", /(^| )progress$/, "progress"],
    ["sensor", /(^| )remaining time$/, "remaining"],
    ["sensor", /(^| )elapsed time$/, "elapsed"],
    ["sensor", /(^| )file name$/, "file"],
    ["sensor", /(^| )nozzle temperature$/, "nozzle"],
    ["sensor", /(^| )nozzle target temperature$/, "nozzle_target"],
    ["sensor", /nozzle 1 temperature$/, "nozzle_left"],
    ["sensor", /nozzle 1 target temperature$/, "nozzle_left_target"],
    ["sensor", /nozzle 2 temperature$/, "nozzle_right"],
    ["sensor", /nozzle 2 target temperature$/, "nozzle_right_target"],
    ["sensor", /(^| )bed temperature$/, "bed"],
    ["sensor", /(^| )bed target temperature$/, "bed_target"],
    ["binary_sensor", /filament runout$/, "runout"],
    ["binary_sensor", /(^| )door$/, "door"],
    ["binary_sensor", /(^| )enclosure$/, "enclosure"],
  ],
  // The U1's camera (no translation key): the webcam.
  snapmaker_u1: [["camera", /webcam/, "camera"]],
};

// Domains each key may come from: a key found on another domain is left out.
export const KEY_DOMAINS = {
  cover: ["image", "camera"],
  camera: ["camera", "image"],
  light: ["light", "switch"],
  pause: ["button"],
  resume: ["button"],
  stop: ["button"],
  continue: ["button"],
  speed_select: ["select"],
  firmware: ["update", "binary_sensor"],
  online: ["binary_sensor"],
  hybrid: ["binary_sensor"],
  wifi: ["sensor"],
  door: ["binary_sensor"],
  top_cover: ["binary_sensor"],
  drying: ["binary_sensor"],
  fanctl_cooling: ["fan", "number"],
  fanctl_aux: ["fan", "number"],
  fanctl_chamber: ["fan", "number"],
  fanctl_exhaust: ["fan", "number"],
  nozzle_set: ["number"],
  bed_set: ["number"],
  chamber_set: ["number"],
  speed_set: ["number"],
  flow_set: ["number"],
  fan_heatbreak: ["sensor"],
  enclosure: ["binary_sensor"],
  active_tool: ["select"],
};

// The printer's fans: [name, speed sensor key, fan entity key] (the fan entity, when there is one, opens its controls).
export const FANS = [
  ["fan_cooling", "fan_cooling", "fanctl_cooling"],
  ["fan_aux", "fan_aux", "fanctl_aux"],
  ["fan_chamber", "fan_chamber", "fanctl_chamber"],
  ["fan_exhaust", "fan_exhaust", "fanctl_exhaust"],
  ["fan_heatbreak", "fan_heatbreak", null],
];
// Creality's speed modes and the speed (percentage) each one sets.
export const CREALITY_SPEEDS = { silent: 50, standard: 100, sport: 130, ludicrous: 160 };

// State of the status entity → phase of the printer, per integration.
export const PHASES = {
  bambu_lab: { running: "printing", pause: "paused", prepare: "preparing", slicing: "preparing", init: "preparing", finish: "finished", failed: "failed", idle: "idle", offline: "offline" },
  octoprint: {
    printing: "printing",
    printing_sd: "printing",
    printing_streaming: "printing",
    finishing: "printing",
    resuming: "printing",
    starting: "preparing",
    starting_sd: "preparing",
    starting_streaming: "preparing",
    transferring_file: "preparing",
    connecting: "preparing",
    open_serial: "preparing",
    detect_serial: "preparing",
    pausing: "paused",
    paused: "paused",
    cancelling: "stopping",
    operational: "idle",
    offline: "offline",
    offline_after_error: "error",
    error: "error",
  },
  moonraker: { standby: "idle", printing: "printing", paused: "paused", complete: "finished", cancelled: "cancelled", error: "error" },
  prusalink: { idle: "idle", ready: "idle", busy: "preparing", printing: "printing", paused: "paused", finished: "finished", stopped: "cancelled", error: "error", attention: "attention" },
  ha_creality_ws: { idle: "idle", printing: "printing", processing: "preparing", "self-testing": "preparing", paused: "paused", completed: "finished", stopped: "cancelled", error: "error", off: "offline" },
  snapmaker_u1: { standby: "idle", printing: "printing", paused: "paused", complete: "finished", cancelled: "cancelled", error: "error" },
  snapmaker: { idle: "idle", running: "printing", paused: "paused", stopped: "cancelled", completed: "finished", offline: "offline", unknown: "unknown" },
};
// A printer built from `entities` alone: the states of every supported integration, the first one winning.
PHASES.generic = Object.assign({}, ...Object.values(PHASES).reverse(), { complete: "finished", completed: "finished", cancelled: "cancelled", standby: "idle", ready: "idle", offline: "offline" });
// Moonraker's printer state (Klipper itself): used when there is no print state, and over it when Klipper is shut down
// or in error (the print state then still shows the job it stopped).
export const KLIPPER_PHASES = { ready: "idle", startup: "preparing", shutdown: "offline", error: "error" };
export const KLIPPER_OVER = new Set(["offline", "error"]);

export const PHASE_CLASS = {
  printing: "active",
  preparing: "active",
  paused: "warn",
  attention: "warn",
  stopping: "warn",
  finished: "ok",
  idle: "idle",
  cancelled: "idle",
  unknown: "idle",
  failed: "crit",
  error: "crit",
  offline: "crit",
};
// Phases with a print job under way: progress, remaining time and the pause / resume / stop buttons.
export const JOB_PHASES = new Set(["printing", "preparing", "paused", "attention", "stopping"]);
// Animation of the progress ring, per phase (see RING_CSS).
export const RING_ANIM = { printing: "anim-printing", preparing: "anim-preparing", paused: "anim-paused", attention: "anim-paused" };

export const DEFAULT_COLLAPSED = ["job", "objects", "history"];
export const SECTIONS = ["ams", "job", "objects", "history"];
