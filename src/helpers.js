// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
import { STRINGS } from "./i18n/strings.js";

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const lang = (hass, config) => {
  const l = config?.language || (hass && (hass.locale?.language || hass.language)) || "en";
  return STRINGS[l] ? l : STRINGS[l.split("-")[0]] ? l.split("-")[0] : "en";
};

// Locale for Intl: the card's language option, else Home Assistant's full locale (keeps its region, e.g. pt-BR,
// de-CH) when its base matches the card language, else that language. A bare "pt" becomes "pt-PT".
export const intlLocale = (hass, config) => {
  const l = lang(hass, config);
  const src = config?.language || (hass && (hass.locale?.language || hass.language)) || "";
  const out = src && src.split("-")[0] === l.split("-")[0] ? src : l;
  return out === "pt" ? "pt-PT" : out;
};

export const t = (hass, config, key, vars = {}) =>
  String(STRINGS[lang(hass, config)][key] ?? STRINGS.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export const valid = (s) => !!s && !["unknown", "unavailable", ""].includes(s.state);
export const num = (s) => {
  if (!valid(s)) return null;
  const v = parseFloat(s.state);
  return Number.isFinite(v) ? v : null;
};
// The price of a kWh, in the currency's main unit: `energy_price_entity` (its unit read: cents, per MWh or Wh), else
// the fixed `energy_price`. A running total of money (a cost sensor, « € » with a state class of total) is no price.
// Null when there is none.
export const energyPrice = (hass, config) => {
  const s = hass?.states?.[config.energy_price_entity];
  const v = num(s);
  if (v !== null) {
    const unit = String(s.attributes?.unit_of_measurement || "").trim();
    if (unit.includes("/") || !/^total/.test(s.attributes?.state_class || "")) {
      const cents = /^(?:cts?|c|¢|cents?|p|pence|öre|øre|gr)\s*(?:\/|$)/i.test(unit) ? 0.01 : 1;
      const per = /\/\s*MWh$/i.test(unit) ? 0.001 : /\/\s*Wh$/i.test(unit) ? 1000 : 1;
      return v * cents * per;
    }
  }
  const fixed = Number(config.energy_price);
  return fixed > 0 ? fixed : null;
};
export const pretty = (v) => {
  const s = String(v ?? "").replace(/_/g, " ").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "—";
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const NUM_FMT = {};
export const fmtUnit = (v, unit, locale, digits = 0) =>
  (NUM_FMT[`${locale}|${unit}|${digits}`] ??= new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: digits })).format(v);

// A plain number in the locale, with up to `digits` decimals (units Intl does not know, as W and A, are added after it).
export const fmtNum = (v, locale, digits = 0) =>
  (NUM_FMT[`${locale}|#|${digits}`] ??= new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits })).format(v);

// A duration in hours, as "1 h 23 min", "45 min" or "12 h".
export const fmtHours = (h, locale) => {
  if (h === null || h === undefined || !Number.isFinite(h)) return "—";
  if (h <= 0) return fmtUnit(0, "minute", locale);
  const total = Math.round(h * 60);
  if (total < 60) return fmtUnit(Math.max(1, total), "minute", locale);
  const m = total % 60;
  const H = fmtUnit(Math.floor(total / 60), "hour", locale);
  return m && total < 6000 ? `${H} ${fmtUnit(m, "minute", locale)}` : H;
};

// Duration sensor in hours, whatever its unit.
export const TO_HOURS = { ms: 1 / 3600000, s: 1 / 3600, sec: 1 / 3600, min: 1 / 60, h: 1, hr: 1, d: 24 };
export const hoursOf = (s) => {
  // A duration written as a clock ("1:23:45", "1 day, 2:03:04"): Snapmaker 2.0.
  const clock = /^(?:(\d+) days?, )?(\d+):(\d{2}):(\d{2})$/.exec(String(s?.state ?? "").trim());
  if (clock) return +(clock[1] || 0) * 24 + +clock[2] + +clock[3] / 60 + +clock[4] / 3600;
  const v = num(s);
  if (v === null) return null;
  return v * (TO_HOURS[s.attributes?.unit_of_measurement] ?? 1 / 60);
};

