// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
import { ICONS } from "./core.js";
import { brandOf, CREALITY_SPEEDS, DEFAULT_COLLAPSED, FANS, JOB_PHASES, PHASE_CLASS, RING_ANIM, SECTIONS } from "./integrations.js";
import { ago, clamp, energyPrice, esc, filamentColor, fmtClock, fmtHours, fmtNum, fmtTemp, fmtUnit, hoursOf, intlLocale, num, pretty, svgIcon, t, temperatureTone, valid } from "./helpers.js";
import { findPrinter, phaseOf, resolve, trayState } from "./registry-based-resolution.js";
import { BADGES, printerSvg, ringSvg, spoolSvg } from "./printer-picture.js";
import { bannerPrinterSvg, isNight, workshopSvg } from "./header-illustration.js";
import { bambuModel, bannerModelSvg, modelPart, modelStageSvg, OPEN_MODELS } from "./model-picture.js";
import { anycubicModel, crealityModel, dremelModel, elegooModel } from "./creality-picture.js";
import { snapmakerModel } from "./snapmaker-picture.js";
import { rcMorph } from "./in-place-redraw.js";

export const BASE_STYLE = `
  :host { --pc-accent: #00ae42; --pc-ok: var(--success-color, #43a047); --pc-warn: var(--warning-color, #ffa600);
          --pc-crit: var(--error-color, #db4437); --pc-idle: var(--secondary-text-color, #9e9e9e); --pc-active: var(--info-color, #039be5);
          /* Text in a state or brand color is mixed with the text color so that it reads at 4.5:1 at least. */
          --pc-accent-text: color-mix(in srgb, var(--pc-accent) 50%, var(--primary-text-color)); }
  ha-card { overflow: hidden; container: pc-card / inline-size; }
  /* Natural width in a parent that sizes to its content, without a minimum (see ha-vacuum-card). */
  :host { display: block; min-width: 0; --pc-natural-width: 380px; }
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, var(--pc-natural-width)); height: 0; }
  .icon { width: 18px; height: 18px; fill: currentColor; flex: none; }
  .muted { color: var(--secondary-text-color); }
  .clickable { cursor: pointer; }
  [role="button"]:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 2px; border-radius: 4px; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
  .ok { --c: var(--pc-ok); } .warn { --c: var(--pc-warn); } .crit { --c: var(--pc-crit); } .idle { --c: var(--pc-idle); } .active { --c: var(--pc-active); }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--c, var(--pc-ok)); flex: none; display: inline-block; }
  .chip { display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; white-space: nowrap;
          background: color-mix(in srgb, var(--c, var(--pc-ok)) 15%, transparent); color: color-mix(in srgb, var(--c, var(--pc-ok)) 50%, var(--primary-text-color));
          flex: 0 1 auto; min-width: 0; max-width: 50%; overflow: hidden; box-sizing: border-box; }
  .chip-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar { height: 4px; border-radius: 3px; background: var(--divider-color, rgba(127,127,127,.25)); overflow: hidden; }
  .bar > div { height: 100%; border-radius: 3px; background: var(--c, var(--pc-ok)); transition: width .6s ease; }
  .header { display: flex; align-items: center; gap: 10px; padding: 12px 12px 0; }
  .logo { width: 40px; height: 40px; object-fit: contain; flex: none; }
  .logo-link { display: flex; flex: none; }
  .type-icon { position: relative; width: 40px; height: 40px; border-radius: 50%; align-items: center; justify-content: center;
               --pc-tint: var(--c, var(--pc-accent)); background: color-mix(in srgb, var(--pc-tint) 16%, transparent); transition: background-color .3s ease; }
  .type-icon .icon.type { width: 24px; height: 24px; fill: var(--pc-accent); transition: fill .3s ease; }
  .type-icon:is(.ok, .warn, .crit, .idle, .active) .icon.type { fill: color-mix(in srgb, var(--pc-tint) 60%, var(--primary-text-color)); }
  /* The brand logos are drawn for a light background: their badge stays white on the dark theme too. */
  .type-icon .logo { position: absolute; right: -4px; bottom: -4px; width: 18px; height: 18px; border-radius: 5px; box-sizing: border-box; padding: 1px;
                     background: #fff;
                     box-shadow: 0 0 0 1px var(--divider-color, rgba(0,0,0,.12)), 0 0 0 3px var(--card-background-color, #fff); }
  .titles { flex: 1 1 0; min-width: 5ch; font-size: 16px; }
  /* The status pill right after the title, its whole label on one line, while the title stays whole beside it
     (measured by the card, see _fitPill); otherwise on its own line under a one-line subtitle, and with its dot alone
     when even that does not fit the header. */
  .tline { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .tline > .name { flex: 0 1 auto; min-width: 0; }
  .tline > .chip { flex: none; max-width: none; }
  .tline > .chip .chip-text { white-space: nowrap; overflow: visible; }
  .titles.below { display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; }
  .titles.below > .tline { display: contents; }
  .titles.below > .tline > .chip { order: 3; justify-self: start; align-self: start; margin-top: 3px; }
  .titles.below > .sub { order: 2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .titles.dot-only > .tline { display: flex; }
  .titles.dot-only > .tline > .chip { order: 0; margin-top: 0; align-self: center; padding: 4px; }
  .titles.dot-only > .tline > .chip .chip-text { display: none; }
  :host([hide-title]) .titles .name, :host([hide-subtitle]) .titles > .sub { display: none; }
  .name { font-size: 16px; font-weight: 500; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sub { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .warning { padding: 16px; color: color-mix(in srgb, var(--pc-warn) 50%, var(--primary-text-color)); }
  .info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
  .line { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--secondary-text-color); min-width: 0; }
  .line span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .line .icon { width: 16px; height: 16px; }
  .alert-line { display: flex; align-items: center; gap: 6px; font-size: 13px; color: color-mix(in srgb, var(--pc-crit) 50%, var(--primary-text-color)); }
  .alert-line .icon { width: 16px; height: 16px; color: var(--pc-crit); }
  .alert-line span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* No filled button (ha-* charter): an outline on a see-through face, the accent color for the main or active one; the
     padding is 1 px less than before the outline, so the buttons keep their size. */
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font: inherit; font-size: 13px;
         font-weight: 500; padding: 5px 11px; border-radius: 18px; box-sizing: border-box; background: transparent;
         border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent);
         color: var(--primary-text-color); min-width: 0; }
  .btn span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .btn:not(:disabled):hover { background: color-mix(in srgb, var(--pc-accent) 8%, transparent); border-color: color-mix(in srgb, var(--pc-accent) 40%, transparent); }
  .btn.primary, .btn.on { border-color: color-mix(in srgb, var(--pc-accent) 60%, transparent); color: var(--pc-accent-text); }
  .btn.primary .icon, .btn.on .icon { color: var(--pc-accent); }
  .btn.danger .icon { color: var(--pc-crit); }
  /* A destructive confirmation (stop, power off, skip): the outline and text in red, as in the other ha-* cards. */
  .modal .btn.danger { border-color: color-mix(in srgb, var(--pc-crit) 60%, transparent); color: color-mix(in srgb, var(--pc-crit) 40%, var(--primary-text-color, #212121)); }
  .modal .btn.danger:not(:disabled):hover { background: color-mix(in srgb, var(--pc-crit) 8%, transparent); border-color: color-mix(in srgb, var(--pc-crit) 60%, transparent); }
  .btn .icon { width: 18px; height: 18px; }
  .btn:disabled { opacity: .45; cursor: default; }
  .btn:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 2px; }
  .zoom { all: unset; flex: none; cursor: pointer; width: 24px; height: 24px; margin: -4px -4px -4px 0; border-radius: 50%;
          display: grid; place-items: center; color: var(--secondary-text-color); }
  .zoom .icon { width: 16px; height: 16px; }
  .zoom:hover { background: color-mix(in srgb, var(--pc-idle) 16%, transparent); color: var(--primary-text-color); }
  .zoom:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 1px; }

  /* Progress ring and the printer it surrounds */
  .ring { position: relative; flex: none; width: 112px; height: 112px; display: grid; place-items: center; }
  .ring-svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
  .ring-svg circle { fill: none; stroke-width: 6; }
  .ring-svg .track { stroke: var(--divider-color, rgba(127,127,127,.25)); }
  .ring-svg .val { stroke: var(--c, var(--pc-accent)); stroke-linecap: round; transition: stroke-dasharray .6s ease; }
  .ring-svg .fx { stroke: var(--c, var(--pc-accent)); stroke-linecap: round; stroke-dasharray: 0 100; opacity: 0; transform-box: view-box; transform-origin: 50px 50px; }
  .ring .pct-in { position: relative; font-size: 15px; font-weight: 500; }
  .ring .pct-in small { font-size: 10px; margin-left: 1px; color: var(--secondary-text-color); }
  .printer { overflow: visible; filter: drop-shadow(0 3px 6px rgba(0,0,0,.18)); }
  .ring .printer { width: 64%; height: 64%; }
  .printer .frame { fill: var(--pc-frame); stroke: var(--pc-frame-edge); stroke-width: 1; }
  .printer .glass { fill: var(--pc-glass); }
  .printer .rail, .printer .bed, .printer .foot { fill: var(--pc-metal); }
  .printer .carriage { fill: var(--pc-accent); }
  .printer .nozzle { fill: var(--pc-metal-light); }
  .printer .tip { fill: #ff9f43; opacity: 0; }
  .printer .spool circle { fill: none; stroke: var(--pc-filament, var(--pc-accent)); stroke-width: 2.4; }
  .printer .spool .hub { fill: var(--pc-metal-light); stroke: none; }
  .printer .spool path { stroke: var(--pc-metal-light); stroke-width: 1; fill: none; }
  .printer .lines path { stroke: rgba(255,255,255,.22); stroke-width: .8; fill: none; }
  .printer .layer { fill: #fff; opacity: .75; }
  .printer .heat path { fill: none; stroke: #ff9f43; stroke-width: 1.8; stroke-linecap: round; opacity: 0; }
  .printer .sparkles path { fill: var(--pc-ok); opacity: 0; }
  .printer .head, .printer .spool, .printer .heat path, .printer .sparkles path, .printer .layer { transform-box: fill-box; transform-origin: center; }
  .printer .head { transform-box: view-box; transform-origin: 40px 22px; }
  .pbadge { position: absolute; right: 6px; bottom: 6px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center;
            background: var(--c, var(--pc-accent)); box-shadow: 0 0 0 2px var(--card-background-color, #fff), 0 2px 6px rgba(0,0,0,.25);
            animation: pc-pop .35s cubic-bezier(.3,1.6,.6,1) both; }
  .pbadge svg { width: 72%; height: 72%; overflow: visible; }
  .pbadge .check { stroke-dasharray: 20; stroke-dashoffset: 0; animation: pc-draw .5s ease-out .2s both; }

  /* Printing: the toolhead sweeps across the bed, the spool turns, the top layer glows and a highlight runs on the ring. */
  .anim-printing .head { animation: pc-traverse 3s ease-in-out infinite; }
  .anim-printing .tip { animation: pc-blink .5s ease-in-out infinite; }
  .anim-printing .spool { animation: pc-spin 3s linear infinite; }
  .anim-printing .layer { animation: pc-blink 1.5s ease-in-out infinite; }
  .anim-printing .ring-svg .fx { opacity: .55; stroke: #fff; stroke-dasharray: 5 95; animation: pc-spin 3s linear infinite; }
  /* Preparing (heating, levelling): heat rises from the bed, the nozzle glows and the ring spins. */
  .anim-preparing .heat path { animation: pc-rise 1.5s ease-in infinite; }
  .anim-preparing .heat path:nth-child(2) { animation-delay: .5s; }
  .anim-preparing .heat path:nth-child(3) { animation-delay: 1s; }
  .anim-preparing .tip { animation: pc-glow 1.5s ease-in-out infinite alternate; }
  .anim-preparing .ring-svg .fx { opacity: 1; stroke-dasharray: 22 78; animation: pc-spin 1.5s linear infinite; }
  /* Paused: the toolhead waits parked at the side, the progress arc and the badge breathe. */
  .anim-paused .head, .ph-attention .head { transform: translateX(16px); }
  .anim-paused .ring-svg .val { animation: pc-fade 3s ease-in-out infinite; }
  .anim-paused .pbadge { animation: pc-pop .35s cubic-bezier(.3,1.6,.6,1) both, pc-breathe 3s ease-in-out .4s infinite; }
  /* Finished: the part sparkles. Error: the badge blinks. */
  .ph-finished .sparkles path { animation: pc-twinkle 1.5s ease-in-out infinite; }
  .ph-finished .sparkles path:nth-child(2) { animation-delay: .5s; }
  .ph-finished .sparkles path:nth-child(3) { animation-delay: 1s; }
  :is(.ph-error, .ph-failed) .pbadge { animation: pc-pop .35s cubic-bezier(.3,1.6,.6,1) both, pc-blink 1s ease-in-out .4s infinite; }
  :is(.ph-offline, .ph-idle, .ph-unknown, .ph-cancelled) .printer { opacity: .85; }
  /* The model drawings (Bambu Lab): the toolhead travels while printing, its tip glows while heating, the spool in use
     winds on the AMS. */
  .mtip { opacity: 0; }
  .mhead, .mwind { transform-box: view-box; }
  .anim-printing .mhead { animation: pc-mtravel 3s ease-in-out infinite; }
  .anim-printing .mtip { animation: pc-blink .5s ease-in-out infinite; }
  .anim-printing .mwind { animation: pc-mwind 1.2s linear infinite; }
  .anim-printing .mlevel, .anim-printing .mlevel-top { animation: pc-fade 2s ease-in-out infinite; }
  .anim-preparing .mtip { animation: pc-glow 1.5s ease-in-out infinite alternate; }
  .anim-paused .mhead, .ph-attention .mhead { transform: translateX(-34px); }
  .mpart.todo { opacity: .3; filter: grayscale(1); }
  .mblades { transform-box: fill-box; transform-origin: center; }
  .mblades.on { animation: pc-spin var(--mspin, 1s) linear infinite; }
  .mdry path { transform-box: fill-box; transform-origin: center; animation: pc-rise 1.8s ease-in infinite; }
  .mdry path:nth-child(2) { animation-delay: .6s; }
  .mdry path:nth-child(3) { animation-delay: 1.2s; }
  .mlevel { fill: var(--c, var(--pc-accent)); }
  .mlevel-top { fill: #fff; opacity: .45; }
  @keyframes pc-mtravel { 0%, 100% { transform: translateX(-16px); } 50% { transform: translateX(16px); } }
  @keyframes pc-mwind { to { transform: translateX(8px); } }
  @keyframes pc-traverse { 0%, 100% { transform: translateX(-12px); } 50% { transform: translateX(12px); } }
  @keyframes pc-spin { to { transform: rotate(360deg); } }
  @keyframes pc-blink { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
  @keyframes pc-glow { from { opacity: .2; } to { opacity: 1; } }
  @keyframes pc-fade { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
  @keyframes pc-rise { 0% { opacity: 0; transform: translateY(3px); } 30% { opacity: .85; } 100% { opacity: 0; transform: translateY(-10px); } }
  @keyframes pc-twinkle { 0%, 100% { opacity: 0; transform: scale(.4) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes pc-pop { from { transform: scale(0); } to { transform: scale(1); } }
  @keyframes pc-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(.86); } }
  @keyframes pc-draw { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
  /* Narrow card: the status chip keeps only its colored dot (its text stays in title and aria-label). */
  @container (max-width: 200px) {
    .header .chip { padding: 4px; flex: none; }
    .header .chip-text { display: none; }
  }
  @container (max-width: 200px) {
    .header { gap: 6px; }
  }
`;

// Colors of the drawn printer, readable on the light and the dark theme.
export const THEME_STYLE = {
  light: ":host { --pc-frame: #e6e9ee; --pc-frame-edge: #c9ced6; --pc-glass: #2a3038; --pc-metal: #8b95a1; --pc-metal-light: #c7ccd3; }",
  dark: ":host { --pc-frame: #3b4149; --pc-frame-edge: #4c535d; --pc-glass: #15191e; --pc-metal: #7d8793; --pc-metal-light: #b9bfc7; }",
};

// In-card confirmation popup at the top of the card, as in the other cards: it stays in view when the card is long.
export const DIALOG_STYLE = `
  ha-card.dialog-open { position: relative; min-height: 160px; }
  .backdrop { position: absolute; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: flex-start; justify-content: center;
              padding-top: 12px; box-sizing: border-box; z-index: 9; border-radius: inherit; }
  .modal { background: var(--card-background-color, #1c1c1c); color: var(--primary-text-color); width: min(92%, 340px); max-height: calc(100% - 24px);
           box-sizing: border-box; border-radius: 14px; padding: 16px; box-shadow: 0 8px 30px rgba(0,0,0,.4); display: flex; flex-direction: column; gap: 12px; }
  .modal .msg { font-size: 14px; line-height: 1.4; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 8px; }
`;

