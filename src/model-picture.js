// ---------------------------------------------------------------------------
// Model picture: each Bambu Lab printer drawn as it stands on the desk, the live data placed on it
// ---------------------------------------------------------------------------
import { esc } from "./helpers.js";
import { CREALITY_KINDS, crealitySvg } from "./creality-picture.js";
import { SNAPMAKER_KINDS, snapmakerSvg } from "./snapmaker-picture.js";

// The Bambu Lab model of a device (its registry model: "A1", "A1 Mini", "P1S", "X1C", "X1E", "H2D"…) → the drawing
// that looks like it, null for a model the card does not draw (the generic printer stays).
export const bambuModel = (model) => {
  const m = String(model ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (/^A1(MINI|M)$/.test(m)) return "a1mini";
  if (/^A1/.test(m)) return "a1";
  if (/^P1P/.test(m)) return "p1p";
  if (/^P[12]S/.test(m)) return "p1s";
  if (/^X[12]/.test(m)) return "x1";
  if (/^H[23]/.test(m)) return "h2d";
  return null;
};

// Open printers (no enclosure): an AMS Lite stands by them; the enclosed ones sit on an AMS.
export const OPEN_MODELS = new Set(["a1", "a1mini"]);

// Colors of the drawings: the printer keeps its own colors whatever the theme, as on the desk.
export const MC = {
  frame: "#2f343b",
  frameX1: "#1d2024",
  edge: "#41474f",
  body: "#e9ecef",
  bodyEdge: "#c6ccd3",
  rail: "#b6bcc4",
  plate: "#c7a35a",
  plateEdge: "#9b7c3f",
  carriage: "#8f969e",
  screen: "#0f1215",
  green: "#00ae42",
};

// The printer's screen with its text: the status (shrunk to fit the screen when it is long).
export const mScreen = (x, y, w, h, text) => {
  const size = Math.min(9, h * 0.55);
  const fit = String(text).length * size * 0.62 > w - 8 ? ` textLength="${w - 8}" lengthAdjust="spacingAndGlyphs"` : "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${MC.screen}" stroke="#555b63" stroke-width="1"/><text class="mscreen" x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" text-anchor="middle" font-size="${size}" font-weight="600" fill="#5ee39a"${fit}>${esc(text)}</text>`;
};
export const mFeet = (x1, x2) => `<rect x="${x1}" y="230" width="18" height="4" rx="2" fill="#1a1d21"/><rect x="${x2 - 18}" y="230" width="18" height="4" rx="2" fill="#1a1d21"/>`;

// The toolhead (Bambu Lab style): body, front cover with its fan, status strip, nozzle(s) and the glowing tip.
// `o.fan`: the part cooling fan in percent (its blades turn faster with it); `o.dual` / `o.active`: two nozzles, the one in
// use ("left" or "right") lit, the other one dimmed.
export const mToolhead = (cx, y, dark, o) => {
  const accent = o.accent || MC.green;
  const nozzles = o.dual ? [["left", cx - 8.5], ["right", cx + 8.5]] : [["", cx]];
  const fan = Number(o.fan) > 0 ? ` style="--mspin:${Math.round((60 / Math.min(100, Number(o.fan))) * 100) / 100}s"` : "";
  const blade = dark ? "#666" : "#9aa1a8";
  return `<g class="mhead"><rect x="${cx - 22}" y="${y}" width="44" height="48" rx="8" fill="${dark ? "#2a2e33" : MC.body}" stroke="${dark ? "#111" : MC.bodyEdge}" stroke-width="1.2"/>
    <rect x="${cx - 15}" y="${y + 8}" width="30" height="22" rx="5" fill="${dark ? "#1a1d21" : "#d4d9de"}"/>
    <circle class="mfan" cx="${cx}" cy="${y + 19}" r="6.5" fill="none" stroke="${dark ? "#555" : "#aab1b8"}" stroke-width="2"/>
    <g class="mblades${fan ? " on" : ""}"${fan}><path d="M${cx - 4.5} ${y + 19}h9M${cx} ${y + 14.5}v9" stroke="${blade}" stroke-width="1.6" stroke-linecap="round"/></g>
    ${dark ? `<circle cx="${cx + 12}" cy="${y + 38}" r="2" fill="${accent}"/>` : `<rect x="${cx - 6}" y="${y + 36}" width="12" height="3" rx="1.5" fill="${accent}"/>`}
    ${nozzles
      .map(([side, x]) => {
        const idle = o.dual && o.active && side !== o.active;
        return `<path d="M${x - 4} ${y + 48}h8l-4 8z" fill="#c9a24a"${idle ? ' opacity=".45"' : ""}/>${idle ? "" : `<circle class="mtip" cx="${x}" cy="${y + 56.5}" r="1.8" fill="#ff9f43"/>`}`;
      })
      .join("")}</g>`;
};

// The light: a warm cone under the toolhead (open printers), the chamber lit (enclosed ones).
export const mCone = (cx, top, bottom, spread) =>
  `<path class="mglow" d="M${cx - 9} ${top} L${cx - spread} ${bottom} L${cx + spread} ${bottom} L${cx + 9} ${top}Z" fill="url(#pcm-glow)"/>`;
const GLOW_DEF = `<radialGradient id="pcm-glow" cx="50%" cy="20%" r="75%"><stop offset="0" stop-color="#fff2b8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;

// Bed-slingers (A1, A1 mini): base with the screen, Z tower(s), X rail, the bed and the toolhead.
const slinger = (o, mini) => {
  const g = mini
    ? { cx: 214, th: 84, base: [106, 194], plate: [158, 116], screen: [228, 62], crop: [104, 44, 200, 192] }
    : { cx: 196, th: 78, base: [70, 260], plate: [118, 164], screen: [250, 66], crop: [68, 34, 264, 202] };
  const { cx, th } = g;
  const bedTop = 193;
  const win = mini ? [134, 52, 160, 140] : [96, 50, 208, 156];
  const towers = mini
    ? `<rect x="112" y="48" width="18" height="164" rx="4" fill="${MC.frame}"/>`
    : `<rect x="82" y="44" width="14" height="168" rx="3" fill="${MC.frame}"/><rect x="304" y="44" width="14" height="168" rx="3" fill="${MC.frame}"/><rect x="78" y="36" width="244" height="14" rx="6" fill="${MC.frame}"/>`;
  const rail = mini
    ? `<rect x="112" y="102" width="168" height="10" rx="4" fill="${MC.rail}"/><rect x="112" y="98" width="26" height="18" rx="4" fill="${MC.edge}"/>`
    : `<rect x="92" y="98" width="216" height="9" rx="3" fill="${MC.rail}"/>`;
  const base = `<rect x="${g.base[0]}" y="205" width="${g.base[1]}" height="27" rx="7" fill="${MC.frame}"/><rect x="${g.base[0]}" y="205" width="${g.base[1]}" height="4" rx="2" fill="${MC.edge}"/>${mScreen(
    g.screen[0],
    211,
    g.screen[1],
    16,
    o.status,
  )}`;
  const feet = mFeet(g.base[0] + 6, g.base[0] + g.base[1] - 6);
  const pts = { screen: [g.screen[0] + g.screen[1] / 2, 219], light: [cx - 40, th + 22], head: [cx + 24, th + 22], bed: [g.plate[0], bedTop + 4], win, crop: g.crop };
  if (o.camera) return { svg: `${feet}${towers}${base}`, pts };
  const inner = `${o.light ? mCone(cx, th + 50, bedTop + 1, mini ? 48 : 62) : ""}
    <rect x="${g.plate[0] - 6}" y="200" width="${g.plate[1] + 12}" height="7" rx="2" fill="${MC.carriage}"/>
    <rect x="${g.plate[0]}" y="${bedTop}" width="${g.plate[1]}" height="8" rx="2" fill="${MC.plate}" stroke="${MC.plateEdge}"/>
    ${o.part(cx, bedTop, mini ? 44 : 52)}${mToolhead(cx, th, false, { ...o, dual: false })}`;
  return { svg: `${feet}${towers}${rail}${inner}${base}`, pts };
};

// Cube printers: open frame (P1P), enclosed with a glass door (P1S, X1 in black, H2D wider with two nozzles).
const cube = (o, kind) => {
  const enclosed = kind !== "p1p";
  const dark = kind === "x1";
  const wide = kind === "h2d";
  const dual = o.dual ?? wide;
  const w = wide ? 260 : 200;
  const x = 200 - w / 2;
  const x2 = 200 + w / 2;
  const cx = 200;
  const th = 54;
  const bedTop = 166;
  const fr = dark ? MC.frameX1 : MC.frame;
  const sw = dark || wide ? 82 : 66;
  const sh = dark || wide ? 20 : 16;
  const win = [x + 12, 34, w - 24, 160];
  const plateW = wide ? 180 : 140;
  const inside = o.light ? "#f7f1e2" : dark ? "#3a3f46" : "#59616a";
  const body = enclosed
    ? `<rect x="${x}" y="22" width="${w}" height="190" rx="8" fill="${fr}"/>`
    : `<rect x="${x + 16}" y="30" width="${w - 32}" height="170" rx="2" fill="none" stroke="#8b939c" stroke-width="5"/>`;
  const posts = `<rect x="${x}" y="22" width="12" height="190" rx="3" fill="${fr}"/><rect x="${x2 - 12}" y="22" width="12" height="190" rx="3" fill="${fr}"/><rect x="${x}" y="22" width="${w}" height="12" rx="4" fill="${fr}"/>`;
  // The glass door, closed; open (door sensor), it swings out on its right hinge, seen edge-on beside the frame.
  const glass = (lit) =>
    o.door
      ? `<path class="mdoor" d="M${x2 - 2} 32 L${x2 + 34} 44 L${x2 + 34} 186 L${x2 - 2} 196Z" fill="rgba(120,150,175,.3)" stroke="${fr}" stroke-width="4" stroke-linejoin="round"/>${
          dark ? `<rect x="${x2 + 26}" y="96" width="3" height="40" rx="1.5" fill="#6b7280"/>` : ""
        }`
      : `<rect x="${win[0]}" y="34" width="${win[2]}" height="160" rx="4" fill="${lit ? "rgba(255,240,200,.14)" : "rgba(120,150,175,.32)"}" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/><path d="M${x + 26} 46 l26 0 l-34 60 l-12 0z" fill="#fff" opacity=".1"/>${
          dark ? `<rect x="${x2 - 22}" y="90" width="4" height="46" rx="2" fill="#6b7280"/>` : ""
        }`;
  // The top cover, open: lifted at the back, its glass seen from the front.
  const lid = o.topCover ? `<path class="mlid" d="M${x + 6} 22 L${x + 22} 4 L${x2 - 22} 4 L${x2 - 6} 22Z" fill="rgba(120,150,175,.32)" stroke="${fr}" stroke-width="3" stroke-linejoin="round"/>` : "";
  const base = `<rect x="${x}" y="196" width="${w}" height="36" rx="7" fill="${fr}"/><rect x="${x}" y="196" width="${w}" height="4" rx="2" fill="${dark ? "#2b2f34" : MC.edge}"/>${mScreen(
    x + 12,
    204,
    sw,
    sh,
    o.status,
  )}<circle cx="${x2 - 18}" cy="214" r="3" fill="${o.light ? "#ffd65a" : "#555b63"}"/>`;
  const pts = { screen: [x + 12 + sw / 2, 214], light: [x2 - 30, 40], head: [cx + 24, th + 22], bed: [cx - plateW / 2, bedTop + 4], win, crop: [x - 2, o.topCover ? 2 : 20, w + (o.door ? 40 : 4), o.topCover ? 234 : 216] };
  const feet = mFeet(x + 8, x2 - 8);
  if (o.camera) return { svg: `${feet}${lid}${enclosed ? body : posts}${base}${enclosed && o.door ? glass(false) : ""}`, pts };
  const inner = `${enclosed ? `<rect x="${win[0]}" y="34" width="${win[2]}" height="160" rx="4" fill="${inside}"/>` : ""}
    ${o.light ? (enclosed ? `<rect class="mglow" x="${win[0]}" y="34" width="${win[2]}" height="160" rx="4" fill="url(#pcm-glow)"/>` : mCone(cx, th + 50, bedTop + 1, 64)) : ""}
    <rect x="${x + 14}" y="44" width="${w - 28}" height="7" rx="3" fill="${MC.rail}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${MC.plate}" stroke="${MC.plateEdge}"/>
    <rect x="${cx - 60}" y="174" width="120" height="5" rx="2" fill="${MC.carriage}"/>
    ${o.part(cx, bedTop, 50)}${mToolhead(cx, th, dark, { ...o, dual })}`;
  return { svg: `${feet}${lid}${enclosed ? body : ""}${inner}${enclosed ? glass(o.light) : posts}${base}`, pts };
};

