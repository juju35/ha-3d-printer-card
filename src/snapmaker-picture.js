// ---------------------------------------------------------------------------
// Snapmaker picture: each Snapmaker printer drawn as it stands on the desk, the live data placed on it
// ---------------------------------------------------------------------------
import { esc } from "./helpers.js";
import { MC, mCone, mFeet, mScreen, mToolhead } from "./model-picture.js";

// The Snapmaker model of a device (its registry model: "Snapmaker 2.0 A350T", "A250", "J1", "J1s", "Artisan", "U1"…)
// → the drawing that looks like it, null for a model the card does not draw (the generic printer stays).
export const snapmakerModel = (model) => {
  const m = String(model ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (/U1/.test(m)) return "u1";
  if (/ARTISAN/.test(m)) return "artisan";
  if (/J1/.test(m)) return "j1";
  if (/A350/.test(m)) return "a350";
  if (/A250/.test(m)) return "a250";
  if (/A150/.test(m)) return "a150";
  return null;
};

// Colors of the Snapmaker drawings (kept whatever the theme, as on the desk).
export const SM = {
  accent: "#2f80ed",
  alu: "#b9bfc6",
  aluEdge: "#8f969e",
  cap: "#26292d",
  black: "#1f2226",
  white: "#eceef0",
  whiteEdge: "#c9ced4",
  plate: "#33383e",
  plateEdge: "#22262a",
  amber: "rgba(230,140,50,.22)",
  glass: "rgba(130,160,185,.3)",
};

// The Snapmaker 2.0 (A150, A250, A350): open, built from linear modules — two Z modules standing at the sides, the X
// module across them carrying the toolhead, the bed on its Y module on the desk — its touchscreen standing apart at
// the left. With its enclosure (the Enclosure sensor on), the whole of it under a black frame with amber panels.
const SNAP2 = {
  a150: { w: 196, h: 150 },
  a250: { w: 226, h: 170 },
  a350: { w: 256, h: 188 },
};

// A linear module standing (or lying): aluminium body, black end caps, the lead screw's slot.
const linear = (x, y, w, h, vertical = true) =>
  vertical
    ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${SM.alu}" stroke="${SM.aluEdge}"/><rect x="${x + w / 2 - 1.5}" y="${y + 10}" width="3" height="${h - 20}" rx="1.5" fill="${SM.aluEdge}"/><rect x="${x - 1}" y="${y}" width="${w + 2}" height="9" rx="2" fill="${SM.cap}"/><rect x="${x - 1}" y="${y + h - 9}" width="${w + 2}" height="9" rx="2" fill="${SM.cap}"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${SM.alu}" stroke="${SM.aluEdge}"/><rect x="${x + 10}" y="${y + h / 2 - 1.5}" width="${w - 20}" height="3" rx="1.5" fill="${SM.aluEdge}"/><rect x="${x}" y="${y - 1}" width="9" height="${h + 2}" rx="2" fill="${SM.cap}"/><rect x="${x + w - 9}" y="${y - 1}" width="9" height="${h + 2}" rx="2" fill="${SM.cap}"/>`;

// The Snapmaker mark: a white stroke on a black tile.
const smMark = (x, y, s = 10) =>
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s / 5}" fill="#000"/><path d="M${x + s * 0.66} ${y + s * 0.22}c-${s * 0.2} 0-${s * 0.24} ${s * 0.12}-${s * 0.26} ${s * 0.3}l-${s * 0.06} ${s * 0.36}c-${s * 0.02} ${s * 0.14}-${s * 0.06} ${s * 0.2}-${s * 0.22} ${s * 0.2}" fill="none" stroke="#fff" stroke-width="${s * 0.12}" stroke-linecap="round"/>`;

// A glass door swung open on its right hinge, seen edge-on beside the frame (the door sensor on).
const swungDoor = (x2, top, bottom, frame) =>
  `<path class="mdoor" d="M${x2 - 2} ${top} L${x2 + 34} ${top + 12} L${x2 + 34} ${bottom - 10} L${x2 - 2} ${bottom}Z" fill="rgba(120,150,175,.3)" stroke="${frame}" stroke-width="4" stroke-linejoin="round"/>`;

// The touchscreen of the Snapmaker 2.0, on its stand.
const tablet = (x, status) => `<path d="M${x + 16} 230 l6 -26 h4 l6 26z" fill="${SM.cap}"/><rect x="${x}" y="176" width="48" height="34" rx="4" fill="${SM.black}"/>${mScreen(x + 3, 179, 42, 28, status)}`;

const snap2 = (o, kind) => {
  const k = SNAP2[kind];
  const cx = 216;
  const x = cx - k.w / 2;
  const x2 = cx + k.w / 2;
  const top = 222 - k.h;
  const th = top + 22;
  const bedTop = 196;
  const plateW = Math.round(k.w * 0.6);
  const zw = 16;
  const enc = !!o.enclosure;
  const ex = x - 12;
  const ew = k.w + 24;
  const etop = top - 12;
  const win = enc ? [ex + 8, etop + 8, ew - 16, 222 - etop - 8] : [x + zw + 6, top + 6, k.w - 2 * zw - 12, bedTop - top - 4];
  const screen = tablet(enc ? ex - 56 : x - 56, o.status);
  const zs = `${linear(x, top, zw, 222 - top)}${linear(x2 - zw, top, zw, 222 - top)}`;
  // The enclosure: frame, panels, the door's seam and handle; lit inside with the light.
  const frame = enc
    ? `<rect x="${ex}" y="${etop}" width="${ew}" height="${232 - etop}" rx="6" fill="none" stroke="${SM.black}" stroke-width="8"/><rect x="${ex - 2}" y="226" width="${ew + 4}" height="8" rx="3" fill="${SM.black}"/>`
    : "";
  const panels = (lit) =>
    `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="3" fill="${lit ? "rgba(255,200,120,.2)" : SM.amber}"/><path d="M${cx} ${win[1]}v${win[3]}" stroke="${SM.black}" stroke-width="1.5" opacity=".6"/><rect x="${cx - 7}" y="${win[1] + win[3] * 0.62}" width="3" height="22" rx="1.5" fill="#6b7280"/><rect x="${cx + 4}" y="${win[1] + win[3] * 0.62}" width="3" height="22" rx="1.5" fill="#6b7280"/><path d="M${win[0] + 14} ${win[1] + 12} l22 0 l-30 54 l-10 0z" fill="#fff" opacity=".12"/>`;
  // The bed's temperature, right-aligned on the bed's middle: clear of the touchscreen at the left.
  const pts = { screen: [(enc ? ex - 56 : x - 56) + 24, 193], light: [x2 - 34, th + 6], head: [cx + 24, th + 22], bed: [cx + 10, bedTop + 4], win, crop: enc ? [ex - 60, etop - 6, ew + 66, 242 - etop] : [x - 60, top - 4, k.w + 64, 238 - top] };
  const feet = enc ? "" : mFeet(cx - plateW / 2 - 4, cx + plateW / 2 + 4);
  if (o.camera) return { svg: `${feet}${enc ? frame : zs}${screen}`, pts };
  const inner = `${enc ? `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="3" fill="${o.light ? "#f7f1e2" : "#4a4f56"}"/>` : ""}${
    o.light ? (enc ? `<rect class="mglow" x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="3" fill="url(#pcm-glow)"/>` : mCone(cx, th + 50, bedTop + 1, 60)) : ""
  }
    ${zs}
    ${linear(cx - plateW / 2 - 10, 218, plateW + 20, 12, false)}
    <rect x="${cx - plateW / 2}" y="${bedTop + 6}" width="${plateW}" height="14" rx="2" fill="${SM.cap}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${SM.plate}" stroke="${SM.plateEdge}"/>
    ${o.part(cx, bedTop, 48)}
    ${linear(x + zw - 2, th - 14, k.w - 2 * zw + 4, 14, false)}
    ${mToolhead(cx, th, true, { ...o, dual: false, accent: SM.accent })}`;
  if (enc && o.door) pts.crop[2] += 36;
  return { svg: `${feet}${inner}${enc ? (o.door ? frame + swungDoor(ex + ew, etop + 4, 226, SM.black) : panels(o.light) + frame) : ""}${screen}`, pts };
};

// The Artisan: a large enclosed machine (black frame, smoked amber panels) built on its linear modules, the dual
// extruder on the X module, the touchscreen on the right of the base.
const artisan = (o) => {
  const w = 280;
  const x = 200 - w / 2;
  const x2 = 200 + w / 2;
  const cx = 200;
  const top = 8;
  const th = top + 34;
  const bedTop = 170;
  const plateW = 190;
  const win = [x + 12, top + 12, w - 24, 196 - top - 18];
  const shell = `<rect x="${x}" y="${top}" width="${w}" height="${230 - top}" rx="8" fill="${SM.black}"/>`;
  const base = `<rect x="${x}" y="196" width="${w}" height="3" fill="#3a3f46"/>${mScreen(x2 - 84, 204, 70, 18, o.status)}${smMark(x + 18, 207, 12)}`;
  const pts = { screen: [x2 - 49, 213], light: [x2 - 32, top + 22], head: [cx + 24, th + 22], bed: [cx - plateW / 2, bedTop + 4], win, crop: [x - 2, top - 2, w + 4, 234 - top] };
  const feet = mFeet(x + 10, x2 - 10);
  if (o.camera) return { svg: `${feet}${shell}${base}`, pts };
  const glass = `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="4" fill="${o.light ? "rgba(255,200,120,.2)" : SM.amber}" stroke="#3a3f46" stroke-width="2"/><path d="M${cx} ${win[1]}v${win[3]}" stroke="${SM.black}" stroke-width="1.5" opacity=".6"/><rect x="${cx - 8}" y="${win[1] + 108}" width="3" height="26" rx="1.5" fill="#6b7280"/><rect x="${cx + 5}" y="${win[1] + 108}" width="3" height="26" rx="1.5" fill="#6b7280"/><path d="M${x + 26} ${top + 24} l26 0 l-34 60 l-12 0z" fill="#fff" opacity=".1"/>`;
  const inner = `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="4" fill="${o.light ? "#f7f1e2" : "#5a6068"}"/>
    ${o.light ? `<rect class="mglow" x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="4" fill="url(#pcm-glow)"/>` : ""}
    ${linear(x + 18, top + 16, 14, 176 - top)}${linear(x2 - 32, top + 16, 14, 176 - top)}
    ${linear(x + 30, th - 14, w - 60, 14, false)}
    <rect x="${cx - plateW / 2}" y="${bedTop + 6}" width="${plateW}" height="12" rx="2" fill="${SM.cap}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${SM.plate}" stroke="${SM.plateEdge}"/>
    ${o.part(cx, bedTop, 52)}${mToolhead(cx, th, true, { ...o, dual: o.dual ?? true, accent: SM.accent })}`;
  if (o.door) pts.crop[2] += 36;
  return { svg: `${feet}${shell}${inner}${o.door ? swungDoor(x2, top + 12, 192, SM.black) : glass}${base}`, pts };
};

// The J1 / J1s: a compact enclosed IDEX printer, light grey, a large glass door; its two independent toolheads on the
// X rail, the one in use over the bed, the other one parked at its side.
const j1 = (o) => {
  const w = 210;
  const x = 200 - w / 2;
  const x2 = 200 + w / 2;
  const cx = 200;
  const top = 22;
  const th = top + 30;
  const bedTop = 168;
  const plateW = 136;
  const win = [x + 12, top + 12, w - 24, 196 - top - 18];
  const shell = `<rect x="${x}" y="${top}" width="${w}" height="${230 - top}" rx="12" fill="${SM.white}" stroke="${SM.whiteEdge}" stroke-width="1.5"/>`;
  const base = `<rect x="${x + 6}" y="196" width="${w - 12}" height="2" fill="${SM.whiteEdge}"/>${mScreen(x2 - 70, 204, 56, 18, o.status)}${smMark(x + 16, 207, 12)}`;
  const pts = { screen: [x2 - 42, 213], light: [x2 - 30, top + 22], head: [cx + 24, th + 22], bed: [cx - plateW / 2, bedTop + 4], win, crop: [x - 2, top - 2, w + 4, 234 - top] };
  const feet = mFeet(x + 10, x2 - 10);
  if (o.camera) return { svg: `${feet}${shell}${base}`, pts };
  // The head in use over the bed; the other one parked at its end of the rail, dimmed.
  const active = o.active === "right" ? "right" : "left";
  const one = { ...o, dual: false, accent: SM.accent };
  // The parked head keeps still (no mhead class: it neither travels while printing nor parks when paused), its tip cold.
  const parked = (px) => `<g opacity=".55">${mToolhead(px, th, true, { ...one, fan: 0 }).replace('<g class="mhead">', "<g>").replace(/<circle class="mtip"[^>]*\/>/, "")}</g>`;
  const left = active === "left" ? mToolhead(cx - 8, th, true, one) : parked(x + 40);
  const right = active === "right" ? mToolhead(cx + 8, th, true, one) : parked(x2 - 40);
  const inner = `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="6" fill="${o.light ? "#f7f1e2" : "#4a5058"}"/>
    ${o.light ? `<rect class="mglow" x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="6" fill="url(#pcm-glow)"/>` : ""}
    <rect x="${x + 14}" y="${th - 8}" width="${w - 28}" height="7" rx="3" fill="${MC.rail}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop + 6}" width="${plateW}" height="10" rx="2" fill="${MC.carriage}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${SM.plate}" stroke="${SM.plateEdge}"/>
    ${o.part(cx, bedTop, 48)}${active === "left" ? right + left : left + right}`;
  const glass = `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="6" fill="${o.light ? "rgba(255,240,200,.14)" : SM.glass}" stroke="${SM.whiteEdge}" stroke-width="2"/><rect x="${x2 - 22}" y="${top + 70}" width="4" height="46" rx="2" fill="${SM.whiteEdge}"/><path d="M${x + 24} ${top + 22} l24 0 l-32 58 l-11 0z" fill="#fff" opacity=".12"/>`;
  if (o.door) pts.crop[2] += 36;
  return { svg: `${feet}${shell}${inner}${o.door ? swungDoor(x2, top + 12, 192, SM.whiteEdge) : glass}${base}`, pts };
};

// A spool hung on the U1's side, seen edge-on: its flange, the filament wound in the tool's color (dashed: empty), the
// hub; the spool of the tool in use outlined.
const sideSpool = (cx, cy, t) => {
  const c = t?.color;
  return `<circle cx="${cx}" cy="${cy}" r="21" fill="${SM.cap}"/><circle cx="${cx}" cy="${cy}" r="17" ${c ? `style="fill:${esc(c)}" stroke="rgba(0,0,0,.25)"` : `fill="none" stroke="#9aa3ad" stroke-dasharray="4 3"`} stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="6" fill="#d0d4d9"/>${
    t?.active ? `<circle class="mactive" cx="${cx}" cy="${cy}" r="25" fill="none" stroke="${SM.accent}" stroke-width="2.5"/>` : ""
  }`;
};

// The U1: a white enclosed tool changer, its front opening framed in black, the screen at the top right; four
// toolheads docked at the back of the top (their filament tubes rising above it), the one in use on the gantry, and
// the four spools hung on its sides (T0 and T1 at the left, T2 and T3 at the right) in their tools' colors.
const u1 = (o) => {
  const w = 214;
  const x = 200 - w / 2;
  const x2 = 200 + w / 2;
  const cx = 200;
  const top = 42;
  const th = 108;
  const bedTop = 180;
  const plateW = 140;
  // No tool data (a U1 through Moonraker): plain grey spools, all four heads docked but none told in use.
  const tools = Array.from({ length: 4 }, (_, i) => (o.tools ? o.tools[i] || null : { color: "#8b939c" }));
  // The tool on the gantry: the one in use, else T0 (its dock then stands empty, so four heads are drawn in all).
  const activeIdx = Math.max(0, tools.findIndex((t) => t?.active));
  const win = [x + 14, top + 34, w - 28, 210 - top - 34];
  const docks = tools.map((_, i) => cx - 57 + i * 38);
  // The four filament tubes, from above the top into each dock.
  const tubes = docks.map((dx, i) => `<path d="M${dx} ${top + 6} C${dx} ${top - 14} ${dx + (i - 1.5) * 4} ${top - 22} ${dx + (i - 1.5) * 6} ${top - 34}" fill="none" stroke="#9aa3ad" stroke-width="2.5" stroke-linecap="round"/>`).join("");
  const shell = `<rect x="${x}" y="${top}" width="${w}" height="${230 - top}" rx="9" fill="${SM.white}" stroke="${SM.whiteEdge}" stroke-width="1.5"/>`;
  const head = `${mScreen(x2 - 64, top + 8, 46, 20, o.status)}<text x="${x + 18}" y="${top + 22}" font-size="8" font-weight="700" fill="#5b636c">snapmaker</text>`;
  const spools = `${sideSpool(x - 4, 104, tools[0])}${sideSpool(x - 4, 168, tools[1])}${sideSpool(x2 + 4, 104, tools[2])}${sideSpool(x2 + 4, 168, tools[3])}`;
  const pts = { screen: [x2 - 41, top + 18], light: [x + 120, top + 18], head: [cx + 24, th + 22], bed: [cx - plateW / 2, bedTop + 4], win, crop: [x - 30, top - 36, w + 60, 234 - top + 36] };
  const feet = mFeet(x + 10, x2 - 10);
  const opening = `<rect x="${win[0] - 4}" y="${win[1] - 4}" width="${win[2] + 8}" height="${win[3] + 8}" rx="5" fill="none" stroke="${SM.black}" stroke-width="5"/>`;
  if (o.camera) return { svg: `${feet}${tubes}${shell}${head}${opening}${spools}`, pts };
  // A docked toolhead: a small block, its filament's color on its front; the dock of the tool in use stands empty.
  const dock = (dx, t, i) =>
    i === activeIdx
      ? `<rect x="${dx - 11}" y="${win[1] + 3}" width="22" height="17" rx="3" fill="none" stroke="#6b7280" stroke-dasharray="3 2"/>`
      : `<rect x="${dx - 11}" y="${win[1] + 3}" width="22" height="17" rx="3" fill="#2a2e33"/><rect x="${dx - 7}" y="${win[1] + 13}" width="14" height="4" rx="2" ${t?.color ? `style="fill:${esc(t.color)}"` : 'fill="#555b63"'}/>`;
  const color = tools[activeIdx]?.color;
  const inner = `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="3" fill="${o.light ? "#f7f1e2" : "#3a3f46"}"/>
    ${o.light ? `<rect class="mglow" x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="3" fill="url(#pcm-glow)"/>` : ""}
    <rect x="${win[0]}" y="${win[1] + 20}" width="${win[2]}" height="3" fill="#2a2e33"/>
    ${docks.map((dx, i) => dock(dx, tools[i], i)).join("")}
    <rect x="${x + 16}" y="${th - 8}" width="${w - 32}" height="7" rx="3" fill="${MC.rail}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop + 6}" width="${plateW}" height="10" rx="2" fill="${MC.carriage}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${SM.plate}" stroke="${SM.plateEdge}"/>
    ${o.part(cx, bedTop, 48)}${mToolhead(cx, th, true, { ...o, dual: false, accent: color || SM.accent })}`;
  return { svg: `${feet}${tubes}${shell}${inner}${opening}${head}${spools}`, pts };
};

export const SNAPMAKER_KINDS = new Set([...Object.keys(SNAP2), "artisan", "j1", "u1"]);

/** A Snapmaker model's drawing, in the stage's 400 × 240 box: { svg, pts }, as modelSvg. */
export const snapmakerSvg = (o, kind) => (SNAP2[kind] ? snap2(o, kind) : kind === "artisan" ? artisan(o) : kind === "j1" ? j1(o) : u1(o));