export const FULL_STYLE = `
  .header { padding: 14px 12px 4px; gap: 12px; }
  .header .name { font-size: 19px; font-weight: 650; letter-spacing: -.025em; }
  .header .tline > .chip { font-size: 12px; font-weight: 600; padding: 3px 10px; gap: 6px; margin-left: auto;
    transition: color .25s ease, background-color .25s ease; }
  .header .titles.below .chip { margin-left: 0; }
  .header .sub { margin-top: 3px; font-size: 13px; line-height: 1.35; color: color-mix(in srgb, var(--primary-text-color) 75%, var(--secondary-text-color));
    white-space: normal; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .header .chip.active .dot { box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 16%, transparent); }
  .content { padding: 8px 12px 12px; display: flex; flex-direction: column; gap: 12px; }
  /* The stage: the print's picture in a rounded frame, the progress under it. */
  .stage { display: flex; flex-direction: column; gap: 10px; }
  .frame { position: relative; }
  .media { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; max-height: 300px; width: 100%; overflow: hidden;
           border-radius: 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .media:focus-visible { outline-offset: 2px; border-radius: 12px; }
  .media { container-type: size; }
  .media .pic { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; display: block; }
  .pbox { position: relative; aspect-ratio: var(--ar); width: min(100cqw, 100cqh * var(--ar)); }
  .media.camera { background: #0e1013; }
  /* The preview filled up to the layer printed: what is left faded and grey, the printed part in color under a level
     line in the phase's color. */
  .media .pic.todo { opacity: .28; filter: grayscale(1); }
  .media .pic.done { clip-path: inset(var(--todo) 0 0 0); transition: clip-path .6s ease; }
  .media .level { position: absolute; left: -6px; right: -6px; top: var(--todo); height: 2px; margin-top: -1px; border-radius: 1px;
                  background: var(--c, var(--pc-accent)); box-shadow: 0 0 8px var(--c, var(--pc-accent)); transition: top .6s ease; }
  .anim-printing .media .level { animation: pc-fade 2s ease-in-out infinite; }
  .media.art .printer { position: relative; height: 82%; width: auto; aspect-ratio: 1; }
  .media ::slotted(ha-camera-stream) { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .media .tag { position: absolute; z-index: 1; left: 8px; top: 8px; display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px;
                border-radius: 12px; font-size: 11px; font-weight: 500; color: #fff; background: rgba(0,0,0,.45);
                -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
  .media .rec { width: 7px; height: 7px; border-radius: 50%; background: #ff453a; animation: pc-fade 2s ease-in-out infinite; }
  .media .pbadge { z-index: 1; right: 8px; bottom: 8px; }
  /* Smoked-glass round buttons in the frame's top-right corner: switch the picture, open the camera. */
  .mbtns { position: absolute; z-index: 2; top: 8px; right: 8px; display: flex; gap: 6px; }
  .mbtn { all: unset; box-sizing: border-box; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
          color: var(--primary-text-color); background: color-mix(in srgb, var(--card-background-color, #fff) 72%, transparent);
          box-shadow: inset 0 0 0 1px rgba(127,127,127,.25); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
  .mbtn .icon { width: 18px; height: 18px; color: var(--pc-accent); }
  .mbtn:hover { background: color-mix(in srgb, var(--card-background-color, #fff) 90%, transparent); }
  .mbtn:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 2px; }
  .progress { display: flex; flex-direction: column; gap: 9px; font-variant-numeric: tabular-nums; }
  .progress .alert-line { align-items: flex-start; gap: 8px; padding: 9px 11px; border-radius: 12px; line-height: 1.4;
    background: color-mix(in srgb, var(--pc-crit) 9%, transparent); color: var(--primary-text-color); }
  .progress .alert-line .icon { flex: none; margin-top: 1px; }
  .progress .alert-line span { white-space: pre-line; overflow-wrap: anywhere; overflow: visible; }
  .prow { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; }
  .prow .big { max-width: 100%; overflow-wrap: anywhere; }
  .prow .big:not(.word) { font-weight: 600; letter-spacing: -.03em; }
  .ptime { flex: 1 1 auto; display: flex; flex-direction: column; align-items: flex-end; gap: 3px; text-align: right; }
  .ptime:empty { display: none; }
  .ptime .remain { font-size: 15px; font-weight: 600; }
  .ptime .line { color: var(--secondary-text-color); font-weight: 500; }
  .progress .line span { white-space: normal; overflow-wrap: anywhere; }
  .pbar { height: 9px; border-radius: 9px; background: var(--divider-color, rgba(127,127,127,.25)); overflow: hidden; }
  .pbar > div { position: relative; height: 100%; border-radius: inherit; background: var(--c, var(--pc-accent)); transition: width .6s ease; overflow: hidden; }
  /* Printing: a highlight runs along the bar. Preparing: stripes slide. Paused: the bar breathes. */
  .anim-printing .pbar > div::after { content: ""; position: absolute; inset: 0; width: 40%;
                                      background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent); animation: pc-sweep 2.2s ease-in-out infinite; }
  .anim-preparing .pbar > div { background: repeating-linear-gradient(-45deg, var(--c) 0 8px, color-mix(in srgb, var(--c) 45%, transparent) 8px 16px);
                                background-size: 22.6px 100%; animation: pc-stripes .8s linear infinite; }
  .anim-paused .pbar > div { animation: pc-fade 3s ease-in-out infinite; }
  .pmeta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; }
  @keyframes pc-sweep { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
  @keyframes pc-stripes { from { background-position: 0 0; } to { background-position: 22.6px 0; } }
  .big { font-size: 34px; font-weight: 400; line-height: 1; }
  .big small { font-size: 16px; margin-left: 3px; color: var(--secondary-text-color); }
  .big.word { font-size: 22px; }
  .remain { font-size: 13px; color: var(--primary-text-color); font-weight: 500; }
  .remain .muted { font-weight: 400; white-space: nowrap; }
  .controls { display: flex; flex-wrap: wrap; gap: 6px; }
  .controls .btn { flex: 1 1 auto; }
  .section-title { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; text-transform: uppercase;
                   letter-spacing: .04em; color: var(--secondary-text-color); margin-bottom: 6px; }
  .section-title .icon { width: 16px; height: 16px; }
  .section-title span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .section-title.toggle { cursor: pointer; user-select: none; }
  .section-title.toggle[aria-expanded="false"] { margin-bottom: 0; }
  .section-title .chevron { margin-left: auto; width: 16px; height: 16px; transition: transform .2s ease; }
  .section-title .summary { margin-left: auto; display: flex; align-items: center; gap: 6px; flex: none; overflow: visible;
    text-transform: none; font-variant-numeric: tabular-nums; color: var(--primary-text-color); }
  .summary + .chevron { margin-left: 0; }
  .summary b { padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; background: var(--secondary-background-color, rgba(127,127,127,.1)); }
  .summary i { width: 12px; height: 12px; border-radius: 50%; box-sizing: border-box; border: 1px solid rgba(127,127,127,.4); }
  .summary i.blank { border: 1px dashed var(--secondary-text-color); }
  .summary i.selected { outline: 2px solid var(--pc-accent); outline-offset: 1px; }
  .section-title.toggle[aria-expanded="false"] .chevron { transform: rotate(-90deg); }
  .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 6px; }
  .tile { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px; border-radius: 10px; min-width: 0;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .tile .k { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; }
  .tile .k span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .tile .k .icon { width: 14px; height: 14px; color: var(--c, var(--secondary-text-color)); }
  .tile .v { font-size: 14px; font-weight: 500; line-height: 1.3; overflow-wrap: anywhere; }
  .tile .v.ellipsis { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; overflow-wrap: normal; }
  .tile.wide { grid-column: span 2; }
  .tile .v small { font-size: 11px; font-weight: 400; color: var(--secondary-text-color); }
  .ams { display: flex; flex-direction: column; gap: 8px; }
  .unit-head { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--secondary-text-color); }
  .unit-head .unit-name { font-weight: 500; color: var(--primary-text-color); }
  .unit-head .hum { display: inline-flex; align-items: center; gap: 2px; }
  .unit-head .unit-name { margin-right: auto; }
  .unit-head .icon { width: 14px; height: 14px; }
  .slots { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .slot { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 4px 6px; border-radius: 10px; min-width: 0;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); border: 1px solid transparent; box-sizing: border-box; }
  .slot.active { border-color: color-mix(in srgb, var(--pc-accent) 60%, transparent); background: color-mix(in srgb, var(--pc-accent) 10%, var(--secondary-background-color, transparent)); }
  /* The spool: flanges and core in the printer's greys, the filament in its color, as thick as what is left. */
  .spool-svg { width: 40px; height: 48px; margin-bottom: 2px; overflow: visible; }
  .spool-svg .flange { fill: var(--pc-frame); stroke: var(--pc-frame-edge); stroke-width: 1; }
  .spool-svg .core { fill: var(--pc-metal-light); }
  .spool-svg .fil-edge { fill: none; stroke: rgba(0,0,0,.18); stroke-width: .8; }
  .spool-svg .wind { fill: none; stroke: rgba(0,0,0,.16); stroke-width: 1; }
  .spool-svg .shine { fill: #fff; opacity: .22; }
  .spool-svg .ghost { fill: none; stroke: var(--secondary-text-color); stroke-width: 1.2; stroke-dasharray: 3 2.5; opacity: .6; }
  /* The spool in use while printing: its winding scrolls and a reflection runs across it. */
  .slot.feeding .wind { animation: pc-wind 1.2s linear infinite; }
  .slot.feeding .shine { animation: pc-shine 2.4s ease-in-out infinite; }
  @keyframes pc-wind { to { transform: translateX(3px); } }
  @keyframes pc-shine { from { transform: translateX(-6px); } to { transform: translateX(28px); } }
  .slot .ftype { font-size: 12px; font-weight: 500; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .slot .fname { font-size: 10px; color: var(--secondary-text-color); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .slot .fleft { font-size: 11px; font-weight: 500; color: var(--secondary-text-color); }
  .slot .fleft.warn { color: color-mix(in srgb, var(--pc-warn) 55%, var(--primary-text-color)); }
  .slot .fleft.crit { color: color-mix(in srgb, var(--pc-crit) 55%, var(--primary-text-color)); }
  .slot.empty .ftype { color: var(--secondary-text-color); }
  .ams.bambu .unit { padding: 10px; border-radius: 14px; background: var(--secondary-background-color, rgba(127,127,127,.09)); }
  .ams.bambu .unit-head { flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
  .ams.bambu .unit-name { font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
  .ams.bambu .unit-head .hum, .ams.bambu .slot { background: var(--ha-card-background, var(--card-background-color)); }
  .ams.bambu .unit-head .hum { padding: 3px 7px; border-radius: 12px; color: var(--primary-text-color); }
  .ams.bambu .dry { order: 1; padding-block: 3px; white-space: normal; }
  .ams.bambu .slot { gap: 3px; padding: 7px 4px; }
  .ams.bambu .slot.empty { background: transparent; border: 1px dashed var(--divider-color); }
  .ams.bambu .slot.active { border-color: var(--pc-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--pc-accent) 15%, transparent), 0 2px 9px color-mix(in srgb, var(--pc-accent) 10%, transparent); }
  .ams.bambu .position { font-size: 11px; font-weight: 700; }
  .ams.bambu .active .position::before { content: "✓ "; color: color-mix(in srgb, var(--pc-accent) 65%, var(--primary-text-color)); }
  .ams.bambu .fname:empty { display: none; }
  .ams.bambu .fleft { margin-top: auto; font-variant-numeric: tabular-nums; }
  .ams.bambu .remaining { width: 85%; border-radius: 4px; background: var(--divider-color); overflow: hidden; }
  .ams.bambu .remaining i { display: block; height: 4px; border-radius: inherit; background: var(--pc-accent); }
  .ams.bambu .warn + .remaining i { background: var(--pc-warn); }
  .ams.bambu .crit + .remaining i { background: var(--pc-crit); }
  /* The model stage: the printer drawn as it stands, the live data placed on it (buttons over the drawing). */
  /* The model stage keeps its shape, at most 440 px high (a card across a wide dashboard), centred. The buttons on the
     drawing live in a layer over it (.mlayer), beside the picture's own button, never inside it. */
  .mbox { position: relative; aspect-ratio: 400 / var(--mh); width: min(100%, 440px * 400 / var(--mh)); margin-inline: auto; container-type: size; }
  .media.model { position: absolute; inset: 0; aspect-ratio: auto; max-height: none; height: 100%; background: none; place-items: stretch; }
  .mlayer { position: absolute; inset: 0; pointer-events: none; }
  .mlayer > * { pointer-events: auto; }
  .media.model .mscene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .mwin { position: absolute; overflow: hidden; border-radius: 4px; background: #0e1013; box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); }
  .mwin .pic { object-fit: cover; }
  .mwin .tag { left: 6px; top: 6px; }
  .mbox.wide-camera { width: 100%; aspect-ratio: 16 / 9; }
  .wide-camera .mwin { inset: 0; border-radius: 12px; }
  .wide-camera .tag { top: 10px; left: 10px; }
  .wide-camera .mlight { top: 8px; right: 84px; width: 32px; height: 32px; transform: none; }
  .wide-camera .mbtn { background: rgba(20,22,26,.72); }
  .wide-camera .mbtn .icon { color: white; }
  .wide-camera .pbadge { inset: 50% 8px auto auto; margin-top: -13px; }
  .camera-info { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 8px; }
  .camera-info:empty { display: none; }
  .camera-info .mpill { position: static; transform: none; display: inline-flex; height: 26px; background: var(--secondary-background-color, rgba(127,127,127,.1)); color: var(--primary-text-color); box-shadow: none; }
  .camera-info .mpill small { display: inline; color: var(--secondary-text-color); }
  .camera-info .camera-ams { display: flex; align-items: center; gap: 6px; margin-right: auto; font-size: 12px; font-weight: 600; }
  .camera-ams i { width: 14px; height: 14px; border-radius: 50%; border: 1px solid rgba(127,127,127,.4); }
  .camera-ams i.selected { outline: 2px solid var(--pc-accent); outline-offset: 1px; }
  .camera-ams i.blank { border: 1px dashed var(--secondary-text-color); }
  .mpill { all: unset; box-sizing: border-box; position: absolute; z-index: 1; display: inline-flex; align-items: center; gap: 4px; height: 22px;
           padding: 0 8px 0 6px; border-radius: 11px; font-size: 12px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer;
           color: #212121; background: rgba(255,255,255,.94); box-shadow: 0 1px 3px rgba(0,0,0,.22); transform: translate(0, -50%); }
  .mpill.r { transform: translate(-100%, -50%); }
  .wide-camera .mpill, .camera-info .mpill { transform: none; }
  .mpill.corner { left: 8px; top: 8px; transform: none; }
  .mpill small { font-size: 10.5px; font-weight: 400; color: #6b6b6b; }
  .mpill .icon { width: 14px; height: 14px; color: var(--c, #e65100); }
  .mpill.glass, .mbox.night .mpill { color: #fff; background: rgba(20,22,26,.74); box-shadow: 0 1px 3px rgba(0,0,0,.35); }
  :is(.mpill.glass, .mbox.night .mpill) small { color: #c4c4c4; }
  .mpill:focus-visible, .mlight:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 2px; }
  .mpill.w5 { --c: #00a843; } .mpill.w4 { --c: #7cb342; } .mpill.w3 { --c: #f0a000; } .mpill.w2 { --c: #ef6c00; } .mpill.w1 { --c: #e53935; }
  .mpill.hum { --c: #039be5; }
  .mlight { all: unset; box-sizing: border-box; position: absolute; z-index: 1; width: 28px; height: 28px; border-radius: 50%; display: grid;
            place-items: center; cursor: pointer; transform: translate(-50%, -50%); background: rgba(255,255,255,.92); box-shadow: 0 1px 3px rgba(0,0,0,.25); }
  .mlight .icon { width: 17px; height: 17px; color: #7a7a7a; }
  .mlight.on { background: #fff7d6; box-shadow: 0 0 0 1.5px #f2c037, 0 0 10px rgba(255,214,90,.65); }
  .mlight.on .icon { color: #d39a00; }
  .mlight[disabled] { opacity: .5; cursor: default; }
  @container (max-width: 320px) {
    .mpill { height: 18px; padding: 0 6px 0 4px; font-size: 10.5px; gap: 3px; }
    .mlayer .mpill small, .mlayer .mpill.hum { display: none; }
    .mpill .icon { width: 12px; height: 12px; }
    .mlight { width: 24px; height: 24px; }
  }
  /* The speed profile: one button per profile, the current one lit; read-only when the printer takes no change. */
  .speed { display: flex; gap: 3px; padding: 3px; border-radius: 18px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .sopt { all: unset; box-sizing: border-box; flex: 1 1 0; min-width: 0; text-align: center; padding: 6px 4px; border-radius: 15px; font-size: 12px; font-weight: 500;
          color: var(--secondary-text-color); cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sopt.on { color: var(--pc-accent-text); background: transparent; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--pc-accent) 60%, transparent); }
  .sopt:hover:not([disabled]):not(.on) { color: var(--primary-text-color); }
  .sopt[disabled] { cursor: default; }
  .speed.ro .sopt:not(.on) { opacity: .6; }
  .sopt:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 1px; }
  .note { display: flex; align-items: flex-start; gap: 6px; font-size: 12px; line-height: 1.35; color: var(--secondary-text-color); }
  .note .icon { width: 15px; height: 15px; margin-top: 1px; }
  .note.notice { padding: 8px 10px; border-radius: 10px; color: color-mix(in srgb, var(--pc-active) 55%, var(--primary-text-color));
               background: color-mix(in srgb, var(--pc-active) 12%, transparent); }
  .speed-block { display: flex; flex-direction: column; gap: 4px; }
  .note.speed-summary { align-items: center; }
  .speed-summary strong { color: var(--primary-text-color); font-weight: 600; }
  /* Fans: the icon turns, faster with the speed. */
  .thermal, .tile.fan { --c: var(--secondary-text-color); }
  .thermal.cool { --c: var(--pc-active); }
  .thermal.warm { --c: var(--pc-warn); }
  .thermal.at-goal { --c: var(--pc-ok); }
  .tile.fan.on { --c: var(--pc-active); }
  .tile.fan, .tile.thermal { padding: 8px; gap: 4px; border-radius: 12px; }
  .tile.fan.on, .tile.thermal { background: color-mix(in srgb, var(--c) var(--tint, 9%), var(--secondary-background-color, transparent)); }
  .tile:is(.fan,.thermal) .k { gap: 5px; white-space: normal; overflow-wrap: anywhere; color: var(--primary-text-color); }
  .tile:is(.fan,.thermal) .k .icon { flex: none; width: 16px; height: 16px; }
  .tile:is(.fan,.thermal) .v { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .tile.fan.on .k .icon { animation: pc-spin var(--spin, 1s) linear infinite; transform-origin: center; }
  /* The objects of the print: a press skips one (once confirmed); the skipped ones crossed out. */
  .objects { display: flex; flex-wrap: wrap; gap: 6px; }
  .obj { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 4px 9px; border-radius: 15px;
         font-size: 12px; cursor: pointer; background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); color: var(--primary-text-color); }
  .obj span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .obj .icon { width: 14px; height: 14px; color: var(--secondary-text-color); }
  .obj:hover:not([disabled]) { background: color-mix(in srgb, var(--pc-crit) 8%, transparent); border-color: color-mix(in srgb, var(--pc-crit) 40%, transparent); }
  .obj[disabled] { cursor: default; color: var(--secondary-text-color); }
  .obj[disabled] span { text-decoration: line-through; }
  .obj:focus-visible { outline: 2px solid var(--primary-color, var(--pc-accent)); outline-offset: 2px; }
  .unit-head .dry { display: inline-flex; align-items: center; gap: 3px; padding: 1px 7px; border-radius: 10px; font-weight: 500;
                    color: color-mix(in srgb, var(--pc-warn) 55%, var(--primary-text-color)); background: color-mix(in srgb, var(--pc-warn) 15%, transparent); }
  /* The health line: online, HMS errors, firmware update (and Wi-Fi when the picture does not show it). */
  .health { display: flex; flex-wrap: wrap; gap: 6px; }
  .health .chip { max-width: none; padding: 2px 9px; }
  /* AMS gauges: temperature and humidity half rings, the humidity level as five steps. */
  .gauges { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 6px; }
  .gauge { display: flex; flex-direction: column; align-items: center; gap: 0; padding: 6px 4px 5px; border-radius: 10px; min-width: 0;
           background: var(--secondary-background-color, rgba(127,127,127,.08)); font-size: 11px; color: var(--secondary-text-color); }
  .gauge svg { width: 64px; height: 36px; display: block; }
  .gauge .track { fill: none; stroke: var(--divider-color, rgba(127,127,127,.25)); stroke-width: 7; stroke-linecap: round; }
  .gauge .val { fill: none; stroke: var(--c); stroke-width: 7; stroke-linecap: round; }
  .gauge b { font-size: 14px; font-weight: 500; color: var(--primary-text-color); margin-top: -6px; }
  .gauge .steps { display: flex; gap: 3px; height: 30px; align-items: center; }
  .gauge .steps i { width: 9px; height: 9px; border-radius: 3px; background: var(--divider-color, rgba(127,127,127,.25)); }
  .gauge .steps i.f { background: var(--c); }
  .gauge b.lvl { margin-top: 0; }
  .gauge.temp { --c: #fb8c00; } .gauge.hum { --c: #039be5; } .gauge.lvl { --c: var(--pc-ok); }
  /* The 24 h history: one small chart per group, its current values in the legend. */
  .hists { display: flex; flex-direction: column; gap: 6px; }
  .hist { padding: 6px 10px 4px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .hist .hh { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--secondary-text-color); }
  .hist .lg { display: flex; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
  .hist .lg i { display: inline-block; width: 10px; height: 3px; border-radius: 2px; margin-right: 4px; vertical-align: 3px; background: var(--c); }
  .hist svg { width: 100%; height: 44px; display: block; }
  .hist polyline { fill: none; stroke: var(--c); stroke-width: 1.8; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  .hist .c1 { --c: #7e57c2; } .hist .c2 { --c: #e65100; } .hist .c3 { --c: #f9a825; } .hist .c4 { --c: #fb8c00; } .hist .c5 { --c: #039be5; }
  @container (max-width: 340px) {
    .big { font-size: 26px; }
    .media { aspect-ratio: 4 / 3; }
  }
  @container (max-width: 270px) {
    .slots { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .prow { flex-wrap: wrap; }
    .ptime { align-items: flex-start; text-align: left; }
  }
  @container (max-width: 210px) {
    .big { font-size: 22px; }
  }
`;

