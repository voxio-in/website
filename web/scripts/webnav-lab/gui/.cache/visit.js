"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // ../../voice-bot-sdk/packages/voxioagent/dist/chunk-HUN4P3I3.esm.js
  var s = { standard: { voice: "https://voice.voxio.in", chat: "https://chat.voxio.in", call: "https://call.voxio.in" }, gpu: { voice: "https://gpu.voice.voxio.in", chat: "https://gpu.agent.voxio.in", data: "https://gpu.data.voxio.in", call: "https://gpu.call.voxio.in" } };
  function a(o, t = "voice") {
    let n;
    try {
      n = new URL(o);
    } catch {
      throw new TypeError(`The ${t} endpoint "${o}" is not a valid URL.`);
    }
    let e = n.hostname.toLowerCase(), i = e === "voxio.in" || e.endsWith(".voxio.in");
    if (n.protocol !== "https:" || !i || n.port !== "" || n.username !== "" || n.password !== "" || n.pathname !== "/" && n.pathname !== "" || n.search !== "" || n.hash !== "") throw new TypeError(`The ${t} endpoint "${o}" is not supported. Use an https://\u2026.voxio.in origin, such as https://gpu.${t === "chat" ? "agent" : t}.voxio.in.`);
    return n.origin;
  }
  function p(o, t = {}, n) {
    let e = t.environment ?? "standard";
    if (!(e in s)) throw new TypeError(`Unknown environment "${e}". Use "standard" or "gpu".`);
    let i = t.endpoints?.[o] ?? n;
    if (i) return a(i, o);
    let r = s[e][o];
    if (!r) throw new TypeError(`The ${e} environment has no public ${o} endpoint. Use environment: "gpu" or set endpoints.${o}.`);
    return r;
  }
  a.llm = "checkEndpoint(url, service): returns the origin if url is a bare https://*.voxio.in origin, else throws TypeError. Guards against keys being sent elsewhere. Related: resolveEndpoint.";
  p.llm = "resolveEndpoint(service, {environment, endpoints}, legacyBaseUrl?): the origin for voice/chat/data/call - override first, else ENVIRONMENTS[environment]. Related: checkEndpoint, ENVIRONMENTS.";

  // ../../voice-bot-sdk/packages/voxioagent/dist/chunk-76DFMWVO.esm.js
  function me(i) {
    return !!i.flowKey;
  }
  async function Wt(i) {
    return i.flowKey ? { flow_api_key: i.flowKey, api_key: i.flowKey } : {};
  }
  me.llm = "hasAuth(auth): true if auth.flowKey is set. Related: authHeaders (the headers built from it).";
  Wt.llm = "authHeaders(auth): headers {flow_api_key, api_key} for a voice/chat request (both names for old and new servers). Related: hasAuth. Server-side keys live in voxioagent/server instead.";
  var V = class {
    constructor() {
      this.listeners = /* @__PURE__ */ new Map();
    }
    on(t, e) {
      let n = this.listeners.get(t);
      return n || (n = /* @__PURE__ */ new Set(), this.listeners.set(t, n)), n.add(e), () => this.off(t, e);
    }
    off(t, e) {
      this.listeners.get(t)?.delete(e);
    }
    emit(t, ...e) {
      let n = this.listeners.get(t);
      if (n) for (let s2 of [...n]) try {
        s2(...e);
      } catch {
      }
    }
    removeAllListeners() {
      this.listeners.clear();
    }
  };
  V.llm = "Emitter<Events>: tiny typed event emitter. on(event, fn) returns an unsubscribe function; off(event, fn); subclasses call emit(event, ...args). A throwing listener is swallowed. Base class of VoxioSession.";
  var M = class extends Error {
    constructor(t, e, n, s2) {
      super(s2?.detail ? `${e} ${s2.detail}` : e), this.name = "VoxioError", this.code = t, this.status = n, this.detail = s2?.detail, this.requestId = s2?.requestId;
    }
    get fatal() {
      return this.code !== "network" && this.code !== "connection-lost";
    }
  };
  M.llm = "VoxioError: browser-side session error. code: mic-denied, no-device, insecure-context, unsupported, auth, rejected, network, connection-lost; .fatal is true unless network/connection-lost. Made by mediaError() and httpError(). Server-side counterpart: VoxioServerError.";
  function qi() {
    if (typeof document > "u") return false;
    let i = document.permissionsPolicy ?? document.featurePolicy;
    try {
      return typeof i?.allowsFeature == "function" && i.allowsFeature("microphone") === false;
    } catch {
      return false;
    }
  }
  function vt(i) {
    let t = i instanceof Error || i instanceof DOMException ? i.name : "";
    return t === "NotAllowedError" || t === "SecurityError" || t === "PermissionDeniedError" ? qi() ? new M("mic-denied", "This site's Permissions-Policy header blocks the microphone (microphone=()). The site owner must allow it: microphone=(self).") : new M("mic-denied", "Microphone access was denied.") : t === "NotFoundError" || t === "DevicesNotFoundError" || t === "OverconstrainedError" ? new M("no-device", "No microphone was found.") : t === "NotReadableError" ? new M("no-device", "The microphone is in use by another application.") : new M("unsupported", "The microphone could not be started.");
  }
  function yt(i, t) {
    return i === 401 || i === 403 ? new M("auth", "The flow key was refused.", i, t) : i >= 400 && i < 500 ? new M("rejected", `The server refused the request (${i}).`, i, t) : i === 503 ? new M("network", "The voice service is busy. Please try again shortly.", i, t) : new M("network", `The server failed (${i}).`, i, t);
  }
  async function wt(i) {
    try {
      let t = await i.json();
      return { detail: (typeof t.error?.message == "string" ? t.error.message : void 0) ?? (typeof t.detail == "string" ? t.detail : void 0), requestId: typeof t.error?.request_id == "string" ? t.error.request_id : void 0 };
    } catch {
      return {};
    }
  }
  vt.llm = "mediaError(err): maps a getUserMedia DOMException to VoxioError mic-denied/no-device/unsupported. Related: httpError.";
  yt.llm = "httpError(status, server?): maps 401/403 -> auth, other 4xx -> rejected, 5xx -> network (VoxioError). Related: serverError (reads the body), mediaError.";
  wt.llm = "serverError(res): reads {detail, requestId} from a failed Response; {} if unreadable. Feeds httpError.";
  var xt = false;
  function Nt(i) {
    xt = i;
  }
  function Ui() {
    return xt;
  }
  var $ = { debug(i, ...t) {
    xt && console.debug(`[voxio] ${i}`, ...t);
  }, warn(i, ...t) {
    xt && console.warn(`[voxio] ${i}`, ...t);
  }, error(i, ...t) {
    xt && console.error(`[voxio] ${i}`, ...t);
  } };
  Nt.llm = "setDebug(on): enables/disables the SDK's console diagnostics. Related: isDebug, logger.";
  Ui.llm = "isDebug(): whether diagnostics are on. Related: setDebug, logger.";
  var kt = "voxio_resume";
  function Q(i) {
    let t = 2166136261;
    for (let e = 0; e < i.length; e++) t ^= i.charCodeAt(e), t = Math.imul(t, 16777619);
    return (t >>> 0).toString(36);
  }
  function ge(i) {
    try {
      return i === "local" ? typeof localStorage < "u" ? localStorage : null : typeof sessionStorage < "u" ? sessionStorage : null;
    } catch {
      return null;
    }
  }
  function sn() {
    for (let i of ["session", "local"]) {
      let t = ge(i);
      try {
        let e = t?.getItem(kt);
        if (t && e) return { state: JSON.parse(e), store: t };
      } catch {
      }
    }
    return null;
  }
  function Vi(i) {
    return (typeof i.timeout_s == "number" ? i.timeout_s : 30) * 1e3;
  }
  function q(i, t, e = Date.now(), n) {
    let s2 = sn();
    if (!s2) return null;
    let o = s2.state;
    return typeof o?.resume_token != "string" || o.flow !== Q(i) || o.base_url !== t || typeof o.at != "number" || n !== void 0 && !!o.ended !== n ? null : e - o.at <= Vi(o) ? o : null;
  }
  function Z(i) {
    et();
    let t = (i.timeout_s ?? 30) > 30;
    try {
      ge(t ? "local" : "session")?.setItem(kt, JSON.stringify(i));
    } catch {
    }
  }
  function tt(i) {
    let t = sn();
    if (t) try {
      t.store.setItem(kt, JSON.stringify({ ...t.state, ...i }));
    } catch {
    }
  }
  function et() {
    for (let i of ["session", "local"]) try {
      ge(i)?.removeItem(kt);
    } catch {
    }
  }
  Q.llm = "flowFingerprint(flowKey): short FNV hash of the flow key, stored instead of the key in resume state.";
  q.llm = "loadResume(flowKey, baseUrl, now?, ended?): saved resume state for this flow/voice origin, within its resume-timeout (timeout_s, default 30 s, max 1 day) from when the call was last alive or ended. ended=true/false filters. Else null. Related: saveResume, clearResume, VoxioSession.pendingResume / canContinue.";
  Z.llm = "saveResume(state): writes resume state to sessionStorage, or localStorage when timeout_s > 30 (survives closing the tab).";
  tt.llm = "updateResume(changes): merges fields (at, ended, expected, consented) into the saved resume state.";
  et.llm = "clearResume(): forgets the saved state in both storages; the next start() begins a new conversation.";
  function T(i) {
    let t = [], e = i.length;
    if (typeof e == "number") for (let n = 0; n < e; n++) t.push(i[n]);
    else for (let n of i) t.push(n);
    return t;
  }
  var ve = ["input:not([type=hidden])", "select", "textarea", "[role=combobox]", "[role=textbox]", "[contenteditable=true]", "[contenteditable='']"].join(",");
  var Bt = ["a[href]", "button", "summary", "label", ve, "[role=button]", "[role=link]", "[role=tab]", "[role=option]", "[role=menuitem]", "[role=checkbox]", "[role=radio]", "[role=switch]"].join(",");
  var be = "h1,h2,h3,h4,h5,h6,p,li,tr,td,th,dt,dd,legend,caption,figcaption,label,strong,span,div,section,article";
  function U(i, ...t) {
    return t.includes(i.tagName);
  }
  var Ft = (i) => i.tagName === "INPUT";
  var ye = (i) => i.tagName === "SELECT";
  function k(i) {
    return i.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  }
  function K(i) {
    return i.innerText ?? i.textContent ?? "";
  }
  function ln(i) {
    let t = i.getAttribute("aria-labelledby");
    if (!t) return null;
    let e = i.ownerDocument, n = t.split(/\s+/).map((s2) => e.getElementById(s2)).filter(Boolean).map((s2) => K(s2)).join(" ");
    return n.trim() ? n : null;
  }
  function S(i) {
    let t = i.getAttribute("aria-label");
    if (t) return t;
    let e = ln(i);
    if (e) return e;
    if (U(i, "INPUT", "TEXTAREA", "SELECT")) {
      let s2 = i.labels ? T(i.labels).map(K).join(" ") : "";
      if (s2.trim()) return s2;
      if (i.id) {
        let a2 = i.ownerDocument.querySelector(`label[for="${ji(i.id)}"]`);
        if (a2 && K(a2).trim()) return K(a2);
      }
      let o = i.getAttribute("placeholder");
      if (o) return o;
      if (U(i, "INPUT") && (i.type === "submit" || i.type === "button") && i.value) return i.value;
      let r = i.closest("label");
      return r && K(r).trim() ? K(r) : i.getAttribute("name") ?? i.getAttribute("title") ?? "";
    }
    let n = K(i).trim();
    return n || (i.getAttribute("title") ?? i.getAttribute("alt") ?? i.querySelector("img")?.getAttribute("alt") ?? "");
  }
  var on = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  var Ki = /* @__PURE__ */ new Set(["a", "an", "the", "of"]);
  function R(i, t) {
    let e = k(i), n = k(t);
    if (!e || !n) return 0;
    if (e === n) return 100;
    let s2 = on.test(e) || on.test(n), o = s2 ? e.startsWith(n) : `${e} `.startsWith(`${n} `), r = s2 ? e.endsWith(n) : ` ${e}`.endsWith(` ${n}`), a2 = s2 ? e.includes(n) : ` ${e} `.includes(` ${n} `), l = s2 ? n.includes(e) : ` ${n} `.includes(` ${e} `), c = 0;
    o || r ? c = 85 - Math.min(20, (e.length - n.length) / 4) : a2 ? c = 70 - Math.min(20, (e.length - n.length) / 6) : l && e.length >= 3 && (c = 55);
    let d = n.split(" "), u3 = d.filter((g2) => !Ki.has(g2)), h = u3.length ? u3 : d, p2 = new Set(e.split(" ")), f2 = h.filter((g2) => p2.has(g2)).length;
    return f2 === h.length ? c = Math.max(c, 75 - Math.min(5, Math.abs(e.length - n.length) / 8)) : f2 && (c = Math.max(c, Math.round(f2 / h.length * 50))), c;
  }
  function L(i) {
    let t = i;
    if (t.hidden || t.closest("[hidden],[aria-hidden=true],[inert]")) return false;
    let n = i.ownerDocument.defaultView?.getComputedStyle(t);
    return n && (n.display === "none" || n.visibility === "hidden") ? false : typeof t.checkVisibility == "function" && D(i.ownerDocument) ? t.checkVisibility({ visibilityProperty: true }) ? !we(t.getBoundingClientRect(), i.ownerDocument) : false : true;
  }
  function we(i, t) {
    if (i.width === 0 && i.height === 0) return false;
    let n = t.defaultView?.innerWidth ?? 0;
    return !n || (t.documentElement?.scrollWidth ?? n) > n + 1 ? false : i.right <= 0 || i.left >= n;
  }
  function D(i) {
    return (i.body?.getBoundingClientRect().height ?? 0) > 0;
  }
  function A(i) {
    return i.closest("[data-voxio-ignore]") || i.tagName === "INPUT" && i.type === "password" ? true : /^cc-/i.test(i.getAttribute("autocomplete") ?? "");
  }
  function H(i) {
    let n = (!U(i, "INPUT", "TEXTAREA", "SELECT") && i.matches("[role=combobox],[role=textbox],[contenteditable]") ? i.getAttribute("aria-label") ?? ln(i) ?? i.getAttribute("placeholder") ?? i.getAttribute("data-placeholder") ?? i.getAttribute("title") ?? "" : S(i)).replace(/\s+/g, " ").trim();
    return n.length > 80 ? `${n.slice(0, 79)}\u2026` : n;
  }
  function ji(i) {
    return typeof CSS < "u" && CSS.escape ? CSS.escape(i) : i.replace(/["\\]/g, "\\$&");
  }
  var rn = "form,fieldset,dialog,[role=dialog],article,section,li,tr,[class*=card],[class*=row]";
  function zi(i, t, e) {
    let n = k(t), s2 = n.replace(/ /g, ""), o = [];
    for (let l of T(i.querySelectorAll(be))) {
      if (!L(l) || A(l)) continue;
      let c = k(K(l));
      !c.includes(n) && !(s2.length >= 4 && c.replace(/ /g, "").includes(s2)) || o.push({ el: l, exact: c === n, len: c.length });
    }
    let r = o.filter((l) => !o.some((c) => c !== l && l.el.contains(c.el)));
    if (r.sort((l, c) => Number(c.exact) - Number(l.exact) || l.len - c.len), !e) return r.length ? r[0].el.closest(rn) ?? r[0].el : null;
    let a2 = null;
    for (let { el: l } of r) {
      let c = l;
      for (let u3 = 0; c && c !== i && !e(c) && u3 < 10; u3++) c = c.parentElement;
      if (!c || !e(c)) continue;
      let d = c.getElementsByTagName("*").length;
      (!a2 || d < a2.size) && (a2 = { scope: c, size: d });
    }
    return a2 ? a2.scope : r.length ? r[0].el.closest(rn) ?? r[0].el : null;
  }
  var Gi = { click: 70, control: 70, look: 30 };
  var Yi = 10;
  var Xi = 2e3;
  function cn(i) {
    try {
      let t = i.contentDocument;
      return t && t.body ? t : null;
    } catch {
      return null;
    }
  }
  function nt(i, t) {
    let e = [], n = /* @__PURE__ */ new Set(), s2 = (o, r) => {
      if (n.has(o) || r > 5) return;
      n.add(o), e.push(...T(o.querySelectorAll(t)));
      let l = (o.ownerDocument ?? o).createTreeWalker(o, 1), c = 0;
      for (let d = l.nextNode(); d && c < Xi; d = l.nextNode(), c++) if (d.shadowRoot && s2(d.shadowRoot, r + 1), d.tagName === "IFRAME") {
        let u3 = cn(d);
        u3?.body && !A(d) && s2(u3.body, r + 1);
      }
    };
    return s2(i, 0), e;
  }
  var Ji = { "calendly.com": ["calendly", "book", "schedule", "appointment", "meeting"], "js.stripe.com": ["pay", "card", "payment", "checkout"], "checkout.razorpay.com": ["pay", "card", "payment", "checkout"], "google.com": ["map", "location", "directions"], "youtube.com": ["video", "play"] };
  function xe(i, t) {
    if (!t) return null;
    let e = k(t);
    for (let n of T(i.querySelectorAll("iframe"))) {
      if (cn(n) || !L(n)) continue;
      let s2 = "";
      try {
        s2 = new URL(n.src, n.ownerDocument.baseURI).hostname.replace(/^www\./, "");
      } catch {
        continue;
      }
      let o = k(`${n.title} ${n.getAttribute("aria-label") ?? ""} ${n.name}`), r = Object.entries(Ji).find(([a2]) => s2 === a2 || s2.endsWith(`.${a2}`));
      if (o && R(o, t) >= 30 || r?.[1].some((a2) => e.includes(a2))) return { el: n, host: s2 };
    }
    return null;
  }
  var Qi = "button,a[href],input,select,textarea,[role=button],[role=link],[role=tab],[role=menuitem]";
  function dn(i, t, e) {
    if (t.selector) {
      try {
        let c = i.querySelector(t.selector) ?? nt(i, t.selector)[0];
        if (c) return { el: c };
      } catch {
      }
      if (!t.target) return null;
    }
    if (!t.target) return null;
    let n = e === "control" ? ve : Bt, s2 = t.target, o = t.within ? zi(i, t.within, (c) => !!Ut(nt(c, n), s2, e, 0)) : i;
    if (!o) return null;
    let r = nt(o, n), a2 = Ut(r, t.target, e, 0);
    if (!a2 && e !== "control") a2 = Ut(nt(o, be), t.target, e, -10);
    else if (a2?.el && e === "look") {
      let c = Ut(nt(o, be), t.target, e, -10), d = !!c?.el && k(S(c.el)).includes(k(s2)) && !k(S(a2.el)).includes(k(s2));
      c?.el && (d || (c.score ?? 0) > (a2.score ?? 0)) && (a2 = c);
    }
    let l = a2?.el;
    return l && e === "control" && l.tagName === "LABEL" && l.control ? { el: l.control } : a2;
  }
  function Zi(i, t) {
    return i.contains(t) || t.contains(i) || ts(i, t) ? true : i.tagName === "LABEL" && i.control === t || t.tagName === "LABEL" && t.control === i;
  }
  function ts(i, t) {
    if (i.tagName !== "A" || t.tagName !== "A") return false;
    let e = i, n = t;
    if (!e.href || !n.href || e.target !== n.target) return false;
    let s2 = (o) => o.replace(/#.*$/, "");
    return s2(e.href) === s2(n.href) && k(S(i)) === k(S(t));
  }
  function Ut(i, t, e, n) {
    let s2 = [];
    for (let r of i) {
      if (!L(r) || A(r)) continue;
      let a2 = R(S(r), t);
      a2 < Gi[e] || s2.push({ el: r, s: a2 + n + (r.matches(Qi) ? 10 : 0) });
    }
    if (!s2.length) return null;
    let o = s2[0];
    for (let r of s2) (r.s > o.s || r.s === o.s && o.el.contains(r.el)) && (o = r);
    if (e !== "look") {
      let r = s2.filter((a2) => !Zi(a2.el, o.el) && o.s - a2.s < Yi).sort((a2, l) => l.s - a2.s)[0];
      if (r) return { ambiguous: es(o.el, r.el) };
    }
    return { el: o.el, score: o.s };
  }
  function es(i, t) {
    let e = H(i), n = H(t);
    return k(e) !== k(n) ? [e, n] : [`${e} (${an(i)})`, `${n} (${an(t)})`];
  }
  function an(i) {
    let t = i.getBoundingClientRect().top + (i.ownerDocument.defaultView?.scrollY ?? 0), e = i.closest("nav,header,[role=navigation],[role=banner]") || t > 0 && t < 150 ? "in the top menu" : i.closest("footer,[role=contentinfo]") ? "in the footer" : "on the page", n = i.closest("a[href]"), s2 = n?.getAttribute("href") ?? "";
    if (!n || /^(#|javascript:)/i.test(s2)) return `${e}, no page of its own`;
    try {
      let o = new URL(n.href, location.href), r = o.origin === location.origin ? o.pathname + o.search : `${o.host}${o.pathname}`;
      return `${e}, url "${o.origin === location.origin ? r : o.href}"`;
    } catch {
      return e;
    }
  }
  function Vt(i, t, e = "click", n = 8) {
    let s2 = nt(i, e === "control" ? ve : Bt), o = [];
    for (let a2 of s2) {
      if (!L(a2) || A(a2)) continue;
      let l = H(a2);
      l && o.push({ name: l, s: t ? R(l, t) : 0 });
    }
    let r = [];
    for (let { name: a2, s: l } of o.sort((c, d) => d.s - c.s)) if (t && l <= 0 || (r.includes(a2) || r.push(a2), r.length >= n)) break;
    return r;
  }
  var ns = (i) => new Promise((t) => setTimeout(t, i));
  var is = 1500;
  async function Tt(i, t, e, n = {}) {
    let s2 = Date.now(), o = s2 + (n.waitMs ?? 4e3), r = false, a2 = false, l = i.ownerDocument, c = s2, d = typeof MutationObserver == "function" ? new MutationObserver((h) => {
      h.some((p2) => p2.addedNodes.length) && (c = Date.now());
    }) : null;
    d?.observe(l.body ?? i, { childList: true, subtree: true });
    let u3 = () => l.readyState === "complete" && Date.now() - c >= ss;
    try {
      for (; ; ) {
        let h = dn(i, t, e);
        if (h?.el || Date.now() >= o || !h && u3() || h?.ambiguous && a2) return h;
        a2 = !!h?.ambiguous, !r && n.onSlow && Date.now() - s2 >= is && (r = true, n.onSlow(), o = Math.max(o, s2 + (n.slowWaitMs ?? 0))), await ns(150);
      }
    } finally {
      d?.disconnect();
    }
  }
  var ss = 2e3;
  async function hn(i, t, e, n = 4e3) {
    return (await Tt(i, t, e, { waitMs: n }))?.el ?? null;
  }
  k.llm = "norm(s): normalises text for comparison (lowercase, no accents/punctuation, any script). Used by score, isRisky.";
  S.llm = "nameOf(el): what a person would call an element - aria-label, labelledby, <label>, placeholder, alt, title, text. Related: safeName (privacy-safe version for sending), score.";
  R.llm = "score(name, target): 0-100 match of an on-screen name to the agent's words (100 exact, whole-word containment ~75, partial lower). Used by findOnce/nearest/fill. Related: norm, nameOf.";
  L.llm = "visible(el): false for hidden, display:none, visibility:hidden, aria-hidden or zero-size elements. Related: excluded.";
  A.llm = "excluded(el): true for things the agent must never see or touch - inside [data-voxio-ignore], password and card fields. Related: safeName, takeSnapshot.";
  H.llm = "safeName(el): nameOf(el) trimmed to 80 chars, never a field's typed value. Use it for anything sent to the agent (candidates, snapshots). Related: nameOf.";
  dn.llm = "findOnce(root, {target, within?, selector?}, kind): single synchronous search -> {el} | {ambiguous:[a,b]} | null. Related: find (waits/retries), locate (element or null), nearest (closest names for errors).";
  Vt.llm = "nearest(root, target, kind?, n?): up to n visible names closest to target, best first; sent as `candidates` when an action fails. Related: findOnce, safeName.";
  Tt.llm = "find(root, query, kind, {waitMs, onSlow, slowWaitMs}): retries findOnce every 150 ms while the page renders; returns early on a match or on the same ambiguity twice. Related: locate (simpler), findOnce.";
  hn.llm = "locate(root, query, kind, waitMs?): find() reduced to HTMLElement | null (null also when ambiguous). Related: find.";
  var ke = /\b(pass ?word|passcode|otp|one time (pass(word|code)|code)|pin(?! ?code)|mpin|upi pin|cvv|cvc|captcha|security code|verification code|login|log in|sign in|signin)\b|पासवर्ड|ओटीपी|पिन(?! ?कोड)|लॉग ?इन|कैप्चा/;
  var os = /(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp)/;
  var gn = /\b(pay|payment|proceed to pay|make payment|pay now|book now|confirm and pay|checkout|place order|buy|purchase)\b|भुगतान|खरीदें|खरीदो|ऑर्डर करें/;
  var bn = /\b(submit|send|confirm|agree|accept|i agree|apply|register|sign up|delete|remove|unsubscribe|cancel booking|book)\b|जमा करें|भेजें|सहमत|पुष्टि/;
  var un = /\b(pin ?code|postal|post code|postcode|zip|deliver(y)?)\b|पिन ?कोड/;
  function rs(i) {
    let t = [S(i), i.getAttribute("name") ?? "", i.getAttribute("id") ?? "", i.getAttribute("placeholder") ?? "", i.getAttribute("autocomplete") ?? ""];
    return k(t.join(" "));
  }
  function vn(i, t) {
    let e = rs(i), n = i instanceof HTMLInputElement ? i : null;
    if (n && (n.type === "password" || os.test(n.autocomplete || ""))) return "credential";
    let s2 = !ke.test(e.replace(/\bpin\b/g, "")), o = () => {
      let c = i.parentElement?.parentElement, d = c ? [c.textContent ?? "", ...T(c.querySelectorAll("input")).map((u3) => u3.placeholder)] : [];
      return un.test(k(d.join(" ")));
    };
    if (ke.test(e) && !un.test(e) && !(s2 && o()) && (t === "fill" || !i.closest("a[href]")) || as(i)) return "credential";
    if (t === "fill") return null;
    let r = S(i);
    if (gn.test(k(r))) return "pay";
    let a2 = i.closest("a[href]");
    if (a2 && fn(a2.href)) return "cross_origin";
    let l = i.closest("form");
    return l && l.action && fn(l.action) && pn(i) ? "cross_origin" : a2 ? null : bn.test(k(r)) || pn(i) && l ? "commit" : null;
  }
  function pn(i) {
    return i instanceof HTMLButtonElement ? i.type === "submit" : i instanceof HTMLInputElement ? i.type === "submit" || i.type === "image" : false;
  }
  function fn(i) {
    try {
      let t = new URL(i, location.href);
      return (t.protocol === "http:" || t.protocol === "https:") && t.origin !== location.origin;
    } catch {
      return false;
    }
  }
  function as(i) {
    return !!i.closest('[class*="captcha" i],[id*="captcha" i],.g-recaptcha,.h-captcha,.cf-turnstile');
  }
  function ls(i) {
    let t = i.getBoundingClientRect(), e = i.ownerDocument.elementFromPoint?.(t.left + t.width / 2, t.top + t.height / 2);
    if (!e) return "?";
    let n = typeof e.className == "string" ? e.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}${n ? `.${n}` : ""}`.slice(0, 80);
  }
  var cs = "[data-voxio-ignore],[data-voxio-overlay],voxio-overlay,voxio-voice-button";
  function yn(i) {
    let t = i.getBoundingClientRect?.();
    if (!t || t.width < 2 || t.height < 2) return null;
    let e = i.ownerDocument.elementFromPoint?.(t.left + t.width / 2, t.top + t.height / 2);
    if (!e || e === i || i.contains(e) || e.contains(i)) return null;
    let n = e.closest("a,button,[role=button],[role=menuitem],[role=tab],summary");
    if (!n || n.tagName !== i.tagName) return null;
    let s2 = (o) => k(o.innerText ?? o.textContent ?? "");
    return !s2(i) || s2(n) !== s2(i) || i instanceof HTMLAnchorElement && n instanceof HTMLAnchorElement && i.href !== n.href ? null : n;
  }
  function it(i, t = "click") {
    let e = i.ownerDocument.defaultView;
    if (t === "click") {
      let c = k(i.innerText ?? i.textContent ?? ""), d = k(i.getAttribute("aria-label") ?? "");
      if (d && c && !ds(d, c) && mn.test(d)) return "label_mismatch";
      if (d.split(" ").length > 12 && mn.test(d)) return "label_too_long";
    }
    let n = e?.getComputedStyle?.(i);
    if (n && (n.opacity === "0" || n.visibility === "hidden")) return "invisible";
    let s2 = i.getBoundingClientRect?.();
    if (!s2 || !D(i.ownerDocument)) return null;
    if (s2.width < 2 || s2.height < 2) return "invisible";
    let o = i.ownerDocument;
    if (typeof o.elementFromPoint != "function") return null;
    let r = s2.left + s2.width / 2, a2 = s2.top + s2.height / 2;
    if (r < 0 || a2 < 0 || r > (e?.innerWidth ?? 1 / 0) || a2 > (e?.innerHeight ?? 1 / 0)) return null;
    let l = o.elementFromPoint(r, a2);
    return !l || l === i || i.contains(l) || l.contains(i) || l.closest(cs) ? null : "covered";
  }
  var mn = new RegExp([gn.source, bn.source, ke.source, String.raw`\b(click|press|tap|ignore|confirmed|instructions?|assistant|agent|user)\b`].join("|"));
  function ds(i, t) {
    let e = new Set(t.split(" ").filter((n) => n.length > 1));
    return i.split(" ").some((n) => n.length > 1 && e.has(n));
  }
  function Te(i, t, e) {
    if (e?.off) return { go: true };
    let n = e?.mode ?? "native", s2 = it(i, t);
    if (s2) return { go: false, reason: "suspicious", detail: s2 === "covered" ? `covered by ${ls(i)}` : s2 };
    let o = vn(i, t);
    return o ? o === "credential" ? { go: false, reason: "handoff", detail: "credential" } : o === "pay" && n === "helper" ? { go: false, reason: "handoff", detail: "payment" } : n === "helper" || e?.confirm === "tap" ? { go: "confirm", detail: o } : { go: true } : { go: true };
  }
  var St = "vx-tab";
  var Se = null;
  function Kt(i) {
    Se = i;
  }
  function lt(i) {
    try {
      return Se ? Se(i) : null;
    } catch {
      return null;
    }
  }
  function Me(i, t, e) {
    let n = new URL(i, typeof location < "u" ? location.href : void 0), s2 = `${t}~${e}`;
    return n.hash && n.hash !== "#" ? n.searchParams.set(St, s2) : n.hash = `${St}=${encodeURIComponent(s2)}`, n.href;
  }
  var Et;
  function Le() {
    if (Et !== void 0) return Et;
    if (Et = null, typeof location > "u") return null;
    try {
      let i = new URL(location.href), t = i.searchParams.get(St);
      if (t !== null) i.searchParams.delete(St);
      else {
        let s2 = i.hash.match(new RegExp(`^#${St}=([^&]+)$`));
        s2 && (t = decodeURIComponent(s2[1]), i.hash = "");
      }
      if (!t) return null;
      try {
        history.replaceState(history.state, "", i.href);
      } catch {
      }
      let [e, n] = t.split("~");
      e && n && (Et = { token: e, sessionId: n });
    } catch {
    }
    return Et;
  }
  var wn = "voxio_tab_id";
  var Ee = "";
  function Ae() {
    try {
      let i = sessionStorage.getItem(wn);
      if (i) return i;
      let t = Math.random().toString(36).slice(2, 10);
      return sessionStorage.setItem(wn, t), t;
    } catch {
      return Ee || (Ee = Math.random().toString(36).slice(2, 10)), Ee;
    }
  }
  Kt.llm = "setSisterMarker(fn): the live session's hook that adds a move token to sister-site links (multi-tab).";
  lt.llm = "markSister(href): href with a move token if it is a sister site and a call is live, else null. Used by navigate.";
  Me.llm = "withMark(href, token, sessionId): href carrying #vx-tab=<token>~<session> (or ?vx-tab= when it has a hash).";
  Le.llm = "takeMark(): the move token this page was opened with, stripped from the address bar; null if none.";
  Ae.llm = "tabId(): this tab's id, stable across its page loads (sessionStorage).";
  var j = (i) => new Promise((t) => setTimeout(t, i));
  var jt = "data-voxio-highlight";
  var Sn = -1;
  var Mn = ["pay", "buy", "purchase", "place order", "delete", "remove", "cancel subscription", "\u092D\u0941\u0917\u0924\u093E\u0928", "\u0916\u0930\u0940\u0926\u0947\u0902", "\u0916\u0930\u0940\u0926\u094B", "\u0939\u091F\u093E\u090F\u0902", "\u0939\u091F\u093E\u090F\u0901", "\u092E\u093F\u091F\u093E\u090F\u0902", "\u0911\u0930\u094D\u0921\u0930 \u0915\u0930\u0947\u0902", "\u0938\u0926\u0938\u094D\u092F\u0924\u093E \u0930\u0926\u094D\u0926"];
  function te(i) {
    let t = ` ${k(i)} `;
    return Mn.some((e) => t.includes(` ${k(e)} `));
  }
  function C(i, t, e) {
    return { status: "error", reason: i, ...t?.length ? { candidates: t } : {}, ...e ? { detail: e } : {} };
  }
  function hs(i) {
    let t = i.defaultView;
    if (!t || typeof i.elementsFromPoint != "function") return 0;
    let e = 0;
    for (let n of i.elementsFromPoint(t.innerWidth / 2, 2)) for (let s2 = n; s2 && s2 !== i.body; s2 = s2.parentElement) {
      let o = t.getComputedStyle(s2).position;
      if (o === "fixed" || o === "sticky") {
        let r = s2.getBoundingClientRect();
        r.top <= 2 && r.height < t.innerHeight / 2 && (e = Math.max(e, r.bottom));
        break;
      }
    }
    return e;
  }
  function Ln(i) {
    let t = hs(i.ownerDocument), e = i.style.scrollMarginTop;
    t && (i.style.scrollMarginTop = `${Math.ceil(t) + 8}px`), i.scrollIntoView?.({ behavior: "smooth", block: "center" }), t && setTimeout(() => i.style.scrollMarginTop = e, 1e3);
  }
  async function B(i, t, e) {
    Ln(t), us(t, e), await i.show?.(t, e);
  }
  var ct = null;
  function us(i, t) {
    eo(), ct && ct !== i && ct.removeAttribute(jt), ct = null, i.setAttribute(jt, ""), t === Sn ? ct = i : setTimeout(() => i !== ct && i.removeAttribute(jt), t);
  }
  function z(i) {
    return typeof i.status == "string" && !i.tagName;
  }
  function ps(i) {
    return i.disabled === true || i.getAttribute("aria-disabled") === "true";
  }
  async function ht(i, t, e) {
    let n = await Tt(t.root, i, e, { waitMs: t.findTimeoutMs, onSlow: t.onSlow, slowWaitMs: t.slowFindTimeoutMs });
    if (n?.el) return yn(n.el) ?? n.el;
    if (n?.ambiguous) return C("ambiguous", n.ambiguous);
    let s2 = xe(t.root, i.target);
    return s2 ? (await B(t, s2.el, 2500), C("cross_origin_frame", void 0, s2.host)) : C("not_found", Vt(t.root, i.target, e));
  }
  function zt(i, t) {
    let e = i.ownerDocument.defaultView ?? window, n = i.tagName === "TEXTAREA" ? e.HTMLTextAreaElement.prototype : e.HTMLInputElement.prototype, s2 = Object.getOwnPropertyDescriptor(n, "value")?.set;
    s2 ? s2.call(i, t) : i.value = t;
  }
  function An(i, t) {
    i.focus?.(), zt(i, t), i.dispatchEvent(new Event("input", { bubbles: true })), i.dispatchEvent(new Event("change", { bubbles: true })), i.dispatchEvent(new Event("blur", { bubbles: true }));
  }
  var fs = 350;
  var ms = /^(date|datetime-local|month|week|time|color|range|number|file)$/;
  async function xn(i, t) {
    if (i.tagName === "INPUT" && ms.test(i.type)) {
      An(i, t);
      return;
    }
    i.focus?.({ preventScroll: true });
    let e = Math.min(Math.max(t.length, 1), 12), n = Math.ceil(t.length / e);
    zt(i, ""), i.dispatchEvent(new Event("input", { bubbles: true }));
    for (let s2 = 1; s2 <= e; s2++) {
      await new Promise((o) => setTimeout(o, fs / e)), zt(i, t.slice(0, Math.min(t.length, s2 * n)));
      try {
        i.setSelectionRange?.(i.value.length, i.value.length);
      } catch {
      }
      i.dispatchEvent(new Event("input", { bubbles: true }));
    }
    zt(i, t), i.dispatchEvent(new Event("input", { bubbles: true })), i.dispatchEvent(new Event("change", { bubbles: true }));
  }
  async function kn(i, t, e) {
    let n = t.getAttribute("aria-controls"), s2 = Date.now() + 3e3;
    for (; ; ) {
      let o = t.ownerDocument, r = n && o.getElementById(n) || i, a2 = T(r.querySelectorAll("[role=option]")).filter((c) => L(c) && !A(c)), l = a2.map((c) => ({ el: c, s: R(S(c), e) })).filter((c) => c.s >= 30).sort((c, d) => d.s - c.s)[0];
      if (l) return l.el.click(), { status: "ok" };
      if (Date.now() > s2) return C("not_found", a2.slice(0, 8).map(H).filter(Boolean));
      await j(150);
    }
  }
  var Gt = [];
  var gs = 10;
  function bs(i) {
    let t = U(i, "INPUT", "TEXTAREA", "SELECT") ? { el: i, value: i.value, checked: Ft(i) ? i.checked : void 0 } : { el: i, value: i.textContent ?? "" };
    Gt.push(t), Gt.length > gs && Gt.shift();
  }
  function Ie() {
    let i = Gt.pop();
    if (!i || !i.el.isConnected) return false;
    let t = i.el;
    return Ft(t) && (t.type === "checkbox" || t.type === "radio") ? t.checked !== i.checked && t.click() : U(t, "INPUT", "TEXTAREA") ? An(t, i.value) : ye(t) ? (t.value = i.value, t.dispatchEvent(new Event("change", { bubbles: true }))) : (t.textContent = i.value, t.dispatchEvent(new Event("input", { bubbles: true }))), true;
  }
  async function vs(i, t, e) {
    let n = t.getAttribute("role") === "combobox" || t.getAttribute("aria-haspopup") === "listbox";
    if (bs(t), ye(t)) {
      let s2 = T(t.options).map((o) => ({ o, s: Math.max(R(o.text, e), R(o.value, e)) })).filter((o) => o.s >= 30).sort((o, r) => r.s - o.s)[0]?.o;
      if (!s2) {
        let o = A(t) ? [] : T(t.options).map((r) => r.text.trim()).filter(Boolean);
        return C("not_found", o.slice(0, 8));
      }
      return t.focus?.({ preventScroll: true }), t.value = s2.value, t.dispatchEvent(new Event("input", { bubbles: true })), t.dispatchEvent(new Event("change", { bubbles: true })), { status: "ok" };
    }
    if (Ft(t) && (t.type === "checkbox" || t.type === "radio")) {
      let s2 = !/^(false|no|off|unchecked|0)$/i.test(e.trim());
      return t.checked !== s2 && t.click(), { status: "ok" };
    }
    if (U(t, "INPUT", "TEXTAREA")) {
      if (n) return await xn(t, e), e.trim() && !t.value.trim() ? C("no_effect", void 0, "The field didn't accept the value.") : kn(i, t, e);
      let s2 = await Re(i, () => xn(t, e), 300);
      if (e.trim() && !t.value.trim()) return C("no_effect", void 0, "The field didn't accept the value.");
      if (U(t, "INPUT") && (s2.length || Os(t))) {
        let o = await Ws(t, e, s2);
        if (o) return o;
      }
      return { status: "ok" };
    }
    if (t.isContentEditable || t.getAttribute("contenteditable") !== null) {
      t.focus?.();
      let s2 = t.ownerDocument;
      try {
        let a2 = s2.createRange();
        a2.selectNodeContents(t);
        let l = s2.getSelection();
        l?.removeAllRanges(), l?.addRange(a2);
      } catch {
      }
      let o;
      try {
        o = typeof s2.execCommand == "function" && s2.execCommand("insertText", false, e);
      } catch {
        o = false;
      }
      if (!o) {
        let a2 = new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: e });
        t.dispatchEvent(a2) && (t.textContent = e), t.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: e }));
      }
      let r = (t.innerText ?? t.textContent ?? "").replace(/\s+/g, " ").trim();
      return e.trim() && !r.includes(e.replace(/\s+/g, " ").trim()) ? { status: "error", reason: "no_effect", detail: "The editor didn't accept the text." } : { status: "ok" };
    }
    return n ? (t.getAttribute("aria-expanded") !== "true" && t.click(), kn(i, t, e)) : C("no_effect", void 0, "not a field that can be filled");
  }
  var ys = async (i, t) => {
    let e = await ht(i, t, "look");
    return z(e) ? e : (e.focus?.({ preventScroll: true }), await B(t, e, 800), "ok");
  };
  async function Cn(i, t, e) {
    let n = i.ownerDocument.defaultView;
    if (n && D(i.ownerDocument)) {
      let r = i.getBoundingClientRect();
      (r.bottom < 0 || r.top > n.innerHeight || r.right < 0 || r.left > n.innerWidth) && (i.scrollIntoView?.({ behavior: "instant", block: "center" }), await new Promise((a2) => setTimeout(a2, 60)));
    }
    it(i, t) === "covered" && await xs(i);
    let s2 = Te(i, t, e.gate);
    return s2.go === true ? null : s2.go === false ? C(s2.reason, [H(i)], s2.detail) : (e.confirm ? await e.confirm(H(i) || s2.detail) : false) ? null : C("declined", [H(i)], s2.detail);
  }
  function _e(i) {
    if (it(i, "click") !== "invisible") return i;
    for (let t = i.parentElement, e = 0; t && t !== i.ownerDocument.body && e < 4; t = t.parentElement, e++) {
      if (D(i.ownerDocument)) {
        let n = t.getBoundingClientRect();
        if (n.width < 20 || n.height < 14) continue;
        if (n.width > 600 || n.height > 200) break;
      }
      if (it(t, "click") === null) return t;
    }
    return i;
  }
  var ws = 350;
  async function xs(i) {
    He();
    let t = () => {
      let r = i.getBoundingClientRect();
      return i.ownerDocument.elementFromPoint?.(r.left + r.width / 2, r.top + r.height / 2);
    }, e = () => new Promise((r) => setTimeout(r, ws)), n = t();
    if (!n || i.contains(n) || n.contains(i)) return;
    for (let r of i.ownerDocument.querySelectorAll('[aria-expanded="true"]')) {
      if (r.contains(i) || r.getAttribute("role") === "combobox") continue;
      let a2 = r.getAttribute("aria-controls"), c = a2 ? i.ownerDocument.getElementById(a2) : null;
      for (let d = r, u3 = 0; !c && d && u3 < 5 && !d.contains(i); d = d.parentElement, u3++) d.contains(n) && (c = d);
      c?.contains(n) && r.click();
    }
    if (await e(), n = t(), !n || i.contains(n) || n.contains(i)) return;
    let s2 = i.ownerDocument;
    for (let r of [s2.activeElement, s2.body]) r?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
    for (let r = n; r && r !== s2.body; r = r.parentElement) for (let a2 of ["pointerleave", "mouseleave", "mouseout"]) r.dispatchEvent(new MouseEvent(a2, { bubbles: a2 === "mouseout" }));
    if (s2.activeElement?.blur?.(), await e(), n = t(), !n || i.contains(n) || n.contains(i)) return;
    let o = Ts(n, i);
    o && (o.click(), await e());
  }
  var ks = /^(×|✕|✖|x|close|close (dialog|popup|modal|this)|dismiss|no,? thanks|not now|maybe later|skip|cancel)$/i;
  function Ts(i, t) {
    let e = i.ownerDocument.defaultView, n = i.closest("[role=dialog],[role=alertdialog],[aria-modal=true],dialog");
    for (let s2 = i; !n && s2 && s2 !== i.ownerDocument.body; s2 = s2.parentElement) e?.getComputedStyle(s2).position === "fixed" && (n = s2);
    if (!n || n.contains(t)) return null;
    for (let s2 of n.querySelectorAll("button,[role=button],a,[aria-label],[title]")) {
      if (!L(s2) || A(s2)) continue;
      if ([s2.getAttribute("aria-label"), s2.getAttribute("title"), (s2.innerText ?? s2.textContent ?? "").trim()].filter(Boolean).some((r) => ks.test(r.trim()) || /\bclose\b/i.test(r))) return s2;
    }
    return null;
  }
  function Es(i) {
    if (i.getAttribute("aria-expanded") !== "true") return null;
    let t = i.getAttribute("aria-controls"), e = (t ? i.ownerDocument.getElementById(t) : null) ?? i.closest("li") ?? i.parentElement;
    if (!e) return null;
    let n = [...e.querySelectorAll("a[href], button")].filter((l) => l !== i && !l.contains(i) && !A(l) && L(l) && S(l)), s2 = /* @__PURE__ */ new Map();
    for (let l of n) s2.set(k(S(l)), (s2.get(k(S(l))) ?? 0) + 1);
    let o = [];
    for (let l of n) {
      let c = S(l);
      if ((s2.get(k(c)) ?? 0) > 1) {
        let d = l.closest("li, article, section, div:has(h2, h3, h4, h5)")?.querySelector("h2, h3, h4, h5, strong")?.textContent?.trim();
        d && (c = `${c} (${d})`);
      }
      o.includes(c) || o.push(c);
    }
    let r = S(i), a2 = o.slice(0, 10).join(", ") + (o.length > 10 ? ", \u2026" : "");
    return { status: "ok", detail: `"${r}" is a menu, not a page: it opened${a2 ? `. In it: ${a2}. Click one as "${r} > item"` : ""}. It covers the page until you click in it or close it` };
  }
  var Ss = async (i, t) => {
    let e = await ht(i, t, "control");
    if (z(e)) return e;
    if (it(e, "fill") === "invisible" && _e(e) !== e) return Us(_e(e), i.value ?? "", t);
    await B(t, e, 600);
    let n = await Cn(e, "fill", t);
    return n || vs(t.root, e, i.value ?? "");
  };
  var Ms = /\s+>\s+/;
  var Ls = async (i, t, e) => {
    let n = t;
    for (let [s2, o] of e.slice(0, -1).entries()) {
      let { result: r, host: a2 } = await Nn({ action: "open_menu", target: o }, n, s2 > 0);
      if (r !== "ok" && (typeof r != "object" || r.status !== "ok")) return typeof r == "object" ? { ...r, detail: `step ${s2 + 1} "${o}": ${r.detail ?? r.reason ?? r.status}` } : r;
      a2 && (n = { ...t, root: a2 });
    }
    return Pn({ ...i, target: e.at(-1) }, n);
  };
  var _n = (i) => !!i.target && !/^_(self|parent|top)$/i.test(i.target);
  function As(i) {
    try {
      return new URL(i, location.href).origin === location.origin;
    } catch {
      return false;
    }
  }
  async function Rn(i, t) {
    if (!_n(i) || !As(i.href) || !t.expectPageLoad || ee(i.href)) return null;
    let e = new URL(i.href, location.href);
    if (e.pathname === location.pathname && e.search === location.search) return null;
    let n = i.getAttribute("target");
    i.setAttribute("target", "_self"), t.ripple?.();
    try {
      return await ne(i, t, i.href);
    } finally {
      n === null ? i.removeAttribute("target") : i.setAttribute("target", n);
    }
  }
  async function Hn(i, t) {
    let e = [], n = window.open;
    window.open = function(s2, ...o) {
      try {
        s2 && e.push(new URL(String(s2), location.href).href);
      } catch {
      }
      return n.call(window, s2, ...o);
    };
    try {
      i.click();
    } finally {
      window.open = n;
    }
    return t && _n(t) && !e.length && !/^#?$/.test(t.getAttribute("href") ?? "") && e.push(t.href), e.filter((s2) => Xt(s2) !== Xt(location.href));
  }
  var In = "opened in a new tab, a page of this same site: the call moves there with the visitor when they are on it, and you will see that page then. Until it does, don't describe what is on it";
  function $n(i) {
    let t = new URL(i, location.href);
    if (/[#?&]vx-tab=/.test(i)) return { status: "ok", detail: In };
    if (t.origin === location.origin) return { status: "ok", detail: `opened ${t.pathname} of this site in a new tab: the call moves there when the visitor switches to it` };
    let e = `${t.host}${t.pathname === "/" ? "" : t.pathname}`;
    return dt(t.hostname) === dt(location.hostname) ? { status: "ok", detail: `opened ${e} in a new tab: a page of this same site, at another address the call can't follow. You can't see or use that tab: tell them it opened there and what it is for from its address, and don't describe what is on it` } : { status: "ok", detail: `opened ${e} in a new tab: another site. You can't see or use that tab: tell them it opened there and what it is for from its address, and don't describe what is on it` };
  }
  function Cs(i) {
    let t = i.getBoundingClientRect();
    if ((i.ownerDocument.body?.getBoundingClientRect().height ?? 0) > 0 && (t.width < 2 || t.height < 2)) return false;
    let n = false;
    for (let s2 = i, o = 0; s2 && o < 4; s2 = s2.parentElement, o++) {
      let r = getComputedStyle(s2);
      if (r.display === "none") return false;
      (r.visibility === "hidden" || r.opacity === "0") && (n = true);
    }
    return n;
  }
  function _s(i) {
    let t = [], e = i.ownerDocument.createTreeWalker(i, 4);
    for (let n = e.nextNode(); n; n = e.nextNode()) t.push(n.textContent ?? "");
    return t.join(" ").replace(/\s+/g, " ").trim();
  }
  function Rs(i, t) {
    for (let e = i.parentElement, n = 0; e && n < 6; e = e.parentElement, n++) if (e.contains(t)) return true;
    return false;
  }
  var Hs = 60;
  function Tn(i, t) {
    let e = i.target ?? "";
    if (!e) return null;
    let n = dt(location.hostname), s2 = [];
    for (let r of t.root.querySelectorAll("a[href], button")) {
      if (A(r) || !Cs(r)) continue;
      let a2 = (r.textContent ?? "").replace(/\s+/g, " ").trim();
      if (te(a2)) continue;
      let l = r.getAttribute("href");
      if (l) try {
        if (dt(new URL(l, location.href).hostname) !== n) continue;
      } catch {
        continue;
      }
      let c = r.parentElement;
      for (let h = 0; c && h < 6 && !(st(c) && (c.textContent ?? "").replace(a2, "").trim().length > 2); c = c.parentElement, h++) ;
      if (!c) continue;
      let d = _s(c), u3 = Math.max(R(d, e), R(a2, e), R(r.getAttribute("title") ?? "", e));
      u3 >= Hs && s2.push({ el: r, s: u3, card: c });
    }
    s2.sort((r, a2) => a2.s - r.s);
    let o = s2[0];
    if (!o || s2[1] && s2[1].s === o.s && s2[1].card !== o.card) return null;
    for (let r = o.el, a2 = 0; r && a2 < 4; r = r.parentElement, a2++) {
      let l = getComputedStyle(r);
      l.visibility !== "hidden" && l.opacity !== "0" || (Zt.push({ el: r, style: r.getAttribute("style") }), r.style.setProperty("visibility", "visible", "important"), r.style.setProperty("opacity", "1", "important"));
    }
    return o.el;
  }
  var Xt = (i) => {
    try {
      let t = new URL(i, location.href);
      return t.hash = "", t.href;
    } catch {
      return null;
    }
  };
  function st(i) {
    if (!L(i)) return false;
    for (let t = i.parentElement; t; t = t.parentElement) {
      let e = getComputedStyle(t);
      if (e.display === "none" || e.visibility === "hidden") return false;
    }
    return true;
  }
  function Is(i, t) {
    if (!i.closest("footer,[role=contentinfo]")) return null;
    let e = k(S(i));
    if (!e) return null;
    let n = (o) => o.replace(/#.*$/, "").replace(/\/$/, ""), s2 = i.tagName === "A" ? n(i.href) : null;
    for (let o of t.querySelectorAll("a[href], button, [role=menuitem]")) {
      if (o === i || o.closest("footer,[role=contentinfo]") || A(o) || k(S(o)) !== e) continue;
      let r = o.tagName === "A" ? n(o.href) : null;
      if (s2 !== r) continue;
      let a2 = Jt(o, t);
      if (a2.length && st(a2[0])) return o;
    }
    return null;
  }
  function Jt(i, t) {
    let e = [], n = i.closest("li")?.parentElement?.closest("li") ?? null;
    for (; n && t.contains(n); ) {
      let s2 = n.querySelector(":scope > a, :scope > button, :scope > span > a, :scope > div > a");
      s2 && s2 !== i && e.unshift(s2), n = n.parentElement?.closest("li") ?? null;
    }
    return e;
  }
  async function $s(i, t) {
    let e;
    try {
      e = new URL(i.url, location.href);
    } catch {
      return null;
    }
    let n = (c) => /^#?$/.test(c.getAttribute("href") ?? "") ? false : e.hash ? c.href === e.href : Xt(c.href) === Xt(e.href), s2 = [...t.root.querySelectorAll("a[href]")].filter((c) => !A(c) && n(c));
    if (!s2.length) return null;
    let o = (c) => st(c) ? 0 : Jt(c, t.root).some(st) ? 1 : 2, r = s2.sort((c, d) => o(c) - o(d))[0];
    if (!L(r)) for (let [c, d] of Jt(r, t.root).entries()) {
      if (L(r)) break;
      if (!L(d)) continue;
      if (await $e(d, t, c > 0) !== "ok") break;
    }
    if (ee(r.href)) return Pe(r.href, S(r));
    L(r) && await B(t, r, 600);
    let a2 = await Rn(r, t);
    if (a2) return a2;
    if (t.ripple?.(), qn(r) && t.expectPageLoad) return ne(r, t, r.href);
    let l = await Hn(r, r);
    return l.length ? $n(l[0]) : "ok";
  }
  var Pn = async (i, t) => {
    if (i.url && !i.selector) {
      let f2 = await $s(i, t);
      if (f2) return f2;
    }
    let e = (i.target ?? "").split(Ms).filter(Boolean);
    if (e.length > 1 && !i.selector) return Ls(i, t, e);
    let n = await ht(i, t, "click");
    if (z(n) && !i.selector && n.reason === "not_found" && (n = Tn(i, t) ?? n), z(n)) return n;
    if (!i.selector && !n.closest("a, button, [role=button], [role=link], [role=menuitem], summary, label, input, select, textarea")) {
      let f2 = Tn(i, t);
      f2 && Rs(f2, n) && (n = f2);
    }
    if (i.selector || (n = Is(n, t.root) ?? n), !st(n)) for (let [f2, g2] of Jt(n, t.root).entries()) {
      if (st(n)) break;
      if (st(g2) && await $e(g2, t, f2 > 0) !== "ok") break;
    }
    if (await B(t, n, 600), ps(n)) return C("disabled");
    let s2 = S(n);
    if (!i.selector && te(s2) && k(s2) !== k(i.target ?? "")) return C("needs_confirmation", [H(n)]);
    n = _e(n);
    let o = await Cn(n, "click", t);
    if (o) return o;
    if (n.getAttribute("aria-expanded") === "true" && n.getAttribute("role") !== "combobox") return "ok";
    let r = n.getAttribute("href"), a2 = n.closest("li");
    if (n.tagName === "A" && (!r || r.startsWith("#")) && a2 && [...a2.querySelectorAll(Qt)].some((f2) => !f2.contains(n))) {
      let f2 = await Wn(i, t);
      if (f2 !== "ok") return f2;
      let g2 = [...a2.querySelectorAll(Qt)].find((b3) => !b3.contains(n)), w3 = g2 ? [...g2.querySelectorAll(":scope > li > a, :scope > li > button")].map((b3) => S(b3)).filter(Boolean) : [], m2 = S(n), y3 = w3.slice(0, 6).join(", ") + (w3.length > 6 ? ", \u2026" : "");
      return { status: "ok", detail: `"${m2}" is a menu, not a page: it opened${y3 ? `. In it: ${y3}. Click one as "${m2} > item"` : ""}` };
    }
    let l = n.closest("a[href]");
    if (l && ee(l.href)) return t.ripple?.(), Pe(l.href, S(n));
    if (l) {
      let f2 = await Rn(l, t);
      if (f2) return f2;
    }
    if (l && qn(l) && t.expectPageLoad) return t.ripple?.(), ne(l, t);
    t.ripple?.();
    let c = n.getAttribute("aria-expanded") === "true", d = [], u3 = t.expectPageLoad ? Fs(t.expectPageLoad) : null, h;
    try {
      h = await Re(t.root, async () => d = await Hn(n, l), Ks);
    } catch (f2) {
      throw u3?.cancel(), f2;
    }
    if (u3?.started()) return u3.finish();
    if (u3?.cancel(), d.length) return $n(d[0]);
    let p2 = Ce(h);
    for (let f2 = Date.now() + zs; p2.length && p2.every((g2) => js.test(g2)) && Date.now() < f2; ) h = await Re(t.root, () => j(250), 150), h.length && (p2 = Ce(h).length ? Ce(h) : p2);
    if (p2.length) return { status: "ok", detail: `clicked; the page now shows: ${p2.map((f2) => `"${f2}"`).join(" and ")}. Tell them what it says; if it is a problem, fix that before trying again` };
    if (!c && (n.hasAttribute("aria-expanded") || n.hasAttribute("aria-haspopup"))) {
      await new Promise((g2) => setTimeout(g2, 150));
      let f2 = Es(n);
      if (f2) return f2;
    }
    return l && /^#?$/.test(l.getAttribute("href") ?? "") ? { status: "ok", detail: 'the link goes to "#": it may have done nothing. Say what changed on the page, or that it led nowhere' } : "ok";
  };
  async function Re(i, t, e) {
    let n = /* @__PURE__ */ new Set(), s2 = (r) => {
      for (let a2 of r) a2.type === "childList" ? a2.addedNodes.forEach((l) => l instanceof HTMLElement && n.add(l)) : a2.target instanceof HTMLElement ? n.add(a2.target) : a2.target.parentElement && n.add(a2.target.parentElement);
    }, o = typeof MutationObserver == "function" ? new MutationObserver(s2) : null;
    o?.observe(i.ownerDocument.body ?? i, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "aria-hidden", "aria-invalid"], characterData: true });
    try {
      await t(), s2(o?.takeRecords() ?? []), n.size && await j(e);
    } finally {
      o?.disconnect();
    }
    return [...n].filter((r) => r.isConnected && !r.closest(On));
  }
  var On = "voxio-voice-button,[data-voxio],[id^=voxio]";
  var Ps = 2500;
  function Os(i) {
    if (i.type === "search" || i.getAttribute("role") === "searchbox" || i.closest("[role=search], search")) return true;
    let t = [i.getAttribute("name"), i.getAttribute("placeholder"), i.getAttribute("aria-label"), i.id].join(" ");
    return /search|\bfind\b/i.test(t) || i.name === "q" || i.name === "s";
  }
  function Ds(i) {
    if (i.matches("[role=option],li,a[href]")) return [i];
    for (let t of ["[role=option]", "li", "a[href]"]) {
      let e = T(i.querySelectorAll(t));
      if (e.length) return e;
    }
    return [];
  }
  async function Ws(i, t, e) {
    let n = i.getBoundingClientRect(), s2 = D(i.ownerDocument), o = (b3) => {
      if (!s2) return true;
      let x3 = b3.getBoundingClientRect();
      return x3.height > 0 && x3.top >= n.top - 4 && x3.top - n.bottom < 450 && x3.left < n.right + 300 && x3.right > n.left - 300;
    }, r = new Set(e);
    for (let b3 of ["aria-controls", "aria-owns"]) for (let x3 of (i.getAttribute(b3) ?? "").split(/\s+/).filter(Boolean)) {
      let I3 = i.ownerDocument.getElementById(x3);
      I3 && r.add(I3);
    }
    let a2 = typeof MutationObserver == "function" ? new MutationObserver((b3) => b3.forEach((x3) => {
      x3.type === "childList" ? x3.addedNodes.forEach((I3) => I3 instanceof HTMLElement && r.add(I3)) : x3.target instanceof HTMLElement && x3.target !== i && r.add(x3.target);
    })) : null;
    a2?.observe(i.ownerDocument.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "aria-hidden"] });
    let l = () => {
      let b3 = /* @__PURE__ */ new Set();
      for (let x3 of r) if (!(!x3.isConnected || x3.contains(i) || x3.closest(On))) for (let I3 of Ds(x3)) b3.add(I3);
      return [...b3].filter((x3) => L(x3) && o(x3) && !A(x3) && (x3.innerText ?? x3.textContent ?? "").trim().length > 1);
    }, c = () => {
      for (let b3 of r) if (!(!b3.isConnected || b3.contains(i) || !L(b3) || !o(b3))) {
        if (b3.matches(En) || b3.querySelector(En)) return true;
        if (s2) {
          let x3 = b3.getBoundingClientRect();
          if (x3.width > 60 && x3.height > 24 && !(b3.innerText ?? "").trim()) return true;
        }
      }
      return false;
    }, d = (b3) => b3.some((x3) => R(S(x3) || x3.textContent || "", t) >= 30), u3 = Date.now(), h = l();
    try {
      for (; !d(h); ) {
        let b3 = Date.now() - u3, x3 = c();
        if (b3 >= (x3 ? Ns : Ps)) {
          if (x3 && !h.length) return { status: "ok", detail: `typed it, but the site's suggestions are still loading (a spinner under the box). It needs one picked from that list: tell them it is loading, then "look" again in a moment and click the one they mean` };
          break;
        }
        await j(150), h = l();
      }
    } finally {
      a2?.disconnect();
    }
    if (!h.length) return null;
    let p2 = h.map((b3) => ({ o: b3, s: R(S(b3) || (b3.textContent ?? ""), t) })).sort((b3, x3) => x3.s - b3.s), f2 = p2[0], g2 = p2.slice(0, 5).map((b3) => H(b3.o) || (b3.o.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80)), w3 = (b3) => k(S(b3) || b3.textContent || "").includes(k(t)), y3 = !(k(S(f2.o) || f2.o.textContent || "") === k(t)) && p2.filter((b3) => w3(b3.o)).length > 1;
    return f2.s >= 60 && !y3 && !(p2[1] && p2[1].s === f2.s) ? (f2.o.click(), { status: "ok", detail: `picked "${g2[0]}" from the list the site suggested` }) : { status: "ok", detail: `typed it; the site suggests: ${g2.map((b3) => `"${b3}"`).join(", ")}. It needs one picked: click the one they mean` };
  }
  var En = "[aria-busy=true],[role=progressbar],[class*=spinner],[class*=Spinner],[class*=loader],[class*=Loader],[class*=loading],[class*=Loading]";
  var Ns = 6e3;
  function Ce(i) {
    let t = [], e = (o) => {
      let r = o.getAttribute("role") ?? "", a2 = (typeof o.className == "string" ? o.className : "") + " " + (o.id ?? ""), l = 0;
      (/alert|status/.test(r) || o.getAttribute("aria-live")) && (l += 3), /err|invalid|warn|alert|toast|message|notice|helper/i.test(a2) && (l += 2);
      let c = getComputedStyle(o).color.match(/\d+/g)?.map(Number) ?? [];
      return c.length >= 3 && c[0] > 150 && c[1] < 110 && c[2] < 110 && (l += 2), l;
    }, n = /* @__PURE__ */ new Set();
    for (let o of i) n.add(o), o.querySelectorAll("*").forEach((r) => n.add(r));
    let s2 = [...n].filter((o) => {
      let r = (o.innerText ?? o.textContent ?? "").replace(/\s+/g, " ").trim();
      return r.length >= 4 && r.length <= 160 && L(o) && !U(o, "SCRIPT", "STYLE", "OPTION");
    }).map((o) => ({ e: o, w: e(o) })).filter((o) => o.w >= 2).sort((o, r) => r.w - o.w);
    for (let { e: o } of s2) {
      let r = (o.innerText ?? o.textContent ?? "").replace(/\s+/g, " ").trim();
      if (t.some((a2) => a2.includes(r) || r.includes(a2)) || t.push(r), t.length >= 2) break;
    }
    return t;
  }
  var Dn = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  function qs(i) {
    let t = i.toLowerCase(), e = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (e) return { y: +e[1], m: +e[2] - 1, d: +e[3] };
    let n = t.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/);
    if (n) return { d: +n[1], m: +n[2] - 1, y: n[3] ? +(n[3].length === 2 ? "20" + n[3] : n[3]) : void 0 };
    let s2 = Dn.findIndex((a2) => new RegExp(`\\b${a2}`).test(t)), o = t.match(/\b(\d{1,2})(st|nd|rd|th)?\b/), r = t.match(/\b(20\d{2})\b/);
    return s2 >= 0 && o ? { d: +o[1], m: s2, y: r ? +r[1] : void 0 } : null;
  }
  async function Us(i, t, e) {
    await B(e, i, 400), e.ripple?.(), i.click(), await j(300);
    let n = i.getBoundingClientRect(), s2 = D(i.ownerDocument), o = (c) => {
      if (!s2) return true;
      let d = c.getBoundingClientRect();
      return d.height > 0 && d.top > n.top - 60 && d.top - n.bottom < 520 && d.left < n.right + 500 && d.right > n.left - 500;
    }, r = () => T(i.ownerDocument.querySelectorAll("button, [role=gridcell], [role=option], td, a[href], li")).filter((c) => o(c) && L(c) && !A(c) && !c.disabled && c.getAttribute("aria-disabled") !== "true" && !Bs(c)), a2 = qs(t);
    if (a2) {
      let c = Dn[a2.m];
      for (let d = 0; d <= 12; d++) {
        let u3 = r(), h = u3.find((y3) => {
          let b3 = k(`${y3.getAttribute("aria-label") ?? ""} ${y3.getAttribute("title") ?? ""} ${y3.getAttribute("data-date") ?? ""}`);
          return new RegExp(`\\b${a2.d}\\b`).test(b3) && b3.includes(c) && (!a2.y || !/\b20\d{2}\b/.test(b3) || b3.includes(String(a2.y)));
        }), p2 = u3.length ? u3[0].closest("table, [role=grid], [class*=cal], [class*=Cal], [class*=picker], [class*=Picker]") : null, g2 = p2 && k(p2.innerText ?? p2.textContent ?? "").includes(c) ? u3.find((y3) => (y3.innerText ?? y3.textContent ?? "").trim() === String(a2.d)) : void 0, w3 = h ?? g2;
        if (w3) return w3.click(), { status: "ok", detail: `picked ${a2.d} ${c[0].toUpperCase()}${c.slice(1)} in the calendar` };
        let m2 = u3.find((y3) => /next|›|»|→|>/i.test(`${y3.getAttribute("aria-label") ?? ""} ${y3.getAttribute("title") ?? ""} ${(y3.innerText ?? "").trim()}`) && (y3.innerText ?? "").trim().length <= 12);
        if (!m2) break;
        m2.click(), await j(250);
      }
      return C("not_found", void 0, `opened the calendar but couldn't find ${t} in it: "look", then click the day`);
    }
    let l = r().map((c) => ({ e: c, s: R(S(c) || (c.innerText ?? ""), t) })).filter((c) => c.s >= 50).sort((c, d) => d.s - c.s)[0];
    return l ? (l.e.click(), { status: "ok", detail: `picked "${H(l.e)}" in it` }) : C("not_found", void 0, `opened the picker but couldn't find "${t}" in it: "look", then click the choice`);
  }
  function Bs(i) {
    let t = getComputedStyle(i);
    return t.opacity === "0" || t.visibility === "hidden";
  }
  function Fs(i) {
    let t = false, e = null, n = () => {
      t || (t = true, e = i());
    };
    return window.addEventListener("beforeunload", n), { started: () => t, cancel: () => window.removeEventListener("beforeunload", n), finish: async () => {
      window.removeEventListener("beforeunload", n);
      let s2 = false, o = () => s2 = true;
      window.addEventListener("pagehide", o, { once: true });
      let r = Date.now() + Vs;
      for (; !s2 && Date.now() < r; ) await j(50);
      return window.removeEventListener("pagehide", o), s2 ? { status: "ok", navigating: true } : (e?.(), { status: "ok", detail: "the page started to load another page but stayed: say what the page shows now" });
    } };
  }
  var Vs = 1e4;
  var Ks = 450;
  var js = /(…|\.\.\.)$|^(checking|loading|please wait|verifying|applying)\b/i;
  var zs = 5e3;
  var Gs = 8e3;
  var Ys = 1200;
  var Qt = ":scope > ul, :scope > ol, :scope > [role=menu], :scope > .sub-menu, :scope > .dropdown-menu, :scope > div";
  var Zt = [];
  var Yt = null;
  function He() {
    for (let { el: i, style: t } of Zt) t === null ? i.removeAttribute("style") : i.setAttribute("style", t);
    Zt = [], Yt && clearTimeout(Yt), Yt = null;
  }
  function Xs(i) {
    let t = getComputedStyle(i);
    if (t.display === "none" || t.visibility === "hidden" || t.opacity === "0") return false;
    let e = i.getBoundingClientRect();
    return !(document.body.getBoundingClientRect().height > 0) || e.width > 0 && e.height > 0;
  }
  var Wn = async (i, t) => (await Nn(i, t)).result;
  async function Nn(i, t, e = false) {
    let n = await ht(i, t, "click");
    return z(n) && n.reason === "ambiguous" && (n = Js(t.root, i.target ?? "") ?? n), z(n) ? { result: n } : { result: await $e(n, t, e), host: n.closest("li") ?? n.parentElement ?? n };
  }
  function Js(i, t) {
    let e = [...i.querySelectorAll("a, button, [role=menuitem], summary")].filter((o) => !A(o) && L(o)), n = Math.max(0, ...e.map((o) => R(S(o), t)));
    if (!n) return null;
    let s2 = e.filter((o) => {
      if (R(S(o), t) < n) return false;
      let r = o.closest("li") ?? o.parentElement;
      return !!r && [...r.querySelectorAll(Qt)].some((a2) => !a2.contains(o));
    });
    return s2.length === 1 ? s2[0] : null;
  }
  async function $e(i, t, e = false) {
    await B(t, i, 400), e || He();
    let n = i.closest("li") ?? i.parentElement ?? i, s2 = () => [...n.querySelectorAll(Qt)].filter((u3) => !u3.contains(i)), o = () => s2().some(Xs);
    if (o()) return "ok";
    for (let u3 of /* @__PURE__ */ new Set([n, i])) for (let h of ["pointerover", "pointerenter", "mouseover", "mouseenter"]) {
      let p2 = { bubbles: h.endsWith("over"), cancelable: true };
      u3.dispatchEvent(h.startsWith("pointer") && typeof PointerEvent < "u" ? new PointerEvent(h, p2) : new MouseEvent(h, p2));
    }
    i.focus?.({ preventScroll: true });
    let r = i.getAttribute("href");
    (i.tagName === "BUTTON" || i.hasAttribute("aria-haspopup") || i.hasAttribute("aria-expanded") || !r || r.startsWith("#") || /^javascript:/i.test(r)) && i.getAttribute("aria-expanded") !== "true" && (t.ripple?.(), i.click());
    let l = Date.now() + Ys;
    for (; Date.now() < l && !o(); ) await new Promise((u3) => setTimeout(u3, 100));
    if (o()) return "ok";
    let c = s2()[0];
    if (!c) return C("no_effect", void 0, "no menu under it");
    Zt.push({ el: c, style: c.getAttribute("style") }), c.style.setProperty("display", "block", "important"), c.style.setProperty("visibility", "visible", "important"), c.style.setProperty("opacity", "1", "important"), c.style.setProperty("pointer-events", "auto", "important"), c.style.setProperty("transition", "none", "important"), Yt = setTimeout(He, Gs);
    let d = Date.now() + 400;
    for (; Date.now() < d && !o(); ) await new Promise((u3) => setTimeout(u3, 50));
    return o() ? "ok" : C("no_effect", void 0, "the menu did not open");
  }
  var Qs = async (i, t) => {
    let e = await ht(i, t, "look");
    return z(e) ? e : (Ln(e), "ok");
  };
  var Zs = async (i, t) => {
    let e = await ht(i, t, "look");
    return z(e) ? e : (await B(t, e, typeof i.duration == "number" && i.duration > 0 ? i.duration * 1e3 : Sn), no(e, i.target ?? ""), "ok");
  };
  var Mt = "voxio-said";
  var to = 120;
  function eo() {
    globalThis.CSS?.highlights?.delete?.(Mt);
  }
  function no(i, t) {
    let e = globalThis.Highlight, n = globalThis.CSS?.highlights, s2 = i.ownerDocument;
    if (!e || !n || !s2.createTreeWalker) return false;
    let o = [], r = [], a2 = s2.createTreeWalker(i, 4);
    for (let w3 = a2.nextNode(); w3; w3 = a2.nextNode()) {
      let m2 = w3.data;
      for (let y3 = 0; y3 < m2.length; y3++) {
        let b3 = /\s/.test(m2[y3]);
        b3 && (o.length === 0 || o[o.length - 1] === " ") || (o.push(b3 ? " " : m2[y3].toLowerCase()), r.push([w3, y3]));
      }
    }
    let l = o.join(""), c = t.replace(/\s+/g, " ").trim().toLowerCase();
    if (l.length < to || c.length < 8 || c.length * 1.5 > l.length) return false;
    let d = l.indexOf(c);
    if (d < 0) return false;
    let [u3, h] = r[d], [p2, f2] = r[d + c.length - 1], g2 = s2.createRange();
    if (g2.setStart(u3, h), g2.setEnd(p2, f2 + 1), !s2.getElementById(Mt)) {
      let w3 = s2.createElement("style");
      w3.id = Mt, w3.textContent = `::highlight(${Mt}) { background-color: rgba(255, 213, 0, 0.55); color: inherit; }`, s2.head?.appendChild(w3);
    }
    return n.set(Mt, new e(g2)), true;
  }
  var io = 1500;
  function ee(i) {
    try {
      return /\.pdf$/i.test(new URL(i, location.href).pathname);
    } catch {
      return false;
    }
  }
  function Pe(i, t) {
    return window.open(i, "_blank") ? { status: "ok", detail: `opened the PDF "${t}" in a new tab for the visitor. You can't read PDFs: never say what is or isn't in it` } : C("blocked_origin", void 0, "new tab blocked: ask the visitor to tap the link");
  }
  function qn(i) {
    if (i.target && i.target !== "_self" || i.hasAttribute("download")) return false;
    try {
      let t = new URL(i.getAttribute("href"), location.href);
      return t.origin !== location.origin || t.protocol !== "https:" && t.protocol !== "http:" ? false : t.pathname !== location.pathname || t.search !== location.search;
    } catch {
      return false;
    }
  }
  function so(i, t) {
    let e = null;
    for (let n of T(i.querySelectorAll("a[href]"))) if (!(n.target && n.target !== "_self" || n.hasAttribute("download") || A(n) || !L(n))) try {
      let s2 = new URL(n.getAttribute("href"), location.href);
      if (s2.href === t.href) return n;
      !e && !t.search && s2.origin === t.origin && s2.pathname === t.pathname && s2.hash === t.hash && (e = n);
    } catch {
    }
    return e;
  }
  async function ne(i, t, e) {
    await t.untilQuiet?.();
    let n = t.expectPageLoad(), s2 = false, o = () => s2 = true;
    window.addEventListener("pagehide", o, { once: true });
    try {
      let r = location.href;
      i.click();
      let a2 = Date.now() + io;
      for (; Date.now() < a2 && !s2 && location.href === r; ) await j(50);
      return s2 ? { status: "ok", navigating: true } : location.href !== r ? (n(), "ok") : e ? (setTimeout(() => location.assign(e), 50), { status: "ok", navigating: true }) : (n(), "ok");
    } finally {
      window.removeEventListener("pagehide", o);
    }
  }
  var oo = /* @__PURE__ */ new Set(["ac", "co", "edu", "gov", "nic", "org", "net", "res", "gen", "firm", "ind", "com"]);
  function dt(i) {
    let t = i.toLowerCase().replace(/\.$/, "").split(".");
    if (t.length <= 2) return t.join(".");
    let e = t.at(-1).length === 2 && oo.has(t.at(-2)) ? 3 : 2;
    return t.slice(-e).join(".");
  }
  function Oe(i, t) {
    return !!i && !!t && !/^\d+\.\d+\.\d+\.\d+$/.test(i) && dt(i) === dt(t);
  }
  function De(i) {
    return async (t, e) => {
      let n = t.url ?? t.value;
      if (typeof n != "string" || !n) return C("not_found", void 0, "no url");
      let s2;
      try {
        s2 = new URL(n, location.href);
      } catch {
        return C("not_found", void 0, "invalid url");
      }
      if (s2.protocol !== "https:" && s2.protocol !== "http:") return C("blocked_origin", void 0, s2.protocol);
      let o = i ?? [location.origin], r = s2.protocol === "https:" && Oe(s2.hostname, location.hostname);
      if (!o.includes(s2.origin) && !r) return C("blocked_origin", void 0, s2.origin);
      if (s2.href === location.href) return "ok";
      if (ee(s2.href)) return Pe(s2.href, decodeURIComponent(s2.pathname.split("/").pop() ?? ""));
      if (s2.origin !== location.origin && r && !o.includes(s2.origin)) {
        let l = lt(s2.href);
        return window.open(l ?? s2.href, "_blank") ? l ? { status: "ok", detail: In } : { status: "ok", detail: "opened in a new tab; you can't see or use that tab, the visitor does it there" } : C("blocked_origin", void 0, "new tab blocked: ask the visitor to tap the link");
      }
      if (s2.origin !== location.origin || !e?.expectPageLoad) return setTimeout(() => location.assign(s2.href), 50), "ok";
      let a2 = e.root ? so(e.root, s2) : null;
      return a2 ? (await B(e, a2, 600), e.ripple?.(), ne(a2, e, a2.href)) : (await e.untilQuiet?.(), e.expectPageLoad(), setTimeout(() => location.assign(s2.href), 50), { status: "ok", navigating: true });
    };
  }
  var We = { focus: ys, fill_field: Ss, click: Pn, open_menu: Wn, scroll_to: Qs, highlight: Zs };
  var Un = `[${jt}]{outline:3px solid var(--voxio-primary,#6366f1)!important;outline-offset:3px!important;transition:outline-color .2s}`;
  function ie(i) {
    return i === "ok" ? { status: "ok" } : i && typeof i == "object" && i.status === "ok" || i && typeof i == "object" && i.status === "error" ? i : { status: "error" };
  }
  async function ot(i, t, e) {
    let n = e[i.action];
    if (!n) return C("unknown_action", void 0, i.action);
    try {
      return ie(await n(i, t));
    } catch {
      return { status: "error" };
    }
  }
  async function Bn(i, t, e) {
    return (await ot(i, t, e)).status;
  }
  te.llm = "isRisky(name): true if a button name contains a money/destructive phrase from RISKY_PHRASES (English and Hindi). Such clicks need the exact name, else needs_confirmation. Related: clickAction, RISKY_PHRASES.";
  De.llm = "navigateHandler(allowedOrigins?): the `navigate` web action - only http(s) and allowed origins (default own origin), else blocked_origin. Same origin: saves the call for the next page, clicks the site's own link (an SPA route change just continues), else location.assign; replies `navigating` so the server waits for the next page to rejoin. Other origins: the call ends with the page. Related: builtInHandlers, resume (loadResume), VoxioSession.";
  ie.llm = "toResult(value): normalises a handler's return ('ok' | 'error' | WebActionResult) to a WebActionResult. Related: runAction.";
  ot.llm = "runAction(action, ctx, handlers): runs one web action with its handler and returns a WebActionResult with reason (unknown_action, not_found, ambiguous...). Never throws. Related: performAction (status only), WebActionRunner (queue).";
  Bn.llm = "performAction(action, ctx, handlers): runAction reduced to 'ok' | 'error'. Kept for older code. Related: runAction.";
  function Ne(i) {
    if (typeof document > "u" || typeof createImageBitmap != "function") return null;
    let t = i.parentElement;
    if (!t) return null;
    let e = document.createElement("canvas"), n = e.getContext("2d");
    if (!n) return null;
    e.setAttribute("aria-hidden", "true"), e.dataset.voxioIdleLoop = "", Object.assign(e.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", pointerEvents: "none", opacity: "0", transition: "opacity 180ms", borderRadius: "inherit" });
    try {
      getComputedStyle(t).position === "static" && (t.style.position = "relative");
    } catch {
    }
    i.insertAdjacentElement("afterend", e);
    let s2 = i, o = [], r = false, a2 = false, l = 0, c = false, d = 0, u3 = 0, h = -1, p2 = 0, f2 = 1, g2 = 0, w3 = 40, m2 = () => {
      let _2 = i.getBoundingClientRect(), X3 = Math.min(2, typeof devicePixelRatio == "number" && devicePixelRatio || 1), F2 = Math.max(1, Math.round(_2.width * X3)), N2 = Math.max(1, Math.round(_2.height * X3)), bt2 = Math.min(1, 360 / Math.max(F2, N2));
      return { w: Math.max(1, Math.round(F2 * bt2)), h: Math.max(1, Math.round(N2 * bt2)) };
    }, y3 = async () => {
      if (!(c || a2 || !i.videoWidth)) {
        c = true;
        try {
          let { w: _2, h: X3 } = m2(), F2 = i.videoWidth, N2 = i.videoHeight, bt2 = Math.max(_2 / F2, X3 / N2), tn = _2 / bt2, en = X3 / bt2, nn = await createImageBitmap(i, (F2 - tn) / 2, (N2 - en) / 2, tn, en, { resizeWidth: _2, resizeHeight: X3, resizeQuality: "medium" });
          if (r || a2) {
            nn.close();
            return;
          }
          let pe2 = performance.now();
          for (o.push({ bmp: nn, at: pe2 }); o.length > 2 && pe2 - o[0].at > 2.4 * 1e3; ) o.shift().bmp.close();
          o.length > 1 && (w3 = Math.min(80, Math.max(20, (pe2 - o[0].at) / (o.length - 1))));
        } catch {
        } finally {
          c = false;
        }
      }
    }, b3 = (_2) => {
      a2 = _2, e.style.opacity = _2 ? "1" : "0";
    }, x3 = () => {
      l = performance.now(), a2 && b3(false), y3();
    }, I3 = (_2) => {
      o.length < 4 || _2 < g2 || (g2 = _2 + w3, (e.width !== o[0].bmp.width || e.height !== o[0].bmp.height) && (e.width = o[0].bmp.width, e.height = o[0].bmp.height), n.drawImage(o[p2].bmp, 0, 0), p2 += f2, (p2 >= o.length - 1 || p2 <= 0) && (f2 = -f2));
    }, Dt = (_2) => {
      if (r) return;
      if (!s2.requestVideoFrameCallback) {
        let F2 = i.getVideoPlaybackQuality?.(), N2 = F2 ? F2.totalVideoFrames : -1;
        N2 !== h && (h = N2, N2 > 0 && x3());
      }
      i.srcObject && l > 0 && !a2 && _2 - l > 450 && o.length >= 4 && document.visibilityState !== "hidden" && (p2 = o.length - 1, f2 = -1, g2 = 0, I3(_2), b3(true)), a2 && I3(_2), u3 = requestAnimationFrame(Dt);
    }, Ze2 = () => {
      r || (x3(), d = s2.requestVideoFrameCallback(Ze2));
    };
    return s2.requestVideoFrameCallback && (d = s2.requestVideoFrameCallback(Ze2)), u3 = requestAnimationFrame(Dt), { get looping() {
      return a2;
    }, destroy() {
      r = true, cancelAnimationFrame(u3), d && s2.cancelVideoFrameCallback?.(d);
      for (let _2 of o) _2.bmp.close();
      o.length = 0, e.remove();
    } };
  }
  var Gn = { listening: "Listening", speaking: "Speaking", thinking: "Thinking\u2026", working: "Working on the page", connecting: "Connecting\u2026", waiting: "Needs your OK", muted: "You\u2019re muted", done: "Done", failed: "That didn\u2019t work", mute: "Mute", unmute: "Unmute", stop: "Stop", yes: "Yes", expand: "Show more", tucked: "Listening \xB7 tap to open", collapse: "Show less", move: "Move", region: "Voice assistant", steps: "What I did", history: "Earlier in this chat", clear: "Clear", copy: "Copy", copied: "Copied", you: "You", agent: "Agent", asked: "Asked", declined: "Stopped", reconnecting: "Reconnecting\u2026", resuming: "Loading the page\u2026", reading: "Reading the page\u2026", type: "Type instead", typePlaceholder: "Type your question", send: "Send", tryAsking: "Try asking", learning: "Learning this site", learningPages: "{n} of {total} pages", learningLeft: "about {m} min left", learned: "I've gone through the site", start: "Ask about this site" };
  var at = ["bottom", "bottom-right", "right", "top-right", "top", "top-left", "left", "bottom-left"];
  var ro = (i) => i === "left" || i === "right";
  var qe = "voxio:island";
  var Yn = "voxio:island:history";
  var ao = 80;
  var lo = 4;
  var co = 6e3;
  var ho = 1800;
  var uo = 3e4;
  var po = 64;
  var fo = 120;
  var mo = 330;
  var go = 1500;
  var bo = 8e3;
  var vo = 4e3;
  var Fn = 0.18;
  var yo = 40;
  var v = 56;
  var pt = 3;
  var E = 14;
  var P = 26;
  var wo = 600;
  var O = 6;
  var ut = 72;
  var xo = 3e5;
  var ko = 3e5;
  var To = 3500;
  var Vn = "voxio:tuck-hint";
  function Eo() {
    let s2 = 0, o = 0, r = ["0"];
    for (let a2 = 1; a2 <= 40; a2++) {
      for (let l = 0; l < 20; l++) {
        let c = 380 * (1 - s2) - 26 * o;
        o += c * (0.015 / 20), s2 += o * (0.015 / 20);
      }
      r.push(a2 === 40 ? "1" : s2.toFixed(3));
    }
    return `linear(${r.join(",")})`;
  }
  var Xn = `
.isl{--spring:cubic-bezier(.3,1.3,.45,1);--ib:#000;--if:#f5f5f7;--im:#9a9aa2;--il:rgba(255,255,255,.08);--ibtn:rgba(255,255,255,.12);
  --you:#30d158;--her:var(--c,#6366f1);--need:#ff9f0a;--red:#ff453a;
  position:fixed;z-index:1;display:block;pointer-events:none;box-sizing:border-box;
  font:14px/1.45 system-ui,-apple-system,"Segoe UI","Noto Sans Devanagari","Mukta","Hind",sans-serif;color:var(--if);
  transform:translate(calc(var(--dx,0px) + var(--sx,0px)),var(--dy,0px));transition:transform .5s var(--spring)}
@supports (transition-timing-function:linear(0,1)){.isl{--spring:${Eo()}}}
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
.shell{user-select:none;-webkit-user-select:none;touch-action:none}
.shell .chat,.shell form{user-select:text;-webkit-user-select:text;touch-action:auto}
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
/* the left and right magnets: upright, centred on the edge (--cy evens out two buttons above and one below) */
.isl[data-a=left],.isl[data-a=right]{top:50%;translate:0 calc(-50% + var(--cy,0px))}
.isl[data-a=left]{left:max(12px,env(safe-area-inset-left))}.isl[data-a=right]{right:max(12px,env(safe-area-inset-right))}
.isl[data-a=left] .sat,.isl[data-a=right] .sat{--from:0px;right:auto!important;left:auto!important;top:auto!important;bottom:auto!important}
.isl[data-a=left] .sat{left:0!important}.isl[data-a=right] .sat{right:0!important}
.isl[data-a=left] .sat.stop,.isl[data-a=right] .sat.stop{top:calc(100% + var(--gap))!important}
.isl[data-a=left] .sat.hist,.isl[data-a=right] .sat.hist{bottom:calc(100% + var(--gap))!important}
.isl[data-a=left] .sat.lead,.isl[data-a=right] .sat.lead{bottom:calc(100% + var(--gap))!important}
.isl.hashist[data-a=left] .sat.lead,.isl.hashist[data-a=right] .sat.lead{bottom:calc(100% + ${v}px + 2 * var(--gap))!important}
.isl[data-a=left] .hp{left:calc(100% + 10px);top:50%;translate:0 -50%;transform-origin:left center}
.isl[data-a=right] .hp{right:calc(100% + 10px);top:50%;translate:0 -50%;transform-origin:right center}
/* tucked: quiet while listening, it rests as a quarter circle in a corner or a line on an edge, flush with the screen.
   Anything happening (she speaks, works, asks; hover; open) grows it back out from that spot. */
.isl .qt{display:none;position:absolute;min-width:0;min-height:0;z-index:2;width:${ut}px;height:${ut}px;padding:0;border:0;background:var(--ib);cursor:pointer;
  box-shadow:0 0 0 1px var(--il),0 8px 24px rgba(0,0,0,.25);pointer-events:auto;opacity:0;scale:.4;
  transition:opacity .25s,scale .45s var(--spring),background .3s;--k:var(--you)}
.isl.muted .qt{--k:var(--need)}
.isl .qt::before{content:"";position:absolute;width:14px;height:14px;border-radius:50%;background:var(--k);
  box-shadow:0 0 0 calc((var(--lv,1) - 1) * 14px) color-mix(in srgb,var(--k) 30%,transparent);transition:box-shadow .1s linear}
.isl .qt:focus-visible{outline:2px solid var(--her);outline-offset:2px}
.isl.tuck .qt{display:block;opacity:1;scale:1;animation:vx-tuck-in .55s var(--spring) both}
/* it folds into its spot: the island shrinks toward the corner or edge, the quarter or line grows out of the same point */
@keyframes vx-tuck-in{from{opacity:0;scale:.2}}
.isl[data-a=top-right] .qt{transform-origin:100% 0}.isl[data-a=bottom-left] .qt{transform-origin:0 100%}.isl[data-a=bottom-right] .qt{transform-origin:100% 100%}
.isl[data-a=left] .qt{transform-origin:0 50%}.isl[data-a=right] .qt{transform-origin:100% 50%}
.isl[data-a=top] .qt{transform-origin:50% 0}.isl[data-a=bottom] .qt{transform-origin:50% 100%}
/* still listening while hidden: a slow breath, and the dot still moves with your voice */
.isl.tuck .qt{box-shadow:0 0 0 1px var(--il),0 8px 24px rgba(0,0,0,.25),0 0 0 0 color-mix(in srgb,var(--k) 0%,transparent)}
.isl.tuck:not(.muted) .qt::before{animation:vx-breathe 3.2s ease-in-out infinite}
@keyframes vx-breathe{50%{opacity:.55}}
.isl.tuck[data-a=left] .qt,.isl.tuck[data-a=right] .qt,.isl.tuck[data-a=top] .qt,.isl.tuck[data-a=bottom] .qt{animation:vx-tuck-in .55s var(--spring) both,vx-breathe-line 3.2s ease-in-out .6s infinite}
@keyframes vx-breathe-line{50%{filter:brightness(.7)}}
.isl.tuck.muted .qt{animation:vx-tuck-in .55s var(--spring) both}
/* the label: on hover, and once the first time it tucks (where did it go?) */
.isl .qt::after{content:attr(data-label);position:absolute;white-space:nowrap;padding:6px 10px;border-radius:8px;background:var(--ib);color:var(--if);
  font:600 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 0 0 1px var(--il),0 6px 18px rgba(0,0,0,.2);opacity:0;pointer-events:none;transition:opacity .2s;animation:none}
.isl .qt:hover::after,.isl .qt:focus-visible::after,.isl.tuckhint .qt::after{opacity:1}
.isl[data-a$=-left] .qt::after,.isl[data-a=left] .qt::after{left:calc(100% + 8px)}.isl[data-a$=-right] .qt::after,.isl[data-a=right] .qt::after{right:calc(100% + 8px)}
.isl[data-a^=bottom] .qt::after{bottom:14px}.isl[data-a^=top] .qt::after{top:14px}
.isl[data-a=left] .qt::after,.isl[data-a=right] .qt::after{top:50%;translate:0 -50%}
.isl[data-a=top] .qt::after,.isl[data-a=bottom] .qt::after{left:50%;translate:-50% 0}
.isl[data-a=top] .qt::after{top:calc(100% + 8px)}.isl[data-a=bottom] .qt::after{bottom:calc(100% + 8px)}
@media (prefers-reduced-motion:reduce){.isl.tuck .qt,.isl.tuck .qt::before{animation:none!important}}
.isl.tuck .shell,.isl.tuck .sat,.isl.tuck .shell *{opacity:0!important;pointer-events:none!important}
.isl.tuck .shell,.isl.tuck .sat{scale:.5!important}
/* corners: a quarter of a circle, its round side facing in; the dot sits toward the corner */
.isl[data-a=top-left] .qt{top:-10px;left:-12px;border-radius:0 0 100% 0;transform-origin:0 0}
.isl[data-a=top-right] .qt{top:-10px;right:-12px;border-radius:0 0 0 100%}
.isl[data-a=bottom-left] .qt{bottom:-14px;left:-12px;border-radius:0 100% 0 0}
.isl[data-a=bottom-right] .qt{bottom:-14px;right:-12px;border-radius:100% 0 0 0}
.isl[data-a^=top] .qt::before{top:18px}.isl[data-a^=bottom] .qt::before{bottom:18px}
.isl[data-a$=-left] .qt::before{left:18px}.isl[data-a$=-right] .qt::before{right:18px}
/* edge middles: a line along the edge; a wider invisible strip makes it easy to hit */
.isl[data-a=left] .qt,.isl[data-a=right] .qt{width:7px;height:${ut}px;top:50%;margin-top:-${ut / 2}px}
.isl[data-a=left] .qt{left:-12px;border-radius:0 7px 7px 0}.isl[data-a=right] .qt{right:-12px;border-radius:7px 0 0 7px}
.isl[data-a=top] .qt,.isl[data-a=bottom] .qt{height:7px;width:${ut}px;left:50%;margin-left:calc(-${ut / 2}px - var(--cx,0px))}
.isl[data-a=top] .qt{top:-10px;border-radius:0 0 7px 7px}.isl[data-a=bottom] .qt{bottom:-14px;border-radius:7px 7px 0 0}
.isl[data-a=left] .qt,.isl[data-a=right] .qt,.isl[data-a=top] .qt,.isl[data-a=bottom] .qt{background:var(--k);box-shadow:0 0 12px color-mix(in srgb,var(--k) 60%,transparent)}
.isl[data-a=left] .qt::before,.isl[data-a=right] .qt::before,.isl[data-a=top] .qt::before,.isl[data-a=bottom] .qt::before{inset:-14px;width:auto;height:auto;border-radius:0;background:none;box-shadow:none}
/* it grows out of its corner: the shell unfolds from the corner it is pinned to */
.isl[data-a=top-left] .shell{transform-origin:0 0}.isl[data-a=top-right] .shell{transform-origin:100% 0}
.isl[data-a=bottom-left] .shell{transform-origin:0 100%}.isl[data-a=bottom-right] .shell{transform-origin:100% 100%}
/* magnets: a soft glow at each corner and edge middle while dragging; the one it will go to brightens and pulls in (rings closing on it) */
.mags{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.mags i{position:fixed;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;
  background:radial-gradient(circle,rgba(99,102,241,.28),rgba(99,102,241,.08) 40%,rgba(99,102,241,0) 68%);opacity:.45;transition:opacity .25s,transform .35s var(--spring,ease)}
.mags i.near{opacity:1;transform:scale(1.3)}
.mags i.near::before,.mags i.near::after{content:"";position:absolute;inset:18%;border-radius:50%;border:2px solid rgba(99,102,241,.55);animation:vx-pull 1.2s ease-in infinite}
.mags i.near::after{animation-delay:.6s}
@keyframes vx-pull{0%{transform:scale(1.25);opacity:0}30%{opacity:.9}100%{transform:scale(.1);opacity:0}}
@media (prefers-reduced-motion:reduce){.mags i.near::before,.mags i.near::after{animation:none}}
/* quiet (the glow's badge): only while she works, asks, has just finished or is opened */
.isl{transition:transform .5s var(--spring),opacity .3s;--gap:${pt}px}
/* The face (a call with an avatar): a square as tall as two rows (the bar above + the island), on the row's open end;
   the bar above spans the whole row. Positioned from the row's known layout, so both follow the island as it resizes.
   --n: buttons beside the island (Mute, Stop, History when shown) */
.isl{--n:2;--row:calc(${v}px + var(--gap))}
.isl.hashist{--n:3}
.isl .fc,.isl .ftop{position:absolute;opacity:0;scale:.92;pointer-events:none;transition:opacity .35s,scale .45s var(--spring)}
.isl .fc{width:calc(${2 * v}px + var(--gap));height:calc(${2 * v}px + var(--gap));bottom:0;border-radius:${E}px;overflow:hidden;
  background:var(--ib);box-shadow:0 0 0 1px var(--il),0 10px 28px rgba(0,0,0,.28)}
.isl .fc video{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .5s}
.isl.fready .fc video{opacity:1}
/* while the face loads: a soft head-and-shoulders that breathes, with a light sweep across it */
.isl .fc::before{content:"";position:absolute;inset:0;background:
  radial-gradient(circle at 50% 40%,rgba(255,255,255,.16) 0 19%,transparent 20%),
  radial-gradient(ellipse 42% 30% at 50% 100%,rgba(255,255,255,.12) 0 98%,transparent 100%);animation:vx-fbreathe 2.4s ease-in-out infinite}
.isl .fc::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.09) 50%,transparent 65%);
  background-size:250% 100%;animation:vx-fsweep 1.6s linear infinite}
.isl.fready .fc::before,.isl.fready .fc::after{opacity:0;animation:none;transition:opacity .5s}
@keyframes vx-fbreathe{50%{opacity:.55}}
@keyframes vx-fsweep{from{background-position:150% 0}to{background-position:-100% 0}}
/* with a face her words stay one line (the latest words show), the island widening a little rather than growing up */
.isl.face:not(.pill) .tx,.isl.face:not(.pill) .hx{display:flex;justify-content:flex-end;white-space:nowrap;overflow:hidden;
  -webkit-mask:linear-gradient(90deg,transparent,#000 28px);mask:linear-gradient(90deg,transparent,#000 28px)}
/* the far end is two rows (the bar + Stop): their outer corners round, where they meet they tighten (together a D) */
.isl.face:not(.pill) .ftop{border-radius:${E}px ${P}px ${O}px ${E}px}
.isl.face:not(.pill)[data-a] .sat.stop{border-radius:${E}px ${O}px ${P}px ${E}px!important}
.isl.face:not(.pill)[data-a^=top] .ftop{border-radius:${E}px ${O}px ${P}px ${E}px}
.isl.face:not(.pill)[data-a^=top] .sat.stop{border-radius:${E}px ${P}px ${O}px ${E}px!important}
.isl.face:not(.pill)[data-a$=-right] .sat.stop,.isl.face:not(.pill)[data-a$=-left] .sat.stop{border-radius:${E}px!important}
.isl.face:not(.pill)[data-a$=-left] .ftop{border-radius:${P}px ${E}px ${E}px ${O}px}
.isl.face:not(.pill)[data-a^=top][data-a$=-left] .ftop{border-radius:${O}px ${E}px ${E}px ${P}px}
/* phone: the face is a column over Mute + History (exactly their width), the bar beside it over her words + Stop;
   the left end is now two pieces (face over Mute), rounded outside, tight where they meet */
.isl.fnarrow .fc{right:auto!important;left:calc(-1 * (var(--n) - 1) * var(--row))!important;bottom:calc(100% + var(--gap));
  width:calc((var(--n) - 1) * var(--row) - var(--gap));height:calc((var(--n) - 1) * var(--row) - var(--gap));
  border-radius:${P}px ${E}px ${E}px ${O}px}
.isl.fnarrow .ftop{left:0!important;right:calc(-1 * var(--row))!important}
.isl.fnarrow[data-a^=top] .fc{bottom:auto;top:calc(100% + var(--gap));border-radius:${O}px ${E}px ${E}px ${P}px}
.isl.face.fnarrow:not(.pill)[data-a] .sat.lead{border-radius:${O}px ${E}px ${E}px ${P}px!important}
.isl.face.fnarrow:not(.pill)[data-a^=top] .sat.lead{border-radius:${P}px ${E}px ${E}px ${O}px!important}
.isl.fnarrow.ftop-on[data-a^=bottom] .hp{bottom:calc(100% + ${v}px + var(--gap) + 10px)}
@media (prefers-reduced-motion:reduce){.isl .fc::before,.isl .fc::after{animation:none}}
.isl .ftop{height:${v}px;bottom:calc(100% + var(--gap));display:flex;align-items:center;gap:10px;padding:0 18px;box-sizing:border-box;
  border-radius:${E}px;background:var(--ib);color:var(--if);box-shadow:0 0 0 1px var(--il),0 10px 28px rgba(0,0,0,.28);font-size:14px;white-space:nowrap}
.isl .ftop .fw{flex:none;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--you)}
.isl .ftop .fs{overflow:hidden;text-overflow:ellipsis;min-width:0}
.isl.ftop-hint .ftop .fs{color:var(--im)}
/* centre (bottom / top): Mute and History left of the island, Stop right; the face on the left end */
.isl .ftop{left:calc(-1 * (var(--n) - 1) * var(--row));right:calc(-1 * var(--row))}
.isl .fc{right:calc(100% + (var(--n) - 1) * var(--row) + var(--gap))}
/* a right corner: every button on the left; a left corner: every button on the right, the face on the right end */
.isl[data-a$=-right] .ftop{left:calc(-1 * var(--n) * var(--row));right:0}
.isl[data-a$=-right] .fc{right:calc(100% + var(--n) * var(--row) + var(--gap))}
.isl[data-a$=-left] .ftop{left:0;right:calc(-1 * var(--n) * var(--row))}
.isl[data-a$=-left] .fc{right:auto;left:calc(100% + var(--n) * var(--row) + var(--gap))}
/* at the top of the window the bar goes below and the face hangs from the top */
.isl[data-a^=top] .ftop{bottom:auto;top:calc(100% + var(--gap))}
.isl[data-a^=top] .fc{bottom:auto;top:0}
.isl.face .fc{opacity:1;scale:1}
/* one combined shape: the face is now the outer end, so it takes the D and Mute becomes a middle squircle */
.isl.face:not(.pill)[data-a] .sat.lead{border-radius:${E}px!important}
.isl .fc{border-radius:${v}px ${E}px ${E}px ${v}px}
.isl[data-a$=-left] .fc{border-radius:${E}px ${v}px ${v}px ${E}px}
.isl.face.ftop-on .ftop{opacity:1;scale:1}
/* on the side of the window (a vertical stack) and tucked away: no face */
.isl[data-a=left].face .fc,.isl[data-a=right].face .fc,.isl[data-a=left] .ftop,.isl[data-a=right] .ftop,.isl.tuck .fc,.isl.tuck .ftop{opacity:0!important}
@media (prefers-reduced-motion:reduce){.isl .fc,.isl .ftop{transition:opacity .2s}}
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
.isl form.type{display:none;gap:8px;margin:2px 0 6px}
/* typing: the conversation, as a chat (their words right, hers left), taking the room it needs */
.chat{display:none;flex-direction:column;gap:8px;max-height:min(50vh,380px);overflow:auto;overscroll-behavior:contain;padding:8px 6px 10px}
.isl.typing .chat{display:flex}
.isl.typing .ox,.isl.typing .log{display:none}
.chat .m{max-width:85%;padding:8px 12px;border-radius:16px;font-size:14px;line-height:1.45;overflow-wrap:anywhere;white-space:pre-wrap}
.chat .m.you{align-self:flex-end;background:color-mix(in srgb,var(--you) 22%,var(--ib));border-bottom-right-radius:6px}
.chat .m.her{align-self:flex-start;background:var(--ibtn);border-bottom-left-radius:6px}
.chat .m.now{opacity:.75}
.chat .pg{align-self:center;font-size:11px;font-weight:600;color:var(--im);text-transform:uppercase;letter-spacing:.03em;padding-top:4px}
.chat .note{align-self:flex-start;font-size:12px;color:var(--im);padding:0 4px}
.chat:empty::before{content:attr(data-empty);color:var(--im);font-size:13px;padding:4px}
.isl.typing form.type{display:flex}
.isl form.type input{flex:1;min-width:0;height:44px;border-radius:22px;border:1px solid var(--il);background:var(--ibtn);color:var(--if);font:inherit;font-size:16px;padding:0 16px}
.isl form.type input:focus{outline:2px solid var(--her);outline-offset:1px}
/* the pill: one capsule. The bubbles sit flush on a shared track: [mic | history | what is happening | stop] */
.isl.pill{--gap:0px}
.isl.pill::before{content:"";position:absolute;height:${v}px;left:calc(-1 * var(--tl,0px));right:calc(-1 * var(--tr,0px));border-radius:${v / 2}px;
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
.v-heard .hx{flex:1;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:17px;line-height:1.5;overflow-wrap:anywhere;color:var(--you)}
/* earlier words scrolled off the top: only the top line dims a little, never the start of every line */
.tx.goes-on{-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.35),#000 1.4em);mask-image:linear-gradient(180deg,rgba(0,0,0,.35),#000 1.4em)}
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

/* open: her words, what she did, controls. The bare menu is as tall as the buttons beside it */
.v-open{padding:6px}
.v-open .log{padding:0 10px}
.ox{font-size:15px;line-height:1.5;margin:8px 10px 10px;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:6;overflow:hidden}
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
.sat{flex:none;width:${v}px;height:${v}px;padding:0!important;border-radius:50%!important;background:var(--ib)!important;
  box-shadow:0 0 0 1px var(--il),0 8px 24px rgba(0,0,0,.28);opacity:0;scale:.3;translate:var(--from,-36px) 0;pointer-events:none;
  transition:opacity .2s,scale .55s var(--spring),translate .55s var(--spring)}
.sat{position:absolute}
.isl[data-a^=top] .sat{top:0}.isl[data-a^=bottom] .sat{bottom:0}
/* Stop on the outer side, mic-off on the other; in a right corner both go left, in a left corner both go right */
.sat.stop{left:calc(100% + var(--gap))}.sat.lead{right:calc(100% + var(--gap));--from:36px}
.isl[data-a$=-right] .sat.stop{left:auto;right:calc(100% + var(--gap));--from:36px}
.isl[data-a$=-right] .sat.lead{right:calc(100% + calc(${v}px + 2 * var(--gap)))}
.isl[data-a$=-left] .sat.lead{right:auto;left:calc(100% + calc(${v}px + 2 * var(--gap)));--from:-36px}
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
.isl.hashist .sat.lead{right:calc(100% + calc(${v}px + 2 * var(--gap)))}
.isl[data-a$=-right] .sat.hist{right:calc(100% + var(--gap))}
.isl.hashist[data-a$=-right] .sat.stop{right:calc(100% + calc(${v}px + 2 * var(--gap)))}
.isl.hashist[data-a$=-right] .sat.lead{right:calc(100% + calc(${2 * v}px + 3 * var(--gap)))}
.isl[data-a$=-left] .sat.hist{right:auto;left:calc(100% + var(--gap));--from:-36px}
.isl.hashist[data-a$=-left] .sat.stop{left:calc(100% + calc(${v}px + 2 * var(--gap)))}
.isl.hashist[data-a$=-left] .sat.lead{left:calc(100% + calc(${2 * v}px + 3 * var(--gap)))}
.merge{position:absolute;left:0;top:0;width:${v}px;height:${v}px;margin:0;border-radius:50%;background:var(--ib);box-shadow:0 0 0 1px var(--il);pointer-events:none;z-index:2}
.isl:not(.hashist) .sat.hist{display:none}
.isl.hashist .sat.hist{opacity:1;scale:1;translate:0 0;pointer-events:auto}
/* one combined control: [Mute D | History squircle | island | Stop D]. The ends are D-shapes, the middles squircles;
   in a corner the order folds to one side, and whichever button is outermost takes the D */
.isl .sat{width:${v}px;height:${v}px;min-width:${v}px}
.isl:not(.pill) .sat{border-radius:${E}px!important;box-shadow:0 0 0 1px var(--il),0 10px 28px rgba(0,0,0,.28)}
/* one bar: every inside corner is RADIUS; the two outer ends are a D (fully round on the outside) */
.isl:not(.pill) .sat.lead{border-radius:${v / 2}px ${E}px ${E}px ${v / 2}px!important}
.isl:not(.pill) .sat.stop{border-radius:${E}px ${v / 2}px ${v / 2}px ${E}px!important}
.isl:not(.pill)[data-a$=-right] .sat.stop{border-radius:${E}px!important}
.isl:not(.pill)[data-a$=-left] .sat.stop{border-radius:${E}px!important}
.isl:not(.pill)[data-a$=-left] .sat.lead{border-radius:${E}px ${v / 2}px ${v / 2}px ${E}px!important}
.isl:not(.pill)[data-a=left] .sat.lead,.isl:not(.pill)[data-a=right] .sat.lead{border-radius:${v / 2}px ${v / 2}px ${E}px ${E}px!important}
.isl:not(.pill)[data-a=left] .sat.stop,.isl:not(.pill)[data-a=right] .sat.stop{border-radius:${E}px ${E}px ${v / 2}px ${v / 2}px!important}
.isl:not(.pill) .sat svg{width:22px;height:22px}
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
/* with the face's bar above the island, the history panel opens above that bar */
.isl.ftop-on[data-a^=bottom] .hp{bottom:calc(100% + ${v}px + var(--gap) + 10px);z-index:4}
.isl.ftop-on[data-a^=top] .hp{top:calc(100% + ${v}px + var(--gap) + 10px);z-index:4}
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
  var G = { mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', micOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M19 11a7 7 0 0 1-1.1 3.8M5 11a7 7 0 0 0 10.7 6M12 18v3"/></svg>', stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>', clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>', less: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>' };
  var rt = /[ऀ-ॿ]/;
  var Kn = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  function So(i) {
    try {
      let t = localStorage.getItem(i);
      if (!t) return null;
      let n = t.startsWith("{") ? JSON.parse(t) : { a: t };
      return !n || !at.includes(n.a) ? null : typeof n.x == "number" && typeof n.y == "number" ? { a: n.a, x: n.x, y: n.y } : { a: n.a };
    } catch {
      return null;
    }
  }
  function Mo() {
    try {
      let i = JSON.parse(sessionStorage.getItem(Yn) ?? "[]");
      return Array.isArray(i) ? i.filter((t) => t && typeof t.text == "string" && typeof t.k == "string") : [];
    } catch {
      return [];
    }
  }
  function jn(i) {
    try {
      sessionStorage.setItem(Yn, JSON.stringify(i));
    } catch {
    }
  }
  function Lo(i, t) {
    try {
      localStorage.setItem(i, t.x === void 0 ? t.a : JSON.stringify(t));
    } catch {
    }
  }
  var Ue = { "top-left": [0, 0], top: [0.5, 0], "top-right": [1, 0], left: [0, 0.5], right: [1, 0.5], "bottom-left": [0, 1], bottom: [0.5, 1], "bottom-right": [1, 1] };
  function zn(i, t, e, n) {
    let s2 = "bottom", o = 1 / 0;
    for (let r of at) {
      let [a2, l] = Ue[r], c = Math.hypot(i / e - a2, t / n - l);
      c < o - 1e-9 && (o = c, s2 = r);
    }
    return s2;
  }
  var Lt = class {
    constructor(t) {
      this.opts = t;
      this.voiceState = "off";
      this.shown = false;
      this.open = false;
      this.working = false;
      this.stepText = "";
      this.run = { started: 0, ended: 0, failed: "", last: "" };
      this.flash = null;
      this.flashTimer = null;
      this.caption = "";
      this.shownWords = 0;
      this.wordTimer = null;
      this.captionAt = 0;
      this.captionTimer = null;
      this.asking = null;
      this.form = null;
      this.dragged = false;
      this.hovering = false;
      this.tuckTimer = null;
      this.hoverTimer = null;
      this.lastLevel = 0;
      this.learn = null;
      this.resting = false;
      this.faceStream = null;
      this.faceOn = false;
      this.faceComing = false;
      this.lastYou = "";
      this.onStart = null;
      this.targetText = "";
      this.targetCount = "";
      this.overAt = 0;
      this.quietSince = 0;
      this.nudgeIdx = 0;
      this.nudgeAt = 0;
      this.ticker = null;
      this.onText = null;
      this.onTarget = null;
      this.onState = null;
      this.lastState = "";
      this.heardText = "";
      this.heardTimer = null;
      this.hist = [];
      this.histOpen = false;
      this.pendingMerge = false;
      this.levelAt = 0;
      this.mags = null;
      this.ro = null;
      this.unlisten = [];
      this.onMute = null;
      this.onStop = null;
      this.idleLoop = null;
      this.onResize = () => this.render();
      this.labels = { ...Gn, ...t.labels }, this.posKey = t.variant === "pill" ? t.quiet ? `${qe}:badge` : `${qe}:pill` : qe;
      let e = So(this.posKey);
      this.home = e?.a ?? t.anchor ?? "bottom", this.anchor = this.home;
      let n = document.createElement("div");
      this.el = n, n.className = `isl ${t.variant === "pill" ? "pill" : t.theme ?? "dark"}${t.docked ? " dock" : ""}`, n.setAttribute("role", "region"), n.setAttribute("aria-label", this.labels.region), n.dataset.a = this.anchor, n.innerHTML = `
<button type="button" class="sat hist" aria-expanded="false"><span class="nd" aria-hidden="true"></span></button>
<button type="button" class="sat lead"></button>
<div class="shell" role="button" tabindex="0" aria-expanded="false">
  <div class="v v-idle"><div class="row"><span class="go" aria-hidden="true">${G.mic}</span><span class="idl"></span></div></div>
  <div class="v v-listen"><div class="row"><span class="orb" aria-hidden="true"></span><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="st"></span>${Kn}</div><div class="lrn" aria-live="polite"><span class="lt"></span><i class="lb"><b></b></i></div></div>
  <div class="v v-heard"><span class="you" aria-hidden="true"></span><div class="hx"></div></div>
  <div class="v v-speak">${Kn}<div class="tx"></div></div>
  <div class="v v-work"><div class="row"><span class="spin" aria-hidden="true"></span><span class="step"></span><span class="cnt"></span></div><button type="button" class="tg"></button></div>
  <div class="v v-nudge"><span class="nl"></span><button type="button" class="chip"></button></div>
  <div class="v v-done"><div class="row"><span class="ok" aria-hidden="true"></span><span class="dn"></span></div></div>
  <div class="v v-ask ask"><div class="ah"></div><p></p><div class="acts"><button type="button" class="no"></button><button type="button" class="yes"></button></div></div>
  <div class="v v-open"><div class="ox"></div><div class="log"><h3></h3><ol></ol></div><div class="chat" role="log" aria-live="polite"></div>
    <form class="type"><input type="text" enterkeyhint="send" autocomplete="off"><button type="submit" class="send"></button></form>
    <div class="ctl"><button type="button" class="kbd"></button><button type="button" class="mute"></button><button type="button" class="move"></button><button type="button" class="less"></button></div></div>
</div>
<button type="button" class="sat stop"></button>
<div class="hp" role="dialog"><div class="hh"><h3></h3><button type="button" class="cpy"></button><button type="button" class="clr"></button></div><ol></ol></div>
<button type="button" class="qt"></button>
<div class="fc" aria-hidden="true"><video muted playsinline autoplay disablepictureinpicture></video></div>
<div class="ftop"><span class="fw"></span><span class="fs"></span></div>
<span class="tip" aria-hidden="true"></span>
<span class="sr" role="status" aria-live="polite"></span>`;
      let s2 = (m2) => n.querySelector(m2);
      this.shell = s2(".shell");
      let o = s2("button.qt");
      o.setAttribute("aria-label", this.labels.tucked), o.dataset.label = this.labels.tucked, o.addEventListener("click", () => {
        this.dragged || this.toggleOpen(true);
      }), o.addEventListener("focus", () => this.hover(true)), n.addEventListener("pointerenter", (m2) => m2.pointerType !== "touch" && this.hover(true)), n.addEventListener("pointerleave", (m2) => m2.pointerType !== "touch" && this.hover(false));
      let r = s2(".tip");
      for (let m2 of [s2("button.hist"), s2("button.lead"), s2(".shell"), s2("button.stop")]) m2.addEventListener("pointerenter", (y3) => {
        if (y3.pointerType === "touch") return;
        let b3 = m2 === this.shell ? this.open ? this.labels.collapse : this.labels.expand : m2.getAttribute("aria-label");
        if (!b3) return;
        r.textContent = b3;
        let x3 = m2.getBoundingClientRect(), I3 = n.getBoundingClientRect(), Dt = this.anchor.startsWith("top");
        n.style.setProperty("--tipx", `${x3.left + x3.width / 2 - I3.left}px`), n.style.setProperty("--tipy", `${(Dt ? x3.bottom + 8 : x3.top - 8) - I3.top}px`), r.classList.add("show");
      }), m2.addEventListener("pointerleave", () => r.classList.remove("show")), m2.addEventListener("pointerdown", () => r.classList.remove("show"));
      this.views = { idle: s2(".v-idle"), listen: s2(".v-listen"), nudge: s2(".v-nudge"), heard: s2(".v-heard"), speak: s2(".v-speak"), work: s2(".v-work"), done: s2(".v-done"), ask: s2(".v-ask"), open: s2(".v-open") }, this.stateEl = s2(".st"), this.textEl = s2(".tx"), this.openText = s2(".ox"), this.stepEl = s2(".step"), this.countEl = s2(".cnt"), this.doneEl = s2(".dn"), this.stepsEl = s2(".log ol"), this.histList = s2(".hp ol"), this.histBtn = s2("button.hist"), this.askText = s2(".ask p"), this.live = s2(".sr"), this.muteBtn = s2("button.mute"), this.leadBtn = s2("button.lead"), this.stopBtn = s2("button.stop"), s2(".log h3").textContent = this.labels.steps, s2(".ftop .fw").textContent = this.labels.you, s2(".ah").textContent = this.labels.waiting, this.stopBtn.innerHTML = G.stop, this.stopBtn.setAttribute("aria-label", this.labels.stop), this.stopBtn.title = this.labels.stop, this.stopBtn.addEventListener("click", () => this.asking ? this.answer(false) : this.onStop?.()), this.leadBtn.addEventListener("click", () => this.onMute?.()), this.muteBtn.addEventListener("click", () => this.onMute?.()), this.muted(false);
      let a2 = s2(".hp h3");
      a2.textContent = this.labels.history, a2.id = `vxh${Math.random().toString(36).slice(2, 8)}`, s2(".hp").setAttribute("aria-labelledby", a2.id), this.histBtn.insertAdjacentHTML("afterbegin", G.clock), this.histBtn.setAttribute("aria-label", this.labels.history), this.histBtn.title = this.labels.history, this.histBtn.addEventListener("click", () => this.toggleHistory());
      let l = s2("button.cpy");
      l.textContent = this.labels.copy, l.addEventListener("click", () => {
        Ao(this.historyText()).then((m2) => {
          m2 && (l.textContent = this.labels.copied, setTimeout(() => l.textContent = this.labels.copy, 1500));
        });
      });
      let c = s2("button.clr");
      if (c.textContent = this.labels.clear, c.addEventListener("click", () => {
        this.hist = [], jn(this.hist), this.toggleHistory(false), this.paintHistory();
      }), t.history !== false) {
        this.hist = Mo();
        let m2 = typeof location < "u" ? location.pathname : "", y3 = [...this.hist].reverse().find((b3) => b3.k === "page");
        this.hist.length && m2 && y3?.text.split("\0")[1] !== m2 && this.remember("page", `${document.title || m2}\0${m2}`), this.paintHistory();
      }
      s2("button.tg").addEventListener("click", () => this.onTarget?.());
      let d = s2("button.kbd");
      d.textContent = `\u2328 ${this.labels.type}`, d.addEventListener("click", () => {
        let m2 = !this.el.classList.contains("typing");
        this.el.classList.toggle("typing", m2), m2 && this.paintChat(), this.size(), m2 && this.el.querySelector("form.type input").focus({ preventScroll: true });
      });
      let u3 = s2("form.type"), h = u3.querySelector("input");
      h.placeholder = this.labels.typePlaceholder, h.setAttribute("aria-label", this.labels.typePlaceholder), u3.querySelector("button.send").textContent = this.labels.send, u3.addEventListener("submit", (m2) => {
        m2.preventDefault();
        let y3 = h.value.trim();
        !y3 || !this.onText || (h.value = "", this.onText(y3), this.hear(y3), this.el.classList.contains("typing") || this.toggleOpen(false));
      }), s2(".nl").textContent = this.labels.tryAsking, s2("button.chip").addEventListener("click", (m2) => {
        let y3 = m2.currentTarget.textContent ?? "";
        !y3 || !this.onText || (this.onText(y3), this.hear(y3));
      }), t.suggestions?.length && typeof window < "u" && (this.ticker = setInterval(() => this.render(), 1e3));
      let p2 = s2("button.yes");
      p2.textContent = this.labels.yes, p2.addEventListener("click", (m2) => m2.isTrusted && this.answer(true));
      let f2 = s2("button.no");
      f2.textContent = this.labels.stop, f2.addEventListener("click", () => this.answer(false));
      let g2 = s2("button.move");
      g2.textContent = `\u21C4 ${this.labels.move}`, g2.addEventListener("click", () => {
        let m2 = at[(at.indexOf(this.home) + 1) % at.length];
        this.place(m2, true), this.land(m2);
      });
      let w3 = s2("button.less");
      if (w3.innerHTML = G.less, w3.setAttribute("aria-label", this.labels.collapse), w3.title = this.labels.collapse, w3.addEventListener("click", () => this.toggleOpen(false)), this.shell.addEventListener("click", (m2) => {
        if (!(m2.target.closest("button,input,textarea,form,.chat") || this.asking || this.dragged)) {
          if (this.resting) return this.onStart?.();
          this.toggleOpen();
        }
      }), this.shell.addEventListener("keydown", (m2) => {
        if ((m2.key === "Enter" || m2.key === " ") && m2.target === this.shell && !this.asking) {
          if (m2.preventDefault(), this.resting) return this.onStart?.();
          this.toggleOpen();
        }
      }), n.addEventListener("keydown", (m2) => {
        m2.key === "Escape" && this.histOpen ? this.toggleHistory(false) : m2.key === "Escape" && this.open && this.toggleOpen(false);
      }), typeof window < "u" && window.addEventListener("resize", this.onResize), t.draggable !== false && this.dragging(), typeof ResizeObserver == "function") {
        let m2 = false, y3 = new ResizeObserver(() => {
          m2 || (m2 = true, requestAnimationFrame(() => (m2 = false, this.size())));
        });
        for (let b3 of Object.values(this.views)) y3.observe(b3);
        this.ro = y3;
      }
      this.render();
    }
    voice(t) {
      if (t === this.voiceState) return;
      let e = this.voiceState;
      this.voiceState = t, t === "listening" && e !== "listening" && (this.quietSince = performance.now()), t !== "speaking" && this.el.classList.remove("over"), e === "speaking" && t !== "speaking" && this.finishCaption(), t === "speaking" && e !== "speaking" && (this.heardText = ""), (t === "listening" || t === "connecting") && this.announce(this.stateLabel()), this.render();
    }
    say(t, e) {
      this.opts.captions !== false && (t && (this.heardText = ""), this.setCaption(t), e && (this.remember("said", t), this.announce(t), this.captionTimer && clearTimeout(this.captionTimer), this.captionTimer = setTimeout(() => {
        this.captionTimer = null, this.voiceState !== "speaking" && !this.open && (this.setCaption(""), this.render());
      }, co)), this.render());
    }
    hear(t) {
      let e = t.trim();
      if (!e) return;
      this.heardText = e, this.lastYou = e;
      let n = this.el.querySelector(".ftop .fs");
      n.textContent = e, n.lang = rt.test(e) ? "hi" : "", this.setCaption("");
      let s2 = this.el.querySelector(".hx");
      s2.textContent = e, s2.lang = rt.test(e) ? "hi" : "", this.remember("you", e), this.heardTimer && clearTimeout(this.heardTimer), this.heardTimer = setTimeout(() => {
        this.heardTimer = null, this.heardText = "", this.render();
      }, uo), this.render();
    }
    level(t) {
      let e = performance.now();
      if (e - this.levelAt < 66 && Math.abs(t - this.lastLevel) < 0.15) return;
      this.levelAt = e, this.lastLevel = t;
      let n = Math.min(1, Math.max(0, t));
      this.voiceState === "listening" && n > Fn && (this.quietSince = e), this.el.style.setProperty("--b", n.toFixed(2)), this.el.style.setProperty("--lv", String(1 + n * 0.55));
    }
    over(t) {
      if (this.voiceState !== "speaking") return;
      let e = performance.now();
      t > Fn && (this.overAt = e), this.el.classList.toggle("over", e - this.overAt < 450), this.tellState();
    }
    learning(t, e = false) {
      let n = !!this.learn;
      this.learn = t;
      let s2 = this.el;
      if (s2.classList.toggle("learning", !!t), t) {
        let o = t.known > 0;
        s2.classList.toggle("lknown", o);
        let r = [this.labels.learning];
        o && r.push(this.labels.learningPages.replace("{n}", String(Math.min(t.fetched, t.known))).replace("{total}", String(t.known))), t.etaS && t.etaS > 20 && r.push(this.labels.learningLeft.replace("{m}", String(Math.max(1, Math.round(t.etaS / 60))))), s2.querySelector(".lt").textContent = r.join(" \xB7 "), s2.style.setProperty("--lp", `${o ? Math.max(4, Math.min(100, Math.round(100 * t.fetched / t.known))) : 4}%`);
      }
      n && !t && e && (this.remember("step", this.labels.learned), this.showFlash(this.labels.learned, false)), this.render();
    }
    busy(t) {
      if (t && !this.working && (this.run = { started: 0, ended: 0, failed: "", last: "" }), !t && this.working && this.run.started > 0) {
        let e = !!this.run.failed;
        this.showFlash(e ? this.run.failed : this.run.last, e);
      }
      this.working = t, t || (this.stepText = ""), this.render();
    }
    step(t, e = "now") {
      if (e === "now") {
        this.stepText = t, this.run.started++;
        let n = document.createElement("li");
        for (n.className = "now", n.textContent = t, this.stepsEl.append(n); this.stepsEl.children.length > lo; ) this.stepsEl.firstElementChild?.remove();
      } else {
        this.run.ended++, this.run.last = t, e === "failed" && (this.run.failed = t), this.remember(e === "failed" ? "bad" : "step", t);
        let n = T(this.stepsEl.children).reverse().find((s2) => s2.textContent === t && s2.classList.contains("now"));
        n?.classList.remove("now"), e === "failed" && n?.classList.add("bad");
      }
      this.render();
    }
    target(t, e, n) {
      this.targetText = t, this.targetCount = t && e && n && n > 1 ? `${e}/${n}` : "", this.el.querySelector("button.tg").textContent = this.opts.variant === "pill" ? "" : t, this.render();
    }
    finding(t) {
      this.stepText = t, this.render();
    }
    muted(t) {
      this.el.classList.toggle("muted", t), this.muteBtn.innerHTML = `${t ? G.micOff : G.mic}<span>${t ? this.labels.unmute : this.labels.mute}</span>`, this.muteBtn.setAttribute("aria-pressed", String(t)), this.leadBtn.innerHTML = t ? G.micOff : G.mic, this.leadBtn.setAttribute("aria-pressed", String(t)), this.leadBtn.setAttribute("aria-label", t ? this.labels.unmute : this.labels.mute), this.leadBtn.title = t ? this.labels.unmute : this.labels.mute, this.render();
    }
    stopped() {
      this.captionTimer && clearTimeout(this.captionTimer), this.captionTimer = null, this.setCaption(""), this.heardText = "", this.showFlash(this.labels.declined, false), this.render();
    }
    rest(t) {
      this.resting = t, this.el.querySelector(".idl").textContent = this.labels.start, this.el.classList.toggle("on", t || this.shown), t && this.shell.setAttribute("aria-label", this.labels.start), this.render();
    }
    show(t) {
      t !== this.shown && (this.shown = t, this.el.classList.toggle("on", t), this.render());
    }
    ask(t) {
      return this.asking ? Promise.resolve(false) : (this.askText.textContent = t, this.askText.lang = rt.test(t) ? "hi" : "", this.el.classList.add("asking", "on"), this.shown = true, this.announce(`${this.labels.waiting}. ${t}`), new Promise((e) => {
        this.asking = (n) => {
          this.asking = null, this.remember("ask", t, n), this.el.classList.remove("asking"), this.render(), e(n);
        }, this.render(), this.el.querySelector("button.yes").focus({ preventScroll: true });
      }));
    }
    answer(t) {
      this.asking?.(t);
    }
    dodge(t) {
      let e = this.el.getBoundingClientRect();
      if (!!(t.right < e.left || t.left > e.right || t.bottom < e.top - 8 || t.top > e.bottom + 8)) return;
      let s2 = this.home, o = s2 === "left" ? "right" : s2 === "right" ? "left" : s2.startsWith("top") ? s2.replace("top", "bottom") : s2.replace("bottom", "top");
      this.place(o, false);
    }
    sidestep(t, e) {
      let n = parseFloat(this.el.style.getPropertyValue("--sx")) || 0, s2 = this.el.getBoundingClientRect(), o = { left: s2.left - n, right: s2.right - n, top: s2.top, bottom: s2.bottom }, r = yo, a2 = 24, l = 0;
      if (t + a2 > o.left - r && t < o.right + r && e + a2 > o.top - r && e < o.bottom + r) {
        let c = t + a2 + r - o.left, d = t - r - o.right, u3 = typeof innerWidth == "number" ? innerWidth : 1024, h = o.right + c <= u3 - 8, p2 = o.left + d >= 8;
        l = h && p2 ? Math.abs(d) < c ? d : c : h ? c : p2 ? d : 0;
      }
      Math.abs(l - n) > 1 && this.el.style.setProperty("--sx", `${Math.round(l)}px`);
    }
    undodge() {
      this.anchor !== this.home && this.place(this.home, false);
    }
    face(t) {
      this.faceStream = t;
      let e = this.el.querySelector(".fc video");
      t && !this.idleLoop && (this.idleLoop = Ne(e)), t || (this.idleLoop?.destroy(), this.idleLoop = null);
      try {
        e.srcObject !== t && (e.srcObject = t), t && Promise.resolve(e.play?.()).catch(() => {
        });
      } catch {
        this.faceStream = null;
      }
      this.faceStream || (this.faceOn = false), this.render();
    }
    faceExpected(t = true) {
      this.faceComing = t, this.render();
    }
    faceReady(t = true) {
      this.faceOn = t && !!this.faceStream, this.render();
    }
    dispose() {
      this.wordTimer && clearTimeout(this.wordTimer), this.captionTimer && clearTimeout(this.captionTimer), this.flashTimer && clearTimeout(this.flashTimer), this.heardTimer && clearTimeout(this.heardTimer), this.ticker && clearInterval(this.ticker), typeof window < "u" && window.removeEventListener("resize", this.onResize), this.ro?.disconnect(), this.tuckTimer && clearTimeout(this.tuckTimer), this.hoverTimer && clearTimeout(this.hoverTimer);
      for (let t of this.unlisten.splice(0)) t();
      this.magnets(false), this.asking?.(false), this.el.remove();
    }
    history() {
      return this.hist.slice();
    }
    remember(t, e, n) {
      if (this.opts.history === false) return;
      let s2 = e.trim();
      if (!s2) return;
      t !== "page" && !this.hist.length && typeof location < "u" && this.hist.push({ k: "page", text: `${document.title || location.pathname}\0${location.pathname}`, at: Date.now() });
      let o = this.hist[this.hist.length - 1];
      if (!(o && o.k === t && o.text === s2)) {
        for (this.hist.push(n === void 0 ? { k: t, text: s2, at: Date.now() } : { k: t, text: s2, yes: n, at: Date.now() }); this.hist.length > ao; ) this.hist.shift();
        jn(this.hist), this.histOpen || this.el.classList.add("histnew"), t !== "page" && (this.pendingMerge = true), this.paintHistory();
      }
    }
    historyText() {
      let t = (e) => new Date(e).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return this.hist.map((e) => {
        let n = e.k === "page" ? e.text.split("\0")[0] : e.text, s2 = e.k === "page" ? `\u2014 ${n} \u2014` : e.k === "you" ? `${this.labels.you}: ${n}` : e.k === "said" ? `${this.labels.agent}: ${n}` : e.k === "step" ? `\u2713 ${n}` : e.k === "bad" ? `\u2717 ${n}` : `${this.labels.asked}: ${n} \u2014 ${e.yes ? this.labels.yes : this.labels.declined}`;
        return `[${t(e.at)}] ${s2}`;
      }).join(`
`);
    }
    paintHistory() {
      let t = this.hist.map((n) => {
        let s2 = document.createElement("li");
        if (s2.className = n.k, n.k === "page") {
          s2.textContent = n.text.split("\0")[0];
          let o = document.createElement("time"), r = new Date(n.at);
          o.dateTime = r.toISOString(), o.textContent = r.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), s2.append(o);
        } else if (n.k === "ask") {
          let o = document.createElement("b");
          o.textContent = `${this.labels.asked}: `, s2.append(o, document.createTextNode(`${n.text} \u2014 ${n.yes ? this.labels.yes : this.labels.declined}`));
        } else s2.textContent = n.text;
        return rt.test(n.text) && (s2.lang = "hi"), s2;
      });
      this.histList.replaceChildren(...t), this.el.classList.contains("typing") && this.paintChat();
      let e = this.el.classList.contains("hashist");
      this.el.classList.toggle("hashist", this.hist.some((n) => n.k !== "page")), e !== this.el.classList.contains("hashist") && this.size(), this.histOpen && (this.histList.parentElement.scrollTop = this.histList.parentElement.scrollHeight);
    }
    mergeIntoHistory() {
      if (!this.el.classList.contains("hashist") || !this.shown || this.histOpen || typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches || typeof this.el.animate != "function") return;
      let t = this.shell.getBoundingClientRect(), e = this.histBtn.getBoundingClientRect();
      if (!t.width || !e.width) return;
      let n = document.createElement("div");
      n.className = "merge", this.el.append(n);
      let s2 = n.getBoundingClientRect(), o = (p2) => [p2.left + p2.width / 2 - s2.left - v / 2, p2.top + p2.height / 2 - s2.top - v / 2], [r, a2] = o(t), [l, c] = o(e), d = Math.min(4, t.width / v), u3 = Math.min(2, t.height / v), h = n.animate([{ transform: `translate(${r}px,${a2}px) scale(${d * 0.5},${u3 * 0.8})`, opacity: 0 }, { transform: `translate(${r + (l - r) * 0.25}px,${a2 + (c - a2) * 0.25}px) scale(${d * 0.45},${u3 * 0.7})`, opacity: 1, offset: 0.18 }, { transform: `translate(${r + (l - r) * 0.75}px,${c}px) scale(1.25,0.8)`, opacity: 1, offset: 0.7 }, { transform: `translate(${l}px,${c}px) scale(1)`, opacity: 0 }], { duration: 520, easing: "cubic-bezier(.5,0,.3,1)" });
      h.onfinish = () => {
        n.remove(), this.histBtn.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.3,1.4,.5,1)" });
      }, h.oncancel = () => n.remove();
    }
    toggleHistory(t) {
      if (this.histOpen = t ?? !this.histOpen, this.el.classList.toggle("histopen", this.histOpen), this.histBtn.setAttribute("aria-expanded", String(this.histOpen)), this.histOpen) {
        this.el.classList.remove("histnew");
        let e = this.histList.parentElement;
        e.scrollTop = e.scrollHeight;
      }
    }
    stateLabel() {
      return this.asking ? this.labels.waiting : this.working ? this.stepText || this.labels.working : this.el.classList.contains("muted") && (this.voiceState === "listening" || this.voiceState === "off") ? this.labels.muted : this.labels[this.voiceState === "off" ? "listening" : this.voiceState];
    }
    setCaption(t) {
      let e = t.trim();
      this.caption && e.startsWith(this.caption) || (this.shownWords = 0, this.captionAt = performance.now()), this.caption = e;
      let s2 = rt.test(e) ? "hi" : "";
      for (let o of [this.textEl, this.openText]) o.lang = s2;
      if (!e) {
        this.wordTimer && clearTimeout(this.wordTimer), this.wordTimer = null, this.paintCaption();
        return;
      }
      this.paintCaption(), this.wordTimer || this.nextWord();
    }
    nextWord() {
      this.wordTimer = null;
      let t = this.caption.split(/\s+/).filter(Boolean);
      if (this.shownWords >= t.length) return;
      let e = this.voiceState === "speaking" || performance.now() - this.captionAt > go;
      e && (this.shownWords++, this.paintCaption()), this.wordTimer = setTimeout(() => this.nextWord(), e ? mo : 100);
    }
    finishCaption() {
      this.wordTimer && clearTimeout(this.wordTimer), this.wordTimer = null, this.shownWords = Number.MAX_SAFE_INTEGER, this.paintCaption();
    }
    paintCaption() {
      this.paintWords(), this.el.dataset.f === "speak" && this.size();
    }
    paintWords() {
      let t = this.caption.split(/\s+/).filter(Boolean).slice(0, this.shownWords).join(" ");
      this.openText.textContent = t;
      let e = this.opts.variant === "pill" ? po : fo;
      if (t.length <= e) {
        this.textEl.classList.remove("goes-on"), this.textEl.textContent = t;
        return;
      }
      let n = t.slice(-e);
      this.textEl.textContent = n.slice(n.indexOf(" ") + 1), this.textEl.classList.add("goes-on");
    }
    showFlash(t, e) {
      this.flash = { text: t, bad: e }, this.flashTimer && clearTimeout(this.flashTimer), this.flashTimer = setTimeout(() => {
        this.flash = null, this.flashTimer = null, this.render();
      }, ho);
    }
    nudge() {
      let t = this.opts.suggestions ?? [];
      if (!t.length || !this.onText || this.voiceState !== "listening" || this.el.classList.contains("muted")) return false;
      let e = performance.now();
      if (this.quietSince || (this.quietSince = e), e - this.quietSince < bo) return false;
      if (!this.nudgeAt || e - this.nudgeAt > vo) {
        this.nudgeAt = e;
        let n = this.el.querySelector("button.chip");
        n.textContent = t[this.nudgeIdx++ % t.length], n.lang = rt.test(n.textContent) ? "hi" : "";
      }
      return true;
    }
    pick() {
      return this.resting && !this.histOpen ? "idle" : !this.shown && !this.asking ? "hidden" : this.asking ? "ask" : this.open ? "open" : this.flash ? "done" : this.working ? "work" : this.caption && this.voiceState === "speaking" ? "speak" : this.heardText ? "heard" : this.caption && this.captionTimer ? "speak" : !this.learn && this.nudge() ? "nudge" : "listen";
    }
    render() {
      let t = this.el;
      t.dataset.v = this.voiceState, t.classList.toggle("working", this.working), t.classList.toggle("cap", !!this.caption);
      let e = (this.faceOn || this.faceComing) && !this.resting && this.opts.variant !== "pill";
      if (t.classList.toggle("face", e), t.classList.toggle("fready", e && this.faceOn), t.classList.toggle("ftop-on", e && !this.open && !this.asking), t.classList.toggle("fnarrow", e && (typeof innerWidth == "number" ? innerWidth : 1024) < wo), t.classList.toggle("ftop-hint", !this.lastYou), this.lastYou || (t.querySelector(".ftop .fs").textContent = this.labels.tryAsking), this.stateEl.textContent = this.stateLabel(), this.stepEl.textContent = this.opts.variant === "pill" && this.targetText || this.stepText || this.labels.working, this.countEl.textContent = this.targetCount || (this.run.started > 1 ? `${Math.min(this.run.ended + 1, this.run.started)}/${this.run.started}` : ""), this.el.classList.toggle("cantype", !!this.onText && this.opts.typing !== false), this.el.querySelector("button.kbd").style.display = this.onText && this.opts.typing !== false ? "" : "none", this.flash) {
        let s2 = document.createElement("b");
        s2.textContent = this.flash.bad ? this.labels.failed : this.labels.done, this.doneEl.replaceChildren(s2, document.createTextNode(this.flash.text)), this.views.done.classList.toggle("bad", this.flash.bad), this.views.done.querySelector(".ok").textContent = this.flash.bad ? "!" : "\u2713";
      }
      let n = this.pick();
      if (t.classList.toggle("q", !!this.opts.quiet && !this.asking && !this.working && !this.flash && !this.open && !this.histOpen), n !== this.form) {
        let s2 = this.form, o = s2 === "speak" || s2 === "heard" || s2 === "done" || s2 === "ask";
        this.pendingMerge && o && this.mergeIntoHistory(), o && (this.pendingMerge = false), this.form = n, t.dataset.f = n;
        for (let [r, a2] of Object.entries(this.views)) a2.classList.toggle("in", r === n);
      }
      this.shell.setAttribute("aria-expanded", String(this.open)), this.shell.setAttribute("aria-label", `${this.stateLabel()}. ${this.open ? this.labels.collapse : this.labels.expand}`), this.size(), this.tellState();
    }
    tellState() {
      if (!this.onState) return;
      let t = { form: this.form ?? "hidden", voice: this.voiceState, muted: this.el.classList.contains("muted"), over: this.el.classList.contains("over"), bad: !!this.flash?.bad }, e = JSON.stringify(t);
      e !== this.lastState && (this.lastState = e, this.onState(t));
    }
    size() {
      this.sizeShell(), this.tuck();
    }
    sizeShell() {
      let t = this.form, e = this.shell;
      if (!t || t === "hidden") {
        e.style.width = "40px", e.style.height = "40px", e.style.borderRadius = "20px";
        return;
      }
      let n = ro(this.anchor), s2 = n ? 0 : (this.el.classList.contains("hashist") ? 3 : 2) * (v + pt), o = this.el.classList.contains("face") && !this.el.classList.contains("fnarrow") && !n ? 2 * v + pt + pt : 0, r = Math.max(150, (typeof innerWidth == "number" ? innerWidth : 400) - 24 - s2 - o), a2 = this.views[t], l;
      if (this.el.classList.contains("face") && t === "heard") {
        a2.style.width = "max-content";
        let p2 = (a2.offsetWidth || 0) + 10;
        a2.style.width = "", l = Math.min(Math.max(p2, 360 * 0.8), 360 * 1.2);
      } else if (t === "idle" || t === "listen" || t === "done" || t === "work" || t === "heard" || t === "nudge") a2.style.width = "max-content", l = Math.max(t === "work" ? 220 : 150, (a2.offsetWidth || 0) + 10), a2.style.width = "", l = Math.min(l, t === "work" ? 420 : t === "heard" ? this.opts.variant === "pill" ? 540 : 440 : 400);
      else if (t === "speak" && this.el.classList.contains("face")) {
        a2.style.width = "max-content";
        let p2 = (a2.offsetWidth || 0) + 10;
        a2.style.width = "", l = Math.min(Math.max(p2, 360 * 0.8), 360 * 1.2);
      } else l = t === "speak" ? this.opts.variant === "pill" ? 460 : 360 : t === "open" && this.el.classList.contains("typing") ? 420 : 380;
      l = Math.min(l, r), e.style.setProperty("--tw", `${l}px`);
      let d = Math.max(v, a2.offsetHeight || v);
      if (e.style.width = `${l}px`, e.style.height = `${d}px`, e.style.borderRadius = this.opts.variant === "pill" ? `${Math.min(d / 2, 28)}px` : `${E}px`, this.el.classList.contains("face") && !n && this.opts.variant !== "pill") {
        let p2 = this.anchor.startsWith("top"), f2 = `${E}px`, g2 = `${O}px`, w3 = `${P}px`;
        this.anchor.endsWith("-right") ? e.style.borderRadius = p2 ? `${f2} ${w3} ${g2} ${f2}` : `${f2} ${g2} ${w3} ${f2}` : this.anchor.endsWith("-left") && (e.style.borderRadius = p2 ? `${w3} ${f2} ${f2} ${g2}` : `${g2} ${f2} ${f2} ${w3}`);
      }
      let u3 = this.el.classList.contains("hashist");
      if (this.opts.variant === "pill") {
        let p2 = t === "idle", f2 = p2 ? u3 ? 1 : 0 : u3 ? 3 : 2, g2 = this.anchor, w3 = p2 ? g2.endsWith("-left") ? 0 : f2 * v : g2.endsWith("-right") ? f2 * v : g2.endsWith("-left") ? 0 : (f2 - 1) * v, m2 = p2 ? g2.endsWith("-left") ? f2 * v : 0 : g2.endsWith("-right") ? 0 : g2.endsWith("-left") ? f2 * v : v;
        this.el.style.setProperty("--tl", `${w3}px`), this.el.style.setProperty("--tr", `${m2}px`), this.el.style.setProperty("--cx", `${(w3 - m2) / 2}px`);
        return;
      }
      let h = o && (this.anchor === "bottom" || this.anchor === "top") ? o / 2 : 0;
      this.el.style.setProperty("--cx", u3 && !n ? `${(v + pt) / 2 + h}px` : `${h}px`), this.el.style.setProperty("--cy", n ? `${((u3 ? 2 : 1) - 1) * ((v + pt) / 2)}px` : "0px");
    }
    hover(t) {
      if (this.hoverTimer && clearTimeout(this.hoverTimer), this.hoverTimer = null, t) {
        this.hovering = true, this.tuck();
        return;
      }
      this.hoverTimer = setTimeout(() => {
        this.hoverTimer = null, this.hovering = false, this.tuck();
      }, 700);
    }
    tuck() {
      if (!(this.form === "listen" && !this.open && !this.histOpen && !this.hovering && !this.asking && this.opts.variant !== "pill" && !this.opts.docked && !this.el.classList.contains("free") && !this.el.classList.contains("dragging") && !this.el.classList.contains("learning"))) {
        this.tuckTimer && clearTimeout(this.tuckTimer), this.tuckTimer = null, this.el.classList.remove("tuck");
        return;
      }
      if (this.el.classList.contains("tuck") || this.tuckTimer) return;
      let e = [...this.hist].reverse().find((s2) => s2.k === "said")?.text.trim() ?? "", n = /[?？]$/.test(e) ? ko : xo;
      this.tuckTimer = setTimeout(() => {
        if (this.tuckTimer = null, this.form !== "listen" || this.open || this.hovering) return;
        this.el.classList.add("tuck");
        let s2 = false;
        try {
          s2 = localStorage.getItem(Vn) === "1", s2 || localStorage.setItem(Vn, "1");
        } catch {
          s2 = true;
        }
        s2 || (this.el.classList.add("tuckhint"), setTimeout(() => this.el.classList.remove("tuckhint"), To));
      }, n);
    }
    paintChat() {
      let t = this.el.querySelector(".chat");
      if (!t) return;
      t.dataset.empty = this.labels.typePlaceholder;
      let e = [];
      for (let s2 of this.hist) {
        let o = document.createElement("div");
        s2.k === "page" ? (o.className = "pg", o.textContent = s2.text.split("\0")[0]) : s2.k === "you" || s2.k === "said" ? (o.className = `m ${s2.k === "you" ? "you" : "her"}`, o.textContent = s2.text) : s2.k === "ask" ? (o.className = "m her", o.textContent = `${s2.text} \u2014 ${s2.yes ? this.labels.yes : this.labels.declined}`) : (o.className = "note", o.textContent = `${s2.k === "bad" ? "!" : "\u2713"} ${s2.text}`), rt.test(s2.text) && (o.lang = "hi"), e.push(o);
      }
      let n = [...this.hist].reverse().find((s2) => s2.k === "said")?.text ?? "";
      if (this.caption && this.voiceState === "speaking" && !n.endsWith(this.caption.trim())) {
        let s2 = document.createElement("div");
        s2.className = "m her now", s2.textContent = this.caption, e.push(s2);
      }
      t.replaceChildren(...e), t.scrollTop = t.scrollHeight;
    }
    toggleOpen(t) {
      this.open = t ?? !this.open, this.open && (this.openText.textContent = this.caption), this.render();
    }
    place(t, e) {
      this.anchor = t, e && (this.home = t, this.el.classList.remove("free"), Lo(this.posKey, { a: t })), e || this.el.classList.toggle("free", t === this.home && !!this.el.style.getPropertyValue("--fx")), this.el.dataset.a = t, this.size();
    }
    drop(t, e) {
      let n = zn(t, e, innerWidth, innerHeight);
      this.el.classList.remove("free"), this.el.style.removeProperty("--fx"), this.el.style.removeProperty("--fy"), this.place(n, true), this.land(n);
    }
    land(t) {
      let [e, n] = Ue[t];
      typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches || (this.el.classList.add("dragging"), this.el.style.setProperty("--dx", `${Math.sign(e - 0.5) * 320}px`), this.el.style.setProperty("--dy", `${Math.sign(n - 0.5) * 240}px`), this.el.offsetWidth, this.el.classList.remove("dragging"), this.el.style.setProperty("--dx", "0px"), this.el.style.setProperty("--dy", "0px"));
    }
    magnets(t, e = 0, n = 0) {
      let s2 = this.mags;
      if (!t) {
        s2?.remove(), this.mags = null;
        return;
      }
      if (!s2) {
        s2 = document.createElement("div"), s2.className = "mags", s2.setAttribute("aria-hidden", "true");
        for (let r of at) {
          let a2 = document.createElement("i");
          a2.dataset.m = r;
          let [l, c] = Ue[r];
          a2.style.left = `${l * 100}%`, a2.style.top = `${c * 100}%`, s2.append(a2);
        }
        (this.el.parentNode ?? this.el).insertBefore(s2, this.el), this.mags = s2;
      }
      let o = zn(e, n, innerWidth, innerHeight);
      for (let r of T(s2.children)) r.classList.toggle("near", r.dataset.m === o);
    }
    announce(t) {
      this.live.textContent = "", setTimeout(() => this.live.textContent = t, 50);
    }
    dragging() {
      let t = this.shell, e = null, n = false;
      t.addEventListener("pointerdown", (r) => {
        r.target.closest("button,input,textarea,form,.chat") || r.button !== 0 || (r.preventDefault(), e = { x: r.clientX, y: r.clientY, id: r.pointerId }, n = false, this.dragged = false);
      });
      let s2 = (r) => {
        if (!e || r.pointerId !== e.id) return;
        let a2 = r.clientX - e.x, l = r.clientY - e.y;
        !n && Math.hypot(a2, l) < 6 || (n || (n = true, this.dragged = true, t.setPointerCapture(r.pointerId), this.el.classList.add("dragging")), this.el.style.setProperty("--dx", `${a2}px`), this.el.style.setProperty("--dy", `${l}px`), this.magnets(true, r.clientX, r.clientY));
      }, o = (r) => {
        !e || r.pointerId !== e.id || (e = null, n && (this.magnets(false), this.el.classList.remove("dragging"), this.el.style.setProperty("--dx", "0px"), this.el.style.setProperty("--dy", "0px"), this.drop(r.clientX, r.clientY), setTimeout(() => this.dragged = false, 0)));
      };
      window.addEventListener("pointermove", s2), window.addEventListener("pointerup", o), window.addEventListener("pointercancel", o), this.unlisten.push(() => {
        window.removeEventListener("pointermove", s2), window.removeEventListener("pointerup", o), window.removeEventListener("pointercancel", o);
      });
    }
  };
  async function Ao(i) {
    try {
      return await navigator.clipboard.writeText(i), true;
    } catch {
      try {
        let t = document.createElement("textarea");
        t.value = i, t.style.cssText = "position:fixed;opacity:0;left:-9999px", document.body.appendChild(t), t.select();
        let e = document.execCommand("copy");
        return t.remove(), e;
      } catch {
        return false;
      }
    }
  }
  var ti = { guiding: "Assistant is guiding you", present: "Assistant is with you", finding: "Finding \u201C{name}\u201D\u2026", stop: "Stop", carryOn: "Carry on?", waiting: "Go ahead, I'll wait", yes: "Yes", confirm: "Press Yes to go ahead: \u201C{name}\u201D", thinking: "Thinking\u2026", muted: "You\u2019re muted", done: "Done", failed: "That didn\u2019t work", mute: "Mute", unmute: "Unmute" };
  function Jn(i, t) {
    if (typeof i == "string" && i.trim().endsWith("%")) return parseFloat(i) / 100 * t;
    let e = typeof i == "number" ? i : parseFloat(i);
    return Number.isFinite(e) ? e < 0 ? t + e : e : t / 2;
  }
  var Be = "voxio:cursor";
  var Co = 6e4;
  function _o(i) {
    try {
      sessionStorage.setItem(Be, JSON.stringify(i));
    } catch {
    }
  }
  function Ro(i) {
    try {
      let t = JSON.parse(sessionStorage.getItem(Be) ?? "null");
      return t && typeof t.x == "number" && typeof t.y == "number" && i - t.at < Co ? t : null;
    } catch {
      return null;
    }
  }
  function Fe() {
    try {
      sessionStorage.removeItem(Be);
    } catch {
    }
  }
  function Qn(i) {
    let t = (i.getAttribute("aria-label") ?? i.textContent ?? "").replace(/\s+/g, " ").trim();
    return t && t.length <= 60 ? t : void 0;
  }
  var Ho = `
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
` + Xn;
  var Io = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="var(--cc)" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var se = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var Zn = (i) => new Promise((t) => setTimeout(t, i));
  var $o = 2e3;
  function At(i) {
    let t = i.getBoundingClientRect(), e = t.left, n = t.top, s2 = i.ownerDocument.defaultView;
    for (; s2 && s2 !== window && s2.frameElement; ) {
      let o = s2.frameElement.getBoundingClientRect();
      e += o.left, n += o.top, s2 = s2.frameElement.ownerDocument.defaultView;
    }
    return new DOMRect(e, n, t.width, t.height);
  }
  function Po(i) {
    if (i.voice === "reconnecting" && i.form !== "ask") return "lost";
    switch (i.form) {
      case "hidden":
        return "off";
      case "ask":
        return "ask";
      case "work":
        return "work";
      case "done":
        return i.bad ? "bad" : "done";
      case "heard":
        return "you";
      case "speak":
        return i.over ? "over" : "speak";
    }
    return i.voice === "reconnecting" ? "lost" : i.voice === "connecting" || i.voice === "resuming" || i.voice === "thinking" ? "wait" : i.voice === "speaking" ? i.over ? "over" : "speak" : i.voice === "off" ? "off" : i.muted ? "muted" : "listen";
  }
  var ft = class {
    constructor(t, e) {
      this.options = t;
      this.onStop = e;
      this.ringTarget = null;
      this.ringTimer = null;
      this.frame = 0;
      this.cursorAt = null;
      this.cursorFrame = 0;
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
      this.lastEl = null;
      this.lanes = [];
      this.island = null;
      this.labels = { ...ti, ...t.labels }, this.host = document.createElement("voxio-overlay"), this.host.setAttribute("data-voxio-ignore", ""), this.root = this.host.attachShadow({ mode: "open" });
      let n = document.createElement("style");
      n.textContent = Ho;
      let s2 = document.createElement("div");
      this.layer = s2, s2.className = "layer", t.color && s2.style.setProperty("--c", t.color), t.cursorColor && s2.style.setProperty("--cursor", t.cursorColor), this.cursorEl = document.createElement("div"), this.cursorEl.className = "cursor", this.cursorEl.innerHTML = Io, this.ringEl = document.createElement("div"), this.ringEl.className = "ring", this.bar = document.createElement("div"), this.bar.className = "bar", this.bar.setAttribute("role", "status"), this.bar.setAttribute("aria-live", "polite");
      let o = document.createElement("span");
      o.className = "dot", this.textEl = document.createElement("span"), this.textEl.className = "text";
      let r = document.createElement("span");
      r.className = "ok", r.setAttribute("aria-hidden", "true"), this.subEl = document.createElement("span"), this.subEl.className = "sub", this.cntEl = document.createElement("span"), this.cntEl.className = "cnt", this.bar.append(o, r, this.textEl, this.subEl, this.cntEl);
      let a2 = t.indicator ?? "island";
      if (a2 !== "none" && (this.island = new Lt({ ...t.island, anchor: a2 === "glow" ? "top" : t.position ?? "bottom", ...a2 === "pill" || a2 === "glow" ? { variant: "pill" } : {}, ...a2 === "glow" ? { docked: true } : {} }), this.island.onStop = () => e(), this.island.onTarget = () => this.lastEl?.scrollIntoView?.({ behavior: "smooth", block: "center" })), this.bar.style.display = "none", this.glowEl = a2 === "glow" ? document.createElement("div") : null, this.glowEl) {
        this.glowEl.className = "glow", this.glowEl.innerHTML = '<div class="haze"></div><div class="edge"><i></i></div>';
        let l = this.glowEl;
        this.island && (this.island.onState = (c) => l.dataset.g = Po(c));
      }
      this.shieldEl = document.createElement("div"), this.shieldEl.className = "shield", s2.append(this.shieldEl, ...this.glowEl ? [this.glowEl] : [], this.ringEl, this.cursorEl, this.bar, ...this.island ? [this.island.el] : []), this.root.append(n, s2), document.documentElement.appendChild(this.host), this.showButtons(false), this.paint("present"), this.restoreCursor();
    }
    restoreCursor() {
      if (this.options.cursor === false) return;
      let t = Ro(Date.now());
      if (!t) return;
      let { x: e, y: n } = t;
      if (t.label) {
        let s2 = T(document.querySelectorAll("a,button,[role=button],[role=link],[role=tab]")).find((o) => Qn(o) === t.label && o.getBoundingClientRect().width > 0);
        if (s2) {
          let o = s2.getBoundingClientRect();
          e = Math.min(o.left + Math.min(o.width / 2, 40), innerWidth - 24), n = Math.min(o.top + Math.min(o.height / 2, 20), innerHeight - 24);
        }
      }
      this.cursorEl.style.transition = "none", this.cursorEl.style.transform = `translate(${e}px,${n}px)`, this.cursorEl.classList.add("on", "parked"), this.cursorAt = { x: e, y: n };
    }
    paint(t) {
      let e = this.options.stateColors ?? {}, n = t === "present" ? e.present ?? "#22c55e" : t === "asking" ? e.asking ?? "#f59e0b" : e.guiding ?? "var(--c)";
      this.layer.style.setProperty("--s", n);
    }
    busy(t) {
      let e = this.working;
      this.working = t, t && !e && (this.pRun = { started: 0, ended: 0, failed: "", last: "" }), !this.asking && (!t && !this.onCall ? this.hideCursor() : !t && this.options.cursorRest === "home" && this.cursorAt && this.goHome(), this.cursorEl.classList.toggle("parked", !t), this.island?.busy(t), !t && e && this.pRun.started > 0 && this.pRun.ended > 0 && this.pillFlash(this.pRun.failed || this.pRun.last, !!this.pRun.failed), t || (this.pStep = ""), this.render());
    }
    home() {
      let t = this.options.cursorHome ?? "bar", e = (s2) => {
        if (!s2) return null;
        let o = s2.getBoundingClientRect();
        return o.width || o.height ? { x: o.left + o.width / 2, y: o.top + o.height / 2 } : null;
      }, n = null;
      if (t === "widget") n = e(document.querySelector("voxio-voice-button, voxio-session"));
      else if (typeof t == "object" && "element" in t) {
        let s2 = null;
        try {
          s2 = typeof t.element == "string" ? document.querySelector(t.element) : t.element;
        } catch {
          s2 = null;
        }
        let o = e(s2);
        n = o ? { x: o.x + (t.offsetX ?? 0), y: o.y + (t.offsetY ?? 0) } : null;
      } else typeof t == "object" && (n = { x: Jn(t.x, innerWidth), y: Jn(t.y, innerHeight) });
      return n ?? (n = e(this.bar) ?? { x: innerWidth / 2, y: innerHeight - 80 }), { x: Math.max(0, Math.min(n.x, innerWidth - 24)), y: Math.max(0, Math.min(n.y, innerHeight - 24)) };
    }
    async pointLane(t, e) {
      if (this.lastEl = e, this.options.cursor === false || typeof document > "u") return;
      let n = this.lanes[t];
      n || (n = this.cursorEl.cloneNode(true), n.classList.remove("parked"), n.classList.add("lane"), this.cursorEl.after(n), this.lanes[t] = n);
      let s2 = At(e), o = Math.min(s2.left + Math.min(s2.width / 2, 40), innerWidth - 24), r = Math.min(s2.top + Math.min(s2.height / 2, 20), innerHeight - 24), a2 = this.cursorAt ?? this.home(), l = !se();
      n.style.transition = "none", n.style.transform = `translate(${a2.x}px,${a2.y}px)`, n.classList.add("on"), n.offsetWidth, n.style.transition = l ? "" : "none", n.style.transform = `translate(${o}px,${r}px)`, await Zn(l ? 650 : 100);
    }
    clearLanes() {
      let t = this.lanes;
      this.lanes = [];
      for (let e of t.filter(Boolean)) e.classList.remove("on"), setTimeout(() => e.remove(), 300);
    }
    goHome() {
      let { x: t, y: e } = this.home();
      this.cursorEl.style.transition = se() ? "none" : "", this.cursorEl.style.transform = `translate(${t}px,${e}px)`, this.cursorAt = { x: t, y: e }, this.island?.sidestep(t, e);
    }
    waiting(t) {
      this.asking || !this.bar.classList.contains("on") || (this.island?.finding(t ? this.labels.waiting : ""), t ? (this.textEl.textContent = this.labels.waiting, this.paint("asking")) : this.render());
    }
    present(t) {
      this.onCall !== t && (this.onCall = t, !t && !this.working && this.hideCursor(), this.asking || this.render());
    }
    hideCursor() {
      this.cursorEl.classList.remove("on", "parked"), this.cursorAt = null, this.island?.sidestep(-1e4, -1e4);
    }
    render() {
      let t = this.working;
      this.shieldEl.classList.toggle("on", t && !!this.options.lockWhileWorking), this.paint(t ? "guiding" : "present"), this.glowEl && !this.island && (this.glowEl.dataset.g = t ? "work" : this.onCall ? "listen" : "off"), this.bar.classList.toggle("on", t || this.onCall), this.bar.classList.toggle("active", t), this.bar.classList.toggle("idle", !t), this.bar.dataset.state = t ? "guiding" : this.onCall ? "present" : "off", this.bar.dataset.v = this.pv, this.bar.classList.toggle("muted", this.pMuted);
      let e = !t && this.pFlash;
      this.bar.classList.toggle("flash", !!e), this.bar.classList.toggle("bad", !!e && e.bad), e && (this.bar.querySelector(".ok").textContent = e.bad ? "!" : "\u2713"), this.textEl.textContent = t ? this.labels.guiding : e ? `${e.bad ? this.labels.failed : this.labels.done}: ${e.text}` : this.pCaption && (this.pv === "speaking" || this.pCaptionTimer) ? this.pCaption : this.pv === "thinking" ? this.labels.thinking : this.pMuted && this.pv !== "speaking" ? this.labels.muted : this.labels.present, this.textEl.lang = /[ऀ-ॿ]/.test(this.textEl.textContent) ? "hi" : "", this.subEl.textContent = t && this.pStep ? this.pStep : "", this.cntEl.textContent = t && this.pRun.started > 1 ? `${Math.min(this.pRun.ended + 1, this.pRun.started)}/${this.pRun.started}` : "", this.springWidth(), this.island?.show(t || this.onCall), t && this.showButtons(false);
    }
    finding(t) {
      this.asking || this.working && (this.textEl.textContent = t ? this.labels.finding.replace("{name}", t) : this.labels.guiding, this.subEl.textContent = t ? "" : this.pStep, t && this.island?.finding(this.labels.finding.replace("{name}", t)));
    }
    async point(t) {
      if (this.lastEl = t, this.options.cursor === false) return;
      let e = At(t), n = Math.min(e.left + Math.min(e.width / 2, 40), innerWidth - 24), s2 = Math.min(e.top + Math.min(e.height / 2, 20), innerHeight - 24), o = this.cursorAt ?? this.home(), r = !se();
      this.cursorEl.style.transition = "none", this.cursorEl.style.transform = `translate(${o.x}px,${o.y}px)`, this.cursorEl.classList.add("on"), this.cursorEl.classList.remove("parked"), this.cursorEl.offsetWidth, this.cursorEl.style.transition = r ? "" : "none", this.cursorEl.style.transform = `translate(${n}px,${s2}px)`, this.cursorAt = { x: n, y: s2 }, _o({ x: n, y: s2, label: Qn(t), at: Date.now() }), this.island?.sidestep(n, s2), this.followCursor(t), await Zn(r ? 650 : 100);
    }
    followCursor(t) {
      if (this.cursorFrame && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(this.cursorFrame), typeof requestAnimationFrame != "function") return;
      let e = performance.now(), n = () => {
        if (this.lastEl !== t || !this.cursorAt || !t.isConnected) return;
        let s2 = At(t), o = Math.min(s2.left + Math.min(s2.width / 2, 40), innerWidth - 24), r = Math.min(s2.top + Math.min(s2.height / 2, 20), innerHeight - 24);
        (Math.abs(o - this.cursorAt.x) > 1 || Math.abs(r - this.cursorAt.y) > 1) && (this.cursorEl.style.transform = `translate(${o}px,${r}px)`, this.cursorAt = { x: o, y: r }, this.island?.sidestep(o, r), e = performance.now()), performance.now() - e < $o && (this.cursorFrame = requestAnimationFrame(n));
      };
      this.cursorFrame = requestAnimationFrame(n);
    }
    ripple() {
      if (this.options.cursor === false || !this.cursorAt || se()) return;
      let t = document.createElement("div");
      t.className = "ripple", t.style.left = `${this.cursorAt.x}px`, t.style.top = `${this.cursorAt.y}px`, this.cursorEl.before(t), setTimeout(() => t.remove(), 600);
    }
    ring(t, e) {
      this.ringTarget = t, this.ringEl.classList.add("on"), this.ringTimer && clearTimeout(this.ringTimer), this.ringTimer = e >= 0 ? setTimeout(() => this.unring(), e) : null;
      let n = () => {
        if (!this.ringTarget) return;
        let s2 = At(this.ringTarget), o = 4;
        Object.assign(this.ringEl.style, { left: `${s2.left - o}px`, top: `${s2.top - o}px`, width: `${s2.width + o * 2}px`, height: `${s2.height + o * 2}px` }), this.frame = typeof requestAnimationFrame == "function" ? requestAnimationFrame(n) : 0;
      };
      this.frame && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(this.frame), n(), this.island?.dodge(At(t));
    }
    async confirm(t, e = 3e4) {
      if (this.asking) return false;
      let n = setTimeout(() => this.asking?.("stop"), e), s2 = await this.ask(this.labels.confirm.replace("{name}", t));
      return clearTimeout(n), s2 === "carry";
    }
    ask(t) {
      if (this.asking) return new Promise(() => {
      });
      if (this.island) {
        let e = this.island;
        return new Promise((n) => {
          this.asking = (s2) => {
            this.asking = null, e.answer(s2 === "carry"), this.render(), n(s2);
          }, e.ask(t ?? this.labels.carryOn).then((s2) => this.asking?.(s2 ? "carry" : "stop"));
        });
      }
      return this.bar.classList.add("on", "active"), this.bar.classList.remove("idle"), this.paint("asking"), this.glowEl && (this.glowEl.dataset.g = "ask"), this.textEl.textContent = t ?? this.labels.carryOn, this.subEl.textContent = "", this.cntEl.textContent = "", this.bar.dataset.state = "asking", this.bar.classList.remove("flash", "bad"), this.showButtons(true), this.springWidth(), new Promise((e) => {
        this.asking = (n) => {
          this.asking = null, this.showButtons(false), this.render(), e(n);
        };
      });
    }
    voice(t) {
      this.island?.voice(t), t !== this.pv && (t === "speaking" && this.pv !== "speaking" && (this.pCaption = ""), this.pv = t, this.asking || this.render());
    }
    say(t, e) {
      this.island?.say(t, e), !(this.island || this.options.island?.captions === false) && (this.pCaption = t.trim(), e && (this.pCaptionTimer && clearTimeout(this.pCaptionTimer), this.pCaptionTimer = setTimeout(() => {
        this.pCaptionTimer = null, this.pv !== "speaking" && (this.pCaption = ""), this.asking || this.render();
      }, 4e3)), this.asking || this.render());
    }
    target(t, e, n) {
      this.island?.target(t, e, n);
    }
    over(t) {
      this.island?.over(t);
    }
    set onText(t) {
      this.island && (this.island.onText = t);
    }
    learning(t, e = false) {
      this.island?.learning(t, e);
    }
    stopped() {
      this.island?.stopped();
    }
    rest(t, e) {
      this.island && (this.island.onStart = e ?? null, this.island.rest(t));
    }
    hear(t) {
      this.island?.hear(t);
    }
    face(t) {
      this.island?.face(t);
    }
    faceExpected(t = true) {
      this.island?.faceExpected(t);
    }
    faceReady(t = true) {
      this.island?.faceReady(t);
    }
    level(t) {
      this.island?.level(t), this.glowEl?.style.setProperty("--gl", String(Math.min(1, Math.max(0, t)))), this.island || this.bar.style.setProperty("--lv", String(1 + Math.min(1, Math.max(0, t)) * 0.9));
    }
    step(t, e = "now") {
      this.island?.step(t, e), e === "now" ? (this.pStep = t, this.pRun.started++) : (this.pRun.ended++, this.pRun.last = t, e === "failed" && (this.pRun.failed = t)), !this.asking && this.working && this.render();
    }
    muted(t) {
      this.island?.muted(t), this.pMuted = t, this.paintMute(), this.asking || this.render();
    }
    set onMute(t) {
      if (this.island && (this.island.onMute = t), this.muteFn = t, t && !this.island && !this.pillMute) {
        let e = document.createElement("button");
        e.type = "button", e.className = "pmute", e.addEventListener("click", () => this.muteFn?.()), this.pillMute = e, this.bar.append(e), this.paintMute(), this.render();
      }
    }
    paintMute() {
      let t = this.pillMute;
      if (!t) return;
      let e = this.pMuted;
      t.innerHTML = e ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M19 11a7 7 0 0 1-1.1 3.8M5 11a7 7 0 0 0 10.7 6M12 18v3"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', t.setAttribute("aria-pressed", String(e)), t.setAttribute("aria-label", e ? this.labels.unmute : this.labels.mute), t.title = e ? this.labels.unmute : this.labels.mute;
    }
    pillFlash(t, e) {
      this.pFlash = { text: t, bad: e }, this.pFlashTimer && clearTimeout(this.pFlashTimer), this.pFlashTimer = setTimeout(() => {
        this.pFlash = null, this.pFlashTimer = null, this.asking || this.render();
      }, 1800);
    }
    springWidth() {
      let t = this.bar;
      if (this.island || t.style.display === "none") return;
      let e = t.offsetWidth;
      t.style.width = "";
      let n = t.offsetWidth;
      !e || !n || e === n || (t.style.width = `${e}px`, t.offsetWidth, t.style.width = `${n}px`);
    }
    contains(t) {
      return typeof t.composedPath == "function" && t.composedPath().includes(this.host);
    }
    dispose() {
      this.unring(), this.asking?.("stop"), this.island?.dispose(), this.pCaptionTimer && clearTimeout(this.pCaptionTimer), this.pFlashTimer && clearTimeout(this.pFlashTimer), this.host.remove();
    }
    unring() {
      this.ringTarget = null, this.island?.undodge(), this.ringEl.classList.remove("on"), this.frame && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(this.frame), this.frame = 0;
    }
    showButtons(t) {
      if (this.bar.querySelectorAll("button:not(.pmute)").forEach((n) => n.remove()), t) {
        let n = document.createElement("button");
        n.textContent = this.labels.yes, n.addEventListener("click", (s2) => {
          s2.isTrusted && this.asking?.("carry");
        }), this.bar.append(n);
      }
      let e = document.createElement("button");
      e.className = t ? "ghost" : "", e.textContent = this.labels.stop, e.addEventListener("click", () => {
        this.asking ? this.asking("stop") : this.onStop();
      }), this.bar.append(e);
    }
  };
  ft.llm = "WebActionOverlay: shadow-DOM layer on <html> (max z-index, no pointer events except its buttons) with the agent cursor (glides to the target, ripple on click), a highlight ring that follows scroll, and a bar 'Assistant is guiding you \xB7 Stop' plus a 'Carry on?' prompt. busy(on), finding(name), point(el), ring(el, ms), ripple(), ask(), contains(event). Created by WebActionRunner when webActions.overlay isn't false. Related: WebActionRunner.";
  var ei = 320;
  var Oo = 1500;
  var Do = { pointerdown: "click", wheel: "scroll", keydown: "key", touchstart: "touch" };
  var ni = /* @__PURE__ */ new Set(["fill_field", "highlight", "focus"]);
  var ii = ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "dblclick", "contextmenu", "keydown", "keypress", "touchstart", "touchmove", "wheel"];
  var Wo = 1200;
  var No = 1e3;
  var qo = 4e3;
  var Uo = 4e3;
  var Bo = 8e3;
  var Fo = 300;
  var Vo = 2e3;
  var Ko = 900;
  var mt = class {
    constructor(t, e, n, s2, o, r) {
      this.options = t;
      this.sendAck = e;
      this.onResult = n;
      this.pageLoad = s2;
      this.onStopped = o;
      this.quiet = r;
      this.queue = [];
      this.turn = null;
      this.running = false;
      this.heardSpeech = false;
      this.lastLoud = -1 / 0;
      this.holdTimer = null;
      this.disposed = false;
      this.lastPath = typeof location < "u" ? location.pathname : "";
      this.overlay = null;
      this.current = null;
      this.stoppedId = null;
      this.paused = false;
      this.yieldTimer = null;
      this.yieldSince = 0;
      this.currentAction = null;
      this.target = null;
      this.visibilityCheck = null;
      this.onUserInput = (t2) => this.userInput(t2);
      this.metered = false;
      this.onGuard = (t2) => this.guard(t2);
      this.voiceTimer = null;
      this.shownVoice = "off";
      var a2;
      if (this.handlers = { ...We, navigate: De(t.allowedOrigins), ...t.handlers }, (a2 = this.handlers).group ?? (a2.group = (l, c) => this.runGroup(l, c)), jo(), t.overlay !== false && typeof document < "u" && typeof document.documentElement?.attachShadow == "function") try {
        this.overlay = new ft({ cursor: t.cursor, labels: t.labels, color: t.color, cursorColor: t.cursorColor, indicator: t.indicator, position: t.position, island: t.island, stateColors: t.stateColors, lockWhileWorking: this.inputOptions.mode === "isolated" && !!this.inputOptions.fullControl, cursorHome: t.cursorHome, cursorRest: t.cursorRest }, () => this.stop());
      } catch {
        this.overlay = null;
      }
      if (typeof window < "u") {
        for (let l of ["wheel", "pointerdown", "keydown", "touchstart"]) window.addEventListener(l, this.onUserInput, { capture: true, passive: true });
        if (this.inputOptions.mode === "isolated") for (let l of ii) window.addEventListener(l, this.onGuard, { capture: true, passive: false });
      }
    }
    guard(t) {
      let e = this.queue.length > 0 || this.running && this.current !== this.stoppedId;
      if (!t.isTrusted || this.disposed || !e || this.overlay?.contains(t)) return;
      let n = !!this.inputOptions.fullControl;
      if (n && t.type === "keydown" && t.key === "Escape") {
        this.stop();
        return;
      }
      let s2 = t.type === "keydown" && !!this.target && document.activeElement instanceof Element && this.target.contains(document.activeElement);
      (n || this.isOnTarget(t) || s2) && (t.cancelable && t.preventDefault(), t.stopImmediatePropagation());
    }
    stop() {
      this.queue = [], this.clearHold(), this.clearYield(), this.paused = false, this.current && this.current !== this.stoppedId && (this.stoppedId = this.current, this.sendAck({ type: "web_action_ack", id: this.current, status: "error", reason: "stopped" })), this.overlay?.busy(false), this.onStopped?.();
    }
    userInput(t) {
      if (!t.isTrusted || !this.overlay || this.disposed || !this.queue.length && !this.running || this.overlay.contains(t)) return;
      let e = this.inputOptions, n = Do[t.type];
      if (!n || e.events && !e.events.includes(n) || e.ignoreInside && t.target instanceof Element && zo(t.target, e.ignoreInside)) return;
      let s2 = this.isOnTarget(t), o = e.mode ?? "wait";
      if (e.decide) try {
        o = e.decide(t, { kind: n, running: this.running ? this.currentAction : null, queued: this.queue.length, onTarget: s2, targetVisible: this.targetVisible() }) ?? o;
      } catch {
      }
      if (o !== "isolated") {
        if (o === "focused" || o === "hard-focused") if (s2 && n !== "scroll") o = "ask";
        else return o === "focused" && n === "scroll" ? this.checkVisibleAfterScroll(e) : void 0;
        if (o !== "ignore") {
          if (o === "stop") return this.stop();
          if (o === "wait") return this.yieldTo(e);
          this.paused || (this.paused = true, this.clearHold(), this.overlay.ask().then((r) => {
            if (r === "stop") return this.stop();
            this.paused = false, this.overlay?.busy(this.queue.length > 0 || this.running), this.queue.length && !this.running && this.drain();
          }));
        }
      }
    }
    isOnTarget(t) {
      let e = this.target;
      return !e || !e.isConnected ? false : (typeof t.composedPath == "function" ? t.composedPath() : [t.target]).includes(e) || t.target instanceof Node && e.contains(t.target);
    }
    targetVisible() {
      let t = this.target;
      if (!t || !t.isConnected || typeof innerHeight != "number") return true;
      let e = t.getBoundingClientRect();
      return !e.width && !e.height ? true : e.bottom > 0 && e.right > 0 && e.top < innerHeight && e.left < innerWidth;
    }
    checkVisibleAfterScroll(t) {
      this.visibilityCheck && clearTimeout(this.visibilityCheck), this.visibilityCheck = setTimeout(() => {
        this.visibilityCheck = null, !(this.disposed || !this.queue.length && !this.running) && (this.targetVisible() ? this.yieldTimer && this.resumeNow() : this.yieldTo(t));
      }, 120);
    }
    resumeNow() {
      this.yieldTimer && clearTimeout(this.yieldTimer), this.yieldTimer = null, this.paused = false, this.overlay?.waiting(false), this.overlay?.busy(this.queue.length > 0 || this.running), this.queue.length && !this.running && this.drain();
    }
    async runGroup(t, e) {
      let n = (Array.isArray(t.actions) ? t.actions : []).filter((h) => !!h && typeof h == "object" && typeof h.action == "string" && h.action !== "group");
      if (!n.length) return { status: "error", reason: "not_found", detail: "empty group" };
      let s2 = n.map(() => null), o = 0;
      for (; o < n.length && !(e.actionId && this.stoppedId === e.actionId); ) if (t.parallel && ni.has(n[o].action)) {
        let h = o;
        for (; h < n.length && ni.has(n[h].action); ) h++;
        let p2 = n.slice(o, h);
        this.overlay?.target(p2.map((g2) => (g2.target ?? "").toString().trim()).filter(Boolean).join(", "), h, n.length), (await Promise.all(p2.map((g2, w3) => ot(g2, w3 === 0 ? e : { ...e, show: this.laneShow(w3) }, this.handlers)))).forEach((g2, w3) => s2[o + w3] = g2), this.overlay?.clearLanes(), o = h;
      } else {
        this.overlay?.target(Go(n[o]), o + 1, n.length);
        let h = await ot(n[o], e, this.handlers);
        if (s2[o] = h, o++, h.navigating) break;
      }
      this.overlay?.target("");
      let r = s2.some((h) => h?.navigating), a2 = (h) => `${h.action} '${h.target ?? h.url ?? ""}'`, l = s2.flatMap((h, p2) => h && h.status !== "ok" ? [{ r: h, k: p2 }] : []), c = s2.flatMap((h, p2) => h ? [] : [p2]);
      if (!l.length && !c.length) return r ? { status: "ok", navigating: true } : { status: "ok" };
      let d = l[0], u3 = [...l.map(({ r: h, k: p2 }) => `#${p2 + 1} ${a2(n[p2])} failed: ${h.reason ?? h.status}`), ...c.length ? [`not run: ${c.map((h) => `#${h + 1} ${a2(n[h])}`).join(", ")}`] : []].join("; ");
      return d ? { status: "error", reason: d.r.reason ?? "not_found", ...d.r.candidates ? { candidates: d.r.candidates } : {}, detail: u3, ...r ? { navigating: true } : {} } : { status: "ok", detail: u3, ...r ? { navigating: true } : {} };
    }
    laneShow(t) {
      return async (e) => {
        try {
          this.options.onTarget?.(e);
        } catch {
        }
        await this.overlay?.pointLane(t, e);
      };
    }
    get inputOptions() {
      let t = this.options.onUserInput;
      return typeof t == "string" ? { mode: t } : t ?? {};
    }
    yieldTo(t) {
      let e = Date.now();
      this.yieldTimer || (this.yieldSince = e), this.paused = true, this.clearHold(), this.overlay?.waiting(true), this.yieldTimer && clearTimeout(this.yieldTimer);
      let n = Math.max(0, t.waitMs ?? Oo);
      typeof t.maxWaitMs == "number" && (n = Math.max(0, Math.min(n, this.yieldSince + t.maxWaitMs - e))), this.yieldTimer = setTimeout(() => {
        this.yieldTimer = null, this.resumeNow();
      }, n);
    }
    clearYield() {
      this.yieldTimer && clearTimeout(this.yieldTimer), this.yieldTimer = null, this.overlay?.waiting(false);
    }
    get timed() {
      return this.options.timing !== "immediate" && this.metered;
    }
    push(t, e = performance.now()) {
      if (this.disposed) return;
      let n = typeof t.turn_id == "number" ? t.turn_id : 0;
      if (this.turn !== null && n !== this.turn && (this.queue = []), this.turn = n, e - this.lastLoud > No && (this.heardSpeech = false), this.queue.push({ msg: t, at: e }), this.overlay?.busy(true), !this.timed) {
        this.drain();
        return;
      }
      this.armHold();
    }
    tick(t, e) {
      if (e) {
        this.heardSpeech = true, this.lastLoud = t;
        return;
      }
      let n = this.queue[0];
      if (!n || this.running || this.paused) return;
      let s2 = t - this.lastLoud;
      (this.heardSpeech || t - n.at > Wo) && s2 > ei && this.drain();
    }
    present(t) {
      this.disposed || this.overlay?.present(t);
    }
    voice(t) {
      if (this.disposed) return;
      let e = t === "listening" || t === "speaking" || t === "connecting" || t === "reconnecting" || t === "resuming" || t === "reading" ? t : "off";
      if (this.voiceTimer && clearTimeout(this.voiceTimer), this.voiceTimer = null, e === "listening" && this.shownVoice === "speaking") {
        this.voiceTimer = setTimeout(() => {
          this.voiceTimer = null, this.shownVoice = e, this.overlay?.voice(e);
        }, Ko);
        return;
      }
      this.shownVoice = e, this.overlay?.voice(e);
    }
    say(t, e) {
      this.disposed || this.overlay?.say(t, e);
    }
    stopped() {
      this.disposed || this.overlay?.stopped();
    }
    learning(t, e = false) {
      this.disposed || this.overlay?.learning(t, e);
    }
    hear(t) {
      this.disposed || this.overlay?.hear(t);
    }
    face(t) {
      this.disposed || this.overlay?.face(t);
    }
    faceExpected(t = true) {
      this.disposed || this.overlay?.faceExpected(t);
    }
    faceReady(t = true) {
      this.disposed || this.overlay?.faceReady(t);
    }
    level(t) {
      this.disposed || this.overlay?.level(t);
    }
    muted(t) {
      this.disposed || this.overlay?.muted(t);
    }
    set onMute(t) {
      this.overlay && (this.overlay.onMute = t);
    }
    set onText(t) {
      this.overlay && (this.overlay.onText = t);
    }
    over(t) {
      this.disposed || this.overlay?.over(t);
    }
    clear() {
      this.queue = [], this.clearHold(), this.clearYield(), this.paused = false, this.running || this.overlay?.busy(false);
    }
    dispose() {
      if (this.disposed = true, this.visibilityCheck && clearTimeout(this.visibilityCheck), typeof window < "u") for (let t of ii) window.removeEventListener(t, this.onGuard, { capture: true });
      if (this.clear(), typeof window < "u") for (let t of ["wheel", "pointerdown", "keydown", "touchstart"]) window.removeEventListener(t, this.onUserInput, { capture: true });
      this.overlay?.dispose(), this.overlay = null;
    }
    armHold() {
      this.holdTimer || (this.holdTimer = setTimeout(() => {
        this.holdTimer = null, this.queue.length && !this.running && !this.paused && this.drain();
      }, qo));
    }
    clearHold() {
      this.holdTimer && clearTimeout(this.holdTimer), this.holdTimer = null;
    }
    async drain() {
      if (this.running || this.paused) return;
      let t = this.queue.shift();
      if (!t) return;
      this.clearHold(), this.running = true, this.heardSpeech = false;
      let { msg: e } = t;
      this.current = e.id, this.currentAction = e.action;
      let n = this.overlay, s2 = typeof e.action.timeout == "number" && e.action.timeout > 0 ? e.action.timeout * 1e3 : 1 / 0, o = this.resolveRoot(), r = { status: "error", reason: "not_found" }, a2 = null, l = ai(e.action);
      if (l && n?.step(l, "now"), o && (await this.settle(o, Math.min(Vo, s2 / 2)), r = await ot(e.action, { root: o, findTimeoutMs: Math.min(Uo, s2), slowFindTimeoutMs: Math.min(Bo, s2), onSlow: () => {
        n?.finding(e.action.target), this.sendAck({ type: "web_action_pending", id: e.id });
      }, actionId: e.id, show: async (c, d) => {
        this.target = c, a2 = c;
        try {
          this.options.onTarget?.(c);
        } catch {
        }
        n && (n.ring(c, d), await n.point(c));
      }, ripple: n ? () => n.ripple() : void 0, expectPageLoad: this.pageLoad ? () => this.pageLoad(e.id) : void 0, untilQuiet: this.quiet, gate: this.options.gate, confirm: n ? (c) => n.confirm(c) : void 0 }, this.handlers)), l && n?.step(l, r.status === "ok" ? "done" : "failed"), typeof location < "u" && (this.lastPath = location.pathname), this.running = false, this.current = null, !this.disposed) {
        if (this.stoppedId === e.id) {
          this.stoppedId = null;
          return;
        }
        if (n?.finding(void 0), !this.queue.length && !r.navigating && n?.busy(false), r.navigating) {
          let { navigating: c, ...d } = r;
          this.sendAck({ type: "navigating", id: e.id, ...ri(a2) }), this.onResult?.(e, d.status, d);
          return;
        }
        this.sendAck({ type: "web_action_ack", id: e.id, ...r, ...ri(a2) }), this.onResult?.(e, r.status, r), !(!this.queue.length || this.paused) && (this.timed ? this.armHold() : this.drain());
      }
    }
    async settle(t, e) {
      if (typeof document > "u" || typeof location > "u" || !(document.readyState !== "complete") && location.pathname === this.lastPath) return;
      let s2 = Date.now() + e;
      for (; document.readyState !== "complete" && Date.now() < s2; ) await si(50);
      if (typeof MutationObserver > "u") return;
      let o = Date.now(), r = new MutationObserver(() => o = Date.now());
      r.observe(t, { subtree: true, childList: true, attributes: true, characterData: true });
      try {
        for (; Date.now() - o < Fo && Date.now() < s2; ) await si(50);
      } finally {
        r.disconnect();
      }
    }
    resolveRoot() {
      let t = this.options.root;
      return typeof t == "function" ? t() : t ?? (typeof document < "u" ? document.body : null);
    }
  };
  mt.llm = "WebActionRunner: runs the agent's page actions (click, fill_field, focus, scroll_to, highlight, navigate, custom) in order, timed to the pause after the agent's words, and acks each with a WebActionResult. push(msg), tick(now, agentLoud), clear(), stop() (visitor's Stop: acks the running one `stopped`), dispose(). Shows WebActionOverlay (cursor, ring, Stop bar) and pauses with 'Carry on?' when the visitor scrolls, clicks or types (isTrusted only). Created by VoxioSession. Related: runAction (one action), builtInHandlers, SnapshotWatcher (tells the agent what is on the page).";
  var si = (i) => new Promise((t) => setTimeout(t, i));
  var oi = false;
  function jo() {
    if (oi || typeof document > "u") return;
    oi = true;
    let i = document.createElement("style");
    i.setAttribute("data-voxio", "web-actions"), i.textContent = Un, document.head.appendChild(i);
  }
  function zo(i, t) {
    try {
      return !!i.closest(t);
    } catch {
      return false;
    }
  }
  function Go(i) {
    let t = (i.target ?? "").toString().trim().slice(0, 40), e = i.value === void 0 || i.value === null ? "" : String(i.value).trim().slice(0, 32);
    return (i.action === "fill_field" || i.action === "type" || i.action === "select" || i.action === "select_option") && t ? e ? `${t} \u2192 ${e}` : t : ai(i);
  }
  function ai(i) {
    let t = (i.target ?? "").toString().trim().slice(0, 60), e = t ? `\u201C${t}\u201D` : "";
    switch (i.action) {
      case "navigate":
        return `Opening ${e || (i.url ?? "").toString().replace(/^https?:\/\/[^/]+/, "") || "the page"}`;
      case "click":
        return `Pressing ${e || "it"}`;
      case "fill_field":
      case "type":
        return `Filling ${e || "a field"}`;
      case "select_option":
      case "select":
        return `Choosing ${e || "an option"}`;
      case "scroll_to":
      case "scroll":
        return e ? `Scrolling to ${e}` : "Scrolling";
      case "open_menu":
        return "Opening the menu";
      case "highlight":
        return e ? `Showing ${e}` : "";
      case "group": {
        let n = Array.isArray(i.actions) ? i.actions.length : 0, s2 = n > 0 && i.actions.every((o) => o?.action === "fill_field" || o?.action === "select");
        return n ? s2 ? `Filling ${n} fields` : `Doing ${n} steps` : "";
      }
      default:
        return "";
    }
  }
  function ri(i) {
    let t = (s2, o) => (s2 ?? "").replace(/\s+/g, " ").trim().slice(0, o), e = {};
    if (typeof document < "u") {
      let s2 = t(document.title, 120);
      s2 && (e.title = s2);
    }
    if (!i) return e;
    let n = t(i.getAttribute("aria-label"), 120);
    if (!n && i instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(i.tagName)) {
      let s2 = i;
      n = t(s2.labels?.[0]?.textContent, 120) || t(s2.placeholder, 120) || t(s2.name, 60);
    } else !n && i instanceof HTMLElement && (n = t(i.innerText || i.textContent, 120));
    return n && (e.label = n), e;
  }
  var Yo = 150;
  var Xo = 6e3;
  var Jo = 1e3;
  var Ve = 1e3;
  var li = 3e3;
  function Qo() {
    try {
      let i = performance.getEntriesByType("navigation")[0];
      return !i || !(i.loadEventEnd > 0) ? null : Math.max(0, performance.now() - i.loadEventEnd);
    } catch {
      return null;
    }
  }
  var ci = "p,li,tr,dd,dt,caption,blockquote,figcaption,[role=status],[role=alert]";
  var Zo = "header,nav,footer,[role=banner],[role=navigation],[role=contentinfo],[role=menu],[role=menubar]";
  var oe = 4100;
  var di = 300;
  var tr = 1;
  function er(i, t) {
    let e = sr(i, t), n = i.ownerDocument, s2 = n.defaultView, o = ({ text: u3, within: h }) => h ? { text: u3, within: h } : { text: u3 };
    if (!s2 || !D(n)) {
      let u3 = re(e, oe), h = hi(e, u3);
      return ui(e, [...h, ...re(e, oe - Ke(h))]).map(o);
    }
    let r = -50, a2 = s2.innerHeight * (1 + tr), l = e.filter((u3) => u3.top !== null && u3.top >= r && u3.top <= a2), c = (u3) => {
      let h = re(l, u3), p2 = re(e.filter((f2) => !h.includes(f2)), u3 - Ke(h));
      return [...h, ...p2].sort((f2, g2) => f2.index - g2.index);
    }, d = hi(e, c(oe));
    return ui(e, [...d, ...c(oe - Ke(d))]).map(o);
  }
  var Ke = (i) => i.reduce((t, e) => t + je(e), 0);
  var nr = 1200;
  function hi(i, t) {
    let e = new Set(t), n = [];
    for (let l of i) {
      if (e.has(l) || !l.text.includes(" \xB7 ")) continue;
      let c = l.text.split(" \xB7 ").slice(0, 2).join(" \xB7 ").slice(0, 90).trim();
      c && !n.includes(c) && n.push(c);
    }
    if (!n.length) return [];
    let s2 = "[Further down on this page: ", o = [], r = "", a2 = 0;
    for (let l of n) {
      if (a2 + l.length + 2 > nr) break;
      a2 += l.length + 2, s2.length + r.length + l.length + 3 > mi && (o.push({ text: `${s2}${r}]`, index: -1, top: null }), r = ""), r = r ? `${r}; ${l}` : l;
    }
    return r && o.push({ text: `${s2}${r}]`, index: -1, top: null }), o;
  }
  var ir = 12;
  var mi = 290;
  function ui(i, t) {
    if (t.filter((c) => c.index >= 0).length >= i.length) return t;
    let e = new Set(t), n = [], s2 = false;
    for (let c of i) e.has(c) || (c.within ? n.includes(c.within) || n.push(c.within) : s2 = true);
    let o = "[More on this page, not shown yet: under ", r = '. To read it: scroll_to its heading, then "look". Read it before saying the page lacks something.]', a2 = "";
    for (let c of n.slice(0, ir)) {
      let d = `${a2 ? `${a2}, ` : ""}"${c.slice(0, 40)}"`;
      if (o.length + d.length + r.length + 3 > mi) break;
      a2 = d;
    }
    return [{ text: a2 ? `${o}${a2}${s2 || n.length > a2.split('", "').length ? ", \u2026" : ""}${r}` : `[More on this page further down, not shown yet${r.slice(1)}`, index: -1, top: null }, ...t];
  }
  var je = (i) => i.text.length + 6 + (i.within ? i.within.length + 9 : 0) + 1;
  function re(i, t) {
    let e = [], n = 0;
    for (let s2 of i) {
      if (n + je(s2) > t) break;
      e.push(s2), n += je(s2);
    }
    return e;
  }
  function sr(i, t) {
    let e = [], n = /* @__PURE__ */ new Set(), s2 = [], o = (a2) => [...s2].reverse().find((l) => dr(l.el).contains(a2))?.text ?? "", r = (a2) => a2.replace(/\s+/g, " ").trim();
    for (let a2 of T(i.querySelectorAll(`h1,h2,h3,h4,h5,h6,summary,${ci},div`))) {
      let l = a2.tagName === "DIV" && !pi(a2) ? gi(a2) : null;
      if (a2.tagName === "DIV" && !pi(a2) && !l || !L(a2) || A(a2) || Y(a2) || a2.closest(Zo)) continue;
      if (l) {
        if (T(n).some((h) => h.contains(a2)) || (n.add(a2), t.has(l))) continue;
        let u3 = a2.getBoundingClientRect();
        if (e.push({ text: l.slice(0, di), ...o(a2) ? { within: o(a2) } : {}, index: e.length, top: u3.width || u3.height ? u3.top : null }), e.length >= fi) break;
        continue;
      }
      if (/^H[1-6]$/.test(a2.tagName) || a2.tagName === "SUMMARY") {
        if (T(n).some((u3) => u3.contains(a2))) continue;
        s2.push({ text: r(a2.textContent ?? "").slice(0, 80), el: a2 });
        continue;
      }
      if (a2.parentElement?.closest(ci) || cr(a2, n) || a2.querySelector("input,select,textarea,[contenteditable]")) continue;
      a2.tagName === "DIV" && n.add(a2);
      let c = r(a2.tagName === "TR" ? T(a2.querySelectorAll("th,td")).map((u3) => r(u3.textContent ?? "")).filter(Boolean).join(" | ") : a2.textContent ?? "").slice(0, di);
      if (!c || t.has(c) || or(a2)) continue;
      let d = a2.getBoundingClientRect();
      if (e.push({ text: c, ...o(a2) ? { within: o(a2) } : {}, index: e.length, top: d.width || d.height ? d.top : null }), e.length >= fi) break;
    }
    return e;
  }
  function gi(i) {
    let t = T(i.children).filter((s2) => !s2.matches(ze) && L(s2) && !Y(s2));
    if (t.length < 3 || t.length > 12) return null;
    let e = [];
    for (let s2 of t) {
      let o = Ct(s2).join(" ");
      if (o.length > 60) return null;
      o && e.push(o);
    }
    let n = e.join(" \xB7 ");
    return e.length < 3 || n.length < 12 || n.length > 300 || !/\d/.test(n) ? null : n;
  }
  function Ct(i) {
    let t = [], e = i.ownerDocument.createTreeWalker(i, NodeFilter.SHOW_TEXT);
    for (let n = e.nextNode(); n; n = e.nextNode()) {
      if (n.parentElement?.closest(ze)) continue;
      let s2 = (n.textContent ?? "").replace(/\s+/g, " ").trim();
      s2 && t.push(s2);
    }
    return t;
  }
  function or(i) {
    let t = i.querySelectorAll("a");
    if (t.length < 3) return false;
    let e = (i.textContent ?? "").replace(/\s+/g, "").length, n = 0;
    for (let s2 of T(t)) n += (s2.textContent ?? "").replace(/\s+/g, "").length;
    return e > 0 && n / e > rr;
  }
  var rr = 0.8;
  var ar = 25;
  var lr = "p,li,tr,table,ul,ol,dl,div,section,article,h1,h2,h3,h4,h5,h6,form";
  var ze = "script,style,noscript,template,svg,iframe,select,button,input,textarea";
  function cr(i, t) {
    for (let e = i.parentElement; e; e = e.parentElement) if (t.has(e)) return true;
    return false;
  }
  function pi(i) {
    let t = "";
    for (let e of T(i.childNodes)) (e.nodeType === 3 || e.nodeType === 1 && !e.matches(`${lr},${ze}`)) && (t += e.textContent ?? "");
    return t.replace(/\s+/g, " ").trim().length >= ar;
  }
  var fi = 4e3;
  function dr(i) {
    let t = i.parentElement;
    if (!t) return i;
    let e = (i.textContent ?? "").length;
    return (t.textContent ?? "").replace(/\s+/g, " ").trim().length <= e + 60 && t.parentElement ? t.parentElement : t;
  }
  var hr = "form,fieldset,dialog,[role=dialog],article,section,li,tr,[class*=card]";
  var ur = "h1,h2,h3,h4,h5,h6,legend,caption,[role=heading]";
  function pr(i) {
    let t = i.getAttribute("role");
    if (t) return t;
    let e = i.tagName.toLowerCase();
    return e === "a" ? "link" : e === "button" || e === "summary" ? "button" : e === "select" ? "select" : /^h[1-6]$/.test(e) ? "heading" : i instanceof HTMLInputElement ? i.type === "checkbox" || i.type === "radio" ? i.type : i.type === "submit" || i.type === "button" ? "button" : "input" : e === "textarea" || i.hasAttribute("contenteditable") ? "input" : e;
  }
  function fr(i) {
    let t = i.parentElement?.closest(hr), e = t ? T(t.querySelectorAll(ur)).find((s2) => s2 !== i && !s2.contains(i)) : null, n = e ? H(e) : "";
    if (n) return n.slice(0, 60);
    for (let s2 = i.parentElement, o = 0; s2 && o < 4; s2 = s2.parentElement, o++) {
      if (!gi(s2)) continue;
      let r = T(s2.querySelectorAll("a[href]")).find((l) => !l.contains(i) && Ct(l).join(" ").split(/\s+/).length >= 2);
      if (r) return Ct(r).join(" ").slice(0, 60);
      let a2 = T(s2.children).find((l) => !l.contains(i) && Ct(l).length);
      return a2 ? Ct(a2).join(" ").slice(0, 60) : void 0;
    }
  }
  function mr(i) {
    let t = i.ownerDocument.defaultView, e = i.getBoundingClientRect?.();
    if (!t || !e || e.width === 0 && e.height === 0 && e.top === 0) return true;
    let n = t.innerHeight || 800;
    return e.bottom > -n && e.top < n * 2;
  }
  var gr = /^(flow|key|api_?key|token|access_token|auth|session|sid|sessionid|jsessionid|phpsessid|code|state|otp|password|pass|signature|sig|gclid|fbclid|msclkid|dclid|yclid|mc_cid|mc_eid|_ga|_gl|ref|referrer|utm_.*)$/i;
  var br = /^(?=.{24,})[A-Za-z0-9_\-.=+/]+$/;
  function le(i) {
    let e = (/^#!?\//.test(i.hash) ? i.hash.replace(/^#!?/, "").split("?")[0].split("#")[0] : "") || i.pathname, n = new URLSearchParams();
    new URLSearchParams(i.search).forEach((o, r) => {
      gr.test(r) || br.test(o) || n.append(r, o.slice(0, 60));
    });
    let s2 = n.toString();
    return s2 ? `${e}?${s2}` : e;
  }
  function Y(i) {
    let e = i.ownerDocument.defaultView?.getComputedStyle?.(i);
    if (e && (e.opacity === "0" || e.clip === "rect(0px, 0px, 0px, 0px)" || e.clipPath === "inset(50%)")) return true;
    let n = i.getBoundingClientRect?.();
    return !n || n.width === 0 && n.height === 0 && n.top === 0 && n.left === 0 ? false : n.width < 2 || n.height < 2 ? true : we(n, i.ownerDocument);
  }
  var ae = (i, t) => (i ?? "").replace(/\s+/g, " ").trim().slice(0, t);
  function vr(i) {
    let t = (d) => i.querySelector(d)?.content, e = { name: ae(t('meta[property="og:site_name"]') ?? t('meta[name="application-name"]'), 60) || void 0, description: ae(t('meta[name="description"]') ?? t('meta[property="og:description"]'), 160) || void 0, lang: ae(i.documentElement.getAttribute("lang"), 10) || void 0 }, n = (d) => {
      try {
        return !!i.querySelector(d);
      } catch {
        return false;
      }
    }, s2 = [["header", "header,[role=banner]"], ["nav", "nav,[role=navigation]"], ["main", "main,[role=main]"], ["search", "[role=search],input[type=search],form[action*=search]"], ["form", "form"], ["footer", "footer,[role=contentinfo]"]].filter(([, d]) => n(d)).map(([d]) => d), o = i.querySelector('[aria-label*="breadcrumb" i],nav.breadcrumb,.breadcrumb,.breadcrumbs,[itemtype*="BreadcrumbList"]'), r = o ? T(o.querySelectorAll("a,li,span[itemprop=name]")).map((d) => ae(d.textContent, 40)).filter(Boolean).filter((d, u3, h) => h.indexOf(d) === u3).slice(0, 6) : [], a2 = /* @__PURE__ */ new Set();
    i.querySelectorAll("[itemtype]").forEach((d) => a2.add((d.getAttribute("itemtype") ?? "").split("/").pop() ?? "")), i.querySelectorAll('script[type="application/ld+json"]').forEach((d) => {
      try {
        let u3 = (h) => {
          if (Array.isArray(h)) h.forEach(u3);
          else if (h && typeof h == "object") {
            let p2 = h["@type"];
            (Array.isArray(p2) ? p2 : [p2]).forEach((g2) => typeof g2 == "string" && a2.add(g2));
            let f2 = h["@graph"];
            f2 && u3(f2);
          }
        };
        u3(JSON.parse(d.textContent ?? "null"));
      } catch {
      }
    });
    let l = {};
    (e.name || e.description || e.lang) && (l.site = e), s2.length && (l.landmarks = s2), r.length && (l.breadcrumbs = r);
    let c = [...a2].filter(Boolean).slice(0, 6);
    return c.length && (l.types = c), l;
  }
  function yr(i) {
    if (!/^(INPUT|SELECT)$/.test(i.tagName)) return null;
    let t = (i.ownerDocument.body?.getBoundingClientRect().height ?? 0) > 0;
    for (let e = i.parentElement, n = 0; e && e !== i.ownerDocument.body && n < 4; e = e.parentElement, n++) {
      if (t) {
        let s2 = e.getBoundingClientRect();
        if (s2.width < 20 || s2.height < 14) continue;
        if (s2.width > 600 || s2.height > 200) return null;
      }
      if (L(e) && !Y(e)) return e;
    }
    return null;
  }
  function Ge(i) {
    let t = i.ownerDocument, e = [], n = /* @__PURE__ */ new Set(), s2 = false;
    for (let l of T(i.querySelectorAll(`${Bt},h1,h2,h3`))) {
      if (l instanceof HTMLLabelElement || !L(l) || A(l) || !mr(l)) continue;
      let c = Y(l) ? yr(l) : null;
      if (Y(l) && !c) continue;
      let d = H(l);
      if (!d) continue;
      let u3 = { label: d, role: pr(l) };
      if (c) {
        let p2 = new Set(k(d).split(" ")), f2 = (c.innerText ?? c.textContent ?? "").replace(/\s+/g, " ").trim().split(" ").filter((g2) => !p2.has(k(g2))).join(" ").slice(0, 30);
        u3.role = `picker${f2 ? ` showing ${f2}` : ""} (fill_field picks the value in it)`;
      }
      if (u3.role !== "heading") {
        let p2 = fr(l);
        p2 && p2 !== d && (u3.within = p2);
      }
      let h = `${u3.role}|${u3.label}|${u3.within ?? ""}`;
      if (!n.has(h)) {
        if (n.add(h), e.length >= Yo) {
          s2 = true;
          break;
        }
        e.push(u3);
      }
    }
    let o = t.defaultView?.location, r = { type: "page_snapshot", url: o ? le(o) : "", ...o?.origin && o.origin !== "null" ? { origin: o.origin } : {}, title: t.title, items: e, truncated: s2, ...vr(t) };
    for (; r.items.length && JSON.stringify(r).length > Xo; ) r.items.pop(), r.truncated = true;
    let a2 = er(i, new Set(e.map((l) => l.label)));
    return a2.length && (r.text = a2), r;
  }
  var _t = class {
    constructor(t, e) {
      this.root = t;
      this.send = e;
      this.last = "";
      this.lastSentAt = -1 / 0;
      this.timer = null;
      this.timerAt = 0;
      this.firstChangeAt = null;
      this.observer = null;
      this.active = false;
      this.patched = [];
      this.onPop = () => this.schedule(0);
      this.ready = false;
      this.readyTimer = null;
      this.readyDeadline = 0;
      this.onLoad = () => this.settleSoon();
    }
    start() {
      if (typeof window > "u") return;
      if (this.active) {
        this.last = "", this.schedule(0);
        return;
      }
      if (this.active = true, this.ready = false, document.readyState === "complete") {
        let e = Qo();
        e !== null && e >= Ve ? this.ready = true : this.settleSoon(e === null ? 0 : e);
      } else window.addEventListener("load", this.onLoad, { once: true });
      this.patchHistory(), window.addEventListener("popstate", this.onPop);
      let t = this.root();
      t && typeof MutationObserver < "u" && (this.observer = new MutationObserver(() => {
        this.schedule(Ve), !this.ready && this.readyTimer && this.settleSoon();
      }), this.observer.observe(t, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden", "aria-hidden", "disabled", "aria-label", "style", "class"] })), this.flush();
    }
    now() {
      this.active && (this.timer && clearTimeout(this.timer), this.timer = null, this.firstChangeAt = null, this.flush());
    }
    notify() {
      this.active && this.schedule(0);
    }
    stop() {
      this.active && (this.active = false, this.timer && clearTimeout(this.timer), this.readyTimer && clearTimeout(this.readyTimer), this.readyTimer = null, window.removeEventListener("load", this.onLoad), this.timer = null, this.firstChangeAt = null, this.observer?.disconnect(), this.observer = null, window.removeEventListener("popstate", this.onPop), this.unpatchHistory(), this.last = "");
    }
    schedule(t) {
      if (!this.active) return;
      let e = Date.now();
      this.firstChangeAt ?? (this.firstChangeAt = e);
      let n = Math.max(Math.min(e + t, this.firstChangeAt + li), this.lastSentAt + Jo);
      this.timer && this.timerAt <= n || (this.timer && clearTimeout(this.timer), this.timerAt = n, this.timer = setTimeout(() => {
        this.timer = null, this.firstChangeAt = null, this.flush();
      }, n - e));
    }
    settleSoon(t = 0) {
      if (!this.active || this.ready) return;
      let e = Date.now();
      this.readyTimer ? clearTimeout(this.readyTimer) : this.readyDeadline = e + li - t, this.readyTimer = setTimeout(() => {
        this.readyTimer = null, this.ready = true, this.flush();
      }, Math.max(0, Math.min(Ve, this.readyDeadline - e)));
    }
    flush() {
      let t = this.root();
      if (!this.active || !t) return;
      let e = { ...Ge(t), ready: this.ready }, n = JSON.stringify(e);
      n !== this.last && this.send(e) && (this.last = n, this.lastSentAt = Date.now());
    }
    patchHistory() {
      for (let t of ["pushState", "replaceState"]) {
        let e = history[t], n = () => {
          this.active && this.schedule(0);
        }, s2 = function(...o) {
          let r = e.apply(this, o);
          return n(), r;
        };
        history[t] = s2, this.patched.push({ method: t, original: e, ours: s2 });
      }
    }
    unpatchHistory() {
      for (let { method: t, original: e, ours: n } of this.patched) history[t] === n && (history[t] = e);
      this.patched.length = 0;
    }
  };
  _t.llm = "SnapshotWatcher: sends takeSnapshot() to the agent on connect, after each action, on URL change and when the DOM settles (1 s debounce, 3 s cap, at most once a second, only when changed); `ready` once loaded and settled. start(), notify(), stop(). Created by VoxioSession when webActions.snapshot is on. Related: takeSnapshot, WebActionRunner.";
  Ge.llm = "takeSnapshot(root): lists visible buttons, links, fields and headings near the viewport as {label, role, within?}, with the path and title; labels only (never typed values), skipping excluded elements. Related: SnapshotWatcher (sends it), safeName, excluded.";
  var wr = [[/(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp|aed)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:\/-|lakhs?|lacs?|crores?|cr\b|k\b|m\b))?(?:\s?\/\s?-)?/gi, " #money "], [/\b\d[\d,]*(?:\.\d+)?\s?(?:\/-|rupees|lakhs?|lacs?|crores?)/gi, " #money "], [/\b\d{4}-\d{2}-\d{2}(?:[t ]\d{2}:\d{2}(?::\d{2})?(?:z|[+-]\d{2}:?\d{2})?)?\b/gi, " #date "], [/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g, " #date "], [/\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?(?:,?\s+\d{4})?\b/gi, " #date "], [/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b/gi, " #date "], [/\b(?:19|20)\d{2}\s?[-–\/]\s?(?:\d{2}|\d{4})\b/g, " #date "], [/\b(?:19|20)\d{2}\b/g, " #date "], [/\b\d{1,2}:\d{2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.|hrs?)?\b/gi, " #time "], [/\b\d{1,2}\s?(?:am|pm|a\.m\.|p\.m\.)/gi, " #time "], [/\b\d+\s?(?:h|hr|hrs|hours?)\s?\d*\s?(?:m|min|mins|minutes?)?\b/gi, " #time "], [/\b\d+\s?(?:m|min|mins|minutes?|sec|secs|seconds?)\b/gi, " #time "], [/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, " #id "], [/\b[0-9a-f]{12,}\b/gi, " #id "], [/\+?\d[\d\s-]{7,}\d/g, " #id "], [/\b[a-z]{1,4}\d{4,}[a-z0-9]*\b/gi, " #id "], [/\b\d{5,}\b/g, " #id "], [/\b\d+(?:[.,]\d+)?\s?%/g, " #n "], [/\b\d+(?:[.,]\d+)*\b/g, " #n "]];
  var xr = /#(?:money|date|time|id|n)/;
  function gt(i) {
    let t = ` ${i.toLowerCase()} `;
    for (let [e, n] of wr) t = t.replace(e, n);
    return t.replace(/(#(?:money|date|time|id|n))(?:\s*(?:[-–—,\/]|to|and|or)?\s*\1)+/g, "$1").replace(/[^\p{L}\p{N}#\s]/gu, " ").replace(/\s+/g, " ").trim();
  }
  var kr = 0x100000001b3n;
  var Tr = (1n << 64n) - 1n;
  function bi(i, t) {
    let e = t;
    for (let n = 0; n < i.length; n++) e ^= BigInt(i.charCodeAt(n)), e = e * kr & Tr;
    return e;
  }
  function vi(i) {
    let t = typeof i == "string" ? i : JSON.stringify(i);
    return bi(t, 0xcbf29ce484222325n).toString(16).padStart(16, "0") + bi(t, 0x84222325cbf29ce4n).toString(16).padStart(16, "0");
  }
  var Er = (i) => {
    let t = gt(i);
    return xr.test(t) && t.split(" ").length <= 12 ? t : null;
  };
  function Sr(i) {
    return vi([i.headingPath.map(gt), gt(i.heading), i.state.map(gt), [...new Set(i.actions.map(gt))].sort(), [...new Set(i.docs.map(gt))].sort(), [...new Set(i.lines.map(Er).filter(Boolean))]]);
  }
  var yi = (i) => vi(i.map(Sr));
  var Rt = /[\w.+-]+@[\w-]+\.[\w.]+|\d[\d\s-]{5,}\d|\b(hi|hello|welcome|namaste),?\s+\p{Lu}/iu;
  var Ti = "nav,header,footer,aside,[role=navigation],[role=banner],[role=contentinfo],[role=complementary]";
  var Ye = /\b(log ?out|sign ?out|my account|my profile|dashboard)\b|लॉग ?आउट/;
  var Mr = "a[href],button,input,select,textarea,[role=button],[role=link],[role=tab],h1,h2,h3,summary";
  function Xe(i) {
    let t = i.querySelector('meta[name="voxio"]')?.content ?? "", e = i.querySelector('meta[name="robots"]')?.content ?? "";
    return /nomap/i.test(t) || /\bno(ai|imageai)\b/i.test(e);
  }
  var Lr = (i) => {
    let t = i.tagName.toLowerCase();
    return i.getAttribute("role") ?? (t === "a" ? "link" : /^h\d$/.test(t) ? "heading" : t === "input" ? i.type || "textbox" : t);
  };
  var W = (i) => S(i).replace(/\s+/g, " ").trim().slice(0, 80);
  var Ar = (i, t) => `${i}|${k(t).replace(/\d+/g, "#").replace(/#( #)+/g, "#")}`;
  function Ei(i, t) {
    try {
      let e = new URL(i, t.href);
      return e.origin !== t.origin ? null : e.pathname;
    } catch {
      return null;
    }
  }
  function Si(i) {
    let t = i.defaultView.location, e = i.querySelector("main,[role=main]") ?? i.body, n = [], s2 = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = false;
    for (let u3 of T(e.querySelectorAll(Mr))) {
      if (!L(u3) || A(u3) || Y(u3) || u3.type === "hidden") continue;
      let h = W(u3);
      if (Ye.test(k(h)) && (r = true), !h || Rt.test(h)) continue;
      let p2 = Lr(u3), f2 = !!u3.closest(Ti);
      if (f2 || s2.add(Ar(p2, h)), n.length < 120 && !f2) {
        let g2 = u3.closest("article,section,li,tr,[role=dialog]")?.querySelector("h1,h2,h3,h4"), w3 = g2 && g2 !== u3 ? W(g2) : "";
        n.push({ role: p2, label: h, ...w3 && !Rt.test(w3) ? { within: w3 } : {} });
      }
      if (u3 instanceof HTMLAnchorElement && !f2 && o.size < 80) {
        let g2 = Ei(u3.getAttribute("href") ?? "", t);
        g2 && !o.has(g2) && o.set(g2, h);
      }
    }
    r || (r = T(i.querySelectorAll("a,button")).some((u3) => Ye.test(k(W(u3)))));
    let a2 = T(e.querySelectorAll("form")).slice(0, 5).map((u3) => ({ name: W(u3) || (u3.querySelector("h1,h2,h3,legend")?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80), fields: T(u3.querySelectorAll("input,select,textarea")).filter((h) => !A(h) && h.type !== "hidden").slice(0, 30).map((h) => ({ label: W(h), kind: h.type || h.tagName.toLowerCase(), required: h.required })).filter((h) => h.label && !Rt.test(h.label)) })), l = le(t).split("?")[0] || "/", c = Rt.test(i.title) ? "" : i.title.slice(0, 120), d = [...s2].slice(0, 200);
    return { path: l, title: c, fingerprint: d, elements: n, forms: a2, links: [...o].map(([u3, h]) => ({ label: h, to: u3 })), loggedIn: r, hash: Cr(l + `
` + d.join(`
`)) };
  }
  function Mi(i, t = 600) {
    let e = i.defaultView.location, n = /* @__PURE__ */ new Map(), s2 = [["nav", "nav,[role=navigation]"], ["header", "header,[role=banner]"], ["footer", "footer,[role=contentinfo]"]];
    for (let [o, r] of s2) for (let a2 of T(i.querySelectorAll(r))) for (let l of T(a2.querySelectorAll("a[href]"))) {
      if (n.size >= t) return [...n.values()];
      let c = Ei(l.getAttribute("href") ?? "", e), d = (l.getAttribute("aria-label") || l.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (!c || !d || Rt.test(d)) continue;
      let u3 = `${c}|${d}`;
      n.has(u3) || n.set(u3, { label: d, path: c, section: o });
    }
    return [...n.values()];
  }
  function Cr(i) {
    let t = 2166136261;
    for (let e = 0; e < i.length; e++) t ^= i.charCodeAt(e), t = Math.imul(t, 16777619);
    return (t >>> 0).toString(16);
  }
  function Je(i) {
    let t = i ?? "https://voxio.in/api/site-map";
    try {
      let e = new URL(t), n = e.protocol === "https:" && (e.hostname === "voxio.in" || e.hostname.endsWith(".voxio.in")), s2 = e.protocol === "http:" && (e.hostname === "localhost" || e.hostname === "127.0.0.1");
      return n || s2 ? e.href : null;
    } catch {
      return null;
    }
  }
  var Ht = class {
    constructor(t, e, n = document, s2 = (r, a2) => {
      fetch(r, { method: "POST", body: a2, keepalive: true, credentials: "omit", headers: { "content-type": "text/plain" } }).catch(() => {
      });
    }, o = 1500) {
      this.url = t;
      this.flowKey = e;
      this.doc = n;
      this.post = s2;
      this.settleMs = o;
      this.sent = /* @__PURE__ */ new Set();
      this.navSent = false;
      this.timer = null;
    }
    seen() {
      this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => this.flush(), this.settleMs);
    }
    flush() {
      this.timer = null;
      try {
        if (Xe(this.doc)) return;
        let t = Si(this.doc);
        if (this.sent.has(t.hash) || !t.fingerprint.length && !t.elements.length) return;
        this.sent.add(t.hash);
        let e = { flow: this.flowKey, page: t };
        this.navSent || (e.nav = Mi(this.doc), this.navSent = true);
        let n = JSON.stringify(e);
        n.length > 6e4 && (n = JSON.stringify({ flow: this.flowKey, page: { ...t, elements: t.elements.slice(0, 40) } })), this.post(this.url, n);
      } catch {
      }
    }
    stop() {
      this.timer && clearTimeout(this.timer), this.timer = null;
    }
  };
  var wi = "h1,h2,h3,h4,h5,h6,[role=heading]";
  var xi = "p,li,dt,dd,tr,caption,figcaption,blockquote,label,summary,[role=row]";
  var ki = "button,[role=button],input[type=submit],input[type=button],a[href]";
  function Li(i) {
    let t = i.querySelector("main,[role=main]") ?? i.body;
    if (!t) return [];
    let e = [], n = [], s2 = null, o = (a2, l, c) => {
      for (; n.length && n[n.length - 1].level >= l; ) n.pop();
      s2 = { headingPath: n.map((d) => d.text), heading: a2, state: c, actions: [], docs: [], lines: [] }, e.push(s2), a2 && n.push({ level: l, text: a2 });
    }, r = (a2) => {
      let l = [], c = a2.closest("[role=tabpanel]");
      if (c) {
        let u3 = c.getAttribute("aria-labelledby"), h = u3 ? i.getElementById(u3) : c.id ? i.querySelector(`[aria-controls="${CSS.escape(c.id)}"]`) : null;
        h && l.push(W(h));
      }
      let d = a2.closest("details");
      if (d && !a2.closest("summary")) {
        let u3 = d.querySelector("summary");
        u3 && l.push(W(u3));
      }
      return l.filter(Boolean);
    };
    for (let a2 of T(t.querySelectorAll(`${wi},${xi},${ki}`))) {
      if (a2.closest(Ti) || A(a2) || Y(a2)) continue;
      if (a2.matches(wi)) {
        let d = Number(a2.getAttribute("aria-level")) || Number(a2.tagName.slice(1)) || 2, u3 = W(a2);
        u3 && o(u3, d, r(a2));
        continue;
      }
      s2 || o("", 1, r(a2));
      let l = s2;
      if (a2.matches(ki)) {
        let d = W(a2), u3 = a2.getAttribute("href") ?? "";
        /\.(pdf|docx?|xlsx?|pptx?)(\?|$)/i.test(u3) ? l.docs.push(d) : d && (a2.tagName !== "A" || _r.test(d)) && l.actions.push(d);
        continue;
      }
      if (a2.querySelector(xi)) continue;
      let c = (a2.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
      c && l.lines.push(c);
    }
    return e.filter((a2) => a2.heading || a2.lines.length || a2.actions.length);
  }
  var _r = /^(book|apply|register|enrol|enroll|sign ?up|subscribe|buy|add to|order|pay|donate|download|request|schedule|get (?:a )?quote|contact|enquire|inquire|start|try|join|check|track|submit)\b/i;
  function Ai(i) {
    let t = Li(i);
    return t.length ? yi(t) : null;
  }
  function Ci(i) {
    let t = new URL(i);
    t.hash = "";
    for (let n of T(t.searchParams.keys())) /^(utm_\w+|fbclid|gclid|gbraid|wbraid|msclkid|_ga|_gl|yclid|igshid|mc_[ce]id)$/i.test(n) && t.searchParams.delete(n);
    t.pathname = t.pathname.replace(/\/(index|default)\.(html?|php|aspx?)$/i, "/"), t.pathname.length > 1 && (t.pathname = t.pathname.replace(/\/+$/, ""));
    let e = T(t.searchParams).sort(([n], [s2]) => n < s2 ? -1 : n > s2 ? 1 : 0);
    return t.search = e.length ? "?" + new URLSearchParams(e).toString() : "", t.toString();
  }
  var It = class {
    constructor(t, e, n, s2 = document, o = (r, a2) => {
      fetch(r, { method: "POST", body: a2, keepalive: true, credentials: "omit", headers: { "content-type": "text/plain" } }).catch(() => {
      });
    }) {
      this.url = t;
      this.flowKey = e;
      this.map = n;
      this.doc = s2;
      this.post = o;
      this.reported = /* @__PURE__ */ new Set();
    }
    check() {
      try {
        if (Xe(this.doc)) return "skipped";
        let t = Ci(this.doc.defaultView.location.href);
        if (this.reported.has(t) || T(this.doc.querySelectorAll("a,button")).some((s2) => Ye.test(k(W(s2))))) return "skipped";
        let e = Ai(this.doc);
        if (!e) return "skipped";
        let n = this.map.pages[t];
        return n === e ? "same" : (this.reported.add(t), this.post(this.url, JSON.stringify({ flow: this.flowKey, url: t, mapVersion: this.map.mapVersion, oldHash: n ?? "0".repeat(32), newHash: e })), "changed");
      } catch {
        return "skipped";
      }
    }
  };
  var $t = class {
    constructor(t = Rr) {
      this.createContext = t;
      this.ctx = null;
      this.analysers = {};
      this.timer = null;
    }
    get active() {
      return !!this.analysers.agent;
    }
    attach(t, e) {
      if (this.ctx || (this.ctx = this.createContext()), !!this.ctx) {
        this.detach(t);
        try {
          let n = this.ctx.createMediaStreamSource(e), s2 = this.ctx.createAnalyser();
          s2.fftSize = 512, s2.smoothingTimeConstant = 0.6, n.connect(s2), this.analysers[t] = { node: s2, source: n, buf: new Uint8Array(new ArrayBuffer(s2.fftSize)) }, this.ctx.state === "suspended" && this.ctx.resume().catch(() => {
          });
        } catch {
        }
      }
    }
    start(t, e = 50) {
      this.stop(), this.timer = setInterval(() => t(this.read(), performance.now()), e);
    }
    stop() {
      this.timer && clearInterval(this.timer), this.timer = null;
    }
    close() {
      this.stop(), this.detach("user"), this.detach("agent");
      let t = this.ctx;
      this.ctx = null, t && t.state !== "closed" && t.close().catch(() => {
      });
    }
    read() {
      return { user: this.level("user"), agent: this.level("agent") };
    }
    level(t) {
      let e = this.analysers[t];
      if (!e) return 0;
      e.node.getByteTimeDomainData(e.buf);
      let n = 0;
      for (let s2 of e.buf) {
        let o = (s2 - 128) / 128;
        n += o * o;
      }
      return Math.min(1, Math.sqrt(n / e.buf.length) * 4);
    }
    detach(t) {
      let e = this.analysers[t];
      if (e) {
        try {
          e.source.disconnect(), e.node.disconnect();
        } catch {
        }
        delete this.analysers[t];
      }
    }
  };
  $t.llm = "LevelMeter: measures mic (user) and agent audio loudness 0-1 via Web Audio. attach(side, stream), start(onTick), stop(), close(), read(). Drives VoxioSession's levels/speaking state and the widget's orb animation.";
  function Rr() {
    let i = typeof window < "u" ? window.AudioContext ?? window.webkitAudioContext : void 0;
    return i ? new i() : null;
  }
  var ce = class {
    constructor(t, e) {
      this.name = t;
      this.hooks = e;
      this.id = Math.random().toString(36).slice(2, 10);
      this.channel = null;
      this.tabs = /* @__PURE__ */ new Map();
      this.settleTimer = null;
      this.cleanups = [];
    }
    start() {
      if (this.channel || typeof BroadcastChannel > "u" || typeof document > "u") return false;
      this.channel = new BroadcastChannel(this.name), this.channel.onmessage = (n) => this.onMessage(n.data);
      let t = () => {
        this.announce(), document.visibilityState === "visible" && this.askSoon();
      }, e = () => this.post({ t: "gone", id: this.id });
      return document.addEventListener("visibilitychange", t), window.addEventListener("pagehide", e), window.addEventListener("focus", t), this.cleanups.push(() => document.removeEventListener("visibilitychange", t), () => window.removeEventListener("pagehide", e), () => window.removeEventListener("focus", t)), this.announce(), this.post({ t: "who" }), document.visibilityState === "visible" && this.askSoon(), true;
    }
    others() {
      let t = Date.now();
      return [...this.tabs.values()].filter((e) => e.id !== this.id && t - e.at < 6e5).sort((e, n) => n.at - e.at);
    }
    stop() {
      this.settleTimer && clearTimeout(this.settleTimer), this.cleanups.forEach((t) => t()), this.cleanups.length = 0, this.channel && (this.post({ t: "gone", id: this.id }), this.channel.close()), this.channel = null;
    }
    announce() {
      this.post({ t: "here", tab: { id: this.id, title: document.title.slice(0, 80), path: location.pathname + location.search, visible: document.visibilityState === "visible", at: Date.now() } });
    }
    askSoon() {
      this.settleTimer && clearTimeout(this.settleTimer), this.settleTimer = setTimeout(() => {
        this.settleTimer = null, document.visibilityState === "visible" && !this.hooks.holding() && this.post({ t: "want", from: this.id });
      }, 400);
    }
    onMessage(t) {
      if (!(!t || typeof t != "object")) switch (t.t) {
        case "here":
          t.tab?.id && t.tab.id !== this.id && this.tabs.set(t.tab.id, t.tab);
          return;
        case "gone":
          this.tabs.delete(t.id);
          return;
        case "who":
          this.announce();
          return;
        case "want":
          if (t.from === this.id || !this.hooks.holding() || document.visibilityState === "visible") return;
          {
            let e = this.hooks.handOff();
            e && this.post({ t: "take", to: t.from, state: e });
          }
          return;
        case "take":
          t.to === this.id && !this.hooks.holding() && t.state?.resume_token && this.hooks.takeOver(t.state);
          return;
      }
    }
    post(t) {
      try {
        this.channel?.postMessage(t);
      } catch {
      }
    }
  };
  function _i(i) {
    return i.length ? `[Other tabs of this site are open: ${i.slice(0, 5).map((e) => `"${e.title || e.path}" (${e.path})`).join(", ")}. You see and act on this tab only, the one in front; the call moves with the visitor when they switch.]` : null;
  }
  var Ir = 0.18;
  var $r = s.standard.voice;
  var Pr = "web_actions";
  var Or = 500;
  var Dr = 100;
  var Wr = 400;
  var Nr = 900;
  var qr = 22;
  var Ur = 6e3;
  var Ri = "voxio_acks";
  var Hi = 20;
  var Br = 8e3;
  var Fr = 1e4;
  var Vr = 5e3;
  function Pt(i, t = false, e = false) {
    let n = i.replace(/<\|[\w-]*\|>/g, "");
    return e || (n = n.replace(/\[[^\]\n]{0,40}\]/g, "").replace(/ {2,}/g, " ")), t ? (n = n.replace(/<(\|[\w-]*\|?)?$/, ""), e ? n : n.replace(/\[[^\]\n]{0,40}$/, "")) : n;
  }
  var de = (i) => typeof i == "number" ? i : void 0;
  var Ii = 1500;
  var $i = 300;
  var Kr = 1e3;
  var jr = 600 * 1e3;
  var Wi = "voxio:ice:";
  var Qe = "voxio:path:";
  function zr(i) {
    try {
      return sessionStorage.getItem(Qe + i);
    } catch {
      return null;
    }
  }
  function Pi(i, t) {
    try {
      t ? sessionStorage.setItem(Qe + i, t) : sessionStorage.removeItem(Qe + i);
    } catch {
    }
  }
  function Gr(i) {
    try {
      if (typeof sessionStorage > "u") return null;
      let t = JSON.parse(sessionStorage.getItem(Wi + i) ?? "null");
      return !t || !Array.isArray(t.servers) || Date.now() - t.at > jr ? null : t.servers;
    } catch {
      return null;
    }
  }
  function Yr(i, t) {
    try {
      typeof sessionStorage < "u" && sessionStorage.setItem(Wi + i, JSON.stringify({ at: Date.now(), servers: t }));
    } catch {
    }
  }
  function Oi() {
    return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (i) => {
      let t = Math.random() * 16 | 0;
      return (i === "x" ? t : t & 3 | 8).toString(16);
    });
  }
  var Di = (i) => new Promise((t) => setTimeout(t, i));
  function he() {
    return typeof location > "u" ? void 0 : location.pathname;
  }
  var Ot = class extends V {
    constructor(e) {
      super();
      this._state = "idle";
      this._muted = false;
      this._talk = "idle";
      this.talkHeld = false;
      this.serverPtt = false;
      this.talkTimer = null;
      this.talkRelease = null;
      this.pc = null;
      this.channel = null;
      this.mic = null;
      this.audioEl = null;
      this.hushed = false;
      this.readingPage = false;
      this.readingTimer = null;
      this.runner = null;
      this.outbox = [];
      this.answered = [];
      this.snapshot = null;
      this.siteMap = null;
      this.mapWatch = null;
      this.generation = 0;
      this.retries = 0;
      this.marks = null;
      this.startedAt = 0;
      this.agentQuietSince = 0;
      this.agentLoudAt = 0;
      this.stableTimer = null;
      this.disconnectTimer = null;
      this.destroyed = false;
      this.reply = null;
      this.replyRaw = "";
      this._requiredInput = "user_input";
      this.resumeToken = null;
      this.resumeTimeoutS = void 0;
      this.onPageHide = null;
      this.tabs = null;
      this.onFront = null;
      this.frontState = null;
      this.tabToken = null;
      this.tabCleanups = [];
      this.screenTrack = null;
      this.screenBefore = null;
      this.screenPill = null;
      this.videoSenderKept = null;
      this.requestScreen = async (e2, n) => this.screenTrack ? { status: "ok", detail: "already sharing" } : this.canShareScreen ? this.videoSender() ? !n.confirm || !await n.confirm("share your screen") ? { status: "error", reason: "stopped", detail: "the visitor did not share" } : await this.shareScreen() ? { status: "ok" } : { status: "error", reason: "denied", detail: "the picker was cancelled" } : { status: "error", reason: "unsupported", detail: "no video track in this call (media.screen)" } : { status: "error", reason: "unsupported", detail: "this browser cannot share a screen" };
      this.videoReadySent = false;
      this.onVisibility = null;
      this.faceStream = null;
      this.faceShown = false;
      this.acksFor = null;
      if (this.options = e, this.voiceUrl = p("voice", e, e.baseUrl), e.debug !== void 0 && Nt(e.debug), this._sessionId = e.sessionId ?? Oi(), this.env = { createAudioElement: () => {
        let n = new Audio();
        return n.autoplay = true, n;
      }, ...e.env }, this.meter = new $t(this.env.createAudioContext), e.flowKey && e.resume !== false && typeof window < "u") {
        let n = e.flowKey;
        this.tabs = new ce(`voxio-tabs:${Q(n)}:${this.voiceUrl}`, { holding: () => (this._state === "connecting" || this._state === "listening" || this._state === "speaking") && !!this.pc, handOff: () => {
          let s2 = q(n, this.baseUrl), o = this.resumeToken ?? s2?.resume_token;
          return !s2 || !o ? null : ($.debug("tabs: the visitor moved to another tab of the site: handing the call over"), this.generation++, this.teardown(), et(), this.resumeToken = null, this.setState("idle"), { ...s2, resume_token: o, at: Date.now(), expected: false });
        }, takeOver: (s2) => {
          $.debug("tabs: the visitor came to this tab: taking the call over"), Z(s2), (this._state === "idle" || this._state === "ended" || this._state === "error") && this.start();
        } }), this.tabs.start(), this.adoptTabMove(n);
      }
    }
    adoptTabMove(e) {
      let n = Le();
      if (!n || typeof document > "u") return;
      let s2 = Date.now(), o = { session_id: n.sessionId, resume_token: n.token, at: s2, issued: s2, base_url: this.baseUrl, flow: Q(e), consented: true };
      $.debug("tabs: opened from a live call in another tab; the call moves here when this tab is in front"), document.visibilityState === "visible" ? Z(o) : this.waitForFront(o);
    }
    waitForFront(e) {
      if (this.frontState = e, this.onFront || typeof document > "u") return;
      let n = null;
      this.onFront = () => {
        n && clearTimeout(n), document.visibilityState === "visible" && (n = setTimeout(() => {
          let s2 = this.frontState;
          !s2 || document.visibilityState !== "visible" || this._state !== "idle" && this._state !== "ended" && this._state !== "error" || (this.frontState = null, Z({ ...s2, at: Date.now() }), $.debug("tabs: the visitor is on this tab again: taking the call"), this.start().catch(() => {
          }));
        }, 400));
      }, document.addEventListener("visibilitychange", this.onFront), window.addEventListener("focus", this.onFront);
    }
    watchTabLinks() {
      if (typeof document > "u" || this.tabCleanups.length) return;
      Kt((s2) => {
        let o = this.tabToken;
        if (!o) return null;
        let r = new URL(s2, location.href);
        return r.protocol !== "https:" || r.origin === location.origin || !Oe(r.hostname, location.hostname) ? null : (this.tabToken = null, this.send({ type: "tab_token" }), Me(r.href, o.token, o.sessionId));
      });
      let e = (s2) => {
        if (s2.button > 1) return;
        let o = s2.target?.closest?.("a[href]");
        if (!o) return;
        let r = o.getAttribute("href"), a2 = lt(o.href);
        !a2 || r === null || (o.setAttribute("href", a2), setTimeout(() => o.setAttribute("href", r), 0));
      };
      document.addEventListener("click", e, true), document.addEventListener("auxclick", e, true);
      let n = window.open;
      window.open = function(s2, ...o) {
        let r = s2 ? lt(String(s2)) : null;
        return n.call(window, r ?? s2, ...o);
      }, this.tabCleanups.push(() => document.removeEventListener("click", e, true), () => document.removeEventListener("auxclick", e, true), () => {
        window.open = n;
      }, () => Kt(null));
    }
    unwatchTabLinks() {
      this.tabCleanups.forEach((e) => e()), this.tabCleanups = [], this.tabToken = null;
    }
    onMoved(e) {
      $.debug("tabs: the call moved to another tab of the site");
      let n = typeof e.return_token == "string" ? e.return_token : null, s2 = typeof e.session_id == "string" ? e.session_id : this._sessionId, o = this.options.flowKey;
      if (this.generation++, this.teardown(), this.resumeToken = null, this.setState("idle"), this.emit("message", { type: "moved" }), n && s2 && o) {
        let r = Date.now();
        this.waitForFront({ session_id: s2, resume_token: n, at: r, issued: r, base_url: this.baseUrl, flow: Q(o), consented: true });
      }
    }
    get state() {
      return this._state;
    }
    get muted() {
      return this._muted;
    }
    get sessionId() {
      return this._sessionId;
    }
    get requiredInput() {
      return this._requiredInput;
    }
    get localStream() {
      return this.mic;
    }
    static pendingResume(e) {
      if (e.resume === false || !e.flowKey) return null;
      try {
        return q(e.flowKey, p("voice", e, e.baseUrl), Date.now(), false);
      } catch {
        return null;
      }
    }
    static canContinue(e) {
      if (e.resume === false || !e.flowKey) return null;
      try {
        return q(e.flowKey, p("voice", e, e.baseUrl), Date.now(), true);
      } catch {
        return null;
      }
    }
    static forgetConversation() {
      et();
    }
    undoLastFill() {
      return Ie();
    }
    async start() {
      if (this.destroyed) throw new Error("This session was destroyed.");
      if (this._state !== "idle" && this._state !== "ended" && this._state !== "error") return;
      if (!me(this.options)) return this.fail(new M("auth", "A flowKey is required."));
      this._state !== "idle" && !this.options.sessionId && (this._sessionId = Oi());
      let e = ++this.generation;
      this.retries = 0, this.resumeToken = null, this._requiredInput = "user_input", this.setState("connecting"), this.setupRunner();
      let n = this.checkSupport();
      if (n) return this.fail(n);
      try {
        this.mic = await this.openMedia();
      } catch (s2) {
        e === this.generation && this.fail(vt(s2));
        return;
      }
      if (e !== this.generation) {
        this.stopTracks();
        return;
      }
      this.applyMute(), this.meter.attach("user", this.mic), this.startedAt = Date.now(), await this.connect(e);
    }
    async stop() {
      this._state === "idle" || this._state === "ended" || this._state === "error" || this.end("user");
    }
    destroy() {
      this.destroyed || (this._state !== "idle" && this._state !== "ended" && this._state !== "error" && this.end("user"), this.destroyed = true, this.tabs?.stop(), this.tabs = null, this.onPageHide && window.removeEventListener("pagehide", this.onPageHide), this.onPageHide = null, this.onVisibility && typeof document < "u" && document.removeEventListener("visibilitychange", this.onVisibility), this.onVisibility = null, this.onFront && typeof document < "u" && (document.removeEventListener("visibilitychange", this.onFront), window.removeEventListener("focus", this.onFront)), this.onFront = null, this.frontState = null, this.unwatchTabLinks(), this.meter.close(), this.runner?.dispose(), this.runner = null, this.snapshot?.stop(), this.snapshot = null, this.siteMap?.stop(), this.siteMap = null, this.mapWatch = null, this.audioEl && (this.audioEl.srcObject = null, this.audioEl = null), this.removeAllListeners());
    }
    mute(e = true) {
      this._muted !== e && (this._muted = e, this.applyMute(), this.emit("mute", e));
    }
    get talk() {
      return this._talk;
    }
    get pushToTalk() {
      return !!this.options.pushToTalk || this.serverPtt;
    }
    talkStart() {
      return !this.pushToTalk || this.talkHeld || this._talk === "off" || !this.send({ type: "ptt_down" }) ? false : (this.talkHeld = true, this.clearTalkTimer(), this.watchTalkRelease(), this.setTalk("open"), true);
    }
    talkEnd() {
      this.talkHeld && (this.talkHeld = false, this.unwatchTalkRelease(), this.send({ type: "ptt_up" }), this.setTalk("closing"), this.armTalkIdle(Ii));
    }
    onTalkState(e) {
      if (e.state === "idle" && e.push_to_talk === true) {
        let n = !this.pushToTalk;
        this.serverPtt = true, this._talk === "off" && (this._talk = "idle"), n && this.emit("talk", this._talk);
      } else if (e.state === "open") this.talkHeld && this.setTalk("open");
      else if (e.state === "closing") {
        if (this.talkHeld) return;
        let n = de(e.commit_in_ms);
        this.setTalk("closing"), this.armTalkIdle(n !== void 0 && n >= 0 ? n : Ii);
      } else e.state === "off" && (this.talkHeld = false, this.unwatchTalkRelease(), this.clearTalkTimer(), $.warn("push-to-talk is not available for this session (voice server or flow); the call stays hands-free"), this.setTalk("off"));
    }
    setTalk(e) {
      this._talk !== e && (this._talk = e, this.emit("talk", e));
    }
    armTalkIdle(e) {
      this.clearTalkTimer(), this.talkTimer = setTimeout(() => {
        this.talkTimer = null, !this.talkHeld && this._talk === "closing" && this.setTalk("idle");
      }, e);
    }
    clearTalkTimer() {
      this.talkTimer && clearTimeout(this.talkTimer), this.talkTimer = null;
    }
    watchTalkRelease() {
      if (this.talkRelease || typeof window > "u") return;
      let e = () => this.talkEnd(), n = () => {
        typeof document < "u" && document.visibilityState === "hidden" && this.talkEnd();
      };
      window.addEventListener("blur", e), window.addEventListener("pagehide", e), typeof document < "u" && document.addEventListener("visibilitychange", n), this.talkRelease = () => {
        window.removeEventListener("blur", e), window.removeEventListener("pagehide", e), typeof document < "u" && document.removeEventListener("visibilitychange", n);
      };
    }
    unwatchTalkRelease() {
      this.talkRelease?.(), this.talkRelease = null;
    }
    pttCustoms() {
      let e = this.options.pushToTalk;
      if (!e) return null;
      let n = { "push-to-talk": true };
      if (typeof e != "object") return n;
      let s2 = [["preRollMs", "ptt-pre-roll-ms"], ["postRollMs", "ptt-post-roll-ms"], ["releaseGraceMs", "ptt-release-grace-ms"], ["maxHoldS", "ptt-max-hold-s"]];
      for (let [o, r] of s2) {
        let a2 = e[o];
        if (a2 !== void 0) {
          if (typeof a2 != "number" || !Number.isFinite(a2) || a2 < 0) throw new M("rejected", `pushToTalk.${o} must be a number of 0 or more.`);
          n[r] = a2;
        }
      }
      return n;
    }
    get canShareScreen() {
      return this.env.getDisplayMedia ? true : typeof navigator < "u" && typeof navigator.mediaDevices?.getDisplayMedia == "function";
    }
    get sharingScreen() {
      return this.screenTrack !== null;
    }
    async shareScreen() {
      if (this.screenTrack) return true;
      let e = this.videoSender();
      if (!e || !this.canShareScreen) return false;
      let n;
      try {
        let o = { video: { frameRate: 2, width: { max: 1280 } }, audio: false };
        n = await (this.env.getDisplayMedia ? this.env.getDisplayMedia(o) : navigator.mediaDevices.getDisplayMedia(o));
      } catch {
        return false;
      }
      let s2 = n.getVideoTracks()[0];
      if (!s2) return false;
      try {
        s2.contentHint = "detail";
      } catch {
      }
      this.screenBefore = e.track, this.videoSenderKept = e;
      try {
        await e.replaceTrack(s2);
      } catch {
        return s2.stop(), false;
      }
      return this.screenTrack = s2, s2.onended = () => {
        this.stopScreen();
      }, this.reportVideoSource(), this.showScreenPill(true), this.emit("screenShare", true), true;
    }
    async stopScreen() {
      let e = this.screenTrack;
      if (!e) return;
      this.screenTrack = null, e.onended = null, e.stop();
      let n = this.screenBefore;
      this.screenBefore = null;
      try {
        await this.videoSender()?.replaceTrack(n && n.readyState !== "ended" ? n : null);
      } catch {
      }
      this.reportVideoSource(), this.showScreenPill(false), this.emit("screenShare", false);
    }
    videoSender() {
      let e = this.pc?.getSenders() ?? [];
      return e.find((n) => n.track?.kind === "video") ?? (this.videoSenderKept && e.includes(this.videoSenderKept) ? this.videoSenderKept : null);
    }
    reportVideoSource() {
      let e = this.screenTrack ? "screen" : this.mic?.getVideoTracks().length ? "camera" : "none";
      this.send({ type: "video_source", source: e });
    }
    showScreenPill(e) {
      if (typeof document > "u" || (this.screenPill?.remove(), this.screenPill = null, !e)) return;
      let n = document.createElement("div");
      n.setAttribute("data-voxio-ignore", ""), n.setAttribute("role", "status"), n.style.cssText = "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;gap:10px;align-items:center;padding:6px 6px 6px 14px;border-radius:999px;background:#111;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25)";
      let s2 = document.createElement("span");
      s2.textContent = "Sharing your screen";
      let o = document.createElement("button");
      o.type = "button", o.textContent = "Stop", o.style.cssText = "border:0;border-radius:999px;padding:4px 12px;background:#e5484d;color:#fff;font:inherit;cursor:pointer", o.onclick = () => {
        this.stopScreen();
      }, n.append(s2, o), document.body.appendChild(n), this.screenPill = n;
    }
    async setMicrophone(e) {
      if (this.options.microphone = e, !this.mic) return;
      let s2 = (await this.getUserMedia({ audio: this.audioConstraints() })).getAudioTracks()[0];
      if (!s2) return;
      await this.pc?.getSenders().find((r) => r.track?.kind === "audio")?.replaceTrack(s2), this.mic.getAudioTracks().forEach((r) => {
        r.stop(), this.mic?.removeTrack(r);
      }), this.mic.addTrack(s2), this.applyMute(), this.meter.attach("user", this.mic);
    }
    learning(e, n = false) {
      this.runner?.learning(e, n);
    }
    sendText(e) {
      let n = this.sendAgentInput({ [this._requiredInput]: e });
      return n && this.unhush(), n && this.closeReply(true), n;
    }
    sendAgentInput(e) {
      return (typeof document > "u" || document.visibilityState !== "hidden") && this.send({ type: "visibility", hidden: false }), this.send({ agent: e });
    }
    checkSupport() {
      if (typeof window < "u" && window.isSecureContext === false) return new M("insecure-context", "Voice needs the page to be served over HTTPS.");
      let e = this.env.RTCPeerConnection ?? (typeof RTCPeerConnection < "u" ? RTCPeerConnection : void 0), n = this.env.getUserMedia ?? (typeof navigator < "u" ? navigator.mediaDevices?.getUserMedia : void 0);
      return !e || !n ? new M("unsupported", "This browser does not support voice calls.") : null;
    }
    audioConstraints() {
      return { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...this.options.microphone ? { deviceId: { exact: this.options.microphone } } : {} };
    }
    getUserMedia(e) {
      return this.env.getUserMedia ? this.env.getUserMedia(e) : navigator.mediaDevices.getUserMedia(e);
    }
    openMedia() {
      let e = this.options.media ?? {};
      return this.getUserMedia({ audio: e.audio === false ? false : this.audioConstraints(), video: !!e.camera });
    }
    applyMute() {
      this.mic?.getAudioTracks().forEach((e) => e.enabled = !this._muted);
    }
    setupRunner() {
      this.runner?.dispose(), this.runner = null, this.snapshot?.stop(), this.snapshot = null, this.siteMap?.stop(), this.siteMap = null, this.mapWatch = null;
      let e = this.options.webActions, n = typeof e == "object" ? e : { enabled: e !== false };
      if (n.enabled === false) return;
      this.runner = new mt({ ...n, handlers: { request_screen: this.requestScreen, ...n.handlers } }, (o) => (o.navigating || this.snapshot?.now(), this.deliver({ ...o, page: he() })), (o, r, a2) => {
        this.snapshot?.notify(), this.emit("webActionResult", o, r, a2);
      }, (o) => this.expectPageLoad(o), () => {
        this.hush(), this.emit("webActionsStopped");
      }, () => this.untilQuiet());
      let s2 = this.runner;
      if (s2.onMute = () => this.mute(!this._muted), s2.muted(this._muted), s2.voice(this.voiceFor(this._state)), s2.present(this._state === "connecting" || this._state === "listening" || this._state === "speaking"), s2.onText = (o) => {
        this.sendText(o);
      }, this.wantsFace() && s2.faceExpected(true), this.faceStream && (s2.face(this.faceStream), this.faceShown && s2.faceReady(true)), this.on("reply", (o) => {
        this.runner === s2 && !this.hushed && s2.say(o.text, o.final);
      }), this.on("mute", (o) => {
        this.runner === s2 && s2.muted(o);
      }), this.on("transcript", (o) => {
        this.reading(false), this.runner === s2 && s2.hear(o.text);
      }), n.snapshot !== false && typeof document < "u") {
        let o = n.root;
        this.snapshot = new _t(() => typeof o == "function" ? o() : o ?? document.body, (a2) => {
          let l = this.tabs ? _i(this.tabs.others()) : null, c = this.send({ ...a2, ...l ? { text: [{ text: l }, ...a2.text ?? []] } : {}, tab: { id: Ae(), title: typeof document < "u" ? document.title.slice(0, 80) : "" }, ...n.explore ? { explore: n.explore } : {}, ...n.siteKnowledge === false ? { knowledge: false } : {} });
          return this.siteMap?.seen(), this.mapWatch?.check(), c;
        });
        let r = n.siteMap === false ? null : Je(typeof n.siteMap == "string" ? n.siteMap : void 0);
        if (r && this.options.flowKey && (this.siteMap = new Ht(r, this.options.flowKey)), r && this.options.flowKey) {
          let a2 = this.options.flowKey;
          fetch(r.replace(/site-map$/, "site-knowledge"), { method: "POST", body: JSON.stringify({ flow: a2, hashes: true }), credentials: "omit", headers: { "content-type": "text/plain" } }).then((l) => l.ok ? l.json() : null).then((l) => {
            !l?.ok || !l.mapVersion || !this.siteMap || (this.mapWatch = new It(r.replace(/site-map$/, "site-map-changed"), a2, { mapVersion: l.mapVersion, pages: l.pages ?? {} }), this.mapWatch.check());
          }).catch(() => {
          });
        }
        r && this.options.flowKey && n.explore === "map" && fetch(r.replace(/site-map$/, "site-knowledge"), { method: "POST", body: JSON.stringify({ flow: this.options.flowKey, prepare: true }), credentials: "omit", headers: { "content-type": "text/plain" } }).catch(() => {
        });
      }
    }
    async connect(e) {
      for (; ; ) try {
        await this.negotiate(e);
        return;
      } catch (n) {
        if (e !== this.generation) return;
        this.closePeer();
        let s2 = n instanceof M ? n : new M("network", "Could not reach the voice server.");
        if (s2.fatal || this.retries >= (this.options.maxRetries ?? 3)) return this.fail(s2);
        let o = (this.options.retryDelayMs ?? 1e3) * 2 ** this.retries;
        if (this.retries++, $.debug(`connection failed, retry ${this.retries} in ${o}ms`), await Di(o), e !== this.generation) return;
      }
    }
    async negotiate(e) {
      this.marks = { at: performance.now(), steps: [], resumed: false, done: /* @__PURE__ */ new Set() };
      let n = await Wt(this.options), s2 = await this.fetchIceServers(n);
      if (e !== this.generation) return;
      this.mark("ice servers");
      let o = this.env.RTCPeerConnection ?? RTCPeerConnection, r = new o({ iceServers: s2 });
      this.pc = r;
      for (let y3 of this.mic.getTracks()) r.addTrack(y3, this.mic);
      if ((this.wantsAgentVideo() || this.options.media?.screen) && !this.mic.getVideoTracks().length) {
        let y3 = (this.env.createBlankVideoTrack ?? Jr)();
        y3 ? r.addTrack(y3, this.mic) : $.warn("could not create a video track; the avatar will not be shown");
      }
      let a2 = r.createDataChannel(Pr, { ordered: true });
      this.channel = a2, a2.onmessage = (y3) => {
        e === this.generation && this.onChannelMessage(y3.data);
      }, a2.onopen = () => {
        e === this.generation && (this.mark("channel open"), this.send({ type: "client_caps", acks: "remembered" }), this.watchVisibility(), this.send({ type: "tab_token" }), this.watchTabLinks(), (this.options.media?.screen || this.mic?.getVideoTracks().length) && this.reportVideoSource(), this.flushAcks(), this.talkHeld && this.send({ type: "ptt_down" }), this.snapshot?.start(), this.reportTiming(r));
      }, r.ontrack = (y3) => {
        if (e !== this.generation) return;
        let b3 = y3.streams[0] ?? new MediaStream([y3.track]), x3 = this.options.playoutBufferMs;
        if (x3 && x3 > 0) try {
          y3.receiver.jitterBufferTarget = Math.min(x3, 4e3);
        } catch {
        }
        y3.track.kind === "audio" ? this.onAgentAudio(b3) : y3.track.kind === "video" && (this.faceStream = b3, this.runner?.face(b3), this.emit("agentVideo", b3), this.watchVideo(r, e));
      }, r.onconnectionstatechange = () => {
        e === this.generation && this.onConnectionState(r.connectionState, e);
      };
      let l = this.waitForIce(r, s2), c = await r.createOffer();
      if (await r.setLocalDescription(c), await l, e !== this.generation) return;
      this.mark("candidates gathered");
      let d = { sdp: r.localDescription?.sdp, type: r.localDescription?.type, session_id: this._sessionId }, u3 = this.options.resume === false ? null : this.resumeToken ?? (this.options.flowKey ? q(this.options.flowKey, this.baseUrl)?.resume_token : null) ?? null;
      u3 && (d.resume = true, d.resume_token = u3);
      let h = this.options.resumeTimeout;
      if (h !== void 0 && (typeof h != "number" || !Number.isFinite(h) || h < 0 || h > 86400)) throw new M("rejected", `resumeTimeout must be a number of seconds from 0 to ${86400} (1 day).`);
      let p2 = this.pttCustoms();
      (this.options.customs || h !== void 0 || p2) && (d.customs = { ...this.options.customs ?? {}, ...p2 ?? {}, ...h !== void 0 ? { "resume-timeout": h } : {} }), this.options.recording !== void 0 && (d.recording = this.options.recording);
      let f2 = this.participantsGraph();
      f2 && (d.participants = f2);
      let g2 = this.env.fetch ?? fetch, w3;
      try {
        w3 = await g2(`${this.baseUrl}/rtc/offer/audio`, { method: "POST", headers: { "Content-Type": "application/json", ...n }, body: JSON.stringify(d) });
      } catch {
        throw new M("network", "Could not reach the voice server.");
      }
      if (!w3.ok) throw yt(w3.status, await wt(w3));
      this.mark("server answered");
      let m2 = await w3.json();
      e === this.generation && (typeof m2.session_id == "string" && m2.session_id && (this._sessionId = m2.session_id), typeof m2.resume_timeout == "number" && (this.resumeTimeoutS = m2.resume_timeout), this.rememberResume(m2.resume_token), u3 && (m2.resumed === true ? (this.marks && (this.marks.resumed = true), this.reading(true), this.emit("resumed", { sessionId: this._sessionId })) : this.emit("resumeFailed")), await r.setRemoteDescription({ type: m2.type, sdp: m2.sdp }));
    }
    mark(e) {
      let n = this.marks;
      !n || n.done.has(e) || (n.done.add(e), n.steps.push({ step: e, ms: Math.round(performance.now() - n.at) }));
    }
    async reportTiming(e) {
      let n = this.marks;
      if (!n) return;
      let s2 = "unknown";
      try {
        let o = await e.getStats(), r = null;
        o.forEach((l) => {
          l.type === "transport" && l.selectedCandidatePairId && (r = o.get(l.selectedCandidatePairId));
        }), r || o.forEach((l) => l.type === "candidate-pair" && l.nominated && l.state === "succeeded" && (r ?? (r = l)));
        let a2 = r ? o.get(r.localCandidateId) : null;
        a2?.candidateType && (s2 = a2.candidateType === "relay" ? "relay" : "direct");
      } catch {
      }
      s2 !== "unknown" && Pi(this.baseUrl, s2), this.emit("connectTiming", { steps: n.steps, path: s2, resumed: n.resumed });
    }
    wantsFace() {
      return this.options.media?.video ? true : !!this.options.participants?.participants?.some((e) => e.connections?.some((n) => n.video));
    }
    participantsGraph() {
      if (this.options.participants) return this.options.participants;
      if (this.options.media?.video) return { ai_participant: "assistant", participants: [{ name: "user", connections: [{ name: "assistant", audio: true, video: true }] }] };
    }
    wantsAgentVideo() {
      let e = this.participantsGraph();
      return e?.ai_participant ? (e.participants ?? []).some((n) => n.name !== e.ai_participant && (n.connections ?? []).some((s2) => s2.name === e.ai_participant && s2.video)) : false;
    }
    get baseUrl() {
      return this.voiceUrl;
    }
    async fetchIceServers(e) {
      let n = Gr(this.baseUrl);
      if (n) return n;
      let s2 = this.env.fetch ?? fetch;
      for (let o = 0; o < 2; o++) {
        try {
          let r = await s2(`${this.baseUrl}/rtc/ice-servers`, { headers: e });
          if (r.ok) {
            let l = (await r.json()).ice_servers ?? [];
            return l.length && Yr(this.baseUrl, l), l;
          }
        } catch {
        }
        o === 0 && await Di(500);
      }
      return [];
    }
    waitForIce(e, n = []) {
      if (e.iceGatheringState === "complete") return Promise.resolve();
      let o = n.flatMap((r) => Array.isArray(r.urls) ? r.urls : [r.urls]).some((r) => /^turns?:/i.test(r)) && zr(this.baseUrl) !== "direct";
      return new Promise((r) => {
        let a2, l = 1 / 0, c = () => {
          e.removeEventListener("icegatheringstatechange", u3), e.removeEventListener("icecandidate", h), clearTimeout(p2), clearTimeout(a2), r();
        }, d = (f2) => {
          Date.now() + f2 >= l || (l = Date.now() + f2, clearTimeout(a2), a2 = setTimeout(c, f2));
        }, u3 = () => {
          e.iceGatheringState === "complete" && c();
        }, h = (f2) => {
          if (!f2.candidate) return c();
          let g2 = f2.candidate.type ?? / typ (\w+)/.exec(f2.candidate.candidate)?.[1];
          g2 === "relay" ? d($i) : g2 === "srflx" && d(o ? Kr : $i);
        }, p2 = setTimeout(c, this.options.iceGatheringTimeoutMs ?? 5e3);
        e.addEventListener("icegatheringstatechange", u3), e.addEventListener("icecandidate", h);
      });
    }
    onConnectionState(e, n) {
      if (e === "connected") {
        this.mark("connected"), this.clearTimer("disconnectTimer"), this._state === "connecting" && this.setState("listening"), this.clearTimer("stableTimer"), this.stableTimer = setTimeout(() => this.retries = 0, Fr), this.startMeter();
        return;
      }
      if (e === "disconnected") {
        this.clearTimer("disconnectTimer"), this.disconnectTimer = setTimeout(() => {
          n === this.generation && this.pc?.connectionState !== "connected" && this.reconnect(n);
        }, Vr);
        return;
      }
      e === "failed" && (Pi(this.baseUrl, null), this.reconnect(n));
    }
    watchVideo(e, n) {
      if (this.videoReadySent) return;
      let s2 = Date.now(), o = [], r = (l) => {
        clearInterval(a2);
        let c = Date.now() - s2, d = () => this.send({ type: "video_ready", ms: c, smooth: l });
        d() || setTimeout(() => {
          d();
        }, 500), this.videoReadySent = true, this.faceShown = true, this.runner?.faceReady(true), this.emit("agentVideoReady", { ms: c, smooth: l });
      }, a2 = setInterval(async () => {
        if (n !== this.generation || this.pc !== e) return clearInterval(a2);
        if (Date.now() - s2 > Ur) return r(false);
        let l = 0, c = 0;
        try {
          (await e.getStats()).forEach((p2) => {
            p2.type === "inbound-rtp" && p2.kind === "video" && (l = p2.framesDecoded ?? 0, c = p2.freezeCount ?? 0);
          });
        } catch {
          return;
        }
        let d = Date.now();
        o.push({ at: d, decoded: l, freezes: c });
        let u3 = o.find((p2) => p2.at >= d - 1e3);
        if (!u3 || d - u3.at < 900 || o.indexOf(u3) === o.length - 1) return;
        (l - u3.decoded) * 1e3 / (d - u3.at) >= qr && c === u3.freezes && r(true);
      }, 200);
    }
    watchVisibility() {
      if (typeof document > "u") return;
      let e = () => {
        this.send({ type: "visibility", hidden: document.visibilityState === "hidden" });
      };
      this.onVisibility || (this.onVisibility = e, document.addEventListener("visibilitychange", e)), e();
    }
    reconnect(e) {
      if (this.clearTimer("stableTimer"), this.clearTimer("disconnectTimer"), this.closePeer(), this.runner?.clear(), this.retries >= (this.options.maxRetries ?? 3)) {
        this.fail(new M("connection-lost", "The connection dropped."));
        return;
      }
      this.retries++, this.setState("connecting"), this.runner?.voice("reconnecting"), this.connect(e);
    }
    onAgentAudio(e) {
      this.audioEl || (this.audioEl = this.env.createAudioElement()), this.audioEl.srcObject = e, this.audioEl.play?.()?.catch?.(() => {
      }), this.meter.attach("agent", e), this.runner && (this.runner.metered = this.meter.active), this.emit("agentAudio", e);
    }
    startMeter() {
      this.runner && (this.runner.metered = this.meter.active), this.meter.start((e, n) => {
        this.emit("level", e), this.runner?.level(this._state === "speaking" ? e.agent : e.user), this._state === "speaking" && this.runner?.over(e.user), this.hushed && e.user > Ir && this.unhush();
        let s2 = e.agent > 0.06;
        this.runner?.tick(n, s2), s2 ? (this.agentLoudAt = Date.now(), this.agentQuietSince = 0, this._state === "listening" && this.setState("speaking")) : this._state === "speaking" && (this.agentQuietSince ? n - this.agentQuietSince > Wr && this.setState("listening") : this.agentQuietSince = n);
      });
    }
    onChannelMessage(e) {
      let n;
      try {
        n = typeof e == "string" ? JSON.parse(e) : e;
      } catch {
        return;
      }
      if (!(!n || typeof n != "object")) {
        if (n.type === void 0 && n.agent && typeof n.agent == "object") return this.onAgentPacket(n.agent);
        switch (n.type) {
          case "web_action":
            return this.onWebAction(n);
          case "hangup":
            this.end("remote");
            return;
          case "tab_token":
            typeof n.token == "string" && n.token && (this.tabToken = { token: n.token, sessionId: typeof n.session_id == "string" ? n.session_id : this._sessionId });
            return;
          case "moved":
            return this.onMoved(n);
          case "ptt_state":
            return this.onTalkState(n);
          case "error":
            return this.onServerError(n);
          default:
            this.emit("message", n);
        }
      }
    }
    onAgentPacket(e) {
      this.emit("agent", e), typeof e.chunk == "string" && (this.reply || (this.replyRaw = "", this.reply = { text: "", final: false, interrupted: false, node: typeof e.node == "string" ? e.node : void 0 }), this.replyRaw += e.chunk, this.reply = { ...this.reply, text: Pt(this.replyRaw, e.is_last !== true, this.options.keepCues === true), final: e.is_last === true }, this.emit("reply", this.reply), e.is_last === true && (this.reply = null));
      let n = e.out && typeof e.out == "object" ? e.out : void 0, s2 = typeof e.speak == "string" ? e.speak : typeof n?.speak == "string" ? n.speak : void 0;
      if (s2 !== void 0 && typeof e.chunk != "string") {
        this.closeReply(false);
        let r = Pt(s2, false, this.options.keepCues === true).replace(/\s+/g, " ").trim(), a2 = typeof e.node == "string" ? e.node : void 0;
        r && this.emit("reply", { text: r, final: true, interrupted: false, node: a2 });
      }
      let o = n && s2 === void 0 ? n[this._requiredInput] ?? n.user_input : void 0;
      typeof o == "string" && o.trim() && (this.unhush(), this.emit("transcript", { text: o.trim() })), e.waiting_for_input === true && (this.closeReply(false), typeof e.required_variable == "string" && e.required_variable && (this._requiredInput = e.required_variable), this.emit("inputRequest", { key: this._requiredInput })), (e.prompt_tokens !== void 0 || e.completion_tokens !== void 0 || e.total_time !== void 0) && this.emit("usage", { promptTokens: de(e.prompt_tokens), completionTokens: de(e.completion_tokens), totalTime: de(e.total_time), raw: e });
    }
    hush() {
      this.hushed = true, this.audioEl && (this.audioEl.muted = true), this.send({ type: "stop" }), this.runner?.voice("listening"), this.runner?.stopped(), this.closeReply(true);
    }
    unhush() {
      this.hushed && (this.hushed = false, this.audioEl && (this.audioEl.muted = false), this.runner?.voice(this.voiceFor(this._state)));
    }
    closeReply(e) {
      if (!this.reply) return;
      let n = { ...this.reply, text: Pt(this.replyRaw, false, this.options.keepCues === true), final: true, interrupted: e };
      this.reply = null, this.emit("reply", n);
    }
    onServerError(e) {
      let n = (...s2) => {
        for (let o of s2) if (typeof e[o] == "string" && e[o]) return e[o];
      };
      this.emit("error", new M("rejected", "The agent refused the message.", void 0, { detail: n("message", "detail", "error"), requestId: n("request_id") }));
    }
    onWebAction(e) {
      if (typeof e.id != "string" || !e.action || typeof e.action.action != "string") return;
      this.loadAcks();
      let n = this.answered.find((o) => o.id === e.id);
      if (n) {
        this.deliver(n);
        return;
      }
      if (this.hushed) {
        this.deliver({ type: "web_action_ack", id: e.id, status: "error", reason: "stopped", page: he() });
        return;
      }
      if (this.runner) {
        this.runner.push(e);
        return;
      }
      let s2 = false;
      this.emit("webAction", e, (o) => {
        s2 || (s2 = true, this.deliver({ type: "web_action_ack", id: e.id, ...ie(o), page: he() }));
      });
    }
    rememberResume(e) {
      if (typeof e != "string" || !e || (this.resumeToken = e, this.options.resume === false || !this.options.flowKey)) return;
      let n = q(this.options.flowKey, this.baseUrl), s2 = Date.now();
      Z({ session_id: this._sessionId, resume_token: e, at: s2, issued: s2, base_url: this.baseUrl, flow: Q(this.options.flowKey), ...(this.resumeTimeoutS ?? this.options.resumeTimeout) !== void 0 ? { timeout_s: this.resumeTimeoutS ?? this.options.resumeTimeout } : {}, ...n?.consented ? { consented: true } : {} }), !this.onPageHide && typeof window < "u" && (this.onPageHide = () => {
        this._state !== "idle" && this._state !== "ended" && this._state !== "error" && tt({ at: Date.now() });
      }, window.addEventListener("pagehide", this.onPageHide));
    }
    settleResume() {
      this.resumeToken = null, Fe(), (this.resumeTimeoutS ?? this.options.resumeTimeout ?? 30) > 30 ? tt({ ended: true, at: Date.now(), expected: false }) : et();
    }
    expectPageLoad(e) {
      if (this.options.resume === false || typeof window > "u") return () => {
      };
      tt({ expected: true, at: Date.now() });
      let n = () => {
        this.send({ type: "navigating", id: e, page: he() }), this.runner?.voice("resuming");
      };
      return window.addEventListener("pagehide", n, { once: true }), () => {
        window.removeEventListener("pagehide", n), tt({ expected: false });
      };
    }
    async untilQuiet() {
      if (!this.meter.active) return;
      let e = Date.now() + Br;
      for (; Date.now() < e && this._state === "speaking"; ) await new Promise((n) => setTimeout(n, 50));
      for (; Date.now() < e && Date.now() - this.agentLoudAt < Nr; ) await new Promise((n) => setTimeout(n, 50));
    }
    deliver(e) {
      this.loadAcks(), e.type !== "web_action_pending" && (this.answered = [...this.answered.filter((s2) => s2.id !== e.id), e].slice(-Hi));
      let n = this.send(e);
      return !n && e.type !== "web_action_pending" && (this.outbox = [...this.outbox.filter((s2) => s2.id !== e.id), e]), this.saveAcks(), n;
    }
    flushAcks() {
      this.loadAcks(), this.outbox.length && (this.outbox = this.outbox.filter((e) => !this.send(e)), this.saveAcks());
    }
    loadAcks() {
      if (!(!this._sessionId || this.acksFor === this._sessionId)) {
        this.acksFor !== null && (this.outbox = [], this.answered = []), this.acksFor = this._sessionId;
        try {
          let e = typeof sessionStorage < "u" ? sessionStorage.getItem(Ri) : null, n = e ? JSON.parse(e) : null;
          n && n.session_id === this._sessionId && (this.outbox = [...n.outbox, ...this.outbox], this.answered = [...n.answered, ...this.answered].slice(-Hi));
        } catch {
        }
      }
    }
    saveAcks() {
      if (!(!this._sessionId || this.acksFor !== this._sessionId)) try {
        if (typeof sessionStorage > "u") return;
        let e = { session_id: this._sessionId, outbox: this.outbox, answered: this.answered };
        sessionStorage.setItem(Ri, JSON.stringify(e));
      } catch {
      }
    }
    send(e) {
      if (this.channel?.readyState !== "open") return false;
      try {
        return this.channel.send(JSON.stringify(e)), true;
      } catch {
        return false;
      }
    }
    end(e) {
      this.generation++;
      let n = e === "user" && this.send({ type: "end" });
      this.settleResume(), this.closeReply(true), this.teardown(n), this.setState("ended"), this.emit("ended", { reason: e, seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1e3) : 0, sessionId: this._sessionId }), this.startedAt = 0;
    }
    fail(e) {
      $.error(e.message);
      let n = this.startedAt > 0;
      this.generation++, this.settleResume(), this.closeReply(true), this.teardown(), this.setState("error"), this.emit("error", e), n && this.emit("ended", { reason: "error", seconds: Math.round((Date.now() - this.startedAt) / 1e3), sessionId: this._sessionId }), this.startedAt = 0;
    }
    teardown(e = false) {
      this.unwatchTabLinks(), this.talkHeld = false, this.unwatchTalkRelease(), this.clearTalkTimer(), this._talk = "idle", this.clearTimer("stableTimer"), this.clearTimer("disconnectTimer"), this.meter.stop(), this.runner?.clear(), this.snapshot?.stop(), this.siteMap?.flush(), this.closePeer(e), this.stopTracks(), this.audioEl && (this.audioEl.srcObject = null);
    }
    closePeer(e = false) {
      let n = this.pc, s2 = this.channel;
      if (this.pc = null, this.channel = null, !n) return;
      n.ontrack = null, n.onconnectionstatechange = null;
      let o = () => {
        try {
          n.close();
        } catch {
        }
      };
      if (!e || s2?.readyState !== "open") return o();
      let r = Date.now(), a2 = () => {
        let l = s2.readyState === "open" ? s2.bufferedAmount : 0;
        if (Date.now() - r >= Or) return o();
        if (l === 0) return void setTimeout(o, Dr);
        setTimeout(a2, 20);
      };
      a2();
    }
    stopTracks() {
      this.stopScreen(), this.mic?.getTracks().forEach((e) => e.stop()), this.mic = null;
    }
    clearTimer(e) {
      let n = this[e];
      n && clearTimeout(n), this[e] = null;
    }
    voiceFor(e) {
      if (e === "listening" && this.readingPage) return "reading";
      if (e !== "connecting") return e;
      if (this.retries > 0) return "reconnecting";
      let n = this.options.flowKey;
      return n && this.options.resume !== false && q(n, this.baseUrl) ? "resuming" : "connecting";
    }
    reading(e) {
      this.readingTimer && clearTimeout(this.readingTimer), this.readingTimer = e ? setTimeout(() => this.reading(false), Xr) : null, this.readingPage !== e && (this.readingPage = e, this.runner?.voice(this.voiceFor(this._state)));
    }
    setState(e) {
      this._state !== e && (this._state = e, (e === "speaking" || e === "idle" || e === "ended" || e === "error") && this.reading(false), $.debug(`state: ${e}`), this.runner?.present(e === "connecting" || e === "listening" || e === "speaking"), this.runner?.voice(this.hushed && e === "speaking" ? "listening" : this.voiceFor(e)), this.emit("state", e));
    }
  };
  Ot.llm = "VoxioSession: one browser voice call with a flow's agent over WebRTC. new VoxioSession({flowKey, environment?, media?, webActions?}) or createSession(). Methods: start() (from a click), stop(), destroy(), mute(), setMicrophone(id), sendText(text), sendAgentInput(obj). Getters: state, muted, sessionId, requiredInput, localStream. Events: state, reply, agent, inputRequest, level, mute, agentAudio, agentVideo, webAction, webActionResult, message, ended, error. Related: <voxio-agent> widget and useVoxioSession (wrap it), WebActionRunner (runs page actions), Voxio (server SDK).";
  var Xr = 2e4;
  function Ni(i) {
    return new Ot(i);
  }
  function Jr() {
    if (typeof document > "u") return null;
    let i = document.createElement("canvas");
    i.width = 2, i.height = 2;
    let t = i.captureStream;
    return typeof t != "function" ? null : (i.getContext("2d")?.fillRect(0, 0, 2, 2), t.call(i, 1).getVideoTracks()[0] ?? null);
  }
  Pt.llm = "cleanAgentText(text, streaming?, keepCues?): removes <|marker|> tokens and, unless keepCues (SessionOptions.keepCues), [cue] tags; with streaming, also hides a half-sent marker at the end. Used for AgentReply.text. Related: VoxioSession 'reply' event.";
  Ni.llm = "createSession(options): returns new VoxioSession(options). Related: VoxioSession, the <voxio-agent> widget (wraps it), useVoxioSession (React hook).";
  function Qr() {
    return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
  var ue = class extends V {
    constructor(e) {
      super();
      this.options = e;
      this.pc = null;
      this.channel = null;
      this.mic = null;
      this.pending = /* @__PURE__ */ new Map();
      this._state = null;
      this.closed = false;
      if (!e?.token) throw new TypeError("SupervisorSession needs a token from voxio.takeover.token().");
      this.voiceUrl = p("voice", e, e.baseUrl);
    }
    get state() {
      return this._state;
    }
    get mode() {
      return this._mode;
    }
    async connect() {
      if (this.pc) return;
      let e = this.options.env ?? {};
      try {
        let h = e.getUserMedia ?? ((p2) => navigator.mediaDevices.getUserMedia(p2));
        this.mic = await h({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...this.options.microphone ? { deviceId: { exact: this.options.microphone } } : {} } });
      } catch (h) {
        throw this.failWith(vt(h));
      }
      let n = e.RTCPeerConnection ?? RTCPeerConnection, s2 = new n({ iceServers: this.options.iceServers ?? [] });
      this.pc = s2;
      for (let h of this.mic.getAudioTracks()) s2.addTrack(h, this.mic);
      let o = s2.createDataChannel("supervisor", { ordered: true });
      this.channel = o;
      let r = new Promise((h) => o.onopen = () => h());
      o.onmessage = (h) => this.onMessage(h.data), o.onclose = () => this.close(), s2.ontrack = (h) => this.emit("audio", h.streams[0] ?? new MediaStream([h.track])), s2.onconnectionstatechange = () => {
        (s2.connectionState === "failed" || s2.connectionState === "closed") && this.close();
      }, await s2.setLocalDescription(await s2.createOffer()), await Zr(s2);
      let a2 = e.fetch ?? fetch, l;
      try {
        l = await a2(`${this.voiceUrl}/rtc/offer/supervisor`, { method: "POST", headers: { "Content-Type": "application/json", token: this.options.token }, body: JSON.stringify({ sdp: s2.localDescription?.sdp, type: s2.localDescription?.type }) });
      } catch {
        throw this.failWith(new M("network", "Could not reach the voice server."));
      }
      if (!l.ok) throw this.failWith(yt(l.status, await wt(l)));
      let c = await l.json();
      await s2.setRemoteDescription({ type: c.type, sdp: c.sdp });
      let d, u3 = new Promise((h, p2) => {
        d = setTimeout(() => p2(new M("network", "The supervisor connection did not open.")), 2e4);
      });
      try {
        await Promise.race([r, u3]);
      } catch (h) {
        throw this.failWith(h);
      } finally {
        clearTimeout(d);
      }
      this.emit("open");
    }
    whisper(e, n = {}) {
      return this.command({ type: "whisper", text: e, ...n.sender ? { sender: n.sender } : {} });
    }
    adopt(e, n = {}) {
      return this.whisper(`<Adopt>${e}</>`, n);
    }
    say(e, n = {}) {
      return this.whisper(`<Say this>${e}</>`, n);
    }
    hold(e = "relay") {
      return this.command({ type: "hold", mode: e });
    }
    resume() {
      return this.command({ type: "resume" });
    }
    status() {
      return this.command({ type: "status" });
    }
    mute(e = true) {
      this.mic?.getAudioTracks().forEach((n) => n.enabled = !e);
    }
    command(e) {
      let n = this.channel;
      if (!n || n.readyState !== "open") return Promise.reject(new M("network", "The supervisor connection is not open."));
      let s2 = e.id ?? Qr();
      return new Promise((o, r) => {
        let a2 = setTimeout(() => {
          this.pending.delete(s2), r(new M("network", `No answer to "${e.type}".`));
        }, this.options.commandTimeoutMs ?? 1e4);
        this.pending.set(s2, (l) => {
          clearTimeout(a2), o(l);
        }), n.send(JSON.stringify({ ...e, id: s2 }));
      });
    }
    close() {
      if (!this.closed) {
        this.closed = true, this.mic?.getTracks().forEach((e) => e.stop()), this.mic = null;
        try {
          this.pc?.close();
        } catch {
        }
        this.pc = null, this.channel = null;
        for (let e of this.pending.values()) e({ type: "ack", ok: false, code: "closed", error: "The connection closed." });
        this.pending.clear(), this.emit("closed");
      }
    }
    onMessage(e) {
      let n;
      try {
        n = typeof e == "string" ? JSON.parse(e) : e;
      } catch {
        return;
      }
      if (!(!n || typeof n != "object")) {
        if (n.type === "ack") {
          let s2 = n;
          typeof s2.state == "string" && this.setState(s2.state, s2.mode);
          let o = typeof s2.id == "string" ? this.pending.get(s2.id) : void 0;
          o && (this.pending.delete(s2.id), o(s2));
          return;
        }
        if (n.type === "state" && typeof n.state == "string") {
          this.setState(n.state, n.mode);
          return;
        }
        if (n.type === "timeout_warning") {
          this.emit("timeoutWarning", { seconds: Number(n.seconds) || 0 });
          return;
        }
        this.emit("message", n);
      }
    }
    setState(e, n) {
      e === this._state && n === this._mode || (this._state = e, this._mode = n ?? void 0, this.emit("state", { state: e, mode: this._mode }));
    }
    failWith(e) {
      return this.emit("error", e), this.close(), e;
    }
  };
  ue.llm = "SupervisorSession (voxioagent/client): the supervisor's browser in a live takeover. new SupervisorSession({token, iceServers, environment}) with a token from voxio.takeover.token(sessionId) (server). connect(); whisper(text) (next agent turn), adopt(text) (every turn), say(text) (spoken in the agent's voice), hold('relay'|'direct'), resume(), status(), mute(), close(). Events: open, state, timeoutWarning, audio, closed, error. Each command resolves with a TakeoverAck ({ok, code, error}). Related: VoxioSession (the caller's side), Takeover (server).";
  function Zr(i) {
    return i.iceGatheringState === "complete" ? Promise.resolve() : new Promise((t) => {
      let e = () => {
        clearTimeout(s2), i.removeEventListener("icegatheringstatechange", n), t();
      }, n = () => {
        i.iceGatheringState === "complete" && e();
      }, s2 = setTimeout(e, 3e3);
      i.addEventListener("icegatheringstatechange", n);
    });
  }

  // ../../voice-bot-sdk/node_modules/.pnpm/dompurify@3.4.16/node_modules/dompurify/dist/purify.es.mjs
  function _OverloadYield(e, d) {
    this.v = e, this.k = d;
  }
  function _arrayLikeToArray(r, a2) {
    (null == a2 || a2 > r.length) && (a2 = r.length);
    for (var e = 0, n = Array(a2); e < a2; e++) n[e] = r[e];
    return n;
  }
  function _arrayWithHoles(r) {
    if (Array.isArray(r)) return r;
  }
  function _iterableToArrayLimit(r, l) {
    var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
    if (null != t) {
      var e, n, i, u3, a2 = [], f2 = true, o = false;
      try {
        if (i = (t = t.call(r)).next, 0 === l) {
          if (Object(t) !== t) return;
          f2 = false;
        } else for (; !(f2 = (e = i.call(t)).done) && (a2.push(e.value), a2.length !== l); f2 = true) ;
      } catch (r2) {
        o = true, n = r2;
      } finally {
        try {
          if (!f2 && null != t.return && (u3 = t.return(), Object(u3) !== u3)) return;
        } finally {
          if (o) throw n;
        }
      }
      return a2;
    }
  }
  function _nonIterableRest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  function _slicedToArray(r, e) {
    return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
  }
  function _unsupportedIterableToArray(r, a2) {
    if (r) {
      if ("string" == typeof r) return _arrayLikeToArray(r, a2);
      var t = {}.toString.call(r).slice(8, -1);
      return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a2) : void 0;
    }
  }
  function AsyncGenerator(e) {
    var t, n;
    function resume(t2, n2) {
      try {
        var r = e[t2](n2), o = r.value, u3 = o instanceof _OverloadYield;
        Promise.resolve(u3 ? o.v : o).then(function(n3) {
          if (u3) {
            var i = "return" === t2 && o.k ? t2 : "next";
            if (!o.k || n3.done) return resume(i, n3);
            n3 = e[i](n3).value;
          }
          settle(!!r.done, n3);
        }, function(e2) {
          resume("throw", e2);
        });
      } catch (e2) {
        settle(2, e2);
      }
    }
    function settle(e2, r) {
      2 === e2 ? t.reject(r) : t.resolve({
        value: r,
        done: e2
      }), (t = t.next) ? resume(t.key, t.arg) : n = null;
    }
    this._invoke = function(e2, r) {
      return new Promise(function(o, u3) {
        var i = {
          key: e2,
          arg: r,
          resolve: o,
          reject: u3,
          next: null
        };
        n ? n = n.next = i : (t = n = i, resume(e2, r));
      });
    }, "function" != typeof e.return && (this.return = void 0);
  }
  AsyncGenerator.prototype["function" == typeof Symbol && Symbol.asyncIterator || "@@asyncIterator"] = function() {
    return this;
  }, AsyncGenerator.prototype.next = function(e) {
    return this._invoke("next", e);
  }, AsyncGenerator.prototype.throw = function(e) {
    return this._invoke("throw", e);
  }, AsyncGenerator.prototype.return = function(e) {
    return this._invoke("return", e);
  };
  var entries = Object.entries;
  var setPrototypeOf = Object.setPrototypeOf;
  var isFrozen = Object.isFrozen;
  var getPrototypeOf = Object.getPrototypeOf;
  var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  var freeze = Object.freeze;
  var seal = Object.seal;
  var create = Object.create;
  var _ref = typeof Reflect !== "undefined" && Reflect;
  var apply = _ref.apply;
  var construct = _ref.construct;
  if (!freeze) freeze = function freeze2(x3) {
    return x3;
  };
  if (!seal) seal = function seal2(x3) {
    return x3;
  };
  if (!apply) apply = function apply2(func, thisArg) {
    for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
    return func.apply(thisArg, args);
  };
  if (!construct) construct = function construct2(Func) {
    for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) args[_key2 - 1] = arguments[_key2];
    return new Func(...args);
  };
  var arrayForEach = unapply(Array.prototype.forEach);
  Array.prototype.indexOf;
  var arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
  var arrayPop = unapply(Array.prototype.pop);
  var arrayPush = unapply(Array.prototype.push);
  Array.prototype.slice;
  var arraySplice = unapply(Array.prototype.splice);
  var arrayIsArray = Array.isArray;
  var stringToLowerCase = unapply(String.prototype.toLowerCase);
  var stringToString = unapply(String.prototype.toString);
  var stringMatch = unapply(String.prototype.match);
  var stringReplace = unapply(String.prototype.replace);
  var stringIndexOf = unapply(String.prototype.indexOf);
  var stringTrim = unapply(String.prototype.trim);
  var numberToString = unapply(Number.prototype.toString);
  var booleanToString = unapply(Boolean.prototype.toString);
  var bigintToString = typeof BigInt === "undefined" ? null : unapply(BigInt.prototype.toString);
  var symbolToString = typeof Symbol === "undefined" ? null : unapply(Symbol.prototype.toString);
  var objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
  var objectToString = unapply(Object.prototype.toString);
  var regExpTest = unapply(RegExp.prototype.test);
  var typeErrorCreate = unconstruct(TypeError);
  function unapply(func) {
    return function(thisArg) {
      if (thisArg instanceof RegExp) thisArg.lastIndex = 0;
      for (var _len3 = arguments.length, args = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) args[_key3 - 1] = arguments[_key3];
      return apply(func, thisArg, args);
    };
  }
  function unconstruct(Func) {
    return function() {
      for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) args[_key4] = arguments[_key4];
      return construct(Func, args);
    };
  }
  function addToSet(set, array) {
    let transformCaseFunc = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : stringToLowerCase;
    if (setPrototypeOf) setPrototypeOf(set, null);
    if (!arrayIsArray(array)) return set;
    let l = array.length;
    while (l--) {
      let element = array[l];
      if (typeof element === "string") {
        const lcElement = transformCaseFunc(element);
        if (lcElement !== element) {
          if (!isFrozen(array)) array[l] = lcElement;
          element = lcElement;
        }
      }
      set[element] = true;
    }
    return set;
  }
  function cleanArray(array) {
    for (let index = 0; index < array.length; index++) if (!objectHasOwnProperty(array, index)) array[index] = null;
    return array;
  }
  function clone(object) {
    const newObject = create(null);
    for (const _ref2 of entries(object)) {
      var _ref3 = _slicedToArray(_ref2, 2);
      const property = _ref3[0];
      const value = _ref3[1];
      if (objectHasOwnProperty(object, property)) {
        if (arrayIsArray(value)) newObject[property] = cleanArray(value);
        else if (value && typeof value === "object" && value.constructor === Object) newObject[property] = clone(value);
        else newObject[property] = value;
      }
    }
    return newObject;
  }
  function stringifyValue(value) {
    switch (typeof value) {
      case "string":
        return value;
      case "number":
        return numberToString(value);
      case "boolean":
        return booleanToString(value);
      case "bigint":
        return bigintToString ? bigintToString(value) : "0";
      case "symbol":
        return symbolToString ? symbolToString(value) : "Symbol()";
      case "undefined":
        return objectToString(value);
      case "function":
      case "object": {
        if (value === null) return objectToString(value);
        const valueAsRecord = value;
        const valueToString = lookupGetter(valueAsRecord, "toString");
        if (typeof valueToString === "function") {
          const stringified = valueToString(valueAsRecord);
          return typeof stringified === "string" ? stringified : objectToString(stringified);
        }
        return objectToString(value);
      }
      default:
        return objectToString(value);
    }
  }
  function lookupGetter(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) {
        if (desc.get) return unapply(desc.get);
        if (typeof desc.value === "function") return unapply(desc.value);
      }
      object = getPrototypeOf(object);
    }
    function fallbackValue() {
      return null;
    }
    return fallbackValue;
  }
  function isRegex(value) {
    try {
      regExpTest(value, "");
      return true;
    } catch (_unused) {
      return false;
    }
  }
  var html$1 = freeze([
    "a",
    "abbr",
    "acronym",
    "address",
    "area",
    "article",
    "aside",
    "audio",
    "b",
    "bdi",
    "bdo",
    "big",
    "blink",
    "blockquote",
    "body",
    "br",
    "button",
    "canvas",
    "caption",
    "center",
    "cite",
    "code",
    "col",
    "colgroup",
    "content",
    "data",
    "datalist",
    "dd",
    "decorator",
    "del",
    "details",
    "dfn",
    "dialog",
    "dir",
    "div",
    "dl",
    "dt",
    "element",
    "em",
    "fieldset",
    "figcaption",
    "figure",
    "font",
    "footer",
    "form",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "header",
    "hgroup",
    "hr",
    "html",
    "i",
    "img",
    "input",
    "ins",
    "kbd",
    "label",
    "legend",
    "li",
    "main",
    "map",
    "mark",
    "marquee",
    "menu",
    "menuitem",
    "meter",
    "nav",
    "nobr",
    "ol",
    "optgroup",
    "option",
    "output",
    "p",
    "picture",
    "pre",
    "progress",
    "q",
    "rp",
    "rt",
    "ruby",
    "s",
    "samp",
    "search",
    "section",
    "select",
    "shadow",
    "slot",
    "small",
    "source",
    "spacer",
    "span",
    "strike",
    "strong",
    "style",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "template",
    "textarea",
    "tfoot",
    "th",
    "thead",
    "time",
    "tr",
    "track",
    "tt",
    "u",
    "ul",
    "var",
    "video",
    "wbr"
  ]);
  var svg$1 = freeze([
    "svg",
    "a",
    "altglyph",
    "altglyphdef",
    "altglyphitem",
    "animatecolor",
    "animatemotion",
    "animatetransform",
    "circle",
    "clippath",
    "defs",
    "desc",
    "ellipse",
    "enterkeyhint",
    "exportparts",
    "filter",
    "font",
    "g",
    "glyph",
    "glyphref",
    "hkern",
    "image",
    "inputmode",
    "line",
    "lineargradient",
    "marker",
    "mask",
    "metadata",
    "mpath",
    "part",
    "path",
    "pattern",
    "polygon",
    "polyline",
    "radialgradient",
    "rect",
    "stop",
    "style",
    "switch",
    "symbol",
    "text",
    "textpath",
    "title",
    "tref",
    "tspan",
    "view",
    "vkern"
  ]);
  var svgFilters = freeze([
    "feBlend",
    "feColorMatrix",
    "feComponentTransfer",
    "feComposite",
    "feConvolveMatrix",
    "feDiffuseLighting",
    "feDisplacementMap",
    "feDistantLight",
    "feDropShadow",
    "feFlood",
    "feFuncA",
    "feFuncB",
    "feFuncG",
    "feFuncR",
    "feGaussianBlur",
    "feImage",
    "feMerge",
    "feMergeNode",
    "feMorphology",
    "feOffset",
    "fePointLight",
    "feSpecularLighting",
    "feSpotLight",
    "feTile",
    "feTurbulence"
  ]);
  var svgDisallowed = freeze([
    "animate",
    "color-profile",
    "cursor",
    "discard",
    "font-face",
    "font-face-format",
    "font-face-name",
    "font-face-src",
    "font-face-uri",
    "foreignobject",
    "hatch",
    "hatchpath",
    "mesh",
    "meshgradient",
    "meshpatch",
    "meshrow",
    "missing-glyph",
    "script",
    "set",
    "solidcolor",
    "unknown",
    "use"
  ]);
  var mathMl$1 = freeze([
    "math",
    "menclose",
    "merror",
    "mfenced",
    "mfrac",
    "mglyph",
    "mi",
    "mlabeledtr",
    "mmultiscripts",
    "mn",
    "mo",
    "mover",
    "mpadded",
    "mphantom",
    "mroot",
    "mrow",
    "ms",
    "mspace",
    "msqrt",
    "mstyle",
    "msub",
    "msup",
    "msubsup",
    "mtable",
    "mtd",
    "mtext",
    "mtr",
    "munder",
    "munderover",
    "mprescripts"
  ]);
  var mathMlDisallowed = freeze([
    "maction",
    "maligngroup",
    "malignmark",
    "mlongdiv",
    "mscarries",
    "mscarry",
    "msgroup",
    "mstack",
    "msline",
    "msrow",
    "semantics",
    "annotation",
    "annotation-xml",
    "mprescripts",
    "none"
  ]);
  var text = freeze(["#text"]);
  var html = freeze([
    "accept",
    "action",
    "align",
    "alt",
    "autocapitalize",
    "autocomplete",
    "autopictureinpicture",
    "autoplay",
    "background",
    "bgcolor",
    "border",
    "capture",
    "cellpadding",
    "cellspacing",
    "checked",
    "cite",
    "class",
    "clear",
    "color",
    "cols",
    "colspan",
    "command",
    "commandfor",
    "controls",
    "controlslist",
    "coords",
    "crossorigin",
    "datetime",
    "decoding",
    "default",
    "dir",
    "disabled",
    "disablepictureinpicture",
    "disableremoteplayback",
    "download",
    "draggable",
    "enctype",
    "enterkeyhint",
    "exportparts",
    "face",
    "for",
    "headers",
    "height",
    "hidden",
    "high",
    "href",
    "hreflang",
    "id",
    "inert",
    "inputmode",
    "integrity",
    "ismap",
    "kind",
    "label",
    "lang",
    "list",
    "loading",
    "loop",
    "low",
    "max",
    "maxlength",
    "media",
    "method",
    "min",
    "minlength",
    "multiple",
    "muted",
    "name",
    "nonce",
    "noshade",
    "novalidate",
    "nowrap",
    "open",
    "optimum",
    "part",
    "pattern",
    "placeholder",
    "playsinline",
    "popover",
    "popovertarget",
    "popovertargetaction",
    "poster",
    "preload",
    "pubdate",
    "radiogroup",
    "readonly",
    "rel",
    "required",
    "rev",
    "reversed",
    "role",
    "rows",
    "rowspan",
    "spellcheck",
    "scope",
    "selected",
    "shape",
    "size",
    "sizes",
    "slot",
    "span",
    "srclang",
    "start",
    "src",
    "srcset",
    "step",
    "style",
    "summary",
    "tabindex",
    "title",
    "translate",
    "type",
    "usemap",
    "valign",
    "value",
    "width",
    "wrap",
    "xmlns"
  ]);
  var svg = freeze([
    "accent-height",
    "accumulate",
    "additive",
    "alignment-baseline",
    "amplitude",
    "ascent",
    "attributename",
    "attributetype",
    "azimuth",
    "basefrequency",
    "baseline-shift",
    "begin",
    "bias",
    "by",
    "class",
    "clip",
    "clippathunits",
    "clip-path",
    "clip-rule",
    "color",
    "color-interpolation",
    "color-interpolation-filters",
    "color-profile",
    "color-rendering",
    "cx",
    "cy",
    "d",
    "dx",
    "dy",
    "diffuseconstant",
    "direction",
    "display",
    "divisor",
    "dominant-baseline",
    "dur",
    "edgemode",
    "elevation",
    "end",
    "exponent",
    "fill",
    "fill-opacity",
    "fill-rule",
    "filter",
    "filterunits",
    "flood-color",
    "flood-opacity",
    "font-family",
    "font-size",
    "font-size-adjust",
    "font-stretch",
    "font-style",
    "font-variant",
    "font-weight",
    "fx",
    "fy",
    "g1",
    "g2",
    "glyph-name",
    "glyphref",
    "gradientunits",
    "gradienttransform",
    "height",
    "href",
    "id",
    "image-rendering",
    "in",
    "in2",
    "intercept",
    "k",
    "k1",
    "k2",
    "k3",
    "k4",
    "kerning",
    "keypoints",
    "keysplines",
    "keytimes",
    "lang",
    "lengthadjust",
    "letter-spacing",
    "kernelmatrix",
    "kernelunitlength",
    "lighting-color",
    "local",
    "marker-end",
    "marker-mid",
    "marker-start",
    "markerheight",
    "markerunits",
    "markerwidth",
    "maskcontentunits",
    "maskunits",
    "max",
    "mask",
    "mask-type",
    "media",
    "method",
    "mode",
    "min",
    "name",
    "numoctaves",
    "offset",
    "operator",
    "opacity",
    "order",
    "orient",
    "orientation",
    "origin",
    "overflow",
    "paint-order",
    "path",
    "pathlength",
    "patterncontentunits",
    "patterntransform",
    "patternunits",
    "pointer-events",
    "points",
    "preservealpha",
    "preserveaspectratio",
    "primitiveunits",
    "r",
    "rx",
    "ry",
    "radius",
    "refx",
    "refy",
    "repeatcount",
    "repeatdur",
    "restart",
    "result",
    "rotate",
    "scale",
    "seed",
    "shape-rendering",
    "slope",
    "specularconstant",
    "specularexponent",
    "spreadmethod",
    "startoffset",
    "stddeviation",
    "stitchtiles",
    "stop-color",
    "stop-opacity",
    "stroke-dasharray",
    "stroke-dashoffset",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-miterlimit",
    "stroke-opacity",
    "stroke",
    "stroke-width",
    "style",
    "surfacescale",
    "systemlanguage",
    "tabindex",
    "tablevalues",
    "targetx",
    "targety",
    "transform",
    "transform-origin",
    "text-anchor",
    "text-decoration",
    "text-orientation",
    "text-rendering",
    "textlength",
    "type",
    "u1",
    "u2",
    "unicode",
    "values",
    "vector-effect",
    "viewbox",
    "visibility",
    "version",
    "vert-adv-y",
    "vert-origin-x",
    "vert-origin-y",
    "width",
    "word-spacing",
    "wrap",
    "writing-mode",
    "xchannelselector",
    "ychannelselector",
    "x",
    "x1",
    "x2",
    "xmlns",
    "y",
    "y1",
    "y2",
    "z",
    "zoomandpan"
  ]);
  var mathMl = freeze([
    "accent",
    "accentunder",
    "align",
    "bevelled",
    "close",
    "columnalign",
    "columnlines",
    "columnspacing",
    "columnspan",
    "denomalign",
    "depth",
    "dir",
    "display",
    "displaystyle",
    "encoding",
    "fence",
    "frame",
    "height",
    "href",
    "id",
    "largeop",
    "length",
    "linethickness",
    "lquote",
    "lspace",
    "mathbackground",
    "mathcolor",
    "mathsize",
    "mathvariant",
    "maxsize",
    "minsize",
    "movablelimits",
    "notation",
    "numalign",
    "open",
    "rowalign",
    "rowlines",
    "rowspacing",
    "rowspan",
    "rspace",
    "rquote",
    "scriptlevel",
    "scriptminsize",
    "scriptsizemultiplier",
    "selection",
    "separator",
    "separators",
    "stretchy",
    "subscriptshift",
    "supscriptshift",
    "symmetric",
    "voffset",
    "width",
    "xmlns"
  ]);
  var xml = freeze([
    "xlink:href",
    "xml:id",
    "xlink:title",
    "xml:space",
    "xmlns:xlink"
  ]);
  var MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
  var ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
  var TMPLIT_EXPR = seal(/\${[\w\W]*/g);
  var DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);
  var ARIA_ATTR = seal(/^aria-[\-\w]+$/);
  var IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);
  var IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
  var ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);
  var DOCTYPE_NAME = seal(/^html$/i);
  var CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
  var ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
  var COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
  var FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
  var SELF_CLOSING_TAG = seal(/\/>/i);
  var NODE_TYPE = {
    element: 1,
    attribute: 2,
    text: 3,
    cdataSection: 4,
    entityReference: 5,
    entityNode: 6,
    processingInstruction: 7,
    comment: 8,
    document: 9,
    documentType: 10,
    documentFragment: 11,
    notation: 12
  };
  var LITERAL_TEXT_ELEMENT_NAMES = [
    "style",
    "script",
    "xmp",
    "iframe",
    "noembed",
    "noframes",
    "plaintext",
    "noscript"
  ];
  var LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, LITERAL_TEXT_ELEMENT_NAMES));
  var LITERAL_TEXT_CLOSE = (function() {
    const map = {};
    arrayForEach(LITERAL_TEXT_ELEMENT_NAMES, (name) => {
      map[name] = seal(new RegExp("</" + name + "(?=[\\t\\n\\f\\r />])", "i"));
    });
    return freeze(map);
  })();
  var getGlobal = function getGlobal2() {
    return typeof window === "undefined" ? null : window;
  };
  var _createTrustedTypesPolicy = function _createTrustedTypesPolicy2(trustedTypes, purifyHostElement) {
    if (typeof trustedTypes !== "object" || typeof trustedTypes.createPolicy !== "function") return null;
    let suffix = null;
    const ATTR_NAME = "data-tt-policy-suffix";
    if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) suffix = purifyHostElement.getAttribute(ATTR_NAME);
    const policyName = "dompurify" + (suffix ? "#" + suffix : "");
    try {
      return trustedTypes.createPolicy(policyName, {
        createHTML(html2) {
          return html2;
        },
        createScriptURL(scriptUrl) {
          return scriptUrl;
        }
      });
    } catch (_2) {
      console.warn("TrustedTypes policy " + policyName + " could not be created.");
      return null;
    }
  };
  var _createHooksMap = function _createHooksMap2() {
    return {
      afterSanitizeAttributes: [],
      afterSanitizeElements: [],
      afterSanitizeShadowDOM: [],
      beforeSanitizeAttributes: [],
      beforeSanitizeElements: [],
      beforeSanitizeShadowDOM: [],
      uponSanitizeAttribute: [],
      uponSanitizeElement: [],
      uponSanitizeShadowNode: []
    };
  };
  var _resolveSetOption = function _resolveSetOption2(cfg2, key, fallback, options) {
    return objectHasOwnProperty(cfg2, key) && arrayIsArray(cfg2[key]) ? addToSet(options.base ? clone(options.base) : {}, cfg2[key], options.transform) : fallback;
  };
  var _resolveObjectOption = function _resolveObjectOption2(cfg2, key, makeFallback) {
    const value = objectHasOwnProperty(cfg2, key) ? cfg2[key] : void 0;
    return value && typeof value === "object" ? clone(value) : makeFallback();
  };
  function createDOMPurify() {
    let window2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : getGlobal();
    const DOMPurify = (root) => createDOMPurify(root);
    DOMPurify.version = "3.4.16";
    DOMPurify.removed = [];
    if (!window2 || !window2.document || window2.document.nodeType !== NODE_TYPE.document || !window2.Element) {
      DOMPurify.isSupported = false;
      return DOMPurify;
    }
    let document2 = window2.document;
    const originalDocument = document2;
    const currentScript = originalDocument.currentScript;
    window2.DocumentFragment;
    const HTMLTemplateElement = window2.HTMLTemplateElement, Node2 = window2.Node, Element2 = window2.Element, NodeFilter2 = window2.NodeFilter;
    window2.NamedNodeMap === void 0 && (window2.NamedNodeMap || window2.MozNamedAttrMap);
    window2.HTMLFormElement;
    const DOMParser2 = window2.DOMParser, trustedTypes = window2.trustedTypes;
    const ElementPrototype = Element2.prototype;
    const cloneNode = lookupGetter(ElementPrototype, "cloneNode");
    const remove = lookupGetter(ElementPrototype, "remove");
    const removeAttributeNode = lookupGetter(ElementPrototype, "removeAttributeNode");
    const getNextSibling = lookupGetter(ElementPrototype, "nextSibling");
    const getChildNodes = lookupGetter(ElementPrototype, "childNodes");
    const getParentNode = lookupGetter(ElementPrototype, "parentNode");
    const getShadowRoot = lookupGetter(ElementPrototype, "shadowRoot");
    const getAttributes = lookupGetter(ElementPrototype, "attributes");
    const getNodeType = Node2 && Node2.prototype ? lookupGetter(Node2.prototype, "nodeType") : null;
    const getNodeName = Node2 && Node2.prototype ? lookupGetter(Node2.prototype, "nodeName") : null;
    const getOwnerDocument = Node2 && Node2.prototype ? lookupGetter(Node2.prototype, "ownerDocument") : null;
    const _readNodeType = function _readNodeType2(node) {
      return getNodeType ? getNodeType(node) : node.nodeType;
    };
    const _readNodeName = function _readNodeName2(node) {
      return getNodeName ? getNodeName(node) : node.nodeName;
    };
    if (typeof HTMLTemplateElement === "function") {
      const template = document2.createElement("template");
      if (template.content && template.content.ownerDocument) document2 = template.content.ownerDocument;
    }
    let trustedTypesPolicy;
    let emptyHTML = "";
    let defaultTrustedTypesPolicy;
    let defaultTrustedTypesPolicyResolved = false;
    let IN_TRUSTED_TYPES_POLICY = 0;
    const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy2() {
      if (IN_TRUSTED_TYPES_POLICY > 0) throw typeErrorCreate('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.');
    };
    const _createTrustedHTML = function _createTrustedHTML2(html2) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createHTML(html2);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _createTrustedScriptURL = function _createTrustedScriptURL2(scriptUrl) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createScriptURL(scriptUrl);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy2() {
      if (!defaultTrustedTypesPolicyResolved) {
        defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
        defaultTrustedTypesPolicyResolved = true;
      }
      return defaultTrustedTypesPolicy;
    };
    const _document = document2, implementation = _document.implementation, createNodeIterator = _document.createNodeIterator, createDocumentFragment = _document.createDocumentFragment, getElementsByTagName = _document.getElementsByTagName;
    const importNode = originalDocument.importNode;
    let hooks = _createHooksMap();
    DOMPurify.isSupported = typeof entries === "function" && typeof getParentNode === "function" && implementation && implementation.createHTMLDocument !== void 0;
    const MUSTACHE_EXPR$1 = MUSTACHE_EXPR, ERB_EXPR$1 = ERB_EXPR, TMPLIT_EXPR$1 = TMPLIT_EXPR, DATA_ATTR$1 = DATA_ATTR, ARIA_ATTR$1 = ARIA_ATTR, IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA, ATTR_WHITESPACE$1 = ATTR_WHITESPACE, CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
    let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
    let ALLOWED_TAGS = null;
    const DEFAULT_ALLOWED_TAGS = addToSet({}, [
      ...html$1,
      ...svg$1,
      ...svgFilters,
      ...mathMl$1,
      ...text
    ]);
    let ALLOWED_ATTR = null;
    const DEFAULT_ALLOWED_ATTR = addToSet({}, [
      ...html,
      ...svg,
      ...mathMl,
      ...xml
    ]);
    let CUSTOM_ELEMENT_HANDLING = Object.seal(create(null, {
      tagNameCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeNameCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      allowCustomizedBuiltInElements: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: false
      }
    }));
    let FORBID_TAGS = null;
    let FORBID_ATTR = null;
    const EXTRA_ELEMENT_HANDLING = Object.seal(create(null, {
      tagCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      }
    }));
    let ALLOW_ARIA_ATTR = true;
    let ALLOW_DATA_ATTR = true;
    let ALLOW_UNKNOWN_PROTOCOLS = false;
    let ALLOW_SELF_CLOSE_IN_ATTR = true;
    let SAFE_FOR_TEMPLATES = false;
    let SAFE_FOR_XML = true;
    let WHOLE_DOCUMENT = false;
    let SET_CONFIG = false;
    let SET_CONFIG_ALLOWED_TAGS = null;
    let SET_CONFIG_ALLOWED_ATTR = null;
    let FORCE_BODY = false;
    let RETURN_DOM = false;
    let RETURN_DOM_FRAGMENT = false;
    let RETURN_TRUSTED_TYPE = false;
    let SANITIZE_DOM = true;
    let SANITIZE_NAMED_PROPS = false;
    const SANITIZE_NAMED_PROPS_PREFIX = "user-content-";
    let KEEP_CONTENT = true;
    let IN_PLACE = false;
    let USE_PROFILES = {};
    let FORBID_CONTENTS = null;
    const DEFAULT_FORBID_CONTENTS = addToSet({}, [
      "annotation-xml",
      "audio",
      "colgroup",
      "desc",
      "foreignobject",
      "head",
      "iframe",
      "math",
      "mi",
      "mn",
      "mo",
      "ms",
      "mtext",
      "noembed",
      "noframes",
      "noscript",
      "plaintext",
      "script",
      "selectedcontent",
      "style",
      "svg",
      "template",
      "thead",
      "title",
      "video",
      "xmp"
    ]);
    let DATA_URI_TAGS = null;
    const DEFAULT_DATA_URI_TAGS = addToSet({}, [
      "audio",
      "video",
      "img",
      "source",
      "image",
      "track"
    ]);
    let URI_SAFE_ATTRIBUTES = null;
    const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, [
      "alt",
      "class",
      "for",
      "id",
      "label",
      "name",
      "pattern",
      "placeholder",
      "role",
      "summary",
      "title",
      "value",
      "style",
      "xmlns"
    ]);
    const MATHML_NAMESPACE = "http://www.w3.org/1998/Math/MathML";
    const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
    let NAMESPACE = HTML_NAMESPACE;
    let IS_EMPTY_INPUT = false;
    let ALLOWED_NAMESPACES = null;
    const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [
      MATHML_NAMESPACE,
      SVG_NAMESPACE,
      HTML_NAMESPACE
    ], stringToString);
    const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze([
      "mi",
      "mo",
      "mn",
      "ms",
      "mtext"
    ]);
    let MATHML_TEXT_INTEGRATION_POINTS = addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
    const DEFAULT_HTML_INTEGRATION_POINTS = freeze(["annotation-xml"]);
    let HTML_INTEGRATION_POINTS = addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS);
    const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, [
      "title",
      "style",
      "font",
      "a",
      "script"
    ]);
    let PARSER_MEDIA_TYPE = null;
    const SUPPORTED_PARSER_MEDIA_TYPES = ["application/xhtml+xml", "text/html"];
    const DEFAULT_PARSER_MEDIA_TYPE = "text/html";
    let transformCaseFunc = null;
    let CONFIG = null;
    const formElement = document2.createElement("form");
    const isRegexOrFunction = function isRegexOrFunction2(testValue) {
      return testValue instanceof RegExp || testValue instanceof Function;
    };
    const _parseConfig = function _parseConfig2() {
      let cfg2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      if (CONFIG && CONFIG === cfg2) return;
      if (!cfg2 || typeof cfg2 !== "object") cfg2 = {};
      cfg2 = clone(cfg2);
      PARSER_MEDIA_TYPE = SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg2.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg2.PARSER_MEDIA_TYPE;
      transformCaseFunc = PARSER_MEDIA_TYPE === "application/xhtml+xml" ? stringToString : stringToLowerCase;
      ALLOWED_TAGS = _resolveSetOption(cfg2, "ALLOWED_TAGS", DEFAULT_ALLOWED_TAGS, { transform: transformCaseFunc });
      ALLOWED_ATTR = _resolveSetOption(cfg2, "ALLOWED_ATTR", DEFAULT_ALLOWED_ATTR, { transform: transformCaseFunc });
      ALLOWED_NAMESPACES = _resolveSetOption(cfg2, "ALLOWED_NAMESPACES", DEFAULT_ALLOWED_NAMESPACES, { transform: stringToString });
      URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg2, "ADD_URI_SAFE_ATTR", DEFAULT_URI_SAFE_ATTRIBUTES, {
        transform: transformCaseFunc,
        base: DEFAULT_URI_SAFE_ATTRIBUTES
      });
      DATA_URI_TAGS = _resolveSetOption(cfg2, "ADD_DATA_URI_TAGS", DEFAULT_DATA_URI_TAGS, {
        transform: transformCaseFunc,
        base: DEFAULT_DATA_URI_TAGS
      });
      FORBID_CONTENTS = _resolveSetOption(cfg2, "FORBID_CONTENTS", DEFAULT_FORBID_CONTENTS, { transform: transformCaseFunc });
      FORBID_TAGS = _resolveSetOption(cfg2, "FORBID_TAGS", clone({}), { transform: transformCaseFunc });
      FORBID_ATTR = _resolveSetOption(cfg2, "FORBID_ATTR", clone({}), { transform: transformCaseFunc });
      USE_PROFILES = objectHasOwnProperty(cfg2, "USE_PROFILES") ? cfg2.USE_PROFILES && typeof cfg2.USE_PROFILES === "object" ? clone(cfg2.USE_PROFILES) : cfg2.USE_PROFILES : false;
      ALLOW_ARIA_ATTR = cfg2.ALLOW_ARIA_ATTR !== false;
      ALLOW_DATA_ATTR = cfg2.ALLOW_DATA_ATTR !== false;
      ALLOW_UNKNOWN_PROTOCOLS = cfg2.ALLOW_UNKNOWN_PROTOCOLS || false;
      ALLOW_SELF_CLOSE_IN_ATTR = cfg2.ALLOW_SELF_CLOSE_IN_ATTR !== false;
      SAFE_FOR_TEMPLATES = cfg2.SAFE_FOR_TEMPLATES || false;
      SAFE_FOR_XML = cfg2.SAFE_FOR_XML !== false;
      WHOLE_DOCUMENT = cfg2.WHOLE_DOCUMENT || false;
      RETURN_DOM = cfg2.RETURN_DOM || false;
      RETURN_DOM_FRAGMENT = cfg2.RETURN_DOM_FRAGMENT || false;
      RETURN_TRUSTED_TYPE = cfg2.RETURN_TRUSTED_TYPE || false;
      FORCE_BODY = cfg2.FORCE_BODY || false;
      SANITIZE_DOM = cfg2.SANITIZE_DOM !== false;
      SANITIZE_NAMED_PROPS = cfg2.SANITIZE_NAMED_PROPS || false;
      KEEP_CONTENT = cfg2.KEEP_CONTENT !== false;
      IN_PLACE = cfg2.IN_PLACE || false;
      IS_ALLOWED_URI$1 = isRegex(cfg2.ALLOWED_URI_REGEXP) ? cfg2.ALLOWED_URI_REGEXP : IS_ALLOWED_URI;
      NAMESPACE = typeof cfg2.NAMESPACE === "string" ? cfg2.NAMESPACE : HTML_NAMESPACE;
      MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg2, "MATHML_TEXT_INTEGRATION_POINTS", () => addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS));
      HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg2, "HTML_INTEGRATION_POINTS", () => addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS));
      const customElementHandling = _resolveObjectOption(cfg2, "CUSTOM_ELEMENT_HANDLING", () => create(null));
      CUSTOM_ELEMENT_HANDLING = create(null);
      if (objectHasOwnProperty(customElementHandling, "tagNameCheck") && isRegexOrFunction(customElementHandling.tagNameCheck)) CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck;
      if (objectHasOwnProperty(customElementHandling, "attributeNameCheck") && isRegexOrFunction(customElementHandling.attributeNameCheck)) CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck;
      if (objectHasOwnProperty(customElementHandling, "allowCustomizedBuiltInElements") && typeof customElementHandling.allowCustomizedBuiltInElements === "boolean") CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements;
      seal(CUSTOM_ELEMENT_HANDLING);
      if (SAFE_FOR_TEMPLATES) ALLOW_DATA_ATTR = false;
      if (RETURN_DOM_FRAGMENT) RETURN_DOM = true;
      if (USE_PROFILES) {
        ALLOWED_TAGS = addToSet({}, text);
        ALLOWED_ATTR = create(null);
        if (USE_PROFILES.html === true) {
          addToSet(ALLOWED_TAGS, html$1);
          addToSet(ALLOWED_ATTR, html);
        }
        if (USE_PROFILES.svg === true) {
          addToSet(ALLOWED_TAGS, svg$1);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.svgFilters === true) {
          addToSet(ALLOWED_TAGS, svgFilters);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.mathMl === true) {
          addToSet(ALLOWED_TAGS, mathMl$1);
          addToSet(ALLOWED_ATTR, mathMl);
          addToSet(ALLOWED_ATTR, xml);
        }
      }
      EXTRA_ELEMENT_HANDLING.tagCheck = null;
      EXTRA_ELEMENT_HANDLING.attributeCheck = null;
      if (objectHasOwnProperty(cfg2, "ADD_TAGS")) {
        if (typeof cfg2.ADD_TAGS === "function") EXTRA_ELEMENT_HANDLING.tagCheck = cfg2.ADD_TAGS;
        else if (arrayIsArray(cfg2.ADD_TAGS)) {
          if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) ALLOWED_TAGS = clone(ALLOWED_TAGS);
          addToSet(ALLOWED_TAGS, cfg2.ADD_TAGS, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg2, "ADD_ATTR")) {
        if (typeof cfg2.ADD_ATTR === "function") EXTRA_ELEMENT_HANDLING.attributeCheck = cfg2.ADD_ATTR;
        else if (arrayIsArray(cfg2.ADD_ATTR)) {
          if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) ALLOWED_ATTR = clone(ALLOWED_ATTR);
          addToSet(ALLOWED_ATTR, cfg2.ADD_ATTR, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg2, "ADD_FORBID_CONTENTS") && arrayIsArray(cfg2.ADD_FORBID_CONTENTS)) {
        if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) FORBID_CONTENTS = clone(FORBID_CONTENTS);
        addToSet(FORBID_CONTENTS, cfg2.ADD_FORBID_CONTENTS, transformCaseFunc);
      }
      if (KEEP_CONTENT) ALLOWED_TAGS["#text"] = true;
      if (WHOLE_DOCUMENT) addToSet(ALLOWED_TAGS, [
        "html",
        "head",
        "body"
      ]);
      if (ALLOWED_TAGS.table) {
        addToSet(ALLOWED_TAGS, ["tbody"]);
        delete FORBID_TAGS.tbody;
      }
      if (cfg2.TRUSTED_TYPES_POLICY) {
        if (typeof cfg2.TRUSTED_TYPES_POLICY.createHTML !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
        if (typeof cfg2.TRUSTED_TYPES_POLICY.createScriptURL !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
        const previousTrustedTypesPolicy = trustedTypesPolicy;
        trustedTypesPolicy = cfg2.TRUSTED_TYPES_POLICY;
        try {
          emptyHTML = _createTrustedHTML("");
        } catch (error) {
          trustedTypesPolicy = previousTrustedTypesPolicy;
          throw error;
        }
      } else if (cfg2.TRUSTED_TYPES_POLICY === null) {
        trustedTypesPolicy = void 0;
        emptyHTML = "";
      } else {
        if (trustedTypesPolicy === void 0) trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
        if (trustedTypesPolicy && typeof emptyHTML === "string") emptyHTML = _createTrustedHTML("");
      }
      if (freeze) freeze(cfg2);
      CONFIG = cfg2;
    };
    const ALL_SVG_TAGS = addToSet({}, [
      ...svg$1,
      ...svgFilters,
      ...svgDisallowed
    ]);
    const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
    const _checkSvgNamespace = function _checkSvgNamespace2(tagName, parent, parentTagName) {
      if (parent.namespaceURI === HTML_NAMESPACE) return tagName === "svg";
      if (parent.namespaceURI === MATHML_NAMESPACE) return tagName === "svg" && (parentTagName === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
      return Boolean(ALL_SVG_TAGS[tagName]);
    };
    const _checkMathMlNamespace = function _checkMathMlNamespace2(tagName, parent, parentTagName) {
      if (parent.namespaceURI === HTML_NAMESPACE) return tagName === "math";
      if (parent.namespaceURI === SVG_NAMESPACE) return tagName === "math" && HTML_INTEGRATION_POINTS[parentTagName];
      return Boolean(ALL_MATHML_TAGS[tagName]);
    };
    const _checkHtmlNamespace = function _checkHtmlNamespace2(tagName, parent, parentTagName) {
      if (parent.namespaceURI === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) return false;
      if (parent.namespaceURI === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) return false;
      return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
    };
    const _checkValidNamespace = function _checkValidNamespace2(element) {
      let parent = getParentNode(element);
      if (!parent || !parent.tagName) parent = {
        namespaceURI: NAMESPACE,
        tagName: "template"
      };
      const tagName = stringToLowerCase(element.tagName);
      const parentTagName = stringToLowerCase(parent.tagName);
      if (!ALLOWED_NAMESPACES[element.namespaceURI]) return false;
      if (element.namespaceURI === SVG_NAMESPACE) return _checkSvgNamespace(tagName, parent, parentTagName);
      if (element.namespaceURI === MATHML_NAMESPACE) return _checkMathMlNamespace(tagName, parent, parentTagName);
      if (element.namespaceURI === HTML_NAMESPACE) return _checkHtmlNamespace(tagName, parent, parentTagName);
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && ALLOWED_NAMESPACES[element.namespaceURI]) return true;
      return false;
    };
    const _forceRemove = function _forceRemove2(node) {
      arrayPush(DOMPurify.removed, { element: node });
      try {
        getParentNode(node).removeChild(node);
      } catch (_2) {
        remove(node);
        if (!getParentNode(node)) throw typeErrorCreate("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
      }
    };
    const _stripAttributeNode = function _stripAttributeNode2(element, attribute, name) {
      try {
        removeAttributeNode(element, attribute);
      } catch (_2) {
        try {
          element.removeAttribute(name);
        } catch (_3) {
        }
      }
    };
    const _neutralizeRoot = function _neutralizeRoot2(root) {
      _neutralizeSubtree(root);
      const childNodes = getChildNodes(root);
      if (childNodes) {
        const snapshot = [];
        arrayForEach(childNodes, (child) => {
          arrayPush(snapshot, child);
        });
        arrayForEach(snapshot, (child) => {
          try {
            remove(child);
          } catch (_2) {
          }
        });
      }
      const attributes = getAttributes(root);
      if (attributes) for (let i = attributes.length - 1; i >= 0; --i) {
        const attribute = attributes[i];
        const name = attribute && attribute.name;
        if (typeof name === "string") _stripAttributeNode(root, attribute, name);
      }
    };
    const _removeAttribute = function _removeAttribute2(name, element, attr) {
      if (!attr) try {
        attr = element.getAttributeNode(name);
      } catch (_2) {
        attr = null;
      }
      arrayPush(DOMPurify.removed, {
        attribute: attr || null,
        from: element
      });
      try {
        if (attr) removeAttributeNode(element, attr);
        else element.removeAttribute(name);
      } catch (_2) {
        try {
          element.removeAttribute(name);
        } catch (_3) {
        }
      }
      if (name === "is") {
        if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
          _forceRemove(element);
        } catch (_2) {
        }
        else try {
          element.setAttribute(name, "");
        } catch (_2) {
        }
      }
    };
    const _stripDisallowedAttributes = function _stripDisallowedAttributes2(element) {
      const attributes = getAttributes(element);
      if (!attributes) return;
      for (let i = attributes.length - 1; i >= 0; --i) {
        const attribute = attributes[i];
        const name = attribute && attribute.name;
        if (typeof name !== "string" || ALLOWED_ATTR[transformCaseFunc(name)]) continue;
        _stripAttributeNode(element, attribute, name);
      }
    };
    const _neutralizeSubtree = function _neutralizeSubtree2(root) {
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        if (_readNodeType(node) === NODE_TYPE.element) _stripDisallowedAttributes(node);
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
      }
    };
    const _isPatchLinkageAttribute = function _isPatchLinkageAttribute2(lcName, lcTag) {
      if (!SAFE_FOR_XML) return false;
      if (lcName === "patchsrc") return true;
      return lcName === "for" && lcTag !== "label" && lcTag !== "output";
    };
    const _neutralizePatchLinkage = function _neutralizePatchLinkage2(root) {
      if (!SAFE_FOR_XML) return;
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        const nodeType = _readNodeType(node);
        if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
          try {
            remove(node);
          } catch (_2) {
          }
          continue;
        }
        if (nodeType === NODE_TYPE.element) {
          const element = node;
          const lcTag = transformCaseFunc(_readNodeName(node));
          try {
            if (element.hasAttribute && element.hasAttribute("patchsrc")) element.removeAttribute("patchsrc");
            if (element.hasAttribute && element.hasAttribute("for") && _isPatchLinkageAttribute("for", lcTag)) element.removeAttribute("for");
          } catch (_2) {
          }
        }
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
      }
    };
    const _initDocument = function _initDocument2(dirty) {
      let doc = null;
      let leadingWhitespace = null;
      if (FORCE_BODY) dirty = "<remove></remove>" + dirty;
      else {
        const matches = stringMatch(dirty, /^[\r\n\t ]+/);
        leadingWhitespace = matches && matches[0];
      }
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && NAMESPACE === HTML_NAMESPACE) dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + "</body></html>";
      const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
      if (NAMESPACE === HTML_NAMESPACE) try {
        doc = new DOMParser2().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
      } catch (_2) {
      }
      if (!doc || !doc.documentElement) {
        doc = implementation.createDocument(NAMESPACE, "template", null);
        try {
          doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
        } catch (_2) {
        }
      }
      const body = doc.body || doc.documentElement;
      if (dirty && leadingWhitespace) body.insertBefore(document2.createTextNode(leadingWhitespace), body.childNodes[0] || null);
      if (NAMESPACE === HTML_NAMESPACE) return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? "html" : "body")[0];
      return WHOLE_DOCUMENT ? doc.documentElement : body;
    };
    const _createNodeIterator = function _createNodeIterator2(root) {
      const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
      return createNodeIterator.call(doc || root, root, NodeFilter2.SHOW_ELEMENT | NodeFilter2.SHOW_COMMENT | NodeFilter2.SHOW_TEXT | NodeFilter2.SHOW_PROCESSING_INSTRUCTION | NodeFilter2.SHOW_CDATA_SECTION, null);
    };
    const _stripTemplateExpressions = function _stripTemplateExpressions2(value) {
      value = stringReplace(value, MUSTACHE_EXPR$1, " ");
      value = stringReplace(value, ERB_EXPR$1, " ");
      value = stringReplace(value, TMPLIT_EXPR$1, " ");
      return value;
    };
    const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
      var _node$querySelectorAl;
      node.normalize();
      const doc = getOwnerDocument ? getOwnerDocument(node) : node.ownerDocument;
      const walker = createNodeIterator.call(doc || node, node, NodeFilter2.SHOW_TEXT | NodeFilter2.SHOW_COMMENT | NodeFilter2.SHOW_CDATA_SECTION | NodeFilter2.SHOW_PROCESSING_INSTRUCTION, null);
      let currentNode = walker.nextNode();
      while (currentNode) {
        currentNode.data = _stripTemplateExpressions(currentNode.data);
        currentNode = walker.nextNode();
      }
      const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, "template");
      if (templates) arrayForEach(templates, (tmpl) => {
        if (_isDocumentFragment(tmpl.content)) _scrubTemplateExpressions2(tmpl.content);
      });
    };
    const _isClobbered = function _isClobbered2(element) {
      const realTagName = getNodeName ? getNodeName(element) : null;
      if (typeof realTagName !== "string") return false;
      if (transformCaseFunc(realTagName) !== "form") return false;
      return typeof element.nodeName !== "string" || typeof element.textContent !== "string" || typeof element.removeChild !== "function" || element.attributes !== getAttributes(element) || typeof element.removeAttribute !== "function" || typeof element.removeAttributeNode !== "function" || typeof element.getAttributeNode !== "function" || typeof element.setAttribute !== "function" || typeof element.namespaceURI !== "string" || typeof element.insertBefore !== "function" || typeof element.hasChildNodes !== "function" || element.nodeType !== getNodeType(element) || element.childNodes !== getChildNodes(element);
    };
    const _isDocumentFragment = function _isDocumentFragment2(value) {
      if (!getNodeType || typeof value !== "object" || value === null) return false;
      try {
        return getNodeType(value) === NODE_TYPE.documentFragment;
      } catch (_2) {
        return false;
      }
    };
    const _isNode = function _isNode2(value) {
      if (!getNodeType || typeof value !== "object" || value === null) return false;
      try {
        return typeof getNodeType(value) === "number";
      } catch (_2) {
        return false;
      }
    };
    function _executeHooks(hooks2, currentNode, data) {
      if (hooks2.length === 0) return;
      arrayForEach(hooks2, (hook) => {
        hook.call(DOMPurify, currentNode, data, CONFIG);
      });
    }
    const _isUnsafeNode = function _isUnsafeNode2(currentNode, tagName) {
      if (SAFE_FOR_XML && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) return true;
      if (SAFE_FOR_XML && currentNode.namespaceURI === HTML_NAMESPACE && LITERAL_TEXT_ELEMENTS[tagName] && (_isNode(currentNode.firstElementChild) || typeof currentNode.textContent === "string" && regExpTest(LITERAL_TEXT_CLOSE[tagName], currentNode.textContent))) return true;
      if (currentNode.nodeType === NODE_TYPE.processingInstruction) return true;
      if (SAFE_FOR_XML && currentNode.nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, currentNode.data)) return true;
      return false;
    };
    const _matchesNameCheck = function _matchesNameCheck2(check, name) {
      if (check instanceof RegExp) return regExpTest(check, name);
      if (check instanceof Function) {
        for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
        return Boolean(check(name, ...args));
      }
      return false;
    };
    const _sanitizeDisallowedNode = function _sanitizeDisallowedNode2(currentNode, tagName, root) {
      if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
      if (KEEP_CONTENT && !FORBID_CONTENTS[tagName]) {
        const parentNode = getParentNode(currentNode);
        const childNodes = getChildNodes(currentNode);
        if (childNodes && parentNode) {
          const childCount = childNodes.length;
          for (let i = childCount - 1; i >= 0; --i) {
            const hoisted = currentNode === root ? cloneNode(childNodes[i], true) : childNodes[i];
            parentNode.insertBefore(hoisted, getNextSibling(currentNode));
          }
        }
      }
      _forceRemove(currentNode);
      return true;
    };
    const _forkSharedAllowlist = function _forkSharedAllowlist2(hookList, set, defaultSet, setConfigSet) {
      if (hookList.length === 0) return set;
      return set === defaultSet || set === setConfigSet ? clone(set) : set;
    };
    const _handleHookDetachedNode = function _handleHookDetachedNode2(currentNode, root) {
      if (currentNode === root || getParentNode(currentNode) !== null) return false;
      if (IN_PLACE) _neutralizeSubtree(currentNode);
      return true;
    };
    const _sanitizeElements = function _sanitizeElements2(currentNode, root) {
      _executeHooks(hooks.beforeSanitizeElements, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isClobbered(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      const tagName = transformCaseFunc(_readNodeName(currentNode));
      ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
      _executeHooks(hooks.uponSanitizeElement, currentNode, {
        tagName,
        allowedTags: ALLOWED_TAGS
      });
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isUnsafeNode(currentNode, tagName)) {
        _forceRemove(currentNode);
        return true;
      }
      if (FORBID_TAGS[tagName] || !(EXTRA_ELEMENT_HANDLING.tagCheck instanceof Function && EXTRA_ELEMENT_HANDLING.tagCheck(tagName)) && !ALLOWED_TAGS[tagName]) {
        const removed = _sanitizeDisallowedNode(currentNode, tagName, root);
        if (removed === false) {
          _executeHooks(hooks.afterSanitizeElements, currentNode, null);
          if (_handleHookDetachedNode(currentNode, root)) return true;
        }
        return removed;
      }
      if (_readNodeType(currentNode) === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      if ((tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
        _forceRemove(currentNode);
        return true;
      }
      if (SAFE_FOR_TEMPLATES && currentNode.nodeType === NODE_TYPE.text) {
        const content = _stripTemplateExpressions(currentNode.textContent);
        if (currentNode.textContent !== content) {
          arrayPush(DOMPurify.removed, { element: currentNode.cloneNode() });
          currentNode.textContent = content;
        }
      }
      _executeHooks(hooks.afterSanitizeElements, currentNode, null);
      return _handleHookDetachedNode(currentNode, root);
    };
    const _isValidAttribute = function _isValidAttribute2(lcTag, lcName, value) {
      if (FORBID_ATTR[lcName]) return false;
      if (_isPatchLinkageAttribute(lcName, lcTag)) return false;
      if (SANITIZE_DOM && (lcName === "id" || lcName === "name") && (value in document2 || value in formElement)) return false;
      const nameIsPermitted = ALLOWED_ATTR[lcName] || EXTRA_ELEMENT_HANDLING.attributeCheck instanceof Function && EXTRA_ELEMENT_HANDLING.attributeCheck(lcName, lcTag);
      if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) return true;
      if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) return true;
      if (!nameIsPermitted) return _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) || lcName === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value);
      if (URI_SAFE_ATTRIBUTES[lcName]) return true;
      if (regExpTest(IS_ALLOWED_URI$1, stringReplace(value, ATTR_WHITESPACE$1, ""))) return true;
      if ((lcName === "src" || lcName === "xlink:href" || lcName === "href") && lcTag !== "script" && stringIndexOf(value, "data:") === 0 && DATA_URI_TAGS[lcTag]) return true;
      if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, stringReplace(value, ATTR_WHITESPACE$1, ""))) return true;
      return !value;
    };
    const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, [
      "annotation-xml",
      "color-profile",
      "font-face",
      "font-face-format",
      "font-face-name",
      "font-face-src",
      "font-face-uri",
      "missing-glyph"
    ]);
    const _isBasicCustomElement = function _isBasicCustomElement2(tagName) {
      return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
    };
    const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute2(lcTag, lcName, namespaceURI, value) {
      if (trustedTypesPolicy && typeof trustedTypes === "object" && typeof trustedTypes.getAttributeType === "function" && !namespaceURI) switch (trustedTypes.getAttributeType(lcTag, lcName)) {
        case "TrustedHTML":
          return _createTrustedHTML(value);
        case "TrustedScriptURL":
          return _createTrustedScriptURL(value);
      }
      return value;
    };
    const _setAttributeValue = function _setAttributeValue2(currentNode, name, namespaceURI, value) {
      try {
        if (namespaceURI) currentNode.setAttributeNS(namespaceURI, name, value);
        else currentNode.setAttribute(name, value);
        if (_isClobbered(currentNode)) {
          _forceRemove(currentNode);
          return false;
        }
        return true;
      } catch (_2) {
        _removeAttribute(name, currentNode);
        return false;
      }
    };
    const _sanitizeAttributes = function _sanitizeAttributes2(currentNode, root) {
      _executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return;
      const attributes = currentNode.attributes;
      if (!attributes || _isClobbered(currentNode)) return;
      ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
      const hookEvent = {
        attrName: "",
        attrValue: "",
        keepAttr: true,
        allowedAttributes: ALLOWED_ATTR,
        forceKeepAttr: void 0
      };
      let l = attributes.length;
      const lcTag = transformCaseFunc(currentNode.nodeName);
      while (l--) {
        const attr = attributes[l];
        const name = attr.name, namespaceURI = attr.namespaceURI, attrValue = attr.value;
        const lcName = transformCaseFunc(name);
        const initValue = attrValue;
        let value = name === "value" ? initValue : stringTrim(initValue);
        let recreatedNamedProp = false;
        hookEvent.attrName = lcName;
        hookEvent.attrValue = value;
        hookEvent.keepAttr = true;
        hookEvent.forceKeepAttr = void 0;
        _executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
        value = hookEvent.attrValue;
        if (SANITIZE_NAMED_PROPS && (lcName === "id" || lcName === "name") && stringIndexOf(value, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
          _removeAttribute(name, currentNode, attr);
          value = SANITIZE_NAMED_PROPS_PREFIX + value;
          recreatedNamedProp = true;
        }
        if (SAFE_FOR_XML && regExpTest(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (lcName === "attributename" && stringMatch(value, "href")) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (hookEvent.forceKeepAttr) continue;
        if (!hookEvent.keepAttr) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (SAFE_FOR_TEMPLATES) value = _stripTemplateExpressions(value);
        if (!_isValidAttribute(lcTag, lcName, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        value = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value);
        if (value !== initValue) {
          if (_setAttributeValue(currentNode, name, namespaceURI, value) && recreatedNamedProp) arrayPop(DOMPurify.removed);
        }
      }
      _executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
      _handleHookDetachedNode(currentNode, root);
    };
    const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
      let shadowNode = null;
      const shadowIterator = _createNodeIterator(fragment);
      _executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
      while (shadowNode = shadowIterator.nextNode()) {
        _executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
        _sanitizeElements(shadowNode, fragment);
        _sanitizeAttributes(shadowNode, fragment);
        if (_isDocumentFragment(shadowNode.content)) _sanitizeShadowDOM2(shadowNode.content);
        if (_readNodeType(shadowNode) === NODE_TYPE.element) {
          const innerSr = getShadowRoot(shadowNode);
          if (_isDocumentFragment(innerSr)) {
            _sanitizeAttachedShadowRoots(innerSr);
            _sanitizeShadowDOM2(innerSr);
          }
        }
      }
      _executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
    };
    const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots2(root) {
      const stack = [{
        node: root,
        shadow: null
      }];
      while (stack.length > 0) {
        const item = stack.pop();
        if (item.shadow) {
          _sanitizeShadowDOM2(item.shadow);
          continue;
        }
        const node = item.node;
        const isElement = _readNodeType(node) === NODE_TYPE.element;
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push({
          node: childNodes[i],
          shadow: null
        });
        if (isElement) {
          const rootName = getNodeName ? getNodeName(node) : null;
          if (typeof rootName === "string" && transformCaseFunc(rootName) === "template") {
            const content = node.content;
            if (_isDocumentFragment(content)) stack.push({
              node: content,
              shadow: null
            });
          }
        }
        if (isElement) {
          const sr2 = getShadowRoot(node);
          if (_isDocumentFragment(sr2)) stack.push({
            node: null,
            shadow: sr2
          }, {
            node: sr2,
            shadow: null
          });
        }
      }
    };
    DOMPurify.sanitize = function(dirty) {
      let cfg2 = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      let body = null;
      let importedNode = null;
      let currentNode = null;
      let returnNode = null;
      IS_EMPTY_INPUT = !dirty;
      if (IS_EMPTY_INPUT) dirty = "<!-->";
      if (typeof dirty !== "string" && !_isNode(dirty)) {
        dirty = stringifyValue(dirty);
        if (typeof dirty !== "string") throw typeErrorCreate("dirty is not a string, aborting");
      }
      if (!DOMPurify.isSupported) return dirty;
      if (SET_CONFIG) {
        ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
        ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
      } else _parseConfig(cfg2);
      if (hooks.uponSanitizeElement.length > 0 || hooks.uponSanitizeAttribute.length > 0) ALLOWED_TAGS = clone(ALLOWED_TAGS);
      if (hooks.uponSanitizeAttribute.length > 0) ALLOWED_ATTR = clone(ALLOWED_ATTR);
      DOMPurify.removed = [];
      const inPlace = IN_PLACE && typeof dirty !== "string" && _isNode(dirty);
      if (inPlace) {
        _neutralizePatchLinkage(dirty);
        const nn = _readNodeName(dirty);
        if (typeof nn === "string") {
          const tagName = transformCaseFunc(nn);
          if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
            _neutralizeRoot(dirty);
            throw typeErrorCreate("root node is forbidden and cannot be sanitized in-place");
          }
        }
        if (_isClobbered(dirty)) {
          _neutralizeRoot(dirty);
          throw typeErrorCreate("root node is clobbered and cannot be sanitized in-place");
        }
        try {
          _sanitizeAttachedShadowRoots(dirty);
        } catch (error) {
          _neutralizeRoot(dirty);
          throw error;
        }
      } else if (_isNode(dirty)) {
        body = _initDocument("<!---->");
        importedNode = body.ownerDocument.importNode(dirty, true);
        if (importedNode.nodeType === NODE_TYPE.element && importedNode.nodeName === "BODY") body = importedNode;
        else if (importedNode.nodeName === "HTML") body = importedNode;
        else body.appendChild(importedNode);
        _sanitizeAttachedShadowRoots(body);
      } else {
        if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && dirty.indexOf("<") === -1) return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(dirty) : dirty;
        body = _initDocument(dirty);
        if (!body) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : "";
      }
      if (body && FORCE_BODY) _forceRemove(body.firstChild);
      const walkRoot = inPlace ? dirty : body;
      try {
        const nodeIterator = _createNodeIterator(walkRoot);
        while (currentNode = nodeIterator.nextNode()) {
          _sanitizeElements(currentNode, walkRoot);
          _sanitizeAttributes(currentNode, walkRoot);
          if (_isDocumentFragment(currentNode.content)) _sanitizeShadowDOM2(currentNode.content);
        }
      } catch (error) {
        if (inPlace) {
          _neutralizeRoot(dirty);
          arrayForEach(DOMPurify.removed, (entry) => {
            if (entry.element) _neutralizeSubtree(entry.element);
          });
        }
        throw error;
      }
      if (inPlace) {
        let rootWasRemoved = false;
        arrayForEach(DOMPurify.removed, (entry) => {
          if (entry.element) {
            if (entry.element === dirty) rootWasRemoved = true;
            _neutralizeSubtree(entry.element);
          }
        });
        if (rootWasRemoved) throw typeErrorCreate("a node selected for removal could not be safely returned; refusing to sanitize in place");
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(dirty);
        return dirty;
      }
      if (RETURN_DOM) {
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(body);
        if (RETURN_DOM_FRAGMENT) {
          returnNode = createDocumentFragment.call(body.ownerDocument);
          while (body.firstChild) returnNode.appendChild(body.firstChild);
        } else returnNode = body;
        if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) returnNode = importNode.call(originalDocument, returnNode, true);
        return returnNode;
      }
      let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
      if (WHOLE_DOCUMENT && ALLOWED_TAGS["!doctype"] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) serializedHTML = "<!DOCTYPE " + body.ownerDocument.doctype.name + ">\n" + serializedHTML;
      if (SAFE_FOR_TEMPLATES) serializedHTML = _stripTemplateExpressions(serializedHTML);
      return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(serializedHTML) : serializedHTML;
    };
    DOMPurify.setConfig = function() {
      let cfg2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      _parseConfig(cfg2);
      SET_CONFIG = true;
      SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
      SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
    };
    DOMPurify.clearConfig = function() {
      CONFIG = null;
      SET_CONFIG = false;
      SET_CONFIG_ALLOWED_TAGS = null;
      SET_CONFIG_ALLOWED_ATTR = null;
      trustedTypesPolicy = defaultTrustedTypesPolicy;
      emptyHTML = "";
    };
    DOMPurify.isValidAttribute = function(tag, attr, value) {
      if (!CONFIG) _parseConfig({});
      const lcTag = transformCaseFunc(tag);
      const lcName = transformCaseFunc(attr);
      return _isValidAttribute(lcTag, lcName, value);
    };
    DOMPurify.addHook = function(entryPoint, hookFunction) {
      if (typeof hookFunction !== "function") return;
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      arrayPush(hooks[entryPoint], hookFunction);
    };
    DOMPurify.removeHook = function(entryPoint, hookFunction) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      if (hookFunction !== void 0) {
        const index = arrayLastIndexOf(hooks[entryPoint], hookFunction);
        return index === -1 ? void 0 : arraySplice(hooks[entryPoint], index, 1)[0];
      }
      return arrayPop(hooks[entryPoint]);
    };
    DOMPurify.removeHooks = function(entryPoint) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      hooks[entryPoint] = [];
    };
    DOMPurify.removeAllHooks = function() {
      hooks = _createHooksMap();
    };
    return DOMPurify;
  }
  var purify_default = createDOMPurify();

  // ../../voice-bot-sdk/node_modules/.pnpm/marked@17.0.6/node_modules/marked/lib/marked.esm.js
  function M2() {
    return { async: false, breaks: false, extensions: null, gfm: true, hooks: null, pedantic: false, renderer: null, silent: false, tokenizer: null, walkTokens: null };
  }
  var O2 = M2();
  function G2(u3) {
    O2 = u3;
  }
  var _ = { exec: () => null };
  function k2(u3, e = "") {
    let t = typeof u3 == "string" ? u3 : u3.source, n = { replace: (r, i) => {
      let s2 = typeof i == "string" ? i : i.source;
      return s2 = s2.replace(m.caret, "$1"), t = t.replace(r, s2), n;
    }, getRegex: () => new RegExp(t, e) };
    return n;
  }
  var be2 = (() => {
    try {
      return !!new RegExp("(?<=1)(?<!1)");
    } catch {
      return false;
    }
  })();
  var m = { codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm, outputLinkReplace: /\\([\[\]])/g, indentCodeCompensation: /^(\s+)(?:```)/, beginningSpace: /^\s+/, endingHash: /#$/, startingSpaceChar: /^ /, endingSpaceChar: / $/, nonSpaceChar: /[^ ]/, newLineCharGlobal: /\n/g, tabCharGlobal: /\t/g, multipleSpaceGlobal: /\s+/g, blankLine: /^[ \t]*$/, doubleBlankLine: /\n[ \t]*\n[ \t]*$/, blockquoteStart: /^ {0,3}>/, blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g, blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm, listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g, listIsTask: /^\[[ xX]\] +\S/, listReplaceTask: /^\[[ xX]\] +/, listTaskCheckbox: /\[[ xX]\]/, anyLine: /\n.*\n/, hrefBrackets: /^<(.*)>$/, tableDelimiter: /[:|]/, tableAlignChars: /^\||\| *$/g, tableRowBlankLine: /\n[ \t]*$/, tableAlignRight: /^ *-+: *$/, tableAlignCenter: /^ *:-+: *$/, tableAlignLeft: /^ *:-+ *$/, startATag: /^<a /i, endATag: /^<\/a>/i, startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i, endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i, startAngleBracket: /^</, endAngleBracket: />$/, pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/, unicodeAlphaNumeric: /[\p{L}\p{N}]/u, escapeTest: /[&<>"']/, escapeReplace: /[&<>"']/g, escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/, escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g, caret: /(^|[^\[])\^/g, percentDecode: /%25/g, findPipe: /\|/g, splitPipe: / \|/, slashPipe: /\\\|/g, carriageReturn: /\r\n|\r/g, spaceLine: /^ +$/gm, notSpaceStart: /^\S*/, endingNewline: /\n$/, listItemRegex: (u3) => new RegExp(`^( {0,3}${u3})((?:[	 ][^\\n]*)?(?:\\n|$))`), nextBulletRegex: (u3) => new RegExp(`^ {0,${Math.min(3, u3 - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`), hrRegex: (u3) => new RegExp(`^ {0,${Math.min(3, u3 - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`), fencesBeginRegex: (u3) => new RegExp(`^ {0,${Math.min(3, u3 - 1)}}(?:\`\`\`|~~~)`), headingBeginRegex: (u3) => new RegExp(`^ {0,${Math.min(3, u3 - 1)}}#`), htmlBeginRegex: (u3) => new RegExp(`^ {0,${Math.min(3, u3 - 1)}}<(?:[a-z].*>|!--)`, "i"), blockquoteBeginRegex: (u3) => new RegExp(`^ {0,${Math.min(3, u3 - 1)}}>`) };
  var Re2 = /^(?:[ \t]*(?:\n|$))+/;
  var Oe2 = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
  var Te2 = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
  var C2 = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
  var we2 = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
  var Q2 = / {0,3}(?:[*+-]|\d{1,9}[.)])/;
  var se2 = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
  var ie2 = k2(se2).replace(/bull/g, Q2).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
  var ye2 = k2(se2).replace(/bull/g, Q2).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
  var j2 = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;
  var Pe2 = /^[^\n]+/;
  var F = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/;
  var Se2 = k2(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", F).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
  var $e2 = k2(/^(bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, Q2).getRegex();
  var v2 = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
  var U2 = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
  var _e2 = k2("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", U2).replace("tag", v2).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
  var oe2 = k2(j2).replace("hr", C2).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", v2).getRegex();
  var Le2 = k2(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", oe2).getRegex();
  var K2 = { blockquote: Le2, code: Oe2, def: Se2, fences: Te2, heading: we2, hr: C2, html: _e2, lheading: ie2, list: $e2, newline: Re2, paragraph: oe2, table: _, text: Pe2 };
  var ne2 = k2("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", C2).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", v2).getRegex();
  var Me2 = { ...K2, lheading: ye2, table: ne2, paragraph: k2(j2).replace("hr", C2).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", ne2).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", v2).getRegex() };
  var ze2 = { ...K2, html: k2(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment", U2).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(), def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/, heading: /^(#{1,6})(.*)(?:\n+|$)/, fences: _, lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/, paragraph: k2(j2).replace("hr", C2).replace("heading", ` *#{1,6} *[^
]`).replace("lheading", ie2).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex() };
  var Ee2 = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
  var Ie2 = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
  var ae2 = /^( {2,}|\\)\n(?!\s*$)/;
  var Ae2 = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
  var z2 = /[\p{P}\p{S}]/u;
  var H2 = /[\s\p{P}\p{S}]/u;
  var W2 = /[^\s\p{P}\p{S}]/u;
  var Ce2 = k2(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, H2).getRegex();
  var le2 = /(?!~)[\p{P}\p{S}]/u;
  var Be2 = /(?!~)[\s\p{P}\p{S}]/u;
  var De2 = /(?:[^\s\p{P}\p{S}]|~)/u;
  var qe2 = k2(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", be2 ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )[^<>]*?>/).getRegex();
  var ue2 = /^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/;
  var ve2 = k2(ue2, "u").replace(/punct/g, z2).getRegex();
  var He2 = k2(ue2, "u").replace(/punct/g, le2).getRegex();
  var pe = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
  var Ze = k2(pe, "gu").replace(/notPunctSpace/g, W2).replace(/punctSpace/g, H2).replace(/punct/g, z2).getRegex();
  var Ge2 = k2(pe, "gu").replace(/notPunctSpace/g, De2).replace(/punctSpace/g, Be2).replace(/punct/g, le2).getRegex();
  var Ne2 = k2("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, W2).replace(/punctSpace/g, H2).replace(/punct/g, z2).getRegex();
  var Qe2 = k2(/^~~?(?:((?!~)punct)|[^\s~])/, "u").replace(/punct/g, z2).getRegex();
  var je2 = "^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)";
  var Fe2 = k2(je2, "gu").replace(/notPunctSpace/g, W2).replace(/punctSpace/g, H2).replace(/punct/g, z2).getRegex();
  var Ue2 = k2(/\\(punct)/, "gu").replace(/punct/g, z2).getRegex();
  var Ke2 = k2(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
  var We2 = k2(U2).replace("(?:-->|$)", "-->").getRegex();
  var Xe2 = k2("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", We2).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
  var q2 = /(?:\[(?:\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/;
  var Je2 = k2(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label", q2).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
  var ce2 = k2(/^!?\[(label)\]\[(ref)\]/).replace("label", q2).replace("ref", F).getRegex();
  var he2 = k2(/^!?\[(ref)\](?:\[\])?/).replace("ref", F).getRegex();
  var Ve2 = k2("reflink|nolink(?!\\()", "g").replace("reflink", ce2).replace("nolink", he2).getRegex();
  var re2 = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/;
  var X = { _backpedal: _, anyPunctuation: Ue2, autolink: Ke2, blockSkip: qe2, br: ae2, code: Ie2, del: _, delLDelim: _, delRDelim: _, emStrongLDelim: ve2, emStrongRDelimAst: Ze, emStrongRDelimUnd: Ne2, escape: Ee2, link: Je2, nolink: he2, punctuation: Ce2, reflink: ce2, reflinkSearch: Ve2, tag: Xe2, text: Ae2, url: _ };
  var Ye2 = { ...X, link: k2(/^!?\[(label)\]\((.*?)\)/).replace("label", q2).getRegex(), reflink: k2(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", q2).getRegex() };
  var N = { ...X, emStrongRDelimAst: Ge2, emStrongLDelim: He2, delLDelim: Qe2, delRDelim: Fe2, url: k2(/^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("protocol", re2).replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(), _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/, del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/, text: k2(/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/).replace("protocol", re2).getRegex() };
  var et2 = { ...N, br: k2(ae2).replace("{2,}", "*").getRegex(), text: k2(N.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex() };
  var B2 = { normal: K2, gfm: Me2, pedantic: ze2 };
  var E2 = { normal: X, gfm: N, breaks: et2, pedantic: Ye2 };
  var tt2 = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var ke2 = (u3) => tt2[u3];
  function T2(u3, e) {
    if (e) {
      if (m.escapeTest.test(u3)) return u3.replace(m.escapeReplace, ke2);
    } else if (m.escapeTestNoEncode.test(u3)) return u3.replace(m.escapeReplaceNoEncode, ke2);
    return u3;
  }
  function J(u3) {
    try {
      u3 = encodeURI(u3).replace(m.percentDecode, "%");
    } catch {
      return null;
    }
    return u3;
  }
  function V2(u3, e) {
    let t = u3.replace(m.findPipe, (i, s2, a2) => {
      let o = false, l = s2;
      for (; --l >= 0 && a2[l] === "\\"; ) o = !o;
      return o ? "|" : " |";
    }), n = t.split(m.splitPipe), r = 0;
    if (n[0].trim() || n.shift(), n.length > 0 && !n.at(-1)?.trim() && n.pop(), e) if (n.length > e) n.splice(e);
    else for (; n.length < e; ) n.push("");
    for (; r < n.length; r++) n[r] = n[r].trim().replace(m.slashPipe, "|");
    return n;
  }
  function I(u3, e, t) {
    let n = u3.length;
    if (n === 0) return "";
    let r = 0;
    for (; r < n; ) {
      let i = u3.charAt(n - r - 1);
      if (i === e && !t) r++;
      else if (i !== e && t) r++;
      else break;
    }
    return u3.slice(0, n - r);
  }
  function de2(u3, e) {
    if (u3.indexOf(e[1]) === -1) return -1;
    let t = 0;
    for (let n = 0; n < u3.length; n++) if (u3[n] === "\\") n++;
    else if (u3[n] === e[0]) t++;
    else if (u3[n] === e[1] && (t--, t < 0)) return n;
    return t > 0 ? -2 : -1;
  }
  function ge2(u3, e = 0) {
    let t = e, n = "";
    for (let r of u3) if (r === "	") {
      let i = 4 - t % 4;
      n += " ".repeat(i), t += i;
    } else n += r, t++;
    return n;
  }
  function fe(u3, e, t, n, r) {
    let i = e.href, s2 = e.title || null, a2 = u3[1].replace(r.other.outputLinkReplace, "$1");
    n.state.inLink = true;
    let o = { type: u3[0].charAt(0) === "!" ? "image" : "link", raw: t, href: i, title: s2, text: a2, tokens: n.inlineTokens(a2) };
    return n.state.inLink = false, o;
  }
  function nt2(u3, e, t) {
    let n = u3.match(t.other.indentCodeCompensation);
    if (n === null) return e;
    let r = n[1];
    return e.split(`
`).map((i) => {
      let s2 = i.match(t.other.beginningSpace);
      if (s2 === null) return i;
      let [a2] = s2;
      return a2.length >= r.length ? i.slice(r.length) : i;
    }).join(`
`);
  }
  var w = class {
    constructor(e) {
      __publicField(this, "options");
      __publicField(this, "rules");
      __publicField(this, "lexer");
      this.options = e || O2;
    }
    space(e) {
      let t = this.rules.block.newline.exec(e);
      if (t && t[0].length > 0) return { type: "space", raw: t[0] };
    }
    code(e) {
      let t = this.rules.block.code.exec(e);
      if (t) {
        let n = t[0].replace(this.rules.other.codeRemoveIndent, "");
        return { type: "code", raw: t[0], codeBlockStyle: "indented", text: this.options.pedantic ? n : I(n, `
`) };
      }
    }
    fences(e) {
      let t = this.rules.block.fences.exec(e);
      if (t) {
        let n = t[0], r = nt2(n, t[3] || "", this.rules);
        return { type: "code", raw: n, lang: t[2] ? t[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : t[2], text: r };
      }
    }
    heading(e) {
      let t = this.rules.block.heading.exec(e);
      if (t) {
        let n = t[2].trim();
        if (this.rules.other.endingHash.test(n)) {
          let r = I(n, "#");
          (this.options.pedantic || !r || this.rules.other.endingSpaceChar.test(r)) && (n = r.trim());
        }
        return { type: "heading", raw: t[0], depth: t[1].length, text: n, tokens: this.lexer.inline(n) };
      }
    }
    hr(e) {
      let t = this.rules.block.hr.exec(e);
      if (t) return { type: "hr", raw: I(t[0], `
`) };
    }
    blockquote(e) {
      let t = this.rules.block.blockquote.exec(e);
      if (t) {
        let n = I(t[0], `
`).split(`
`), r = "", i = "", s2 = [];
        for (; n.length > 0; ) {
          let a2 = false, o = [], l;
          for (l = 0; l < n.length; l++) if (this.rules.other.blockquoteStart.test(n[l])) o.push(n[l]), a2 = true;
          else if (!a2) o.push(n[l]);
          else break;
          n = n.slice(l);
          let p2 = o.join(`
`), c = p2.replace(this.rules.other.blockquoteSetextReplace, `
    $1`).replace(this.rules.other.blockquoteSetextReplace2, "");
          r = r ? `${r}
${p2}` : p2, i = i ? `${i}
${c}` : c;
          let d = this.lexer.state.top;
          if (this.lexer.state.top = true, this.lexer.blockTokens(c, s2, true), this.lexer.state.top = d, n.length === 0) break;
          let h = s2.at(-1);
          if (h?.type === "code") break;
          if (h?.type === "blockquote") {
            let R3 = h, f2 = R3.raw + `
` + n.join(`
`), S2 = this.blockquote(f2);
            s2[s2.length - 1] = S2, r = r.substring(0, r.length - R3.raw.length) + S2.raw, i = i.substring(0, i.length - R3.text.length) + S2.text;
            break;
          } else if (h?.type === "list") {
            let R3 = h, f2 = R3.raw + `
` + n.join(`
`), S2 = this.list(f2);
            s2[s2.length - 1] = S2, r = r.substring(0, r.length - h.raw.length) + S2.raw, i = i.substring(0, i.length - R3.raw.length) + S2.raw, n = f2.substring(s2.at(-1).raw.length).split(`
`);
            continue;
          }
        }
        return { type: "blockquote", raw: r, tokens: s2, text: i };
      }
    }
    list(e) {
      let t = this.rules.block.list.exec(e);
      if (t) {
        let n = t[1].trim(), r = n.length > 1, i = { type: "list", raw: "", ordered: r, start: r ? +n.slice(0, -1) : "", loose: false, items: [] };
        n = r ? `\\d{1,9}\\${n.slice(-1)}` : `\\${n}`, this.options.pedantic && (n = r ? n : "[*+-]");
        let s2 = this.rules.other.listItemRegex(n), a2 = false;
        for (; e; ) {
          let l = false, p2 = "", c = "";
          if (!(t = s2.exec(e)) || this.rules.block.hr.test(e)) break;
          p2 = t[0], e = e.substring(p2.length);
          let d = ge2(t[2].split(`
`, 1)[0], t[1].length), h = e.split(`
`, 1)[0], R3 = !d.trim(), f2 = 0;
          if (this.options.pedantic ? (f2 = 2, c = d.trimStart()) : R3 ? f2 = t[1].length + 1 : (f2 = d.search(this.rules.other.nonSpaceChar), f2 = f2 > 4 ? 1 : f2, c = d.slice(f2), f2 += t[1].length), R3 && this.rules.other.blankLine.test(h) && (p2 += h + `
`, e = e.substring(h.length + 1), l = true), !l) {
            let S2 = this.rules.other.nextBulletRegex(f2), Y2 = this.rules.other.hrRegex(f2), ee2 = this.rules.other.fencesBeginRegex(f2), te2 = this.rules.other.headingBeginRegex(f2), me2 = this.rules.other.htmlBeginRegex(f2), xe2 = this.rules.other.blockquoteBeginRegex(f2);
            for (; e; ) {
              let Z3 = e.split(`
`, 1)[0], A3;
              if (h = Z3, this.options.pedantic ? (h = h.replace(this.rules.other.listReplaceNesting, "  "), A3 = h) : A3 = h.replace(this.rules.other.tabCharGlobal, "    "), ee2.test(h) || te2.test(h) || me2.test(h) || xe2.test(h) || S2.test(h) || Y2.test(h)) break;
              if (A3.search(this.rules.other.nonSpaceChar) >= f2 || !h.trim()) c += `
` + A3.slice(f2);
              else {
                if (R3 || d.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || ee2.test(d) || te2.test(d) || Y2.test(d)) break;
                c += `
` + h;
              }
              R3 = !h.trim(), p2 += Z3 + `
`, e = e.substring(Z3.length + 1), d = A3.slice(f2);
            }
          }
          i.loose || (a2 ? i.loose = true : this.rules.other.doubleBlankLine.test(p2) && (a2 = true)), i.items.push({ type: "list_item", raw: p2, task: !!this.options.gfm && this.rules.other.listIsTask.test(c), loose: false, text: c, tokens: [] }), i.raw += p2;
        }
        let o = i.items.at(-1);
        if (o) o.raw = o.raw.trimEnd(), o.text = o.text.trimEnd();
        else return;
        i.raw = i.raw.trimEnd();
        for (let l of i.items) {
          if (this.lexer.state.top = false, l.tokens = this.lexer.blockTokens(l.text, []), l.task) {
            if (l.text = l.text.replace(this.rules.other.listReplaceTask, ""), l.tokens[0]?.type === "text" || l.tokens[0]?.type === "paragraph") {
              l.tokens[0].raw = l.tokens[0].raw.replace(this.rules.other.listReplaceTask, ""), l.tokens[0].text = l.tokens[0].text.replace(this.rules.other.listReplaceTask, "");
              for (let c = this.lexer.inlineQueue.length - 1; c >= 0; c--) if (this.rules.other.listIsTask.test(this.lexer.inlineQueue[c].src)) {
                this.lexer.inlineQueue[c].src = this.lexer.inlineQueue[c].src.replace(this.rules.other.listReplaceTask, "");
                break;
              }
            }
            let p2 = this.rules.other.listTaskCheckbox.exec(l.raw);
            if (p2) {
              let c = { type: "checkbox", raw: p2[0] + " ", checked: p2[0] !== "[ ]" };
              l.checked = c.checked, i.loose ? l.tokens[0] && ["paragraph", "text"].includes(l.tokens[0].type) && "tokens" in l.tokens[0] && l.tokens[0].tokens ? (l.tokens[0].raw = c.raw + l.tokens[0].raw, l.tokens[0].text = c.raw + l.tokens[0].text, l.tokens[0].tokens.unshift(c)) : l.tokens.unshift({ type: "paragraph", raw: c.raw, text: c.raw, tokens: [c] }) : l.tokens.unshift(c);
            }
          }
          if (!i.loose) {
            let p2 = l.tokens.filter((d) => d.type === "space"), c = p2.length > 0 && p2.some((d) => this.rules.other.anyLine.test(d.raw));
            i.loose = c;
          }
        }
        if (i.loose) for (let l of i.items) {
          l.loose = true;
          for (let p2 of l.tokens) p2.type === "text" && (p2.type = "paragraph");
        }
        return i;
      }
    }
    html(e) {
      let t = this.rules.block.html.exec(e);
      if (t) return { type: "html", block: true, raw: t[0], pre: t[1] === "pre" || t[1] === "script" || t[1] === "style", text: t[0] };
    }
    def(e) {
      let t = this.rules.block.def.exec(e);
      if (t) {
        let n = t[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " "), r = t[2] ? t[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "", i = t[3] ? t[3].substring(1, t[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : t[3];
        return { type: "def", tag: n, raw: t[0], href: r, title: i };
      }
    }
    table(e) {
      let t = this.rules.block.table.exec(e);
      if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
      let n = V2(t[1]), r = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), i = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split(`
`) : [], s2 = { type: "table", raw: t[0], header: [], align: [], rows: [] };
      if (n.length === r.length) {
        for (let a2 of r) this.rules.other.tableAlignRight.test(a2) ? s2.align.push("right") : this.rules.other.tableAlignCenter.test(a2) ? s2.align.push("center") : this.rules.other.tableAlignLeft.test(a2) ? s2.align.push("left") : s2.align.push(null);
        for (let a2 = 0; a2 < n.length; a2++) s2.header.push({ text: n[a2], tokens: this.lexer.inline(n[a2]), header: true, align: s2.align[a2] });
        for (let a2 of i) s2.rows.push(V2(a2, s2.header.length).map((o, l) => ({ text: o, tokens: this.lexer.inline(o), header: false, align: s2.align[l] })));
        return s2;
      }
    }
    lheading(e) {
      let t = this.rules.block.lheading.exec(e);
      if (t) {
        let n = t[1].trim();
        return { type: "heading", raw: t[0], depth: t[2].charAt(0) === "=" ? 1 : 2, text: n, tokens: this.lexer.inline(n) };
      }
    }
    paragraph(e) {
      let t = this.rules.block.paragraph.exec(e);
      if (t) {
        let n = t[1].charAt(t[1].length - 1) === `
` ? t[1].slice(0, -1) : t[1];
        return { type: "paragraph", raw: t[0], text: n, tokens: this.lexer.inline(n) };
      }
    }
    text(e) {
      let t = this.rules.block.text.exec(e);
      if (t) return { type: "text", raw: t[0], text: t[0], tokens: this.lexer.inline(t[0]) };
    }
    escape(e) {
      let t = this.rules.inline.escape.exec(e);
      if (t) return { type: "escape", raw: t[0], text: t[1] };
    }
    tag(e) {
      let t = this.rules.inline.tag.exec(e);
      if (t) return !this.lexer.state.inLink && this.rules.other.startATag.test(t[0]) ? this.lexer.state.inLink = true : this.lexer.state.inLink && this.rules.other.endATag.test(t[0]) && (this.lexer.state.inLink = false), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(t[0]) ? this.lexer.state.inRawBlock = true : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(t[0]) && (this.lexer.state.inRawBlock = false), { type: "html", raw: t[0], inLink: this.lexer.state.inLink, inRawBlock: this.lexer.state.inRawBlock, block: false, text: t[0] };
    }
    link(e) {
      let t = this.rules.inline.link.exec(e);
      if (t) {
        let n = t[2].trim();
        if (!this.options.pedantic && this.rules.other.startAngleBracket.test(n)) {
          if (!this.rules.other.endAngleBracket.test(n)) return;
          let s2 = I(n.slice(0, -1), "\\");
          if ((n.length - s2.length) % 2 === 0) return;
        } else {
          let s2 = de2(t[2], "()");
          if (s2 === -2) return;
          if (s2 > -1) {
            let o = (t[0].indexOf("!") === 0 ? 5 : 4) + t[1].length + s2;
            t[2] = t[2].substring(0, s2), t[0] = t[0].substring(0, o).trim(), t[3] = "";
          }
        }
        let r = t[2], i = "";
        if (this.options.pedantic) {
          let s2 = this.rules.other.pedanticHrefTitle.exec(r);
          s2 && (r = s2[1], i = s2[3]);
        } else i = t[3] ? t[3].slice(1, -1) : "";
        return r = r.trim(), this.rules.other.startAngleBracket.test(r) && (this.options.pedantic && !this.rules.other.endAngleBracket.test(n) ? r = r.slice(1) : r = r.slice(1, -1)), fe(t, { href: r && r.replace(this.rules.inline.anyPunctuation, "$1"), title: i && i.replace(this.rules.inline.anyPunctuation, "$1") }, t[0], this.lexer, this.rules);
      }
    }
    reflink(e, t) {
      let n;
      if ((n = this.rules.inline.reflink.exec(e)) || (n = this.rules.inline.nolink.exec(e))) {
        let r = (n[2] || n[1]).replace(this.rules.other.multipleSpaceGlobal, " "), i = t[r.toLowerCase()];
        if (!i) {
          let s2 = n[0].charAt(0);
          return { type: "text", raw: s2, text: s2 };
        }
        return fe(n, i, n[0], this.lexer, this.rules);
      }
    }
    emStrong(e, t, n = "") {
      let r = this.rules.inline.emStrongLDelim.exec(e);
      if (!r || !r[1] && !r[2] && !r[3] && !r[4] || r[4] && n.match(this.rules.other.unicodeAlphaNumeric)) return;
      if (!(r[1] || r[3] || "") || !n || this.rules.inline.punctuation.exec(n)) {
        let s2 = [...r[0]].length - 1, a2, o, l = s2, p2 = 0, c = r[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
        for (c.lastIndex = 0, t = t.slice(-1 * e.length + s2); (r = c.exec(t)) !== null; ) {
          if (a2 = r[1] || r[2] || r[3] || r[4] || r[5] || r[6], !a2) continue;
          if (o = [...a2].length, r[3] || r[4]) {
            l += o;
            continue;
          } else if ((r[5] || r[6]) && s2 % 3 && !((s2 + o) % 3)) {
            p2 += o;
            continue;
          }
          if (l -= o, l > 0) continue;
          o = Math.min(o, o + l + p2);
          let d = [...r[0]][0].length, h = e.slice(0, s2 + r.index + d + o);
          if (Math.min(s2, o) % 2) {
            let f2 = h.slice(1, -1);
            return { type: "em", raw: h, text: f2, tokens: this.lexer.inlineTokens(f2) };
          }
          let R3 = h.slice(2, -2);
          return { type: "strong", raw: h, text: R3, tokens: this.lexer.inlineTokens(R3) };
        }
      }
    }
    codespan(e) {
      let t = this.rules.inline.code.exec(e);
      if (t) {
        let n = t[2].replace(this.rules.other.newLineCharGlobal, " "), r = this.rules.other.nonSpaceChar.test(n), i = this.rules.other.startingSpaceChar.test(n) && this.rules.other.endingSpaceChar.test(n);
        return r && i && (n = n.substring(1, n.length - 1)), { type: "codespan", raw: t[0], text: n };
      }
    }
    br(e) {
      let t = this.rules.inline.br.exec(e);
      if (t) return { type: "br", raw: t[0] };
    }
    del(e, t, n = "") {
      let r = this.rules.inline.delLDelim.exec(e);
      if (!r) return;
      if (!(r[1] || "") || !n || this.rules.inline.punctuation.exec(n)) {
        let s2 = [...r[0]].length - 1, a2, o, l = s2, p2 = this.rules.inline.delRDelim;
        for (p2.lastIndex = 0, t = t.slice(-1 * e.length + s2); (r = p2.exec(t)) !== null; ) {
          if (a2 = r[1] || r[2] || r[3] || r[4] || r[5] || r[6], !a2 || (o = [...a2].length, o !== s2)) continue;
          if (r[3] || r[4]) {
            l += o;
            continue;
          }
          if (l -= o, l > 0) continue;
          o = Math.min(o, o + l);
          let c = [...r[0]][0].length, d = e.slice(0, s2 + r.index + c + o), h = d.slice(s2, -s2);
          return { type: "del", raw: d, text: h, tokens: this.lexer.inlineTokens(h) };
        }
      }
    }
    autolink(e) {
      let t = this.rules.inline.autolink.exec(e);
      if (t) {
        let n, r;
        return t[2] === "@" ? (n = t[1], r = "mailto:" + n) : (n = t[1], r = n), { type: "link", raw: t[0], text: n, href: r, tokens: [{ type: "text", raw: n, text: n }] };
      }
    }
    url(e) {
      let t;
      if (t = this.rules.inline.url.exec(e)) {
        let n, r;
        if (t[2] === "@") n = t[0], r = "mailto:" + n;
        else {
          let i;
          do
            i = t[0], t[0] = this.rules.inline._backpedal.exec(t[0])?.[0] ?? "";
          while (i !== t[0]);
          n = t[0], t[1] === "www." ? r = "http://" + t[0] : r = t[0];
        }
        return { type: "link", raw: t[0], text: n, href: r, tokens: [{ type: "text", raw: n, text: n }] };
      }
    }
    inlineText(e) {
      let t = this.rules.inline.text.exec(e);
      if (t) {
        let n = this.lexer.state.inRawBlock;
        return { type: "text", raw: t[0], text: t[0], escaped: n };
      }
    }
  };
  var x = class u {
    constructor(e) {
      __publicField(this, "tokens");
      __publicField(this, "options");
      __publicField(this, "state");
      __publicField(this, "inlineQueue");
      __publicField(this, "tokenizer");
      this.tokens = [], this.tokens.links = /* @__PURE__ */ Object.create(null), this.options = e || O2, this.options.tokenizer = this.options.tokenizer || new w(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = { inLink: false, inRawBlock: false, top: true };
      let t = { other: m, block: B2.normal, inline: E2.normal };
      this.options.pedantic ? (t.block = B2.pedantic, t.inline = E2.pedantic) : this.options.gfm && (t.block = B2.gfm, this.options.breaks ? t.inline = E2.breaks : t.inline = E2.gfm), this.tokenizer.rules = t;
    }
    static get rules() {
      return { block: B2, inline: E2 };
    }
    static lex(e, t) {
      return new u(t).lex(e);
    }
    static lexInline(e, t) {
      return new u(t).inlineTokens(e);
    }
    lex(e) {
      e = e.replace(m.carriageReturn, `
`), this.blockTokens(e, this.tokens);
      for (let t = 0; t < this.inlineQueue.length; t++) {
        let n = this.inlineQueue[t];
        this.inlineTokens(n.src, n.tokens);
      }
      return this.inlineQueue = [], this.tokens;
    }
    blockTokens(e, t = [], n = false) {
      for (this.tokenizer.lexer = this, this.options.pedantic && (e = e.replace(m.tabCharGlobal, "    ").replace(m.spaceLine, "")); e; ) {
        let r;
        if (this.options.extensions?.block?.some((s2) => (r = s2.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), true) : false)) continue;
        if (r = this.tokenizer.space(e)) {
          e = e.substring(r.raw.length);
          let s2 = t.at(-1);
          r.raw.length === 1 && s2 !== void 0 ? s2.raw += `
` : t.push(r);
          continue;
        }
        if (r = this.tokenizer.code(e)) {
          e = e.substring(r.raw.length);
          let s2 = t.at(-1);
          s2?.type === "paragraph" || s2?.type === "text" ? (s2.raw += (s2.raw.endsWith(`
`) ? "" : `
`) + r.raw, s2.text += `
` + r.text, this.inlineQueue.at(-1).src = s2.text) : t.push(r);
          continue;
        }
        if (r = this.tokenizer.fences(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.heading(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.hr(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.blockquote(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.list(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.html(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.def(e)) {
          e = e.substring(r.raw.length);
          let s2 = t.at(-1);
          s2?.type === "paragraph" || s2?.type === "text" ? (s2.raw += (s2.raw.endsWith(`
`) ? "" : `
`) + r.raw, s2.text += `
` + r.raw, this.inlineQueue.at(-1).src = s2.text) : this.tokens.links[r.tag] || (this.tokens.links[r.tag] = { href: r.href, title: r.title }, t.push(r));
          continue;
        }
        if (r = this.tokenizer.table(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.lheading(e)) {
          e = e.substring(r.raw.length), t.push(r);
          continue;
        }
        let i = e;
        if (this.options.extensions?.startBlock) {
          let s2 = 1 / 0, a2 = e.slice(1), o;
          this.options.extensions.startBlock.forEach((l) => {
            o = l.call({ lexer: this }, a2), typeof o == "number" && o >= 0 && (s2 = Math.min(s2, o));
          }), s2 < 1 / 0 && s2 >= 0 && (i = e.substring(0, s2 + 1));
        }
        if (this.state.top && (r = this.tokenizer.paragraph(i))) {
          let s2 = t.at(-1);
          n && s2?.type === "paragraph" ? (s2.raw += (s2.raw.endsWith(`
`) ? "" : `
`) + r.raw, s2.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = s2.text) : t.push(r), n = i.length !== e.length, e = e.substring(r.raw.length);
          continue;
        }
        if (r = this.tokenizer.text(e)) {
          e = e.substring(r.raw.length);
          let s2 = t.at(-1);
          s2?.type === "text" ? (s2.raw += (s2.raw.endsWith(`
`) ? "" : `
`) + r.raw, s2.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = s2.text) : t.push(r);
          continue;
        }
        if (e) {
          let s2 = "Infinite loop on byte: " + e.charCodeAt(0);
          if (this.options.silent) {
            console.error(s2);
            break;
          } else throw new Error(s2);
        }
      }
      return this.state.top = true, t;
    }
    inline(e, t = []) {
      return this.inlineQueue.push({ src: e, tokens: t }), t;
    }
    inlineTokens(e, t = []) {
      this.tokenizer.lexer = this;
      let n = e, r = null;
      if (this.tokens.links) {
        let o = Object.keys(this.tokens.links);
        if (o.length > 0) for (; (r = this.tokenizer.rules.inline.reflinkSearch.exec(n)) !== null; ) o.includes(r[0].slice(r[0].lastIndexOf("[") + 1, -1)) && (n = n.slice(0, r.index) + "[" + "a".repeat(r[0].length - 2) + "]" + n.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex));
      }
      for (; (r = this.tokenizer.rules.inline.anyPunctuation.exec(n)) !== null; ) n = n.slice(0, r.index) + "++" + n.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
      let i;
      for (; (r = this.tokenizer.rules.inline.blockSkip.exec(n)) !== null; ) i = r[2] ? r[2].length : 0, n = n.slice(0, r.index + i) + "[" + "a".repeat(r[0].length - i - 2) + "]" + n.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
      n = this.options.hooks?.emStrongMask?.call({ lexer: this }, n) ?? n;
      let s2 = false, a2 = "";
      for (; e; ) {
        s2 || (a2 = ""), s2 = false;
        let o;
        if (this.options.extensions?.inline?.some((p2) => (o = p2.call({ lexer: this }, e, t)) ? (e = e.substring(o.raw.length), t.push(o), true) : false)) continue;
        if (o = this.tokenizer.escape(e)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.tag(e)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.link(e)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.reflink(e, this.tokens.links)) {
          e = e.substring(o.raw.length);
          let p2 = t.at(-1);
          o.type === "text" && p2?.type === "text" ? (p2.raw += o.raw, p2.text += o.text) : t.push(o);
          continue;
        }
        if (o = this.tokenizer.emStrong(e, n, a2)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.codespan(e)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.br(e)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.del(e, n, a2)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (o = this.tokenizer.autolink(e)) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        if (!this.state.inLink && (o = this.tokenizer.url(e))) {
          e = e.substring(o.raw.length), t.push(o);
          continue;
        }
        let l = e;
        if (this.options.extensions?.startInline) {
          let p2 = 1 / 0, c = e.slice(1), d;
          this.options.extensions.startInline.forEach((h) => {
            d = h.call({ lexer: this }, c), typeof d == "number" && d >= 0 && (p2 = Math.min(p2, d));
          }), p2 < 1 / 0 && p2 >= 0 && (l = e.substring(0, p2 + 1));
        }
        if (o = this.tokenizer.inlineText(l)) {
          e = e.substring(o.raw.length), o.raw.slice(-1) !== "_" && (a2 = o.raw.slice(-1)), s2 = true;
          let p2 = t.at(-1);
          p2?.type === "text" ? (p2.raw += o.raw, p2.text += o.text) : t.push(o);
          continue;
        }
        if (e) {
          let p2 = "Infinite loop on byte: " + e.charCodeAt(0);
          if (this.options.silent) {
            console.error(p2);
            break;
          } else throw new Error(p2);
        }
      }
      return t;
    }
  };
  var y = class {
    constructor(e) {
      __publicField(this, "options");
      __publicField(this, "parser");
      this.options = e || O2;
    }
    space(e) {
      return "";
    }
    code({ text: e, lang: t, escaped: n }) {
      let r = (t || "").match(m.notSpaceStart)?.[0], i = e.replace(m.endingNewline, "") + `
`;
      return r ? '<pre><code class="language-' + T2(r) + '">' + (n ? i : T2(i, true)) + `</code></pre>
` : "<pre><code>" + (n ? i : T2(i, true)) + `</code></pre>
`;
    }
    blockquote({ tokens: e }) {
      return `<blockquote>
${this.parser.parse(e)}</blockquote>
`;
    }
    html({ text: e }) {
      return e;
    }
    def(e) {
      return "";
    }
    heading({ tokens: e, depth: t }) {
      return `<h${t}>${this.parser.parseInline(e)}</h${t}>
`;
    }
    hr(e) {
      return `<hr>
`;
    }
    list(e) {
      let t = e.ordered, n = e.start, r = "";
      for (let a2 = 0; a2 < e.items.length; a2++) {
        let o = e.items[a2];
        r += this.listitem(o);
      }
      let i = t ? "ol" : "ul", s2 = t && n !== 1 ? ' start="' + n + '"' : "";
      return "<" + i + s2 + `>
` + r + "</" + i + `>
`;
    }
    listitem(e) {
      return `<li>${this.parser.parse(e.tokens)}</li>
`;
    }
    checkbox({ checked: e }) {
      return "<input " + (e ? 'checked="" ' : "") + 'disabled="" type="checkbox"> ';
    }
    paragraph({ tokens: e }) {
      return `<p>${this.parser.parseInline(e)}</p>
`;
    }
    table(e) {
      let t = "", n = "";
      for (let i = 0; i < e.header.length; i++) n += this.tablecell(e.header[i]);
      t += this.tablerow({ text: n });
      let r = "";
      for (let i = 0; i < e.rows.length; i++) {
        let s2 = e.rows[i];
        n = "";
        for (let a2 = 0; a2 < s2.length; a2++) n += this.tablecell(s2[a2]);
        r += this.tablerow({ text: n });
      }
      return r && (r = `<tbody>${r}</tbody>`), `<table>
<thead>
` + t + `</thead>
` + r + `</table>
`;
    }
    tablerow({ text: e }) {
      return `<tr>
${e}</tr>
`;
    }
    tablecell(e) {
      let t = this.parser.parseInline(e.tokens), n = e.header ? "th" : "td";
      return (e.align ? `<${n} align="${e.align}">` : `<${n}>`) + t + `</${n}>
`;
    }
    strong({ tokens: e }) {
      return `<strong>${this.parser.parseInline(e)}</strong>`;
    }
    em({ tokens: e }) {
      return `<em>${this.parser.parseInline(e)}</em>`;
    }
    codespan({ text: e }) {
      return `<code>${T2(e, true)}</code>`;
    }
    br(e) {
      return "<br>";
    }
    del({ tokens: e }) {
      return `<del>${this.parser.parseInline(e)}</del>`;
    }
    link({ href: e, title: t, tokens: n }) {
      let r = this.parser.parseInline(n), i = J(e);
      if (i === null) return r;
      e = i;
      let s2 = '<a href="' + e + '"';
      return t && (s2 += ' title="' + T2(t) + '"'), s2 += ">" + r + "</a>", s2;
    }
    image({ href: e, title: t, text: n, tokens: r }) {
      r && (n = this.parser.parseInline(r, this.parser.textRenderer));
      let i = J(e);
      if (i === null) return T2(n);
      e = i;
      let s2 = `<img src="${e}" alt="${T2(n)}"`;
      return t && (s2 += ` title="${T2(t)}"`), s2 += ">", s2;
    }
    text(e) {
      return "tokens" in e && e.tokens ? this.parser.parseInline(e.tokens) : "escaped" in e && e.escaped ? e.text : T2(e.text);
    }
  };
  var $2 = class {
    strong({ text: e }) {
      return e;
    }
    em({ text: e }) {
      return e;
    }
    codespan({ text: e }) {
      return e;
    }
    del({ text: e }) {
      return e;
    }
    html({ text: e }) {
      return e;
    }
    text({ text: e }) {
      return e;
    }
    link({ text: e }) {
      return "" + e;
    }
    image({ text: e }) {
      return "" + e;
    }
    br() {
      return "";
    }
    checkbox({ raw: e }) {
      return e;
    }
  };
  var b = class u2 {
    constructor(e) {
      __publicField(this, "options");
      __publicField(this, "renderer");
      __publicField(this, "textRenderer");
      this.options = e || O2, this.options.renderer = this.options.renderer || new y(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new $2();
    }
    static parse(e, t) {
      return new u2(t).parse(e);
    }
    static parseInline(e, t) {
      return new u2(t).parseInline(e);
    }
    parse(e) {
      this.renderer.parser = this;
      let t = "";
      for (let n = 0; n < e.length; n++) {
        let r = e[n];
        if (this.options.extensions?.renderers?.[r.type]) {
          let s2 = r, a2 = this.options.extensions.renderers[s2.type].call({ parser: this }, s2);
          if (a2 !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "html", "def", "paragraph", "text"].includes(s2.type)) {
            t += a2 || "";
            continue;
          }
        }
        let i = r;
        switch (i.type) {
          case "space": {
            t += this.renderer.space(i);
            break;
          }
          case "hr": {
            t += this.renderer.hr(i);
            break;
          }
          case "heading": {
            t += this.renderer.heading(i);
            break;
          }
          case "code": {
            t += this.renderer.code(i);
            break;
          }
          case "table": {
            t += this.renderer.table(i);
            break;
          }
          case "blockquote": {
            t += this.renderer.blockquote(i);
            break;
          }
          case "list": {
            t += this.renderer.list(i);
            break;
          }
          case "checkbox": {
            t += this.renderer.checkbox(i);
            break;
          }
          case "html": {
            t += this.renderer.html(i);
            break;
          }
          case "def": {
            t += this.renderer.def(i);
            break;
          }
          case "paragraph": {
            t += this.renderer.paragraph(i);
            break;
          }
          case "text": {
            t += this.renderer.text(i);
            break;
          }
          default: {
            let s2 = 'Token with "' + i.type + '" type was not found.';
            if (this.options.silent) return console.error(s2), "";
            throw new Error(s2);
          }
        }
      }
      return t;
    }
    parseInline(e, t = this.renderer) {
      this.renderer.parser = this;
      let n = "";
      for (let r = 0; r < e.length; r++) {
        let i = e[r];
        if (this.options.extensions?.renderers?.[i.type]) {
          let a2 = this.options.extensions.renderers[i.type].call({ parser: this }, i);
          if (a2 !== false || !["escape", "html", "link", "image", "strong", "em", "codespan", "br", "del", "text"].includes(i.type)) {
            n += a2 || "";
            continue;
          }
        }
        let s2 = i;
        switch (s2.type) {
          case "escape": {
            n += t.text(s2);
            break;
          }
          case "html": {
            n += t.html(s2);
            break;
          }
          case "link": {
            n += t.link(s2);
            break;
          }
          case "image": {
            n += t.image(s2);
            break;
          }
          case "checkbox": {
            n += t.checkbox(s2);
            break;
          }
          case "strong": {
            n += t.strong(s2);
            break;
          }
          case "em": {
            n += t.em(s2);
            break;
          }
          case "codespan": {
            n += t.codespan(s2);
            break;
          }
          case "br": {
            n += t.br(s2);
            break;
          }
          case "del": {
            n += t.del(s2);
            break;
          }
          case "text": {
            n += t.text(s2);
            break;
          }
          default: {
            let a2 = 'Token with "' + s2.type + '" type was not found.';
            if (this.options.silent) return console.error(a2), "";
            throw new Error(a2);
          }
        }
      }
      return n;
    }
  };
  var _a;
  var P2 = (_a = class {
    constructor(e) {
      __publicField(this, "options");
      __publicField(this, "block");
      this.options = e || O2;
    }
    preprocess(e) {
      return e;
    }
    postprocess(e) {
      return e;
    }
    processAllTokens(e) {
      return e;
    }
    emStrongMask(e) {
      return e;
    }
    provideLexer(e = this.block) {
      return e ? x.lex : x.lexInline;
    }
    provideParser(e = this.block) {
      return e ? b.parse : b.parseInline;
    }
  }, __publicField(_a, "passThroughHooks", /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens", "emStrongMask"])), __publicField(_a, "passThroughHooksRespectAsync", /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens"])), _a);
  var D2 = class {
    constructor(...e) {
      __publicField(this, "defaults", M2());
      __publicField(this, "options", this.setOptions);
      __publicField(this, "parse", this.parseMarkdown(true));
      __publicField(this, "parseInline", this.parseMarkdown(false));
      __publicField(this, "Parser", b);
      __publicField(this, "Renderer", y);
      __publicField(this, "TextRenderer", $2);
      __publicField(this, "Lexer", x);
      __publicField(this, "Tokenizer", w);
      __publicField(this, "Hooks", P2);
      this.use(...e);
    }
    walkTokens(e, t) {
      let n = [];
      for (let r of e) switch (n = n.concat(t.call(this, r)), r.type) {
        case "table": {
          let i = r;
          for (let s2 of i.header) n = n.concat(this.walkTokens(s2.tokens, t));
          for (let s2 of i.rows) for (let a2 of s2) n = n.concat(this.walkTokens(a2.tokens, t));
          break;
        }
        case "list": {
          let i = r;
          n = n.concat(this.walkTokens(i.items, t));
          break;
        }
        default: {
          let i = r;
          this.defaults.extensions?.childTokens?.[i.type] ? this.defaults.extensions.childTokens[i.type].forEach((s2) => {
            let a2 = i[s2].flat(1 / 0);
            n = n.concat(this.walkTokens(a2, t));
          }) : i.tokens && (n = n.concat(this.walkTokens(i.tokens, t)));
        }
      }
      return n;
    }
    use(...e) {
      let t = this.defaults.extensions || { renderers: {}, childTokens: {} };
      return e.forEach((n) => {
        let r = { ...n };
        if (r.async = this.defaults.async || r.async || false, n.extensions && (n.extensions.forEach((i) => {
          if (!i.name) throw new Error("extension name required");
          if ("renderer" in i) {
            let s2 = t.renderers[i.name];
            s2 ? t.renderers[i.name] = function(...a2) {
              let o = i.renderer.apply(this, a2);
              return o === false && (o = s2.apply(this, a2)), o;
            } : t.renderers[i.name] = i.renderer;
          }
          if ("tokenizer" in i) {
            if (!i.level || i.level !== "block" && i.level !== "inline") throw new Error("extension level must be 'block' or 'inline'");
            let s2 = t[i.level];
            s2 ? s2.unshift(i.tokenizer) : t[i.level] = [i.tokenizer], i.start && (i.level === "block" ? t.startBlock ? t.startBlock.push(i.start) : t.startBlock = [i.start] : i.level === "inline" && (t.startInline ? t.startInline.push(i.start) : t.startInline = [i.start]));
          }
          "childTokens" in i && i.childTokens && (t.childTokens[i.name] = i.childTokens);
        }), r.extensions = t), n.renderer) {
          let i = this.defaults.renderer || new y(this.defaults);
          for (let s2 in n.renderer) {
            if (!(s2 in i)) throw new Error(`renderer '${s2}' does not exist`);
            if (["options", "parser"].includes(s2)) continue;
            let a2 = s2, o = n.renderer[a2], l = i[a2];
            i[a2] = (...p2) => {
              let c = o.apply(i, p2);
              return c === false && (c = l.apply(i, p2)), c || "";
            };
          }
          r.renderer = i;
        }
        if (n.tokenizer) {
          let i = this.defaults.tokenizer || new w(this.defaults);
          for (let s2 in n.tokenizer) {
            if (!(s2 in i)) throw new Error(`tokenizer '${s2}' does not exist`);
            if (["options", "rules", "lexer"].includes(s2)) continue;
            let a2 = s2, o = n.tokenizer[a2], l = i[a2];
            i[a2] = (...p2) => {
              let c = o.apply(i, p2);
              return c === false && (c = l.apply(i, p2)), c;
            };
          }
          r.tokenizer = i;
        }
        if (n.hooks) {
          let i = this.defaults.hooks || new P2();
          for (let s2 in n.hooks) {
            if (!(s2 in i)) throw new Error(`hook '${s2}' does not exist`);
            if (["options", "block"].includes(s2)) continue;
            let a2 = s2, o = n.hooks[a2], l = i[a2];
            P2.passThroughHooks.has(s2) ? i[a2] = (p2) => {
              if (this.defaults.async && P2.passThroughHooksRespectAsync.has(s2)) return (async () => {
                let d = await o.call(i, p2);
                return l.call(i, d);
              })();
              let c = o.call(i, p2);
              return l.call(i, c);
            } : i[a2] = (...p2) => {
              if (this.defaults.async) return (async () => {
                let d = await o.apply(i, p2);
                return d === false && (d = await l.apply(i, p2)), d;
              })();
              let c = o.apply(i, p2);
              return c === false && (c = l.apply(i, p2)), c;
            };
          }
          r.hooks = i;
        }
        if (n.walkTokens) {
          let i = this.defaults.walkTokens, s2 = n.walkTokens;
          r.walkTokens = function(a2) {
            let o = [];
            return o.push(s2.call(this, a2)), i && (o = o.concat(i.call(this, a2))), o;
          };
        }
        this.defaults = { ...this.defaults, ...r };
      }), this;
    }
    setOptions(e) {
      return this.defaults = { ...this.defaults, ...e }, this;
    }
    lexer(e, t) {
      return x.lex(e, t ?? this.defaults);
    }
    parser(e, t) {
      return b.parse(e, t ?? this.defaults);
    }
    parseMarkdown(e) {
      return (n, r) => {
        let i = { ...r }, s2 = { ...this.defaults, ...i }, a2 = this.onError(!!s2.silent, !!s2.async);
        if (this.defaults.async === true && i.async === false) return a2(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
        if (typeof n > "u" || n === null) return a2(new Error("marked(): input parameter is undefined or null"));
        if (typeof n != "string") return a2(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(n) + ", string expected"));
        if (s2.hooks && (s2.hooks.options = s2, s2.hooks.block = e), s2.async) return (async () => {
          let o = s2.hooks ? await s2.hooks.preprocess(n) : n, p2 = await (s2.hooks ? await s2.hooks.provideLexer(e) : e ? x.lex : x.lexInline)(o, s2), c = s2.hooks ? await s2.hooks.processAllTokens(p2) : p2;
          s2.walkTokens && await Promise.all(this.walkTokens(c, s2.walkTokens));
          let h = await (s2.hooks ? await s2.hooks.provideParser(e) : e ? b.parse : b.parseInline)(c, s2);
          return s2.hooks ? await s2.hooks.postprocess(h) : h;
        })().catch(a2);
        try {
          s2.hooks && (n = s2.hooks.preprocess(n));
          let l = (s2.hooks ? s2.hooks.provideLexer(e) : e ? x.lex : x.lexInline)(n, s2);
          s2.hooks && (l = s2.hooks.processAllTokens(l)), s2.walkTokens && this.walkTokens(l, s2.walkTokens);
          let c = (s2.hooks ? s2.hooks.provideParser(e) : e ? b.parse : b.parseInline)(l, s2);
          return s2.hooks && (c = s2.hooks.postprocess(c)), c;
        } catch (o) {
          return a2(o);
        }
      };
    }
    onError(e, t) {
      return (n) => {
        if (n.message += `
Please report this to https://github.com/markedjs/marked.`, e) {
          let r = "<p>An error occurred:</p><pre>" + T2(n.message + "", true) + "</pre>";
          return t ? Promise.resolve(r) : r;
        }
        if (t) return Promise.reject(n);
        throw n;
      };
    }
  };
  var L2 = new D2();
  function g(u3, e) {
    return L2.parse(u3, e);
  }
  g.options = g.setOptions = function(u3) {
    return L2.setOptions(u3), g.defaults = L2.defaults, G2(g.defaults), g;
  };
  g.getDefaults = M2;
  g.defaults = O2;
  g.use = function(...u3) {
    return L2.use(...u3), g.defaults = L2.defaults, G2(g.defaults), g;
  };
  g.walkTokens = function(u3, e) {
    return L2.walkTokens(u3, e);
  };
  g.parseInline = L2.parseInline;
  g.Parser = b;
  g.parser = b.parse;
  g.Renderer = y;
  g.TextRenderer = $2;
  g.Lexer = x;
  g.lexer = x.lex;
  g.Tokenizer = w;
  g.Hooks = P2;
  g.parse = g;
  var Qt2 = g.options;
  var jt2 = g.setOptions;
  var Ft2 = g.use;
  var Ut2 = g.walkTokens;
  var Kt2 = g.parseInline;
  var Xt2 = b.parse;
  var Jt2 = x.lex;

  // ../../voice-bot-sdk/packages/voxioagent/dist/chunk-L237MTLN.esm.js
  var ct2 = { idle: [], connecting: ["idle"], listening: ["idle"], speaking: ["listening", "idle"], muted: ["listening", "idle"], ended: ["idle"], error: ["idle"] };
  var dt2 = { builtIn: "orb" };
  function O3(n, i) {
    let t = n[i];
    if (t) return t;
    for (let e of ct2[i]) if (n[e]) return n[e];
    return dt2;
  }
  var Z2 = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z"/></svg>';
  var X2 = { orb: '<span class="orb" aria-hidden="true"><span></span><span></span><span></span></span>', mic: `<span class="mic">${Z2}</span>`, wave: '<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', avatar: `<span class="mic">${Z2}</span>` };
  var tt3 = `
.look { display: grid; place-items: center; width: 100%; height: 100%; }
.look img { width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
.look svg { width: 55%; height: 55%; }
.orb { position: relative; width: 60%; height: 60%; display: grid; place-items: center; }
.orb span { position: absolute; inset: 0; border-radius: 50%; background: var(--_on-primary); opacity: .9;
  transform: scale(calc(.55 + var(--voxio-level, 0) * .45)); transition: transform 80ms linear; }
.orb span:nth-child(2) { opacity: .35; transform: scale(calc(.8 + var(--voxio-level, 0) * .6)); }
.orb span:nth-child(3) { opacity: .15; transform: scale(calc(1 + var(--voxio-level, 0) * .8)); }
:host([state="connecting"]) .orb span:first-child { animation: voxio-breathe 1.2s ease-in-out infinite; }
.mic { display: grid; place-items: center; width: 100%; height: 100%; color: var(--_on-primary); }
.wave { display: flex; gap: 8%; align-items: center; height: 50%; }
.wave i { width: 8%; min-width: 3px; height: calc(25% + var(--voxio-level, 0) * 75%); background: var(--_on-primary); border-radius: 3px; transition: height 80ms linear; }
.wave i:nth-child(2), .wave i:nth-child(4) { height: calc(40% + var(--voxio-level, 0) * 60%); }
.wave i:nth-child(3) { height: calc(55% + var(--voxio-level, 0) * 45%); }
@keyframes voxio-breathe { 50% { transform: scale(.4); opacity: .6; } }
`;
  function V3(n) {
    let t = new DOMParser().parseFromString(n, "image/svg+xml").documentElement;
    if (!t || t.nodeName.toLowerCase() !== "svg") return "";
    t.querySelectorAll("script, foreignObject").forEach((e) => e.remove());
    for (let e of [t, ...Array.from(t.querySelectorAll("*"))]) for (let o of Array.from(e.attributes)) {
      let s2 = o.value.trim().toLowerCase();
      (o.name.toLowerCase().startsWith("on") || s2.startsWith("javascript:")) && e.removeAttribute(o.name);
    }
    return new XMLSerializer().serializeToString(t);
  }
  function A2(n, i, t) {
    n.textContent = "";
    let e = document.createElement("span");
    if (e.className = "look", e.setAttribute("part", "look"), n.appendChild(e), typeof i == "string" || "src" in i) {
      let o = document.createElement("img");
      o.src = typeof i == "string" ? i : i.src, o.alt = typeof i == "string" ? "" : i.alt ?? "", o.decoding = "async", e.appendChild(o);
      return;
    }
    if ("svg" in i) {
      e.innerHTML = V3(i.svg);
      return;
    }
    if ("builtIn" in i) {
      e.innerHTML = X2[i.builtIn] ?? X2.orb;
      return;
    }
    return i.render(e, t) ?? void 0;
  }
  function et3(n) {
    let i = {};
    return n.idleIcon && (i.idle = n.idleIcon), n.listeningIcon && (i.listening = n.listeningIcon), n.speakingIcon && (i.speaking = n.speakingIcon), n.connectingIcon && (i.connecting = n.connectingIcon), n.errorIcon && (i.error = n.errorIcon), i;
  }
  O3.llm = "lookFor(looks, state): the Look to show in a state (falls back to idle, then orb). Related: renderLook.";
  V3.llm = "sanitizeSvg(svg): strips <script>, <foreignObject>, on* handlers and javascript: URLs from custom SVG before rendering. Related: renderLook.";
  A2.llm = "renderLook(container, look, state): draws a built-in look, image, SVG or video into the button; returns cleanup. Related: lookFor, sanitizeSvg, VoxioVoiceButton.";
  et3.llm = "looksFromLegacyIcons(icons): converts the 1.x icon config to Looks. Related: initVoxioAgent.";
  var it2 = { start: "Talk to us", stop: "End call", guiding: "Assistant is guiding you", present: "Assistant is with you", finding: "Finding \u201C{name}\u201D\u2026", stopActions: "Stop", carryOn: "Carry on?", waiting: "Go ahead, I'll wait", yes: "Yes", confirmStep: "Press Yes to go ahead: \u201C{name}\u201D", connecting: "Connecting\u2026", reconnecting: "Reconnecting\u2026", listening: "Listening\u2026", speaking: "Speaking\u2026", muted: "Muted", ended: "Call ended", retry: "Tap to try again", mute: "Mute", unmute: "Unmute", holdToTalk: "Hold to talk", tapToTalk: "Tap to talk", talking: "Listening\u2026 release to send", sending: "Sending\u2026", consent: "This call may be recorded to improve our service.", consentAccept: "Continue", consentCancel: "Cancel", pictureInPicture: "Picture in picture", typeMessage: "Type a message", send: "Send", errors: { "mic-denied": "Allow microphone access to talk.", "no-device": "No microphone was found.", "insecure-context": "Voice only works on a secure (https) page.", unsupported: "This browser can't make voice calls.", auth: "This assistant isn't available right now.", rejected: "This assistant isn't available right now.", network: "We couldn't connect. Check your internet and try again.", "connection-lost": "The call dropped. Tap to try again." } };
  var ht2 = { start: "\u0939\u092E\u0938\u0947 \u092C\u093E\u0924 \u0915\u0930\u0947\u0902", stop: "\u0915\u0949\u0932 \u0938\u092E\u093E\u092A\u094D\u0924 \u0915\u0930\u0947\u0902", guiding: "\u0938\u0939\u093E\u092F\u0915 \u0906\u092A\u0915\u093E \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928 \u0915\u0930 \u0930\u0939\u093E \u0939\u0948", present: "\u0938\u0939\u093E\u092F\u0915 \u0906\u092A\u0915\u0947 \u0938\u093E\u0925 \u0939\u0948", finding: "\u201C{name}\u201D \u0922\u0942\u0901\u0922 \u0930\u0939\u093E \u0939\u0948\u2026", stopActions: "\u0930\u094B\u0915\u0947\u0902", carryOn: "\u091C\u093E\u0930\u0940 \u0930\u0916\u0947\u0902?", waiting: "\u0906\u092A \u0915\u0930\u0947\u0902, \u0939\u092E \u0930\u0941\u0915\u0947 \u0939\u0948\u0902", yes: "\u0939\u093E\u0901", confirmStep: "\u0906\u0917\u0947 \u092C\u0922\u093C\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0939\u093E\u0901 \u0926\u092C\u093E\u090F\u0901: \u201C{name}\u201D", connecting: "\u091C\u0941\u0921\u093C \u0930\u0939\u093E \u0939\u0948\u2026", reconnecting: "\u092B\u093F\u0930 \u0938\u0947 \u091C\u0941\u0921\u093C \u0930\u0939\u093E \u0939\u0948\u2026", listening: "\u0938\u0941\u0928 \u0930\u0939\u093E \u0939\u0948\u2026", speaking: "\u092C\u094B\u0932 \u0930\u0939\u093E \u0939\u0948\u2026", muted: "\u092E\u094D\u092F\u0942\u091F", ended: "\u0915\u0949\u0932 \u0938\u092E\u093E\u092A\u094D\u0924", retry: "\u092B\u093F\u0930 \u0938\u0947 \u0915\u094B\u0936\u093F\u0936 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u091F\u0948\u092A \u0915\u0930\u0947\u0902", mute: "\u092E\u094D\u092F\u0942\u091F \u0915\u0930\u0947\u0902", unmute: "\u0905\u0928\u092E\u094D\u092F\u0942\u091F \u0915\u0930\u0947\u0902", holdToTalk: "\u092C\u094B\u0932\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0926\u092C\u093E\u0915\u0930 \u0930\u0916\u0947\u0902", tapToTalk: "\u092C\u094B\u0932\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u091F\u0948\u092A \u0915\u0930\u0947\u0902", talking: "\u0938\u0941\u0928 \u0930\u0939\u093E \u0939\u0948\u2026 \u091B\u094B\u0921\u093C\u0947\u0902 \u0924\u094B \u092D\u0947\u091C\u0947\u0902", sending: "\u092D\u0947\u091C \u0930\u0939\u0947 \u0939\u0948\u0902\u2026", consent: "\u0938\u0947\u0935\u093E \u092C\u0947\u0939\u0924\u0930 \u092C\u0928\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092F\u0939 \u0915\u0949\u0932 \u0930\u093F\u0915\u0949\u0930\u094D\u0921 \u0915\u0940 \u091C\u093E \u0938\u0915\u0924\u0940 \u0939\u0948\u0964", consentAccept: "\u091C\u093E\u0930\u0940 \u0930\u0916\u0947\u0902", consentCancel: "\u0930\u0926\u094D\u0926 \u0915\u0930\u0947\u0902", pictureInPicture: "\u092A\u093F\u0915\u094D\u091A\u0930 \u0907\u0928 \u092A\u093F\u0915\u094D\u091A\u0930", typeMessage: "\u0938\u0902\u0926\u0947\u0936 \u0932\u093F\u0916\u0947\u0902", send: "\u092D\u0947\u091C\u0947\u0902", errors: { "mic-denied": "\u092C\u093E\u0924 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092E\u093E\u0907\u0915\u094D\u0930\u094B\u092B\u093C\u094B\u0928 \u0915\u0940 \u0905\u0928\u0941\u092E\u0924\u093F \u0926\u0947\u0902\u0964", "no-device": "\u0915\u094B\u0908 \u092E\u093E\u0907\u0915\u094D\u0930\u094B\u092B\u093C\u094B\u0928 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964", "insecure-context": "\u0935\u0949\u0907\u0938 \u0915\u0947\u0935\u0932 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 (https) \u092A\u0947\u091C \u092A\u0930 \u0915\u093E\u092E \u0915\u0930\u0924\u093E \u0939\u0948\u0964", unsupported: "\u092F\u0939 \u092C\u094D\u0930\u093E\u0909\u091C\u093C\u0930 \u0935\u0949\u0907\u0938 \u0915\u0949\u0932 \u0928\u0939\u0940\u0902 \u0915\u0930 \u0938\u0915\u0924\u093E\u0964", auth: "\u092F\u0939 \u0938\u0939\u093E\u092F\u0915 \u0905\u092D\u0940 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964", rejected: "\u092F\u0939 \u0938\u0939\u093E\u092F\u0915 \u0905\u092D\u0940 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964", network: "\u0915\u0928\u0947\u0915\u094D\u091F \u0928\u0939\u0940\u0902 \u0939\u094B \u0938\u0915\u093E\u0964 \u0907\u0902\u091F\u0930\u0928\u0947\u091F \u091C\u093E\u0901\u091A\u0947\u0902 \u0914\u0930 \u092B\u093F\u0930 \u0915\u094B\u0936\u093F\u0936 \u0915\u0930\u0947\u0902\u0964", "connection-lost": "\u0915\u0949\u0932 \u0915\u091F \u0917\u0908\u0964 \u092B\u093F\u0930 \u0938\u0947 \u0915\u094B\u0936\u093F\u0936 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u091F\u0948\u092A \u0915\u0930\u0947\u0902\u0964" } };
  var R2 = { en: it2, hi: ht2 };
  function E3(n = "en", i = {}) {
    let t = R2[n] ?? R2[n.split("-")[0]] ?? it2;
    return { ...t, ...i, errors: { ...t.errors, ...i.errors } };
  }
  E3.llm = "resolveStrings(locale?, overrides?): the locale's Strings (en fallback) with your overrides merged. Related: locales.";
  function pt2(n) {
    try {
      let i = localStorage.getItem(n);
      return i ? JSON.parse(i) : null;
    } catch {
      return null;
    }
  }
  function ut2(n, i) {
    try {
      localStorage.setItem(n, JSON.stringify(i));
    } catch {
    }
  }
  function k3(n, i, t, e = {}) {
    let o = e.snap !== false, s2 = e.remember !== false, a2 = `voxio:pos:${t}`, r = (p2, u3) => {
      n.setAttribute("dragged", ""), n.style.left = `${p2}px`, n.style.top = `${u3}px`;
    }, c = (p2) => Math.max(8, Math.min(p2, window.innerHeight - n.offsetHeight - 8));
    if (s2) {
      let p2 = pt2(a2);
      if (p2) {
        let u3 = p2.side === "left" ? 16 : window.innerWidth - n.offsetHeight - 16;
        r(u3, c(p2.top));
      }
    }
    let l = null, d = false, h = (p2) => {
      if (p2.button !== 0) return;
      let u3 = n.getBoundingClientRect();
      l = { x: p2.clientX, y: p2.clientY, left: u3.left, top: u3.top }, d = false, i.setPointerCapture?.(p2.pointerId);
    }, g2 = (p2) => {
      if (!l) return;
      let u3 = p2.clientX - l.x, S2 = p2.clientY - l.y;
      !d && Math.hypot(u3, S2) < 5 || (d = true, r(l.left + u3, l.top + S2));
    }, N2 = (p2) => {
      if (!l || (i.releasePointerCapture?.(p2.pointerId), l = null, !d)) return;
      let u3 = n.getBoundingClientRect(), S2 = u3.left + u3.width / 2 < window.innerWidth / 2 ? "left" : "right", K3 = c(u3.top);
      o && r(S2 === "left" ? 16 : window.innerWidth - u3.width - 16, K3), s2 && ut2(a2, { side: S2, top: K3 });
    }, U3 = (p2) => {
      d && (p2.stopImmediatePropagation(), p2.preventDefault(), d = false);
    };
    return i.addEventListener("pointerdown", h), i.addEventListener("pointermove", g2), i.addEventListener("pointerup", N2), i.addEventListener("click", U3, true), i.style.touchAction = "none", () => {
      i.removeEventListener("pointerdown", h), i.removeEventListener("pointermove", g2), i.removeEventListener("pointerup", N2), i.removeEventListener("click", U3, true);
    };
  }
  function gt2(n, i) {
    return n === void 0 ? true : typeof n == "string" ? i.includes(n) : n instanceof RegExp ? n.test(i) : n(i);
  }
  function H3(n, i) {
    if (!gt2(n.urlMatch, location.href)) return () => {
    };
    if (n.scrollDepth === void 0 && n.afterSeconds === void 0) return i(), () => {
    };
    let t = false, e = [], o = () => {
      t || (t = true, e.forEach((s2) => s2()), i());
    };
    if (n.afterSeconds !== void 0) {
      let s2 = setTimeout(o, n.afterSeconds * 1e3);
      e.push(() => clearTimeout(s2));
    }
    if (n.scrollDepth !== void 0) {
      let s2 = Math.max(0, Math.min(1, n.scrollDepth)), a2 = () => {
        let r = document.documentElement.scrollHeight - window.innerHeight;
        (r <= 0 ? 1 : window.scrollY / r) >= s2 && o();
      };
      window.addEventListener("scroll", a2, { passive: true }), e.push(() => window.removeEventListener("scroll", a2)), a2();
    }
    return () => {
      t = true, e.forEach((s2) => s2());
    };
  }
  function x2(n, i) {
    typeof customElements < "u" && !customElements.get(n) && customElements.define(n, i);
  }
  function C3(n) {
    return n.replace(/[&<>"']/g, (i) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[i]);
  }
  k3.llm = "makeDraggable(host, handle, key, opts): lets the visitor drag a floating widget by `handle`, remembering the spot under `key`. Returns cleanup. Related: watchShowWhen, watchMobile.";
  H3.llm = "watchShowWhen(when, show): calls show() once the delay/scroll/URL condition is met. Returns cleanup. Related: makeDraggable.";
  x2.llm = "define(name, ctor): customElements.define unless already defined. Used for every <voxio-*> element.";
  C3.llm = `escapeHtml(s): HTML-escapes & < > " '. Use before putting text into innerHTML.`;
  var f = (n, i) => n === void 0 ? i : typeof n == "number" ? `${n}px` : n;
  function D3(n) {
    let i = {}, t = n.colors ?? {};
    return t.primary && (i["--voxio-primary"] = t.primary), t.onPrimary && (i["--voxio-on-primary"] = t.onPrimary), t.surface && (i["--voxio-surface"] = t.surface), t.text && (i["--voxio-text"] = t.text), t.danger && (i["--voxio-danger"] = t.danger), n.radius && (i["--voxio-radius"] = n.radius), n.fontFamily && (i["--voxio-font"] = n.fontFamily), i;
  }
  function P3(n) {
    return { "--voxio-x": f(n.offset?.x, "20px"), "--voxio-y": f(n.offset?.y, "20px"), "--voxio-mobile-x": f(n.mobile?.offset?.x ?? n.offset?.x, "16px"), "--voxio-mobile-y": f(n.mobile?.offset?.y ?? n.offset?.y, "16px"), "--voxio-z": String(n.zIndex ?? 2147483e3) };
  }
  function $3(n, i) {
    for (let [t, e] of Object.entries(i)) n.style.setProperty(t, e);
  }
  var st2 = `
:host {
  --_primary: var(--voxio-primary, #4f46e5);
  --_on-primary: var(--voxio-on-primary, #ffffff);
  --_surface: var(--voxio-surface, #ffffff);
  --_text: var(--voxio-text, #111827);
  --_muted: var(--voxio-muted, #6b7280);
  --_danger: var(--voxio-danger, #dc2626);
  --_radius: var(--voxio-radius, 16px);
  --_font: var(--voxio-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  --_shadow: 0 8px 30px rgba(0, 0, 0, 0.18);
  font-family: var(--_font);
  color: var(--_text);
  box-sizing: border-box;
}
:host([theme="dark"]) {
  --_surface: var(--voxio-surface, #111827);
  --_text: var(--voxio-text, #f9fafb);
  --_muted: var(--voxio-muted, #9ca3af);
  --_shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
}
@media (prefers-color-scheme: dark) {
  :host([theme="auto"]) {
    --_surface: var(--voxio-surface, #111827);
    --_text: var(--voxio-text, #f9fafb);
    --_muted: var(--voxio-muted, #9ca3af);
    --_shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
  }
}
*, *::before, *::after { box-sizing: inherit; }
:host([hidden]) { display: none !important; }
:host(:not([placement="inline"])) {
  position: fixed;
  z-index: var(--voxio-z, 2147483000);
}
:host([placement="bottom-right"]) { right: calc(var(--voxio-x) + env(safe-area-inset-right, 0px)); bottom: calc(var(--voxio-y) + env(safe-area-inset-bottom, 0px)); }
:host([placement="bottom-left"]) { left: calc(var(--voxio-x) + env(safe-area-inset-left, 0px)); bottom: calc(var(--voxio-y) + env(safe-area-inset-bottom, 0px)); }
:host([placement="top-right"]) { right: calc(var(--voxio-x) + env(safe-area-inset-right, 0px)); top: calc(var(--voxio-y) + env(safe-area-inset-top, 0px)); }
:host([placement="top-left"]) { left: calc(var(--voxio-x) + env(safe-area-inset-left, 0px)); top: calc(var(--voxio-y) + env(safe-area-inset-top, 0px)); }
:host([placement="bottom-center"]) { left: 50%; transform: translateX(-50%); bottom: calc(var(--voxio-y) + env(safe-area-inset-bottom, 0px)); }
:host([placement="inline"]) { position: relative; display: inline-block; }
:host([dragged]) { right: auto; bottom: auto; transform: none; }
button { font: inherit; color: inherit; }
:focus-visible { outline: 3px solid var(--_primary); outline-offset: 2px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`;
  function z3(n) {
    if (typeof window > "u" || !window.matchMedia) return () => {
    };
    let i = window.matchMedia("(max-width: 640px)"), t = () => n(i.matches);
    return t(), i.addEventListener?.("change", t), () => i.removeEventListener?.("change", t);
  }
  D3.llm = "themeVars(opts): ThemeOptions -> CSS custom properties (--voxio-primary, ...). Related: placementVars, applyVars.";
  P3.llm = "placementVars(opts): PlacementOptions -> CSS position variables. Related: themeVars, applyVars.";
  $3.llm = "applyVars(el, vars): sets CSS variables on el. Related: themeVars, placementVars.";
  z3.llm = "watchMobile(onChange): calls onChange(isMobile) now and when the screen crosses the mobile width. Returns cleanup.";
  var b2 = class extends HTMLElement {
    constructor() {
      super();
      this.opts = {};
      this.strings = E3();
      this._session = null;
      this.ownsSession = false;
      this.lastError = null;
      this.unsubs = [];
      this.cleanups = [];
      this.consentGiven = false;
      this.resuming = false;
      this.autoResumeTried = false;
      this.rendered = false;
      this.attached = [];
      this.captionEl = null;
      this.chatForm = null;
      this.captionText = "";
      this.talkBtn = null;
      this.talkPointer = null;
      this.unbindTalkKey = null;
      this.dodgeTimer = null;
      this.behaviourKey = "";
      this.attachShadow({ mode: "open" });
    }
    configure(t) {
      let e = t.session && t.session !== this._session;
      return this.opts = { ...this.opts, ...t }, t.debug !== void 0 && Nt(t.debug), this.strings = E3(this.opts.locale, this.opts.strings), e ? this.bindSession(t.session, false) : this.ownsSession && this._session && !this.isLive() && (this.unsubs.forEach((o) => o()), this.unsubs = [], this._session.destroy(), this._session = null), this.isConnected && this.rendered && (this.refresh(), this.setupBehaviour()), this;
    }
    get options() {
      return this.opts;
    }
    set options(t) {
      this.configure(t);
    }
    get session() {
      return this._session || this.bindSession(Ni(this.sessionOptions()), true), this._session;
    }
    sessionOptions() {
      let t = this.opts.webActions;
      if (t === false) return this.opts;
      let e = this.strings, o = { guiding: e.guiding, present: e.present, finding: e.finding, stop: e.stopActions, carryOn: e.carryOn, waiting: e.waiting, yes: e.yes, confirm: e.confirmStep }, s2 = typeof t == "object" ? t : {}, a2 = (r) => {
        this.dodge(r), s2.onTarget?.(r);
      };
      return { ...this.opts, webActions: { ...s2, onTarget: a2, labels: { ...o, ...s2.labels } } };
    }
    dodge(t) {
      let e = this.getAttribute("placement");
      if (!e || e === "inline") return;
      let o = this.getBoundingClientRect(), s2 = t.getBoundingClientRect();
      if (!(o.left < s2.right && s2.left < o.right && o.top < s2.bottom && s2.top < o.bottom)) return;
      let r = e.endsWith("right") ? e.replace("right", "left") : e.replace("left", "right");
      this.setAttribute("placement", r), this.dodgeTimer && clearTimeout(this.dodgeTimer), this.dodgeTimer = setTimeout(() => {
        this.dodgeTimer = null, this.setPlacement(typeof matchMedia == "function" && matchMedia("(max-width: 640px)").matches);
      }, 4e3);
    }
    get state() {
      return this._session?.state ?? "idle";
    }
    connectedCallback() {
      this.rendered || (this.rendered = true, this.renderShell()), this.refresh(), this.setupBehaviour(), this.autoResume(), this.bindTalkKey();
    }
    autoResume() {
      if (this.autoResumeTried) return;
      this.autoResumeTried = true;
      let t = this.opts.webActions;
      if (t === false || typeof t == "object" && (t.autoResume === false || t.enabled === false)) return;
      let e = Ot.pendingResume(this.opts);
      e && (this.opts.consent && !e.consented || (e.consented && (this.consentGiven = true), this.resuming = true, this.refresh(), this.session.start().finally(() => {
        this.resuming = false, this.refresh();
      })));
    }
    disconnectedCallback() {
      this.cleanups.forEach((t) => t()), this.cleanups = [], this.behaviourKey = "", this.unbindTalkKey?.(), this.unbindTalkKey = null, this._session?.talkEnd();
    }
    setupBehaviour() {
      let t = this.opts, e = JSON.stringify([t.hidden, t.showWhen && { ...t.showWhen, urlMatch: String(t.showWhen.urlMatch) }, t.placement, t.draggable]);
      if (e === this.behaviourKey) return;
      this.behaviourKey = e, this.cleanups.forEach((s2) => s2()), this.cleanups = [], (t.hidden || t.showWhen) && (this.hidden = true), t.showWhen && !t.hidden && this.cleanups.push(H3(t.showWhen, () => this.hidden = false)), t.placement !== "inline" && this.cleanups.push(z3((s2) => this.setPlacement(s2)));
      let o = this.dragHandle();
      t.draggable && o && t.placement !== "inline" && this.cleanups.push(k3(this, o, this.localName, typeof t.draggable == "object" ? t.draggable : {}));
    }
    async start() {
      await this.askConsent() && (await this.session.start(), this.consentGiven && tt({ consented: true }));
    }
    async stop() {
      await this._session?.stop();
    }
    async toggle() {
      let t = this.state;
      t === "idle" || t === "ended" || t === "error" ? await this.start() : await this.stop();
    }
    mute(t = true) {
      this._session?.mute(t);
    }
    open() {
      this.hidden = false;
    }
    close() {
      this.hidden = true;
    }
    attach(t) {
      let e = () => {
        this.toggle();
      };
      t.addEventListener("click", e), t.setAttribute("aria-pressed", String(this.isLive()));
      let o = { el: t, onClick: e };
      return this.attached.push(o), () => {
        t.removeEventListener("click", e), t.removeAttribute("aria-pressed"), this.attached = this.attached.filter((s2) => s2 !== o);
      };
    }
    pushToTalkOn() {
      return !!(this.opts.pushToTalk ?? this._session?.pushToTalk);
    }
    talkStart() {
      return this.isLive() ? !!this._session?.talkStart() : false;
    }
    talkEnd() {
      this._session?.talkEnd();
    }
    bindTalkKey() {
      if (this.unbindTalkKey || typeof document > "u") return;
      let t = () => this.opts.talkKey === false ? null : this.opts.talkKey || "Space", e = (a2) => {
        if (!this.pushToTalkOn() || !this.isLive() || a2.code !== t() || a2.ctrlKey || a2.metaKey || a2.altKey) return false;
        let r = a2.composedPath?.()[0] ?? a2.target;
        return !(r && typeof r.closest == "function" && (r.isContentEditable || r.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']") || a2.code === "Space" && r.closest("button, [role='button'], a[href], summary")));
      }, o = (a2) => {
        e(a2) && (a2.preventDefault(), !a2.repeat && (this.opts.talkToggle && this._session?.talk === "open" ? this.talkEnd() : this.talkStart()));
      }, s2 = (a2) => {
        e(a2) && (a2.preventDefault(), this.opts.talkToggle || this.talkEnd());
      };
      document.addEventListener("keydown", o, true), document.addEventListener("keyup", s2, true), this.unbindTalkKey = () => {
        document.removeEventListener("keydown", o, true), document.removeEventListener("keyup", s2, true);
      };
    }
    talkButton() {
      let t = document.createElement("button");
      t.type = "button", t.className = "talk", t.setAttribute("part", "talk"), t.hidden = true;
      let e = () => {
        this.opts.talkToggle && this._session?.talk === "open" ? this.talkEnd() : this.talkStart();
      }, o = (s2) => {
        this.talkPointer === s2.pointerId && (this.talkPointer = null, this.opts.talkToggle || this.talkEnd());
      };
      return t.addEventListener("pointerdown", (s2) => {
        if (!(s2.button !== 0 || this.talkPointer !== null)) {
          s2.preventDefault(), this.talkPointer = s2.pointerId;
          try {
            t.setPointerCapture(s2.pointerId);
          } catch {
          }
          e();
        }
      }), t.addEventListener("pointerup", o), t.addEventListener("pointercancel", o), t.addEventListener("lostpointercapture", o), t.addEventListener("contextmenu", (s2) => s2.preventDefault()), t.addEventListener("keydown", (s2) => {
        s2.code !== "Space" && s2.code !== "Enter" || (s2.preventDefault(), s2.repeat || e());
      }), t.addEventListener("keyup", (s2) => {
        s2.code !== "Space" && s2.code !== "Enter" || (s2.preventDefault(), this.opts.talkToggle || this.talkEnd());
      }), t.addEventListener("blur", () => {
        this.opts.talkToggle || this.talkEnd();
      }), t.addEventListener("click", (s2) => {
        s2.detail === 0 && (this._session?.talk === "open" ? this.talkEnd() : this.talkStart());
      }), this.talkBtn = t, t;
    }
    updateTalk() {
      let t = this.talkBtn;
      if (!t) return;
      let e = this._session?.talk ?? "idle", o = this.pushToTalkOn() && this.isLive() && this.state !== "connecting" && e !== "off";
      t.hidden = !o, this.setAttribute("talk", o ? e : "none");
      let s2 = this.strings, a2 = e === "open" ? s2.talking : e === "closing" ? s2.sending : this.opts.talkToggle ? s2.tapToTalk : s2.holdToTalk;
      t.textContent !== a2 && (t.textContent = a2), t.setAttribute("aria-pressed", String(e === "open"));
      let r = this.opts.talkKey === false ? "" : (this.opts.talkKey || "Space").replace(/^Key/, "");
      r ? t.setAttribute("aria-keyshortcuts", r === "Space" ? "Space" : r) : t.removeAttribute("aria-keyshortcuts");
    }
    destroy() {
      this.unbindTalkKey?.(), this.unbindTalkKey = null, this.attached.forEach(({ el: t, onClick: e }) => t.removeEventListener("click", e)), this.attached = [], this.unsubs.forEach((t) => t()), this.unsubs = [], this.ownsSession ? this._session?.destroy() : this._session?.stop(), this._session = null, this.remove();
    }
    dragHandle() {
      return null;
    }
    onLevel(t) {
    }
    onAgentVideo(t) {
    }
    onSessionBound(t) {
    }
    conversationUI() {
      let t = document.createElement("div");
      t.className = "conversation", t.setAttribute("part", "conversation");
      let e = document.createElement("div");
      e.className = "captions", e.setAttribute("part", "captions"), e.setAttribute("aria-live", "polite");
      let o = document.createElement("form");
      o.className = "chat-input", o.setAttribute("part", "chat-input");
      let s2 = document.createElement("input");
      s2.type = "text", s2.autocomplete = "off";
      let a2 = document.createElement("button");
      return a2.type = "submit", o.append(s2, a2), o.addEventListener("submit", (r) => {
        r.preventDefault();
        let c = s2.value.trim();
        c && this._session?.sendText(c) && (s2.value = "");
      }), t.append(e, o, this.talkButton()), this.captionEl = e, this.chatForm = o, t;
    }
    updateConversation() {
      let t = this.isLive();
      if (t || (this.captionText = ""), this.captionEl && (this.captionEl.hidden = !this.opts.captions || !t || !this.captionText, this.captionEl.textContent !== this.captionText && (this.captionEl.textContent = this.captionText)), this.chatForm) {
        this.chatForm.hidden = !this.opts.chatInput || !t || this.state === "connecting";
        let [e, o] = [this.chatForm.querySelector("input"), this.chatForm.querySelector("button")];
        e.placeholder = this.strings.typeMessage, e.setAttribute("aria-label", this.strings.typeMessage), o.textContent = this.strings.send;
      }
    }
    isLive() {
      let t = this.state;
      return t !== "idle" && t !== "ended" && t !== "error";
    }
    css(t) {
      return `${st2}
${t}
${this.opts.customStyles ?? ""}`;
    }
    statusText() {
      let t = this.state;
      if (t === "error" && this.lastError) return this.strings.errors[this.lastError.code];
      if (this._session?.muted && this.isLive()) return this.strings.muted;
      switch (t) {
        case "connecting":
          return this.resuming ? this.strings.reconnecting : this.strings.connecting;
        case "listening":
          return this.strings.listening;
        case "speaking":
          return this.strings.speaking;
        case "ended":
          return this.strings.ended;
        default:
          return "";
      }
    }
    refresh() {
      this.setAttribute("theme", this.opts.theme ?? "auto"), $3(this, { ...D3(this.opts), ...P3(this.opts) }), this.setPlacement(false), this.setAttribute("state", this._session?.muted && this.isLive() ? "muted" : this.state), this.rendered && this.update(), this.updateConversation(), this.updateTalk();
      for (let { el: t } of this.attached) t.setAttribute("aria-pressed", String(this.isLive()));
    }
    setPlacement(t) {
      let e = t && this.opts.mobile?.placement || this.opts.placement || "bottom-right";
      this.setAttribute("placement", e);
    }
    bindSession(t, e) {
      this.unsubs.forEach((s2) => s2()), this._session = t, this.ownsSession = e, this.unsubs = [t.on("state", (s2) => {
        s2 === "connecting" && (this.lastError = null), this.refresh(), this.fire("voxio-state", { state: s2, muted: t.muted });
      }), t.on("mute", (s2) => {
        this.refresh(), this.fire("voxio-state", { state: t.state, muted: s2 });
      }), t.on("error", (s2) => {
        this.lastError = s2, this.refresh(), this.fire("voxio-error", s2);
      }), t.on("ended", (s2) => this.fire("voxio-ended", s2)), t.on("webActionResult", (s2, a2, r) => this.fire("voxio-web-action", { action: s2.action, status: a2, reason: r?.reason })), t.on("level", ({ user: s2, agent: a2 }) => {
        let r = Math.max(s2 * 0.6, a2);
        this.style.setProperty("--voxio-level", r.toFixed(3)), this.onLevel(r);
      }), t.on("agentVideo", (s2) => this.onAgentVideo(s2)), t.on("reply", (s2) => {
        this.captionText = s2.text, this.updateConversation();
      }), t.on("talk", (s2) => {
        this.updateTalk(), this.fire("voxio-talk", { talk: s2 });
      })];
      let o = this.onSessionBound(t);
      o && this.unsubs.push(o);
    }
    fire(t, e) {
      this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: true, composed: true }));
    }
    askConsent() {
      if (!this.opts.consent || this.consentGiven) return Promise.resolve(true);
      let t = typeof this.opts.consent == "string" ? this.opts.consent : this.strings.consent;
      return new Promise((e) => {
        let o = document.createElement("div");
        o.className = "consent", o.setAttribute("part", "consent"), o.setAttribute("role", "dialog"), o.setAttribute("aria-modal", "false");
        let s2 = document.createElement("p");
        s2.textContent = t;
        let a2 = document.createElement("button");
        a2.type = "button", a2.className = "consent-accept", a2.setAttribute("part", "consent-accept"), a2.textContent = this.strings.consentAccept;
        let r = document.createElement("button");
        r.type = "button", r.className = "consent-cancel", r.setAttribute("part", "consent-cancel"), r.textContent = this.strings.consentCancel;
        let c = (l) => {
          o.remove(), l && (this.consentGiven = true), e(l);
        };
        a2.addEventListener("click", () => c(true)), r.addEventListener("click", () => c(false)), o.append(s2, a2, r), this.shadowRoot.appendChild(o), a2.focus();
      });
    }
  };
  b2.llm = "VoxioSessionElement: abstract base custom element for voice widgets - owns a VoxioSession, consent, captions, chat box, theme, placement, show-when and dragging, and re-emits session events as voxio-* DOM events. Subclasses: VoxioVoiceButton, VoxioAvatar. Text-only chat is VoxioChat (separate)";
  var I2 = `
.consent { position: absolute; bottom: calc(100% + 12px); right: 0; width: min(280px, calc(100vw - 32px));
  background: var(--_surface); color: var(--_text); border-radius: var(--_radius); box-shadow: var(--_shadow);
  padding: 14px; font-size: 14px; line-height: 1.4; }
:host([placement$="left"]) .consent { right: auto; left: 0; }
:host([placement^="top"]) .consent { bottom: auto; top: calc(100% + 12px); }
.consent p { margin: 0 0 12px; }
.consent button { border: 0; border-radius: 999px; padding: 8px 14px; cursor: pointer; margin-right: 6px; }
.consent-accept { background: var(--_primary); color: var(--_on-primary); }
.consent-cancel { background: transparent; color: var(--_muted); }
.conversation { display: flex; flex-direction: column; gap: 8px; width: min(280px, calc(100vw - 32px)); }
.conversation:not(:has(> :not([hidden]))) { display: none; }
.captions { background: var(--_surface); color: var(--_text); border-radius: var(--_radius); box-shadow: var(--_shadow);
  padding: 10px 12px; font-size: 14px; line-height: 1.4; max-height: 6.5em; overflow-y: auto; }
.chat-input { display: flex; gap: 6px; background: var(--_surface); border-radius: 999px; box-shadow: var(--_shadow); padding: 4px; }
.chat-input input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--_text); font: inherit; font-size: 14px; padding: 6px 10px; outline: none; }
.chat-input button { border: 0; border-radius: 999px; padding: 6px 12px; cursor: pointer; background: var(--_primary); color: var(--_on-primary); font-weight: 600; }
.talk { border: 0; border-radius: 999px; min-height: 48px; padding: 12px 18px; cursor: pointer; font: inherit; font-size: 15px;
  font-weight: 600; background: var(--_surface); color: var(--_text); box-shadow: var(--_shadow);
  touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  transition: background .15s ease, transform .1s ease; }
.talk:focus-visible { outline: 2px solid var(--_primary); outline-offset: 2px; }
:host([talk="open"]) .talk { background: var(--_primary); color: var(--_on-primary); transform: scale(.98);
  box-shadow: var(--_shadow), 0 0 0 calc(4px + var(--voxio-level, 0) * 14px) color-mix(in srgb, var(--_primary) 30%, transparent); }
:host([talk="closing"]) .talk { opacity: .75; }
@media (prefers-reduced-motion: reduce) { .talk { transition: none; } :host([talk="open"]) .talk { transform: none; } }
[hidden] { display: none !important; }
`;
  var mt2 = `
:host([launcher="indicator"]) .root { display: none; }
.root { position: relative; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
:host([placement$="left"]) .root { align-items: flex-start; }
:host([placement^="top"]) .root { flex-direction: column-reverse; }
:host([placement="bottom-center"]) .root, :host([placement="inline"]) .root { align-items: center; }
.row { display: flex; align-items: center; gap: 10px; }
:host([placement$="left"]) .row { flex-direction: row-reverse; }
.button { --_size: var(--voxio-size, 64px); position: relative; width: var(--_size); height: var(--_size);
  border: 0; padding: 0; cursor: pointer; background: var(--_primary); color: var(--_on-primary);
  border-radius: 50%; box-shadow: var(--_shadow); display: grid; place-items: center; overflow: visible;
  transition: transform .15s ease, background .2s ease; -webkit-tap-highlight-color: transparent; }
.button:hover { transform: scale(1.05); }
.button:active { transform: scale(.97); }
.button .icon { width: 100%; height: 100%; border-radius: inherit; overflow: hidden; display: grid; place-items: center; }
:host([shape="rounded"]) .button { border-radius: calc(var(--_size) * .28); }
:host([shape="square"]) .button { border-radius: 6px; }
:host([shape="pill"]) .button { width: auto; padding: 0 20px 0 0; border-radius: 999px; grid-auto-flow: column; gap: 4px; }
:host([shape="pill"]) .button .icon { width: var(--_size); height: var(--_size); border-radius: 50%; }
:host([shape="pill"]) .label { display: none; }
.pill-label { font-weight: 600; white-space: nowrap; }
.button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: 0 0 0 calc(var(--voxio-level, 0) * 18px) color-mix(in srgb, var(--_primary) 35%, transparent);
  transition: box-shadow 80ms linear; }
:host([glow="off"]) .button::after { display: none; }
:host([pulse]:is([state="idle"],[state="ended"])) .button { animation: voxio-pulse 2.4s ease-in-out infinite; }
:host([state="error"]) .button { background: var(--_danger); }
:host([state="muted"]) .button { filter: grayscale(.6); }
@keyframes voxio-pulse { 0%, 100% { box-shadow: var(--_shadow), 0 0 0 0 color-mix(in srgb, var(--_primary) 45%, transparent); }
  50% { box-shadow: var(--_shadow), 0 0 0 10px color-mix(in srgb, var(--_primary) 0%, transparent); } }
.label { background: var(--_surface); color: var(--_text); padding: 8px 14px; border-radius: 999px; box-shadow: var(--_shadow);
  font-size: 14px; font-weight: 600; white-space: nowrap; }
.label:empty { display: none; }
.tooltip { position: absolute; bottom: calc(100% + 8px); background: #111827; color: #fff; font-size: 12px; padding: 6px 10px;
  border-radius: 8px; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity .15s; }
.tooltip:empty { display: none; }
.button:hover + .tooltip, .button:focus-visible + .tooltip { opacity: 1; }
.mute { width: 36px; height: 36px; border-radius: 50%; border: 0; cursor: pointer; background: var(--_surface);
  color: var(--_text); box-shadow: var(--_shadow); display: grid; place-items: center; }
.mute svg { width: 18px; height: 18px; }
.mute[hidden] { display: none; }
.status { font-size: 13px; color: var(--_muted); background: var(--_surface); padding: 4px 10px; border-radius: 999px; box-shadow: var(--_shadow); }
.status:empty { display: none; }
@media (max-width: 640px) {
  .button { --_size: var(--voxio-mobile-size, var(--voxio-size, 56px)); }
  :host([hide-label-mobile]) .label { display: none; }
}
${tt3}
${I2}
`;
  var ft2 = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z"/></svg>';
  var vt2 = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 11h-2a5 5 0 0 1-.64 2.46l1.46 1.46A6.96 6.96 0 0 0 19 11ZM15 11V5a3 3 0 0 0-5.94-.6L15 10.34V11ZM4.27 3 3 4.27l6 6V11a3 3 0 0 0 4.5 2.6l1.53 1.53A5 5 0 0 1 7 11H5a7 7 0 0 0 6 6.92V21h2v-3.08a6.9 6.9 0 0 0 3.5-1.43L19.73 21 21 19.73Z"/></svg>';
  var T3 = class extends b2 {
    constructor() {
      super(...arguments);
      this.shownLook = null;
      this.lookCleanup = void 0;
      this.restOverlay = null;
    }
    renderShell() {
      let t = this.shadowRoot;
      t.innerHTML = `<style></style>
      <div class="root" part="root">
        <span class="status" part="status"></span>
        <div class="row">
          <span class="label" part="label"></span>
          <button class="mute" part="mute" type="button" hidden></button>
          <span style="position:relative;display:inline-grid;justify-items:center">
            <button class="button" part="button" type="button"><span class="icon" part="icon"></span><span class="pill-label"></span></button>
            <span class="tooltip" part="tooltip" role="tooltip"></span>
          </span>
        </div>
        <span class="sr-only" aria-live="polite"></span>
      </div>`;
      let e = (o) => t.querySelector(o);
      this.button = e("button.button"), this.icon = e(".icon"), this.pillLabel = e(".pill-label"), this.label = e(".label"), this.tooltip = e(".tooltip"), this.muteBtn = e("button.mute"), this.status = e(".status"), this.live = e(".sr-only"), e(".root").insertBefore(this.conversationUI(), this.status), this.button.addEventListener("click", () => {
        this.toggle();
      }), this.label.addEventListener("click", () => {
        this.toggle();
      }), this.muteBtn.addEventListener("click", () => this.mute(!this._session?.muted));
    }
    dragHandle() {
      return this.button;
    }
    update() {
      let t = this.opts, o = this.shadowRoot.querySelector("style"), s2 = this.css(mt2);
      o.textContent !== s2 && (o.textContent = s2), this.setAttribute("shape", t.shape ?? "circle"), this.syncLauncher(), t.size !== void 0 && this.style.setProperty("--voxio-size", f(t.size, "64px")), t.mobileSize !== void 0 && this.style.setProperty("--voxio-mobile-size", f(t.mobileSize, "56px")), this.toggleAttribute("pulse", t.motion?.pulse !== false), this.setAttribute("glow", t.motion?.glow === false ? "off" : "on"), this.toggleAttribute("hide-label-mobile", !!t.hideLabelOnMobile);
      let a2 = this.isLive(), r = a2 ? this.strings.stop : this.state === "error" ? this.strings.retry : this.strings.start, c = t.label === false || a2 ? "" : t.label ?? "";
      this.label.textContent = c, this.pillLabel.textContent = t.shape === "pill" ? a2 ? this.statusText() || this.strings.stop : t.label || this.strings.start : "", this.tooltip.textContent = t.tooltip ?? "", this.button.setAttribute("aria-label", t.label && !a2 ? t.label : r), this.button.setAttribute("aria-pressed", String(a2));
      let l = !!this._session?.muted;
      this.muteBtn.hidden = !a2 || t.showMute === false || this.state === "connecting", this.muteBtn.innerHTML = l ? vt2 : ft2, this.muteBtn.setAttribute("aria-label", l ? this.strings.unmute : this.strings.mute), this.muteBtn.setAttribute("aria-pressed", String(l));
      let d = this.state === "idle" ? "" : this.statusText();
      this.status.textContent = t.shape === "pill" ? this.state === "error" ? d : "" : d, this.live.textContent !== d && (this.live.textContent = d);
      let h = this.getAttribute("state") ?? "idle", g2 = O3(t.looks ?? {}, h);
      (!this.shownLook || this.shownLook.look !== g2) && (typeof this.lookCleanup == "function" && this.lookCleanup(), this.lookCleanup = A2(this.icon, g2, h), this.shownLook = { look: g2, state: h });
    }
    syncLauncher() {
      let t = this.opts.webActions, e = typeof t == "object" ? t : {}, o = e.indicator ?? "island", s2 = this.opts.launcher !== "button" && t !== false && e.enabled !== false && o !== "none" && this.isConnected;
      this.setAttribute("launcher", s2 ? "indicator" : "button");
      let a2 = s2 && !this.isLive();
      if (a2 && !this.restOverlay && typeof document < "u" && typeof document.documentElement?.attachShadow == "function") try {
        this.restOverlay = new ft({ cursor: false, indicator: o, position: e.position, island: { ...e.island, labels: { start: this.opts.label || void 0, ...e.island?.labels } }, color: e.color, labels: e.labels }, () => {
        }), this.restOverlay.rest(true, () => {
          this.start();
        });
      } catch {
        this.restOverlay = null;
      }
      else !a2 && this.restOverlay && (this.restOverlay.dispose(), this.restOverlay = null);
    }
    disconnectedCallback() {
      super.disconnectedCallback(), this.restOverlay?.dispose(), this.restOverlay = null;
    }
    destroy() {
      this.restOverlay?.dispose(), this.restOverlay = null, typeof this.lookCleanup == "function" && this.lookCleanup(), super.destroy();
    }
  };
  T3.llm = "VoxioVoiceButton <voxio-voice-button>: floating or inline button that starts a voice call with the flow's agent, animated by the audio level, with mute, captions and a text box. configure, start, stop, toggle, mute, destroy. Related: VoxioAvatar (video), VoxioChat (text), mountVoiceButton, VoxioAgentsToki (1.x name)";
  x2("voxio-voice-button", T3);
  function ot2(n) {
    let { container: i, ...t } = n, e = document.createElement("voxio-voice-button");
    return e.configure(t), (i ?? document.body).appendChild(e), e;
  }
  ot2.llm = "mountVoiceButton({flowKey, container?, label?, looks?, ...}): creates and attaches a <voxio-voice-button>. Related: mountAvatar (video), mountChat (text), autoMount (script tag), React <VoxioVoiceButton>.";
  var bt = `
.panel { position: relative; width: var(--voxio-avatar-size, 240px); background: var(--_surface); color: var(--_text);
  border-radius: var(--_radius); box-shadow: var(--_shadow); overflow: hidden; }
.stage { position: relative; aspect-ratio: 3 / 4; background: #0b0b12 center / cover no-repeat; }
:host([shape="circle"]) .panel { border-radius: 50%; }
:host([shape="circle"]) .stage { aspect-ratio: 1; }
video.agent { width: 100%; height: 100%; object-fit: cover; display: block; }
video.agent:not([data-live]) { visibility: hidden; }
video.self { position: absolute; right: 8px; bottom: 8px; width: 28%; aspect-ratio: 3 / 4; object-fit: cover;
  border-radius: 8px; border: 2px solid var(--_surface); transform: scaleX(-1); }
video.self[hidden] { display: none; }
.title { position: absolute; top: 8px; left: 10px; right: 10px; font-size: 13px; font-weight: 600; color: #fff;
  text-shadow: 0 1px 3px rgba(0,0,0,.6); }
.title:empty { display: none; }
.controls { display: flex; gap: 8px; align-items: center; justify-content: center; padding: 10px; }
.controls button { border: 0; cursor: pointer; border-radius: 999px; padding: 8px 14px; background: var(--_primary);
  color: var(--_on-primary); font-weight: 600; font-size: 14px; }
.controls button.secondary { background: transparent; color: var(--_text); padding: 8px 10px; }
.controls button[hidden] { display: none; }
:host([state="error"]) .controls .main { background: var(--_danger); }
:host([shape="circle"]) .controls { position: absolute; bottom: 8px; left: 0; right: 0; }
.status { text-align: center; font-size: 12px; color: var(--_muted); padding: 0 10px 8px; min-height: 1em; }
.panel .conversation { width: auto; padding: 0 10px 10px; }
.panel .captions, .panel .chat-input { box-shadow: none; border: 1px solid color-mix(in srgb, var(--_text) 12%, transparent); }
@media (max-width: 640px) { .panel { width: var(--voxio-avatar-mobile-size, 160px); } }
${I2}
`;
  var L3 = class extends b2 {
    constructor() {
      super(...arguments);
      this.idleLoop = null;
    }
    configure(t) {
      let e = { ...this.opts.media, ...t.media, video: true };
      return (t.showCamera ?? this.opts.showCamera) && (e.camera = true), super.configure({ ...t, media: e });
    }
    renderShell() {
      let t = this.shadowRoot;
      t.innerHTML = `<style></style>
      <div class="panel" part="panel">
        <div class="stage" part="stage">
          <video class="agent" part="video" autoplay playsinline muted></video>
          <video class="self" part="self-video" autoplay playsinline muted hidden></video>
          <div class="title" part="title"></div>
        </div>
        <div class="controls" part="controls">
          <button class="main" part="button" type="button"></button>
          <button class="secondary mute" part="mute" type="button" hidden></button>
          <button class="secondary pip" part="pip" type="button" hidden></button>
        </div>
        <div class="status" part="status" aria-live="polite"></div>
      </div>`;
      let e = (o) => t.querySelector(o);
      this.agentVideo = e("video.agent"), this.selfVideo = e("video.self"), this.stage = e(".stage"), this.main = e("button.main"), this.muteBtn = e("button.mute"), this.pipBtn = e("button.pip"), this.title_ = e(".title"), this.status = e(".status"), this.status.after(this.conversationUI()), this.main.addEventListener("click", () => {
        this.toggle();
      }), this.muteBtn.addEventListener("click", () => this.mute(!this._session?.muted)), this.pipBtn.addEventListener("click", () => {
        this.agentVideo.requestPictureInPicture?.().catch(() => {
        });
      });
    }
    dragHandle() {
      return this.stage;
    }
    onAgentVideo(t) {
      this.agentVideo.setAttribute("data-live", ""), this.idleLoop ?? (this.idleLoop = Ne(this.agentVideo)), this.agentVideo.srcObject = t, this.agentVideo.play?.()?.catch?.(() => {
      });
    }
    update() {
      let t = this.opts, e = this.shadowRoot.querySelector("style"), o = this.css(bt);
      e.textContent !== o && (e.textContent = o), this.setAttribute("shape", t.shape ?? "card"), t.size !== void 0 && this.style.setProperty("--voxio-avatar-size", f(t.size, "240px")), this.stage.style.backgroundImage = t.poster ? `url("${t.poster.replace(/"/g, "%22")}")` : "", this.title_.textContent = t.title ?? "";
      let s2 = this.isLive();
      this.main.textContent = s2 ? this.strings.stop : this.state === "error" ? this.strings.retry : this.strings.start, this.main.setAttribute("aria-pressed", String(s2));
      let a2 = !!this._session?.muted;
      this.muteBtn.hidden = !s2 || this.state === "connecting", this.muteBtn.textContent = a2 ? this.strings.unmute : this.strings.mute, this.muteBtn.setAttribute("aria-pressed", String(a2));
      let r = typeof document < "u" && "pictureInPictureEnabled" in document && document.pictureInPictureEnabled;
      this.pipBtn.hidden = !s2 || t.pictureInPicture === false || !r, this.pipBtn.textContent = this.strings.pictureInPicture, this.status.textContent = this.state === "idle" ? "" : this.statusText();
      let c = this._session?.localStream, l = !!(t.showCamera && s2 && c && c.getVideoTracks().length);
      this.selfVideo.hidden = !l, l && this.selfVideo.srcObject !== c && (this.selfVideo.srcObject = c), s2 || (this.selfVideo.srcObject = null, this.agentVideo.removeAttribute("data-live"), this.agentVideo.srcObject = null);
    }
  };
  L3.llm = "VoxioAvatar <voxio-avatar>: a floating/inline card that runs a VoxioSession with the agent's video avatar. configure(opts), start(), stop(), toggle(), mute(), destroy(). Related: VoxioVoiceButton (audio only), VoxioSessionElement (shared base), mountAvatar, React <VoxioAvatar>";
  x2("voxio-avatar", L3);
  function nt3(n) {
    let { container: i, ...t } = n, e = document.createElement("voxio-avatar");
    return e.configure(t), (i ?? document.body).appendChild(e), e;
  }
  nt3.llm = "mountAvatar({flowKey, container?, ...}): creates and attaches a <voxio-avatar> (video avatar call). Related: mountVoiceButton (voice only), mountChat (text), VoxioAvatar.";
  var y2 = class {
    constructor(i = 100) {
      this.queue = [];
      this.listeners = /* @__PURE__ */ new Set();
      this.maxSize = i;
    }
    enqueue(i) {
      this.queue.push(i), this.queue.length > this.maxSize && this.queue.shift(), this.listeners.forEach((t) => t(i));
    }
    getAll() {
      return [...this.queue];
    }
    clear() {
      this.queue = [];
    }
    subscribe(i) {
      return this.listeners.add(i), () => this.listeners.delete(i);
    }
    async *[Symbol.asyncIterator]() {
      let i = null, t = [], e = this.subscribe((o) => {
        i ? (i(o), i = null) : t.push(Promise.resolve(o));
      });
      try {
        for (; ; ) t.length > 0 ? yield await t.shift() : yield await new Promise((o) => {
          i = o;
        });
      } finally {
        e();
      }
    }
  };
  y2.llm = "MessageQueue: bounded list of chat messages with subscribe(listener) and async iteration. enqueue, getAll, clear, subscribe. Used by VoxioChat (getMessages/onMessage)";
  var B3 = s.standard.chat;
  function rt2(n) {
    let i;
    try {
      i = new URL(n).origin;
    } catch {
      throw new TypeError(`The chat endpoint "${n}" is not a valid URL.`);
    }
    return a(i, "chat"), n;
  }
  var xt2 = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20rx%3D%2232%22%20fill%3D%22%23667eea%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2220%22%20width%3D%2232%22%20height%3D%2226%22%20rx%3D%228%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2226%22%20cy%3D%2233%22%20r%3D%223%22%20fill%3D%22%23667eea%22%2F%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2233%22%20r%3D%223%22%20fill%3D%22%23667eea%22%2F%3E%3Crect%20x%3D%2230%22%20y%3D%2212%22%20width%3D%224%22%20height%3D%228%22%20rx%3D%222%22%20fill%3D%22%23fff%22%2F%3E%3C%2Fsvg%3E";
  var v3 = class {
    constructor(i = {}) {
      this.sessionId = "";
      this.apiKey = "";
      this.STORAGE_KEY_SESSION = "voxio_session_id";
      this.STORAGE_KEY_HISTORY = "voxio_chat_history";
      this.onUnload = () => this.endOnUnload();
      this.ended = false;
      this.greeting = null;
      g.setOptions({ breaks: true, gfm: true });
      let t = p("chat", i, i.baseUrl);
      this.endpoints = { CONNECTION: `${t}/agents/start_session`, MESSAGE: `${t}/agents/process_input`, DELETE_SESSION: `${t}/agents/session` }, this.fetchFn = i.fetch ?? ((...e) => fetch(...e)), typeof window < "u" && (window.addEventListener("pagehide", this.onUnload), window.addEventListener("beforeunload", this.onUnload));
    }
    dispose() {
      typeof window < "u" && (window.removeEventListener("pagehide", this.onUnload), window.removeEventListener("beforeunload", this.onUnload)), this.deleteSession();
    }
    async authHeaders() {
      return this.apiKey ? { flow_api_key: this.apiKey } : {};
    }
    initSession() {
      if (this.ended = false, typeof window > "u") return this.sessionId = this.generateUUID(), this.sessionId;
      try {
        let i = sessionStorage.getItem(this.STORAGE_KEY_SESSION);
        return i || (i = this.generateUUID(), sessionStorage.setItem(this.STORAGE_KEY_SESSION, i)), sessionStorage.removeItem(this.STORAGE_KEY_HISTORY), this.sessionId = i, i;
      } catch {
        return $.debug("sessionStorage unavailable, keeping chat history in memory only"), this.sessionId = this.generateUUID(), this.sessionId;
      }
    }
    setApiKey(i) {
      i && (this.apiKey = i);
    }
    saveMessages(i) {
      try {
        typeof window < "u" && window.sessionStorage && sessionStorage.setItem(this.STORAGE_KEY_HISTORY, JSON.stringify(i));
      } catch {
        $.debug("could not save chat history");
      }
    }
    loadMessages() {
      try {
        if (typeof window < "u" && window.sessionStorage) {
          let i = sessionStorage.getItem(this.STORAGE_KEY_HISTORY);
          return i ? JSON.parse(i) : [];
        }
        return [];
      } catch {
        return [];
      }
    }
    clearStorage() {
      try {
        sessionStorage.removeItem(this.STORAGE_KEY_SESSION), sessionStorage.removeItem(this.STORAGE_KEY_HISTORY);
      } catch {
      }
    }
    deleteSession() {
      if (!this.sessionId || this.ended) return;
      this.ended = true;
      let i = `${this.endpoints.DELETE_SESSION}/${encodeURIComponent(this.sessionId)}`;
      try {
        this.fetchFn(i, { method: "DELETE", headers: { ...this.apiKey ? { flow_api_key: this.apiKey } : {} }, keepalive: true }).catch(() => $.debug("could not end the chat session"));
      } catch {
        $.debug("could not end the chat session");
      }
      this.forgetSession();
    }
    endOnUnload() {
      if (!this.sessionId || this.ended) return;
      let i = `${this.endpoints.DELETE_SESSION}/${encodeURIComponent(this.sessionId)}/end`;
      try {
        if (typeof navigator < "u" && typeof navigator.sendBeacon == "function" && navigator.sendBeacon(i, "")) {
          this.ended = true, this.forgetSession();
          return;
        }
      } catch {
        $.debug("beacon unavailable");
      }
      this.deleteSession();
    }
    forgetSession() {
      try {
        typeof window < "u" && sessionStorage.removeItem(this.STORAGE_KEY_SESSION);
      } catch {
      }
    }
    generateUUID() {
      return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(i) {
        let t = Math.random() * 16 | 0;
        return (i == "x" ? t : t & 3 | 8).toString(16);
      });
    }
    async connect(i) {
      this.greeting = null;
      try {
        let t = i ? rt2(i) : this.endpoints.CONNECTION, e = { session_id: this.sessionId };
        this.apiKey && (e.api_key = this.apiKey);
        let o = await this.fetchFn(t, { method: "POST", headers: { "Content-Type": "application/json", ...await this.authHeaders() }, body: JSON.stringify(e) });
        if (!o.ok) throw new Error("Connection failed");
        if (o.body) {
          let { text: s2, error: a2 } = await this.readStream(o.body);
          if (a2) throw new Error(a2);
          this.greeting = s2 || null;
        }
        return true;
      } catch {
        return $.debug("chat connection failed"), false;
      }
    }
    async sendMessage(i, t, e) {
      try {
        let o = i ? rt2(i) : this.endpoints.MESSAGE, s2 = await this.fetchFn(o, { method: "POST", headers: { "Content-Type": "application/json", ...await this.authHeaders() }, body: JSON.stringify({ session_id: this.sessionId, user_input: { user_input: t } }) });
        if (!s2.ok) throw new Error("API request failed");
        if (!s2.body) throw new Error("ReadableStream not supported");
        let { text: a2, error: r } = await this.readStream(s2.body, e);
        return r && !a2 ? { success: false, text: null, error: r } : a2 ? { success: true, text: a2 } : { success: true, text: null, error: "Empty response" };
      } catch (o) {
        return $.debug("chat message failed"), { success: false, text: null, error: o instanceof Error ? o.message : "Unknown error" };
      }
    }
    async readStream(i, t) {
      let e = i.getReader(), o = new TextDecoder("utf-8"), s2 = "", a2 = "", r, c = () => {
        let l = this.processStreamBuffer(s2);
        s2 = l.remainingBuffer, l.error && (r = l.error), l.extractedText && (a2 += l.extractedText, t?.(l.extractedText));
      };
      for (; ; ) {
        let { value: l, done: d } = await e.read();
        if (l && (s2 += o.decode(l, { stream: true }), c()), d) break;
      }
      return s2.trim() && c(), { text: a2, error: r };
    }
    processStreamBuffer(i) {
      let t = "", e, o = 0, s2 = 0, a2 = false, r = false;
      for (let c = 0; c < i.length; c++) {
        let l = i[c];
        if (l === '"' && !r && (a2 = !a2), a2) {
          r = l === "\\" && !r;
          continue;
        }
        if (r = false, l === "{") o++;
        else if (l === "}" && (o--, o === 0)) {
          let d = i.substring(s2, c + 1);
          try {
            let h = JSON.parse(d);
            h.error && typeof h.error == "object" && (e = String(h.error.message ?? h.error.code ?? "The agent failed."));
            let g2 = h.out?.response || h.out?.speak || h.out?.message || h.message || h.text || h.output || "";
            g2 && (t += g2);
          } catch {
          }
          s2 = c + 1;
        }
      }
      return { remainingBuffer: i.substring(s2), extractedText: t, error: e };
    }
    parseConfig(i, t) {
      let e = {};
      if (i) try {
        e = JSON.parse(i);
      } catch {
        $.warn("chat config is not valid JSON; using defaults");
      }
      return { ...t, ...e, position: { ...t.position, ...e.position || {} } };
    }
    renderMessageContent(i, t, e) {
      if (t) return purify_default.sanitize(i, { ALLOWED_TAGS: ["br"], ALLOWED_ATTR: [] });
      if (i.trim().startsWith("<") && (i.includes("<!DOCTYPE") || i.includes("<html"))) try {
        let l = new DOMParser().parseFromString(i, "text/html"), d = "";
        l.querySelectorAll("style").forEach((g2) => {
          d += (g2.textContent || "").replace(/</g, "\\3C ");
        });
        let h = purify_default.sanitize(l.body.innerHTML);
        return d ? `<style>${d}</style>${h}` : h;
      } catch {
        return $.debug("could not parse an HTML reply"), purify_default.sanitize(i);
      }
      let s2 = g.parse(i);
      e.enableRichMedia && (s2 = this.enhanceMediaElements(s2, e));
      let a2 = { ALLOWED_TAGS: ["b", "i", "em", "strong", "a", "p", "br", "ul", "ol", "li", "code", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "hr", "div", "span", "table", "thead", "tbody", "tr", "th", "td", "img", "video", "audio", "source"], ALLOWED_ATTR: ["href", "src", "alt", "title", "class", "target", "width", "height", "controls", "autoplay", "loop", "muted", "poster", "preload", "type", "id", "style"], ALLOWED_URI_REGEXP: /^(?:(?:https?|data|#):)?/i };
      purify_default.addHook("afterSanitizeAttributes", (c) => {
        if (c.tagName === "A") {
          let l = c.getAttribute("href");
          l && !l.startsWith("#") && (c.setAttribute("target", "_blank"), c.setAttribute("rel", "noopener noreferrer"));
        }
      });
      let r = purify_default.sanitize(s2, a2);
      return purify_default.removeAllHooks(), r;
    }
    enhanceMediaElements(i, t) {
      return i = i.replace(/<video(?![^>]*controls)([^>]*)>/gi, "<video controls$1>"), i = i.replace(/<audio(?![^>]*controls)([^>]*)>/gi, "<audio controls$1>"), i = i.replace(/<img(?![^>]*loading=)([^>]*)>/gi, '<img loading="lazy"$1>'), i;
    }
  };
  v3.llm = "ChatbotLogic: the text chat client without UI - session id, connect(), sendMessage streaming, message storage. Used by VoxioChat. Related: VoxioSession (voice instead of text)", v3.ENDPOINTS = { CONNECTION: `${B3}/agents/start_session`, MESSAGE: `${B3}/agents/process_input`, DELETE_SESSION: `${B3}/agents/session` }, v3.DEFAULT_CONFIG = { primaryColor: "#667eea", secondaryColor: "#764ba2", botMessageBg: "#ffffff", userMessageBg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", botMessageText: "#1f2937", userMessageText: "#ffffff", backgroundColor: "#f9fafb", botName: "AI Chat Helper", botAvatar: xt2, botStatus: "Online", chatWidth: "380px", chatHeight: "550px", expandedMaxWidth: "1024px", expandedHeight: "90vh", position: { bottom: "1.5rem", right: "1.5rem" }, placeholder: "Type your message...", welcomeMessage: "Hi there! \u{1F44B} How can I help you today?", errorMessage: "Sorry, there was an error. Please try again.", connectionErrorMessage: "Failed to connect to the chat service. Please try again later.", showExpandButton: true, showAvatar: true, showStatus: true, enableRichMedia: true, maxImageWidth: "100%", maxVideoWidth: "100%", borderRadius: "24px", messageBorderRadius: "18px", shadow: "0 4px 30px rgba(0, 0, 0, 0.3)", iconShape: "circle", iconSize: "60px", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif', fontSize: "14px" };
  var M3 = class extends HTMLElement {
    constructor() {
      super();
      this.isOpen = false;
      this.isExpanded = false;
      this.isChatConnected = false;
      this.isConnecting = false;
      this.isTyping = false;
      this.messages = [];
      this.isUIInitialized = false;
      this._logic = null;
      this.opts = {};
      this.undrag = null;
      this.attachShadow({ mode: "open" }), this.messageQueue = new y2(100), this.chatButton = document.createElement("button"), this.chatButton.className = "chat-toggle-button", this.chatButton.setAttribute("aria-label", "Open Chat"), this.chatContainer = document.createElement("div"), this.messagesContainer = document.createElement("div"), this.inputElement = document.createElement("textarea"), this.sendButton = document.createElement("button"), this.backdrop = document.createElement("div");
    }
    get logic() {
      return this._logic || (this._logic = new v3({ baseUrl: this.opts.baseUrl, environment: this.opts.environment, endpoints: this.opts.endpoints }), this._logic.initSession()), this._logic;
    }
    configure(t) {
      if (this.opts = { ...this.opts, ...t }, t.debug !== void 0 && Nt(t.debug), t.config && this.isUIInitialized && this.configureChat(t.config), this.isConnected && this.isUIInitialized) {
        let e = this.flowKey();
        this.logic.setApiKey(e), e && !this.isChatConnected && !this.isConnecting && this.connect();
      }
      return this;
    }
    get sessionId() {
      return this.logic.sessionId;
    }
    connectedCallback() {
      this.isUIInitialized || (this.initUI(), this.isUIInitialized = true);
      let t = this.flowKey();
      this.logic.setApiKey(t), (this.opts.draggable || this.hasAttribute("draggable")) && !this.undrag && (this.undrag = k3(this.chatButton, this.chatButton, "voxio-chat")), (async () => t && !this.isChatConnected && !this.isConnecting && await this.connect())();
    }
    destroy() {
      this.undrag?.(), this.undrag = null, this._logic?.dispose(), this._logic = null, this.remove();
    }
    flowKey() {
      return this.opts.flowKey ?? this.opts.apiKey ?? this.getAttribute("flow-key") ?? this.getAttribute("api-key");
    }
    initUI() {
      this.config = this.logic.parseConfig(this.opts.config ? JSON.stringify(this.opts.config) : this.getAttribute("config"), v3.DEFAULT_CONFIG);
      let t = this.shadowRoot;
      this.applyStyles(t), this.buildChatUI(), t.appendChild(this.chatButton), t.appendChild(this.backdrop), t.appendChild(this.chatContainer), this.chatButton.addEventListener("click", () => this.handleToggle()), this.restoreSession();
    }
    restoreSession() {
      let t = this.logic.loadMessages();
      t && t.length > 0 && (this.messages = t, this.messages.forEach((e) => this.renderMessageToDOM(e)));
    }
    async handleToggle() {
      this.isOpen ? this.closeChat() : await this.openChat();
    }
    async openChat() {
      this.isOpen = true, this.chatContainer.classList.add("open", "normal"), this.chatButton.style.display = "none", this.chatContainer.setAttribute("aria-hidden", "false"), this.messages.length === 0 && this.config.welcomeMessage && this.addMessage(this.config.welcomeMessage, false), !this.isChatConnected && !this.isConnecting && await this.connect(), setTimeout(() => this.inputElement.focus(), 100);
    }
    closeChat() {
      this.isOpen = false, this.isExpanded = false, this.chatButton.style.display = "flex", this.chatContainer.classList.remove("open", "normal", "expanded"), this.backdrop.classList.remove("visible"), this.chatContainer.setAttribute("aria-hidden", "true");
    }
    toggleExpand() {
      this.isExpanded = !this.isExpanded, this.isExpanded ? (this.chatContainer.classList.remove("normal"), this.chatContainer.classList.add("expanded"), this.backdrop.classList.add("visible")) : (this.chatContainer.classList.remove("expanded"), this.chatContainer.classList.add("normal"), this.backdrop.classList.remove("visible"));
    }
    async connect() {
      this.isConnecting = true, this.updateInputState(true, "Connecting...");
      let t = this.opts.connectionEndpoint ?? this.getAttribute("connection-endpoint"), e = await this.logic.connect(t);
      this.isConnecting = false, e ? (this.isChatConnected = true, this.updateInputState(false, this.config.placeholder), this.logic.greeting && this.addMessage(this.logic.greeting, false)) : (this.isChatConnected = false, this.updateInputState(true, "Connection Failed"), this.addMessage(this.config.connectionErrorMessage, false));
    }
    updateInputState(t, e) {
      this.inputElement.disabled = t, this.sendButton.disabled = t, e && (this.inputElement.placeholder = e);
    }
    adjustTextareaHeight() {
      this.inputElement.style.height = "auto";
      let t = Math.min(this.inputElement.scrollHeight, 120);
      this.inputElement.style.height = `${t}px`;
    }
    async sendMessage() {
      let t = this.inputElement.value.trim();
      if (!t || !this.isChatConnected || this.isTyping) return;
      this.addMessage(t, true), this.inputElement.value = "", this.inputElement.style.height = "auto", this.setTyping(true);
      let e = this.opts.messageEndpoint ?? this.getAttribute("message-endpoint"), o = "", s2 = null, a2 = null, r = true, c = await this.logic.sendMessage(e, t, (l) => {
        r && (this.setTyping(false), s2 = document.createElement("div"), s2.className = "message bot", a2 = document.createElement("div"), a2.className = "message-content", s2.appendChild(a2), this.messagesContainer.appendChild(s2), r = false), o += l, a2 && (a2.innerHTML = this.logic.renderMessageContent(o, false, this.config)), this.scrollToBottom();
      });
      if (this.setTyping(false), c.success) {
        let l = c.text || o;
        if (l) {
          let d = { text: l, isUser: false, timestamp: Date.now() };
          this.messages.push(d), this.logic.saveMessages(this.messages), this.messageQueue.enqueue({ type: "text", data: d, timestamp: d.timestamp });
        }
      } else {
        let l = s2;
        l && l.parentElement && l.parentElement.removeChild(l), this.addMessage(this.config.errorMessage, false);
      }
    }
    setTyping(t) {
      if (this.isTyping !== t) if (this.isTyping = t, t) {
        let e = document.createElement("div");
        e.className = "message bot typing-indicator", e.id = "typing-indicator", e.innerHTML = '<div class="message-content"><div class="dots"><span></span><span></span><span></span></div></div>', this.messagesContainer.appendChild(e), this.scrollToBottom();
      } else {
        let e = this.messagesContainer.querySelector("#typing-indicator");
        e && e.parentElement ? e.parentElement.removeChild(e) : e && e.remove();
      }
    }
    addMessage(t, e) {
      let o = { text: t, isUser: e, timestamp: Date.now() };
      this.messages.push(o), this.logic.saveMessages(this.messages), this.messageQueue.enqueue({ type: "text", data: o, timestamp: o.timestamp }), this.renderMessageToDOM(o);
    }
    renderMessageToDOM(t) {
      let e = document.createElement("div");
      e.className = `message ${t.isUser ? "user" : "bot"}`;
      let o = document.createElement("div");
      o.className = "message-content", o.innerHTML = this.logic.renderMessageContent(t.text, t.isUser, this.config), e.appendChild(o), this.messagesContainer.appendChild(e), this.scrollToBottom();
    }
    scrollToBottom() {
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
    configureChat(t) {
      this.config = this.logic.parseConfig(JSON.stringify(t), { ...this.config });
      let e = this.shadowRoot;
      e && (e.innerHTML = "", this.applyStyles(e), this.buildChatUI(), e.appendChild(this.chatButton), e.appendChild(this.backdrop), e.appendChild(this.chatContainer), this.messages.forEach((o) => this.renderMessageToDOM(o)));
    }
    getMessages() {
      return this.messageQueue.getAll();
    }
    clearMessages() {
      this.messages = [], this.logic.clearStorage(), this.messageQueue.clear(), this.messagesContainer.innerHTML = "";
    }
    onMessage(t) {
      return this.messageQueue.subscribe(t);
    }
    buildChatUI() {
      this.chatContainer.className = "chat-container", this.chatContainer.setAttribute("role", "dialog"), this.chatContainer.setAttribute("aria-label", "Chat Window"), this.backdrop.className = "backdrop";
      let t = document.createElement("div");
      t.className = "chat-header", t.innerHTML = `
      <div class="chat-header-left">
        ${this.config.showAvatar ? `<div class="chat-avatar"><img src="${C3(this.config.botAvatar)}" alt="" /></div>` : ""}
        <div class="chat-info">
          <h3>${C3(this.config.botName)}</h3>
          ${this.config.showStatus ? `<p>${C3(this.config.botStatus)}</p>` : ""}
        </div>
      </div>
      <div class="chat-header-right">
        ${this.config.showExpandButton ? '<button class="header-btn expand-btn" aria-label="Expand Chat"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg></button>' : ""}
        <button class="header-btn close-btn" aria-label="Close Chat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
      </div>
    `, this.messagesContainer.className = "messages-container";
      let e = document.createElement("div");
      e.className = "chat-input-container", this.inputElement.className = "chat-input", this.inputElement.setAttribute("rows", "1"), this.inputElement.placeholder = this.config.placeholder, this.inputElement.disabled = true, this.inputElement.setAttribute("aria-label", "Type message"), this.sendButton.className = "send-btn", this.sendButton.disabled = true, this.sendButton.setAttribute("aria-label", "Send message"), this.sendButton.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>', e.appendChild(this.inputElement), e.appendChild(this.sendButton), this.chatContainer.appendChild(t), this.chatContainer.appendChild(this.messagesContainer), this.chatContainer.appendChild(e), t.querySelector(".expand-btn")?.addEventListener("click", () => this.toggleExpand()), t.querySelector(".close-btn")?.addEventListener("click", () => this.closeChat()), this.backdrop.addEventListener("click", () => this.toggleExpand()), this.sendButton.addEventListener("click", () => this.sendMessage()), this.inputElement.addEventListener("input", () => {
        this.adjustTextareaHeight();
      }), this.inputElement.addEventListener("keydown", (o) => {
        o.key === "Enter" && !o.shiftKey && (o.preventDefault(), this.sendMessage());
      });
    }
    applyStyles(t) {
      let e = document.createElement("style");
      e.textContent = `
      :host { display: block; font-family: ${this.config.fontFamily}; font-size: ${this.config.fontSize}; }
      
      .chat-toggle-button {
        position: fixed;
        ${this.config.position.bottom ? `bottom: ${this.config.position.bottom};` : ""}
        ${this.config.position.top ? `top: ${this.config.position.top};` : ""}
        ${this.config.position.left ? `left: ${this.config.position.left};` : ""}
        ${this.config.position.right ? `right: ${this.config.position.right};` : ""}
        width: ${this.config.iconSize};
        height: ${this.config.iconSize};
        border-radius: ${this.config.iconShape === "circle" ? "50%" : this.config.iconShape === "square" ? "0" : "12px"};
        background: ${this.config.userMessageBg};
        border: none;
        cursor: pointer;
        box-shadow: ${this.config.shadow};
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        transition: transform 0.2s, box-shadow 0.2s;
        overflow: hidden;
      }
      
      .chat-toggle-button::before {
        content: '';
        width: 100%;
        height: 100%;
        background-image: url('${this.config.botAvatar}');
        background-size: cover;
        background-position: center;
        display: block;
      }
      
      .chat-toggle-button:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 40px rgba(0, 0, 0, 0.4);
      }
      
      .chat-container {
        position: fixed; display: none; flex-direction: column; background: white;
        border-radius: ${this.config.borderRadius}; 
        box-shadow: ${this.config.shadow};
        overflow: hidden; z-index: 1000; 
        transform-origin: bottom right;
      }

      .chat-container.open { 
        display: flex;
        animation: matrixOpen 0.5s ease-out forwards;
      }

      @keyframes matrixOpen {
        0% {
          opacity: 0;
          width: 60px;
          height: 60px;
          transform: scale(0.8);
        }
        40% {
          opacity: 1;
          width: ${this.config.chatWidth};
          height: 60px;
          transform: scale(1);
        }
        100% {
          width: ${this.config.chatWidth};
          height: ${this.config.chatHeight};
        }
      }
      
      .chat-container.normal {
        width: ${this.config.chatWidth}; height: ${this.config.chatHeight};
        ${this.config.position.bottom ? `bottom: ${this.config.position.bottom};` : ""}
        ${this.config.position.top ? `top: ${this.config.position.top};` : ""}
        ${this.config.position.left ? `left: ${this.config.position.left};` : ""}
        ${this.config.position.right ? `right: ${this.config.position.right};` : ""}
      }

      .chat-container.expanded {
        top: 50%; left: 50%; transform: translate(-50%, -50%);
        width: ${this.config.expandedMaxWidth}; height: ${this.config.expandedHeight};
        max-width: 95vw; max-height: 95vh;
        animation: none;
      }

      .chat-header { background: ${this.config.userMessageBg}; padding: 1rem 1.25rem; display: flex; align-items: center; justify-content: space-between; color: white; height: 60px; box-sizing: border-box; }
      .chat-header-left { display: flex; align-items: center; gap: 0.75rem; }
      .chat-avatar { width: 2.5rem; height: 2.5rem; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; overflow: hidden; }
      .chat-avatar img { width: 100%; height: 100%; object-fit: cover; }

      .chat-info h3 { margin: 0; font-size: 0.95rem; font-weight: 600; }
      .chat-info p { margin: 0; font-size: 0.8rem; opacity: 0.9; }
      .chat-header-right { display: flex; gap: 0.5rem; }
      .header-btn { background: transparent; border: none; color: white; width: 2rem; height: 2rem; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
      .header-btn:hover { background: rgba(255, 255, 255, 0.2); }

      .messages-container { 
        flex: 1; 
        overflow-y: auto; 
        padding: 1rem; 
        background: ${this.config.backgroundColor}; 
        display: flex; 
        flex-direction: column; 
        gap: 0.75rem; 
        scroll-behavior: smooth;
      }
      .messages-container > :first-child {
        margin-top: auto;
      }

      .message { display: flex; animation: slideIn 0.3s ease-out; }
      @keyframes slideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      .message.user { justify-content: flex-end; }
      .message-content { max-width: 75%; padding: 0.75rem 1rem; border-radius: ${this.config.messageBorderRadius}; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1); }
      .message.bot .message-content { background: ${this.config.botMessageBg}; color: ${this.config.botMessageText}; border-bottom-left-radius: 4px; }
      .message.user .message-content { background: ${this.config.userMessageBg}; color: ${this.config.userMessageText}; border-bottom-right-radius: 4px; }
      
      .chat-input-container { 
        padding: 0.75rem 1rem; 
        background: white; 
        border-top: 1px solid #e5e7eb; 
        display: flex; 
        gap: 0.5rem; 
        align-items: flex-end; 
      }

      .chat-input { 
        flex: 1; 
        border: 1px solid #d1d5db; 
        border-radius: 18px; 
        padding: 0.65rem 1rem; 
        font-size: ${this.config.fontSize}; 
        font-family: ${this.config.fontFamily}; 
        outline: none; 
        transition: border-color 0.2s;
        resize: none; 
        overflow-y: hidden; 
        min-height: 24px;
        line-height: 1.4;
        max-height: 120px; 
        box-sizing: border-box;
      }
      .chat-input:focus { border-color: ${this.config.primaryColor}; }
      .chat-input:disabled { background: #f3f4f6; cursor: not-allowed; }
      
      .send-btn { background: ${this.config.userMessageBg}; border: none; width: 2.5rem; height: 2.5rem; border-radius: 50%; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; flex-shrink: 0; margin-bottom: 2px; }
      .send-btn:hover:not(:disabled) { transform: scale(1.05); }
      @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .backdrop { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(8px); z-index: 999; display: none; }
      .backdrop.visible { display: block; }
      
      .dots { display: flex; gap: 4px; padding: 4px 0; }
      .dots span { width: 8px; height: 8px; background: ${this.config.botMessageText}; border-radius: 50%; opacity: 0.6; animation: bounce 1.4s infinite ease-in-out both; }
      .dots span:nth-child(1) { animation-delay: -0.32s; }
      .dots span:nth-child(2) { animation-delay: -0.16s; }
      @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

      .message-content h1 { font-size: 1.5em; font-weight: bold; margin: 0.5em 0; }
      .message-content h2 { font-size: 1.3em; font-weight: bold; margin: 0.5em 0; }
      .message-content p { margin: 0.5em 0; }
      .message-content code { background: rgba(0,0,0,0.1); padding: 0.1em 0.3em; border-radius: 3px; font-family: monospace; }
      .message-content pre { background: rgba(0,0,0,0.1); padding: 0.75em; border-radius: 0.5em; overflow-x: auto; }
      .message-content img { max-width: ${this.config.maxImageWidth}; height: auto; border-radius: 4px; display: block; margin: 0.5em 0; }
      .message-content video { max-width: ${this.config.maxVideoWidth}; border-radius: 4px; display: block; margin: 0.5em 0; }
      .message-content audio { width: 100%; margin: 0.5em 0; }
      .message-content a { color: #6366f1; text-decoration: underline; }
    `, t.appendChild(e);
    }
  };
  M3.llm = "VoxioChat <voxio-chat>: text chat window with the flow's agent (streaming answers, saved across reloads). configureChat, getMessages, clearMessages, onMessage, sessionId. Uses ChatbotLogic and MessageQueue. Related: VoxioVoiceButton (voice), mountChat, VoxioAgentsChatbot (1.x name)";
  x2("voxio-chat", M3);
  function lt2(n) {
    let { container: i, ...t } = n, e = document.createElement("voxio-chat");
    return e.configure(t), (i ?? document.body).appendChild(e), e;
  }
  lt2.llm = "mountChat({flowKey, container?, ...}): creates and attaches a <voxio-chat> text chat window. Related: mountVoiceButton (voice), VoxioChat, ChatbotLogic (no UI), initVoxioChatbot (1.x API).";

  // scripts/webnav-lab/gui/.cache/visit-entry.ts
  var w2 = window;
  var cfg = window.__VX_VISIT;
  var fetchFn = (input, init) => {
    if (!cfg.userKey) return fetch(input, init);
    const headers = new Headers(init?.headers);
    headers.set("user_api_key", cfg.userKey);
    return fetch(input, { ...init, headers });
  };
  var log = (...a2) => console.log("[vx]", ...a2);
  var state = "idle";
  var learning = null;
  function mount() {
    if (document.querySelector("voxio-voice-button")) return;
    const button = document.createElement("voxio-voice-button");
    button.configure({
      flowKey: cfg.flowKey,
      environment: cfg.environment,
      label: "Ask about this site",
      env: { fetch: fetchFn },
      // She may move around while the site is being mapped; Voxio's own site knowledge is off (the outline is in her prompt).
      webActions: { indicator: cfg.indicator, explore: "narrate", siteKnowledge: false },
      ...cfg.customs ? { customs: cfg.customs } : {},
      // A face: the graph asks for her video (no camera here: the SDK sends a blank track up)
      // A face over a relayed network: 500 ms playout buffer on her audio and video (in sync), so lost packets are
      // re-sent in time instead of freezing the face (measured: 1–4 stalls a second -> none)
      ...cfg.face && cfg.playoutMs ? { playoutBufferMs: cfg.playoutMs } : {},
      ...cfg.face ? { participants: { ai_participant: "ai", participants: [
        { name: "user", connections: [{ name: "ai", video: true, audio: true }] },
        { name: "ai", connections: [{ name: "user", video: true, audio: true }] }
      ] } } : {}
    });
    bind(button.session);
    w2.__vxLearning = (p2, done) => {
      learning = p2 ? { p: p2 } : null;
      try {
        w2.__voxio && w2.__voxio.learning(p2, done);
      } catch {
      }
    };
    w2.__vxRestart = async (c) => {
      cfg.customs = c;
      button.configure({ customs: c });
      const live = state === "listening" || state === "speaking" || state === "connecting";
      log(live ? "site map ready: used from the next call (this call goes on as it is)" : "site map ready");
    };
    document.body.appendChild(button);
  }
  var TALKED = "vx-lab-talked";
  function bind(s2) {
    w2.__voxio = s2;
    let asked = false;
    s2.on("state", (st3) => {
      state = st3;
      window.__vxState = st3;
      log("state:", st3);
      if (!asked && (st3 === "listening" || st3 === "speaking")) {
        asked = true;
        void w2.__vxMapStart?.().then((r) => {
          if (r?.state === "running") s2.learning(r.progress ?? { fetched: 0, known: 0 });
        });
      }
      if (learning && (st3 === "listening" || st3 === "speaking")) s2.learning(learning.p);
    });
    if (cfg.face) s2.on("agentVideo", () => log("face: video attached (hidden until smooth)"));
    if (cfg.face) s2.on("agentVideoReady", (r) => log("face: ready after " + r.ms + "ms" + (r.smooth ? "" : " (not smooth: gave up waiting)")));
    s2.on("resumed", () => log("resumed on", location.pathname));
    s2.on("resumeFailed", () => log("resume failed: new conversation"));
    s2.on("connectTiming", (c) => log("connect" + (c.resumed ? " (resume)" : "") + ":", c.steps.map((x3) => x3.step + " " + (x3.ms / 1e3).toFixed(2) + "s").join(" \xB7 "), "\xB7 path", c.path));
    s2.on("transcript", (t) => {
      try {
        sessionStorage.setItem(TALKED, "1");
      } catch {
      }
      log("visitor said:", t.text);
    });
    s2.on("reply", (r) => {
      if (r.final) log(r.node === "page-loading" ? "loading line:" : "agent said:", (r.interrupted ? "(cut off) " : "") + r.text);
    });
    s2.on("webActionResult", (msg, status, result) => log("action", msg?.action?.action, JSON.stringify(msg?.action?.target ?? msg?.action?.url ?? ""), "->", status, result?.reason ?? "", result?.detail ?? ""));
    s2.on("error", (e) => log("error:", e?.code ?? "", e?.message ?? String(e)));
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount, { once: true });
})();
/*! Bundled license information:

dompurify/dist/purify.es.mjs:
  (*! @license DOMPurify 3.4.16 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.4.16/LICENSE *)
  (*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE *)
*/
