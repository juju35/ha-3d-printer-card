// ---------------------------------------------------------------------------
// Registry-based resolution
// ---------------------------------------------------------------------------
import { ACE_SLOTS, ANYCUBIC_ACE, BRANDS, CREALITY_CFS, ELEGOO_SLOTS, KEYS, KEY_DOMAINS, KLIPPER_OVER, KLIPPER_PHASES, NAMES, PHASE_WORDS, PHASES, SNAPMAKER_TOOLS } from "./integrations.js";
import { valid } from "./helpers.js";

// The text an entity is recognized by: its friendly name and its entity id, lower case, words apart.
export const namesOf = (hass, e) => {
  const fn = hass.states?.[e.entity_id]?.attributes?.friendly_name;
  return [fn, e.entity_id.split(".")[1]].filter(Boolean).map((n) => String(n).toLowerCase().replace(/[_\s]+/g, " ").trim());
};

export const keyOf = (hass, e, domain) => {
  const byKey = KEYS[e.platform]?.[e.translation_key];
  if (byKey) return byKey;
  if (e.platform === "bambu_lab" && e.translation_key === "tray") return "#tray";
  if (e.platform === "bambu_lab" && e.translation_key === "external_spool") return "#spool";
  if (NAMES[e.platform]) {
    // Each name, and the same without the device's name in front (Moonraker names its entities after the device).
    const dn = String(hass.devices?.[e.device_id]?.name_by_user || hass.devices?.[e.device_id]?.name || "")
      .toLowerCase()
      .replace(/[_\s]+/g, " ")
      .trim();
    const names = namesOf(hass, e).flatMap((n) => (dn && n.startsWith(`${dn} `) ? [n, n.slice(dn.length + 1)] : [n]));
    for (const [d, re, key] of NAMES[e.platform]) {
      if (d === domain && names.some((n) => re.test(n))) return key;
    }
  }
  // Any other light of the printer (Moonraker LEDs, Bambu Lab heatbed light) only when it names none of its own.
  if (domain === "light") return "#light";
  return null;
};

// A Snapmaker U1 toolhead entity: { tool, part } (tool 0…3; part: nozzle, nozzle_target, nozzle_set or filament),
// told by its name ("T2 Nozzle Temperature"), null for any other entity.
export const snapmakerTool = (hass, e, domain) => {
  for (const n of namesOf(hass, e)) {
    for (const [d, re, part] of SNAPMAKER_TOOLS) {
      const m = d === domain && re.exec(n);
      if (m) return { tool: +m[2], part };
    }
  }
  return null;
};

// The U1's toolheads as one unit of four slots (T0…T3), each known by its filament sensor (the drawing hangs their
// spools on the printer's sides); `parts` tells trayState which tool a slot is.
export const snapmakerTools = (deviceId, tools) => {
  const parts = {};
  const trays = [];
  for (const [i, t] of [...tools.entries()].sort((a, b) => a[0] - b[0])) {
    if (i > 3) continue;
    if (!t.filament) continue;
    parts[t.filament] = { tool: i };
    trays.push(t.filament);
  }
  return { ams: trays.length ? [{ id: `${deviceId}-tools`, name: "U1", model: "U1", e: {}, trays }] : [], parts };
};

// An Elegoo Canvas slot sensor: { slot, part } (slot 1…4; part: filament, color or name), told by its name
// ("A2 Color"), null for any other entity.
export const elegooSlot = (hass, e, domain) => {
  for (const n of namesOf(hass, e)) {
    for (const [d, re, part] of ELEGOO_SLOTS) {
      const m = d === domain && re.exec(n);
      if (m) return { slot: +m[2], part };
    }
  }
  return null;
};

// The Canvas as one unit of its slots, each known by its "Attributes" sensor (else its color sensor); `parts` tells
// trayState where its color and name are, and which tray id the active tray sensor names (from 0).
export const elegooCanvas = (deviceId, slots, active) => {
  const parts = {};
  const trays = [];
  for (const [n, p] of [...slots.entries()].sort((a, b) => a[0] - b[0])) {
    const id = p.filament || p.color || p.name;
    if (!id || n < 1 || n > 4) continue;
    parts[id] = { canvas: true, color: p.color, name: p.name, index: n - 1, active };
    trays.push(id);
  }
  return { ams: trays.length ? [{ id: `${deviceId}-canvas`, name: "Canvas", model: "Canvas", e: {}, trays }] : [], parts };
};