export const RTF = {};
export const ago = (locale, ms) => {
  const diff = (ms - Date.now()) / 1000;
  const rtf = (RTF[locale] ??= new Intl.RelativeTimeFormat(locale, { numeric: "auto" }));
  const abs = Math.abs(diff);
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
};

export const DTF = {};
const dtf = (locale, opts) => {
  const key = `${locale}|${JSON.stringify(opts)}`;
  return (DTF[key] ??= new Intl.DateTimeFormat(locale, opts));
};
// 12 h clock or not, as Home Assistant's profile says (hass.locale.time_format): "12" / "24", the browser's own habit
// ("system"), else the language's (undefined: the locale decides).
const hour12Of = (hass) => {
  const f = hass?.locale?.time_format;
  if (f === "12") return true;
  if (f === "24") return false;
  if (f === "system") return new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
  return undefined;
};
// The time zone times are shown in: the server's when the profile asks for it (hass.locale.time_zone), else the browser's.
const timeZoneOf = (hass) => {
  const tz = hass?.locale?.time_zone === "server" ? hass?.config?.time_zone : undefined;
  if (!tz) return undefined;
  try {
    dtf("en", { timeZone: tz });
    return tz;
  } catch {
    return undefined;
  }
};
// Clock time of a moment, with the weekday when it is not today (today in the zone it is shown in).
export const fmtClock = (ms, locale, hass) => {
  const timeZone = timeZoneOf(hass);
  const hour12 = hour12Of(hass);
  const day = dtf("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const today = day.format(Date.now()) === day.format(ms);
  const opts = { ...(today ? {} : { weekday: "short" }), hour: "2-digit", minute: "2-digit" };
  // hourCycle rather than hour12, as Home Assistant does: hour12: false may show midnight as 24:00.
  if (hour12 !== undefined) opts.hourCycle = hour12 ? "h12" : "h23";
  if (timeZone) opts.timeZone = timeZone;
  return dtf(locale, opts).format(ms);
};

// Tone of a temperature, read in °C: at its target (within 2°), heating or cooling towards it, else warm or cool
// (35° for a chamber, 45° for a nozzle or a bed).
export const temperatureTone = (s, target, key) => {
  const celsius = (state) => {
    const v = num(state);
    return v !== null && state.attributes?.unit_of_measurement === "°F" ? (v - 32) / 1.8 : v;
  };
  const current = celsius(s);
  const goal = celsius(target);
  if (current === null) return "thermal";
  if (goal !== null && goal > 0) {
    return Math.abs(current - goal) <= 2 ? "thermal at-goal" : "thermal warm";
  }
  return current >= (key === "chamber" ? 35 : 45) ? "thermal warm" : "thermal cool";
};

// Temperature value, rounded, in the unit of its sensor.
export const fmtTemp = (s, locale) => {
  const v = num(s);
  if (v === null) return "—";
  const u = s.attributes?.unit_of_measurement;
  if (u === "°F") return fmtUnit(Math.round(v), "fahrenheit", locale);
  return fmtUnit(Math.round(v), "celsius", locale);
};

// "#RRGGBBAA" (Bambu Lab) or "#RRGGBB" → a CSS color, null when it is not one.
export const filamentColor = (c) => {
  const m = /^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(String(c ?? "").trim());
  if (!m) return null;
  const alpha = m[2] ? parseInt(m[2], 16) / 255 : 1;
  return alpha >= 0.99 ? `#${m[1].toLowerCase()}` : `rgba(${parseInt(m[1].slice(0, 2), 16)}, ${parseInt(m[1].slice(2, 4), 16)}, ${parseInt(m[1].slice(4), 16)}, ${alpha.toFixed(2)})`;
};

export const svgIcon = (path, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