/**
 * The drawing of a model, in the stage's 400 × 240 box (the printer on the bench line, y 232): { svg, pts } — pts
 * are where the live data goes (screen, light, toolhead, bed), the window the camera shows through (`win`: x, y, w, h)
 * and the printer's bounds (`crop`, for the banner). `o`: status (screen text), light (on), camera (the inside left
 * out for the live view) and part(cx, bedTop, size) → the print on the bed.
 */
export const modelSvg = (kind, o) => {
  if (CREALITY_KINDS.has(kind)) return crealitySvg(o, kind);
  if (SNAPMAKER_KINDS.has(kind)) return snapmakerSvg(o, kind);
  return kind === "a1" || kind === "a1mini" ? slinger(o, kind === "a1mini") : cube(o, kind);
};

// The print on the bed: the job's preview (cover image) filled up to the progress, else a drawn block in the filament's
// color, as high as the progress. Nothing outside a job.
export const modelPart = ({ cover, done, color }) => (cx, bedTop, size) => {
  if (done === null) return "";
  const cut = Math.round((bedTop - size * done) * 10) / 10;
  if (cover) {
    const box = `x="${cx - size / 2}" y="${bedTop - size}" width="${size}" height="${size}" preserveAspectRatio="xMidYMax meet" href="${esc(cover)}"`;
    return `<image class="mpart todo" ${box}/>${done > 0 ? `<image class="mpart" ${box} clip-path="url(#pcm-cut)"/>` : ""}<defs><clipPath id="pcm-cut"><rect x="0" y="${cut}" width="400" height="${bedTop - cut + 1}"/></clipPath></defs>${
      done > 0 && done < 1 ? `<rect class="mlevel" x="${cx - size / 2 - 3}" y="${cut - 0.8}" width="${size + 6}" height="1.6" rx=".8"/>` : ""
    }`;
  }
  if (done <= 0) return "";
  const s = size * 0.8;
  const h = Math.max(2, Math.round(s * 0.75 * done * 10) / 10);
  const top = bedTop - h - s * 0.14;
  const c = esc(color);
  return `<g class="mblock"><path d="M${cx - s / 2} ${top + s * 0.14} L${cx} ${top + s * 0.28} L${cx} ${bedTop + s * 0.14 - 0.5} L${cx - s / 2} ${bedTop - 0.5}Z" style="fill:${c}"/>
    <path d="M${cx + s / 2} ${top + s * 0.14} L${cx} ${top + s * 0.28} L${cx} ${bedTop + s * 0.14 - 0.5} L${cx + s / 2} ${bedTop - 0.5}Z" style="fill:${c};filter:brightness(.8)"/>
    <path d="M${cx} ${top} L${cx + s / 2} ${top + s * 0.14} L${cx} ${top + s * 0.28} L${cx - s / 2} ${top + s * 0.14}Z" style="fill:${c};filter:brightness(1.18)"/>${
      done < 1 ? `<path class="mlevel-top" d="M${cx} ${top} L${cx + s / 2} ${top + s * 0.14} L${cx} ${top + s * 0.28} L${cx - s / 2} ${top + s * 0.14}Z"/>` : ""
    }</g>`;
};

