// ---------------------------------------------------------------------------
// Creality picture: each Creality printer drawn as it stands on the desk, the live data placed on it
// ---------------------------------------------------------------------------
import { MC, mCone, mFeet, mScreen, mToolhead } from "./model-picture.js";

// The Creality model of a device (its registry model: "K1C", "CR-K1 Max", "K1 SE", "K2 Plus", "Ender-3 V3 KE",
// "Creality Hi", or the board code "F008"…) → the drawing that looks like it, null for a model the card does not
// draw (the generic printer stays).
export const crealityModel = (model) => {
  const m = String(model ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (/K1MAX/.test(m)) return "k1max";
  if (/K1SE/.test(m)) return "k1se";
  if (/K1C/.test(m)) return "k1c";
  if (/K1/.test(m)) return "k1";
  if (/K2PLUS|F008/.test(m)) return "k2plus";
  if (/K2PRO|F012/.test(m)) return "k2pro";
  if (/K2|F021/.test(m)) return "k2";
  if (/ENDER3V3PLUS|F002/.test(m)) return "e3v3plus";
  if (/ENDER3V3KE|F005/.test(m)) return "e3v3ke";
  if (/ENDER3V3|F001/.test(m)) return "e3v3";
  if (/^(CREALITY)?HI(COMBO)?$|F018/.test(m)) return "hi";
  return null;
};

// Colors of the Creality drawings (kept whatever the theme, as on the desk).
const CR = {
  green: "#5fb32e",
  k1: "#2a2d32",
  k1c: "#1b1d20",
  k2: "#3d4249",
  k2Trim: "#9aa1a9",
  ender: "#25282c",
  hiTop: "#c9ced4",
  plate: "#4d535b",
  plateEdge: "#33383e",
  glass: "rgba(130,160,185,.3)",
};

// Enclosed cubes: the K1 family (rounded black body, glass lid, screen at the bottom left), the K2 family (taller, gunmetal,
// a trimmed glass door with its handle, the screen at the bottom right). The K1 Max carries its lidar beside the nozzle.
const ENCLOSED = {
  k1: { w: 196, top: 30, frame: CR.k1, family: "k1" },
  k1c: { w: 196, top: 30, frame: CR.k1c, family: "k1" },
  k1max: { w: 236, top: 20, frame: CR.k1, family: "k1", lidar: true },
  k1se: { w: 196, top: 30, frame: CR.k1, family: "k1", open: true },
  k2: { w: 222, top: 18, frame: CR.k2, family: "k2" },
  k2pro: { w: 242, top: 12, frame: CR.k2, family: "k2" },
  k2plus: { w: 266, top: 6, frame: CR.k2, family: "k2" },
};

// Bed-slingers: the Ender-3 V3 family (black gantry, screen on the right of the base, a spool on the top bar) and the
// Hi (silver top bar, screen at the left).
const SLINGERS = {
  e3v3: { base: 212, h: 158, screen: "right" },
  e3v3ke: { base: 224, h: 166, screen: "right", spool: true },
  e3v3plus: { base: 264, h: 178, screen: "right", spool: true },
  hi: { base: 238, h: 174, screen: "left", hi: true },
};

// The same shapes for the other brands drawn by the card: Elegoo (Centauri Carbon enclosed, Neptune 4 bed-slingers),
// Anycubic (Kobra S1 enclosed, Kobra 2 / 3 bed-slingers) and Dremel (3D20, 3D40, 3D45: rounded enclosed boxes). Each
// keeps its own colors and mark, and the toolhead's light in the brand's accent.
const dotMark = (color) => (cx, y) => `<rect x="${cx - 6}" y="${y}" width="12" height="12" rx="3" fill="${color}"/><rect x="${cx - 2}" y="${y + 3}" width="4" height="6" rx="1" fill="#fff"/>`;
const chevronMark = (color) => (cx, y) => `<path d="M${cx - 7} ${y + 12} L${cx} ${y} L${cx + 7} ${y + 12} L${cx + 3.5} ${y + 12} L${cx} ${y + 6} L${cx - 3.5} ${y + 12}Z" fill="${color}"/>`;
const EL = { accent: "#1f7ae0", mark: dotMark("#1f7ae0") };
const AC = { accent: "#3a6fd8", mark: chevronMark("#3a6fd8") };
const DR = { accent: "#ef7d00", mark: dotMark("#ef7d00") };
Object.assign(ENCLOSED, {
  centauri: { w: 222, top: 18, frame: "#1c1e21", family: "k2", trim: "#5a6068", plate: "#2f3338", ...EL },
  kobras1: { w: 226, top: 16, frame: "#2b2e33", family: "k2", trim: "#7d8590", ...AC },
  dremel3d45: { w: 214, top: 22, frame: "#3b3f45", family: "k1", noLid: true, ...DR },
  dremel3d40: { w: 214, top: 22, frame: "#d9dde1", family: "k1", noLid: true, ...DR },
  dremel3d20: { w: 196, top: 30, frame: "#d9dde1", family: "k1", noLid: true, ...DR },
});
Object.assign(SLINGERS, {
  neptune4: { base: 224, h: 168, screen: "right", spool: true, frame: "#2a2d31", ...EL },
  neptune4max: { base: 276, h: 190, screen: "right", spool: true, frame: "#2a2d31", ...EL },
  kobra3: { base: 228, h: 166, screen: "right", frame: "#30343a", topBar: "#4a5058", ...AC },
  kobra3max: { base: 276, h: 190, screen: "right", frame: "#30343a", topBar: "#4a5058", ...AC },
  kobra2: { base: 224, h: 162, screen: "right", spool: true, frame: "#30343a", ...AC },
});

// The Elegoo, Anycubic and Dremel model of a device (its registry model or name) → the drawing that looks like it,
// null for a model the card does not draw (resin printers among them: the generic printer stays).
const modelText = (model) => String(model ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const elegooModel = (model) => {
  const m = modelText(model);
  if (/CENTAURI/.test(m)) return "centauri";
  if (/NEPTUNE4(MAX|PLUS)/.test(m)) return "neptune4max";
  if (/NEPTUNE/.test(m)) return "neptune4";
  return null;
};
export const anycubicModel = (model) => {
  const m = modelText(model);
  if (/KOBRAS1/.test(m)) return "kobras1";
  if (/KOBRA3MAX/.test(m)) return "kobra3max";
  if (/KOBRA3/.test(m)) return "kobra3";
  if (/KOBRA/.test(m)) return "kobra2";
  return null;
};
export const dremelModel = (model) => {
  const m = modelText(model);
  if (/3D45/.test(m)) return "dremel3d45";
  if (/3D40/.test(m)) return "dremel3d40";
  if (/3D20/.test(m)) return "dremel3d20";
  return null;
};

export const CREALITY_KINDS = new Set([...Object.keys(ENCLOSED), ...Object.keys(SLINGERS)]);

// Creality's mark on the base: a green arrowhead.
const crMark = (cx, y) => `<path d="M${cx - 6} ${y + 12} L${cx} ${y} L${cx + 6} ${y + 12} L${cx} ${y + 8}Z" fill="${CR.green}"/>`;

// The K1 Max's lidar, carried beside the toolhead (inside its group, so it travels with it).
const withLidar = (head, cx, th) => head.replace(/<\/g>$/, `<rect x="${cx + 22}" y="${th + 14}" width="11" height="18" rx="2" fill="#15171a"/><circle cx="${cx + 27.5}" cy="${th + 20}" r="2" fill="#e5484d"/></g>`);

const crCube = (o, kind) => {
  const k = ENCLOSED[kind];
  const { w, top, frame } = k;
  const accent = k.accent || CR.green;
  const trim = k.trim || CR.k2Trim;
  const plate = k.plate || CR.plate;
  const mark = k.mark || crMark;
  const x = 200 - w / 2;
  const x2 = 200 + w / 2;
  const cx = 200;
  const k2 = k.family === "k2";
  const rail = top + 20;
  const th = top + 28;
  const bedTop = 172;
  const plateW = Math.round(w * 0.66);
  const win = [x + 10, top + 10, w - 20, 196 - top - 16];
  const sw = k2 ? 70 : 58;
  const sx = k2 ? x2 - 14 - sw : x + 14;
  const shell = k.open
    ? `<rect x="${x}" y="${top}" width="12" height="${200 - top}" rx="3" fill="${frame}"/><rect x="${x2 - 12}" y="${top}" width="12" height="${200 - top}" rx="3" fill="${frame}"/><rect x="${x}" y="${top}" width="${w}" height="12" rx="5" fill="${frame}"/>`
    : `<rect x="${x}" y="${top}" width="${w}" height="${230 - top}" rx="${k2 ? 8 : 14}" fill="${frame}"/>`;
  // The K1's glass lid, a pane over the body.
  const lid = !k.open && !k2 && !k.noLid ? `<rect x="${x + 10}" y="${top - 5}" width="${w - 20}" height="7" rx="3" fill="${CR.glass}" stroke="${frame}" stroke-width="1.5"/>` : "";
  const glass = (lit) =>
    `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="${k2 ? 3 : 8}" fill="${lit ? "rgba(255,240,200,.14)" : CR.glass}" stroke="${k2 ? trim : "rgba(255,255,255,.3)"}" stroke-width="${k2 ? 2.5 : 1.5}"/><path d="M${x + 24} ${top + 22} l24 0 l-32 58 l-11 0z" fill="#fff" opacity=".1"/>${
      k2 ? `<rect x="${x2 - 22}" y="${top + 70}" width="4" height="54" rx="2" fill="${trim}"/>` : ""
    }`;
  const base = `${k.open ? `<rect x="${x}" y="196" width="${w}" height="34" rx="8" fill="${frame}"/>` : ""}<rect x="${x}" y="196" width="${w}" height="3" fill="${k2 ? "#545a62" : "#3a3f46"}"/>${mScreen(sx, 205, sw, k2 ? 18 : 16, o.status)}${mark(k2 ? x + 24 : cx, 208)}`;
  const pts = { screen: [sx + sw / 2, 214], light: [x2 - 30, top + 18], head: [cx + 24, th + 22], bed: [cx - plateW / 2, bedTop + 4], win, crop: [x - 2, top - 8, w + 4, 238 - top] };
  const feet = mFeet(x + 10, x2 - 10);
  if (o.camera) return { svg: `${feet}${lid}${shell}${base}`, pts };
  const inside = o.light ? "#f7f1e2" : k2 ? "#5a6169" : "#4a5058";
  let head = mToolhead(cx, th, true, { ...o, dual: false, accent });
  if (k.lidar) head = withLidar(head, cx, th);
  const inner = `${k.open ? "" : `<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="${k2 ? 3 : 8}" fill="${inside}"/>`}
    ${o.light ? (k.open ? mCone(cx, th + 50, bedTop + 1, 64) : `<rect class="mglow" x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="${k2 ? 3 : 8}" fill="url(#pcm-glow)"/>`) : ""}
    <rect x="${x + 14}" y="${rail}" width="${w - 28}" height="7" rx="3" fill="${MC.rail}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${plate}" stroke="${CR.plateEdge}"/>
    <rect x="${cx - plateW / 2 + 16}" y="180" width="${plateW - 32}" height="5" rx="2" fill="${MC.carriage}"/>
    ${o.part(cx, bedTop, 50)}${head}`;
  return { svg: k.open ? `${feet}${inner}${shell}${base}` : `${feet}${lid}${shell}${inner}${glass(o.light)}${base}`, pts };
};

const crSlinger = (o, kind) => {
  const k = SLINGERS[kind];
  const body = k.frame || CR.ender;
  const accent = k.accent || CR.green;
  const mark = k.mark || crMark;
  const bx = 200 - k.base / 2;
  const bx2 = 200 + k.base / 2;
  const cx = 200;
  const top = 206 - k.h;
  const th = top + 34;
  const bedTop = 193;
  const plateW = Math.round(k.base * 0.62);
  const win = [bx + 30, top + 12, k.base - 60, bedTop - top - 8];
  const sw = 58;
  const sx = k.screen === "right" ? bx2 - 12 - sw : bx + 12;
  const gantry = `<rect x="${bx + 14}" y="${top}" width="14" height="${210 - top}" rx="3" fill="${body}"/><rect x="${bx2 - 28}" y="${top}" width="14" height="${210 - top}" rx="3" fill="${body}"/>
    <rect x="${bx + 10}" y="${top - 4}" width="${k.base - 20}" height="13" rx="5" fill="${k.hi ? CR.hiTop : k.topBar || body}"/>`;
  // The spool on its holder on the top bar.
  const spool = k.spool
    ? `<rect x="${cx + 34}" y="${top - 24}" width="38" height="20" rx="4" fill="#5b636c"/><rect x="${cx + 38}" y="${top - 22}" width="30" height="16" rx="3" fill="#8b939c"/><rect x="${cx + 50}" y="${top - 6}" width="6" height="4" fill="${body}"/>`
    : "";
  const base = `<rect x="${bx}" y="204" width="${k.base}" height="26" rx="6" fill="${body}"/><rect x="${bx}" y="204" width="${k.base}" height="3" rx="1.5" fill="#3a3f46"/>${mScreen(sx, 210, sw, 16, o.status)}${mark(
    k.screen === "right" ? bx + 26 : bx2 - 26,
    211,
  )}`;
  const pts = { screen: [sx + sw / 2, 218], light: [cx - 40, th + 22], head: [cx + 24, th + 22], bed: [cx - plateW / 2, bedTop + 4], win, crop: [bx - 2, top - (k.spool ? 28 : 10), k.base + 4, 236 - top + (k.spool ? 28 : 10)] };
  const feet = mFeet(bx + 6, bx2 - 6);
  if (o.camera) return { svg: `${feet}${spool}${gantry}${base}`, pts };
  const inner = `${o.light ? mCone(cx, th + 50, bedTop + 1, 62) : ""}
    <rect x="${bx + 24}" y="${top + 52}" width="${k.base - 48}" height="9" rx="3" fill="${MC.rail}"/>
    <rect x="${cx - plateW / 2 - 6}" y="200" width="${plateW + 12}" height="6" rx="2" fill="${MC.carriage}"/>
    <rect x="${cx - plateW / 2}" y="${bedTop}" width="${plateW}" height="8" rx="2" fill="${k.plate || CR.plate}" stroke="${CR.plateEdge}"/>
    ${o.part(cx, bedTop, 50)}${mToolhead(cx, th, true, { ...o, dual: false, accent })}`;
  return { svg: `${feet}${spool}${gantry}${inner}${base}`, pts };
};

/** A Creality model's drawing, in the stage's 400 × 240 box: { svg, pts }, as modelSvg. */
export const crealitySvg = (o, kind) => (SLINGERS[kind] ? crSlinger(o, kind) : crCube(o, kind));