// The Anycubic ACE units: one per spools sensor, its four slots as `<sensor>#<index>` (trayState reads the slot from
// the sensor's spool_info list), its temperature in the unit.
export const anycubicAce = (deviceId, units) => {
  const parts = {};
  const ams = [];
  for (const [n, u] of [...units.entries()].sort((a, b) => a[0] - b[0])) {
    if (!u.spools) continue;
    const trays = [];
    for (let i = 0; i < ACE_SLOTS; i++) {
      const id = `${u.spools}#${i}`;
      parts[id] = { ace: u.spools, index: i };
      trays.push(id);
    }
    ams.push({ id: `${deviceId}-ace-${n}`, name: n > 1 ? `ACE ${n}` : "ACE", model: "ACE", e: u.ams_temp ? { ams_temp: u.ams_temp } : {}, trays });
  }
  return { ams, parts };
};

export const _cache = new WeakMap();

// Where a Creality CFS sensor belongs: "box" (and "box:slot" for a slot) read from its entity id
// (…_cfs_box_1_slot_2_…), else from its attributes (box_id, slot_id counted from 0), else from its name. The three
// sensors of one slot are told apart the same way, so they pair up.
export const cfsPlace = (hass, e) => {
  const fromText = (t) => /cfs box (\d+)(?: slot (\d+))?/.exec(t);
  const id = fromText(e.entity_id.split(".")[1].replace(/_/g, " "));
  if (id) return { box: +id[1], slot: id[2] === undefined ? null : +id[2] };
  const a = hass.states?.[e.entity_id]?.attributes || {};
  if (a.box_id !== undefined && a.box_id !== null) return { box: +a.box_id, slot: a.slot_id === undefined || a.slot_id === null ? null : +a.slot_id + 1 };
  for (const n of namesOf(hass, e)) {
    const m = fromText(n);
    if (m) return { box: +m[1], slot: m[2] === undefined ? null : +m[2] };
  }
  return null;
};

// The Creality CFS of a printer as AMS units: one per box, its slots in order (each slot known by its filament
// sensor, its color and percent sensors in `parts`), plus the external spool.
export const crealityCfs = (deviceId, list) => {
  const boxes = new Map();
  const slots = new Map();
  const ext = {};
  for (const { entity_id, where, part, place } of list) {
    if (where === "ext") ext[part] ??= entity_id;
    else if (!place) continue;
    else if (where === "box") {
      const b = boxes.get(place.box) || {};
      b[part] ??= entity_id;
      boxes.set(place.box, b);
    } else if (place.slot !== null) {
      const k = `${place.box}:${place.slot}`;
      const sl = slots.get(k) || { box: place.box, slot: place.slot };
      sl[part] ??= entity_id;
      slots.set(k, sl);
      if (!boxes.has(place.box)) boxes.set(place.box, {});
    }
  }
  const parts = {};
  const main = (p) => {
    const id = p.filament || p.color || p.percent;
    parts[id] = { color: p.color, percent: p.percent };
    return id;
  };
  const ams = [...boxes.keys()]
    .sort((a, b) => a - b)
    .map((box) => ({
      id: `${deviceId}-cfs-${box}`,
      name: `CFS ${box}`,
      model: "CFS",
      e: { ...(boxes.get(box).humidity ? { humidity: boxes.get(box).humidity } : {}), ...(boxes.get(box).ams_temp ? { ams_temp: boxes.get(box).ams_temp } : {}) },
      trays: [...slots.values()].filter((x) => x.box === box).sort((a, b) => a.slot - b.slot).map(main),
    }))
    .filter((u) => u.trays.length);
  const spools = ext.filament || ext.color || ext.percent ? [main(ext)] : [];
  return { ams, spools, parts };
};

/**
 * The printers of hass.entities / hass.devices: [{ id, name, model, platform, e: { key: entity_id }, ams: [{ id, name,
 * e, trays: [entity_id] }], spools: [entity_id] }]. Bambu Lab AMS units are devices of their own, linked to their
 * printer (via_device_id): their trays and humidity are merged into it, as are the external spools (devices too).
 */
