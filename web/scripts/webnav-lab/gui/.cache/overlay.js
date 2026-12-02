"use strict";
var VXO = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // scripts/webnav-lab/gui/.cache/entry.ts
  var entry_exports = {};
  __export(entry_exports, {
    DEFAULT_OVERLAY_LABELS: () => DEFAULT_OVERLAY_LABELS,
    WebActionOverlay: () => WebActionOverlay,
    edgeFor: () => edgeFor,
    forgetCursor: () => forgetCursor
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/island.ts
  var DEFAULT_ISLAND_LABELS = {
    listening: "Listening",
    speaking: "Speaking",
    thinking: "Thinking\u2026",
    working: "Working on the page",
    connecting: "Connecting\u2026",
    waiting: "Needs your OK",
    muted: "You\u2019re muted",
    done: "Done",
    failed: "That didn\u2019t work",
    mute: "Mute",
    unmute: "Unmute",
    stop: "Stop",
    yes: "Yes",
    expand: "Show more",
    collapse: "Show less",
    move: "Move",
    region: "Voice assistant",
    steps: "What I did",
    history: "Earlier in this chat",
    clear: "Clear",
    copy: "Copy",
    copied: "Copied",
    you: "You",
    agent: "Agent",
    asked: "Asked",
    declined: "Stopped",
    reconnecting: "Reconnecting\u2026",
    resuming: "Loading the page\u2026",
    reading: "Reading the page\u2026",
    type: "Type instead",
    typePlaceholder: "Type your question",
    send: "Send",
    tryAsking: "Try asking",
    learning: "Learning this site",
    learningPages: "{n} of {total} pages",
    learningLeft: "about {m} min left",
    learned: "I've gone through the site",
    start: "Ask about this site"
  };
  var ISLAND_ANCHORS = ["bottom", "bottom-right", "top-right", "top", "top-left", "bottom-left"];
  var POS_KEY = "voxio:island";
  var HIST_KEY = "voxio:island:history";
  var HIST_KEPT = 80;
  var STEPS_KEPT = 4;
  var CAPTION_HOLD_MS = 6e3;
  var DONE_MS = 1800;
  var HEARD_MS = 5e3;
  var PILL_TAIL = 64;
  var NUDGE_AFTER_MS = 8e3;
  var NUDGE_EACH_MS = 4e3;
  var TALK_LEVEL = 0.18;
  var SAT = 56;
  var GAP = 3;
  function springEasing() {
    const k = 380;
    const c = 26;
    const steps = 40;
    const dt = 0.6 / steps;
    let x = 0;
    let v = 0;
    const pts = ["0"];
    for (let i = 1; i <= steps; i++) {
      for (let j = 0; j < 20; j++) {
        const a = k * (1 - x) - c * v;
        v += a * (dt / 20);
        x += v * (dt / 20);
      }
      pts.push(i === steps ? "1" : x.toFixed(3));
    }
    return `linear(${pts.join(",")})`;
  }
  var ISLAND_CSS = `
.isl{--spring:cubic-bezier(.3,1.3,.45,1);--ib:#000;--if:#f5f5f7;--im:#9a9aa2;--il:rgba(255,255,255,.08);--ibtn:rgba(255,255,255,.12);
  --you:#30d158;--her:var(--c,#6366f1);--need:#ff9f0a;--red:#ff453a;
  position:fixed;z-index:1;display:block;pointer-events:none;box-sizing:border-box;
  font:14px/1.45 system-ui,-apple-system,"Segoe UI","Noto Sans Devanagari","Mukta","Hind",sans-serif;color:var(--if);
  transform:translate(var(--dx,0px),var(--dy,0px));transition:transform .5s var(--spring)}
@supports (transition-timing-function:linear(0,1)){.isl{--spring:${springEasing()}}}
/* the pill: the same states, quieter. White, one row, her latest words; the bubbles sit close like one bar */
.isl.pill{--ib:#fff;--if:#111827;--im:#6b7280;--il:rgba(0,0,0,.1);--ibtn:rgba(0,0,0,.06);--you:#16a34a;--need:#d97706;--red:#dc2626}
.isl.pill .shell{box-shadow:0 0 0 1px var(--il),0 6px 20px rgba(0,0,0,.12)}
.isl.pill .sat{box-shadow:0 0 0 1px var(--il),0 6px 20px rgba(0,0,0,.12)}
/* one line that keeps the end in view: the start overflows to the left and fades */
.isl.pill .tx,.isl.pill .hx{display:flex;justify-content:flex-end;white-space:nowrap;overflow:hidden;font-size:14px;
  -webkit-mask:linear-gradient(90deg,transparent,#000 28px);mask:linear-gradient(90deg,transparent,#000 28px)}
.isl.pill .v-speak,.isl.pill .v-heard{padding:10px 16px 10px 14px}
.isl.light{--ib:#fff;--if:#111827;--im:#6b7280;--il:rgba(0,0,0,.08);--ibtn:rgba(0,0,0,.06)}
@media (prefers-color-scheme:light){.isl.auto{--ib:#fff;--if:#111827;--im:#6b7280;--il:rgba(0,0,0,.08);--ibtn:rgba(0,0,0,.06)}}
.isl.dragging{transition:none;cursor:grabbing}
.isl[data-a^=top]{top:max(10px,env(safe-area-inset-top))}
.isl[data-a^=bottom]{bottom:max(14px,env(safe-area-inset-bottom))}
/* centred: the island and its bubbles together are centred (--cx shifts for the bubbles) */
.isl[data-a=top],.isl[data-a=bottom]{left:50%;translate:calc(-50% + var(--cx,0px)) 0}
.isl[data-a$=-left]{left:max(12px,env(safe-area-inset-left))}
.isl[data-a$=-right]{right:max(12px,env(safe-area-inset-right))}
.isl[data-a=top-right],.isl[data-a=bottom-right]{right:max(12px,env(safe-area-inset-right))}
/* dropped anywhere: kept that far from the nearest spot's edges (so it grows away from the edge it is pinned to) */
.isl.free[data-a^=top]{top:clamp(4px,var(--fy),calc(100vh - 60px))}
.isl.free[data-a^=bottom]{bottom:clamp(4px,var(--fy),calc(100vh - 60px))}
.isl.free[data-a$=-left]{left:clamp(4px,var(--fx),calc(100vw - 60px))}
.isl.free[data-a$=-right]{right:clamp(4px,var(--fx),calc(100vw - 60px))}
.isl.free[data-a=top],.isl.free[data-a=bottom]{left:clamp(30px,var(--fx),calc(100vw - 30px))}
/* quiet (the glow's badge): only while she works, asks, has just finished or is opened */
.isl{transition:transform .5s var(--spring),opacity .3s;--gap:${GAP}px}
/* reconnecting / opening the page: the waiting dots, amber when the line dropped */
.isl[data-v=reconnecting] .v-listen .dots,.isl[data-v=resuming] .v-listen .dots{display:flex}
.isl[data-v=reconnecting] .v-listen .bars,.isl[data-v=resuming] .v-listen .bars,.isl[data-v=reconnecting] .v-listen .orb,.isl[data-v=resuming] .v-listen .orb{display:none}
.isl[data-v=reconnecting] .dots i{background:var(--need)!important}.isl[data-v=reconnecting] .st{color:var(--need)}
/* the visitor talking over her: a green edge says "I hear you" (the server decides whether she stops) */
.isl.over[data-f=speak] .shell{box-shadow:0 0 0 2px var(--you),0 12px 32px rgba(0,0,0,.3)}
.isl.over[data-f=speak] .bars{opacity:.35}
/* what she is touching, under the step (tap: scroll to it) */
.isl .tg{display:none;margin:2px 0 0 34px;height:auto;min-width:0;padding:0;border-radius:6px;background:none;color:var(--im);font-size:13px;font-weight:500;
  max-width:calc(100% - 34px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;justify-content:flex-start}
.isl .tg:not(:empty){display:flex}.isl .tg:hover{color:var(--if)}
.v-work{display:flex;flex-direction:column}
.isl.pill .tg{display:none!important}
/* a suggestion when the visitor is quiet */
.v-nudge{padding:0 6px 0 16px;display:flex;align-items:center;gap:10px;height:44px}
.v-nudge .nl{flex:none;color:var(--im);font-size:13px}
.isl .v-nudge .chip{height:32px;min-width:0;padding:0 12px;border-radius:16px;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}
/* typing instead of speaking */
.isl form.type{display:none;gap:8px;margin:8px 0 2px}
.isl.typing form.type{display:flex}
.isl form.type input{flex:1;min-width:0;height:44px;border-radius:22px;border:1px solid var(--il);background:var(--ibtn);color:var(--if);font:inherit;font-size:16px;padding:0 16px}
.isl form.type input:focus{outline:2px solid var(--her);outline-offset:1px}
/* the pill: one capsule. The bubbles sit flush on a shared track: [mic | history | what is happening | stop] */
.isl.pill{--gap:0px}
.isl.pill::before{content:"";position:absolute;height:${SAT}px;left:calc(-1 * var(--tl,0px));right:calc(-1 * var(--tr,0px));border-radius:${SAT / 2}px;
  background:var(--ib);box-shadow:0 0 0 1px var(--il),0 6px 20px rgba(0,0,0,.12);opacity:0;pointer-events:none;
  transition:opacity .25s,left .45s var(--spring),right .45s var(--spring)}
.isl.pill[data-a^=top]::before{top:0}.isl.pill[data-a^=bottom]::before{bottom:0}
.isl.pill.on::before{opacity:1}
/* docked (the glow's tab): hangs from the top edge of the window, square where it meets it */
.isl.dock[data-a=top]:not(.free){top:0}
.isl.dock[data-a=top]:not(.free)::before{border-radius:0 0 22px 22px;box-shadow:0 0 0 1px var(--il),0 8px 22px rgba(0,0,0,.14)}
.isl.dock[data-a=top]:not(.free):not([data-f=ask]):not([data-f=open]) .shell{border-radius:0 0 22px 22px}
.isl.pill .sat{background:transparent!important;box-shadow:none!important;translate:0 0;scale:1}
.isl.pill.muted .sat.lead{box-shadow:none!important}
.isl.pill .shell{box-shadow:-1px 0 0 var(--il),1px 0 0 var(--il)!important}
.isl.pill[data-f=ask] .shell,.isl.pill[data-f=open] .shell{box-shadow:0 0 0 1px var(--il),0 6px 20px rgba(0,0,0,.12)!important}
.isl.q{opacity:0}.isl.q,.isl.q *{pointer-events:none!important}

/* the shell: one shape that morphs */
.shell{position:relative;flex:none;overflow:hidden;width:40px;height:40px;border-radius:22px;background:var(--ib);
  box-shadow:0 0 0 1px var(--il),0 12px 32px rgba(0,0,0,.30);opacity:0;scale:.5;pointer-events:none;cursor:pointer;
  transition:width .6s var(--spring),height .6s var(--spring),border-radius .5s var(--spring),scale .5s var(--spring),opacity .25s,box-shadow .3s}
.isl.on .shell{opacity:1;scale:1;pointer-events:auto}
.isl[data-f=ask] .shell{box-shadow:0 0 0 1.5px var(--need),0 12px 32px rgba(0,0,0,.32)}
.shell:focus-visible{outline:2px solid var(--her);outline-offset:3px}

/* one view per form; the active one comes in as the last one blurs away */
.v{position:absolute;left:50%;top:50%;box-sizing:border-box;width:var(--tw,380px);opacity:0;visibility:hidden;pointer-events:none;
  transform:translate(-50%,-50%) translateY(6px) scale(.9);filter:blur(6px);
  transition:opacity .2s,transform .45s var(--spring),filter .25s,visibility 0s linear .3s}
.v.in{opacity:1;visibility:visible;pointer-events:auto;transform:translate(-50%,-50%);filter:none;
  transition:opacity .3s .08s,transform .5s var(--spring) .04s,filter .3s .06s,visibility 0s}
.row{display:flex;align-items:center;gap:12px;min-height:56px;padding:0 18px 0 10px}

/* orb and bars: green while she listens to you, indigo while she speaks */
.orb{flex:none;width:34px;height:34px;border-radius:50%;position:relative;--k:var(--you)}
.orb::before,.orb::after{content:"";position:absolute;inset:0;border-radius:50%;background:var(--k)}
.orb::before{opacity:.25;transform:scale(var(--lv,1));transition:transform .1s linear}
.orb::after{inset:8px}
.bars{display:flex;align-items:center;gap:3px;height:20px;flex:none;--k:var(--you)}
.bars i{width:3px;height:20px;border-radius:2px;background:var(--k);transform:scaleY(calc(.18 + var(--b,0) * var(--m)));transition:transform .1s linear}
.bars i:nth-child(1){--m:.55}.bars i:nth-child(2){--m:1}.bars i:nth-child(3){--m:.75}.bars i:nth-child(4){--m:.45}
.isl[data-v=speaking] .orb,.isl[data-v=speaking] .bars{--k:var(--her)}
/* muted: she can\u2019t hear you, so nothing of yours moves */
.isl.muted:not([data-v=speaking]) .v-listen .orb,.isl.muted:not([data-v=speaking]) .v-listen .bars{--k:var(--need)}
.isl.muted:not([data-v=speaking]) .v-listen .bars i,.isl.muted:not([data-v=speaking]) .v-listen .orb::before{transform:scaleY(.18);opacity:.5}
.st{font-weight:600;white-space:nowrap}
/* before a call: the island itself is the way in (a mic and what tapping does); no Stop or mic-off bubbles */
.v-idle .row{padding:0 18px 0 8px}
.idl{font-weight:600;white-space:nowrap}
.v-idle .go{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--her,#3b82f6);color:#fff}
.v-idle .go svg{width:16px;height:16px}
.isl[data-f=idle] .shell{cursor:pointer}
.isl[data-f=idle] .sat.stop,.isl[data-f=idle] .sat.lead{opacity:0!important;pointer-events:none!important}
/* learning the site: a second line under the listen row, pages read and a thin bar (she can still talk) */
.lrn{display:none;padding:0 16px 10px;font-size:12px;color:var(--im);white-space:nowrap}
.isl.learning .v-listen .lrn{display:block}
.lrn .lb{display:block;height:3px;margin-top:6px;border-radius:2px;background:var(--il);overflow:hidden}
.lrn .lb b{display:block;height:100%;width:var(--lp,4%);background:var(--k,#60a5fa);border-radius:2px;transition:width .6s ease}
.isl.learning:not(.lknown) .lrn .lb b{width:30%;animation:lslide 1.4s ease-in-out infinite}
@keyframes lslide{0%{transform:translateX(-100%)}100%{transform:translateX(340%)}}
@media (prefers-reduced-motion:reduce){.isl.learning .lrn .lb b{animation:none}}
.dots{display:none;gap:4px;margin-left:6px}.dots i{width:6px;height:6px;border-radius:50%;background:var(--im);animation:dot 1.1s ease-in-out infinite}
.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}
@keyframes dot{40%{transform:translateY(-4px);background:var(--if)}}
.isl[data-v=thinking] .v-listen .dots,.isl[data-v=connecting] .v-listen .dots,.isl[data-v=reading] .v-listen .dots{display:flex}
.isl[data-v=thinking] .v-listen .bars,.isl[data-v=connecting] .v-listen .bars,.isl[data-v=reading] .v-listen .bars,.isl[data-v=reading] .v-listen .orb,.isl[data-v=thinking] .v-listen .orb,.isl[data-v=connecting] .v-listen .orb{display:none}

/* speaking: her words */
.v-speak{padding:12px 18px 12px 14px;display:flex;gap:12px;align-items:center}
.v-heard{padding:12px 18px 12px 14px;display:flex;gap:12px;align-items:center}
.v-heard .you{flex:none;width:10px;height:10px;border-radius:50%;background:var(--you);box-shadow:0 0 0 4px color-mix(in srgb,var(--you) 25%,transparent)}
.v-heard .hx{flex:1;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:17px;line-height:1.5;overflow-wrap:anywhere;color:color-mix(in srgb,var(--you) 35%,var(--if))}
.v-heard .hx::before{content:"\u201C"}.v-heard .hx::after{content:"\u201D"}
.tx{flex:1;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;font-size:17px;line-height:1.5;overflow-wrap:anywhere}

/* working: spinner, the step, n/m */
.spin{flex:none;width:24px;height:24px;border-radius:50%;margin-left:2px;
  background:conic-gradient(var(--her) 0 72%,transparent 72%);-webkit-mask:radial-gradient(circle,transparent 8px,#000 8.5px);mask:radial-gradient(circle,transparent 8px,#000 8.5px);animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(1turn)}}
.step{flex:1;min-width:0;font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cnt{flex:none;font-size:12px;font-weight:700;color:var(--im);font-variant-numeric:tabular-nums;background:var(--ibtn);border-radius:10px;padding:2px 8px}
.cnt:empty{display:none}

/* done / failed */
.ok{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:var(--you);color:#000;font-weight:800;font-size:14px;margin-left:2px}
.v-done.bad .ok{background:var(--need)}
.dn{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dn b{font-weight:700;margin-right:6px}

/* asking: amber, the whole question */
.v-ask{padding:14px 14px 12px 16px}
.ah{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.02em;color:var(--need);text-transform:uppercase}
.ah::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--need)}
.ask p{margin:6px 0 12px;font-size:16px;line-height:1.5;overflow-wrap:anywhere}
.acts{display:flex;gap:8px;justify-content:flex-end}

/* open: her words, what she did, controls */
.v-open{padding:14px 14px 12px 16px}
.ox{font-size:15px;line-height:1.5;margin-bottom:10px;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:6;overflow:hidden}
.ox:empty{display:none}
.log h3{all:unset;display:block;font-size:12px;font-weight:700;color:var(--im);margin-bottom:4px;text-transform:uppercase;letter-spacing:.02em}
.log ol{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:4px}
.log li{display:flex;gap:8px;font-size:14px}
.log li::before{content:"\u2713";color:var(--you);flex:none;width:12px}
.log li.now::before{content:"\u2022";color:var(--her)}
.log li.bad::before{content:"!";color:var(--need)}
.log:has(ol:empty){display:none}
.ctl{display:flex;gap:8px;justify-content:flex-end}

.isl button{font:inherit;font-size:14px;font-weight:600;border:0;cursor:pointer;color:var(--if);background:var(--ibtn);
  min-width:44px;height:44px;border-radius:22px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.isl button svg{width:18px;height:18px}
.isl button:focus-visible{outline:2px solid var(--her);outline-offset:2px}
.isl button.yes{background:var(--her);color:#fff;min-width:96px}
.isl button.less{padding:0}
.isl button[aria-pressed=true]{background:var(--need);color:#111}

/* bubbles that split off: Stop, and mic-off while muted */
.sat{flex:none;width:${SAT}px;height:${SAT}px;padding:0!important;border-radius:50%!important;background:var(--ib)!important;
  box-shadow:0 0 0 1px var(--il),0 8px 24px rgba(0,0,0,.28);opacity:0;scale:.3;translate:var(--from,-36px) 0;pointer-events:none;
  transition:opacity .2s,scale .55s var(--spring),translate .55s var(--spring)}
.sat{position:absolute}
.isl[data-a^=top] .sat{top:0}.isl[data-a^=bottom] .sat{bottom:0}
/* Stop on the outer side, mic-off on the other; in a right corner both go left, in a left corner both go right */
.sat.stop{left:calc(100% + var(--gap))}.sat.lead{right:calc(100% + var(--gap));--from:36px}
.isl[data-a$=-right] .sat.stop{left:auto;right:calc(100% + var(--gap));--from:36px}
.isl[data-a$=-right] .sat.lead{right:calc(100% + calc(${SAT}px + 2 * var(--gap)))}
.isl[data-a$=-left] .sat.lead{right:auto;left:calc(100% + calc(${SAT}px + 2 * var(--gap)));--from:-36px}
.isl.on .sat{opacity:1;scale:1;translate:0 0;pointer-events:auto;transition-delay:.12s}
.sat.stop{color:var(--red)!important}
.sat.lead{color:var(--if)!important}
.isl.muted .sat.lead{color:var(--need)!important;box-shadow:0 0 0 1.5px var(--need),0 8px 24px rgba(0,0,0,.28)}
.isl.muted .sat.lead svg{animation:glow 2.4s ease-in-out infinite}
@keyframes glow{50%{opacity:.45}}

/* history: a bubble on the far side of Mute; it opens a panel of what happened, page by page */
/* right beside the island (its content flows into it); Mute, and Stop in a left corner, step out one place */
.sat.hist{right:calc(100% + var(--gap));--from:36px;color:var(--im)!important;transition:opacity .2s,scale .55s var(--spring),translate .55s var(--spring),right .45s var(--spring),left .45s var(--spring)}
.sat.lead,.sat.stop{transition:opacity .2s,scale .55s var(--spring),translate .55s var(--spring),right .45s var(--spring),left .45s var(--spring)}
.isl.hashist .sat.lead{right:calc(100% + calc(${SAT}px + 2 * var(--gap)))}
.isl[data-a$=-right] .sat.hist{right:calc(100% + var(--gap))}
.isl.hashist[data-a$=-right] .sat.stop{right:calc(100% + calc(${SAT}px + 2 * var(--gap)))}
.isl.hashist[data-a$=-right] .sat.lead{right:calc(100% + calc(${2 * SAT}px + 3 * var(--gap)))}
.isl[data-a$=-left] .sat.hist{right:auto;left:calc(100% + var(--gap));--from:-36px}
.isl.hashist[data-a$=-left] .sat.stop{left:calc(100% + calc(${SAT}px + 2 * var(--gap)))}
.isl.hashist[data-a$=-left] .sat.lead{left:calc(100% + calc(${2 * SAT}px + 3 * var(--gap)))}
.merge{position:absolute;left:0;top:0;width:${SAT}px;height:${SAT}px;margin:0;border-radius:50%;background:var(--ib);box-shadow:0 0 0 1px var(--il);pointer-events:none;z-index:2}
.isl:not(.hashist) .sat.hist{display:none}
.isl.hashist .sat.hist{opacity:1;scale:1;translate:0 0;pointer-events:auto}
/* one combined control: [Mute D | History squircle | island | Stop D]. The ends are D-shapes, the middles squircles;
   in a corner the order folds to one side, and whichever button is outermost takes the D */
.isl .sat{width:${SAT}px;height:${SAT}px;min-width:${SAT}px}
.isl:not(.pill) .sat{border-radius:18px!important;box-shadow:0 0 0 1px var(--il),0 10px 28px rgba(0,0,0,.28)}
.isl:not(.pill) .sat svg{width:22px;height:22px}
.isl:not(.pill) .sat.lead{border-radius:${SAT / 2}px 14px 14px ${SAT / 2}px!important}
.isl:not(.pill) .sat.stop{border-radius:14px ${SAT / 2}px ${SAT / 2}px 14px!important}
.isl:not(.pill)[data-a$=-right] .sat.stop{border-radius:18px!important}
.isl:not(.pill)[data-a$=-left] .sat.stop{border-radius:18px!important}
.isl:not(.pill)[data-a$=-left] .sat.lead{border-radius:14px ${SAT / 2}px ${SAT / 2}px 14px!important}
.isl:not(.pill).muted .sat.lead{box-shadow:0 0 0 1.5px var(--need),0 10px 28px rgba(0,0,0,.28)}
/* hover labels: a small dark tag above (below, at the top of the window) the button under the pointer */
.isl .tip{position:absolute;left:var(--tipx,50%);top:var(--tipy,0px);translate:-50% calc(-100% + 4px);padding:6px 10px;border-radius:10px;
  background:var(--ib);color:var(--if);font-size:12px;font-weight:600;letter-spacing:.01em;white-space:nowrap;pointer-events:none;
  box-shadow:0 0 0 1px var(--il),0 8px 20px rgba(0,0,0,.25);opacity:0;transition:opacity .15s,translate .2s var(--spring);z-index:3}
.isl[data-a^=top] .tip{translate:-50% -4px}
.isl .tip.show{opacity:1;translate:-50% -100%}
.isl[data-a^=top] .tip.show{translate:-50% 0}
@media (prefers-reduced-motion:reduce){.isl .tip{transition:opacity .15s}}
.sat.hist .nd{position:absolute;top:9px;right:9px;width:8px;height:8px;border-radius:50%;background:var(--her);box-shadow:0 0 0 2px var(--ib);opacity:0;scale:.4;transition:opacity .2s,scale .3s var(--spring)}
.isl.histnew .sat.hist .nd{opacity:1;scale:1}
.isl.histopen .sat.hist{color:var(--if)!important;box-shadow:0 0 0 1.5px var(--her),0 8px 24px rgba(0,0,0,.28)}
.hp{position:absolute;width:min(340px,calc(100vw - 24px));max-height:min(60vh,440px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;
  background:var(--ib);color:var(--if);border-radius:24px;box-shadow:0 0 0 1px var(--il),0 14px 36px rgba(0,0,0,.38);padding:14px 16px 16px;
  opacity:0;scale:.92;filter:blur(4px);pointer-events:none;transition:opacity .2s,scale .45s var(--spring),filter .25s}
.isl[data-a^=top] .hp{top:calc(100% + 10px);transform-origin:top center}
.isl[data-a^=bottom] .hp{bottom:calc(100% + 10px);transform-origin:bottom center}
.isl[data-a=top] .hp,.isl[data-a=bottom] .hp{left:50%;translate:-50% 0}
.isl[data-a$=-left] .hp{left:0}.isl[data-a$=-right] .hp{right:0}
.isl.histopen .hp{opacity:1;scale:1;filter:none;pointer-events:auto}
.hp .hh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.hp h3{margin:0;font-size:12px;font-weight:600;letter-spacing:.02em;color:var(--im);text-transform:uppercase}
.isl .hp button.cpy{margin-left:auto}
.isl .hp button.clr,.isl .hp button.cpy{height:32px;min-width:0;padding:0 12px;font-size:13px;border-radius:16px}
.hp ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.hp li{position:relative;padding-left:20px;font-size:14px;line-height:1.4;overflow-wrap:anywhere}
.hp li::before{position:absolute;left:0;top:0;width:14px;text-align:center;font-weight:700}
.hp li.you{color:color-mix(in srgb,var(--you) 35%,var(--if))}.hp li.you::before{content:"\u203A";color:var(--you)}
.hp li.said{color:var(--if)}.hp li.said::before{content:"\u201C";color:var(--her)}
.hp li.step{color:var(--im)}.hp li.step::before{content:"\u2713";color:var(--you)}
.hp li.bad{color:var(--im)}.hp li.bad::before{content:"!";color:var(--need)}
.hp li.ask::before{content:"?";color:var(--need)}
.hp li.ask b{font-weight:600}
.hp li.page{padding:8px 0 0;margin-top:2px;border-top:1px solid var(--il);font-size:12px;font-weight:600;color:var(--im)}
.hp li.page:first-child{border-top:0;padding-top:0}
.hp li time{color:var(--im);font-size:12px;font-weight:400;margin-left:6px}

.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.isl,.isl *{transition-duration:.01s!important;animation:none!important}.v{filter:none}}
`;
  var ICON = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    micOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M19 11a7 7 0 0 1-1.1 3.8M5 11a7 7 0 0 0 10.7 6M12 18v3"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
    less: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>'
  };
  var DEVANAGARI = /[ऀ-ॿ]/;
  var BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  function loadPos(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const p = raw.startsWith("{") ? JSON.parse(raw) : { a: raw };
      const o = p;
      if (!o || !ISLAND_ANCHORS.includes(o.a)) return null;
      return typeof o.x === "number" && typeof o.y === "number" ? { a: o.a, x: o.x, y: o.y } : { a: o.a };
    } catch {
      return null;
    }
  }
  function loadHistory() {
    try {
      const h = JSON.parse(sessionStorage.getItem(HIST_KEY) ?? "[]");
      return Array.isArray(h) ? h.filter((e) => e && typeof e.text === "string" && typeof e.k === "string") : [];
    } catch {
      return [];
    }
  }
  function saveHistory(h) {
    try {
      sessionStorage.setItem(HIST_KEY, JSON.stringify(h));
    } catch {
    }
  }
  function savePos(key, p) {
    try {
      localStorage.setItem(key, p.x === void 0 ? p.a : JSON.stringify(p));
    } catch {
    }
  }
  function nearestAnchor(x, y, w, h) {
    const col = x < w / 3 ? "-left" : x > 2 * w / 3 ? "-right" : "";
    return `${y < h / 2 ? "top" : "bottom"}${col}`;
  }
  var Island = class {
    constructor(opts) {
      this.opts = opts;
      this.voiceState = "off";
      this.shown = false;
      this.open = false;
      this.working = false;
      this.stepText = "";
      /** This run of steps: how many started, how many ended, and which failed. */
      this.run = { started: 0, ended: 0, failed: "", last: "" };
      this.flash = null;
      this.flashTimer = null;
      this.caption = "";
      this.captionTimer = null;
      this.asking = null;
      this.form = null;
      this.dragged = false;
      this.lastLevel = 0;
      this.learn = null;
      /** Before a call: shown at rest; a tap calls onStart. */
      this.resting = false;
      /** The visitor tapped the island at rest (start the call). */
      this.onStart = null;
      /** What she is touching now ("Programme → B.Tech"), and n/m within a group. */
      this.targetText = "";
      this.targetCount = "";
      /** The visitor's level while she speaks: they are talking over her. */
      this.overAt = 0;
      /** Quiet since (listening, no voice), for the suggestion. */
      this.quietSince = 0;
      this.nudgeIdx = 0;
      this.nudgeAt = 0;
      this.ticker = null;
      /** The visitor typed or tapped a question (the session sends it). */
      this.onText = null;
      /** The visitor tapped what she is touching. */
      this.onTarget = null;
      /** Called whenever what it shows changes (form, voice, muted, talking over). */
      this.onState = null;
      this.lastState = "";
      /** What the visitor just said, shown until she answers. */
      this.heardText = "";
      this.heardTimer = null;
      this.hist = [];
      this.histOpen = false;
      /** Something new went into the history: when its content leaves the island, it flows into the bubble. */
      this.pendingMerge = false;
      this.levelAt = 0;
      this.onMute = null;
      this.onStop = null;
      this.onResize = () => this.size();
      this.labels = { ...DEFAULT_ISLAND_LABELS, ...opts.labels };
      this.posKey = opts.variant === "pill" ? opts.quiet ? `${POS_KEY}:badge` : `${POS_KEY}:pill` : POS_KEY;
      const pos = loadPos(this.posKey);
      this.home = pos?.a ?? opts.anchor ?? "bottom";
      this.anchor = this.home;
      const el = document.createElement("div");
      this.el = el;
      el.className = `isl ${opts.variant === "pill" ? "pill" : opts.theme ?? "dark"}${opts.docked ? " dock" : ""}`;
      el.setAttribute("role", "region");
      el.setAttribute("aria-label", this.labels.region);
      el.dataset.a = this.anchor;
      if (pos?.x !== void 0) this.pin(pos.x, pos.y);
      el.innerHTML = `
<button type="button" class="sat hist" aria-expanded="false"><span class="nd" aria-hidden="true"></span></button>
<button type="button" class="sat lead"></button>
<div class="shell" role="button" tabindex="0" aria-expanded="false">
  <div class="v v-idle"><div class="row"><span class="go" aria-hidden="true">${ICON.mic}</span><span class="idl"></span></div></div>
  <div class="v v-listen"><div class="row"><span class="orb" aria-hidden="true"></span><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="st"></span>${BARS}</div><div class="lrn" aria-live="polite"><span class="lt"></span><i class="lb"><b></b></i></div></div>
  <div class="v v-heard"><span class="you" aria-hidden="true"></span><div class="hx"></div></div>
  <div class="v v-speak">${BARS}<div class="tx"></div></div>
  <div class="v v-work"><div class="row"><span class="spin" aria-hidden="true"></span><span class="step"></span><span class="cnt"></span></div><button type="button" class="tg"></button></div>
  <div class="v v-nudge"><span class="nl"></span><button type="button" class="chip"></button></div>
  <div class="v v-done"><div class="row"><span class="ok" aria-hidden="true"></span><span class="dn"></span></div></div>
  <div class="v v-ask ask"><div class="ah"></div><p></p><div class="acts"><button type="button" class="no"></button><button type="button" class="yes"></button></div></div>
  <div class="v v-open"><div class="ox"></div><div class="log"><h3></h3><ol></ol></div>
    <form class="type"><input type="text" enterkeyhint="send" autocomplete="off"><button type="submit" class="send"></button></form>
    <div class="ctl"><button type="button" class="kbd"></button><button type="button" class="mute"></button><button type="button" class="move"></button><button type="button" class="less"></button></div></div>
</div>
<button type="button" class="sat stop"></button>
<div class="hp" role="dialog"><div class="hh"><h3></h3><button type="button" class="cpy"></button><button type="button" class="clr"></button></div><ol></ol></div>
<span class="tip" aria-hidden="true"></span>
<span class="sr" role="status" aria-live="polite"></span>`;
      const q = (s) => el.querySelector(s);
      this.shell = q(".shell");
      const tip = q(".tip");
      for (const b of [q("button.hist"), q("button.lead"), q(".shell"), q("button.stop")]) {
        b.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          const name = b === this.shell ? this.open ? this.labels.collapse : this.labels.expand : b.getAttribute("aria-label");
          if (!name) return;
          tip.textContent = name;
          const r = b.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          const top = this.anchor.startsWith("top");
          el.style.setProperty("--tipx", `${r.left + r.width / 2 - box.left}px`);
          el.style.setProperty("--tipy", `${(top ? r.bottom + 8 : r.top - 8) - box.top}px`);
          tip.classList.add("show");
        });
        b.addEventListener("pointerleave", () => tip.classList.remove("show"));
        b.addEventListener("pointerdown", () => tip.classList.remove("show"));
      }
      this.views = { idle: q(".v-idle"), listen: q(".v-listen"), nudge: q(".v-nudge"), heard: q(".v-heard"), speak: q(".v-speak"), work: q(".v-work"), done: q(".v-done"), ask: q(".v-ask"), open: q(".v-open") };
      this.stateEl = q(".st");
      this.textEl = q(".tx");
      this.openText = q(".ox");
      this.stepEl = q(".step");
      this.countEl = q(".cnt");
      this.doneEl = q(".dn");
      this.stepsEl = q(".log ol");
      this.histList = q(".hp ol");
      this.histBtn = q("button.hist");
      this.askText = q(".ask p");
      this.live = q(".sr");
      this.muteBtn = q("button.mute");
      this.leadBtn = q("button.lead");
      this.stopBtn = q("button.stop");
      q(".log h3").textContent = this.labels.steps;
      q(".ah").textContent = this.labels.waiting;
      this.stopBtn.innerHTML = ICON.stop;
      this.stopBtn.setAttribute("aria-label", this.labels.stop);
      this.stopBtn.title = this.labels.stop;
      this.stopBtn.addEventListener("click", () => this.asking ? this.answer(false) : this.onStop?.());
      this.leadBtn.addEventListener("click", () => this.onMute?.());
      this.muteBtn.addEventListener("click", () => this.onMute?.());
      this.muted(false);
      const histTitle = q(".hp h3");
      histTitle.textContent = this.labels.history;
      histTitle.id = `vxh${Math.random().toString(36).slice(2, 8)}`;
      q(".hp").setAttribute("aria-labelledby", histTitle.id);
      this.histBtn.insertAdjacentHTML("afterbegin", ICON.clock);
      this.histBtn.setAttribute("aria-label", this.labels.history);
      this.histBtn.title = this.labels.history;
      this.histBtn.addEventListener("click", () => this.toggleHistory());
      const cpy = q("button.cpy");
      cpy.textContent = this.labels.copy;
      cpy.addEventListener("click", () => {
        void copyText(this.historyText()).then((ok) => {
          if (!ok) return;
          cpy.textContent = this.labels.copied;
          setTimeout(() => cpy.textContent = this.labels.copy, 1500);
        });
      });
      const clr = q("button.clr");
      clr.textContent = this.labels.clear;
      clr.addEventListener("click", () => {
        this.hist = [];
        saveHistory(this.hist);
        this.toggleHistory(false);
        this.paintHistory();
      });
      if (opts.history !== false) {
        this.hist = loadHistory();
        const path = typeof location !== "undefined" ? location.pathname : "";
        const lastPage = [...this.hist].reverse().find((e) => e.k === "page");
        if (this.hist.length && path && lastPage?.text.split("\0")[1] !== path) this.remember("page", `${document.title || path}\0${path}`);
        this.paintHistory();
      }
      q("button.tg").addEventListener("click", () => this.onTarget?.());
      const kbd = q("button.kbd");
      kbd.textContent = `\u2328 ${this.labels.type}`;
      kbd.addEventListener("click", () => {
        const on = !this.el.classList.contains("typing");
        this.el.classList.toggle("typing", on);
        this.size();
        if (on) this.el.querySelector("form.type input").focus({ preventScroll: true });
      });
      const form = q("form.type");
      const input = form.querySelector("input");
      input.placeholder = this.labels.typePlaceholder;
      input.setAttribute("aria-label", this.labels.typePlaceholder);
      form.querySelector("button.send").textContent = this.labels.send;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const t = input.value.trim();
        if (!t || !this.onText) return;
        input.value = "";
        this.onText(t);
        this.hear(t);
        this.toggleOpen(false);
      });
      q(".nl").textContent = this.labels.tryAsking;
      q("button.chip").addEventListener("click", (e) => {
        const t = e.currentTarget.textContent ?? "";
        if (!t || !this.onText) return;
        this.onText(t);
        this.hear(t);
      });
      if (opts.suggestions?.length && typeof window !== "undefined") this.ticker = setInterval(() => this.render(), 1e3);
      const yes = q("button.yes");
      yes.textContent = this.labels.yes;
      yes.addEventListener("click", (e) => e.isTrusted && this.answer(true));
      const no = q("button.no");
      no.textContent = this.labels.stop;
      no.addEventListener("click", () => this.answer(false));
      const move = q("button.move");
      move.textContent = `\u21C4 ${this.labels.move}`;
      move.addEventListener("click", () => this.place(ISLAND_ANCHORS[(ISLAND_ANCHORS.indexOf(this.home) + 1) % ISLAND_ANCHORS.length], true));
      const less = q("button.less");
      less.innerHTML = ICON.less;
      less.setAttribute("aria-label", this.labels.collapse);
      less.title = this.labels.collapse;
      less.addEventListener("click", () => this.toggleOpen(false));
      this.shell.addEventListener("click", (e) => {
        if (e.target.closest("button") || this.asking || this.dragged) return;
        if (this.resting) return this.onStart?.();
        this.toggleOpen();
      });
      this.shell.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target === this.shell && !this.asking) {
          e.preventDefault();
          if (this.resting) return this.onStart?.();
          this.toggleOpen();
        }
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.histOpen) this.toggleHistory(false);
        else if (e.key === "Escape" && this.open) this.toggleOpen(false);
      });
      if (typeof window !== "undefined") window.addEventListener("resize", this.onResize);
      if (opts.draggable !== false) this.dragging();
      this.render();
    }
    // ── what the call is doing ──
    /** Listening, thinking, speaking (or connecting / off). */
    voice(v) {
      if (v === this.voiceState) return;
      const was = this.voiceState;
      this.voiceState = v;
      if (v === "listening" && was !== "listening") this.quietSince = performance.now();
      if (v !== "speaking") this.el.classList.remove("over");
      if (v === "speaking" && was !== "speaking") {
        this.setCaption("");
        this.heardText = "";
      }
      if (v === "listening" || v === "connecting") this.announce(this.stateLabel());
      this.render();
    }
    /** Her words: streaming (final false) or the finished sentence. */
    say(text, final) {
      if (this.opts.captions === false) return;
      this.setCaption(text);
      if (final) {
        this.remember("said", text);
        this.announce(text);
        if (this.captionTimer) clearTimeout(this.captionTimer);
        this.captionTimer = setTimeout(() => {
          this.captionTimer = null;
          if (this.voiceState !== "speaking" && !this.open) {
            this.setCaption("");
            this.render();
          }
        }, CAPTION_HOLD_MS);
      }
      this.render();
    }
    /** The visitor's own words, once recognised: shown in green until she starts answering, and kept in the history. */
    hear(text) {
      const t = text.trim();
      if (!t) return;
      this.heardText = t;
      const hx = this.el.querySelector(".hx");
      hx.textContent = t;
      hx.lang = DEVANAGARI.test(t) ? "hi" : "";
      this.remember("you", t);
      if (this.heardTimer) clearTimeout(this.heardTimer);
      this.heardTimer = setTimeout(() => {
        this.heardTimer = null;
        this.heardText = "";
        this.render();
      }, HEARD_MS);
      this.render();
    }
    /** Loudness 0–1 (hers while she speaks, the visitor's while listening): the orb and bars follow it. */
    level(v) {
      const now = performance.now();
      if (now - this.levelAt < 66 && Math.abs(v - this.lastLevel) < 0.15) return;
      this.levelAt = now;
      this.lastLevel = v;
      const x = Math.min(1, Math.max(0, v));
      if (this.voiceState === "listening" && x > TALK_LEVEL) this.quietSince = now;
      this.el.style.setProperty("--b", x.toFixed(2));
      this.el.style.setProperty("--lv", String(1 + x * 0.55));
    }
    /** The visitor's own level while she speaks: talking over her shows a green edge (the server decides if she stops). */
    over(v) {
      if (this.voiceState !== "speaking") return;
      const now = performance.now();
      if (v > TALK_LEVEL) this.overAt = now;
      this.el.classList.toggle("over", now - this.overAt < 450);
      this.tellState();
    }
    /** Mapping the site: progress under the listen row; `null` when it is over (`done`: a short "gone through it"). */
    learning(p, done = false) {
      const was = !!this.learn;
      this.learn = p;
      const el = this.el;
      el.classList.toggle("learning", !!p);
      if (p) {
        const known = p.known > 0;
        el.classList.toggle("lknown", known);
        const parts = [this.labels.learning];
        if (known) parts.push(this.labels.learningPages.replace("{n}", String(Math.min(p.fetched, p.known))).replace("{total}", String(p.known)));
        if (p.etaS && p.etaS > 20) parts.push(this.labels.learningLeft.replace("{m}", String(Math.max(1, Math.round(p.etaS / 60)))));
        el.querySelector(".lt").textContent = parts.join(" \xB7 ");
        el.style.setProperty("--lp", `${known ? Math.max(4, Math.min(100, Math.round(100 * p.fetched / p.known))) : 4}%`);
      }
      if (was && !p && done) {
        this.remember("step", this.labels.learned);
        this.showFlash(this.labels.learned, false);
      }
      this.render();
    }
    /** The agent is working the page (true) or has stopped (false: a ✓ or ! flash says how it went). */
    busy(on) {
      if (on && !this.working) this.run = { started: 0, ended: 0, failed: "", last: "" };
      if (!on && this.working && this.run.started > 0) {
        const bad = !!this.run.failed;
        this.showFlash(bad ? this.run.failed : this.run.last, bad);
      }
      this.working = on;
      if (!on) this.stepText = "";
      this.render();
    }
    /** The step she is on ("Opening Fee structure"); kept in the open list. */
    step(text, status = "now") {
      if (status === "now") {
        this.stepText = text;
        this.run.started++;
        const li = document.createElement("li");
        li.className = "now";
        li.textContent = text;
        this.stepsEl.append(li);
        while (this.stepsEl.children.length > STEPS_KEPT) this.stepsEl.firstElementChild?.remove();
      } else {
        this.run.ended++;
        this.run.last = text;
        if (status === "failed") this.run.failed = text;
        this.remember(status === "failed" ? "bad" : "step", text);
        const li = Array.from(this.stepsEl.children).reverse().find((x) => x.textContent === text && x.classList.contains("now"));
        li?.classList.remove("now");
        if (status === "failed") li?.classList.add("bad");
      }
      this.render();
    }
    /** What she is touching now ("Programme → B.Tech"), with n of m inside a group; "" when done. */
    target(text, n, of) {
      this.targetText = text;
      this.targetCount = text && n && of && of > 1 ? `${n}/${of}` : "";
      this.el.querySelector("button.tg").textContent = this.opts.variant === "pill" ? "" : text;
      this.render();
    }
    /** A slow element: "Finding “Postgraduate”…" in place of the step. */
    finding(text) {
      this.stepText = text;
      this.render();
    }
    muted(on) {
      this.el.classList.toggle("muted", on);
      this.muteBtn.innerHTML = `${on ? ICON.micOff : ICON.mic}<span>${on ? this.labels.unmute : this.labels.mute}</span>`;
      this.muteBtn.setAttribute("aria-pressed", String(on));
      this.leadBtn.innerHTML = on ? ICON.micOff : ICON.mic;
      this.leadBtn.setAttribute("aria-pressed", String(on));
      this.leadBtn.setAttribute("aria-label", on ? this.labels.unmute : this.labels.mute);
      this.leadBtn.title = on ? this.labels.unmute : this.labels.mute;
      this.render();
    }
    /** Shown (the call is live) or hidden. It grows out of a dot, and shrinks back into one. */
    /** The visitor pressed Stop: her words go, and a short "Stopped" says it took. */
    stopped() {
      if (this.captionTimer) clearTimeout(this.captionTimer);
      this.captionTimer = null;
      this.setCaption("");
      this.heardText = "";
      this.showFlash(this.labels.declined, false);
      this.render();
    }
    /** At rest before a call (true): "Ask about this site", and a tap starts it. False once the call begins. */
    rest(on) {
      this.resting = on;
      this.el.querySelector(".idl").textContent = this.labels.start;
      this.el.classList.toggle("on", on || this.shown);
      if (on) this.shell.setAttribute("aria-label", this.labels.start);
      this.render();
    }
    show(on) {
      if (on === this.shown) return;
      this.shown = on;
      this.el.classList.toggle("on", on);
      this.render();
    }
    /** Asks for a yes, with the whole question in view (never cut short). Resolves true only on a press of Yes. */
    ask(text) {
      if (this.asking) return Promise.resolve(false);
      this.askText.textContent = text;
      this.askText.lang = DEVANAGARI.test(text) ? "hi" : "";
      this.el.classList.add("asking", "on");
      this.shown = true;
      this.announce(`${this.labels.waiting}. ${text}`);
      return new Promise((resolve) => {
        this.asking = (yes) => {
          this.asking = null;
          this.remember("ask", text, yes);
          this.el.classList.remove("asking");
          this.render();
          resolve(yes);
        };
        this.render();
        this.el.querySelector("button.yes").focus({ preventScroll: true });
      });
    }
    answer(yes) {
      this.asking?.(yes);
    }
    /** The thing she is pointing at sits under the island: move to the other edge until `undodge`. */
    dodge(target) {
      const r = this.el.getBoundingClientRect();
      const overlaps = !(target.right < r.left || target.left > r.right || target.bottom < r.top - 8 || target.top > r.bottom + 8);
      if (!overlaps) return;
      const flip = this.home.startsWith("top") ? this.home.replace("top", "bottom") : this.home.replace("bottom", "top");
      this.place(flip, false);
    }
    /** Back to where the visitor put it. */
    undodge() {
      if (this.anchor !== this.home) this.place(this.home, false);
    }
    dispose() {
      if (this.captionTimer) clearTimeout(this.captionTimer);
      if (this.flashTimer) clearTimeout(this.flashTimer);
      if (this.heardTimer) clearTimeout(this.heardTimer);
      if (this.ticker) clearInterval(this.ticker);
      if (typeof window !== "undefined") window.removeEventListener("resize", this.onResize);
      this.asking?.(false);
      this.el.remove();
    }
    /** What happened earlier in this chat (oldest first). */
    history() {
      return this.hist.slice();
    }
    // ── inside ──
    remember(k, text, yes) {
      if (this.opts.history === false) return;
      const t = text.trim();
      if (!t) return;
      if (k !== "page" && !this.hist.length && typeof location !== "undefined") {
        this.hist.push({ k: "page", text: `${document.title || location.pathname}\0${location.pathname}`, at: Date.now() });
      }
      const last = this.hist[this.hist.length - 1];
      if (last && last.k === k && last.text === t) return;
      this.hist.push(yes === void 0 ? { k, text: t, at: Date.now() } : { k, text: t, yes, at: Date.now() });
      while (this.hist.length > HIST_KEPT) this.hist.shift();
      saveHistory(this.hist);
      if (!this.histOpen) this.el.classList.add("histnew");
      if (k !== "page") this.pendingMerge = true;
      this.paintHistory();
    }
    /** The history as plain text, one line each, with the time: for pasting into a note, a ticket or a chat. */
    historyText() {
      const t = (at) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return this.hist.map((e) => {
        const text = e.k === "page" ? e.text.split("\0")[0] : e.text;
        const what = e.k === "page" ? `\u2014 ${text} \u2014` : e.k === "you" ? `${this.labels.you}: ${text}` : e.k === "said" ? `${this.labels.agent}: ${text}` : e.k === "step" ? `\u2713 ${text}` : e.k === "bad" ? `\u2717 ${text}` : `${this.labels.asked}: ${text} \u2014 ${e.yes ? this.labels.yes : this.labels.declined}`;
        return `[${t(e.at)}] ${what}`;
      }).join("\n");
    }
    paintHistory() {
      const items = this.hist.map((e) => {
        const li = document.createElement("li");
        li.className = e.k;
        if (e.k === "page") {
          li.textContent = e.text.split("\0")[0];
          const time = document.createElement("time");
          const d = new Date(e.at);
          time.dateTime = d.toISOString();
          time.textContent = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
          li.append(time);
        } else if (e.k === "ask") {
          const b = document.createElement("b");
          b.textContent = `${this.labels.asked}: `;
          li.append(b, document.createTextNode(`${e.text} \u2014 ${e.yes ? this.labels.yes : this.labels.declined}`));
        } else {
          li.textContent = e.text;
        }
        if (DEVANAGARI.test(e.text)) li.lang = "hi";
        return li;
      });
      this.histList.replaceChildren(...items);
      const had = this.el.classList.contains("hashist");
      this.el.classList.toggle("hashist", this.hist.some((e) => e.k !== "page"));
      if (had !== this.el.classList.contains("hashist")) this.size();
      if (this.histOpen) this.histList.parentElement.scrollTop = this.histList.parentElement.scrollHeight;
    }
    /** A drop of the island's shape peels off and flows into the history bubble, which takes it in with a bump. */
    mergeIntoHistory() {
      if (!this.el.classList.contains("hashist") || !this.shown || this.histOpen) return;
      if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (typeof this.el.animate !== "function") return;
      const from = this.shell.getBoundingClientRect();
      const to = this.histBtn.getBoundingClientRect();
      if (!from.width || !to.width) return;
      const drop = document.createElement("div");
      drop.className = "merge";
      this.el.append(drop);
      const o = drop.getBoundingClientRect();
      const at = (r) => [r.left + r.width / 2 - o.left - SAT / 2, r.top + r.height / 2 - o.top - SAT / 2];
      const [fx, fy] = at(from);
      const [tx, ty] = at(to);
      const sx = Math.min(4, from.width / SAT);
      const sy = Math.min(2, from.height / SAT);
      const a = drop.animate(
        [
          { transform: `translate(${fx}px,${fy}px) scale(${sx * 0.5},${sy * 0.8})`, opacity: 0 },
          { transform: `translate(${fx + (tx - fx) * 0.25}px,${fy + (ty - fy) * 0.25}px) scale(${sx * 0.45},${sy * 0.7})`, opacity: 1, offset: 0.18 },
          { transform: `translate(${fx + (tx - fx) * 0.75}px,${ty}px) scale(1.25,0.8)`, opacity: 1, offset: 0.7 },
          { transform: `translate(${tx}px,${ty}px) scale(1)`, opacity: 0 }
        ],
        { duration: 520, easing: "cubic-bezier(.5,0,.3,1)" }
      );
      a.onfinish = () => {
        drop.remove();
        this.histBtn.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.3,1.4,.5,1)" });
      };
      a.oncancel = () => drop.remove();
    }
    toggleHistory(force) {
      this.histOpen = force ?? !this.histOpen;
      this.el.classList.toggle("histopen", this.histOpen);
      this.histBtn.setAttribute("aria-expanded", String(this.histOpen));
      if (this.histOpen) {
        this.el.classList.remove("histnew");
        const pane = this.histList.parentElement;
        pane.scrollTop = pane.scrollHeight;
      }
    }
    stateLabel() {
      if (this.asking) return this.labels.waiting;
      if (this.working) return this.stepText || this.labels.working;
      if (this.el.classList.contains("muted") && (this.voiceState === "listening" || this.voiceState === "off")) return this.labels.muted;
      return this.labels[this.voiceState === "off" ? "listening" : this.voiceState];
    }
    setCaption(text) {
      this.caption = text.trim();
      const lang = DEVANAGARI.test(this.caption) ? "hi" : "";
      for (const t of [this.textEl, this.openText]) {
        t.textContent = this.caption;
        t.lang = lang;
      }
      if (this.opts.variant === "pill" && this.caption.length > PILL_TAIL) {
        const tail = this.caption.slice(-PILL_TAIL);
        this.textEl.textContent = `\u2026${tail.slice(tail.indexOf(" ") + 1)}`;
      }
    }
    showFlash(text, bad) {
      this.flash = { text, bad };
      if (this.flashTimer) clearTimeout(this.flashTimer);
      this.flashTimer = setTimeout(() => {
        this.flash = null;
        this.flashTimer = null;
        this.render();
      }, DONE_MS);
    }
    /** A suggestion shows after a quiet while (listening, not muted, nothing else going on); they take turns. */
    nudge() {
      const list = this.opts.suggestions ?? [];
      if (!list.length || !this.onText || this.voiceState !== "listening" || this.el.classList.contains("muted")) return false;
      const now = performance.now();
      if (!this.quietSince) this.quietSince = now;
      if (now - this.quietSince < NUDGE_AFTER_MS) return false;
      if (!this.nudgeAt || now - this.nudgeAt > NUDGE_EACH_MS) {
        this.nudgeAt = now;
        const chip = this.el.querySelector("button.chip");
        chip.textContent = list[this.nudgeIdx++ % list.length];
        chip.lang = DEVANAGARI.test(chip.textContent) ? "hi" : "";
      }
      return true;
    }
    /** Which form fits what is going on: a question first, then the open card, a flash, work, her words, then calm. */
    pick() {
      if (this.resting && !this.histOpen) return "idle";
      if (!this.shown && !this.asking) return "hidden";
      if (this.asking) return "ask";
      if (this.open) return "open";
      if (this.flash) return "done";
      if (this.working) return "work";
      if (this.caption && this.voiceState === "speaking") return "speak";
      if (this.heardText) return "heard";
      if (this.caption && this.captionTimer) return "speak";
      if (!this.learn && this.nudge()) return "nudge";
      return "listen";
    }
    render() {
      const el = this.el;
      el.dataset.v = this.voiceState;
      el.classList.toggle("working", this.working);
      el.classList.toggle("cap", !!this.caption);
      this.stateEl.textContent = this.stateLabel();
      this.stepEl.textContent = this.opts.variant === "pill" && this.targetText || this.stepText || this.labels.working;
      this.countEl.textContent = this.targetCount || (this.run.started > 1 ? `${Math.min(this.run.ended + 1, this.run.started)}/${this.run.started}` : "");
      this.el.classList.toggle("cantype", !!this.onText && this.opts.typing !== false);
      this.el.querySelector("button.kbd").style.display = this.onText && this.opts.typing !== false ? "" : "none";
      if (this.flash) {
        const b = document.createElement("b");
        b.textContent = this.flash.bad ? this.labels.failed : this.labels.done;
        this.doneEl.replaceChildren(b, document.createTextNode(this.flash.text));
        this.views.done.classList.toggle("bad", this.flash.bad);
        this.views.done.querySelector(".ok").textContent = this.flash.bad ? "!" : "\u2713";
      }
      const form = this.pick();
      el.classList.toggle("q", !!this.opts.quiet && !this.asking && !this.working && !this.flash && !this.open && !this.histOpen);
      if (form !== this.form) {
        const prev = this.form;
        const leaves = prev === "speak" || prev === "heard" || prev === "done" || prev === "ask";
        if (this.pendingMerge && leaves) this.mergeIntoHistory();
        if (leaves) this.pendingMerge = false;
        this.form = form;
        el.dataset.f = form;
        for (const [name, v] of Object.entries(this.views)) v.classList.toggle("in", name === form);
      }
      this.shell.setAttribute("aria-expanded", String(this.open));
      this.shell.setAttribute("aria-label", `${this.stateLabel()}. ${this.open ? this.labels.collapse : this.labels.expand}`);
      this.size();
      this.tellState();
    }
    tellState() {
      if (!this.onState) return;
      const s = {
        form: this.form ?? "hidden",
        voice: this.voiceState,
        muted: this.el.classList.contains("muted"),
        over: this.el.classList.contains("over"),
        bad: !!this.flash?.bad
      };
      const key = JSON.stringify(s);
      if (key === this.lastState) return;
      this.lastState = key;
      this.onState(s);
    }
    /** The shell takes the active view's size: wide forms have a set width, compact ones fit their content. */
    size() {
      const form = this.form;
      const shell = this.shell;
      if (!form || form === "hidden") {
        shell.style.width = "40px";
        shell.style.height = "40px";
        shell.style.borderRadius = "20px";
        return;
      }
      const sats = (this.el.classList.contains("hashist") ? 3 : 2) * (SAT + GAP);
      const room = Math.max(200, (typeof innerWidth === "number" ? innerWidth : 400) - 24 - sats);
      const v = this.views[form];
      let w;
      if (form === "idle" || form === "listen" || form === "done" || form === "work" || form === "heard" || form === "nudge") {
        v.style.width = "max-content";
        w = Math.max(form === "work" ? 220 : 150, (v.offsetWidth || 0) + 10);
        v.style.width = "";
        w = Math.min(w, form === "work" ? 420 : form === "heard" ? this.opts.variant === "pill" ? 540 : 440 : 400);
      } else {
        w = form === "speak" ? this.opts.variant === "pill" ? 460 : 360 : 380;
      }
      w = Math.min(w, room);
      shell.style.setProperty("--tw", `${w}px`);
      const h = Math.max(SAT, v.offsetHeight || SAT);
      shell.style.width = `${w}px`;
      shell.style.height = `${h}px`;
      shell.style.borderRadius = this.opts.variant === "pill" ? `${Math.min(h / 2, 28)}px` : h > 64 ? "28px" : "18px";
      const hist = this.el.classList.contains("hashist");
      if (this.opts.variant === "pill") {
        const idle = form === "idle";
        const n = idle ? hist ? 1 : 0 : hist ? 3 : 2;
        const a = this.anchor;
        const left = idle ? a.endsWith("-left") ? 0 : n * SAT : a.endsWith("-right") ? n * SAT : a.endsWith("-left") ? 0 : (n - 1) * SAT;
        const right = idle ? a.endsWith("-left") ? n * SAT : 0 : a.endsWith("-right") ? 0 : a.endsWith("-left") ? n * SAT : SAT;
        this.el.style.setProperty("--tl", `${left}px`);
        this.el.style.setProperty("--tr", `${right}px`);
        this.el.style.setProperty("--cx", `${(left - right) / 2}px`);
        return;
      }
      this.el.style.setProperty("--cx", hist ? `${(SAT + GAP) / 2}px` : "0px");
    }
    toggleOpen(force) {
      this.open = force ?? !this.open;
      if (this.open) this.openText.textContent = this.caption;
      this.render();
    }
    place(a, remember) {
      this.anchor = a;
      if (remember) {
        this.home = a;
        this.el.classList.remove("free");
        savePos(this.posKey, { a });
      }
      if (!remember) this.el.classList.toggle("free", a === this.home && !!this.el.style.getPropertyValue("--fx"));
      this.el.dataset.a = a;
      this.size();
    }
    /** Kept where it was dropped: x and y from the nearest spot's edges. */
    pin(x, y) {
      this.el.style.setProperty("--fx", `${Math.round(x)}px`);
      this.el.style.setProperty("--fy", `${Math.round(y)}px`);
      this.el.classList.add("free");
    }
    /** Dropped at this shell rect: the nearest spot decides which way it grows; it stays where it was let go. */
    drop(r) {
      const W = innerWidth;
      const H = innerHeight;
      const a = nearestAnchor(r.left + r.width / 2, r.top + r.height / 2, W, H);
      const x = a.endsWith("-left") ? r.left : a.endsWith("-right") ? W - r.right : r.left + r.width / 2;
      const y = a.startsWith("top") ? r.top : H - r.bottom;
      this.anchor = a;
      this.home = a;
      this.el.dataset.a = a;
      this.pin(x, y);
      savePos(this.posKey, { a, x: Math.round(x), y: Math.round(y) });
      this.size();
    }
    announce(text) {
      this.live.textContent = "";
      setTimeout(() => this.live.textContent = text, 50);
    }
    /** Drag by the island itself; a tap (under 6px of movement) opens it instead. */
    dragging() {
      const el = this.shell;
      let start = null;
      let moved = false;
      el.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button") || e.button !== 0) return;
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        moved = false;
        this.dragged = false;
      });
      el.addEventListener("pointermove", (e) => {
        if (!start || e.pointerId !== start.id) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (!moved) {
          moved = true;
          this.dragged = true;
          el.setPointerCapture(e.pointerId);
          this.el.classList.add("dragging");
        }
        this.el.style.setProperty("--dx", `${dx}px`);
        this.el.style.setProperty("--dy", `${dy}px`);
      });
      const end = (e) => {
        if (!start || e.pointerId !== start.id) return;
        start = null;
        if (!moved) return;
        const r = this.shell.getBoundingClientRect();
        this.el.classList.remove("dragging");
        this.el.style.setProperty("--dx", "0px");
        this.el.style.setProperty("--dy", "0px");
        this.drop(r);
        setTimeout(() => this.dragged = false, 0);
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    }
  };
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch {
        return false;
      }
    }
  }

  // ../../voice-bot-sdk/packages/client/src/web-actions/overlay.ts
  var DEFAULT_OVERLAY_LABELS = {
    guiding: "Assistant is guiding you",
    present: "Assistant is with you",
    finding: "Finding \u201C{name}\u201D\u2026",
    stop: "Stop",
    carryOn: "Carry on?",
    waiting: "Go ahead, I'll wait",
    yes: "Yes",
    confirm: "Press Yes to go ahead: \u201C{name}\u201D",
    thinking: "Thinking\u2026",
    muted: "You\u2019re muted",
    done: "Done",
    failed: "That didn\u2019t work",
    mute: "Mute",
    unmute: "Unmute"
  };
  function coord(v, size) {
    if (typeof v === "string" && v.trim().endsWith("%")) return parseFloat(v) / 100 * size;
    const n = typeof v === "number" ? v : parseFloat(v);
    if (!Number.isFinite(n)) return size / 2;
    return n < 0 ? size + n : n;
  }
  var CURSOR_KEY = "voxio:cursor";
  var CURSOR_KEEP_MS = 6e4;
  function saveCursor(c) {
    try {
      sessionStorage.setItem(CURSOR_KEY, JSON.stringify(c));
    } catch {
    }
  }
  function loadCursor(now) {
    try {
      const c = JSON.parse(sessionStorage.getItem(CURSOR_KEY) ?? "null");
      return c && typeof c.x === "number" && typeof c.y === "number" && now - c.at < CURSOR_KEEP_MS ? c : null;
    } catch {
      return null;
    }
  }
  function forgetCursor() {
    try {
      sessionStorage.removeItem(CURSOR_KEY);
    } catch {
    }
  }
  function labelOf(el) {
    const t = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
    return t && t.length <= 60 ? t : void 0;
  }
  var CSS = `
:host{all:initial}
.layer{position:fixed;inset:0;pointer-events:none;z-index:2147483647;font:14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;--c:var(--voxio-primary,#6366f1);--bg:#fff;--fg:#111827;--line:rgba(0,0,0,.12)}
@media (prefers-color-scheme:dark){.layer{--bg:#1f2937;--fg:#f9fafb;--line:rgba(255,255,255,.16)}}
.cursor{position:fixed;left:0;top:0;width:22px;height:22px;opacity:0;transition:transform .35s cubic-bezier(.3,.7,.3,1),opacity .3s;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35));--cc:var(--cursor,var(--c))}
.cursor.on{opacity:1}
.cursor.on.parked{opacity:.7}
.ripple{position:fixed;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;border:2px solid var(--c);animation:rip .5s ease-out forwards}
@keyframes rip{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}
.ring{position:fixed;border:3px solid var(--c);border-radius:10px;box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 25%,transparent);opacity:0;transition:opacity .2s}
.ring.on{opacity:1}
.shield{position:fixed;inset:0;display:none;cursor:not-allowed;background:transparent}
.shield.on{display:block;pointer-events:auto}
.bar{position:fixed;left:50%;bottom:16px;transform:translate(-50%,20px);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);padding:8px 8px 8px 14px;border-radius:999px;background:var(--bg);color:var(--fg);border:1px solid var(--line);box-shadow:0 6px 24px rgba(0,0,0,.18);opacity:0;transition:opacity .2s,transform .2s}
.bar.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.dot{width:8px;height:8px;border-radius:50%;background:var(--c);flex:none;animation:pulse 1.2s ease-in-out infinite}
.dot{background:var(--s)}
.bar.idle{padding:8px 14px;box-shadow:0 2px 10px rgba(0,0,0,.10)}
.bar.idle .dot{animation:none}
.bar.idle button{display:none}
.bar.active{border-color:var(--s)}
.bar.top{top:16px;bottom:auto;transform:translate(-50%,-20px)}
.bar.top.on{transform:translate(-50%,0)}
.bar.island{top:10px;bottom:auto;transform:translate(-50%,-12px) scale(.92);background:#0b0b0c;color:#f5f5f5;border:1px solid rgba(255,255,255,.08);max-width:min(240px,calc(100vw - 32px));transition:opacity .25s,transform .45s cubic-bezier(.2,1.4,.4,1),max-width .45s cubic-bezier(.2,1.2,.4,1),padding .45s cubic-bezier(.2,1.2,.4,1),box-shadow .3s}
.bar.island.on{transform:translate(-50%,0) scale(1)}
.bar.island.active{max-width:min(440px,calc(100vw - 32px));padding:10px 10px 10px 18px;box-shadow:0 0 0 1px color-mix(in srgb,var(--s) 55%,transparent),0 10px 30px rgba(0,0,0,.35)}
.bar.island button.ghost{color:#f5f5f5;border-color:rgba(255,255,255,.2)}
/* The pill, by meaning: the dot says who is active (green the visitor, the site colour her, amber muted or asking),
   her words replace the text while she speaks, the step and n/m follow the title while she works, a \u2713 / ! flash
   after, and Mute stays for the whole call. Its width springs between contents. */
.bar{--spring:cubic-bezier(.3,1.3,.45,1);transition:opacity .2s,transform .2s,width .45s var(--spring),border-color .25s,border-radius .3s}
@supports (transition-timing-function:linear(0,1)){.bar{--spring:linear(0,.18,.52,.82,1.02,1.1,1.1,1.06,1.02,1,.99,.99,1)}}
.bar .dot{transform:scale(var(--lv,1));transition:transform .1s linear,background .25s}
.bar[data-v=speaking] .dot{background:var(--c)}
.bar[data-v=thinking] .dot,.bar[data-v=connecting] .dot{background:#a78bfa;animation:pulse .9s ease-in-out infinite}
.bar.muted:not([data-v=speaking]) .dot{background:#f59e0b;transform:none}
.bar .sub{color:color-mix(in srgb,var(--fg) 62%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.bar .sub:empty,.bar .cnt:empty{display:none}
.bar .sub::before{content:"\xB7 "}
.bar .cnt{flex:none;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;padding:2px 8px;border-radius:10px;background:color-mix(in srgb,var(--fg) 8%,transparent)}
.bar .text,.bar .sub{min-width:0}
.bar .text{flex:0 1 auto}
.bar.flash .dot{display:none}
.bar .ok{display:none;flex:none;width:18px;height:18px;border-radius:50%;place-items:center;font-size:11px;font-weight:800;color:#fff;background:#22c55e}
.bar.flash .ok{display:grid}.bar.flash.bad .ok{background:#f59e0b}
/* asking: the whole question on its own line, the buttons under it */
.bar[data-state=asking]{flex-wrap:wrap;border-radius:22px;padding:12px 12px 10px 16px;row-gap:10px}
.bar[data-state=asking] .text{white-space:normal;line-height:1.45;flex:1 1 calc(100% - 24px)}
.bar[data-state=asking] button.pmute{margin-left:auto}
.bar button.pmute{order:2;background:transparent;color:var(--fg);border:1px solid var(--line);width:34px;height:34px;padding:0;display:inline-grid;place-items:center}
.bar button.pmute svg{width:16px;height:16px}
.bar button.pmute[aria-pressed=true]{background:#f59e0b;border-color:#f59e0b;color:#111}
.bar button:not(.pmute){order:3}
.bar.idle button.pmute{display:inline-grid}
@keyframes pulse{50%{opacity:.35}}
.text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;border:0;border-radius:999px;padding:6px 14px;cursor:pointer;background:var(--c);color:#fff;flex:none}
button.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
button:focus-visible{outline:2px solid var(--c);outline-offset:2px}
/* The glow, by meaning: the window's edge says who is active. Green and faint while the visitor talks, her colour
   breathing with her voice while she speaks, a light flowing round the edge while she works, amber while she needs
   an answer, gone while muted. A badge hangs from the top edge (step, n/m, Mute, Stop) only while she works or asks. */
.glow{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .45s;--g:var(--c)}
.glow .edge{position:absolute;inset:0;padding:3px;overflow:hidden;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.glow .edge i{position:absolute;left:50%;top:50%;width:250vmax;height:250vmax;margin:-125vmax 0 0 -125vmax;background:var(--g)}
.glow .haze{position:absolute;inset:0;box-shadow:inset 0 0 36px color-mix(in srgb,var(--g) 50%,transparent);opacity:.7}
.glow[data-g=listen]{--g:#22c55e;opacity:calc(.25 + var(--gl,0) * .6)}
.glow[data-g=speak]{opacity:calc(.45 + var(--gl,0) * .55)}
.glow[data-g=work]{opacity:1}
.glow[data-g=work] .edge i{background:conic-gradient(from 0deg,color-mix(in srgb,var(--g) 25%,transparent),var(--g) 20%,#fff 25%,var(--g) 30%,color-mix(in srgb,var(--g) 25%,transparent) 50%,var(--g) 70%,#fff 75%,var(--g) 80%,color-mix(in srgb,var(--g) 25%,transparent));animation:gspin 2.4s linear infinite}
.glow[data-g=ask]{--g:#f59e0b;opacity:1;animation:gask 1.6s ease-in-out infinite}
/* waiting (connecting, thinking, opening the page): her colour, a slow light going round */
.glow[data-g=wait]{opacity:.55}
.glow[data-g=wait] .edge i{background:conic-gradient(from 0deg,transparent,var(--g) 15%,transparent 30%,transparent 50%,var(--g) 65%,transparent 80%);animation:gspin 5s linear infinite}
/* the line dropped: amber, pulsing slowly */
.glow[data-g=lost]{--g:#f59e0b;opacity:.85;animation:gask 2.4s ease-in-out infinite}
/* muted: she can't hear them, so the edge stays, dim amber (never gone: the call is still on) */
.glow[data-g=muted]{--g:#f59e0b;opacity:.4}
/* their words (just heard) or them talking over her: green */
.glow[data-g=you]{--g:#22c55e;opacity:.85}
.glow[data-g=over]{--g:#22c55e;opacity:1}
/* a step finished: a green pulse (amber if it failed) that settles */
.glow[data-g=done]{--g:#22c55e;animation:gdone 1.2s ease-out forwards}
.glow[data-g=bad]{--g:#f59e0b;animation:gdone 1.2s ease-out forwards}
@keyframes gdone{0%{opacity:.3}20%{opacity:1}100%{opacity:.5}}
@keyframes gspin{to{transform:rotate(1turn)}}
@keyframes gask{50%{opacity:.55}}
.bar.glowpill{top:0;bottom:auto;border-top:0;border-radius:0 0 16px 16px;transform:translate(-50%,-110%)}
.bar.glowpill.on{transform:translate(-50%,-110%)}
.bar.glowpill.on.active,.bar.glowpill.on.flash{transform:translate(-50%,0)}
.bar.glowpill:not(.active):not(.flash){opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){.glow[data-g=work] .edge i,.glow[data-g=wait] .edge i,.glow[data-g=ask],.glow[data-g=lost],.glow[data-g=done],.glow[data-g=bad]{animation:none}.glow[data-g=done],.glow[data-g=bad]{opacity:.8}}
@media (prefers-reduced-motion:reduce){.cursor,.bar,.ring,.glow{transition:none}.ripple,.dot,.glow.on.active{animation:none}}
` + ISLAND_CSS;
  var CURSOR_SVG = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="var(--cc)" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function rectOnPage(el) {
    const r = el.getBoundingClientRect();
    let x = r.left;
    let y = r.top;
    let win = el.ownerDocument.defaultView;
    while (win && win !== window && win.frameElement) {
      const f = win.frameElement.getBoundingClientRect();
      x += f.left;
      y += f.top;
      win = win.frameElement.ownerDocument.defaultView;
    }
    return new DOMRect(x, y, r.width, r.height);
  }
  function edgeFor(s) {
    if (s.voice === "reconnecting" && s.form !== "ask") return "lost";
    switch (s.form) {
      case "hidden":
        return "off";
      case "ask":
        return "ask";
      case "work":
        return "work";
      case "done":
        return s.bad ? "bad" : "done";
      case "heard":
        return "you";
      case "speak":
        return s.over ? "over" : "speak";
    }
    if (s.voice === "reconnecting") return "lost";
    if (s.voice === "connecting" || s.voice === "resuming" || s.voice === "thinking") return "wait";
    if (s.voice === "speaking") return s.over ? "over" : "speak";
    if (s.voice === "off") return "off";
    return s.muted ? "muted" : "listen";
  }
  var WebActionOverlay = class {
    /** @param onStop Called when the visitor presses Stop. */
    constructor(options, onStop) {
      this.options = options;
      this.onStop = onStop;
      this.ringTarget = null;
      this.ringTimer = null;
      this.frame = 0;
      this.cursorAt = null;
      this.asking = null;
      this.working = false;
      this.onCall = false;
      this.pillMute = null;
      this.muteFn = null;
      this.pv = "off";
      this.pMuted = false;
      this.pCaption = "";
      this.pCaptionTimer = null;
      this.pStep = "";
      this.pRun = { started: 0, ended: 0, failed: "", last: "" };
      this.pFlash = null;
      this.pFlashTimer = null;
      /** The element she last pointed at (for "show me what you're touching"). */
      this.lastEl = null;
      /** Extra cursors for side-by-side actions (a parallel group). */
      this.lanes = [];
      /** The island, when `indicator` is "island" (the bar is then unused). */
      this.island = null;
      this.labels = { ...DEFAULT_OVERLAY_LABELS, ...options.labels };
      this.host = document.createElement("voxio-overlay");
      this.host.setAttribute("data-voxio-ignore", "");
      this.root = this.host.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = CSS;
      const layer = document.createElement("div");
      this.layer = layer;
      layer.className = "layer";
      if (options.color) layer.style.setProperty("--c", options.color);
      if (options.cursorColor) layer.style.setProperty("--cursor", options.cursorColor);
      this.cursorEl = document.createElement("div");
      this.cursorEl.className = "cursor";
      this.cursorEl.innerHTML = CURSOR_SVG;
      this.ringEl = document.createElement("div");
      this.ringEl.className = "ring";
      this.bar = document.createElement("div");
      this.bar.className = "bar";
      this.bar.setAttribute("role", "status");
      this.bar.setAttribute("aria-live", "polite");
      const dot = document.createElement("span");
      dot.className = "dot";
      this.textEl = document.createElement("span");
      this.textEl.className = "text";
      const ok = document.createElement("span");
      ok.className = "ok";
      ok.setAttribute("aria-hidden", "true");
      this.subEl = document.createElement("span");
      this.subEl.className = "sub";
      this.cntEl = document.createElement("span");
      this.cntEl.className = "cnt";
      this.bar.append(dot, ok, this.textEl, this.subEl, this.cntEl);
      const indicator = options.indicator ?? "island";
      if (indicator !== "none") {
        this.island = new Island({
          ...options.island,
          anchor: indicator === "glow" ? "top" : options.position ?? "bottom",
          ...indicator === "pill" || indicator === "glow" ? { variant: "pill" } : {},
          ...indicator === "glow" ? { docked: true } : {}
        });
        this.island.onStop = () => onStop();
        this.island.onTarget = () => this.lastEl?.scrollIntoView?.({ behavior: "smooth", block: "center" });
      }
      this.bar.style.display = "none";
      this.glowEl = indicator === "glow" ? document.createElement("div") : null;
      if (this.glowEl) {
        this.glowEl.className = "glow";
        this.glowEl.innerHTML = '<div class="haze"></div><div class="edge"><i></i></div>';
        const glow = this.glowEl;
        if (this.island) this.island.onState = (s) => glow.dataset.g = edgeFor(s);
      }
      this.shieldEl = document.createElement("div");
      this.shieldEl.className = "shield";
      layer.append(this.shieldEl, ...this.glowEl ? [this.glowEl] : [], this.ringEl, this.cursorEl, this.bar, ...this.island ? [this.island.el] : []);
      this.root.append(style, layer);
      document.documentElement.appendChild(this.host);
      this.showButtons(false);
      this.paint("present");
      this.restoreCursor();
    }
    static {
      this.llm = "WebActionOverlay: shadow-DOM layer on <html> (max z-index, no pointer events except its buttons) with the agent cursor (glides to the target, ripple on click), a highlight ring that follows scroll, and a bar 'Assistant is guiding you \xB7 Stop' plus a 'Carry on?' prompt. busy(on), finding(name), point(el), ring(el, ms), ripple(), ask(), contains(event). Created by WebActionRunner when webActions.overlay isn't false. Related: WebActionRunner.";
    }
    /**
     * After a page load in a call: the cursor goes back where it was (on the same-named element if this page
     * has one, like the menu link it just clicked), before the call has even reconnected.
     */
    restoreCursor() {
      if (this.options.cursor === false) return;
      const saved = loadCursor(Date.now());
      if (!saved) return;
      let { x, y } = saved;
      if (saved.label) {
        const same = Array.from(document.querySelectorAll("a,button,[role=button],[role=link],[role=tab]")).find(
          (el) => labelOf(el) === saved.label && el.getBoundingClientRect().width > 0
        );
        if (same) {
          const r = same.getBoundingClientRect();
          x = Math.min(r.left + Math.min(r.width / 2, 40), innerWidth - 24);
          y = Math.min(r.top + Math.min(r.height / 2, 20), innerHeight - 24);
        }
      }
      this.cursorEl.style.transition = "none";
      this.cursorEl.style.transform = `translate(${x}px,${y}px)`;
      this.cursorEl.classList.add("on", "parked");
      this.cursorAt = { x, y };
    }
    /** The state's accent on the dot, island edge and glow. */
    paint(state) {
      const c = this.options.stateColors ?? {};
      const color = state === "present" ? c.present ?? "#22c55e" : state === "asking" ? c.asking ?? "#f59e0b" : c.guiding ?? "var(--c)";
      this.layer.style.setProperty("--s", color);
    }
    /**
     * Two states, so the bar doesn't come and go between actions: "Assistant is with you" (calm, no
     * buttons) for the whole call, and "Assistant is guiding you · Stop" while actions are queued or running.
     */
    busy(on) {
      const was = this.working;
      this.working = on;
      if (on && !was) this.pRun = { started: 0, ended: 0, failed: "", last: "" };
      if (this.asking) return;
      if (!on && !this.onCall) this.hideCursor();
      else if (!on && this.options.cursorRest === "home" && this.cursorAt) this.goHome();
      this.cursorEl.classList.toggle("parked", !on);
      this.island?.busy(on);
      if (!on && was && this.pRun.started > 0 && this.pRun.ended > 0) this.pillFlash(this.pRun.failed || this.pRun.last, !!this.pRun.failed);
      if (!on) this.pStep = "";
      this.render();
    }
    /** Where the cursor starts from: the `cursorHome` option, worked out now (elements move). */
    home() {
      const h = this.options.cursorHome ?? "bar";
      const centre = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return r.width || r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
      };
      let p = null;
      if (h === "widget") {
        p = centre(document.querySelector("voxio-voice-button, voxio-session"));
      } else if (typeof h === "object" && "element" in h) {
        let el = null;
        try {
          el = typeof h.element === "string" ? document.querySelector(h.element) : h.element;
        } catch {
          el = null;
        }
        const c = centre(el);
        p = c ? { x: c.x + (h.offsetX ?? 0), y: c.y + (h.offsetY ?? 0) } : null;
      } else if (typeof h === "object") {
        p = { x: coord(h.x, innerWidth), y: coord(h.y, innerHeight) };
      }
      p ??= centre(this.bar) ?? { x: innerWidth / 2, y: innerHeight - 80 };
      return { x: Math.max(0, Math.min(p.x, innerWidth - 24)), y: Math.max(0, Math.min(p.y, innerHeight - 24)) };
    }
    /**
     * A second, third… cursor for a side-by-side action: it starts where the main cursor is and glides to
     * `el`. Gone after the group (`clearLanes`).
     */
    async pointLane(k, el) {
      this.lastEl = el;
      if (this.options.cursor === false || typeof document === "undefined") return;
      let lane = this.lanes[k];
      if (!lane) {
        lane = this.cursorEl.cloneNode(true);
        lane.classList.remove("parked");
        lane.classList.add("lane");
        this.cursorEl.after(lane);
        this.lanes[k] = lane;
      }
      const r = rectOnPage(el);
      const x = Math.min(r.left + Math.min(r.width / 2, 40), innerWidth - 24);
      const y = Math.min(r.top + Math.min(r.height / 2, 20), innerHeight - 24);
      const from = this.cursorAt ?? this.home();
      const glide = !reducedMotion();
      lane.style.transition = "none";
      lane.style.transform = `translate(${from.x}px,${from.y}px)`;
      lane.classList.add("on");
      void lane.offsetWidth;
      lane.style.transition = glide ? "" : "none";
      lane.style.transform = `translate(${x}px,${y}px)`;
      await sleep(glide ? 650 : 100);
    }
    /** Removes the extra cursors once a parallel group is done. */
    clearLanes() {
      const lanes = this.lanes;
      this.lanes = [];
      for (const lane of lanes.filter(Boolean)) {
        lane.classList.remove("on");
        setTimeout(() => lane.remove(), 300);
      }
    }
    /** Glides the cursor back to its home and parks it there. */
    goHome() {
      const { x, y } = this.home();
      this.cursorEl.style.transition = reducedMotion() ? "none" : "";
      this.cursorEl.style.transform = `translate(${x}px,${y}px)`;
      this.cursorAt = { x, y };
    }
    /** The agent is holding back while the visitor scrolls or clicks: says so, keeps Stop. */
    waiting(on) {
      if (this.asking || !this.bar.classList.contains("on")) return;
      this.island?.finding(on ? this.labels.waiting : "");
      if (on) {
        this.textEl.textContent = this.labels.waiting;
        this.paint("asking");
      } else {
        this.render();
      }
    }
    /** The call is live (listening or speaking): the calm bar shows between actions. */
    present(on) {
      if (this.onCall === on) return;
      this.onCall = on;
      if (!on && !this.working) this.hideCursor();
      if (!this.asking) this.render();
    }
    hideCursor() {
      this.cursorEl.classList.remove("on", "parked");
      this.cursorAt = null;
    }
    render() {
      const active = this.working;
      this.shieldEl.classList.toggle("on", active && !!this.options.lockWhileWorking);
      this.paint(active ? "guiding" : "present");
      if (this.glowEl && !this.island) this.glowEl.dataset.g = active ? "work" : this.onCall ? "listen" : "off";
      this.bar.classList.toggle("on", active || this.onCall);
      this.bar.classList.toggle("active", active);
      this.bar.classList.toggle("idle", !active);
      this.bar.dataset.state = active ? "guiding" : this.onCall ? "present" : "off";
      this.bar.dataset.v = this.pv;
      this.bar.classList.toggle("muted", this.pMuted);
      const flash = !active && this.pFlash;
      this.bar.classList.toggle("flash", !!flash);
      this.bar.classList.toggle("bad", !!flash && flash.bad);
      if (flash) this.bar.querySelector(".ok").textContent = flash.bad ? "!" : "\u2713";
      this.textEl.textContent = active ? this.labels.guiding : flash ? `${flash.bad ? this.labels.failed : this.labels.done}: ${flash.text}` : this.pCaption && (this.pv === "speaking" || this.pCaptionTimer) ? this.pCaption : this.pv === "thinking" ? this.labels.thinking : this.pMuted && this.pv !== "speaking" ? this.labels.muted : this.labels.present;
      this.textEl.lang = /[ऀ-ॿ]/.test(this.textEl.textContent) ? "hi" : "";
      this.subEl.textContent = active && this.pStep ? this.pStep : "";
      this.cntEl.textContent = active && this.pRun.started > 1 ? `${Math.min(this.pRun.ended + 1, this.pRun.started)}/${this.pRun.started}` : "";
      this.springWidth();
      this.island?.show(active || this.onCall);
      if (active) this.showButtons(false);
    }
    /** The bar says what is slow to appear. */
    finding(name) {
      if (this.asking) return;
      if (!this.working) return;
      this.textEl.textContent = name ? this.labels.finding.replace("{name}", name) : this.labels.guiding;
      this.subEl.textContent = name ? "" : this.pStep;
      if (name) this.island?.finding(this.labels.finding.replace("{name}", name));
    }
    /** Moves the cursor to the element (a glide, or a jump with reduced motion), then pauses briefly. */
    async point(el) {
      this.lastEl = el;
      if (this.options.cursor === false) return;
      const r = rectOnPage(el);
      const x = Math.min(r.left + Math.min(r.width / 2, 40), innerWidth - 24);
      const y = Math.min(r.top + Math.min(r.height / 2, 20), innerHeight - 24);
      const from = this.cursorAt ?? this.home();
      const glide = !reducedMotion();
      this.cursorEl.style.transition = "none";
      this.cursorEl.style.transform = `translate(${from.x}px,${from.y}px)`;
      this.cursorEl.classList.add("on");
      this.cursorEl.classList.remove("parked");
      void this.cursorEl.offsetWidth;
      this.cursorEl.style.transition = glide ? "" : "none";
      this.cursorEl.style.transform = `translate(${x}px,${y}px)`;
      this.cursorAt = { x, y };
      saveCursor({ x, y, label: labelOf(el), at: Date.now() });
      await sleep(glide ? 650 : 100);
    }
    /** A ripple where the cursor is, for a click. */
    ripple() {
      if (this.options.cursor === false || !this.cursorAt || reducedMotion()) return;
      const dot = document.createElement("div");
      dot.className = "ripple";
      dot.style.left = `${this.cursorAt.x}px`;
      dot.style.top = `${this.cursorAt.y}px`;
      this.cursorEl.before(dot);
      setTimeout(() => dot.remove(), 600);
    }
    /** Rings the element for `ms`, following it while the page scrolls or resizes. */
    ring(el, ms) {
      this.ringTarget = el;
      this.ringEl.classList.add("on");
      if (this.ringTimer) clearTimeout(this.ringTimer);
      this.ringTimer = setTimeout(() => this.unring(), ms);
      const follow = () => {
        if (!this.ringTarget) return;
        const r = rectOnPage(this.ringTarget);
        const pad = 4;
        Object.assign(this.ringEl.style, {
          left: `${r.left - pad}px`,
          top: `${r.top - pad}px`,
          width: `${r.width + pad * 2}px`,
          height: `${r.height + pad * 2}px`
        });
        this.frame = typeof requestAnimationFrame === "function" ? requestAnimationFrame(follow) : 0;
      };
      if (this.frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.frame);
      follow();
      this.island?.dodge(rectOnPage(el));
    }
    /**
     * The gate's question: "Press Yes to go ahead: “Send”". Resolves true only on the visitor's own press of
     * Yes (a trusted click); Stop, another question or `ms` without an answer is a no.
     */
    async confirm(name, ms = 3e4) {
      if (this.asking) return false;
      const timer = setTimeout(() => this.asking?.("stop"), ms);
      const answer = await this.ask(this.labels.confirm.replace("{name}", name));
      clearTimeout(timer);
      return answer === "carry";
    }
    /** Asks "Carry on?" (or `text`) with Yes / Stop; resolves with the answer. */
    ask(text) {
      if (this.asking) return new Promise(() => {
      });
      if (this.island) {
        const island = this.island;
        return new Promise((resolve) => {
          this.asking = (answer) => {
            this.asking = null;
            island.answer(answer === "carry");
            this.render();
            resolve(answer);
          };
          void island.ask(text ?? this.labels.carryOn).then((yes) => this.asking?.(yes ? "carry" : "stop"));
        });
      }
      this.bar.classList.add("on", "active");
      this.bar.classList.remove("idle");
      this.paint("asking");
      if (this.glowEl) this.glowEl.dataset.g = "ask";
      this.textEl.textContent = text ?? this.labels.carryOn;
      this.subEl.textContent = "";
      this.cntEl.textContent = "";
      this.bar.dataset.state = "asking";
      this.bar.classList.remove("flash", "bad");
      this.showButtons(true);
      this.springWidth();
      return new Promise((resolve) => {
        this.asking = (answer) => {
          this.asking = null;
          this.showButtons(false);
          this.render();
          resolve(answer);
        };
      });
    }
    /** The call's voice state, for the island's orb and label. */
    voice(v) {
      this.island?.voice(v);
      if (v === this.pv) return;
      if (v === "speaking" && this.pv !== "speaking") this.pCaption = "";
      this.pv = v;
      if (!this.asking) this.render();
    }
    /** Her words as she says them (`final` once the sentence is done), shown on the island. */
    say(text, final) {
      this.island?.say(text, final);
      if (this.island || this.options.island?.captions === false) return;
      this.pCaption = text.trim();
      if (final) {
        if (this.pCaptionTimer) clearTimeout(this.pCaptionTimer);
        this.pCaptionTimer = setTimeout(() => {
          this.pCaptionTimer = null;
          if (this.pv !== "speaking") this.pCaption = "";
          if (!this.asking) this.render();
        }, 4e3);
      }
      if (!this.asking) this.render();
    }
    /** What she is touching now, with n of m inside a group ("" when done). */
    target(text, n, of) {
      this.island?.target(text, n, of);
    }
    /** The visitor's level while she speaks (talking over her). */
    over(v) {
      this.island?.over(v);
    }
    /** The visitor typed or tapped a suggestion (the session sends it as their turn). */
    set onText(fn) {
      if (this.island) this.island.onText = fn;
    }
    /** Mapping the site: progress on the island (`null` when over; `done` says it finished). */
    learning(p, done = false) {
      this.island?.learning(p, done);
    }
    /** The visitor pressed Stop (the island says so). */
    stopped() {
      this.island?.stopped();
    }
    /** Before a call: the island (pill, glow tab) rests on the page and a tap calls `onStart`. */
    rest(on, onStart) {
      if (!this.island) return;
      this.island.onStart = onStart ?? null;
      this.island.rest(on);
    }
    /** The visitor's own words, once recognised (the island shows them until she answers). */
    hear(text) {
      this.island?.hear(text);
    }
    /** Loudness 0–1 for the island's orb. */
    level(v) {
      this.island?.level(v);
      this.glowEl?.style.setProperty("--gl", String(Math.min(1, Math.max(0, v))));
      if (!this.island) this.bar.style.setProperty("--lv", String(1 + Math.min(1, Math.max(0, v)) * 0.9));
    }
    /** The step the agent is on, or that it finished / failed. */
    step(text, status = "now") {
      this.island?.step(text, status);
      if (status === "now") {
        this.pStep = text;
        this.pRun.started++;
      } else {
        this.pRun.ended++;
        this.pRun.last = text;
        if (status === "failed") this.pRun.failed = text;
      }
      if (!this.asking && this.working) this.render();
    }
    /** The mic is muted (shown on the island's mute button). */
    muted(on) {
      this.island?.muted(on);
      this.pMuted = on;
      this.paintMute();
      if (!this.asking) this.render();
    }
    /** Called when the visitor presses Mute (the island's bubble, or the pill's button). */
    set onMute(fn) {
      if (this.island) this.island.onMute = fn;
      this.muteFn = fn;
      if (fn && !this.island && !this.pillMute) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pmute";
        b.addEventListener("click", () => this.muteFn?.());
        this.pillMute = b;
        this.bar.append(b);
        this.paintMute();
        this.render();
      }
    }
    paintMute() {
      const b = this.pillMute;
      if (!b) return;
      const on = this.pMuted;
      b.innerHTML = on ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M19 11a7 7 0 0 1-1.1 3.8M5 11a7 7 0 0 0 10.7 6M12 18v3"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? this.labels.unmute : this.labels.mute);
      b.title = on ? this.labels.unmute : this.labels.mute;
    }
    pillFlash(text, bad) {
      this.pFlash = { text, bad };
      if (this.pFlashTimer) clearTimeout(this.pFlashTimer);
      this.pFlashTimer = setTimeout(() => {
        this.pFlash = null;
        this.pFlashTimer = null;
        if (!this.asking) this.render();
      }, 1800);
    }
    /** The pill's width follows its content on a spring (measured: width can't animate to auto). */
    springWidth() {
      const b = this.bar;
      if (this.island || b.style.display === "none") return;
      const from = b.offsetWidth;
      b.style.width = "";
      const to = b.offsetWidth;
      if (!from || !to || from === to) return;
      b.style.width = `${from}px`;
      void b.offsetWidth;
      b.style.width = `${to}px`;
    }
    /** True when the event happened on the overlay itself (its buttons), not the page. */
    contains(event) {
      return typeof event.composedPath === "function" && event.composedPath().includes(this.host);
    }
    /** Removes the overlay from the page. */
    dispose() {
      this.unring();
      this.asking?.("stop");
      this.island?.dispose();
      if (this.pCaptionTimer) clearTimeout(this.pCaptionTimer);
      if (this.pFlashTimer) clearTimeout(this.pFlashTimer);
      this.host.remove();
    }
    unring() {
      this.ringTarget = null;
      this.island?.undodge();
      this.ringEl.classList.remove("on");
      if (this.frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    /** The bar's buttons: Stop only, or Yes + Stop while asking. */
    showButtons(asking) {
      this.bar.querySelectorAll("button:not(.pmute)").forEach((b) => b.remove());
      if (asking) {
        const yes = document.createElement("button");
        yes.textContent = this.labels.yes;
        yes.addEventListener("click", (e) => {
          if (e.isTrusted) this.asking?.("carry");
        });
        this.bar.append(yes);
      }
      const stop = document.createElement("button");
      stop.className = asking ? "ghost" : "";
      stop.textContent = this.labels.stop;
      stop.addEventListener("click", () => {
        if (this.asking) this.asking("stop");
        else this.onStop();
      });
      this.bar.append(stop);
    }
  };
  return __toCommonJS(entry_exports);
})();