// The AMS under the printer (y 246–312): an AMS Lite's open spool holders, or an AMS box with its window; the slot in
// use outlined in the brand's green, the external spool at the right. `slots`: [{ color (null: empty), label,
// active }].
// A filament's fill: its color, or vertical bands of its colors (multi-color filament, `colors`), as a gradient.
const fillOf = (t, id) => {
  if (!t.colors || t.colors.length < 2) return { fill: esc(t.color), defs: "" };
  const n = t.colors.length;
  const stops = t.colors.map((c, i) => `<stop offset="${Math.round((i * 1000) / n) / 10}%" stop-color="${esc(c)}"/><stop offset="${Math.round(((i + 1) * 1000) / n) / 10}%" stop-color="${esc(c)}"/>`).join("");
  return { fill: `url(#${id})`, defs: `<linearGradient id="${id}">${stops}</linearGradient>` };
};

export const amsRowSvg = (lite, slots, ext, extra = {}) => {
  const sw = 46;
  const gap = 12;
  const total = slots.length * sw + (slots.length - 1) * gap;
  const x0 = 170 - total / 2;
  let out = lite
    ? `<rect x="${x0 - 14}" y="300" width="${total + 28}" height="10" rx="4" fill="${MC.frame}"/>`
    : `<rect x="${x0 - 14}" y="248" width="${total + 28}" height="64" rx="8" fill="${MC.frame}"/><rect x="${x0 - 6}" y="254" width="${total + 12}" height="44" rx="4" fill="${extra.drying ? "rgba(255,170,90,.35)" : "rgba(120,150,175,.28)"}"/>`;
  // Drying (AMS 2 Pro, AMS HT): warm window, heat rising from the unit.
  if (extra.drying) {
    out += `<g class="mdry">${[0.25, 0.5, 0.75].map((f) => `<path d="M${Math.round(x0 + total * f)} 246c3-3-3-6 0-9s-3-6 0-9" fill="none" stroke="#ff9f43" stroke-width="2" stroke-linecap="round"/>`).join("")}</g>`;
  }
  slots.forEach((t, i) => {
    const x = x0 + i * (sw + gap);
    const h = lite ? 30 : 40;
    const lines = t.color ? [8, 16, 24, 32, 40].map((d) => `M${x + d} 258v${h - 4}`).join("") : "";
    const f = t.color ? fillOf(t, `pcm-mc${i}`) : { fill: "none", defs: "" };
    out += `${f.defs ? `<defs>${f.defs}</defs>` : ""}${lite ? `<rect x="${x + sw / 2 - 2}" y="282" width="4" height="20" fill="${MC.edge}"/>` : ""}
      <rect x="${x}" y="256" width="${sw}" height="${h}" rx="${lite ? 15 : 6}" style="fill:${f.fill}" stroke="${t.color ? "rgba(0,0,0,.25)" : "#9aa3ad"}" stroke-width="1.5"${t.color ? "" : ' stroke-dasharray="4 3"'}/>
      ${lines ? `<path class="${t.active ? "mwind" : ""}" d="${lines}" stroke="rgba(0,0,0,.12)"/>` : ""}
      ${t.active ? `<rect class="mactive" x="${x - 4}" y="252" width="${sw + 8}" height="${h + 8}" rx="${lite ? 19 : 9}" fill="none" stroke="${MC.green}" stroke-width="2.5"/>` : ""}
      <text x="${x + sw / 2}" y="${lite ? 275 : 280}" text-anchor="middle" font-size="10" font-weight="700" fill="${t.color ? (t.dark ? "#fff" : "#222") : "#9aa3ad"}">${esc(t.label)}</text>`;
  });
  // More units than the one drawn: their count under it.
  // In the unit's dark frame (an AMS Lite's base bar), readable on the bench by day and by night.
  if (extra.more) out += `<text x="${x0 + total + 8}" y="${lite ? 308 : 307}" text-anchor="end" font-size="${lite ? 8 : 9}" font-weight="700" fill="#e6e9ee">+${extra.more}</text>`;
  if (ext) {
    const ex = x0 + total + 34;
    out += `<rect x="${ex}" y="258" width="36" height="36" rx="18" style="fill:${ext.color ? esc(ext.color) : "none"}" stroke="${ext.color ? "rgba(0,0,0,.25)" : "#9aa3ad"}"${ext.color ? "" : ' stroke-dasharray="4 3"'}/><circle cx="${ex + 18}" cy="276" r="6" fill="#d0d4d9"/>${
      ext.active ? `<circle class="mactive" cx="${ex + 18}" cy="276" r="22" fill="none" stroke="${MC.green}" stroke-width="2.5"/>` : ""
    }`;
  }
  return out;
};