export const resolve = (hass) => {
  if (!hass?.entities || !hass.devices) return null;
  const cached = _cache.get(hass.entities);
  if (cached && cached.devices === hass.devices) return cached.model;
  const byDevice = new Map();
  for (const e of Object.values(hass.entities)) {
    if (!(e.platform in BRANDS) || !e.device_id || e.hidden) continue;
    const domain = e.entity_id.split(".")[0];
    const cfs = e.platform === "ha_creality_ws" && domain === "sensor" && CREALITY_CFS[e.translation_key];
    if (cfs) {
      const item = byDevice.get(e.device_id) || { platform: e.platform, e: {}, trays: [], spools: [] };
      (item.cfs ??= []).push({ entity_id: e.entity_id, where: cfs[0], part: cfs[1], place: cfsPlace(hass, e) });
      byDevice.set(e.device_id, item);
      continue;
    }
    const ace = e.platform === "anycubic_cloud" && ANYCUBIC_ACE[e.translation_key];
    if (ace) {
      const item = byDevice.get(e.device_id) || { platform: e.platform, e: {}, trays: [], spools: [] };
      const u = (item.ace ??= new Map()).get(ace[0]) || {};
      u[ace[1]] ??= e.entity_id;
      item.ace.set(ace[0], u);
      byDevice.set(e.device_id, item);
      continue;
    }
    const slot = e.platform === "elegoo_printer" && elegooSlot(hass, e, domain);
    if (slot) {
      const item = byDevice.get(e.device_id) || { platform: e.platform, e: {}, trays: [], spools: [] };
      const sl = (item.canvas ??= new Map()).get(slot.slot) || {};
      sl[slot.part] ??= e.entity_id;
      item.canvas.set(slot.slot, sl);
      byDevice.set(e.device_id, item);
      continue;
    }
    const tool = e.platform === "snapmaker_u1" && snapmakerTool(hass, e, domain);
    if (tool) {
      const item = byDevice.get(e.device_id) || { platform: e.platform, e: {}, trays: [], spools: [] };
      const t = (item.tools ??= new Map()).get(tool.tool) || {};
      t[tool.part] ??= e.entity_id;
      item.tools.set(tool.tool, t);
      byDevice.set(e.device_id, item);
      continue;
    }
    const key = keyOf(hass, e, domain);
    if (!key || (KEY_DOMAINS[key] && !KEY_DOMAINS[key].includes(domain))) continue;
    const item = byDevice.get(e.device_id) || { platform: e.platform, e: {}, trays: [], spools: [] };
    if (key === "#tray") item.trays.push(e.entity_id);
    else if (key === "#spool") item.spools.push(e.entity_id);
    else if (key === "#light") item.light ??= e.entity_id;
    else if (!(key in item.e)) item.e[key] = e.entity_id;
    byDevice.set(e.device_id, item);
  }
  const devName = (d) => d.name_by_user || d.name || "";
  const printers = [];
  const units = [];
  for (const [id, item] of byDevice) {
    const d = hass.devices[id];
    if (!d) continue;
    if (item.light && !item.e.light) item.e.light = item.light;
    if (item.e.status || item.e.progress || item.e.printer_state) {
      const p = { id, name: devName(d), model: d.model || "", platform: item.platform, e: item.e, trays: item.trays, spools: item.spools, ams: [] };
      // Creality: the CFS boxes are part of the printer's own device.
      if (item.cfs) Object.assign(p, crealityCfs(id, item.cfs));
      // Snapmaker U1: its toolheads, the nozzle of each, their spools as a unit of four slots.
      // `tools` is indexed by the tool's number (T0…T3), a tool without entities left out.
      if (item.tools) {
        const tools = [];
        for (const [n, t] of item.tools) if (n <= 3) tools[n] = t;
        Object.assign(p, { tools }, snapmakerTools(id, item.tools));
      }
      if (item.ace) Object.assign(p, anycubicAce(id, item.ace));
      if (item.canvas) Object.assign(p, elegooCanvas(id, item.canvas, item.e.active_tray));
      if (!p.e.speed && p.e.speed_pct) p.e.speed = p.e.speed_pct;
      printers.push(p);
    } else if (item.trays.length || item.spools.length) {
      units.push({ id, name: devName(d), model: d.model || "", via: d.via_device_id, platform: item.platform, e: item.e, trays: item.trays, spools: item.spools });
    }
  }
  printers.sort((a, b) => a.name.localeCompare(b.name));
  for (const u of units.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))) {
    const owner = printers.find((p) => p.id === u.via) || printers.find((p) => p.platform === u.platform);
    if (!owner) continue;
    // Bambu Lab external spools are devices of their own too (no tray): they join the printer's spools.
    owner.spools.push(...u.spools);
    if (u.trays.length) owner.ams.push(u);
  }
  const model = { printers };
  _cache.set(hass.entities, { devices: hass.devices, model });
  return model;
};