// The illustrated header (the full and the mini card): the title on the workshop's wall at the left, the printer on
// its bench at the right, a 10 px bench strip under the whole banner. Day and night colors.
export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: 90px; --pc-ground: 10px; --pc-scene-w: clamp(112px, 100cqw - 300px, 200px);
            background: #f1ece4; color: #0d2a45; --pc-sky-muted: #3b5b78;
            /* The printer keeps its light colors on the banner, day and night. */
            --pc-frame: #e6e9ee; --pc-frame-edge: #c9ced6; --pc-glass: #2a3038; --pc-metal: #8b95a1; --pc-metal-light: #c7ccd3; }
  .banner.night { background: #2a2a33; color: #fff; --pc-sky-muted: rgba(255,255,255,.78); }
  .banner .scene { position: absolute; right: 0; bottom: var(--pc-ground); width: var(--pc-scene-w); height: calc(100% - var(--pc-ground)); }
  .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--pc-ground);
                    background: repeating-linear-gradient(90deg, #c9a36f 0 60px, #b8925f 60px 62px); box-shadow: inset 0 2px 0 #dcb985; }
  .banner.night .ground { background: #4a3a2c; }
  .htext { position: absolute; z-index: 1; left: 0; top: 0; bottom: var(--pc-ground); right: var(--pc-scene-w); display: flex; align-items: center;
           gap: 10px; padding: 8px 8px 8px 14px; min-width: 0; box-sizing: border-box; container: pc-htext / inline-size; }
  .htext .titles { flex: 1 1 auto; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; }
  .htext .sub { font-size: 13px; color: var(--pc-sky-muted); }
  /* The status pill right after the name, centred on it (placed by _fitPill). */
  .banner .chip { background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.night .chip { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner .chip .dot { width: 7px; height: 7px; }
  /* The round icon: its color always tells the status (running: state color, idle: grey, warning: amber, error: red). */
  .banner .type-icon { background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--pc-tint) 30%, transparent); }
  .banner.night .type-icon { background: rgba(255,255,255,.12); }
  .banner .type-icon .icon.type, .banner .type-icon:is(.ok, .warn, .crit, .idle, .active) .icon.type { fill: color-mix(in srgb, var(--pc-tint) 82%, #0d2a45); }
  .banner.night .type-icon .icon.type, .banner.night .type-icon:is(.ok, .warn, .crit, .idle, .active) .icon.type { fill: color-mix(in srgb, var(--pc-tint) 80%, #fff); }
  .banner .type-icon .logo { padding: 2px; box-shadow: 0 0 0 1px rgba(13,42,69,.16), 0 1px 3px rgba(13,42,69,.18); }
  /* The mini card's expand / collapse button: a 24 px glass disc in the banner's top-right corner, the printer kept
     clear of it. */
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; color: #33506b; background: rgba(255,255,255,.55);
                  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
  .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner .zoom:hover { color: #33506b; background: rgba(255,255,255,.75); }
  .banner.night .zoom:hover { color: #fff; background: rgba(255,255,255,.22); }
  .banner.has-zoom .scene { right: 30px; }
  .banner.has-zoom .htext { right: calc(var(--pc-scene-w) + 30px); padding-right: 2px; }
  /* Narrow card: the picture keeps its height and loses its left part, the printer stays. */
  @container (max-width: 300px) { .banner { --pc-scene-w: 84px; } .htext { padding-left: 10px; gap: 8px; } }
  /* Narrow mini card: a smaller printer under the corner button, its top below the button's line. */
  @container (max-width: 300px) {
    .banner.has-zoom .scene { right: 4px; height: calc(100% - var(--pc-ground) - 26px); }
    .banner.has-zoom .htext { right: calc(var(--pc-scene-w) + 4px); }
  }
  /* Very narrow card: the pill keeps its dot alone. */
  @container pc-card (max-width: 260px) { .htext { gap: 6px; } .banner .type-icon { width: 32px; height: 32px; } .banner .type-icon .icon.type { width: 20px; height: 20px; } }
  @container pc-card (max-width: 200px) { .htext .chip { padding: 4px; } .htext .chip-text { display: none; } }
  /* Very narrow card (mini card on a phone): the wall alone, the name and the status keep the room. */
  @container (max-width: 220px) { .banner { --pc-scene-w: 0px; } .banner .scene { display: none; } .htext { padding-right: 36px; } }
`;

export const MINI_STYLE = `
  :host { --pc-natural-width: 300px; }
  .content { padding: 8px 12px 12px; display: flex; align-items: center; gap: 12px; }
  .ring { width: 64px; height: 64px; }
  .ring-svg circle { stroke-width: 8; }
  .remain { font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .info { gap: 4px; }
  .controls { display: flex; gap: 6px; flex: none; }
  .btn.round { width: 36px; height: 36px; padding: 0; border-radius: 50%; }
  @container (max-width: 260px) {
    .content { flex-wrap: wrap; row-gap: 8px; }
    .controls { flex-basis: 100%; justify-content: flex-end; }
  }
  @container (max-width: 200px) {
    .content { gap: 8px; }
    .ring { width: 52px; height: 52px; }
    .ring .pct-in { font-size: 13px; }
  }
`;

// Element names of Home Assistant dialogs (more-info opened from the card, among others).
export const DIALOG_TAGS = new Set(["HA-MORE-INFO-DIALOG", "HA-DIALOG", "DIALOG"]);
// The width of an element's whole text in fractional pixels, even while an ellipsis cuts it.
export const textWidth = (el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width || el.scrollWidth;
};

export const isOutside = (card, ev) => {
  const path = ev.composedPath();
  return !path.includes(card) && !path.some((n) => DIALOG_TAGS.has(n?.tagName));
};
// "A click elsewhere" is caught on the pointer, not only on the click event: on iOS (Safari and the companion app)
// a tap on something that is not clickable (the background, an empty spot, a card with no action) sends no click to
// the page. It counts when the press and the release are both outside the card (a slider dragged out of the card
// does not fold it), and a scroll does not count (the browser cancels the pointer). Keyboard clicks still go through
// the click event. `tap(ev)` (press and release at the same spot) is for the tests.
export const watchOutside = (isOut, handler) => {
  let downOutside = false;
  const onDown = (ev) => {
    downOutside = isOut(ev);
  };
  const onUp = (ev) => {
    if (downOutside && isOut(ev)) handler(ev);
    downOutside = false;
  };
  const onClick = (ev) => {
    if (ev.detail === 0 && isOut(ev)) handler(ev);
  };
  return {
    on() {
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("pointerup", onUp, true);
      document.addEventListener("click", onClick, true);
    },
    tap(ev) {
      onDown(ev);
      onUp(ev);
    },
    off() {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("click", onClick, true);
    },
  };
};
// After the confirmation popup closes, clicks on the card are ignored for this long (second click of a double click).
export const CONFIRM_GUARD_MS = 400;

// Inlined logos (data: URIs) get their src once, then the same node is moved into every later render.
export const DATA_IMGS = [];
export const DATA_IMG_IDS = new Map();
export const imgTag = (src, attrs) => {
  if (!String(src).startsWith("data:")) return `<img src="${esc(src)}" ${attrs}>`;
  let id = DATA_IMG_IDS.get(src);
  if (id === undefined) {
    id = DATA_IMGS.push(src) - 1;
    DATA_IMG_IDS.set(src, id);
  }
  return `<img data-img="${id}" ${attrs}>`;
};

// Elements a click acts on, and how one is told from the others across renders (focus kept on re-render).
export const FOCUS_SELECTOR = "[data-action], [data-entity]";
export const focusKey = (el) => {
  const data = Object.entries({ ...el.dataset });
  return data.length ? `${el.tagName}|${JSON.stringify(data)}` : "";
};

// Job commands: button entity key, confirmation text, icon, button style.
export const COMMANDS = {
  pause: { text: "confirm_pause", icon: "pause", cls: "" },
  resume: { text: "confirm_resume", icon: "play", cls: "primary" },
  stop: { text: "confirm_stop", icon: "stop", cls: "danger" },
};

// The stage's view chosen with its button (the print or the camera), kept per printer in this browser. The storage
// can be missing or refuse (private browsing): the view is then the configured one.
export const VIEW_KEY = "printer-3d-card.view.";
export const loadView = (id) => {
  try {
    const v = typeof localStorage === "undefined" ? null : localStorage.getItem(VIEW_KEY + id);
    return v === "print" || v === "camera" ? v : null;
  } catch (_e) {
    return null;
  }
};
export const saveView = (id, view) => {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(VIEW_KEY + id, view);
  } catch (_e) {
    /* storage refused: the view lasts as long as the card */
  }
};

export class PrinterBase extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._html = "";
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    // The print's preview, once loaded: its shape, for the box that holds it (see _media), kept per entity (its URL
    // changes with each new access token). Drawn again when it changes.
    this.shadowRoot.addEventListener(
      "load",
      (ev) => {
        const img = ev.target;
        const id = img?.classList?.contains("pic") ? img.closest?.(".pbox")?.dataset.ratio : null;
        if (!id || !img.naturalWidth || !img.naturalHeight) return;
        const r = Math.round((img.naturalWidth / img.naturalHeight) * 1000) / 1000;
        if ((this._ratios ??= new Map()).get(id) === r) return;
        this._ratios.set(id, r);
        this._html = "";
        this._update();
      },
      true,
    );
    this.shadowRoot.addEventListener("pointerdown", () => {
      this._byPointer = true;
      // No rewrite of the card between the press and the release: Home Assistant updates the card several times a
      // second, and a rewrite under the pointer replaces the element pressed, so that the click lands on the card
      // itself and does nothing. The pending render is done once released (after the click).
      this._pressing = true;
      window.addEventListener("pointerup", this._onPressEnd, true);
      window.addEventListener("pointercancel", this._onPressEnd, true);
    });
    this._onPressEnd = () => {
      window.removeEventListener("pointerup", this._onPressEnd, true);
      window.removeEventListener("pointercancel", this._onPressEnd, true);
      // After the click (same task): a press with no click (released elsewhere) draws what it held back.
      setTimeout(() => {
        this._pressing = false;
        if (this._dirty) this._update();
      }, 0);
    };
    // Enter / Space on an element with the button role acts as a click, as on a <button>.
    this.shadowRoot.addEventListener("keydown", (ev) => {
      this._byPointer = false;
      if ((ev.key !== "Enter" && ev.key !== " ") || ev.target?.getAttribute?.("role") !== "button") return;
      ev.preventDefault();
      ev.target.click();
    });
    this._onKey = (ev) => {
      if (ev.key !== "Escape" || !this._confirm) return;
      ev.stopPropagation();
      this._closeConfirm();
    };
  }

  // Home Assistant pushes a new hass on every state change: the card is only rebuilt when something it shows changed.
  set hass(hass) {
    this._hass = hass;
    const deps = this._deps();
    const prev = this._lastDeps;
    if (deps && prev && deps.length === prev.length && deps.every((d, i) => d === prev[i])) return;
    this._lastDeps = deps;
    this._update();
  }

  get hass() {
    return this._hass;
  }

  // What a render reads from hass. The minute is part of it while a job runs or just ended: the remaining time
  // computed from the estimated end, and "finished 5 minutes ago", move on their own.
  _deps() {
    const h = this._hass;
    if (!h || !this._config) return null;
    const { dev } = findPrinter(h, this._config);
    if (!dev) return null;
    const ids = [
      this._config.energy_price_entity,
      ...Object.values(dev.e),
      ...dev.trays,
      ...dev.spools,
      ...dev.ams.flatMap((u) => [...Object.values(u.e), ...u.trays]),
      ...Object.values(dev.parts || {}).flatMap((p) => [p.color, p.percent, p.ace, p.name, p.active]),
    ].filter(Boolean);
    const phase = phaseOf(dev, h.states);
    const minute = JOB_PHASES.has(phase) || phase === "finished" ? Math.floor(Date.now() / 60000) : 0;
    return [h.entities, h.devices, h.language, h.locale, h.formatEntityState, h.themes?.darkMode, minute, ...ids.map((id) => h.states[id])];
  }

  connectedCallback() {
    this._outside ??= watchOutside(
      (ev) => isOutside(this, ev),
      () => {
        if (!this._toggled?.size && !this._confirm) return;
        this._toggled = new Map();
        if (this._confirm) this._closeConfirm();
        else this._update();
      },
    );
    this._outside.on();
    // A new width (or the web font loaded): the status pill is fitted again, in the next frame.
    if (typeof ResizeObserver === "function") {
      this._resize ??= new ResizeObserver((entries) => {
        // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
        const w = entries.at(-1).contentRect.width;
        if (w === this._fitWidth) return;
        this._fitWidth = w;
        cancelAnimationFrame(this._fitFrame);
        this._fitFrame = requestAnimationFrame(() => this._fitPill());
      });
      this._resize.observe(this);
    }
    document.fonts?.ready?.then(() => this._fitPill());
    // Back on the page after leaving it: rendered again in its default state.
    if (this._hass && this._config) this._update();
    if (this._confirm) window.addEventListener("keydown", this._onKey);
    clearInterval(this._tick);
    this._tick = setInterval(() => {
      if (this._hass) this.hass = this._hass;
    }, 30000);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    this._tick = null;
    this._resize?.disconnect();
    this._fitWidth = null;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
    this._outside?.off();
    window.removeEventListener("keydown", this._onKey);
    this._pressing = false;
    window.removeEventListener("pointerup", this._onPressEnd, true);
    window.removeEventListener("pointercancel", this._onPressEnd, true);
    // Left (another dashboard view, a conditional card hidden): back to the defaults, so that the card does not come
    // back unfolded or with its popup open.
    this._toggled = new Map();
    this._confirm = null;
    // Off the page: the live view and the snapshot refresh stop (started again when the card comes back).
    this._stream?.remove();
    this._stream = null;
    clearInterval(this._snapTimer);
    this._snapTimer = null;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The header's status pill goes right after the title, on its row, only while the title stays whole and the
  // pill's whole label fits beside it; otherwise it takes a line of its own under the subtitle (.below), the title
  // whole on its row (cut only when it does not fit alone). There, in the banner, the subtitle keeps one line; if the
  // text still does not fit above the ground strip, the pill keeps its dot alone (.dot-only, its label in its tooltip
  // and for screen readers). Measured after each render and on each new width, whatever the language: no fixed
  // width threshold.
  _measurePill() {
    if (!this.isConnected) return;
    for (const t of this.shadowRoot?.querySelectorAll?.(".titles") || []) {
      const row = t.querySelector(".tline");
      const pills = row ? [...row.children].filter((n) => n.matches(".chip")) : [];
      if (!pills.length || !pills[0].getBoundingClientRect) continue;
      t.classList.remove("below", "dot-only");
      const name = row.querySelector(".name");
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const title = name && getComputedStyle(name).display !== "none" ? textWidth(name) + gap : 0;
      const need = pills.reduce((w, p) => w + p.getBoundingClientRect().width + gap, title - gap);
      if (need > t.getBoundingClientRect().width - 0.5) {
        t.classList.add("below");
        const banner = t.closest(".banner");
        if (banner) {
          const b = banner.getBoundingClientRect();
          // Each element as it shows: its box cut by its ancestors that hide their overflow (a clamped line).
          const out = [...t.querySelectorAll("*")].some((n) => {
            let { top, bottom } = n.getBoundingClientRect();
            for (let p = n.parentElement; p && p !== t; p = p.parentElement) {
              if (getComputedStyle(p).overflowY === "visible") continue;
              top = Math.max(top, p.getBoundingClientRect().top);
              bottom = Math.min(bottom, p.getBoundingClientRect().bottom);
            }
            return bottom - top > 0.5 && (top < b.top - 0.5 || bottom > b.bottom - (parseFloat(getComputedStyle(banner).getPropertyValue("--pc-ground")) || 10) + 0.5);
          });
          if (out) t.classList.add("dot-only");
        }
      }
      // A subtitle cut by its ellipsis keeps its whole text in its tooltip.
      const s = t.querySelector(".sub");
      if (s && (!s.hasAttribute("title") || s.dataset.fit)) {
        const cut = s.scrollWidth > s.clientWidth + 1;
        s.toggleAttribute("data-fit", cut);
        if (cut) s.title = s.textContent.trim();
        else s.removeAttribute("title");
      }
    }
  }

  // Service call whose failure Home Assistant already reports (toast): handled here, no "Uncaught (in promise)".
  _call(domain, service, data) {
    return Promise.resolve(this._hass.callService(domain, service, data)).catch(() => {});
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...config };
    // `camera` was a section before the stage took the camera: dropped, as any value that is no section.
    if (Array.isArray(config.collapsed)) this._config.collapsed = config.collapsed.filter((k) => SECTIONS.includes(k));
    else if (config.collapsed !== undefined && !SECTIONS.includes(config.collapsed)) this._config.collapsed = [];
    this.toggleAttribute?.("hide-title", config.show_title === false);
    this.toggleAttribute?.("hide-subtitle", config.show_subtitle === false);
    this._html = "";
    this._lastDeps = null;
    this._update();
  }

  _t(key, vars) {
    return t(this._hass, this._config, key, vars);
  }

  _locale() {
    return intlLocale(this._hass, this._config);
  }

  _s(id) {
    return id ? this._hass.states[id] : undefined;
  }

  // The entity a press on a temperature opens: the target to set (a number entity: Bambu Lab, Creality, Moonraker),
  // else the temperature itself.
  _tempEntity(dev, cur) {
    const target = dev.e[`${cur}_target`];
    return dev.e[`${cur}_set`] || (String(target).startsWith("number.") ? target : null) || dev.e[cur];
  }

  // A filament slot or external spool, read as a Bambu Lab tray whatever the integration (see trayState).
  _tray(dev, id) {
    return id ? trayState(this._hass.states, dev, id) : undefined;
  }

  _update() {
    if (!this._hass || !this._config) return;
    // Not under a press either (see the pointerdown listener): drawn once released.
    if (this._pressing) {
      this._dirty = true;
      return;
    }
    this._dirty = false;
    this._live = null;
    this._liveFit = null;
    this._snapId = null;
    let html = this._render();
    if (this._confirm) {
      html = html.replace(/<ha-card([^>]*)>([\s\S]*)<\/ha-card>\s*$/, (_, attrs, inner) => `<ha-card${attrs} class="dialog-open">${inner}${this._confirmHtml()}</ha-card>`);
    }
    if (html === this._html) {
      this._syncSnapshot();
      return this._syncStream();
    }
    const focused = this._confirm && this.shadowRoot.activeElement?.dataset?.action;
    // The focus is kept across a rewrite for the keyboard only: after a mouse click, it would draw the focus ring.
    const kept = this._confirm || this._byPointer ? null : this._focusedSpot();
    this._html = html;
    // In place (see rcMorph): the nodes stay, so the card keeps its height, its animations and its focus.
    rcMorph(this.shadowRoot, html);
    this._placeImages();
    this._syncSnapshot();
    this._syncStream();
    this._fitPill();
    if (kept) this._focusables(kept.key)[kept.index]?.focus({ preventScroll: true });
    if (this._confirm) {
      const sel = focused === "confirm_cancel" ? '[data-action="confirm_cancel"]' : '.modal [data-action="confirm_ok"]';
      this.shadowRoot.querySelector(sel)?.focus({ preventScroll: true });
    }
  }

  // The camera's live view: Home Assistant's own player (WebRTC, HLS or MJPEG, whatever the camera offers), kept in
  // the card's light DOM and shown through the stage's <slot>, so that the rewrites of the card (several a second
  // while printing) never stop it. Started when the stage shows the camera, stopped as soon as it no longer does.
  _syncStream() {
    const id = this.isConnected === false ? null : this._live;
    let el = this._stream;
    if (el && (!id || el.dataset.entity !== id || el.fitMode !== (this._liveFit || "contain"))) {
      el.remove();
      el = this._stream = null;
    }
    if (!id) return;
    if (!customElements.get("ha-camera-stream")) return this._loadStream();
    if (!el) {
      el = this._stream = document.createElement("ha-camera-stream");
      el.slot = "live";
      el.dataset.entity = id;
      el.muted = true;
      el.controls = false;
      el.allowExoPlayer = true;
      // In the printer's window (model stage) the view fills it; on the plain stage it shows whole.
      el.fitMode = this._liveFit || "contain";
      el.setAttribute("fit-mode", el.fitMode);
      el.hass = this._hass;
      el.stateObj = this._s(id);
      this.appendChild(el);
      return;
    }
    el.hass = this._hass;
    el.stateObj = this._s(id);
  }

  // The camera's snapshot to draw: the last one refreshed (see _syncSnapshot) while it belongs to this picture,
  // else the entity's own. A new access token (a new picture URL) starts again from the entity's.
  _snapshot(id) {
    const base = this._s(id).attributes.entity_picture;
    this._snapId = id;
    if (this._snap?.base !== base) this._snap = { base, src: base };
    return this._snap.src;
  }

  // While a snapshot shows, a fresh one every 10 s, as Home Assistant's own picture cards do: loaded aside, then
  // swapped in place, so that the picture never goes blank in between.
  _syncSnapshot() {
    const on = this._snapId && this.isConnected !== false;
    if (!on) {
      clearInterval(this._snapTimer);
      this._snapTimer = null;
      return;
    }
    if (this._snapTimer) return;
    this._snapTimer = setInterval(() => {
      const snap = this._snap;
      if (!snap || !this._snapId || typeof Image === "undefined" || snap.base.startsWith("data:")) return;
      const src = `${snap.base}${snap.base.includes("?") ? "&" : "?"}_t=${Date.now()}`;
      const img = new Image();
      img.onload = () => {
        if (this._snap !== snap) return;
        snap.src = src;
        const shown = this.shadowRoot.querySelector?.(".media.camera .pic, .mwin .pic");
        if (shown) shown.src = src;
      };
      img.src = src;
    }, 10000);
  }

  // Home Assistant loads its camera player with the cards that use it: a picture-entity card created (not shown)
  // brings it in. Until then the stage shows the camera's snapshot.
  _loadStream() {
    if (this._streamWait) return;
    this._streamWait = true;
    customElements.whenDefined?.("ha-camera-stream").then(() => {
      this._html = "";
      this._update();
    });
    Promise.resolve(window.loadCardHelpers?.())
      .then((h) => h?.createCardElement({ type: "picture-entity", entity: this._live, camera_view: "live" }))
      .catch(() => {});
  }

  _focusedSpot() {
    const el = this.shadowRoot.activeElement;
    if (!el?.dataset) return null;
    const key = focusKey(el);
    if (!key) return null;
    const index = this._focusables(key).indexOf(el);
    return index < 0 ? null : { key, index };
  }

  _focusables(key) {
    return [...this.shadowRoot.querySelectorAll(FOCUS_SELECTOR)].filter((n) => focusKey(n) === key);
  }

  _placeImages() {
    const kept = this._imgNodes || new Map();
    this._imgNodes = new Map();
    for (const img of this.shadowRoot.querySelectorAll("img[data-img]")) {
      const key = `${img.dataset.img}|${img.className}`;
      const old = kept.get(key);
      if (old) {
        kept.delete(key);
        img.replaceWith(old);
        this._imgNodes.set(key, old);
      } else {
        img.src = DATA_IMGS[img.dataset.img];
        this._imgNodes.set(key, img);
      }
    }
  }

  _onClick(ev) {
    this._pressing = false;
    if (ev.detail === 0) this._byPointer = false;
    const path = ev.composedPath();
    const el = path.find((n) => n?.dataset && (n.dataset.entity || n.dataset.action));
    if (!this._confirm && Date.now() - (this._confirmClosedAt ?? 0) < CONFIRM_GUARD_MS) {
      ev.stopPropagation();
      return;
    }
    // Confirmation popup open: only its buttons and the backdrop itself act.
    if (this._confirm) {
      ev.stopPropagation();
      const action = el?.dataset.action;
      if (action === "confirm_ok") {
        const { entity, domain = "button", service = "press", data } = this._confirm;
        this._closeConfirm();
        this._call(domain, service, data || { entity_id: entity });
      } else if (action === "confirm_cancel" || (action === "confirm_backdrop" && path[0] === el)) {
        this._closeConfirm();
      }
      return;
    }
    if (!el) return;
    ev.stopPropagation();
    const { action, entity, cmd } = el.dataset;
    if (action === "zoom") return this._toggleZoom(ev);
    if (action === "media_view") {
      this._view = el.dataset.view;
      if (this._dev) saveView(this._dev.id, this._view);
      return this._update();
    }
    if (action === "toggle_section") {
      const key = el.dataset.section;
      this._toggled = new Map(this._toggled).set(key, !this._isCollapsed(key));
      return this._update();
    }
    if (action === "job" && COMMANDS[cmd] && entity) {
      if (this._cmdDisabled(entity)) return;
      const name = this._config.title || this._dev?.name || "";
      return this._openConfirm({ entity, text: this._t(COMMANDS[cmd].text, { name }), ok: this._t(cmd), danger: COMMANDS[cmd].cls === "danger" });
    }
    // Power: on at once; off (the printer's plug, a print under way lost) only once confirmed.
    if (action === "power" && entity) {
      const domain = entity.split(".")[0];
      if (this._s(entity)?.state !== "on") return this._call(domain, "turn_on", { entity_id: entity });
      const name = this._config.title || this._dev?.name || "";
      const text = this._t(JOB_PHASES.has(this._phase) ? "confirm_power_off_job" : "confirm_power_off", { name });
      return this._openConfirm({ entity, domain, service: "turn_off", text, ok: this._t("turn_off"), danger: true });
    }
    // Skip an object of the print, once confirmed (it cannot be printed back).
    if (action === "skip" && el.dataset.object) {
      const object = el.dataset.object;
      const label = el.dataset.label || object;
      const name = this._config.title || this._dev?.name || "";
      return this._openConfirm({ domain: "bambu_lab", service: "skip_objects", data: { device_id: this._dev.id, objects: object }, text: this._t("confirm_skip", { object: label, name }), ok: this._t("skip"), danger: true });
    }
    if (action === "speed" && entity && el.dataset.option) {
      return this._call("select", "select_option", { entity_id: entity, option: el.dataset.option });
    }
    if (action === "speed" && entity && el.dataset.value) {
      return this._call("number", "set_value", { entity_id: entity, value: Number(el.dataset.value) });
    }
    if (action === "light" && entity) {
      return this._call(entity.split(".")[0], "toggle", { entity_id: entity });
    }
    // An ACE slot (`<sensor>#<index>`) opens its spools sensor.
    if (entity) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: entity.split("#")[0] }, bubbles: true, composed: true }));
  }

  _openConfirm(confirm) {
    this._confirm = confirm;
    window.addEventListener("keydown", this._onKey);
    this._update();
    this.shadowRoot.querySelector('.modal [data-action="confirm_ok"]')?.focus();
  }

  _closeConfirm() {
    this._confirm = null;
    this._confirmClosedAt = Date.now();
    window.removeEventListener("keydown", this._onKey);
    this._update();
  }

  _confirmHtml() {
    const c = this._confirm;
    return `<style>${DIALOG_STYLE}</style><div class="backdrop" data-action="confirm_backdrop">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="msg">${esc(c.text)}</div>
        <div class="modal-actions">
          <button class="btn" data-action="confirm_cancel"><span>${esc(this._t("cancel"))}</span></button>
          <button class="btn ${c.danger ? "danger" : "primary"}" data-action="confirm_ok"><span>${esc(c.ok)}</span></button>
        </div>
      </div>
    </div>`;
  }

  // Home Assistant's own translation of an entity state, else a readable version of the raw value.
  _fmtState(s) {
    if (!valid(s)) return null;
    if (this._hass.formatEntityState) {
      try {
        return this._hass.formatEntityState(s);
      } catch (_e) {
        /* older Home Assistant */
      }
    }
    return pretty(s.state);
  }

  _offline() {
    return this._phase === "offline";
  }

  // Progress in percent, whole (floored while printing: never 100 % before the end).
  _progress(dev, phase) {
    if (phase === "finished") return 100;
    const v = num(this._s(dev.e.progress));
    if (v === null) return null;
    return clamp(JOB_PHASES.has(phase) ? Math.floor(v) : Math.round(v), 0, 100);
  }

  // Remaining time (hours) and estimated end (ms), each computed from the other when the integration gives only one.
  _times(dev) {
    let hours = hoursOf(this._s(dev.e.remaining));
    const endState = this._s(dev.e.end_time);
    let end = valid(endState) ? Date.parse(endState.state) : Number.NaN;
    if (!Number.isFinite(end)) end = hours !== null ? Date.now() + hours * 3600e3 : null;
    if (hours === null && end !== null) hours = Math.max(0, (end - Date.now()) / 3600e3);
    return { hours, end };
  }

  _layers(dev) {
    const n = num(this._s(dev.e.layer));
    const total = num(this._s(dev.e.total_layers));
    if (n === null || (n === 0 && this._phase === "preparing")) return "";
    return total ? this._t("layer", { n: Math.round(n), total: Math.round(total) }) : this._t("layer_n", { n: Math.round(n) });
  }

  // Name of the file being printed: the Bambu Lab task, else the file name without its extension.
  _fileName(dev) {
    for (const id of [dev.e.task, dev.e.file]) {
      const s = this._s(id);
      if (valid(s)) return String(s.state).replace(/\.(gcode|bgcode|3mf)(\.3mf)?$/i, "");
    }
    // Creality: the file is an attribute of the print status (a path).
    const file = dev.platform === "ha_creality_ws" ? this._s(dev.e.status)?.attributes?.file : null;
    return file ? String(file).split("/").pop().replace(/\.(gcode|bgcode|3mf)(\.3mf)?$/i, "") : "";
  }

  // Error reported by the printer: the first Bambu Lab HMS message, or a generic text.
  _error(dev, phase) {
    const hms = this._s(dev.e.hms);
    if (hms?.state === "on") {
      const msg = Object.entries(hms.attributes || {}).find(([k, v]) => /-Error$/i.test(k) && typeof v === "string");
      return msg ? msg[1] : this._t("error_reported");
    }
    // Creality: the filament ran out (the print waits for a new spool).
    const runout = this._s(dev.e.runout)?.state;
    // Creality's run-out sensor reads "runout"; Snapmaker's is a binary sensor, on at a run-out.
    if (runout === "runout" || (runout === "on" && String(dev.e.runout).startsWith("binary_sensor."))) return this._t("filament_runout");
    if (this._s(dev.e.error)?.state === "on" || phase === "error" || phase === "failed") return this._t("error_reported");
    return "";
  }

  // Color of the drawn filament: the active Bambu Lab tray, else the accent color.
  _filament(dev) {
    const trays = [...dev.ams.flatMap((u) => u.trays), ...dev.spools].map((id) => this._tray(dev, id));
    const active = trays.find((s) => s?.attributes?.active && !s.attributes.empty);
    return filamentColor(active?.attributes?.color) || "var(--pc-accent)";
  }

  // The brand's round icon: the printer, the integration's logo in a badge linking to its site (none for a printer
  // built from its entities alone).
  _brandIcon(b, cls, icon) {
    const inner = `${b.logo ? imgTag(b.logo, `class="logo" alt="${esc(b.name)}"`) : ""}${svgIcon(icon, "type")}`;
    if (!b.site) return `<span class="logo-link type-icon ${cls}" title="${esc(b.name)}">${inner}</span>`;
    return `<a class="logo-link type-icon ${cls}" href="${b.site}" target="_blank" rel="noopener noreferrer" title="${esc(b.name)}">${inner}</a>`;
  }

  _header(dev, phase) {
    const b = brandOf(dev.platform);
    const cls = this._iconState(dev, phase);
    const label = this._t(`s_${phase}`);
    const status = this._s(dev.e.status) ? dev.e.status : dev.e.printer_state;
    if (this._config.illustration !== false) return this._banner(dev, phase, { b, cls, label, status });
    const sub = this._fileName(dev) && (JOB_PHASES.has(phase) || phase === "finished") ? this._fileName(dev) : dev.model || b.name;
    return `
      <div class="header">
        ${this._brandIcon(b, cls, ICONS.printer)}
        <div class="titles">
          <div class="tline">
            <div class="name">${esc(this._config.title || dev.name)}</div>
            <span class="chip clickable ${PHASE_CLASS[phase]}" role="button" tabindex="0" data-entity="${esc(status || "")}" title="${esc(label)}" aria-label="${esc(label)}"><span class="dot"></span><span class="chip-text">${esc(label)}</span></span>
          </div>
          <div class="sub" title="${esc(sub)}">${esc(sub)}</div>
        </div>
        ${this._zoomButton()}
      </div>`;
  }

  // The illustrated header: the brand's icon, the name and the status (with the progress while a job runs) on the
  // workshop's wall, the card's printer on its bench, drawn in the phase (same animations as in the ring).
  _banner(dev, phase, { b, cls, label, status }) {
    const pct = this._progress(dev, phase);
    const zoom = this._zoomButton();
    const night = isNight(this._hass, this._config);
    const file = JOB_PHASES.has(phase) || phase === "finished" ? this._fileName(dev) : "";
    // The body's stage already shows the progress (full card, expanded mini card): the subtitle names the print
    // instead. The compact mini card has no room for the name: its subtitle keeps the progress.
    const sub = this._heroInBody() ? file || dev.model || b.name : JOB_PHASES.has(phase) && pct !== null ? `${pct} %` : dev.model || b.name;
    return `
      <div class="banner${night ? " night" : ""}${zoom ? " has-zoom" : ""} ph-${phase} ${RING_ANIM[phase] || ""}">
        <svg class="scene" viewBox="0 0 200 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">${workshopSvg(night)}${this._bannerPrinter(dev, phase, pct)}</svg>
        <div class="ground"></div>
        <div class="htext">
          ${this._brandIcon(b, cls, ICONS.printer_3d)}
          <div class="titles">
            <div class="tline">
              <div class="name">${esc(this._config.title || dev.name)}</div>
              <span class="chip clickable ${cls}" role="button" tabindex="0" data-entity="${esc(status || "")}" title="${esc(label)}" aria-label="${esc(label)}"><span class="dot"></span><span class="chip-text">${esc(label)}</span></span>
            </div>
            <div class="sub"${file ? ` title="${esc(file)}"` : ""}>${esc(sub)}</div>
          </div>
        </div>
        ${zoom}
      </div>`;
  }

  // The printer on the banner's bench: the Bambu Lab model's own drawing (see _modelKind), else the generic printer.
  _bannerPrinter(dev, phase, pct) {
    const kind = this._modelKind(dev);
    if (!kind) return bannerPrinterSvg(phase, pct, this._filament(dev));
    // Filled as the stage's drawing (`preview_progress`), so that both show the same print.
    return bannerModelSvg(kind, { status: "", light: this._s(dev.e.light)?.state === "on", part: modelPart({ cover: null, done: this._done(dev, phase, pct), color: this._filament(dev) }), ...this._modelState(dev) });
  }

  // What the drawing shows of the printer's state: the part cooling fan's speed, two nozzles and the one in use, the
  // door and the top cover open.
  _modelState(dev) {
    const active = this._s(dev.e.active_nozzle)?.state;
    return {
      fan: this._fanPct(dev, "fan_cooling", "fanctl_cooling") ?? 0,
      // Two nozzles when the printer reports both, one when it reports a single nozzle; else as the model is drawn.
      dual: dev.e.nozzle_left && dev.e.nozzle_right ? true : dev.e.nozzle ? false : undefined,
      active: active === "left" || active === "right" ? active : null,
      door: this._s(dev.e.door)?.state === "on",
      topCover: this._s(dev.e.top_cover)?.state === "on",
      // Snapmaker 2.0 under its enclosure; the U1's four tools (their filament's color, the one in use).
      enclosure: this._s(dev.e.enclosure)?.state === "on",
      tools: dev.tools ? this._toolStates(dev) : null,
    };
  }

  // The Snapmaker U1's four tools as the drawing shows them, T0…T3: their filament's color (null: empty or not told)
  // and the one in use (the active tool select, with or without filament sensors).
  _toolStates(dev) {
    const sel = this._s(dev.e.active_tool)?.state;
    return [0, 1, 2, 3].map((i) => {
      const id = dev.tools[i]?.filament;
      const a = id ? this._tray(dev, id)?.attributes || {} : {};
      return { color: a.empty ? null : filamentColor(a.color), active: sel === `T${i}` };
    });
  }

  // The model the card draws (Bambu Lab: A1, A1 mini, P1P, P1S, X1, H2D; Creality: K1, K1C, K1 SE, K1 Max, K2, K2 Pro,
  // K2 Plus, Ender-3 V3, V3 KE, V3 Plus, Hi; Snapmaker: U1, J1, Artisan, 2.0 A150 / A250 / A350; Elegoo: Centauri
  // Carbon, Neptune 4; Anycubic: Kobra S1, Kobra 2 / 3; Dremel: 3D20, 3D40, 3D45), null for any other printer or with `printer_picture: drawn` (the generic
  // drawn printer).
  _modelKind(dev) {
    if (this._config.printer_picture === "drawn") return null;
    if (dev.platform === "bambu_lab") return bambuModel(dev.model);
    if (dev.platform === "ha_creality_ws") return crealityModel(dev.model);
    if (dev.platform === "snapmaker_u1") return "u1";
    if (dev.platform === "snapmaker") return snapmakerModel(dev.model) || snapmakerModel(dev.name);
    if (dev.platform === "elegoo_printer") return elegooModel(dev.model) || elegooModel(dev.name);
    if (dev.platform === "anycubic_cloud") return anycubicModel(dev.model) || anycubicModel(dev.name);
    if (dev.platform === "dremel_3d_printer") return dremelModel(dev.model) || dremelModel(dev.name);
    // A U1 through the Moonraker integration, known by its device's model or name.
    if (dev.platform === "moonraker" && /snapmaker ?u1/i.test(`${dev.model} ${dev.name}`)) return "u1";
    return null;
  }

  // Whether the body shows the big progress (hero): always on the full card, only expanded on the mini card.
  _heroInBody() {
    return true;
  }

  // Header icon color: the phase, red when the printer reports an error.
  _iconState(dev, phase) {
    return this._error(dev, phase) ? "crit" : PHASE_CLASS[phase];
  }

  _zoomButton() {
    return "";
  }

  // The illustration's styles, only when it is shown.
  _bannerStyle() {
    return this._config.illustration === false ? "" : BANNER_STYLE;
  }

  _toggleZoom() {}

  _errorCard(key) {
    return `<style>${BASE_STYLE}</style><ha-card><div class="warning">${esc(key === "unknown_device" ? `${this._t(key)}: ${this._config.device}` : this._t(key))}</div></ha-card>`;
  }

  _accentStyle(dev) {
    const dark = this._hass.themes?.darkMode;
    return `:host { --pc-accent: ${brandOf(dev.platform).accent}; --pc-filament: ${this._filament(dev)}; } ${THEME_STYLE[dark ? "dark" : "light"]}`;
  }

  // The job buttons of the phase: Pause and Stop while printing, Resume and Stop while paused.
  _commands(dev, phase) {
    if (!JOB_PHASES.has(phase)) return [];
    const paused = phase === "paused" || phase === "attention";
    return [paused ? "resume" : "pause", "stop"].filter((cmd) => this._cmdEntity(dev, cmd));
  }

  // Button entity of a command. PrusaLink resumes a printer that needs attention with its own Continue button.
  _cmdEntity(dev, cmd) {
    return cmd === "resume" && this._phase === "attention" && dev.e.continue ? dev.e.continue : dev.e[cmd];
  }

  // Bambu Lab and PrusaLink make a button unavailable when the printer cannot take it (Pause while heating…).
  _cmdDisabled(id) {
    return this._offline() || this._s(id)?.state === "unavailable";
  }

  _cmdButton(dev, cmd, round = false) {
    const c = COMMANDS[cmd];
    const label = esc(this._t(cmd));
    const id = this._cmdEntity(dev, cmd);
    const disabled = this._cmdDisabled(id) ? " disabled" : "";
    return `<button class="btn ${c.cls}${round ? " round" : ""}" data-action="job" data-cmd="${cmd}" data-entity="${esc(id)}" title="${label}" aria-label="${label}"${disabled}>${svgIcon(ICONS[c.icon])}${round ? "" : `<span>${label}</span>`}</button>`;
  }

  _lightButton(dev, round = false) {
    const id = dev.e.light;
    const s = this._s(id);
    if (!id || this._config.show_light === false || !s) return "";
    const on = s.state === "on";
    const label = esc(this._t("light"));
    const disabled = s.state === "unavailable" ? " disabled" : "";
    return `<button class="btn${on ? " on" : ""}${round ? " round" : ""}" data-action="light" data-entity="${esc(id)}" title="${label}" aria-label="${label}" aria-pressed="${on}"${disabled}>${svgIcon(on ? ICONS.light_on : ICONS.light_off)}${round ? "" : `<span>${label}</span>`}</button>`;
  }

  // The printer's power (its smart plug): set by `power_entity`, shown even while the printer is off or offline.
  _powerButton(dev, round = false) {
    const id = dev.e.power;
    const s = this._s(id);
    if (!id || !s) return "";
    const on = s.state === "on";
    const label = esc(this._t("power"));
    const disabled = s.state === "unavailable" ? " disabled" : "";
    return `<button class="btn${on ? " on" : ""}${round ? " round" : ""}" data-action="power" data-entity="${esc(id)}" title="${label}" aria-label="${label}" aria-pressed="${on}"${disabled}>${svgIcon(ICONS.power)}${round ? "" : `<span>${label}</span>`}</button>`;
  }

  // The remaining-time line: "1 h 23 min · Ends 14:35" while a job runs, "Finished 5 minutes ago" after.
  // `split` (mini card): the estimated end on a line of its own.
  _timeLine(dev, phase, split = false) {
    const locale = this._locale();
    if (JOB_PHASES.has(phase)) {
      const { hours, end } = this._times(dev);
      if (hours === null && end === null) return "";
      const ends = end !== null ? esc(this._t("ends", { time: fmtClock(end, locale, this._hass) })) : "";
      if (split) {
        return `${hours !== null ? `<div class="remain">${esc(fmtHours(hours, locale))}</div>` : ""}${ends ? `<div class="line">${svgIcon(ICONS.clock)}<span>${ends}</span></div>` : ""}`;
      }
      return `<div class="remain">${hours !== null ? esc(fmtHours(hours, locale)) : ""}${ends ? ` <span class="muted">· ${ends}</span>` : ""}</div>`;
    }
    if (phase === "finished") {
      const s = this._s(dev.e.end_time);
      const at = valid(s) ? Date.parse(s.state) : Number.NaN;
      return Number.isFinite(at) && at <= Date.now() ? `<div class="line">${svgIcon(ICONS.flag)}<span>${esc(this._t("finished_ago", { when: ago(locale, at) }))}</span></div>` : "";
    }
    return "";
  }

  _ring(dev, phase, pct, inner) {
    const label = `${this._t("progress")} ${pct === null ? "—" : `${pct} %`}`;
    const badge = BADGES[phase] ? `<span class="pbadge ${PHASE_CLASS[phase]}">${BADGES[phase]}</span>` : "";
    return `<div class="ring clickable ${PHASE_CLASS[phase]} ${RING_ANIM[phase] || ""} ph-${phase}" role="button" tabindex="0" aria-label="${esc(label)}" data-entity="${esc(dev.e.progress || dev.e.status || "")}">${ringSvg(
      JOB_PHASES.has(phase) || phase === "finished" ? pct : 0,
    )}${inner}${badge}</div>`;
  }
}

export class PrinterCard extends PrinterBase {
  static getConfigElement() {
    return document.createElement("printer-3d-card-editor");
  }

  static getStubConfig(hass) {
    const p = resolve(hass)?.printers?.[0];
    return p ? { device: p.id } : {};
  }

  getCardSize() {
    return 7;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  _render() {
    const { dev, error } = findPrinter(this._hass, this._config);
    if (error) return this._errorCard(error);
    this._dev = dev;
    const c = this._config;
    const phase = phaseOf(dev, this._hass.states);
    this._phase = phase;
    const parts = [this._stage(dev, phase)];
    // Bambu Lab's hybrid / developer mode blocks the job's commands: a notice says why they are missing.
    const blocked = c.show_controls !== false && JOB_PHASES.has(phase) && this._s(dev.e.hybrid)?.state === "on";
    const buttons = c.show_controls !== false && !blocked ? this._commands(dev, phase).map((cmd) => this._cmdButton(dev, cmd)) : [];
    // The model stage has the light's button on the light itself.
    const toggles = this._powerButton(dev) + (this._modelKind(dev) ? "" : this._lightButton(dev));
    if (blocked) parts.push(`<div class="note notice" role="note">${svgIcon(ICONS.info)}<span>${esc(this._t("controls_blocked"))}</span></div>`);
    if (buttons.length || toggles) parts.push(`<div class="controls">${buttons.join("")}${toggles}</div>`);
    parts.push(this._speedControl(dev));
    // One row of tiles: the temperatures (and the plug), then the fans.
    const tiles = [...(c.show_temperatures !== false ? this._temperatureTiles(dev) : []), ...(c.show_fans !== false ? this._fanTiles(dev) : [])];
    if (tiles.length) parts.push(`<div class="tiles">${tiles.join("")}</div>`);
    if (c.show_health !== false) parts.push(this._health(dev));
    if (c.show_ams !== false) parts.push(this._ams(dev));
    if (c.show_job !== false) parts.push(this._job(dev, phase));
    if (c.show_objects !== false) parts.push(this._objects(dev, phase));
    if (c.show_history === true) parts.push(this._history(dev));
    return `<style>${BASE_STYLE}${FULL_STYLE}${this._bannerStyle()}${this._accentStyle(dev)}</style>
      <ha-card>
        ${this._header(dev, phase)}
        <div class="content">${parts.filter(Boolean).join("")}</div>
      </ha-card>`;
  }

  // The print's stage: its picture, the preview filling up layer by layer or the camera (live while Home Assistant
  // can stream it), switched by the round button in its corner; under it, the progress and the remaining time.
  _stage(dev, phase) {
    const pct = this._progress(dev, phase);
    return `<div class="stage ${PHASE_CLASS[phase]} ${RING_ANIM[phase] || ""} ph-${phase}">${this._media(dev, phase, pct)}${this._progressBlock(dev, phase, pct)}</div>`;
  }

  // The pictures the stage can show: the print's preview (cover image, job preview, thumbnail) and the camera.
  _views(dev) {
    const c = this._config;
    const shown = (id) => {
      const s = this._s(id);
      return s && s.state !== "unavailable" && s.attributes?.entity_picture ? id : null;
    };
    return { print: c.show_thumbnail !== false ? shown(dev.e.cover) : null, camera: c.show_camera !== false ? shown(dev.e.camera) : null };
  }

  // The view on screen: the last one chosen with the button (kept for this printer in the browser), else
  // `media_view`, else the print; the other one when it has no picture.
  _mediaView(dev, views) {
    let v = this._view ?? loadView(dev.id) ?? this._config.media_view ?? "print";
    if (!views[v]) v = v === "print" ? "camera" : "print";
    return views[v] ? v : null;
  }

  // How much of the print is done, 0 to 1, to fill its preview: by layer, else by progress (`preview_progress:
  // percent`: by progress, else by layer). Nothing outside a job.
  _done(dev, phase, pct) {
    if (phase === "finished") return 1;
    if (!JOB_PHASES.has(phase)) return null;
    const n = num(this._s(dev.e.layer));
    const total = num(this._s(dev.e.total_layers));
    const byLayer = n !== null && total ? clamp(n / total, 0, 1) : null;
    const byPct = pct === null ? null : pct / 100; // _progress: 0 to 100 already, null when unknown.
    return this._config.preview_progress === "percent" ? (byPct ?? byLayer) : (byLayer ?? byPct);
  }

  _media(dev, phase, pct) {
    const kind = this._modelKind(dev);
    if (kind) return this._modelMedia(dev, phase, pct, kind);
    const views = this._views(dev);
    const view = this._mediaView(dev, views);
    const badge = BADGES[phase] ? `<span class="pbadge ${PHASE_CLASS[phase]}">${BADGES[phase]}</span>` : "";
    // No picture: the drawn printer, animated by the phase.
    if (!view) {
      const id = dev.e.progress || dev.e.status || "";
      return `<div class="frame"><div class="media art clickable" role="button" tabindex="0" data-entity="${esc(id)}" aria-label="${esc(this._t("s_" + phase))}">${printerSvg(
        phase,
        pct,
        this._filament(dev),
      )}${badge}</div></div>`;
    }
    const id = views[view];
    const url = esc(this._s(id).attributes.entity_picture);
    let body;
    if (view === "print") {
      // In a box of the picture's own shape (measured once loaded), so that the level line spans the picture alone.
      const done = this._done(dev, phase, pct);
      const ar = this._ratios?.get(id) ?? 1;
      const todo = done === null ? 0 : Math.round((1 - done) * 1000) / 10;
      body = `<div class="pbox" data-ratio="${esc(id)}" style="--ar:${ar};--todo:${todo}%">${
        done === null || todo === 0
          ? `<img class="pic" src="${url}" alt="">`
          : `<img class="pic todo" src="${url}" alt=""><img class="pic done" src="${url}" alt=""><span class="level"></span>`
      }</div>`;
    } else {
      const live = id.startsWith("camera.") && this._config.camera_view !== "auto" && !this.preview;
      if (live) this._live = id;
      // The "Live" tag only once Home Assistant's player is there: until then the snapshot shows.
      const player = live && customElements.get("ha-camera-stream");
      const tag = player ? `<span class="tag"><span class="rec"></span>${esc(this._t("live"))}</span>` : "";
      // The snapshot alone (camera_view: auto, or until the player is loaded): refreshed every 10 s.
      const src = player ? url : esc(this._snapshot(id));
      body = `<img class="pic" src="${src}" alt="">${live ? `<slot name="live"></slot>${tag}` : ""}`;
    }
    const other = view === "print" ? "camera" : "print";
    const btn = (attrs, icon, label) => `<button class="mbtn" ${attrs} title="${esc(label)}" aria-label="${esc(label)}">${svgIcon(icon)}</button>`;
    const btns = [];
    if (views[other]) btns.push(btn(`data-action="media_view" data-view="${other}"`, other === "camera" ? ICONS.video : ICONS.cube, this._t(other === "camera" ? "view_camera" : "view_print")));
    if (view === "camera") btns.push(btn(`data-entity="${esc(id)}"`, ICONS.expand, this._t("open_camera")));
    return `<div class="frame"><div class="media ${view} clickable" role="button" tabindex="0" data-entity="${esc(id)}" aria-label="${esc(
      this._t(view === "print" ? "thumbnail" : "camera"),
    )}">${body}${badge}</div>${btns.length ? `<div class="mbtns">${btns.join("")}</div>` : ""}</div>`;
  }

  // The model stage: the Bambu Lab printer drawn as it stands on the desk (see model-picture.js), its AMS under it, the
  // live data placed where it belongs — nozzle on the toolhead, bed on the bed, the status on its screen, a light button
  // on the light, the Wi-Fi signal in the corner. The print's preview stands on the bed, filled up to the layer printed;
  // the camera shows through the printer's window (its glass door, or the frame of an open printer), or full width with
  // its AMS / CFS below (`camera_layout: wide`), switched with the corner button as on the plain stage.
  _modelMedia(dev, phase, pct, kind) {
    const c = this._config;
    const views = this._views(dev);
    let view = this._view ?? loadView(dev.id) ?? c.media_view ?? "print";
    if (view === "camera" && !views.camera) view = "print";
    const camera = view === "camera";
    const wide = camera && c.camera_layout === "wide";
    const night = isNight(this._hass, c);
    const ams = c.show_ams !== false ? this._amsSlots(dev, kind) : null;
    const light = this._s(dev.e.light);
    const status = JOB_PHASES.has(phase) && pct ? `${pct} %` : this._t(`s_${phase}`);
    const cover = views.print ? this._s(views.print).attributes.entity_picture : null;
    const part = modelPart({ cover, done: this._done(dev, phase, pct), color: this._filament(dev) });
    const st = wide ? null : modelStageSvg(kind, { status, light: light?.state === "on", camera, part, ...this._modelState(dev) }, ams?.svg, night);
    const r = (v) => Math.round(v * 100) / 100;
    const at = (x, y) => `left:${r(x / 4)}%;top:${r((y * 100) / st.h)}%`;
    const locale = this._locale();
    const [wx, wy, ww, wh] = st?.pts.win ?? [];
    const out = [];
    const info = [];
    if (wide && ams) {
      const dots = this._slotDots(ams.svg.slots);
      info.push(`<div class="camera-ams">${esc(ams.unit.name || this._t("ams"))}${dots}</div>`);
    }
    // `prefix`: shown before the value (L / R of a nozzle), left out of the spoken label, which names it already.
    const pill = (key, id, icon, cls, pos, text, sub = "", prefix = "") => {
      const label = esc(`${this._t(key)} ${text}${sub ? ` ${sub}` : ""}`);
      const group = wide && (key === "wifi" || key === "humidity") ? info : out;
      group.push(`<button class="mpill ${cls}" style="${pos}" data-entity="${esc(id)}" title="${label}" aria-label="${label}">${svgIcon(icon)}<span>${esc(prefix + text)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</button>`);
    };
    const temp = (cur, target) => {
      const s = this._s(dev.e[cur]);
      if (!s) return null;
      const tv = num(this._s(dev.e[target]));
      const side = cur === "nozzle_left" ? "L " : cur === "nozzle_right" ? "R " : "";
      return { key: cur, id: this._tempEntity(dev, cur), side, tone: temperatureTone(s, this._s(dev.e[target]), cur), text: fmtTemp(s, locale), sub: tv !== null && tv > 0 ? `/ ${fmtTemp(this._s(dev.e[target]), locale)}` : "" };
    };
    const nozzles = (dev.e.nozzle ? [["nozzle", "nozzle_target"]] : [["nozzle_left", "nozzle_left_target"], ["nozzle_right", "nozzle_right_target"]]).map(([a, b]) => temp(a, b)).filter(Boolean);
    const bed = temp("bed", "bed_target");
    if (c.show_temperatures !== false) {
      nozzles.forEach((n, i) => {
        const pos = wide ? `left:8px;bottom:${8 + i * 26}px` : camera ? at(wx + ww - 8, wy + 44 + i * 26) : at(st.pts.head[0] + 6, st.pts.head[1] + i * 26);
        pill(n.key, n.id, ICONS.nozzle_heat, `${n.tone}${camera ? (wide ? " glass" : " r glass") : ""}`, pos, n.text, n.sub, n.side);
      });
      if (bed) pill("bed", bed.id, ICONS.bed, `${bed.tone} ${camera ? "glass" : "r"}`, wide ? "right:8px;bottom:8px" : camera ? at(wx + 8, wy + wh - 18) : at(st.pts.bed[0] - 6, st.pts.bed[1] + 18), bed.text, bed.sub);
    }
    const dbm = num(this._s(dev.e.wifi));
    if (dbm !== null) pill("wifi", dev.e.wifi, ICONS.wifi, `corner w${dbm > -50 ? 5 : dbm > -60 ? 4 : dbm > -67 ? 3 : dbm > -70 ? 2 : 1}`, "", `${Math.round(dbm)} dBm`);
    if (ams?.unit) {
      const hum = num(this._s(ams.unit.e.humidity));
      const t = this._s(ams.unit.e.ams_temp);
      if (hum !== null) pill("humidity", ams.unit.e.humidity, ICONS.humidity, "r hum", wide ? "" : at(392, 248), `${Math.round(hum)} %`, valid(t) ? fmtTemp(t, locale) : "");
    }
    if (light && c.show_light !== false) {
      const on = light.state === "on";
      const lp = wide ? null : camera && OPEN_MODELS.has(kind) ? [wx + ww - 18, wy + 18] : st.pts.light;
      const label = esc(this._t("light"));
      out.push(
        `<button class="mlight${on ? " on" : ""}" style="${lp ? at(lp[0], lp[1]) : ""}" data-action="light" data-entity="${esc(dev.e.light)}" title="${label}" aria-label="${label}" aria-pressed="${on}"${light.state === "unavailable" ? " disabled" : ""}>${svgIcon(on ? ICONS.light_on : ICONS.light_off)}</button>`,
      );
    }
    let win = "";
    if (camera) {
      const id = views.camera;
      const url = esc(this._s(id).attributes.entity_picture);
      const live = id.startsWith("camera.") && c.camera_view !== "auto" && !this.preview;
      if (live) {
        this._live = id;
        this._liveFit = "cover";
      }
      const player = live && customElements.get("ha-camera-stream");
      const tag = player ? `<span class="tag"><span class="rec"></span>${esc(this._t("live"))}</span>` : "";
      const src = player ? url : esc(this._snapshot(id));
      const bounds = wide ? "" : `${at(wx, wy)};width:${r(ww / 4)}%;height:${r((wh * 100) / st.h)}%`;
      win = `<div class="mwin" style="${bounds}"><img class="pic" src="${src}" alt="">${live ? `<slot name="live"></slot>${tag}` : ""}</div>`;
    }
    const badge = BADGES[phase] ? `<span class="pbadge ${PHASE_CLASS[phase]}">${BADGES[phase]}</span>` : "";
    const btn = (attrs, icon, label) => `<button class="mbtn" ${attrs} title="${esc(label)}" aria-label="${esc(label)}">${svgIcon(icon)}</button>`;
    const btns = [];
    if (views.camera) btns.push(btn(`data-action="media_view" data-view="${camera ? "print" : "camera"}"`, camera ? ICONS.cube : ICONS.video, this._t(camera ? "view_print" : "view_camera")));
    if (camera) btns.push(btn(`data-entity="${esc(views.camera)}"`, ICONS.expand, this._t("open_camera")));
    const id = wide ? views.camera : dev.e.progress || dev.e.status || "";
    return `<div class="frame"><div class="mbox${night ? " night" : ""}${wide ? " wide-camera" : ""}" style="${wide ? "" : `--mh:${st.h}`}"><div class="media model ${camera ? "camera-in" : "print"} clickable" role="button" tabindex="0" data-entity="${esc(id)}" aria-label="${esc(
      this._t(wide ? "open_camera" : `s_${phase}`),
    )}">${st?.svg ?? ""}${win}${badge}</div><div class="mlayer">${out.join("")}${btns.length ? `<div class="mbtns">${btns.join("")}</div>` : ""}</div></div>${wide ? `<div class="camera-info">${info.join("")}</div>` : ""}</div>`;
  }

  // The AMS drawn under the printer: the unit in use (else the first), its four slots in their colors (letter of the
  // unit and slot number, as Bambu Lab names them), the external spool beside it. An open printer stands by an AMS
  // Lite, an enclosed one on an AMS.
  _amsSlots(dev, kind) {
    // The U1's spools hang on its sides, in the drawing.
    if (!dev.ams.length || kind === "u1") return null;
    const active = (id) => {
      const a = this._tray(dev, id)?.attributes;
      return !!a?.active && !a.empty;
    };
    const index = Math.max(0, dev.ams.findIndex((u) => u.trays.some(active)));
    const unit = dev.ams[index];
    const letter = String.fromCharCode(65 + index);
    // Creality names a CFS slot by its box and a letter (1A…1D), Bambu Lab an AMS slot by a letter and a number (A1…A4).
    const box = /^CFS (\d+)$/.exec(unit.name || "");
    const slotLabel = (i) => (box ? `${box[1]}${String.fromCharCode(65 + i)}` : unit.model === "U1" ? `T${i}` : `${letter}${i + 1}`);
    // White label on a dark filament, dark on a light one; a mostly see-through filament shows the AMS's light window.
    const dark = (c) => {
      const hex = /^#([0-9a-f]{6})$/i.exec(c || "");
      const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(c || "");
      if (!hex && !rgba) return true;
      const [r, g, b, a] = hex ? [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1) : rgba.slice(1).map(Number);
      return a >= 0.5 && 0.299 * r + 0.587 * g + 0.114 * b < 150;
    };
    const slots = unit.trays.slice(0, 4).map((id, i) => {
      const a = this._tray(dev, id)?.attributes || {};
      const color = a.empty ? null : filamentColor(a.color);
      return { color, colors: this._colors(a), label: slotLabel(i), active: active(id), dark: dark(color) };
    });
    const sp = dev.spools[0] && this._tray(dev, dev.spools[0]);
    const ext = sp ? { color: sp.attributes?.empty ? null : filamentColor(sp.attributes?.color), active: active(dev.spools[0]) } : null;
    const lite = OPEN_MODELS.has(kind) || /lite/i.test(unit.model || "");
    return { unit, svg: { lite, slots, ext, drying: this._s(unit.e.drying)?.state === "on", more: dev.ams.length - 1 } };
  }

  // The colors of a multi-color filament ("#RRGGBBAA" list), null for a single color.
  _colors(a) {
    const list = Array.isArray(a?.cols) ? a.cols.map(filamentColor).filter(Boolean) : [];
    return list.length > 1 ? list.slice(0, 6) : null;
  }

  // The printer's fans: their speed, the icon turning faster with it; a press opens the fan (its controls) or its sensor.
  _fanTiles(dev) {
    const tiles = FANS.map(([label, sensor, fan]) => {
      const name = this._t(label);
      // A fan read in revolutions per minute (PrusaLink): its rpm, the icon turning at a steady pace.
      const rpm = this._s(dev.e[sensor]);
      if (rpm?.attributes?.unit_of_measurement === "rpm" && num(rpm) !== null) {
        const v = num(rpm);
        return this._tile(dev.e[sensor], ICONS.fan, name, `${esc(fmtNum(Math.round(v), this._locale(), 0))} rpm`, `fan${v > 0 ? " on" : ""}`, "", v > 0 ? "--spin:1s" : "");
      }
      const pct = this._fanPct(dev, sensor, fan);
      if (pct === null) return "";
      const on = pct > 0;
      const spin = on ? `--spin:${(60 / Math.min(100, pct)).toFixed(2)}s;--tint:${5 + Math.round(Math.min(100, pct) / 10)}%` : "";
      return this._tile(dev.e[fan] || dev.e[sensor], ICONS.fan, name, `${Math.round(pct)} %`, `fan${on ? " on" : ""}`, "", spin);
    });
    return tiles.filter(Boolean);
  }

  // A fan's speed in percent: its speed sensor, else its fan entity (off: 0, on: its percentage); null when neither.
  _fanPct(dev, sensor, fan) {
    const v = num(this._s(dev.e[sensor]));
    if (v !== null) return v;
    const fs = this._s(dev.e[fan]);
    // A fan set as a number (Moonraker): its value, in percent.
    if (String(dev.e[fan]).startsWith("number.")) return num(fs);
    if (!fs || !["on", "off"].includes(fs.state)) return null;
    const p = Number(fs.attributes?.percentage);
    return fs.state === "off" ? 0 : Number.isFinite(p) ? p : 100;
  }

  // The objects of the print (Bambu Lab): a press skips one, after a confirmation; the skipped ones stay, crossed out.
  // Shown while a print with two objects or more runs.
  _objects(dev, phase) {
    const objs = this._s(dev.e.objects)?.attributes?.objects;
    if (!JOB_PHASES.has(phase) || !objs || typeof objs !== "object") return "";
    const entries = Object.entries(objs);
    if (entries.length < 2) return "";
    // Only the skipped objects of this plate count (the list may still hold some of an earlier print).
    const ids = new Set(entries.map(([id]) => String(id)));
    const skipped = new Set((this._s(dev.e.skipped)?.attributes?.objects || []).map(String).filter((id) => ids.has(id)));
    const items = entries.map(([id, name]) => {
      const off = skipped.has(String(id));
      const label = String(name || id);
      return `<button class="obj" ${off ? "disabled" : `data-action="skip" data-object="${esc(id)}" data-label="${esc(label)}"`} title="${esc(off ? `${label} · ${this._t("skipped")}` : `${this._t("skip")} ${label}`)}">${svgIcon(ICONS.cube)}<span>${esc(label)}</span></button>`;
    });
    const count = `${entries.length - skipped.size} / ${entries.length}`;
    return this._section("objects", ICONS.cube, this._t("objects"), `<div class="objects">${items.join("")}</div>`, count, [], `${this._t("objects")} · ${count}`);
  }

  // The speed profile as buttons (Bambu Lab's speed select): a press sets it. Read-only when the printer takes no
  // change (no select, as in cloud mode; select unavailable; hybrid mode): show just the locked profile.
  _speedControl(dev) {
    this._speedShown = false;
    // The speed is set during a print only (Bambu Lab's speed select is available while the printer runs).
    if (this._config.show_speed === false || !JOB_PHASES.has(this._phase)) return "";
    const sel = this._s(dev.e.speed_select);
    const sensor = this._s(dev.e.speed);
    const PROFILES = ["silent", "standard", "sport", "ludicrous"];
    let options;
    let current;
    let editable = false;
    if (sel && Array.isArray(sel.attributes?.options) && sel.attributes.options.length) {
      options = sel.attributes.options;
      current = sel.state;
      editable = valid(sel) && !this._offline() && this._s(dev.e.hybrid)?.state !== "on";
      if (!valid(sel) && valid(sensor)) current = sensor.state;
    } else if (dev.platform === "bambu_lab" && valid(sensor) && PROFILES.includes(String(sensor.state).toLowerCase())) {
      options = PROFILES;
      current = sensor.state;
    } else if (dev.e.speed_set && this._s(dev.e.speed_set)) {
      // Creality: the speed mode is a percentage (number entity); a mode sets its percentage. The speed itself stays a tile.
      const set = this._s(dev.e.speed_set);
      const v = num(set);
      options = Object.keys(CREALITY_SPEEDS);
      current = options.find((o) => CREALITY_SPEEDS[o] === Math.round(v ?? -1)) ?? "";
      editable = valid(set) && !this._offline();
      const buttons = options.map((o) => {
        const on = o === current;
        const act = editable ? ` data-action="speed" data-entity="${esc(dev.e.speed_set)}" data-value="${CREALITY_SPEEDS[o]}"` : " disabled";
        const label = this._t(`speed_${o}`);
        return `<button class="sopt${on ? " on" : ""}"${act} aria-pressed="${on}" title="${esc(`${label} · ${CREALITY_SPEEDS[o]} %`)}">${esc(label)}</button>`;
      });
      return `<div class="speed-block"><div class="speed${editable ? "" : " ro"}" role="group" aria-label="${esc(this._t("speed"))}">${buttons.join("")}</div></div>`;
    } else return "";
    this._speedShown = true;
    const cur = String(current).toLowerCase();
    const label = (o) => {
      const k = `speed_${String(o).toLowerCase()}`;
      const tr = this._t(k);
      return tr === k ? pretty(o) : tr;
    };
    if (!editable) {
      const profile = options.find((o) => String(o).toLowerCase() === cur) ?? PROFILES.find((o) => o === cur);
      const value = profile ? label(profile) : valid(sensor) ? this._fmtState(sensor) : "—";
      const hint = esc(this._t("speed_readonly"));
      return `<div class="note speed-summary" title="${hint}" role="note" aria-description="${hint}">${svgIcon(ICONS.lock)}<span>${esc(this._t("speed"))} · <strong>${esc(value)}</strong></span></div>`;
    }
    const buttons = options.map((o) => {
      const on = String(o).toLowerCase() === cur;
      return `<button class="sopt${on ? " on" : ""}" data-action="speed" data-entity="${esc(sel.entity_id)}" data-option="${esc(o)}" aria-pressed="${on}" title="${esc(label(o))}">${esc(label(o))}</button>`;
    });
    return `<div class="speed-block"><div class="speed" role="group" aria-label="${esc(this._t("speed"))}">${buttons.join("")}</div></div>`;
  }

  // The health line: online, HMS errors, a firmware update, and the Wi-Fi signal when the picture does not show it.
  _health(dev) {
    const chips = [];
    const chip = (id, cls, text) => chips.push(`<span class="chip clickable ${cls}" role="button" tabindex="0" data-entity="${esc(id)}"><span class="dot"></span><span class="chip-text">${esc(text)}</span></span>`);
    const online = this._s(dev.e.online);
    if (online?.state === "off") chip(dev.e.online, "crit", this._t("s_offline"));
    const hms = this._s(dev.e.hms);
    if (hms?.state === "off") chip(dev.e.hms, "ok", this._t("hms_ok"));
    const fw = this._s(dev.e.firmware);
    if (fw?.state === "on") chip(dev.e.firmware, "warn", this._t("firmware_update"));
    if (this._s(dev.e.door)?.state === "on") chip(dev.e.door, "warn", this._t("door_open"));
    if (this._s(dev.e.top_cover)?.state === "on") chip(dev.e.top_cover, "warn", this._t("top_cover_open"));
    const hours = num(this._s(dev.e.usage_hours));
    if (hours !== null) chip(dev.e.usage_hours, "idle", this._t("usage_hours", { n: fmtNum(Math.round(hours), this._locale()) }));
    const dbm = num(this._s(dev.e.wifi));
    if (dbm !== null && !this._modelKind(dev)) chip(dev.e.wifi, dbm > -60 ? "ok" : dbm > -70 ? "warn" : "crit", `${this._t("wifi")} ${Math.round(dbm)} dBm`);
    return chips.length ? `<div class="health">${chips.join("")}</div>` : "";
  }

  // An AMS unit's gauges: temperature and humidity as half rings, the humidity level (1 to 5) as steps.
  _gauges(u) {
    const locale = this._locale();
    const arc = (v, max) => {
      const a = Math.PI * (1 - clamp(v / max, 0, 1));
      const x = Math.round((32 + 26 * Math.cos(a)) * 10) / 10;
      const y = Math.round((32 - 26 * Math.sin(a)) * 10) / 10;
      return `<svg viewBox="0 0 64 36" aria-hidden="true"><path class="track" d="M6 32 A26 26 0 0 1 58 32"/>${v > 0 ? `<path class="val" d="M6 32 A26 26 0 0 1 ${x} ${y}"/>` : ""}</svg>`;
    };
    const out = [];
    const temp = this._s(u.e.ams_temp);
    const t = num(temp);
    if (t !== null) out.push(`<div class="gauge temp clickable" role="button" tabindex="0" data-entity="${esc(u.e.ams_temp)}">${arc(t, 60)}<b>${esc(fmtTemp(temp, locale))}</b><span>${esc(this._t("temperature"))}</span></div>`);
    const hum = num(this._s(u.e.humidity));
    if (hum !== null) out.push(`<div class="gauge hum clickable" role="button" tabindex="0" data-entity="${esc(u.e.humidity)}">${arc(hum, 100)}<b>${Math.round(hum)} %</b><span>${esc(this._t("humidity"))}</span></div>`);
    const idx = num(this._s(u.e.humidity_index));
    if (idx !== null) {
      const n = clamp(Math.round(idx), 0, 5);
      out.push(`<div class="gauge lvl clickable" role="button" tabindex="0" data-entity="${esc(u.e.humidity_index)}"><span class="steps">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="f"' : ""}></i>`).join("")}</span><b class="lvl">${n} / 5</b><span>${esc(this._t("humidity_level"))}</span></div>`);
    }
    return out.length > 1 ? `<div class="gauges">${out.join("")}</div>` : "";
  }

  // The 24 h history (`show_history`), folded by default and fetched only once unfolded (then every 5 minutes at most):
  // the plug's power, the nozzle and bed temperatures, the AMS temperature and humidity.
  _history(dev) {
    const unit = dev.ams[0];
    const groups = [
      ["power", [[dev.e.power_w, "c1", "power", "W"]]],
      ["temperatures", [[dev.e.nozzle || dev.e.nozzle_left, "c2", "nozzle"], [dev.e.bed, "c3", "bed"]]],
      ["hist_ams", [[unit?.e.ams_temp, "c4", "temperature"], [unit?.e.humidity, "c5", "humidity"]]],
    ]
      .map(([label, lines]) => [label, lines.filter(([id]) => id && this._s(id))])
      .filter(([, lines]) => lines.length);
    if (!groups.length) return "";
    let body = "";
    if (!this._isCollapsed("history")) {
      const ids = groups.flatMap(([, lines]) => lines.map(([id]) => id));
      this._loadHistory(ids);
      const data = this._hist?.key === ids.join(",") ? this._hist.data : null;
      body = data
        ? `<div class="hists">${groups.map(([label, lines]) => this._histChart(label, lines, data)).join("")}</div>`
        : `<div class="note">${esc(this._t(this._hass.callWS && !this._hist?.failed ? "hist_loading" : "hist_empty"))}</div>`;
    }
    return this._section("history", ICONS.chart, this._t("history"), body);
  }

  _loadHistory(ids) {
    const key = ids.join(",");
    const now = Date.now();
    if (!this._hass.callWS || (this._hist?.key === key && (this._hist.loading || now - this._hist.at < 300000))) return;
    this._hist = { key, at: now, loading: true, failed: false, data: this._hist?.key === key ? this._hist.data : null };
    Promise.resolve(
      this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(now - 864e5).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      }),
    )
      .then((res) => {
        if (this._hist?.key !== key) return;
        this._hist = { key, at: Date.now(), loading: false, data: res || {} };
        this._html = "";
        this._update();
      })
      .catch(() => {
        // Failed: "No history" (not "Loading…" for good), asked again 5 minutes later.
        if (this._hist?.key !== key) return;
        this._hist = { ...this._hist, loading: false, failed: true };
        this._html = "";
        this._update();
      });
  }

  // One chart: each line as 48 steps of half an hour (the last value known in each), on a shared scale.
  _histChart(label, lines, data) {
    const end = this._hist?.at ?? Date.now();
    const start = end - 864e5;
    const N = 48;
    const series = lines.map(([id]) => {
      const pts = (data[id] || [])
        .map((p) => [(p.lu ?? p.lc) !== undefined ? (p.lu ?? p.lc) * 1000 : Date.parse(p.last_updated || p.last_changed), parseFloat(p.s ?? p.state)])
        .filter(([t, v]) => Number.isFinite(t) && Number.isFinite(v))
        .sort((a, b) => a[0] - b[0]);
      const out = [];
      let j = 0;
      let last = null;
      for (let i = 0; i < N; i++) {
        const t = start + ((i + 1) * 864e5) / N;
        while (j < pts.length && pts[j][0] <= t) last = pts[j++][1];
        out.push(last);
      }
      return out;
    });
    const all = series.flat().filter((v) => v !== null);
    if (!all.length) return "";
    const lo = Math.min(0, ...all);
    const hi = Math.max(...all, lo + 1);
    const locale = this._locale();
    const poly = (vals) => {
      const pts = vals.map((v, i) => (v === null ? null : `${Math.round((i * 3000) / (N - 1)) / 10},${Math.round((42 - ((v - lo) / (hi - lo)) * 38) * 10) / 10}`)).filter(Boolean);
      return pts.length > 1 ? `<polyline points="${pts.join(" ")}"/>` : "";
    };
    const legend = lines
      .map(([id, cls, key, unit]) => {
        const s = this._s(id);
        const v = num(s);
        const text = v === null ? "—" : s.attributes?.unit_of_measurement?.startsWith("°") ? fmtTemp(s, locale) : `${fmtNum(v, locale, 0)} ${unit || s.attributes?.unit_of_measurement || ""}`.trim();
        return `<span class="${cls}"><i></i>${esc(lines.length > 1 ? `${this._t(key)} ${text}` : text)}</span>`;
      })
      .join("");
    return `<div class="hist clickable" role="button" tabindex="0" data-entity="${esc(lines[0][0])}"><div class="hh"><span>${esc(this._t(label))}</span><span class="lg">${legend}</span></div><svg viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">${series
      .map((vals, i) => `<g class="${lines[i][1]}">${poly(vals)}</g>`)
      .join("")}</svg></div>`;
  }

  // The progress under the picture: the big percentage (or the state), the remaining time and the estimated end, the
  // bar in the phase's color, and the layer and the stage.
  _progressBlock(dev, phase, pct) {
    const job = JOB_PHASES.has(phase);
    // Preparing before the first percent: the state as the big word and a bar that waits (stripes across).
    const waiting = phase === "preparing" && !pct;
    const shown = (job && !waiting) || (phase === "finished" && pct !== null);
    const label = `${this._t("progress")} ${pct === null ? "—" : `${pct} %`}`;
    const big = shown
      ? `<div class="big clickable" role="button" tabindex="0" data-entity="${esc(dev.e.progress || dev.e.status || "")}" aria-label="${esc(label)}">${pct === null ? "—" : `${pct}<small>%</small>`}</div>`
      : `<div class="big word">${esc(phase === "finished" ? this._t("done") : phase === "idle" ? this._t("ready") : this._t(`s_${phase}`))}</div>`;
    const err = this._error(dev, phase);
    const meta = [];
    const layers = job || phase === "finished" ? this._layers(dev) : "";
    if (layers) meta.push(`<div class="line clickable" role="button" tabindex="0" data-entity="${esc(dev.e.layer)}">${svgIcon(ICONS.layers)}<span>${esc(layers)}</span></div>`);
    const stage = job && dev.e.stage ? this._fmtState(this._s(dev.e.stage)) : null;
    if (stage && stage.toLowerCase() !== this._t(`s_${phase}`).toLowerCase()) meta.push(`<div class="line clickable" role="button" tabindex="0" data-entity="${esc(dev.e.stage)}">${svgIcon(ICONS.info)}<span>${esc(stage)}</span></div>`);
    const bar = shown || waiting ? `<div class="pbar${waiting ? " waiting" : ""}"><div style="width:${waiting ? 100 : (pct ?? 0)}%"></div></div>` : "";
    const hms = this._s(dev.e.hms)?.state === "on";
    const link = hms ? ` role="button" tabindex="0" data-entity="${esc(dev.e.hms)}" title="${esc(this._t("hms_error"))}"` : "";
    return `<div class="progress">
      ${err ? `<div class="alert-line${hms ? " clickable" : ""}"${link}>${svgIcon(ICONS.alert)}<span>${esc(err)}</span></div>` : ""}
      <div class="prow">${big}<div class="ptime">${this._timeLine(dev, phase, true)}</div></div>
      ${bar}${meta.length ? `<div class="pmeta">${meta.join("")}</div>` : ""}
    </div>`;
  }

  _isCollapsed(key) {
    if (this._toggled?.has(key)) return this._toggled.get(key);
    const c = this._config.collapsed ?? DEFAULT_COLLAPSED;
    return (Array.isArray(c) ? c : [c]).includes(key);
  }

  _slotDots(slots) {
    return slots.map(({ color, label, active }) =>
      `<i class="${active ? "selected" : color ? "" : "blank"}" title="${esc(label)}"${color ? ` style="background:${color}"` : ""}></i>`
    ).join("");
  }

  // A section folded or not; folded, its title carries a summary on the right (`detail` as a pill, the AMS slots as
  // dots). `open`: the title once unfolded, when it says more than the label alone.
  _section(key, icon, label, body, detail = "", slots = [], open = label) {
    const closed = this._isCollapsed(key);
    const dots = closed ? this._slotDots(slots) : "";
    const summary = closed && (detail || dots) ? `<span class="summary">${dots}${detail ? `<b>${esc(detail)}</b>` : ""}</span>` : "";
    return `<div class="section"><div class="section-title toggle" role="button" tabindex="0" data-action="toggle_section" data-section="${key}" aria-expanded="${!closed}">${svgIcon(icon)}<span>${esc(
      closed ? label : open,
    )}</span>${summary}${svgIcon(ICONS.chevron_down, "chevron")}</div>${closed ? "" : body}</div>`;
  }

  _tile(id, icon, label, value, cls = "", title = "", style = "") {
    const v = title ? `<div class="v ellipsis" title="${esc(title)}">${value}</div>` : `<div class="v">${value}</div>`;
    return `<div class="tile clickable ${cls}"${style ? ` style="${style}"` : ""} role="button" tabindex="0" data-entity="${esc(id || "")}"><div class="k">${svgIcon(icon)}<span>${esc(label)}</span></div>${v}</div>`;
  }

  _temperatureTiles(dev) {
    const locale = this._locale();
    const tiles = [];
    const nozzles = dev.e.nozzle ? [["nozzle", "nozzle_target", "nozzle"]] : [
      ["nozzle_left", "nozzle_left_target", "nozzle_left"],
      ["nozzle_right", "nozzle_right_target", "nozzle_right"],
    ];
    // The model stage shows the nozzle and the bed on the drawing: only the chamber stays a tile.
    const onPicture = this._modelKind(dev) ? [] : [...nozzles.map((n) => [...n, ICONS.nozzle_heat]), ["bed", "bed_target", "bed", ICONS.bed]];
    for (const [cur, target, label, icon] of [...onPicture, ["chamber", "chamber_target", "chamber", ICONS.chamber]]) {
      const s = this._s(dev.e[cur]);
      if (!s) continue;
      const tg = this._s(dev.e[target]);
      const tv = num(tg);
      const heating = tv !== null && tv > 0;
      tiles.push(this._tile(this._tempEntity(dev, cur), icon, this._t(label), `${esc(fmtTemp(s, locale))}${heating ? ` <small>/ ${esc(fmtTemp(tg, locale))}</small>` : ""}`, temperatureTone(s, tg, cur)));
    }
    // The smart plug's power and current (power_entity's device, or `entities`).
    const w = num(this._s(dev.e.power_w));
    if (w !== null) tiles.push(this._tile(dev.e.power_w, ICONS.flash, this._t("power"), `${esc(fmtNum(w, locale, w < 10 ? 1 : 0))} W`));
    const a = num(this._s(dev.e.current));
    if (a !== null) tiles.push(this._tile(dev.e.current, ICONS.current_ac, this._t("current"), `${esc(fmtNum(a, locale, 2))} A`));
    return tiles;
  }

  // The estimated cost of the whole job (`filament_price` per kg, `energy_price` or `energy_price_entity` per kWh, all
  // optional), in Home Assistant's currency: the job's filament weight (the slicer's figure for the whole print) at the price of a kilo,
  // plus the job's whole duration (elapsed + remaining) at the smart plug's power while it prints. The electricity is
  // read only while a job runs (a finished printer draws its idle power): once it ends, the last estimate is kept,
  // as while the price's entity is unavailable (not for a new job: another start, or an elapsed time gone back).
  // Null when neither price is set or nothing to price is known.
  _cost(dev, phase, weight, elapsed) {
    if (!JOB_PHASES.has(phase) && phase !== "finished") return null;
    const fp = Number(this._config.filament_price);
    const ep = energyPrice(this._hass, this._config);
    let total = 0;
    let priced = false;
    if (fp > 0 && weight !== null) {
      total += (weight / 1000) * fp;
      priced = true;
    }
    if (ep !== null || this._config.energy_price_entity) {
      const watts = num(this._s(dev.e.power_w));
      const left = this._times(dev).hours;
      const job = `${dev.id}:${this._s(dev.e.start_time)?.state ?? ""}`;
      const running = JOB_PHASES.has(phase);
      if (running && ep !== null && watts !== null && elapsed !== null) {
        this._energyCost = { job, elapsed, value: ((elapsed + (left ?? 0)) * watts * ep) / 1000 };
      } else if ((running && ep !== null) || this._energyCost?.job !== job || (running && elapsed !== null && elapsed < this._energyCost.elapsed)) {
        this._energyCost = null;
      } else if (running && elapsed !== null) {
        this._energyCost.elapsed = elapsed;
      }
      if (this._energyCost) {
        total += this._energyCost.value;
        priced = true;
      }
    }
    if (!priced) return null;
    const currency = this._hass?.config?.currency || "EUR";
    try {
      return `≈ ${new Intl.NumberFormat(this._locale(), { style: "currency", currency }).format(total)}`;
    } catch {
      return `≈ ${fmtNum(total, this._locale(), 2)} ${currency}`;
    }
  }

  // One AMS slot or external spool: the spool drawn in its filament's color, as full as what is left, then the type,
  // the name and the percentage left. The slot in use is outlined; its spool turns while printing.
  _slot(dev, id, position = "") {
    const s = this._tray(dev, id);
    if (!s) return "";
    const a = s.attributes || {};
    const empty = a.empty === true || (!valid(s) && !a.type) || String(s.state).toLowerCase() === "empty";
    const remain = Number(a.remain);
    const bambu = dev.platform === "bambu_lab";
    const known = !empty && Number.isFinite(remain) && remain >= 0 &&
      (!bambu || (a.remain != null && String(a.remain).trim() !== "" && remain <= 100));
    const level = known ? remain / 100 : 1;
    const color = empty ? null : filamentColor(a.color) || "var(--pc-idle)";
    const clip = `pc-spool-${id.replace(/[^a-z0-9_]/gi, "_")}`;
    const temps = Number(a.nozzle_temp_min) > 0 && Number(a.nozzle_temp_max) > 0 ? `${a.nozzle_temp_min}–${a.nozzle_temp_max} °C` : "";
    const k = Number(a.k_value) > 0 ? `K ${Number(a.k_value).toFixed(3)}` : "";
    const label = empty ? this._t("empty") : [a.type, valid(s) ? s.state : "", known ? `${Math.round(remain)} %` : "", temps, k].filter(Boolean).join(", ");
    const feeding = a.active && this._phase === "printing" ? " feeding" : "";
    // A Snapmaker U1 slot is a tool: its number before the filament (T0 · PLA).
    const n = dev.parts?.[id]?.tool;
    const tool = n === undefined ? "" : `T${n} · `;
    const active = a.active && !empty;
    const description = esc(position ? `${position} · ${label}` : label);
    return `<div class="slot clickable${empty ? " empty" : ""}${active ? " active" : ""}${feeding}" role="button" tabindex="0" data-entity="${esc(id)}" aria-label="${description}" title="${description}"${active && bambu ? ' aria-current="true"' : ""}>
      ${position ? `<span class="position">${esc(position)}</span>` : ""}
      ${spoolSvg(color, level, clip, empty ? null : this._colors(a))}
      <span class="ftype">${esc(`${tool}${empty ? this._t("empty") : a.type || "—"}`)}</span>
      <span class="fname">${esc(empty ? "" : valid(s) ? s.state : "")}</span>${
        known ? `<span class="fleft${remain <= 10 ? " crit" : remain <= 25 ? " warn" : ""}">${Math.round(remain)} %</span>` : ""
      }${known && bambu ? `<span class="remaining" aria-hidden="true"><i style="width:${remain}%"></i></span>` : ""}</div>`;
  }

  _ams(dev) {
    const locale = this._locale();
    const bambu = dev.platform === "bambu_lab";
    const units = dev.ams.map((u, index) => {
      const hum = num(this._s(u.e.humidity));
      const idx = num(this._s(u.e.humidity_index));
      const temp = this._s(u.e.ams_temp);
      const drying = this._s(u.e.drying)?.state === "on";
      const left = hoursOf(this._s(u.e.drying_left));
      const dryTemp = this._s(u.e.drying_temp);
      const dry = drying
        ? `<span class="dry clickable" role="button" tabindex="0" data-entity="${esc(u.e.drying)}">${esc(
            [this._t("drying"), valid(dryTemp) ? fmtTemp(dryTemp, locale) : "", left !== null ? this._t("drying_left", { time: fmtHours(left, locale) }) : ""].filter(Boolean).join(" · "),
          )}</span>`
        : "";
      const meta = [
        dry,
        hum !== null ? `<span class="hum clickable" role="button" tabindex="0" data-entity="${esc(u.e.humidity)}" title="${esc(this._t("humidity"))}">${svgIcon(ICONS.humidity)}${Math.round(hum)} %</span>` : idx !== null ? `<span class="hum clickable" role="button" tabindex="0" data-entity="${esc(u.e.humidity_index)}" title="${esc(this._t("humidity"))}">${svgIcon(ICONS.humidity)}${Math.round(idx)}/5</span>` : "",
        valid(temp) ? `<span class="hum">${svgIcon(ICONS.thermometer)}${esc(fmtTemp(temp, locale))}</span>` : "",
      ].join("");
      const slots = u.trays.map((id, i) => this._slot(dev, id, bambu ? `${String.fromCharCode(65 + index)}${i + 1}` : "")).join("");
      return `<div class="unit"><div class="unit-head"><span class="unit-name">${esc(u.name)}</span>${meta}</div><div class="slots">${slots}</div>${this._gauges(u)}</div>`;
    });
    if (dev.spools.length) {
      units.push(`<div class="unit"><div class="unit-head"><span class="unit-name">${esc(this._t("external_spool"))}</span></div><div class="slots">${dev.spools.map((id) => this._slot(dev, id)).join("")}</div></div>`);
    }
    const slots = bambu && this._isCollapsed("ams") ? this._amsSlots(dev, this._modelKind(dev))?.svg.slots : [];
    // Folded: the slots of the unit in use as dots, and how many units when there are several.
    const count = bambu && dev.ams.length > 1 ? `${dev.ams.length} AMS` : "";
    return units.length ? this._section("ams", ICONS.ams, this._t("ams"), `<div class="ams${bambu ? " bambu" : ""}">${units.join("")}</div>`, count, slots) : "";
  }

  _job(dev, phase) {
    const locale = this._locale();
    const tiles = [];
    const start = this._s(dev.e.start_time);
    const at = valid(start) ? Date.parse(start.state) : Number.NaN;
    if (Number.isFinite(at) && (JOB_PHASES.has(phase) || phase === "finished")) tiles.push(this._tile(dev.e.start_time, ICONS.start, this._t("started"), esc(fmtClock(at, locale, this._hass))));
    const elapsed = hoursOf(this._s(dev.e.elapsed));
    if (elapsed !== null && (JOB_PHASES.has(phase) || phase === "finished")) tiles.push(this._tile(dev.e.elapsed, ICONS.timer_outline, this._t("elapsed"), esc(fmtHours(elapsed, locale))));
    const weight = num(this._s(dev.e.weight));
    if (weight !== null) tiles.push(this._tile(dev.e.weight, ICONS.weight, this._t("weight"), esc(fmtUnit(weight, "gram", locale, 1))));
    const cost = this._cost(dev, phase, weight, elapsed);
    if (cost !== null) tiles.push(this._tile(dev.e.weight || dev.e.power_w, ICONS.cash, this._t("cost"), esc(cost)));
    const len = this._s(dev.e.length);
    const lv = num(len);
    if (lv !== null) {
      const unit = len.attributes?.unit_of_measurement === "mm" ? "millimeter" : "meter";
      tiles.push(this._tile(dev.e.length, ICONS.length, this._t("length"), esc(fmtUnit(lv, unit, locale, 2))));
    }
    const speed = this._s(dev.e.speed);
    if (valid(speed) && !this._speedShown) {
      const u = speed.attributes?.unit_of_measurement;
      const v = num(speed);
      const text = u === "%" && v !== null ? `${Math.round(v)} %` : u && v !== null ? `${fmtUnit(Math.round(v), "millimeter-per-second", locale)}` : this._fmtState(speed);
      tiles.push(this._tile(dev.e.speed, ICONS.speed, this._t("speed"), esc(u === "mm/s" || u === "%" || !u ? text : `${Math.round(v ?? 0)} ${u}`)));
    }
    // The flow (PrusaLink, Creality): a press opens the flow to set when there is one.
    const flow = num(this._s(dev.e.flow) || this._s(dev.e.flow_set));
    if (flow !== null) tiles.push(this._tile(dev.e.flow_set || dev.e.flow, ICONS.flow, this._t("flow"), `${Math.round(flow)} %`));
    // The nozzle fitted (diameter and type) and the build plate.
    // On a dual-nozzle printer, the diameter of the nozzle in use.
    const side = this._s(dev.e.active_nozzle)?.state;
    const diaId = (side === "left" || side === "right" ? dev.e[`nozzle_diameter_${side}`] : null) || dev.e.nozzle_diameter || dev.e.nozzle_diameter_left;
    const dia = num(this._s(diaId));
    const ntype = this._s(dev.e.nozzle_type);
    const nozzle = [dia !== null ? `${fmtNum(dia, locale, 1)} mm` : "", valid(ntype) && ntype.state !== "unknown" ? this._fmtState(ntype) : ""].filter(Boolean).join(" · ");
    if (nozzle) tiles.push(this._tile(dev.e.nozzle_type || diaId, ICONS.nozzle, this._t("nozzle"), esc(nozzle), "", nozzle));
    const plate = this._s(dev.e.bed_type);
    if (valid(plate)) tiles.push(this._tile(dev.e.bed_type, ICONS.bed, this._t("plate"), esc(this._fmtState(plate)), "", this._fmtState(plate)));
    // Creality: the object being printed.
    const obj = this._s(dev.e.object);
    if (JOB_PHASES.has(phase) && valid(obj) && obj.state !== "not_printing") tiles.push(this._tile(dev.e.object, ICONS.cube, this._t("current_object"), esc(obj.state), "", obj.state));
    const material = this._s(dev.e.material);
    if (valid(material)) tiles.push(this._tile(dev.e.material, ICONS.nozzle, this._t("material"), esc(material.state)));
    const file = this._s(dev.e.file);
    if (valid(file)) tiles.push(this._tile(dev.e.file, ICONS.file, this._t("file"), esc(file.state), "wide", file.state));
    const brief = [];
    if (this._isCollapsed("job") && (JOB_PHASES.has(phase) || phase === "finished")) {
      if (weight !== null) brief.push(fmtUnit(weight, "gram", locale, 1));
      if (lv !== null) brief.push(fmtUnit(len.attributes?.unit_of_measurement === "mm" ? lv / 1000 : lv, "meter", locale, 2));
    }
    return tiles.length ? this._section("job", ICONS.timer, this._t("job"), `<div class="tiles">${tiles.join("")}</div>`, brief.join(" · ")) : "";
  }
}

// The mini card is a full card drawn compact: its detail button (top right, `zoom: false` removes it) switches it
// to the full card's content and back, and a click anywhere else on the page brings the compact view back.
export class PrinterMiniCard extends PrinterCard {
  constructor() {
    super();
    this._unzoom = watchOutside(
      (ev) => isOutside(this, ev),
      () => {
        if (this._zoomed) this._setZoom(false);
      },
    );
  }

  static getConfigElement() {
    return document.createElement("printer-3d-mini-card-editor");
  }

  connectedCallback() {
    super.connectedCallback();
    this._unzoom.on();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unzoom.off();
    // Back to the compact view once off the screen (see the full card).
    this._zoomed = false;
  }

  getCardSize() {
    return this._zoomed ? super.getCardSize() : 3;
  }

  getGridOptions() {
    return { ...(this._zoomed ? super.getGridOptions() : { columns: 6, min_columns: 6 }), rows: "auto" };
  }

  _heroInBody() {
    return !!this._zoomed;
  }

  _zoomButton() {
    if (this._config.zoom === false) return "";
    const z = this._zoomed;
    const label = esc(this._t(z ? "zoom_out" : "zoom_in"));
    return `<button class="zoom" data-action="zoom" title="${label}" aria-label="${label}">${svgIcon(z ? ICONS.collapse : ICONS.expand)}</button>`;
  }

  _setZoom(on) {
    this._zoomed = on;
    this._update();
    this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
  }

  _toggleZoom(ev) {
    this._setZoom(!this._zoomed);
    if (ev?.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
  }

  _render() {
    if (this._zoomed) return super._render();
    const { dev, error } = findPrinter(this._hass, this._config);
    if (error) return this._errorCard(error);
    this._dev = dev;
    const phase = phaseOf(dev, this._hass.states);
    this._phase = phase;
    const pct = this._progress(dev, phase);
    const shown = JOB_PHASES.has(phase) || phase === "finished";
    const inner = `<span class="pct-in">${shown && pct !== null ? `${pct}<small>%</small>` : "—"}</span>`;
    const lines = [];
    const err = this._error(dev, phase);
    if (err) lines.push(`<div class="alert-line">${svgIcon(ICONS.alert)}<span>${esc(err)}</span></div>`);
    lines.push(this._timeLine(dev, phase, true) || (shown ? "" : `<div class="remain">${esc(phase === "idle" ? this._t("ready") : this._t(`s_${phase}`))}</div>`));
    const layers = shown ? this._layers(dev) : "";
    if (layers) lines.push(`<div class="line">${svgIcon(ICONS.layers)}<span>${esc(layers)}</span></div>`);
    const buttons = this._config.show_controls !== false ? this._commands(dev, phase).map((cmd) => this._cmdButton(dev, cmd, true)) : [];
    const toggles = this._powerButton(dev, true) + this._lightButton(dev, true);
    return `<style>${BASE_STYLE}${MINI_STYLE}${this._bannerStyle()}${this._accentStyle(dev)}</style>
      <ha-card>
        ${this._header(dev, phase)}
        <div class="content">
          ${this._ring(dev, phase, pct, inner)}
          <div class="info">${lines.filter(Boolean).join("")}</div>
          ${buttons.length || toggles ? `<div class="controls">${buttons.join("")}${toggles}</div>` : ""}
        </div>
      </ha-card>`;
  }
}