// The wall and the bench behind the printer, day or night.
export const stageSceneSvg = (night, h) =>
  `<rect width="400" height="${h}" fill="${night ? "#3a3a47" : "#f1ece4"}"/><rect y="232" width="400" height="${h - 232}" fill="${night ? "#4a4036" : "#e6d6bd"}"/><rect y="232" width="400" height="5" fill="${night ? "#5a4c3c" : "#c9a77a"}"/>`;

// The whole stage drawing: scene, AMS, printer. The light's gradient and the part's clip path have fixed ids (one stage
// per card, in its own shadow root).
export const modelStageSvg = (kind, o, ams, night) => {
  const h = ams ? 320 : 240;
  const m = modelSvg(kind, o);
  return {
    h,
    pts: m.pts,
    svg: `<svg class="mscene" viewBox="0 0 400 ${h}" aria-hidden="true" focusable="false" font-family="Roboto, Arial, sans-serif"><defs>${GLOW_DEF}</defs>${stageSceneSvg(night, h)}${ams ? amsRowSvg(ams.lite, ams.slots, ams.ext, ams) : ""}${m.svg}</svg>`,
  };
};

// The model on the header's bench: the same drawing (no data on it), cropped to the printer, standing at the right of
// the banner's 200 × 80 scene like the generic printer.
export const bannerModelSvg = (kind, o) => {
  const m = modelSvg(kind, o);
  const [x, y, w, h] = m.pts.crop;
  return `<svg class="printer mprinter" x="120" y="6" width="76" height="74" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMaxYMax meet"><defs>${GLOW_DEF.replace('id="pcm-glow"', 'id="pcm-glow-b"')}</defs>${m.svg.replaceAll("url(#pcm-glow)", "url(#pcm-glow-b)")}</svg>`;
};