// A filament slot as the card reads it (Bambu Lab's tray attributes: type, color, cols, remain, active, empty). A
// Creality CFS slot spreads over three sensors: its filament (state and attributes), its color and its percent left.
export const trayState = (states, dev, id) => {
  const s = states[id];
  const parts = dev.parts?.[id];
  if (!parts) return s;
  // An Anycubic ACE slot: an item of its spools sensor's spool_info (material_type, color as [r, g, b], spool_loaded).
  if (parts.ace) {
    const info = states[parts.ace]?.attributes?.spool_info;
    const x = Array.isArray(info) ? info[parts.index] : null;
    const rgb = Array.isArray(x?.color) && x.color.length >= 3 ? `#${x.color.slice(0, 3).map((c) => Math.max(0, Math.min(255, Math.round(Number(c) || 0))).toString(16).padStart(2, "0")).join("")}` : undefined;
    const empty = !x || x.spool_loaded === false;
    return { entity_id: parts.ace, state: empty ? "empty" : "unknown", attributes: { type: empty ? undefined : x.material_type || undefined, color: empty ? undefined : rgb, empty, active: false } };
  }
  // An Elegoo Canvas slot: its type (the Attributes sensor's state), its color and its name sensors; in use when the
  // active tray sensor names it.
  if (parts.canvas) {
    const blank = (v) => v === undefined || v === null || ["", "unknown", "unavailable", "none"].includes(String(v).trim().toLowerCase());
    const type = s && s.entity_id !== parts.color && s.entity_id !== parts.name && !blank(s.state) ? s.state : undefined;
    const color = states[parts.color];
    const name = states[parts.name];
    const empty = !type && blank(color?.state) && blank(name?.state);
    const tray = states[parts.active]?.state;
    return { entity_id: id, state: !blank(name?.state) ? name.state : type || "unknown", attributes: { type, color: empty || blank(color?.state) ? undefined : color.state, empty, active: !blank(tray) && Number(tray) === parts.index } };
  }
  // A Snapmaker U1 tool: its filament sensor ("PLA Basic", or "Empty"; material, color, loaded), in use when the active
  // tool select names it.
  if (parts.tool !== undefined) {
    const a = s?.attributes || {};
    const empty = a.loaded === false || String(s?.state).toLowerCase() === "empty";
    return { entity_id: id, state: s?.state ?? "unknown", attributes: { type: a.material || undefined, color: empty ? undefined : a.color || undefined, empty, active: states[dev.e.active_tool]?.state === `T${parts.tool}` } };
  }
  const col = states[parts.color];
  const pct = states[parts.percent];
  const blank = (v) => v === undefined || v === null || ["", "-", "unknown", "unavailable", "none", "n/a"].includes(String(v).trim().toLowerCase());
  const a = [s, col, pct].map((x) => x?.attributes).find((x) => x && Object.keys(x).some((k) => k === "type" || k === "color_hex")) || {};
  const own = s === col || s === pct ? null : s;
  const colors = String((!blank(col?.state) ? col.state : a.color_hex) ?? "")
    .split(/[,;]/)
    .map((c) => c.trim())
    .filter((c) => !blank(c));
  const remain = valid(pct) ? Number(pct.state) : undefined;
  const sel = a.selected;
  return {
    entity_id: id,
    state: own ? own.state : blank(a.name) ? "unknown" : String(a.name),
    attributes: {
      type: blank(a.type) ? undefined : a.type,
      color: colors[0],
      cols: colors.length > 1 ? colors : undefined,
      remain: Number.isFinite(remain) ? remain : undefined,
      active: sel === true || (sel !== false && sel !== null && sel !== undefined && Number(sel) > 0),
      empty: own ? String(own.state).trim() === "-" : false,
    },
  };
};

export const listPrinters = (hass) => (resolve(hass)?.printers || []).map((p) => ({ value: p.id, label: p.name }));

// The power and current sensors of a device (the printer's smart plug): its sensors listed once per entity registry,
// their device class read from the states each time (a state that comes after the first render still counts).
export const _plugCache = new WeakMap();
export const plugSensors = (hass, deviceId) => {
  let byDevice = _plugCache.get(hass.entities);
  if (!byDevice) _plugCache.set(hass.entities, (byDevice = new Map()));
  let ids = byDevice.get(deviceId);
  if (!ids) {
    ids = Object.values(hass.entities)
      .filter((e) => e.device_id === deviceId && e.entity_id.startsWith("sensor."))
      .map((e) => e.entity_id);
    byDevice.set(deviceId, ids);
  }
  const found = {};
  for (const id of ids) {
    const dc = hass.states[id]?.attributes?.device_class;
    if (dc === "power") found.power ??= id;
    if (dc === "current") found.current ??= id;
  }
  return found;
};

// A printer of no supported integration, built from the entities of the config alone (`entities` with at least its
// status or progress): named after the config's device (any device, by id or name) when there is one.
export const customPrinter = (hass, config) => {
  const d = config.device ? hass.devices[config.device] || Object.values(hass.devices).find((x) => (x.name_by_user || x.name) === config.device) : null;
  // Named after its device, else the config's device as written, else the entity of its status or progress.
  const own = hass.states[config.entities.status || config.entities.progress]?.attributes?.friendly_name;
  const name = (d && (d.name_by_user || d.name)) || config.device || own || "";
  return { id: d?.id || config.device || "custom", name, model: d?.model || "", platform: "generic", e: {}, trays: [], spools: [], ams: [] };
};

// The printer of a config, with the entities set by hand (`entities`, `camera_entity`, `light_entity`, `power_entity`) on top.
export const findPrinter = (hass, config) => {
  const m = resolve(hass);
  if (!m) return { error: "no_registry" };
  const extra = { ...(config.entities && typeof config.entities === "object" ? config.entities : {}) };
  let base = config.device ? m.printers.find((p) => p.id === config.device || p.name === config.device) : m.printers[0];
  if (!base && (extra.status || extra.progress)) base = customPrinter(hass, config);
  if (!base) return { error: m.printers.length ? "unknown_device" : "no_device" };
  // An Anycubic ACE that is not connected keeps its entities ("inactive", no spool_info): it is not drawn.
  if (base.ams.some((u) => u.model === "ACE")) {
    const live = base.ams.filter((u) => u.model !== "ACE" || hass.states[u.trays[0]?.split("#")[0]]?.state === "active");
    if (live.length !== base.ams.length) base = { ...base, ams: live };
  }
  if (config.camera_entity) extra.camera = config.camera_entity;
  if (config.light_entity) extra.light = config.light_entity;
  if (config.power_entity) extra.power = config.power_entity;
  // The printer's power and current: set in `entities` (power_w, current), else the power and current sensors of the
  // smart plug's own device (power_entity).
  const plug = extra.power && hass.entities[extra.power]?.device_id;
  if (plug && !(extra.power_w && extra.current)) {
    const found = plugSensors(hass, plug);
    extra.power_w ??= found.power;
    extra.current ??= found.current;
    for (const k of ["power_w", "current"]) if (!extra[k]) delete extra[k];
  }
  // Snapmaker U1: the nozzle of the tool in use (T0 when no tool is selected).
  if (base.tools?.length) {
    const m = /^T(\d+)$/.exec(hass.states[base.e.active_tool]?.state || "");
    const t = base.tools[m ? +m[1] : 0] || base.tools.find(Boolean);
    for (const k of ["nozzle", "nozzle_target", "nozzle_set"]) if (t[k] && !extra[k]) extra[k] = t[k];
  }
  return { dev: Object.keys(extra).length ? { ...base, e: { ...base.e, ...extra } } : base };
};

// Phase of the printer: printing, preparing, paused, attention, stopping, finished, failed, cancelled, error, idle,
// offline or unknown.
export const guessPhase = (state) => {
  const v = String(state ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  if (/(^|_)(not|no|non)_/.test(v)) return "idle";
  for (const [phase, words] of PHASE_WORDS) if (words.some((w) => v.includes(w))) return phase;
  return "unknown";
};

export const phaseOf = (dev, states) => {
  const s = states[dev.e.status];
  const table = PHASES[dev.platform] || {};
  const k = states[dev.e.printer_state];
  const klipper = valid(k) ? KLIPPER_PHASES[String(k.state).toLowerCase()] : undefined;
  if (s?.state === "unavailable") return "offline";
  if (KLIPPER_OVER.has(klipper)) return klipper;
  if (valid(s)) return table[String(s.state).toLowerCase()] ?? guessPhase(s.state);
  if (k?.state === "unavailable") return "offline";
  return klipper ?? "unknown";
};
