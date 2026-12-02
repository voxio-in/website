"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target2, all) => {
    for (var name in all)
      __defProp(target2, name, { get: all[name], enumerable: true });
  };

  // ../../voice-bot-sdk/packages/client/src/auth.ts
  function hasAuth(auth) {
    return Boolean(auth.flowKey);
  }
  async function authHeaders(auth) {
    if (!auth.flowKey) return {};
    return { flow_api_key: auth.flowKey, api_key: auth.flowKey };
  }
  var init_auth = __esm({
    "../../voice-bot-sdk/packages/client/src/auth.ts"() {
      "use strict";
      hasAuth.llm = "hasAuth(auth): true if auth.flowKey is set. Related: authHeaders (the headers built from it).";
      authHeaders.llm = "authHeaders(auth): headers {flow_api_key, api_key} for a voice/chat request (both names for old and new servers). Related: hasAuth. Server-side keys live in voxioagent/server instead.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/emitter.ts
  var Emitter;
  var init_emitter = __esm({
    "../../voice-bot-sdk/packages/client/src/emitter.ts"() {
      "use strict";
      Emitter = class {
        constructor() {
          this.listeners = /* @__PURE__ */ new Map();
        }
        static {
          this.llm = "Emitter<Events>: tiny typed event emitter. on(event, fn) returns an unsubscribe function; off(event, fn); subclasses call emit(event, ...args). A throwing listener is swallowed. Base class of VoxioSession.";
        }
        /** Listens for an event. Returns a function that stops listening. */
        on(event, listener) {
          let set = this.listeners.get(event);
          if (!set) {
            set = /* @__PURE__ */ new Set();
            this.listeners.set(event, set);
          }
          set.add(listener);
          return () => this.off(event, listener);
        }
        /** Stops a listener added with `on`. */
        off(event, listener) {
          this.listeners.get(event)?.delete(listener);
        }
        /** Calls every listener for the event; errors in listeners are swallowed so the session survives. */
        emit(event, ...args) {
          const set = this.listeners.get(event);
          if (!set) return;
          for (const listener of [...set]) {
            try {
              listener(...args);
            } catch {
            }
          }
        }
        /** Drops every listener (used when a session is destroyed). */
        removeAllListeners() {
          this.listeners.clear();
        }
      };
    }
  });

  // ../../voice-bot-sdk/packages/client/src/endpoints.ts
  function checkEndpoint(url, service = "voice") {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      throw new TypeError(`The ${service} endpoint "${url}" is not a valid URL.`);
    }
    const host = parsed.hostname.toLowerCase();
    const onVoxio = host === "voxio.in" || host.endsWith(".voxio.in");
    if (parsed.protocol !== "https:" || !onVoxio || parsed.port !== "" || parsed.username !== "" || parsed.password !== "" || parsed.pathname !== "/" && parsed.pathname !== "" || parsed.search !== "" || parsed.hash !== "") {
      throw new TypeError(
        `The ${service} endpoint "${url}" is not supported. Use an https://\u2026.voxio.in origin, such as https://gpu.${service === "chat" ? "agent" : service}.voxio.in.`
      );
    }
    return parsed.origin;
  }
  function resolveEndpoint(service, options = {}, legacyBaseUrl) {
    const environment = options.environment ?? "standard";
    if (!(environment in ENVIRONMENTS)) {
      throw new TypeError(`Unknown environment "${environment}". Use "standard" or "gpu".`);
    }
    const override = options.endpoints?.[service] ?? legacyBaseUrl;
    if (override) return checkEndpoint(override, service);
    const fallback = ENVIRONMENTS[environment][service];
    if (!fallback) {
      throw new TypeError(
        `The ${environment} environment has no public ${service} endpoint. Use environment: "gpu" or set endpoints.${service}.`
      );
    }
    return fallback;
  }
  var ENVIRONMENTS;
  var init_endpoints = __esm({
    "../../voice-bot-sdk/packages/client/src/endpoints.ts"() {
      "use strict";
      ENVIRONMENTS = {
        standard: {
          voice: "https://voice.voxio.in",
          chat: "https://chat.voxio.in",
          call: "https://call.voxio.in"
        },
        gpu: {
          voice: "https://gpu.voice.voxio.in",
          chat: "https://gpu.agent.voxio.in",
          data: "https://gpu.data.voxio.in",
          call: "https://gpu.call.voxio.in"
        }
      };
      checkEndpoint.llm = "checkEndpoint(url, service): returns the origin if url is a bare https://*.voxio.in origin, else throws TypeError. Guards against keys being sent elsewhere. Related: resolveEndpoint.";
      resolveEndpoint.llm = "resolveEndpoint(service, {environment, endpoints}, legacyBaseUrl?): the origin for voice/chat/data/call - override first, else ENVIRONMENTS[environment]. Related: checkEndpoint, ENVIRONMENTS.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/errors.ts
  function mediaError(err) {
    const name = err instanceof Error || err instanceof DOMException ? err.name : "";
    if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
      return new VoxioError("mic-denied", "Microphone access was denied.");
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") {
      return new VoxioError("no-device", "No microphone was found.");
    }
    if (name === "NotReadableError") {
      return new VoxioError("no-device", "The microphone is in use by another application.");
    }
    return new VoxioError("unsupported", "The microphone could not be started.");
  }
  function httpError(status, server) {
    if (status === 401 || status === 403) {
      return new VoxioError("auth", "The flow key was refused.", status, server);
    }
    if (status >= 400 && status < 500) {
      return new VoxioError("rejected", `The server refused the request (${status}).`, status, server);
    }
    if (status === 503) {
      return new VoxioError("network", "The voice service is busy. Please try again shortly.", status, server);
    }
    return new VoxioError("network", `The server failed (${status}).`, status, server);
  }
  async function serverError(res) {
    try {
      const json = await res.json();
      const message = typeof json.error?.message === "string" ? json.error.message : void 0;
      return {
        detail: message ?? (typeof json.detail === "string" ? json.detail : void 0),
        requestId: typeof json.error?.request_id === "string" ? json.error.request_id : void 0
      };
    } catch {
      return {};
    }
  }
  var VoxioError;
  var init_errors = __esm({
    "../../voice-bot-sdk/packages/client/src/errors.ts"() {
      "use strict";
      VoxioError = class extends Error {
        static {
          this.llm = "VoxioError: browser-side session error. code: mic-denied, no-device, insecure-context, unsupported, auth, rejected, network, connection-lost; .fatal is true unless network/connection-lost. Made by mediaError() and httpError(). Server-side counterpart: VoxioServerError.";
        }
        /**
         * @param code Stable reason.
         * @param message Human-readable text; the server detail is appended.
         * @param status HTTP status, if any.
         * @param server The server's own detail and request id.
         */
        constructor(code, message, status, server) {
          super(server?.detail ? `${message} ${server.detail}` : message);
          this.name = "VoxioError";
          this.code = code;
          this.status = status;
          this.detail = server?.detail;
          this.requestId = server?.requestId;
        }
        /** Errors the client must not retry on its own. */
        get fatal() {
          return this.code !== "network" && this.code !== "connection-lost";
        }
      };
      mediaError.llm = "mediaError(err): maps a getUserMedia DOMException to VoxioError mic-denied/no-device/unsupported. Related: httpError.";
      httpError.llm = "httpError(status, server?): maps 401/403 -> auth, other 4xx -> rejected, 5xx -> network (VoxioError). Related: serverError (reads the body), mediaError.";
      serverError.llm = "serverError(res): reads {detail, requestId} from a failed Response; {} if unreadable. Feeds httpError.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/logger.ts
  function setDebug(enabled) {
    debugEnabled = enabled;
  }
  function isDebug() {
    return debugEnabled;
  }
  var debugEnabled, logger;
  var init_logger = __esm({
    "../../voice-bot-sdk/packages/client/src/logger.ts"() {
      "use strict";
      debugEnabled = false;
      logger = {
        debug(message, ...details) {
          if (debugEnabled) console.debug(`[voxio] ${message}`, ...details);
        },
        warn(message, ...details) {
          if (debugEnabled) console.warn(`[voxio] ${message}`, ...details);
        },
        error(message, ...details) {
          if (debugEnabled) console.error(`[voxio] ${message}`, ...details);
        }
      };
      setDebug.llm = "setDebug(on): enables/disables the SDK's console diagnostics. Related: isDebug, logger.";
      isDebug.llm = "isDebug(): whether diagnostics are on. Related: setDebug, logger.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/meter.ts
  function defaultContext() {
    const Ctor = typeof window !== "undefined" ? window.AudioContext ?? window.webkitAudioContext : void 0;
    return Ctor ? new Ctor() : null;
  }
  var SPEAKING_LEVEL, LevelMeter;
  var init_meter = __esm({
    "../../voice-bot-sdk/packages/client/src/meter.ts"() {
      "use strict";
      SPEAKING_LEVEL = 0.06;
      LevelMeter = class {
        /** @param createContext Makes the AudioContext; tests pass a fake. */
        constructor(createContext = defaultContext) {
          this.createContext = createContext;
          this.ctx = null;
          this.analysers = {};
          this.timer = null;
        }
        static {
          this.llm = "LevelMeter: measures mic (user) and agent audio loudness 0-1 via Web Audio. attach(side, stream), start(onTick), stop(), close(), read(). Drives VoxioSession's levels/speaking state and the widget's orb animation.";
        }
        /** True once at least the agent side is being measured. */
        get active() {
          return Boolean(this.analysers.agent);
        }
        /** Measures a stream for one side, replacing any earlier one. */
        attach(side, stream) {
          if (!this.ctx) this.ctx = this.createContext();
          if (!this.ctx) return;
          this.detach(side);
          try {
            const source = this.ctx.createMediaStreamSource(stream);
            const node = this.ctx.createAnalyser();
            node.fftSize = 512;
            node.smoothingTimeConstant = 0.6;
            source.connect(node);
            this.analysers[side] = { node, source, buf: new Uint8Array(new ArrayBuffer(node.fftSize)) };
            if (this.ctx.state === "suspended") void this.ctx.resume().catch(() => {
            });
          } catch {
          }
        }
        /** Calls `onTick` with fresh levels every `intervalMs`. */
        start(onTick, intervalMs = 50) {
          this.stop();
          this.timer = setInterval(() => onTick(this.read(), performance.now()), intervalMs);
        }
        /** Stops ticking; streams stay attached. */
        stop() {
          if (this.timer) clearInterval(this.timer);
          this.timer = null;
        }
        /** Stops, detaches both sides and closes the AudioContext. */
        close() {
          this.stop();
          this.detach("user");
          this.detach("agent");
          const ctx = this.ctx;
          this.ctx = null;
          if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {
          });
        }
        /** Current levels of both sides. */
        read() {
          return { user: this.level("user"), agent: this.level("agent") };
        }
        /** RMS of one side's waveform, scaled to 0-1. */
        level(side) {
          const a = this.analysers[side];
          if (!a) return 0;
          a.node.getByteTimeDomainData(a.buf);
          let sum = 0;
          for (const v of a.buf) {
            const x = (v - 128) / 128;
            sum += x * x;
          }
          return Math.min(1, Math.sqrt(sum / a.buf.length) * 4);
        }
        /** Disconnects one side's nodes. */
        detach(side) {
          const a = this.analysers[side];
          if (!a) return;
          try {
            a.source.disconnect();
            a.node.disconnect();
          } catch {
          }
          delete this.analysers[side];
        }
      };
    }
  });

  // ../../voice-bot-sdk/packages/client/src/resume.ts
  function flowFingerprint(flowKey) {
    let h = 2166136261;
    for (let i = 0; i < flowKey.length; i++) {
      h ^= flowKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }
  function storage(kind) {
    try {
      if (kind === "local") return typeof localStorage !== "undefined" ? localStorage : null;
      return typeof sessionStorage !== "undefined" ? sessionStorage : null;
    } catch {
      return null;
    }
  }
  function read() {
    for (const kind of ["session", "local"]) {
      const store = storage(kind);
      try {
        const raw = store?.getItem(RESUME_KEY);
        if (store && raw) return { state: JSON.parse(raw), store };
      } catch {
      }
    }
    return null;
  }
  function timeoutMs(state) {
    return (typeof state.timeout_s === "number" ? state.timeout_s : RESUME_TIMEOUT_DEFAULT_S) * 1e3;
  }
  function loadResume(flowKey, baseUrl, now = Date.now(), ended) {
    const found = read();
    if (!found) return null;
    const state = found.state;
    if (typeof state?.resume_token !== "string" || state.flow !== flowFingerprint(flowKey) || state.base_url !== baseUrl || typeof state.at !== "number") {
      return null;
    }
    if (ended !== void 0 && Boolean(state.ended) !== ended) return null;
    return now - state.at <= timeoutMs(state) ? state : null;
  }
  function saveResume(state) {
    clearResume();
    const long = (state.timeout_s ?? RESUME_TIMEOUT_DEFAULT_S) > RESUME_LIVE_HOLD_S;
    try {
      storage(long ? "local" : "session")?.setItem(RESUME_KEY, JSON.stringify(state));
    } catch {
    }
  }
  function updateResume(changes) {
    const found = read();
    if (!found) return;
    try {
      found.store.setItem(RESUME_KEY, JSON.stringify({ ...found.state, ...changes }));
    } catch {
    }
  }
  function clearResume() {
    for (const kind of ["session", "local"]) {
      try {
        storage(kind)?.removeItem(RESUME_KEY);
      } catch {
      }
    }
  }
  var RESUME_KEY, RESUME_TIMEOUT_DEFAULT_S, RESUME_TIMEOUT_MAX_S, RESUME_LIVE_HOLD_S;
  var init_resume = __esm({
    "../../voice-bot-sdk/packages/client/src/resume.ts"() {
      "use strict";
      RESUME_KEY = "voxio_resume";
      RESUME_TIMEOUT_DEFAULT_S = 30;
      RESUME_TIMEOUT_MAX_S = 86400;
      RESUME_LIVE_HOLD_S = 30;
      flowFingerprint.llm = "flowFingerprint(flowKey): short FNV hash of the flow key, stored instead of the key in resume state.";
      loadResume.llm = "loadResume(flowKey, baseUrl, now?, ended?): saved resume state for this flow/voice origin, within its resume-timeout (timeout_s, default 30 s, max 1 day) from when the call was last alive or ended. ended=true/false filters. Else null. Related: saveResume, clearResume, VoxioSession.pendingResume / canContinue.";
      saveResume.llm = "saveResume(state): writes resume state to sessionStorage, or localStorage when timeout_s > 30 (survives closing the tab).";
      updateResume.llm = "updateResume(changes): merges fields (at, ended, expected, consented) into the saved resume state.";
      clearResume.llm = "clearResume(): forgets the saved state in both storages; the next start() begins a new conversation.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/locate.ts
  function isTag(el, ...tags) {
    return tags.includes(el.tagName);
  }
  function norm(s) {
    return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  }
  function text(el) {
    return el.innerText ?? el.textContent ?? "";
  }
  function labelledBy(el) {
    const ids = el.getAttribute("aria-labelledby");
    if (!ids) return null;
    const doc = el.ownerDocument;
    const joined = ids.split(/\s+/).map((id) => doc.getElementById(id)).filter(Boolean).map((l) => text(l)).join(" ");
    return joined.trim() ? joined : null;
  }
  function nameOf(el) {
    const aria = el.getAttribute("aria-label");
    if (aria) return aria;
    const byId = labelledBy(el);
    if (byId) return byId;
    if (isTag(el, "INPUT", "TEXTAREA", "SELECT")) {
      const labels = el.labels ? Array.from(el.labels).map(text).join(" ") : "";
      if (labels.trim()) return labels;
      if (el.id) {
        const label3 = el.ownerDocument.querySelector(`label[for="${cssEscape(el.id)}"]`);
        if (label3 && text(label3).trim()) return text(label3);
      }
      const placeholder = el.getAttribute("placeholder");
      if (placeholder) return placeholder;
      if (isTag(el, "INPUT") && (el.type === "submit" || el.type === "button") && el.value) {
        return el.value;
      }
      const closestLabel = el.closest("label");
      if (closestLabel && text(closestLabel).trim()) return text(closestLabel);
      return el.getAttribute("name") ?? el.getAttribute("title") ?? "";
    }
    const own = text(el).trim();
    if (own) return own;
    return el.getAttribute("title") ?? el.getAttribute("alt") ?? el.querySelector("img")?.getAttribute("alt") ?? "";
  }
  function score(name, target2) {
    const n = norm(name);
    const t = norm(target2);
    if (!n || !t) return 0;
    if (n === t) return 100;
    const loose = NO_SPACES.test(n) || NO_SPACES.test(t);
    const starts = loose ? n.startsWith(t) : `${n} `.startsWith(`${t} `);
    const ends = loose ? n.endsWith(t) : ` ${n}`.endsWith(` ${t}`);
    const inside = loose ? n.includes(t) : ` ${n} `.includes(` ${t} `);
    const around = loose ? t.includes(n) : ` ${t} `.includes(` ${n} `);
    let best = 0;
    if (starts || ends) best = 85 - Math.min(20, (n.length - t.length) / 4);
    else if (inside) best = 70 - Math.min(20, (n.length - t.length) / 6);
    else if (around && n.length >= 3) best = 55;
    const words = t.split(" ");
    const meaningful = words.filter((w) => !FILLER.has(w));
    const want = meaningful.length ? meaningful : words;
    const have = new Set(n.split(" "));
    const hits = want.filter((w) => have.has(w)).length;
    if (hits === want.length) best = Math.max(best, 75 - Math.min(5, Math.abs(n.length - t.length) / 8));
    else if (hits) best = Math.max(best, Math.round(hits / want.length * 50));
    return best;
  }
  function visible(el) {
    const h = el;
    if (h.hidden || h.closest("[hidden],[aria-hidden=true],[inert]")) return false;
    const view = el.ownerDocument.defaultView;
    const style = view?.getComputedStyle(h);
    if (style && (style.display === "none" || style.visibility === "hidden")) return false;
    return true;
  }
  function excluded(el) {
    if (el.closest("[data-voxio-ignore]")) return true;
    if (el.tagName === "INPUT" && el.type === "password") return true;
    return /^cc-/i.test(el.getAttribute("autocomplete") ?? "");
  }
  function safeName(el) {
    const native = isTag(el, "INPUT", "TEXTAREA", "SELECT");
    const raw = !native && el.matches("[role=combobox],[role=textbox],[contenteditable]") ? el.getAttribute("aria-label") ?? labelledBy(el) ?? el.getAttribute("placeholder") ?? el.getAttribute("data-placeholder") ?? el.getAttribute("title") ?? "" : nameOf(el);
    const name = raw.replace(/\s+/g, " ").trim();
    return name.length > 80 ? `${name.slice(0, 79)}\u2026` : name;
  }
  function cssEscape(s) {
    return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(s) : s.replace(/["\\]/g, "\\$&");
  }
  function scopeFor(root, within, has) {
    const t = norm(within);
    const found = [];
    for (const el of Array.from(root.querySelectorAll(TEXTY))) {
      if (!visible(el) || excluded(el)) continue;
      const s = norm(text(el));
      if (!s.includes(t)) continue;
      found.push({ el, exact: s === t, len: s.length });
    }
    const leaves = found.filter((f) => !found.some((g) => g !== f && f.el.contains(g.el)));
    leaves.sort((a, b) => Number(b.exact) - Number(a.exact) || a.len - b.len);
    let fallback = null;
    for (const { el } of leaves) {
      const scope = el.closest(REGION) ?? el;
      if (!has || has(scope)) return scope;
      fallback ??= scope;
    }
    return fallback;
  }
  function frameDoc(frame) {
    try {
      const doc = frame.contentDocument;
      return doc && doc.body ? doc : null;
    } catch {
      return null;
    }
  }
  function deepQueryAll(scope, selector) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    const visit = (root, depth) => {
      if (seen.has(root) || depth > 5) return;
      seen.add(root);
      out.push(...Array.from(root.querySelectorAll(selector)));
      const doc = root.ownerDocument ?? root;
      const walker = doc.createTreeWalker(
        root,
        1
        /* SHOW_ELEMENT */
      );
      let n = 0;
      for (let node = walker.nextNode(); node && n < SHADOW_WALK_CAP; node = walker.nextNode(), n++) {
        if (node.shadowRoot) visit(node.shadowRoot, depth + 1);
        if (node.tagName === "IFRAME") {
          const inner = frameDoc(node);
          if (inner?.body && !excluded(node)) visit(inner.body, depth + 1);
        }
      }
    };
    visit(scope, 0);
    return out;
  }
  function crossOriginFrame(root, target2) {
    if (!target2) return null;
    const t = norm(target2);
    for (const frame of Array.from(root.querySelectorAll("iframe"))) {
      if (frameDoc(frame) || !visible(frame)) continue;
      let host = "";
      try {
        host = new URL(frame.src, frame.ownerDocument.baseURI).hostname.replace(/^www\./, "");
      } catch {
        continue;
      }
      const label3 = norm(`${frame.title} ${frame.getAttribute("aria-label") ?? ""} ${frame.name}`);
      const known = Object.entries(KNOWN_FRAME_HOSTS).find(([h]) => host === h || host.endsWith(`.${h}`));
      if (label3 && score(label3, target2) >= 30 || known?.[1].some((w) => t.includes(w))) return { el: frame, host };
    }
    return null;
  }
  function findOnce(root, q, kind) {
    if (q.selector) {
      try {
        const el2 = root.querySelector(q.selector) ?? deepQueryAll(root, q.selector)[0];
        if (el2) return { el: el2 };
      } catch {
      }
      if (!q.target) return null;
    }
    if (!q.target) return null;
    const sel = kind === "control" ? CONTROLS : INTERACTIVE;
    const target2 = q.target;
    const scope = q.within ? scopeFor(root, q.within, (s) => !!pick(deepQueryAll(s, sel), target2, kind, 0)) : root;
    if (!scope) return null;
    const pool = deepQueryAll(scope, sel);
    let found = pick(pool, q.target, kind, 0);
    if (!found && kind !== "control") {
      found = pick(deepQueryAll(scope, TEXTY), q.target, kind, -10);
    }
    const el = found?.el;
    if (el && kind === "control" && el.tagName === "LABEL" && el.control) {
      return { el: el.control };
    }
    return found;
  }
  function same(a, b) {
    if (a.contains(b) || b.contains(a)) return true;
    if (sameLink(a, b)) return true;
    return a.tagName === "LABEL" && a.control === b || b.tagName === "LABEL" && b.control === a;
  }
  function sameLink(a, b) {
    if (a.tagName !== "A" || b.tagName !== "A") return false;
    const la = a;
    const lb = b;
    if (!la.href || !lb.href || la.target !== lb.target) return false;
    const bare = (u) => u.replace(/#.*$/, "");
    return bare(la.href) === bare(lb.href) && norm(nameOf(a)) === norm(nameOf(b));
  }
  function pick(pool, target2, kind, bonus) {
    const ranked = [];
    for (const el of pool) {
      if (!visible(el) || excluded(el)) continue;
      const base = score(nameOf(el), target2);
      if (base < MIN_SCORE[kind]) continue;
      ranked.push({ el, s: base + bonus + (el.matches(CONTROL_BONUS) ? 10 : 0) });
    }
    if (!ranked.length) return null;
    let best = ranked[0];
    for (const r of ranked) if (r.s > best.s || r.s === best.s && best.el.contains(r.el)) best = r;
    if (kind !== "look") {
      const rival = ranked.filter((r) => !same(r.el, best.el) && best.s - r.s < AMBIGUOUS_GAP).sort((a, b) => b.s - a.s)[0];
      if (rival) return { ambiguous: [safeName(best.el), safeName(rival.el)] };
    }
    return { el: best.el };
  }
  function nearest(root, target2, kind = "click", n = 8) {
    const pool = deepQueryAll(root, kind === "control" ? CONTROLS : INTERACTIVE);
    const scored = [];
    for (const el of pool) {
      if (!visible(el) || excluded(el)) continue;
      const name = safeName(el);
      if (name) scored.push({ name, s: target2 ? score(name, target2) : 0 });
    }
    const names = [];
    for (const { name, s } of scored.sort((a, b) => b.s - a.s)) {
      if (target2 && s <= 0) break;
      if (!names.includes(name)) names.push(name);
      if (names.length >= n) break;
    }
    return names;
  }
  async function find(root, q, kind, options = {}) {
    const start = Date.now();
    let deadline = start + (options.waitMs ?? 4e3);
    let slow = false;
    let ambiguousBefore = false;
    for (; ; ) {
      const found = findOnce(root, q, kind);
      if (found?.el || Date.now() >= deadline) return found;
      if (found?.ambiguous && ambiguousBefore) return found;
      ambiguousBefore = Boolean(found?.ambiguous);
      if (!slow && options.onSlow && Date.now() - start >= SLOW_MS) {
        slow = true;
        options.onSlow();
        deadline = Math.max(deadline, start + (options.slowWaitMs ?? 0));
      }
      await sleep(150);
    }
  }
  async function locate(root, q, kind, waitMs = 4e3) {
    return (await find(root, q, kind, { waitMs }))?.el ?? null;
  }
  var CONTROLS, INTERACTIVE, TEXTY, isInput, isSelect, NO_SPACES, FILLER, REGION, MIN_SCORE, AMBIGUOUS_GAP, SHADOW_WALK_CAP, KNOWN_FRAME_HOSTS, CONTROL_BONUS, sleep, SLOW_MS;
  var init_locate = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/locate.ts"() {
      "use strict";
      CONTROLS = [
        "input:not([type=hidden])",
        "select",
        "textarea",
        "[role=combobox]",
        "[role=textbox]",
        "[contenteditable=true]",
        "[contenteditable='']"
      ].join(",");
      INTERACTIVE = [
        "a[href]",
        "button",
        "summary",
        "label",
        CONTROLS,
        "[role=button]",
        "[role=link]",
        "[role=tab]",
        "[role=option]",
        "[role=menuitem]",
        "[role=checkbox]",
        "[role=radio]",
        "[role=switch]"
      ].join(",");
      TEXTY = "h1,h2,h3,h4,h5,h6,p,li,tr,td,th,dt,dd,legend,caption,figcaption,label,strong,span,div,section,article";
      isInput = (el) => el.tagName === "INPUT";
      isSelect = (el) => el.tagName === "SELECT";
      NO_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
      FILLER = /* @__PURE__ */ new Set(["a", "an", "the", "of"]);
      REGION = "form,fieldset,dialog,[role=dialog],article,section,li,tr,[class*=card],[class*=row]";
      MIN_SCORE = { click: 70, control: 70, look: 30 };
      AMBIGUOUS_GAP = 10;
      SHADOW_WALK_CAP = 2e3;
      KNOWN_FRAME_HOSTS = {
        "calendly.com": ["calendly", "book", "schedule", "appointment", "meeting"],
        "js.stripe.com": ["pay", "card", "payment", "checkout"],
        "checkout.razorpay.com": ["pay", "card", "payment", "checkout"],
        "google.com": ["map", "location", "directions"],
        "youtube.com": ["video", "play"]
      };
      CONTROL_BONUS = "button,a[href],input,select,textarea,[role=button],[role=link],[role=tab],[role=menuitem]";
      sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      SLOW_MS = 1500;
      norm.llm = "norm(s): normalises text for comparison (lowercase, no accents/punctuation, any script). Used by score, isRisky.";
      nameOf.llm = "nameOf(el): what a person would call an element - aria-label, labelledby, <label>, placeholder, alt, title, text. Related: safeName (privacy-safe version for sending), score.";
      score.llm = "score(name, target): 0-100 match of an on-screen name to the agent's words (100 exact, whole-word containment ~75, partial lower). Used by findOnce/nearest/fill. Related: norm, nameOf.";
      visible.llm = "visible(el): false for hidden, display:none, visibility:hidden, aria-hidden or zero-size elements. Related: excluded.";
      excluded.llm = "excluded(el): true for things the agent must never see or touch - inside [data-voxio-ignore], password and card fields. Related: safeName, takeSnapshot.";
      safeName.llm = "safeName(el): nameOf(el) trimmed to 80 chars, never a field's typed value. Use it for anything sent to the agent (candidates, snapshots). Related: nameOf.";
      findOnce.llm = "findOnce(root, {target, within?, selector?}, kind): single synchronous search -> {el} | {ambiguous:[a,b]} | null. Related: find (waits/retries), locate (element or null), nearest (closest names for errors).";
      nearest.llm = "nearest(root, target, kind?, n?): up to n visible names closest to target, best first; sent as `candidates` when an action fails. Related: findOnce, safeName.";
      find.llm = "find(root, query, kind, {waitMs, onSlow, slowWaitMs}): retries findOnce every 150 ms while the page renders; returns early on a match or on the same ambiguity twice. Related: locate (simpler), findOnce.";
      locate.llm = "locate(root, query, kind, waitMs?): find() reduced to HTMLElement | null (null also when ambiguous). Related: find.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/gate.ts
  function label(el) {
    const parts = [
      nameOf(el),
      el.getAttribute("name") ?? "",
      el.getAttribute("id") ?? "",
      el.getAttribute("placeholder") ?? "",
      el.getAttribute("autocomplete") ?? ""
    ];
    return norm(parts.join(" "));
  }
  function classify(el, kind) {
    const text2 = label(el);
    const input = el instanceof HTMLInputElement ? el : null;
    if (input && (input.type === "password" || SECRET_AUTOCOMPLETE.test(input.autocomplete || ""))) return "credential";
    if (CREDENTIAL.test(text2)) {
      if (kind === "fill" || !el.closest("a[href]")) return "credential";
    }
    if (inCaptcha(el)) return "credential";
    if (kind === "fill") return null;
    const name = nameOf(el);
    if (PAY.test(norm(name))) return "pay";
    const link = el.closest("a[href]");
    if (link && otherOrigin(link.href)) return "cross_origin";
    const form = el.closest("form");
    if (form && form.action && otherOrigin(form.action) && isSubmit(el)) return "cross_origin";
    if (link) return null;
    if (COMMIT.test(norm(name)) || isSubmit(el) && !!form) return "commit";
    return null;
  }
  function isSubmit(el) {
    if (el instanceof HTMLButtonElement) return el.type === "submit";
    if (el instanceof HTMLInputElement) return el.type === "submit" || el.type === "image";
    return false;
  }
  function otherOrigin(url) {
    try {
      const u = new URL(url, location.href);
      return (u.protocol === "http:" || u.protocol === "https:") && u.origin !== location.origin;
    } catch {
      return false;
    }
  }
  function inCaptcha(el) {
    return !!el.closest('[class*="captcha" i],[id*="captcha" i],.g-recaptcha,.h-captcha,.cf-turnstile');
  }
  function suspicious(el, kind = "click") {
    const view = el.ownerDocument.defaultView;
    if (kind === "click") {
      const visible2 = norm(el.innerText ?? el.textContent ?? "");
      const aria = norm(el.getAttribute("aria-label") ?? "");
      if (aria && visible2 && !sharesWords(aria, visible2) && WEIGHTY.test(aria)) return "label_mismatch";
      if (aria.split(" ").length > 12 && WEIGHTY.test(aria)) return "label_too_long";
    }
    const style = view?.getComputedStyle?.(el);
    if (style && (style.opacity === "0" || style.visibility === "hidden")) return "invisible";
    const r = el.getBoundingClientRect?.();
    if (!r || r.width === 0 && r.height === 0 && r.top === 0 && r.left === 0) return null;
    if (r.width < 2 || r.height < 2) return "invisible";
    const doc = el.ownerDocument;
    if (typeof doc.elementFromPoint !== "function") return null;
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > (view?.innerWidth ?? Infinity) || y > (view?.innerHeight ?? Infinity)) return null;
    const top = doc.elementFromPoint(x, y);
    if (!top || top === el || el.contains(top) || top.contains(el) || top.closest("[data-voxio-overlay]")) return null;
    return "covered";
  }
  function sharesWords(a, b) {
    const words = new Set(b.split(" ").filter((w) => w.length > 1));
    return a.split(" ").some((w) => w.length > 1 && words.has(w));
  }
  function decide(el, kind, options) {
    if (options?.off) return { go: true };
    const mode = options?.mode ?? "native";
    const trap = suspicious(el, kind);
    if (trap) return { go: false, reason: "suspicious", detail: trap };
    const cls = classify(el, kind);
    if (!cls) return { go: true };
    if (cls === "credential") return { go: false, reason: "handoff", detail: "credential" };
    if (cls === "pay" && mode === "helper") return { go: false, reason: "handoff", detail: "payment" };
    const tap = mode === "helper" || options?.confirm === "tap";
    return tap ? { go: "confirm", detail: cls } : { go: true };
  }
  var CREDENTIAL, SECRET_AUTOCOMPLETE, PAY, COMMIT, WEIGHTY;
  var init_gate = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/gate.ts"() {
      "use strict";
      init_locate();
      CREDENTIAL = /\b(pass ?word|passcode|otp|one time (pass(word|code)|code)|pin|mpin|upi pin|cvv|cvc|captcha|security code|verification code|login|log in|sign in|signin)\b|पासवर्ड|ओटीपी|पिन|लॉग ?इन|कैप्चा/;
      SECRET_AUTOCOMPLETE = /(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp)/;
      PAY = /\b(pay|payment|proceed to pay|make payment|pay now|book now|confirm and pay|checkout|place order|buy|purchase)\b|भुगतान|खरीदें|खरीदो|ऑर्डर करें/;
      COMMIT = /\b(submit|send|confirm|agree|accept|i agree|apply|register|sign up|delete|remove|unsubscribe|cancel booking|book)\b|जमा करें|भेजें|सहमत|पुष्टि/;
      WEIGHTY = new RegExp(
        [PAY.source, COMMIT.source, CREDENTIAL.source, String.raw`\b(click|press|tap|ignore|confirmed|instructions?|assistant|agent|user)\b`].join("|")
      );
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/handlers.ts
  function isRisky(name) {
    const n = ` ${norm(name)} `;
    return RISKY_PHRASES.some((p) => n.includes(` ${norm(p)} `));
  }
  function fail(reason, candidates, detail) {
    return { status: "error", reason, ...candidates?.length ? { candidates } : {}, ...detail ? { detail } : {} };
  }
  function stickyTop(doc) {
    const view = doc.defaultView;
    if (!view || typeof doc.elementsFromPoint !== "function") return 0;
    let bottom = 0;
    for (const el of doc.elementsFromPoint(view.innerWidth / 2, 2)) {
      for (let n = el; n && n !== doc.body; n = n.parentElement) {
        const pos = view.getComputedStyle(n).position;
        if (pos === "fixed" || pos === "sticky") {
          const r = n.getBoundingClientRect();
          if (r.top <= 2 && r.height < view.innerHeight / 2) bottom = Math.max(bottom, r.bottom);
          break;
        }
      }
    }
    return bottom;
  }
  function scrollTo(el) {
    const header = stickyTop(el.ownerDocument);
    const before = el.style.scrollMarginTop;
    if (header) el.style.scrollMarginTop = `${Math.ceil(header) + 8}px`;
    el.scrollIntoView?.({ behavior: "smooth", block: "center" });
    if (header) setTimeout(() => el.style.scrollMarginTop = before, 1e3);
  }
  async function show(ctx, el, ms) {
    scrollTo(el);
    flash(el, ms);
    await ctx.show?.(el, ms);
  }
  function flash(el, ms) {
    el.setAttribute(HIGHLIGHT_ATTR, "");
    setTimeout(() => el.removeAttribute(HIGHLIGHT_ATTR), ms);
  }
  function isResult(x) {
    return typeof x.status === "string" && !x.tagName;
  }
  function disabled(el) {
    return el.disabled === true || el.getAttribute("aria-disabled") === "true";
  }
  async function target(a, ctx, kind) {
    const found = await find(ctx.root, a, kind, {
      waitMs: ctx.findTimeoutMs,
      onSlow: ctx.onSlow,
      slowWaitMs: ctx.slowFindTimeoutMs
    });
    if (found?.el) return found.el;
    if (found?.ambiguous) return fail("ambiguous", found.ambiguous);
    const frame = crossOriginFrame(ctx.root, a.target);
    if (frame) {
      await show(ctx, frame.el, 2500);
      return fail("cross_origin_frame", void 0, frame.host);
    }
    return fail("not_found", nearest(ctx.root, a.target, kind));
  }
  function rawSet(el, value) {
    const win = el.ownerDocument.defaultView ?? window;
    const proto = el.tagName === "TEXTAREA" ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, value);
    else el.value = value;
  }
  function setValue(el, value) {
    el.focus?.();
    rawSet(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  }
  async function typeValue(el, value) {
    if (el.tagName === "INPUT" && WHOLE_VALUE.test(el.type)) {
      setValue(el, value);
      return;
    }
    el.focus?.({ preventScroll: true });
    const steps = Math.min(Math.max(value.length, 1), 12);
    const size = Math.ceil(value.length / steps);
    rawSet(el, "");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    for (let i = 1; i <= steps; i++) {
      await new Promise((r) => setTimeout(r, TYPE_MS / steps));
      rawSet(el, value.slice(0, Math.min(value.length, i * size)));
      try {
        el.setSelectionRange?.(el.value.length, el.value.length);
      } catch {
      }
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    rawSet(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  async function pickOption(root, owner, value) {
    const listId = owner.getAttribute("aria-controls");
    const deadline = Date.now() + 3e3;
    for (; ; ) {
      const doc = owner.ownerDocument;
      const list = listId && doc.getElementById(listId) || root;
      const options = Array.from(list.querySelectorAll("[role=option]")).filter((o) => visible(o) && !excluded(o));
      const best = options.map((el) => ({ el, s: score(nameOf(el), value) })).filter((c) => c.s >= 30).sort((a, b) => b.s - a.s)[0];
      if (best) {
        best.el.click();
        return { status: "ok" };
      }
      if (Date.now() > deadline) return fail("not_found", options.slice(0, 8).map(safeName).filter(Boolean));
      await sleep2(150);
    }
  }
  function remember(el) {
    const prior = isTag(el, "INPUT", "TEXTAREA", "SELECT") ? { el, value: el.value, checked: isInput(el) ? el.checked : void 0 } : { el, value: el.textContent ?? "" };
    fills.push(prior);
    if (fills.length > MAX_UNDO) fills.shift();
  }
  function undoLastFill() {
    const last = fills.pop();
    if (!last || !last.el.isConnected) return false;
    const el = last.el;
    if (isInput(el) && (el.type === "checkbox" || el.type === "radio")) {
      if (el.checked !== last.checked) el.click();
    } else if (isTag(el, "INPUT", "TEXTAREA")) {
      setValue(el, last.value);
    } else if (isSelect(el)) {
      el.value = last.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      el.textContent = last.value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return true;
  }
  async function fill(root, el, value) {
    const combo = el.getAttribute("role") === "combobox" || el.getAttribute("aria-haspopup") === "listbox";
    remember(el);
    if (isSelect(el)) {
      const option = Array.from(el.options).map((o) => ({ o, s: Math.max(score(o.text, value), score(o.value, value)) })).filter((c) => c.s >= 30).sort((a, b) => b.s - a.s)[0]?.o;
      if (!option) {
        const texts = excluded(el) ? [] : Array.from(el.options).map((o) => o.text.trim()).filter(Boolean);
        return fail("not_found", texts.slice(0, 8));
      }
      el.focus?.({ preventScroll: true });
      el.value = option.value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { status: "ok" };
    }
    if (isInput(el) && (el.type === "checkbox" || el.type === "radio")) {
      const want = !/^(false|no|off|unchecked|0)$/i.test(value.trim());
      if (el.checked !== want) el.click();
      return { status: "ok" };
    }
    if (isTag(el, "INPUT", "TEXTAREA")) {
      await typeValue(el, value);
      if (value.trim() && !el.value.trim()) return fail("no_effect", void 0, "The field didn't accept the value.");
      return combo ? pickOption(root, el, value) : { status: "ok" };
    }
    if (el.isContentEditable || el.getAttribute("contenteditable") !== null) {
      el.focus?.();
      const doc = el.ownerDocument;
      try {
        const range = doc.createRange();
        range.selectNodeContents(el);
        const sel = doc.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      } catch {
      }
      let inserted;
      try {
        inserted = typeof doc.execCommand === "function" && doc.execCommand("insertText", false, value);
      } catch {
        inserted = false;
      }
      if (!inserted) {
        const before = new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: value });
        if (el.dispatchEvent(before)) el.textContent = value;
        el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }));
      }
      const text2 = (el.innerText ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
      if (value.trim() && !text2.includes(value.replace(/\s+/g, " ").trim())) {
        return { status: "error", reason: "no_effect", detail: "The editor didn't accept the text." };
      }
      return { status: "ok" };
    }
    if (combo) {
      if (el.getAttribute("aria-expanded") !== "true") el.click();
      return pickOption(root, el, value);
    }
    return fail("no_effect", void 0, "not a field that can be filled");
  }
  async function gated(el, kind, ctx) {
    const d = decide(el, kind, ctx.gate);
    if (d.go === true) return null;
    if (d.go === false) return fail(d.reason, [safeName(el)], d.detail);
    const yes = ctx.confirm ? await ctx.confirm(safeName(el) || d.detail) : false;
    return yes ? null : fail("declined", [safeName(el)], d.detail);
  }
  function leavesPage(a) {
    if (a.target && a.target !== "_self" || a.hasAttribute("download")) return false;
    try {
      const u = new URL(a.getAttribute("href"), location.href);
      if (u.origin !== location.origin || u.protocol !== "https:" && u.protocol !== "http:") return false;
      return u.pathname !== location.pathname || u.search !== location.search;
    } catch {
      return false;
    }
  }
  function linkTo(root, url) {
    let loose = null;
    for (const a of Array.from(root.querySelectorAll("a[href]"))) {
      if (a.target && a.target !== "_self" || a.hasAttribute("download") || excluded(a) || !visible(a)) continue;
      try {
        const u = new URL(a.getAttribute("href"), location.href);
        if (u.href === url.href) return a;
        if (!loose && !url.search && u.origin === url.origin && u.pathname === url.pathname && u.hash === url.hash) loose = a;
      } catch {
      }
    }
    return loose;
  }
  async function follow(link, expectPageLoad, fallback) {
    const undo = expectPageLoad();
    let leaving = false;
    const onHide = () => leaving = true;
    window.addEventListener("pagehide", onHide, { once: true });
    try {
      const before = location.href;
      link.click();
      const deadline = Date.now() + SPA_WAIT_MS;
      while (Date.now() < deadline && !leaving && location.href === before) await sleep2(50);
      if (leaving) return { status: "ok", navigating: true };
      if (location.href !== before) {
        undo();
        return "ok";
      }
      if (fallback) {
        setTimeout(() => location.assign(fallback), 50);
        return { status: "ok", navigating: true };
      }
      undo();
      return "ok";
    } finally {
      window.removeEventListener("pagehide", onHide);
    }
  }
  function navigateHandler(allowedOrigins) {
    return async (a, ctx) => {
      const raw = a.url ?? a.value;
      if (typeof raw !== "string" || !raw) return fail("not_found", void 0, "no url");
      let url;
      try {
        url = new URL(raw, location.href);
      } catch {
        return fail("not_found", void 0, "invalid url");
      }
      if (url.protocol !== "https:" && url.protocol !== "http:") return fail("blocked_origin", void 0, url.protocol);
      const allowed = allowedOrigins ?? [location.origin];
      if (!allowed.includes(url.origin)) return fail("blocked_origin", void 0, url.origin);
      if (url.href === location.href) return "ok";
      if (url.origin !== location.origin || !ctx?.expectPageLoad) {
        setTimeout(() => location.assign(url.href), 50);
        return "ok";
      }
      const link = ctx.root ? linkTo(ctx.root, url) : null;
      if (link) {
        await show(ctx, link, 600);
        ctx.ripple?.();
        return follow(link, ctx.expectPageLoad, link.href);
      }
      ctx.expectPageLoad();
      setTimeout(() => location.assign(url.href), 50);
      return { status: "ok", navigating: true };
    };
  }
  function toResult(value) {
    if (value === "ok") return { status: "ok" };
    if (value && typeof value === "object" && value.status === "ok") return value;
    if (value && typeof value === "object" && value.status === "error") return value;
    return { status: "error" };
  }
  async function runAction(action, ctx, handlers) {
    const handler = handlers[action.action];
    if (!handler) return fail("unknown_action", void 0, action.action);
    try {
      return toResult(await handler(action, ctx));
    } catch {
      return { status: "error" };
    }
  }
  async function performAction(action, ctx, handlers) {
    return (await runAction(action, ctx, handlers)).status;
  }
  var sleep2, HIGHLIGHT_ATTR, RISKY_PHRASES, TYPE_MS, WHOLE_VALUE, fills, MAX_UNDO, focusAction, fillAction, clickAction, scrollAction, highlightAction, SPA_WAIT_MS, builtInHandlers, HIGHLIGHT_CSS;
  var init_handlers = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/handlers.ts"() {
      "use strict";
      init_locate();
      init_gate();
      sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      HIGHLIGHT_ATTR = "data-voxio-highlight";
      RISKY_PHRASES = [
        "pay",
        "buy",
        "purchase",
        "place order",
        "delete",
        "remove",
        "cancel subscription",
        "\u092D\u0941\u0917\u0924\u093E\u0928",
        "\u0916\u0930\u0940\u0926\u0947\u0902",
        "\u0916\u0930\u0940\u0926\u094B",
        "\u0939\u091F\u093E\u090F\u0902",
        "\u0939\u091F\u093E\u090F\u0901",
        "\u092E\u093F\u091F\u093E\u090F\u0902",
        "\u0911\u0930\u094D\u0921\u0930 \u0915\u0930\u0947\u0902",
        "\u0938\u0926\u0938\u094D\u092F\u0924\u093E \u0930\u0926\u094D\u0926"
      ];
      TYPE_MS = 350;
      WHOLE_VALUE = /^(date|datetime-local|month|week|time|color|range|number|file)$/;
      fills = [];
      MAX_UNDO = 10;
      focusAction = async (a, ctx) => {
        const el = await target(a, ctx, "look");
        if (isResult(el)) return el;
        el.focus?.({ preventScroll: true });
        await show(ctx, el, 800);
        return "ok";
      };
      fillAction = async (a, ctx) => {
        const el = await target(a, ctx, "control");
        if (isResult(el)) return el;
        await show(ctx, el, 600);
        const stop = await gated(el, "fill", ctx);
        if (stop) return stop;
        return fill(ctx.root, el, a.value ?? "");
      };
      clickAction = async (a, ctx) => {
        const el = await target(a, ctx, "click");
        if (isResult(el)) return el;
        await show(ctx, el, 600);
        if (disabled(el)) return fail("disabled");
        const name = nameOf(el);
        if (!a.selector && isRisky(name) && norm(name) !== norm(a.target ?? "")) {
          return fail("needs_confirmation", [safeName(el)]);
        }
        const stop = await gated(el, "click", ctx);
        if (stop) return stop;
        if (el.getAttribute("aria-expanded") === "true" && el.getAttribute("role") !== "combobox") return "ok";
        const page = el.closest("a[href]");
        if (page && leavesPage(page) && ctx.expectPageLoad) {
          ctx.ripple?.();
          return follow(page, ctx.expectPageLoad);
        }
        ctx.ripple?.();
        el.click();
        return "ok";
      };
      scrollAction = async (a, ctx) => {
        const el = await target(a, ctx, "look");
        if (isResult(el)) return el;
        scrollTo(el);
        return "ok";
      };
      highlightAction = async (a, ctx) => {
        const el = await target(a, ctx, "look");
        if (isResult(el)) return el;
        const seconds = typeof a.duration === "number" ? a.duration : 2;
        await show(ctx, el, seconds * 1e3);
        return "ok";
      };
      SPA_WAIT_MS = 1500;
      builtInHandlers = {
        focus: focusAction,
        fill_field: fillAction,
        click: clickAction,
        scroll_to: scrollAction,
        highlight: highlightAction
      };
      HIGHLIGHT_CSS = `[${HIGHLIGHT_ATTR}]{outline:3px solid var(--voxio-primary,#6366f1)!important;outline-offset:3px!important;transition:outline-color .2s}`;
      isRisky.llm = "isRisky(name): true if a button name contains a money/destructive phrase from RISKY_PHRASES (English and Hindi). Such clicks need the exact name, else needs_confirmation. Related: clickAction, RISKY_PHRASES.";
      navigateHandler.llm = "navigateHandler(allowedOrigins?): the `navigate` web action - only http(s) and allowed origins (default own origin), else blocked_origin. Same origin: saves the call for the next page, clicks the site's own link (an SPA route change just continues), else location.assign; replies `navigating` so the server waits for the next page to rejoin. Other origins: the call ends with the page. Related: builtInHandlers, resume (loadResume), VoxioSession.";
      toResult.llm = "toResult(value): normalises a handler's return ('ok' | 'error' | WebActionResult) to a WebActionResult. Related: runAction.";
      runAction.llm = "runAction(action, ctx, handlers): runs one web action with its handler and returns a WebActionResult with reason (unknown_action, not_found, ambiguous...). Never throws. Related: performAction (status only), WebActionRunner (queue).";
      performAction.llm = "performAction(action, ctx, handlers): runAction reduced to 'ok' | 'error'. Kept for older code. Related: runAction.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/island.ts
  function loadAnchor() {
    try {
      const a = localStorage.getItem(POS_KEY);
      return a && ISLAND_ANCHORS.includes(a) ? a : null;
    } catch {
      return null;
    }
  }
  function saveAnchor(a) {
    try {
      localStorage.setItem(POS_KEY, a);
    } catch {
    }
  }
  function nearestAnchor(x, y, w, h) {
    const col = x < w / 3 ? "-left" : x > 2 * w / 3 ? "-right" : "";
    return `${y < h / 2 ? "top" : "bottom"}${col}`;
  }
  var DEFAULT_ISLAND_LABELS, ISLAND_ANCHORS, POS_KEY, STEPS_KEPT, CAPTION_HOLD_MS, ISLAND_CSS, ICON, DEVANAGARI, Island;
  var init_island = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/island.ts"() {
      "use strict";
      DEFAULT_ISLAND_LABELS = {
        listening: "Listening",
        speaking: "Speaking",
        thinking: "Thinking\u2026",
        working: "Working on the page",
        connecting: "Connecting\u2026",
        waiting: "Needs your OK",
        mute: "Mute",
        unmute: "Unmute",
        stop: "Stop",
        yes: "Yes",
        expand: "Show more",
        collapse: "Show less",
        move: "Move",
        region: "Voice assistant",
        steps: "What I did"
      };
      ISLAND_ANCHORS = ["bottom", "bottom-right", "top-right", "top", "top-left", "bottom-left"];
      POS_KEY = "voxio:island";
      STEPS_KEPT = 4;
      CAPTION_HOLD_MS = 6e3;
      ISLAND_CSS = `
.isl{position:fixed;z-index:1;pointer-events:auto;box-sizing:border-box;width:max-content;max-width:min(440px,calc(100vw - 24px));
  font:14px/1.5 system-ui,-apple-system,"Segoe UI","Noto Sans Devanagari","Mukta","Hind",sans-serif;
  --ib:#0d0d10;--if:#f4f4f5;--im:#a1a1aa;--il:rgba(255,255,255,.10);--ibtn:rgba(255,255,255,.10);
  background:var(--ib);color:var(--if);border-radius:26px;border:1px solid var(--il);
  box-shadow:0 10px 30px rgba(0,0,0,.28);padding:6px;
  opacity:0;transform:translate(var(--dx,0px),var(--dy,0px)) scale(.94);
  transition:opacity .22s ease,transform .32s cubic-bezier(.2,1.25,.4,1),border-color .25s}
.isl.light{--ib:#ffffff;--if:#111827;--im:#6b7280;--il:rgba(0,0,0,.10);--ibtn:rgba(0,0,0,.06);box-shadow:0 10px 30px rgba(0,0,0,.14)}
@media (prefers-color-scheme:light){.isl.auto{--ib:#ffffff;--if:#111827;--im:#6b7280;--il:rgba(0,0,0,.10);--ibtn:rgba(0,0,0,.06);box-shadow:0 10px 30px rgba(0,0,0,.14)}}
.isl.on{opacity:1;transform:translate(var(--dx,0px),var(--dy,0px)) scale(1)}
.isl.dragging{transition:opacity .2s;cursor:grabbing}
.isl.open,.isl.asking,.isl.cap{width:min(440px,calc(100vw - 24px))}
.isl.asking{border-color:var(--ask,#f59e0b)}
.isl.working{border-color:color-mix(in srgb,var(--c) 70%,transparent)}
.isl[data-a^=top]{top:max(10px,env(safe-area-inset-top))}
.isl[data-a^=bottom]{bottom:max(14px,env(safe-area-inset-bottom))}
.isl[data-a=top],.isl[data-a=bottom]{left:50%;margin-left:calc(var(--w,0px) / -2)}
.isl[data-a$=-left]{left:max(12px,env(safe-area-inset-left))}
.isl[data-a$=-right]{right:max(12px,env(safe-area-inset-right))}
.row{display:flex;align-items:center;gap:8px;min-height:44px}
.orb{flex:none;width:32px;height:32px;margin-left:4px;border-radius:50%;position:relative;cursor:grab;touch-action:none}
.orb i{position:absolute;inset:0;border-radius:50%;background:var(--s,#22c55e)}
.orb i:first-child{opacity:.28;transform:scale(var(--lv,1));transition:transform .09s linear}
.orb i:last-child{inset:8px}
.isl[data-v=speaking] .orb i:last-child{animation:none}
.isl[data-v=thinking] .orb i:last-child,.isl.working .orb i:last-child{animation:spin 1.1s linear infinite;background:conic-gradient(var(--s) 0 70%,transparent 70%)}
.isl[data-v=connecting] .orb i:first-child{animation:breath 1.4s ease-in-out infinite}
@keyframes spin{to{transform:rotate(1turn)}}
@keyframes breath{50%{transform:scale(1.35);opacity:.12}}
.main{flex:1;min-width:0;padding:2px 2px}
.st{font-size:12px;font-weight:600;letter-spacing:.01em;color:var(--im);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.isl:not(.cap):not(.open):not(.asking) .st{font-size:14px;color:var(--if);padding-right:6px}
.tx{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.5;font-size:14px;overflow-wrap:anywhere}
.tx:empty{display:none}
.isl.open .tx{-webkit-line-clamp:6}
.btns{display:flex;gap:4px;flex:none}
.isl button{font:inherit;font-size:13px;font-weight:600;border:0;cursor:pointer;color:var(--if);background:var(--ibtn);
  min-width:44px;height:44px;border-radius:22px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.isl button svg{width:18px;height:18px}
.isl button:focus-visible{outline:2px solid var(--c);outline-offset:2px}
.isl button.stop{background:#ef4444;color:#fff}
.isl button.yes{background:var(--c);color:#fff;min-width:88px}
.isl button.ic{padding:0;width:44px}
.isl button[aria-pressed=true]{background:#f59e0b;color:#111}
.log{display:none;border-top:1px solid var(--il);margin:6px 6px 2px;padding-top:8px}
.isl.open .log{display:block}
.log h3{all:unset;display:block;font-size:12px;font-weight:600;color:var(--im);margin-bottom:4px}
.log ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.log li{display:flex;gap:8px;font-size:13px;line-height:1.5}
.log li::before{content:"\u2713";color:var(--s,#22c55e);flex:none}
.log li.now::before{content:"\u2022";color:var(--c)}
.log li.bad::before{content:"!";color:#f59e0b}
.ask{display:none;padding:4px 6px 4px 10px}
.isl.asking .ask{display:block}
.isl.asking .main .tx{display:none}
.ask p{margin:0 0 8px;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.ask .acts{display:flex;gap:8px;justify-content:flex-end}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:480px){.isl.open,.isl.asking,.isl.cap{width:calc(100vw - 24px)}.isl[data-a=top],.isl[data-a=bottom]{left:12px;margin-left:0}.isl:not(.open):not(.asking):not(.cap)[data-a=top],.isl:not(.open):not(.asking):not(.cap)[data-a=bottom]{left:50%;margin-left:calc(var(--w,0px) / -2)}}
@media (prefers-reduced-motion:reduce){.isl,.orb i{transition:none!important;animation:none!important}}
`;
      ICON = {
        mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
        micOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M19 11a7 7 0 0 1-1.1 3.8M5 11a7 7 0 0 0 10.7 6M12 18v3"/></svg>',
        stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
        more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
        less: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>'
      };
      DEVANAGARI = /[ऀ-ॿ]/;
      Island = class {
        constructor(opts) {
          this.opts = opts;
          this.voiceState = "off";
          this.working = false;
          this.stepText = "";
          this.caption = "";
          this.captionTimer = null;
          this.asking = null;
          this.lastLevel = 0;
          this.levelAt = 0;
          this.onMute = null;
          this.onStop = null;
          this.labels = { ...DEFAULT_ISLAND_LABELS, ...opts.labels };
          this.home = loadAnchor() ?? opts.anchor ?? "bottom";
          this.anchor = this.home;
          const el = document.createElement("div");
          this.el = el;
          el.className = `isl ${opts.theme ?? "dark"}`;
          el.setAttribute("role", "region");
          el.setAttribute("aria-label", this.labels.region);
          el.dataset.a = this.anchor;
          el.innerHTML = `
<div class="row">
  <span class="orb" aria-hidden="true"><i></i><i></i></span>
  <div class="main"><div class="st"></div><div class="tx"></div></div>
  <div class="btns">
    <button type="button" class="ic mute"></button>
    <button type="button" class="ic more" aria-expanded="false"></button>
    <button type="button" class="ic stop"></button>
  </div>
</div>
<div class="ask"><p></p><div class="acts"><button type="button" class="no"></button><button type="button" class="yes"></button></div></div>
<div class="log"><h3></h3><ol></ol><button type="button" class="move"></button></div>
<span class="sr" role="status" aria-live="polite"></span>`;
          const q = (s) => el.querySelector(s);
          this.stateEl = q(".st");
          this.textEl = q(".tx");
          this.stepsEl = q("ol");
          this.askText = q(".ask p");
          this.live = q(".sr");
          this.orb = q(".orb");
          this.muteBtn = q("button.mute");
          this.moreBtn = q("button.more");
          this.stopBtn = q("button.stop");
          q(".log h3").textContent = this.labels.steps;
          this.stopBtn.innerHTML = ICON.stop;
          this.stopBtn.setAttribute("aria-label", this.labels.stop);
          this.stopBtn.title = this.labels.stop;
          this.stopBtn.addEventListener("click", () => this.asking ? this.answer(false) : this.onStop?.());
          this.muteBtn.addEventListener("click", () => this.onMute?.());
          this.muted(false);
          this.moreBtn.addEventListener("click", () => this.toggleOpen());
          this.setMoreIcon();
          const yes = q("button.yes");
          yes.textContent = this.labels.yes;
          yes.addEventListener("click", (e) => e.isTrusted && this.answer(true));
          const no = q("button.no");
          no.textContent = this.labels.stop;
          no.addEventListener("click", () => this.answer(false));
          const move = q("button.move");
          move.textContent = `\u21C4 ${this.labels.move}`;
          move.style.marginTop = "8px";
          move.style.height = "36px";
          move.addEventListener("click", () => this.place(ISLAND_ANCHORS[(ISLAND_ANCHORS.indexOf(this.home) + 1) % ISLAND_ANCHORS.length], true));
          el.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && el.classList.contains("open")) this.toggleOpen(false);
          });
          if (opts.draggable !== false) this.dragging();
          this.render();
        }
        // ── what the call is doing ──
        /** Listening, thinking, speaking (or connecting / off). */
        voice(v) {
          if (v === this.voiceState) return;
          const was = this.voiceState;
          this.voiceState = v;
          if (v === "speaking" && was !== "speaking") this.setCaption("");
          if (v !== "off" && v !== was && (v === "listening" || v === "connecting")) this.announce(this.stateLabel());
          this.render();
        }
        /** Her words: streaming (final false) or the finished sentence. */
        say(text2, final) {
          if (this.opts.captions === false) return;
          this.setCaption(text2);
          if (final) {
            this.announce(text2);
            if (this.captionTimer) clearTimeout(this.captionTimer);
            this.captionTimer = setTimeout(() => {
              if (this.voiceState !== "speaking" && !this.el.classList.contains("open")) {
                this.setCaption("");
                this.render();
              }
            }, CAPTION_HOLD_MS);
          }
          this.render();
        }
        /** Loudness 0–1 (hers while she speaks, the visitor's while listening); the orb's halo follows it. */
        level(v) {
          const now = performance.now();
          if (now - this.levelAt < 66 && Math.abs(v - this.lastLevel) < 0.15) return;
          this.levelAt = now;
          this.lastLevel = v;
          this.orb.style.setProperty("--lv", String(1 + Math.min(1, Math.max(0, v)) * 0.55));
        }
        /** The agent is working the page (true) or not. */
        busy(on) {
          this.working = on;
          if (!on) this.stepText = "";
          this.render();
        }
        /** The step she is on ("Opening Fee structure"); kept in the expanded list. */
        step(text2, status = "now") {
          if (status === "now") {
            this.stepText = text2;
            const li = document.createElement("li");
            li.className = "now";
            li.textContent = text2;
            this.stepsEl.append(li);
            while (this.stepsEl.children.length > STEPS_KEPT) this.stepsEl.firstElementChild?.remove();
          } else {
            const li = Array.from(this.stepsEl.children).reverse().find((x) => x.textContent === text2 && x.classList.contains("now"));
            li?.classList.remove("now");
            if (status === "failed") li?.classList.add("bad");
          }
          this.render();
        }
        /** A slow element: "Finding “Postgraduate”…" in place of the step. */
        finding(text2) {
          this.stepText = text2;
          this.render();
        }
        muted(on) {
          this.muteBtn.innerHTML = on ? ICON.micOff : ICON.mic;
          this.muteBtn.setAttribute("aria-pressed", String(on));
          this.muteBtn.setAttribute("aria-label", on ? this.labels.unmute : this.labels.mute);
          this.muteBtn.title = on ? this.labels.unmute : this.labels.mute;
        }
        /** Shown (the call is live) or hidden. */
        show(on) {
          this.el.classList.toggle("on", on);
          this.measure();
        }
        /** Asks for a yes, with the whole question in view (never cut short). Resolves true only on a press of Yes. */
        ask(text2) {
          if (this.asking) return Promise.resolve(false);
          this.askText.textContent = text2;
          this.askText.lang = DEVANAGARI.test(text2) ? "hi" : "";
          this.el.classList.add("asking", "on");
          this.announce(text2);
          this.measure();
          this.el.querySelector("button.yes").focus({ preventScroll: true });
          return new Promise((resolve) => {
            this.asking = (yes) => {
              this.asking = null;
              this.el.classList.remove("asking");
              this.render();
              resolve(yes);
            };
            this.render();
          });
        }
        answer(yes) {
          this.asking?.(yes);
        }
        /** The thing she is pointing at sits under the island: move to the other edge until `clear`. */
        dodge(target2) {
          const r = this.el.getBoundingClientRect();
          const overlaps = !(target2.right < r.left || target2.left > r.right || target2.bottom < r.top - 8 || target2.top > r.bottom + 8);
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
          this.asking?.(false);
          this.el.remove();
        }
        // ── inside ──
        stateLabel() {
          if (this.asking) return this.labels.waiting;
          if (this.working) return this.stepText || this.labels.working;
          return this.labels[this.voiceState === "off" ? "listening" : this.voiceState];
        }
        setCaption(text2) {
          this.caption = text2.trim();
          this.textEl.textContent = this.caption;
          this.textEl.lang = DEVANAGARI.test(this.caption) ? "hi" : "";
        }
        render() {
          const el = this.el;
          el.dataset.v = this.voiceState;
          el.classList.toggle("working", this.working);
          el.classList.toggle("cap", !!this.caption);
          this.stateEl.textContent = this.stateLabel();
          const accent = this.working ? "var(--c)" : this.voiceState === "speaking" ? "var(--c)" : this.voiceState === "thinking" ? "#a78bfa" : "#22c55e";
          el.style.setProperty("--s", accent);
          this.measure();
        }
        toggleOpen(force) {
          const open = force ?? !this.el.classList.contains("open");
          this.el.classList.toggle("open", open);
          this.moreBtn.setAttribute("aria-expanded", String(open));
          this.setMoreIcon();
          this.measure();
        }
        setMoreIcon() {
          const open = this.el.classList.contains("open");
          this.moreBtn.innerHTML = open ? ICON.less : ICON.more;
          this.moreBtn.setAttribute("aria-label", open ? this.labels.collapse : this.labels.expand);
          this.moreBtn.title = open ? this.labels.collapse : this.labels.expand;
        }
        /** Centred spots need their own width to centre on (no transform: that carries the drag). */
        measure() {
          requestAnimationFrame(() => this.el.style.setProperty("--w", `${this.el.offsetWidth}px`));
        }
        place(a, remember2) {
          this.anchor = a;
          if (remember2) {
            this.home = a;
            saveAnchor(a);
          }
          this.el.dataset.a = a;
          this.measure();
        }
        announce(text2) {
          this.live.textContent = "";
          setTimeout(() => this.live.textContent = text2, 50);
        }
        /** Drag by the orb or the empty parts of the island; a tap (under 6px of movement) does nothing. */
        dragging() {
          const el = this.el;
          let start = null;
          let moved = false;
          el.addEventListener("pointerdown", (e) => {
            if (e.target.closest("button") || e.button !== 0) return;
            start = { x: e.clientX, y: e.clientY, id: e.pointerId };
            moved = false;
          });
          el.addEventListener("pointermove", (e) => {
            if (!start || e.pointerId !== start.id) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (!moved && Math.hypot(dx, dy) < 6) return;
            if (!moved) {
              moved = true;
              el.setPointerCapture(e.pointerId);
              el.classList.add("dragging");
            }
            el.style.setProperty("--dx", `${dx}px`);
            el.style.setProperty("--dy", `${dy}px`);
          });
          const end = (e) => {
            if (!start || e.pointerId !== start.id) return;
            start = null;
            if (!moved) return;
            const r = el.getBoundingClientRect();
            el.classList.remove("dragging");
            el.style.setProperty("--dx", "0px");
            el.style.setProperty("--dy", "0px");
            this.place(nearestAnchor(r.left + r.width / 2, r.top + r.height / 2, innerWidth, innerHeight), true);
          };
          el.addEventListener("pointerup", end);
          el.addEventListener("pointercancel", end);
        }
      };
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/overlay.ts
  function coord(v, size) {
    if (typeof v === "string" && v.trim().endsWith("%")) return parseFloat(v) / 100 * size;
    const n = typeof v === "number" ? v : parseFloat(v);
    if (!Number.isFinite(n)) return size / 2;
    return n < 0 ? size + n : n;
  }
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
  var DEFAULT_OVERLAY_LABELS, CURSOR_KEY, CURSOR_KEEP_MS, CSS2, CURSOR_SVG, reducedMotion, sleep3, WebActionOverlay;
  var init_overlay = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/overlay.ts"() {
      "use strict";
      init_island();
      DEFAULT_OVERLAY_LABELS = {
        guiding: "Assistant is guiding you",
        present: "Assistant is with you",
        finding: "Finding \u201C{name}\u201D\u2026",
        stop: "Stop",
        carryOn: "Carry on?",
        waiting: "Go ahead, I'll wait",
        yes: "Yes",
        confirm: "Press Yes to go ahead: \u201C{name}\u201D"
      };
      CURSOR_KEY = "voxio:cursor";
      CURSOR_KEEP_MS = 6e4;
      CSS2 = `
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
.glow{position:fixed;inset:0;opacity:0;transition:opacity .4s,box-shadow .4s;box-shadow:inset 0 0 0 2px var(--s),inset 0 0 28px color-mix(in srgb,var(--s) 45%,transparent)}
.glow.on{opacity:.55}
.glow.on.active{opacity:1;animation:breathe 2s ease-in-out infinite}
@keyframes breathe{50%{box-shadow:inset 0 0 0 3px var(--s),inset 0 0 44px color-mix(in srgb,var(--s) 60%,transparent)}}
.bar.glowpill:not(.active){opacity:0;pointer-events:none}
@keyframes pulse{50%{opacity:.35}}
.text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;border:0;border-radius:999px;padding:6px 14px;cursor:pointer;background:var(--c);color:#fff;flex:none}
button.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
button:focus-visible{outline:2px solid var(--c);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.cursor,.bar,.ring,.glow{transition:none}.ripple,.dot,.glow.on.active{animation:none}}
` + ISLAND_CSS;
      CURSOR_SVG = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="var(--cc)" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
      reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      sleep3 = (ms) => new Promise((r) => setTimeout(r, ms));
      WebActionOverlay = class {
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
          /** Extra cursors for side-by-side actions (a parallel group). */
          this.lanes = [];
          /** The island, when `indicator` is "island" (the bar is then unused). */
          this.island = null;
          this.labels = { ...DEFAULT_OVERLAY_LABELS, ...options.labels };
          this.host = document.createElement("voxio-overlay");
          this.host.setAttribute("data-voxio-ignore", "");
          this.root = this.host.attachShadow({ mode: "open" });
          const style = document.createElement("style");
          style.textContent = CSS2;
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
          this.bar.append(dot, this.textEl);
          const indicator = options.indicator ?? "pill";
          if (indicator === "island") {
            this.island = new Island({ ...options.island, anchor: options.position ?? "bottom" });
            this.island.onStop = () => onStop();
            this.bar.style.display = "none";
          } else if (options.position === "top") this.bar.classList.add("top");
          if (indicator === "glow") this.bar.classList.add("glowpill");
          if (indicator === "none") this.bar.style.display = "none";
          this.glowEl = indicator === "glow" ? document.createElement("div") : null;
          if (this.glowEl) this.glowEl.className = "glow";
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
            const same2 = Array.from(document.querySelectorAll("a,button,[role=button],[role=link],[role=tab]")).find(
              (el) => labelOf(el) === saved.label && el.getBoundingClientRect().width > 0
            );
            if (same2) {
              const r = same2.getBoundingClientRect();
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
          this.working = on;
          if (this.asking) return;
          if (!on && !this.onCall) this.hideCursor();
          else if (!on && this.options.cursorRest === "home" && this.cursorAt) this.goHome();
          this.cursorEl.classList.toggle("parked", !on);
          this.island?.busy(on);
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
          await sleep3(glide ? 650 : 100);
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
          this.glowEl?.classList.toggle("on", active || this.onCall);
          this.glowEl?.classList.toggle("active", active);
          this.bar.classList.toggle("on", active || this.onCall);
          this.bar.classList.toggle("active", active);
          this.bar.classList.toggle("idle", !active);
          this.bar.dataset.state = active ? "guiding" : this.onCall ? "present" : "off";
          this.textEl.textContent = active ? this.labels.guiding : this.labels.present;
          this.island?.show(active || this.onCall);
          if (active) this.showButtons(false);
        }
        /** The bar says what is slow to appear. */
        finding(name) {
          if (this.asking) return;
          if (!this.working) return;
          this.textEl.textContent = name ? this.labels.finding.replace("{name}", name) : this.labels.guiding;
          if (name) this.island?.finding(this.labels.finding.replace("{name}", name));
        }
        /** Moves the cursor to the element (a glide, or a jump with reduced motion), then pauses briefly. */
        async point(el) {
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
          await sleep3(glide ? 650 : 100);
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
          const follow2 = () => {
            if (!this.ringTarget) return;
            const r = rectOnPage(this.ringTarget);
            const pad = 4;
            Object.assign(this.ringEl.style, {
              left: `${r.left - pad}px`,
              top: `${r.top - pad}px`,
              width: `${r.width + pad * 2}px`,
              height: `${r.height + pad * 2}px`
            });
            this.frame = typeof requestAnimationFrame === "function" ? requestAnimationFrame(follow2) : 0;
          };
          if (this.frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.frame);
          follow2();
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
        ask(text2) {
          if (this.asking) return new Promise(() => {
          });
          if (this.island) {
            const island = this.island;
            return new Promise((resolve) => {
              this.asking = (answer) => {
                this.asking = null;
                island.answer(answer === "carry");
                resolve(answer);
              };
              void island.ask(text2 ?? this.labels.carryOn).then((yes) => this.asking?.(yes ? "carry" : "stop"));
            });
          }
          this.bar.classList.add("on", "active");
          this.bar.classList.remove("idle");
          this.paint("asking");
          this.glowEl?.classList.add("on", "active");
          this.textEl.textContent = text2 ?? this.labels.carryOn;
          this.showButtons(true);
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
        }
        /** Her words as she says them (`final` once the sentence is done), shown on the island. */
        say(text2, final) {
          this.island?.say(text2, final);
        }
        /** Loudness 0–1 for the island's orb. */
        level(v) {
          this.island?.level(v);
        }
        /** The step the agent is on, or that it finished / failed. */
        step(text2, status = "now") {
          this.island?.step(text2, status);
        }
        /** The mic is muted (shown on the island's mute button). */
        muted(on) {
          this.island?.muted(on);
        }
        /** Called when the visitor presses the island's mute button. */
        set onMute(fn) {
          if (this.island) this.island.onMute = fn;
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
          this.bar.querySelectorAll("button").forEach((b) => b.remove());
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
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/runner.ts
  function injectHighlightCss() {
    if (cssInjected || typeof document === "undefined") return;
    cssInjected = true;
    const style = document.createElement("style");
    style.setAttribute("data-voxio", "web-actions");
    style.textContent = HIGHLIGHT_CSS;
    document.head.appendChild(style);
  }
  function safeClosest(el, selector) {
    try {
      return !!el.closest(selector);
    } catch {
      return false;
    }
  }
  function stepLabel(a) {
    const t = (a.target ?? "").toString().trim().slice(0, 60);
    const q = t ? `\u201C${t}\u201D` : "";
    switch (a.action) {
      case "navigate":
        return `Opening ${q || (a.url ?? "").toString().replace(/^https?:\/\/[^/]+/, "") || "the page"}`;
      case "click":
        return `Pressing ${q || "it"}`;
      case "fill_field":
      case "type":
        return `Filling ${q || "a field"}`;
      case "select_option":
      case "select":
        return `Choosing ${q || "an option"}`;
      case "scroll_to":
      case "scroll":
        return q ? `Scrolling to ${q}` : "Scrolling";
      case "open_menu":
        return "Opening the menu";
      case "highlight":
        return q ? `Showing ${q}` : "";
      case "group": {
        const n = Array.isArray(a.actions) ? a.actions.length : 0;
        return n ? `Doing ${n} steps` : "";
      }
      default:
        return "";
    }
  }
  var SILENCE_MS, YIELD_MS, INPUT_EVENTS, PARALLEL, GUARDED_EVENTS, NO_SPEECH_MS, STALE_SPEECH_MS, MAX_HOLD_MS, FIND_MS, SLOW_FIND_MS, SETTLE_QUIET_MS, MAX_SETTLE_MS, WebActionRunner, wait, cssInjected;
  var init_runner = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/runner.ts"() {
      "use strict";
      init_handlers();
      init_overlay();
      SILENCE_MS = 320;
      YIELD_MS = 1500;
      INPUT_EVENTS = { pointerdown: "click", wheel: "scroll", keydown: "key", touchstart: "touch" };
      PARALLEL = /* @__PURE__ */ new Set(["fill_field", "highlight", "focus"]);
      GUARDED_EVENTS = ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "dblclick", "contextmenu", "keydown", "keypress", "touchstart", "touchmove", "wheel"];
      NO_SPEECH_MS = 1200;
      STALE_SPEECH_MS = 1e3;
      MAX_HOLD_MS = 4e3;
      FIND_MS = 4e3;
      SLOW_FIND_MS = 8e3;
      SETTLE_QUIET_MS = 300;
      MAX_SETTLE_MS = 2e3;
      WebActionRunner = class {
        /**
         * @param options The session's `webActions` options.
         * @param sendAck Sends acks and pending messages to the agent.
         * @param onResult Told about every finished action (the session emits `webActionResult`).
         */
        constructor(options, sendAck, onResult, pageLoad, onStopped) {
          this.options = options;
          this.sendAck = sendAck;
          this.onResult = onResult;
          this.pageLoad = pageLoad;
          this.onStopped = onStopped;
          this.queue = [];
          this.turn = null;
          this.running = false;
          this.heardSpeech = false;
          this.lastLoud = -Infinity;
          this.holdTimer = null;
          this.disposed = false;
          this.lastPath = typeof location !== "undefined" ? location.pathname : "";
          this.overlay = null;
          /** The action running now. */
          this.current = null;
          /** An action already acked as `stopped`; its late result is dropped. */
          this.stoppedId = null;
          /** The visitor took over by hand; nothing new runs until they answer "Carry on?". */
          this.paused = false;
          this.yieldTimer = null;
          /** When the current wait began (for `maxWaitMs`). */
          this.yieldSince = 0;
          this.currentAction = null;
          /** The element the agent is using (its last target), kept while it has actions in hand. */
          this.target = null;
          this.visibilityCheck = null;
          this.onUserInput = (e) => this.userInput(e);
          /** Set by the session while it can hear the agent's audio level. */
          this.metered = false;
          this.onGuard = (e) => this.guard(e);
          this.handlers = {
            ...builtInHandlers,
            navigate: navigateHandler(options.allowedOrigins),
            ...options.handlers
          };
          this.handlers.group ??= (a, ctx) => this.runGroup(a, ctx);
          injectHighlightCss();
          if (options.overlay !== false && typeof document !== "undefined" && typeof document.documentElement?.attachShadow === "function") {
            try {
              this.overlay = new WebActionOverlay(
                {
                  cursor: options.cursor,
                  labels: options.labels,
                  color: options.color,
                  cursorColor: options.cursorColor,
                  indicator: options.indicator,
                  position: options.position,
                  island: options.island,
                  stateColors: options.stateColors,
                  lockWhileWorking: this.inputOptions.mode === "isolated" && !!this.inputOptions.fullControl,
                  cursorHome: options.cursorHome,
                  cursorRest: options.cursorRest
                },
                () => this.stop()
              );
            } catch {
              this.overlay = null;
            }
          }
          if (typeof window !== "undefined") {
            for (const type of ["wheel", "pointerdown", "keydown", "touchstart"]) {
              window.addEventListener(type, this.onUserInput, { capture: true, passive: true });
            }
            if (this.inputOptions.mode === "isolated") {
              for (const type of GUARDED_EVENTS) window.addEventListener(type, this.onGuard, { capture: true, passive: false });
            }
          }
        }
        static {
          this.llm = "WebActionRunner: runs the agent's page actions (click, fill_field, focus, scroll_to, highlight, navigate, custom) in order, timed to the pause after the agent's words, and acks each with a WebActionResult. push(msg), tick(now, agentLoud), clear(), stop() (visitor's Stop: acks the running one `stopped`), dispose(). Shows WebActionOverlay (cursor, ring, Stop bar) and pauses with 'Carry on?' when the visitor scrolls, clicks or types (isTrusted only). Created by VoxioSession. Related: runAction (one action), builtInHandlers, SnapshotWatcher (tells the agent what is on the page).";
        }
        /**
         * `"isolated"`: while the agent works, the visitor's clicks, taps and keys on the element it is using are
         * cancelled before the page sees them; with `fullControl`, every input is (Esc stops the agent instead).
         * The agent's own clicks and typing aren't `isTrusted`, so they go through.
         */
        guard(e) {
          const working = this.queue.length > 0 || this.running && this.current !== this.stoppedId;
          if (!e.isTrusted || this.disposed || !working) return;
          if (this.overlay?.contains(e)) return;
          const full = !!this.inputOptions.fullControl;
          if (full && e.type === "keydown" && e.key === "Escape") {
            this.stop();
            return;
          }
          const focusedOnTarget = e.type === "keydown" && !!this.target && document.activeElement instanceof Element && this.target.contains(document.activeElement);
          if (full || this.isOnTarget(e) || focusedOnTarget) {
            if (e.cancelable) e.preventDefault();
            e.stopImmediatePropagation();
          }
        }
        /**
         * The visitor pressed Stop: drops what is queued, tells the agent the running action was
         * `stopped`, and hides the overlay.
         */
        stop() {
          this.queue = [];
          this.clearHold();
          this.clearYield();
          this.paused = false;
          if (this.current && this.current !== this.stoppedId) {
            this.stoppedId = this.current;
            this.sendAck({ type: "web_action_ack", id: this.current, status: "error", reason: "stopped" });
          }
          this.overlay?.busy(false);
          this.onStopped?.();
        }
        /**
         * A real scroll, click, tap or key press while the agent has actions in hand. By default (`"wait"`)
         * the agent steps back: queued actions wait ("Go ahead, I'll wait") and carry on by themselves once the
         * visitor has been still for a moment; a running action finishes. Nothing is stopped: a stray click
         * shouldn't end the conversation, and Stop is always on the bar. `"ask"` pauses and asks "Carry on?".
         * Only `isTrusted` events count: the clicks and input events actions dispatch don't.
         */
        userInput(e) {
          if (!e.isTrusted || !this.overlay || this.disposed) return;
          if (!this.queue.length && !this.running) return;
          if (this.overlay.contains(e)) return;
          const opts = this.inputOptions;
          const kind = INPUT_EVENTS[e.type];
          if (!kind || opts.events && !opts.events.includes(kind)) return;
          if (opts.ignoreInside && e.target instanceof Element && safeClosest(e.target, opts.ignoreInside)) return;
          const onTarget = this.isOnTarget(e);
          let mode = opts.mode ?? "wait";
          if (opts.decide) {
            try {
              mode = opts.decide(e, {
                kind,
                running: this.running ? this.currentAction : null,
                queued: this.queue.length,
                onTarget,
                targetVisible: this.targetVisible()
              }) ?? mode;
            } catch {
            }
          }
          if (mode === "isolated") return;
          if (mode === "focused" || mode === "hard-focused") {
            if (onTarget && kind !== "scroll") mode = "ask";
            else if (mode === "focused" && kind === "scroll") return this.checkVisibleAfterScroll(opts);
            else return;
          }
          if (mode === "ignore") return;
          if (mode === "stop") return this.stop();
          if (mode === "wait") return this.yieldTo(opts);
          if (this.paused) return;
          this.paused = true;
          this.clearHold();
          void this.overlay.ask().then((answer) => {
            if (answer === "stop") return this.stop();
            this.paused = false;
            this.overlay?.busy(this.queue.length > 0 || this.running);
            if (this.queue.length && !this.running) void this.drain();
          });
        }
        /** True when the input landed on or inside the element the agent is using. */
        isOnTarget(e) {
          const t = this.target;
          if (!t || !t.isConnected) return false;
          const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
          return path.includes(t) || e.target instanceof Node && t.contains(e.target);
        }
        /** The agent's element is at least partly on screen (true when there is none to lose). */
        targetVisible() {
          const t = this.target;
          if (!t || !t.isConnected || typeof innerHeight !== "number") return true;
          const r = t.getBoundingClientRect();
          if (!r.width && !r.height) return true;
          return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
        }
        /**
         * `"focused"`: a scroll only matters once it has moved the agent's element fully off screen; checked
         * just after it lands. Off screen, the agent waits (until it is back or the visitor is still).
         */
        checkVisibleAfterScroll(opts) {
          if (this.visibilityCheck) clearTimeout(this.visibilityCheck);
          this.visibilityCheck = setTimeout(() => {
            this.visibilityCheck = null;
            if (this.disposed || !this.queue.length && !this.running) return;
            if (!this.targetVisible()) this.yieldTo(opts);
            else if (this.yieldTimer) this.resumeNow();
          }, 120);
        }
        /** Ends a wait at once (the element came back into view). */
        resumeNow() {
          if (this.yieldTimer) clearTimeout(this.yieldTimer);
          this.yieldTimer = null;
          this.paused = false;
          this.overlay?.waiting(false);
          this.overlay?.busy(this.queue.length > 0 || this.running);
          if (this.queue.length && !this.running) void this.drain();
        }
        /**
         * `group`: the agent's several actions behind one marker. In order by default ("batch"): each still shown
         * with the cursor, with no words between them. With `parallel`, runs of fills, focuses and highlights go
         * side by side, each with its own cursor; clicks and navigates always run alone, in order. A navigate
         * that leaves the page ends the group. One result for all: ok, or the first failure with a `detail`
         * naming every item that failed (the others did run).
         */
        async runGroup(a, ctx) {
          const items = (Array.isArray(a.actions) ? a.actions : []).filter(
            (x) => !!x && typeof x === "object" && typeof x.action === "string" && x.action !== "group"
          );
          if (!items.length) return { status: "error", reason: "not_found", detail: "empty group" };
          const results = items.map(() => null);
          let i = 0;
          while (i < items.length) {
            if (ctx.actionId && this.stoppedId === ctx.actionId) break;
            if (a.parallel && PARALLEL.has(items[i].action)) {
              let j = i;
              while (j < items.length && PARALLEL.has(items[j].action)) j++;
              const batch = items.slice(i, j);
              const out = await Promise.all(
                batch.map((item, k) => runAction(item, k === 0 ? ctx : { ...ctx, show: this.laneShow(k) }, this.handlers))
              );
              out.forEach((r, k) => results[i + k] = r);
              this.overlay?.clearLanes();
              i = j;
            } else {
              const r = await runAction(items[i], ctx, this.handlers);
              results[i] = r;
              i++;
              if (r.navigating) break;
            }
          }
          const navigating = results.some((r) => r?.navigating);
          const name = (x) => `${x.action} '${x.target ?? x.url ?? ""}'`;
          const failed = results.flatMap((r, k) => r && r.status !== "ok" ? [{ r, k }] : []);
          const skipped = results.flatMap((r, k) => r ? [] : [k]);
          if (!failed.length && !skipped.length) return navigating ? { status: "ok", navigating: true } : { status: "ok" };
          const first = failed[0];
          const detail = [
            ...failed.map(({ r, k }) => `#${k + 1} ${name(items[k])} failed: ${r.reason ?? r.status}`),
            ...skipped.length ? [`not run: ${skipped.map((k) => `#${k + 1} ${name(items[k])}`).join(", ")}`] : []
          ].join("; ");
          if (!first) return { status: "ok", detail, ...navigating ? { navigating: true } : {} };
          return {
            status: "error",
            reason: first.r.reason ?? "not_found",
            ...first.r.candidates ? { candidates: first.r.candidates } : {},
            detail,
            ...navigating ? { navigating: true } : {}
          };
        }
        /** `show` for the k-th side-by-side action: its own cursor glides there. */
        laneShow(k) {
          return async (el) => {
            try {
              this.options.onTarget?.(el);
            } catch {
            }
            await this.overlay?.pointLane(k, el);
          };
        }
        /** `onUserInput` as options (a bare mode is `{ mode }`). */
        get inputOptions() {
          const o = this.options.onUserInput;
          return typeof o === "string" ? { mode: o } : o ?? {};
        }
        /**
         * Holds queued actions while the visitor is busy; each new input restarts the wait, up to `maxWaitMs`
         * from the first one.
         */
        yieldTo(opts) {
          const now = Date.now();
          if (!this.yieldTimer) this.yieldSince = now;
          this.paused = true;
          this.clearHold();
          this.overlay?.waiting(true);
          if (this.yieldTimer) clearTimeout(this.yieldTimer);
          let wait2 = Math.max(0, opts.waitMs ?? YIELD_MS);
          if (typeof opts.maxWaitMs === "number") wait2 = Math.max(0, Math.min(wait2, this.yieldSince + opts.maxWaitMs - now));
          this.yieldTimer = setTimeout(() => {
            this.yieldTimer = null;
            this.resumeNow();
          }, wait2);
        }
        clearYield() {
          if (this.yieldTimer) clearTimeout(this.yieldTimer);
          this.yieldTimer = null;
          this.overlay?.waiting(false);
        }
        /** True when actions wait for the agent's words (needs the audio level). */
        get timed() {
          return this.options.timing !== "immediate" && this.metered;
        }
        /** Queues an action. A new turn id drops what is left of the previous turn. */
        push(msg, now = performance.now()) {
          if (this.disposed) return;
          const turn = typeof msg.turn_id === "number" ? msg.turn_id : 0;
          if (this.turn !== null && turn !== this.turn) this.queue = [];
          this.turn = turn;
          if (now - this.lastLoud > STALE_SPEECH_MS) this.heardSpeech = false;
          this.queue.push({ msg, at: now });
          this.overlay?.busy(true);
          if (!this.timed) {
            void this.drain();
            return;
          }
          this.armHold();
        }
        /** Called with the agent's audio level on every meter tick. */
        tick(now, agentLoud) {
          if (agentLoud) {
            this.heardSpeech = true;
            this.lastLoud = now;
            return;
          }
          const head = this.queue[0];
          if (!head || this.running || this.paused) return;
          const quiet = now - this.lastLoud;
          const ready = this.heardSpeech ? quiet > SILENCE_MS : now - head.at > NO_SPEECH_MS && quiet > SILENCE_MS;
          if (ready) void this.drain();
        }
        /** The call is live: the overlay keeps a calm "with you" bar between actions. */
        present(on) {
          if (!this.disposed) this.overlay?.present(on);
        }
        /** The call's state, for the island ("listening", "speaking", …). */
        voice(state) {
          if (this.disposed) return;
          this.overlay?.voice(state === "listening" || state === "speaking" || state === "connecting" ? state : "off");
        }
        /** Her words as they stream in, for the island's caption. */
        say(text2, final) {
          if (!this.disposed) this.overlay?.say(text2, final);
        }
        /** Loudness 0–1 (hers while she speaks, the visitor's otherwise), for the island's orb. */
        level(v) {
          if (!this.disposed) this.overlay?.level(v);
        }
        /** The mic's mute state, and what the island's mute button does. */
        muted(on) {
          if (!this.disposed) this.overlay?.muted(on);
        }
        set onMute(fn) {
          if (this.overlay) this.overlay.onMute = fn;
        }
        /** Barge-in or a new reply: forget queued actions (the agent has already abandoned them). */
        clear() {
          this.queue = [];
          this.clearHold();
          this.clearYield();
          this.paused = false;
          if (!this.running) this.overlay?.busy(false);
        }
        /** Stops for good: clears the queue and ignores later pushes and results. */
        dispose() {
          this.disposed = true;
          if (this.visibilityCheck) clearTimeout(this.visibilityCheck);
          if (typeof window !== "undefined") {
            for (const type of GUARDED_EVENTS) window.removeEventListener(type, this.onGuard, { capture: true });
          }
          this.clear();
          if (typeof window !== "undefined") {
            for (const type of ["wheel", "pointerdown", "keydown", "touchstart"]) {
              window.removeEventListener(type, this.onUserInput, { capture: true });
            }
          }
          this.overlay?.dispose();
          this.overlay = null;
        }
        /** Runs the next action after MAX_HOLD_MS even if the audio never goes quiet. */
        armHold() {
          if (this.holdTimer) return;
          this.holdTimer = setTimeout(() => {
            this.holdTimer = null;
            if (this.queue.length && !this.running && !this.paused) void this.drain();
          }, MAX_HOLD_MS);
        }
        /** Cancels the hold timer. */
        clearHold() {
          if (this.holdTimer) clearTimeout(this.holdTimer);
          this.holdTimer = null;
        }
        /** Runs the next queued action (after the page settles), acks it, and moves on. */
        async drain() {
          if (this.running || this.paused) return;
          const next = this.queue.shift();
          if (!next) return;
          this.clearHold();
          this.running = true;
          this.heardSpeech = false;
          const { msg } = next;
          this.current = msg.id;
          this.currentAction = msg.action;
          const overlay = this.overlay;
          const limitMs = typeof msg.action.timeout === "number" && msg.action.timeout > 0 ? msg.action.timeout * 1e3 : Infinity;
          const root = this.resolveRoot();
          let result = { status: "error", reason: "not_found" };
          const stepText = stepLabel(msg.action);
          if (stepText) overlay?.step(stepText, "now");
          if (root) {
            await this.settle(root, Math.min(MAX_SETTLE_MS, limitMs / 2));
            result = await runAction(
              msg.action,
              {
                root,
                findTimeoutMs: Math.min(FIND_MS, limitMs),
                slowFindTimeoutMs: Math.min(SLOW_FIND_MS, limitMs),
                onSlow: () => {
                  overlay?.finding(msg.action.target);
                  this.sendAck({ type: "web_action_pending", id: msg.id });
                },
                actionId: msg.id,
                show: async (el, ms) => {
                  this.target = el;
                  try {
                    this.options.onTarget?.(el);
                  } catch {
                  }
                  if (!overlay) return;
                  overlay.ring(el, ms);
                  await overlay.point(el);
                },
                ripple: overlay ? () => overlay.ripple() : void 0,
                expectPageLoad: this.pageLoad ? () => this.pageLoad(msg.id) : void 0,
                gate: this.options.gate,
                confirm: overlay ? (name) => overlay.confirm(name) : void 0
              },
              this.handlers
            );
          }
          if (stepText) overlay?.step(stepText, result.status === "ok" ? "done" : "failed");
          if (typeof location !== "undefined") this.lastPath = location.pathname;
          this.running = false;
          this.current = null;
          if (this.disposed) return;
          if (this.stoppedId === msg.id) {
            this.stoppedId = null;
            return;
          }
          overlay?.finding(void 0);
          if (!this.queue.length && !result.navigating) overlay?.busy(false);
          if (result.navigating) {
            const { navigating: _, ...rest } = result;
            this.sendAck({ type: "navigating", id: msg.id });
            this.onResult?.(msg, rest.status, rest);
            return;
          }
          this.sendAck({ type: "web_action_ack", id: msg.id, ...result });
          this.onResult?.(msg, result.status, result);
          if (!this.queue.length || this.paused) return;
          if (this.timed) this.armHold();
          else void this.drain();
        }
        /**
         * After a page load or a route change, wait for the page to finish loading and stop changing
         * (300 ms without DOM changes) before searching, so a half-rendered page isn't read as "missing".
         */
        async settle(root, capMs) {
          if (typeof document === "undefined" || typeof location === "undefined") return;
          const loading = document.readyState !== "complete";
          if (!loading && location.pathname === this.lastPath) return;
          const deadline = Date.now() + capMs;
          while (document.readyState !== "complete" && Date.now() < deadline) await wait(50);
          if (typeof MutationObserver === "undefined") return;
          let lastChange = Date.now();
          const observer = new MutationObserver(() => lastChange = Date.now());
          observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
          try {
            while (Date.now() - lastChange < SETTLE_QUIET_MS && Date.now() < deadline) await wait(50);
          } finally {
            observer.disconnect();
          }
        }
        /** The element to search in: the option (or its function's result), else document.body. */
        resolveRoot() {
          const root = this.options.root;
          if (typeof root === "function") return root();
          return root ?? (typeof document !== "undefined" ? document.body : null);
        }
      };
      wait = (ms) => new Promise((r) => setTimeout(r, ms));
      cssInjected = false;
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/snapshot.ts
  function pageText(root, labels) {
    const out = [];
    let size = 0;
    let heading = "";
    const tidy = (s) => s.replace(/\s+/g, " ").trim();
    for (const el of Array.from(root.querySelectorAll(`h1,h2,h3,h4,h5,h6,summary,${TEXT}`))) {
      if (!visible(el) || excluded(el) || hiddenFromEyes(el) || el.closest(CHROME)) continue;
      if (/^H[1-6]$/.test(el.tagName) || el.tagName === "SUMMARY") {
        heading = tidy(el.textContent ?? "").slice(0, 80);
        continue;
      }
      if (el.parentElement?.closest(TEXT)) continue;
      if (el.querySelector("input,select,textarea,[contenteditable]")) continue;
      const text2 = tidy(
        el.tagName === "TR" ? Array.from(el.querySelectorAll("th,td")).map((c) => tidy(c.textContent ?? "")).filter(Boolean).join(" | ") : el.textContent ?? ""
      ).slice(0, MAX_LINE_CHARS);
      if (!text2 || labels.has(text2)) continue;
      if (size + text2.length > MAX_TEXT_CHARS) break;
      out.push(heading ? { text: text2, within: heading } : { text: text2 });
      size += text2.length;
    }
    return out;
  }
  function roleOf(el) {
    const role = el.getAttribute("role");
    if (role) return role;
    const tag = el.tagName.toLowerCase();
    if (tag === "a") return "link";
    if (tag === "button" || tag === "summary") return "button";
    if (tag === "select") return "select";
    if (/^h[1-6]$/.test(tag)) return "heading";
    if (el instanceof HTMLInputElement) {
      if (el.type === "checkbox" || el.type === "radio") return el.type;
      if (el.type === "submit" || el.type === "button") return "button";
      return "input";
    }
    if (tag === "textarea" || el.hasAttribute("contenteditable")) return "input";
    return tag;
  }
  function withinOf(el) {
    const region = el.parentElement?.closest(REGION2);
    if (!region) return void 0;
    const heading = Array.from(region.querySelectorAll(HEADING)).find((h) => h !== el && !h.contains(el));
    const name = heading ? safeName(heading) : "";
    return name ? name.slice(0, 60) : void 0;
  }
  function near(el) {
    const view = el.ownerDocument.defaultView;
    const r = el.getBoundingClientRect?.();
    if (!view || !r || r.width === 0 && r.height === 0 && r.top === 0) return true;
    const h = view.innerHeight || 800;
    return r.bottom > -h && r.top < h * 2;
  }
  function pageUrl(loc) {
    const route = /^#!?\//.test(loc.hash) ? loc.hash.replace(/^#!?/, "").split("?")[0].split("#")[0] : "";
    const path = route || loc.pathname;
    const kept = new URLSearchParams();
    new URLSearchParams(loc.search).forEach((value, key) => {
      if (SECRET_KEYS.test(key) || SECRET_VALUE.test(value)) return;
      kept.append(key, value.slice(0, 60));
    });
    const query = kept.toString();
    return query ? `${path}?${query}` : path;
  }
  function hiddenFromEyes(el) {
    const view = el.ownerDocument.defaultView;
    const style = view?.getComputedStyle?.(el);
    if (style && (style.opacity === "0" || (style.clip === "rect(0px, 0px, 0px, 0px)" || style.clipPath === "inset(50%)"))) return true;
    const r = el.getBoundingClientRect?.();
    if (!r || r.width === 0 && r.height === 0 && r.top === 0 && r.left === 0) return false;
    return r.width < 2 || r.height < 2;
  }
  function pageFacts(doc) {
    const meta = (sel) => doc.querySelector(sel)?.content;
    const site = {
      name: short(meta('meta[property="og:site_name"]') ?? meta('meta[name="application-name"]'), 60) || void 0,
      description: short(meta('meta[name="description"]') ?? meta('meta[property="og:description"]'), 160) || void 0,
      lang: short(doc.documentElement.getAttribute("lang"), 10) || void 0
    };
    const has = (sel) => {
      try {
        return !!doc.querySelector(sel);
      } catch {
        return false;
      }
    };
    const landmarks = [
      ["header", "header,[role=banner]"],
      ["nav", "nav,[role=navigation]"],
      ["main", "main,[role=main]"],
      ["search", "[role=search],input[type=search],form[action*=search]"],
      ["form", "form"],
      ["footer", "footer,[role=contentinfo]"]
    ].filter(([, sel]) => has(sel)).map(([name]) => name);
    const crumbRoot = doc.querySelector('[aria-label*="breadcrumb" i],nav.breadcrumb,.breadcrumb,.breadcrumbs,[itemtype*="BreadcrumbList"]');
    const breadcrumbs = crumbRoot ? Array.from(crumbRoot.querySelectorAll("a,li,span[itemprop=name]")).map((e) => short(e.textContent, 40)).filter(Boolean).filter((t2, i, a) => a.indexOf(t2) === i).slice(0, 6) : [];
    const types = /* @__PURE__ */ new Set();
    doc.querySelectorAll("[itemtype]").forEach((e) => types.add((e.getAttribute("itemtype") ?? "").split("/").pop() ?? ""));
    doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
      try {
        const walk = (v) => {
          if (Array.isArray(v)) v.forEach(walk);
          else if (v && typeof v === "object") {
            const t2 = v["@type"];
            (Array.isArray(t2) ? t2 : [t2]).forEach((x) => typeof x === "string" && types.add(x));
            const g = v["@graph"];
            if (g) walk(g);
          }
        };
        walk(JSON.parse(s.textContent ?? "null"));
      } catch {
      }
    });
    const out = {};
    if (site.name || site.description || site.lang) out.site = site;
    if (landmarks.length) out.landmarks = landmarks;
    if (breadcrumbs.length) out.breadcrumbs = breadcrumbs;
    const t = [...types].filter(Boolean).slice(0, 6);
    if (t.length) out.types = t;
    return out;
  }
  function takeSnapshot(root) {
    const doc = root.ownerDocument;
    const items = [];
    const seen = /* @__PURE__ */ new Set();
    let truncated = false;
    for (const el of Array.from(root.querySelectorAll(`${INTERACTIVE},h1,h2,h3`))) {
      if (el instanceof HTMLLabelElement) continue;
      if (!visible(el) || excluded(el) || !near(el) || hiddenFromEyes(el)) continue;
      const label3 = safeName(el);
      if (!label3) continue;
      const item = { label: label3, role: roleOf(el) };
      if (item.role !== "heading") {
        const within = withinOf(el);
        if (within && within !== label3) item.within = within;
      }
      const key = `${item.role}|${item.label}|${item.within ?? ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (items.length >= MAX_ITEMS) {
        truncated = true;
        break;
      }
      items.push(item);
    }
    const location2 = doc.defaultView?.location;
    const snapshot = {
      type: "page_snapshot",
      url: location2 ? pageUrl(location2) : "",
      ...location2?.origin && location2.origin !== "null" ? { origin: location2.origin } : {},
      title: doc.title,
      items,
      truncated,
      ...pageFacts(doc)
    };
    while (snapshot.items.length && JSON.stringify(snapshot).length > MAX_BYTES) {
      snapshot.items.pop();
      snapshot.truncated = true;
    }
    const text2 = pageText(root, new Set(items.map((i) => i.label)));
    if (text2.length) snapshot.text = text2;
    return snapshot;
  }
  var MAX_ITEMS, MAX_BYTES, MIN_GAP_MS, DEBOUNCE_MS, MAX_WAIT_MS, TEXT, CHROME, MAX_TEXT_CHARS, MAX_LINE_CHARS, REGION2, HEADING, SECRET_KEYS, SECRET_VALUE, short, SnapshotWatcher;
  var init_snapshot = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/snapshot.ts"() {
      "use strict";
      init_locate();
      MAX_ITEMS = 150;
      MAX_BYTES = 6e3;
      MIN_GAP_MS = 1e3;
      DEBOUNCE_MS = 1e3;
      MAX_WAIT_MS = 3e3;
      TEXT = "p,li,tr,dd,dt,caption,blockquote,figcaption,[role=status],[role=alert]";
      CHROME = "header,nav,footer,[role=banner],[role=navigation],[role=contentinfo],[role=menu],[role=menubar]";
      MAX_TEXT_CHARS = 4e3;
      MAX_LINE_CHARS = 300;
      REGION2 = "form,fieldset,dialog,[role=dialog],article,section,li,tr,[class*=card]";
      HEADING = "h1,h2,h3,h4,h5,h6,legend,caption,[role=heading]";
      SECRET_KEYS = /^(flow|key|api_?key|token|access_token|auth|session|sid|sessionid|jsessionid|phpsessid|code|state|otp|password|pass|signature|sig|gclid|fbclid|msclkid|dclid|yclid|mc_cid|mc_eid|_ga|_gl|ref|referrer|utm_.*)$/i;
      SECRET_VALUE = /^(?=.{24,})[A-Za-z0-9_\-.=+/]+$/;
      short = (s, n) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
      SnapshotWatcher = class {
        /**
         * @param root Returns the element to snapshot (null skips).
         * @param send Sends the snapshot; returns false when the channel isn't open (it is retried later).
         */
        constructor(root, send) {
          this.root = root;
          this.send = send;
          this.last = "";
          this.lastSentAt = -Infinity;
          this.timer = null;
          this.timerAt = 0;
          this.firstChangeAt = null;
          this.observer = null;
          this.active = false;
          this.patched = [];
          this.onPop = () => this.schedule(0);
        }
        static {
          this.llm = "SnapshotWatcher: sends takeSnapshot() to the agent on connect, after each action, on URL change and when the DOM settles (1 s debounce, 3 s cap, at most once a second, only when changed). start(), notify(), stop(). Created by VoxioSession when webActions.snapshot is on. Related: takeSnapshot, WebActionRunner.";
        }
        /** Starts watching and sends the first snapshot. Called again on reconnect: re-sends the page. */
        start() {
          if (typeof window === "undefined") return;
          if (this.active) {
            this.last = "";
            this.schedule(0);
            return;
          }
          this.active = true;
          this.patchHistory();
          window.addEventListener("popstate", this.onPop);
          const root = this.root();
          if (root && typeof MutationObserver !== "undefined") {
            this.observer = new MutationObserver(() => this.schedule(DEBOUNCE_MS));
            this.observer.observe(root, {
              subtree: true,
              childList: true,
              characterData: true,
              attributes: true,
              attributeFilter: ["hidden", "aria-hidden", "disabled", "aria-label", "style", "class"]
            });
          }
          this.flush();
        }
        /** Something happened (an action finished): look again soon. */
        notify() {
          if (this.active) this.schedule(0);
        }
        /** Stops watching, cancels any planned send and restores the history methods. */
        stop() {
          if (!this.active) return;
          this.active = false;
          if (this.timer) clearTimeout(this.timer);
          this.timer = null;
          this.firstChangeAt = null;
          this.observer?.disconnect();
          this.observer = null;
          window.removeEventListener("popstate", this.onPop);
          this.unpatchHistory();
          this.last = "";
        }
        /**
         * Debounced, but a busy page can't push a send back forever: an earlier send already planned is
         * kept, and nothing waits more than 3 s after the first change.
         */
        schedule(delay) {
          if (!this.active) return;
          const now = Date.now();
          this.firstChangeAt ??= now;
          const at = Math.max(Math.min(now + delay, this.firstChangeAt + MAX_WAIT_MS), this.lastSentAt + MIN_GAP_MS);
          if (this.timer && this.timerAt <= at) return;
          if (this.timer) clearTimeout(this.timer);
          this.timerAt = at;
          this.timer = setTimeout(() => {
            this.timer = null;
            this.firstChangeAt = null;
            this.flush();
          }, at - now);
        }
        /** Takes a snapshot and sends it if it differs from the last one sent. */
        flush() {
          const root = this.root();
          if (!this.active || !root) return;
          const snapshot = takeSnapshot(root);
          const key = JSON.stringify(snapshot);
          if (key === this.last) return;
          if (this.send(snapshot)) {
            this.last = key;
            this.lastSentAt = Date.now();
          }
        }
        // Sites patch these too. Ours always calls the one it replaced, and is only taken out if it is
        // still the one installed; otherwise it stays in place and does nothing.
        /** Wraps pushState/replaceState so a route change triggers a snapshot. */
        patchHistory() {
          for (const method of ["pushState", "replaceState"]) {
            const original = history[method];
            const changed = () => {
              if (this.active) this.schedule(0);
            };
            const ours = function(...args) {
              const result = original.apply(this, args);
              changed();
              return result;
            };
            history[method] = ours;
            this.patched.push({ method, original, ours });
          }
        }
        /** Puts the original history methods back, if no one patched over ours. */
        unpatchHistory() {
          for (const { method, original, ours } of this.patched) {
            if (history[method] === ours) history[method] = original;
          }
          this.patched.length = 0;
        }
      };
      takeSnapshot.llm = "takeSnapshot(root): lists visible buttons, links, fields and headings near the viewport as {label, role, within?}, with the path and title; labels only (never typed values), skipping excluded elements. Related: SnapshotWatcher (sends it), safeName, excluded.";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/maphash.ts
  function mask(text2) {
    let t = ` ${text2.toLowerCase()} `;
    for (const [re, to] of MASKS) t = t.replace(re, to);
    return t.replace(/(#(?:money|date|time|id|n))(?:\s*(?:[-–—,\/]|to|and|or)?\s*\1)+/g, "$1").replace(/[^\p{L}\p{N}#\s]/gu, " ").replace(/\s+/g, " ").trim();
  }
  function fnv(s, seed) {
    let h = seed;
    for (let i = 0; i < s.length; i++) {
      h ^= BigInt(s.charCodeAt(i));
      h = h * P & M64;
    }
    return h;
  }
  function hash(parts) {
    const s = typeof parts === "string" ? parts : JSON.stringify(parts);
    return fnv(s, 0xcbf29ce484222325n).toString(16).padStart(16, "0") + fnv(s, 0x84222325cbf29ce4n).toString(16).padStart(16, "0");
  }
  function sectionHash(s) {
    return hash([
      s.headingPath.map(mask),
      mask(s.heading),
      s.state.map(mask),
      [...new Set(s.actions.map(mask))].sort(),
      [...new Set(s.docs.map(mask))].sort(),
      [...new Set(s.lines.map(labelLine).filter(Boolean))]
    ]);
  }
  var MASKS, TOKEN, P, M64, labelLine, pageHash;
  var init_maphash = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/maphash.ts"() {
      "use strict";
      MASKS = [
        // ₹1,85,000 · Rs. 500/- · INR 2.5 lakh · $29/mo · 1.5 crore · 500 rupees
        [/(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp|aed)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:\/-|lakhs?|lacs?|crores?|cr\b|k\b|m\b))?(?:\s?\/\s?-)?/gi, " #money "],
        [/\b\d[\d,]*(?:\.\d+)?\s?(?:\/-|rupees|lakhs?|lacs?|crores?)/gi, " #money "],
        // 10 Nov 2026 · Nov 10, 2026 · 10/11/2026 · 2026-11-10 · 2026-27 (session) · 10th November
        [/\b\d{4}-\d{2}-\d{2}(?:[t ]\d{2}:\d{2}(?::\d{2})?(?:z|[+-]\d{2}:?\d{2})?)?\b/gi, " #date "],
        [/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g, " #date "],
        [/\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?(?:,?\s+\d{4})?\b/gi, " #date "],
        [/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b/gi, " #date "],
        [/\b(?:19|20)\d{2}\s?[-–\/]\s?(?:\d{2}|\d{4})\b/g, " #date "],
        [/\b(?:19|20)\d{2}\b/g, " #date "],
        // 14:35 · 6:10 am · 2h 15m · 45 mins
        [/\b\d{1,2}:\d{2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.|hrs?)?\b/gi, " #time "],
        [/\b\d{1,2}\s?(?:am|pm|a\.m\.|p\.m\.)/gi, " #time "],
        [/\b\d+\s?(?:h|hr|hrs|hours?)\s?\d*\s?(?:m|min|mins|minutes?)?\b/gi, " #time "],
        [/\b\d+\s?(?:m|min|mins|minutes?|sec|secs|seconds?)\b/gi, " #time "],
        // UUIDs, hex ids, long digit runs (PNR, order no., phone), codes like AB12345
        [/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, " #id "],
        [/\b[0-9a-f]{12,}\b/gi, " #id "],
        [/\+?\d[\d\s-]{7,}\d/g, " #id "],
        [/\b[a-z]{1,4}\d{4,}[a-z0-9]*\b/gi, " #id "],
        [/\b\d{5,}\b/g, " #id "],
        // 4.5% · 23 seats · in stock: 4 · any other number
        [/\b\d+(?:[.,]\d+)?\s?%/g, " #n "],
        [/\b\d+(?:[.,]\d+)*\b/g, " #n "]
      ];
      TOKEN = /#(?:money|date|time|id|n)/;
      P = 0x100000001b3n;
      M64 = (1n << 64n) - 1n;
      labelLine = (line) => {
        const m = mask(line);
        return TOKEN.test(m) && m.split(" ").length <= 12 ? m : null;
      };
      pageHash = (sections) => hash(sections.map(sectionHash));
    }
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/sitemap.ts
  function optedOut(doc) {
    const voxio = doc.querySelector('meta[name="voxio"]')?.content ?? "";
    const robots = doc.querySelector('meta[name="robots"]')?.content ?? "";
    return /nomap/i.test(voxio) || /\bno(ai|imageai)\b/i.test(robots);
  }
  function samePath(href, loc) {
    try {
      const u = new URL(href, loc.href);
      if (u.origin !== loc.origin) return null;
      return u.pathname;
    } catch {
      return null;
    }
  }
  function observe(doc) {
    const loc = doc.defaultView.location;
    const root = doc.querySelector("main,[role=main]") ?? doc.body;
    const elements = [];
    const fingerprint = /* @__PURE__ */ new Set();
    const links = /* @__PURE__ */ new Map();
    let loggedIn = false;
    for (const el of Array.from(root.querySelectorAll(ELEMENTS))) {
      if (!visible(el) || excluded(el) || hiddenFromEyes(el) || el.type === "hidden") continue;
      const name = label2(el);
      if (LOGGED_IN.test(norm(name))) loggedIn = true;
      if (!name || PERSONAL.test(name)) continue;
      const role = roleOf2(el);
      const inChrome = !!el.closest(CHROME2);
      if (!inChrome) fingerprint.add(fingerprintOf(role, name));
      if (elements.length < 120 && !inChrome) {
        const card = el.closest("article,section,li,tr,[role=dialog]")?.querySelector("h1,h2,h3,h4");
        const within = card && card !== el ? label2(card) : "";
        elements.push({ role, label: name, ...within && !PERSONAL.test(within) ? { within } : {} });
      }
      if (el instanceof HTMLAnchorElement && !inChrome && links.size < 80) {
        const to = samePath(el.getAttribute("href") ?? "", loc);
        if (to && !links.has(to)) links.set(to, name);
      }
    }
    if (!loggedIn) loggedIn = Array.from(doc.querySelectorAll("a,button")).some((el) => LOGGED_IN.test(norm(label2(el))));
    const forms = Array.from(root.querySelectorAll("form")).slice(0, 5).map((form) => ({
      name: label2(form) || (form.querySelector("h1,h2,h3,legend")?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80),
      fields: Array.from(form.querySelectorAll("input,select,textarea")).filter((f) => !excluded(f) && f.type !== "hidden").slice(0, 30).map((f) => ({ label: label2(f), kind: f.type || f.tagName.toLowerCase(), required: f.required })).filter((f) => f.label && !PERSONAL.test(f.label))
    }));
    const path = pageUrl(loc).split("?")[0] || "/";
    const title = PERSONAL.test(doc.title) ? "" : doc.title.slice(0, 120);
    const print = [...fingerprint].slice(0, 200);
    return {
      path,
      title,
      fingerprint: print,
      elements,
      forms,
      links: [...links].map(([to, l]) => ({ label: l, to })),
      loggedIn,
      hash: hashOf(path + "\n" + print.join("\n"))
    };
  }
  function navIndex(doc, cap = 600) {
    const loc = doc.defaultView.location;
    const out = /* @__PURE__ */ new Map();
    const sections = [
      ["nav", "nav,[role=navigation]"],
      ["header", "header,[role=banner]"],
      ["footer", "footer,[role=contentinfo]"]
    ];
    for (const [section, sel] of sections) {
      for (const box of Array.from(doc.querySelectorAll(sel))) {
        for (const a of Array.from(box.querySelectorAll("a[href]"))) {
          if (out.size >= cap) return [...out.values()];
          const path = samePath(a.getAttribute("href") ?? "", loc);
          const name = (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
          if (!path || !name || PERSONAL.test(name)) continue;
          const key = `${path}|${name}`;
          if (!out.has(key)) out.set(key, { label: name, path, section });
        }
      }
    }
    return [...out.values()];
  }
  function hashOf(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  function siteMapUrl(url) {
    const u = url ?? "https://voxio.in/api/site-map";
    try {
      const p = new URL(u);
      const ours = p.protocol === "https:" && (p.hostname === "voxio.in" || p.hostname.endsWith(".voxio.in"));
      const local = p.protocol === "http:" && (p.hostname === "localhost" || p.hostname === "127.0.0.1");
      return ours || local ? p.href : null;
    } catch {
      return null;
    }
  }
  function pageShape(doc) {
    const root = doc.querySelector("main,[role=main]") ?? doc.body;
    if (!root) return [];
    const out = [];
    const path = [];
    let cur = null;
    const open = (heading, level, state) => {
      while (path.length && path[path.length - 1].level >= level) path.pop();
      cur = { headingPath: path.map((p) => p.text), heading, state, actions: [], docs: [], lines: [] };
      out.push(cur);
      if (heading) path.push({ level, text: heading });
    };
    const stateOf = (el) => {
      const s = [];
      const panel = el.closest("[role=tabpanel]");
      if (panel) {
        const by = panel.getAttribute("aria-labelledby");
        const tab = by ? doc.getElementById(by) : panel.id ? doc.querySelector(`[aria-controls="${CSS.escape(panel.id)}"]`) : null;
        if (tab) s.push(label2(tab));
      }
      const det = el.closest("details");
      if (det && !el.closest("summary")) {
        const sum = det.querySelector("summary");
        if (sum) s.push(label2(sum));
      }
      return s.filter(Boolean);
    };
    for (const el of Array.from(root.querySelectorAll(`${HEADING2},${LINE},${BUTTON}`))) {
      if (el.closest(CHROME2) || excluded(el) || hiddenFromEyes(el)) continue;
      if (el.matches(HEADING2)) {
        const level = Number(el.getAttribute("aria-level")) || Number(el.tagName.slice(1)) || 2;
        const text3 = label2(el);
        if (text3) open(text3, level, stateOf(el));
        continue;
      }
      if (!cur) open("", 1, stateOf(el));
      const c = cur;
      if (el.matches(BUTTON)) {
        const name = label2(el);
        const href = el.getAttribute("href") ?? "";
        if (/\.(pdf|docx?|xlsx?|pptx?)(\?|$)/i.test(href)) c.docs.push(name);
        else if (name && (el.tagName !== "A" || ACTION_LINK.test(name))) c.actions.push(name);
        continue;
      }
      if (el.querySelector(LINE)) continue;
      const text2 = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
      if (text2) c.lines.push(text2);
    }
    return out.filter((s) => s.heading || s.lines.length || s.actions.length);
  }
  function pageStructureHash(doc) {
    const s = pageShape(doc);
    return s.length ? pageHash(s) : null;
  }
  function mapPageKey(href) {
    const u = new URL(href);
    u.hash = "";
    for (const k of Array.from(u.searchParams.keys())) if (/^(utm_\w+|fbclid|gclid|gbraid|wbraid|msclkid|_ga|_gl|yclid|igshid|mc_[ce]id)$/i.test(k)) u.searchParams.delete(k);
    u.pathname = u.pathname.replace(/\/(index|default)\.(html?|php|aspx?)$/i, "/");
    if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "");
    const kept = Array.from(u.searchParams).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    u.search = kept.length ? "?" + new URLSearchParams(kept).toString() : "";
    return u.toString();
  }
  var PERSONAL, CHROME2, LOGGED_IN, ELEMENTS, roleOf2, label2, fingerprintOf, SiteMapReporter, HEADING2, LINE, BUTTON, ACTION_LINK, MapChangeWatcher;
  var init_sitemap = __esm({
    "../../voice-bot-sdk/packages/client/src/web-actions/sitemap.ts"() {
      "use strict";
      init_locate();
      init_snapshot();
      init_maphash();
      PERSONAL = /[\w.+-]+@[\w-]+\.[\w.]+|\d[\d\s-]{5,}\d|\b(hi|hello|welcome|namaste),?\s+\p{Lu}/iu;
      CHROME2 = "nav,header,footer,aside,[role=navigation],[role=banner],[role=contentinfo],[role=complementary]";
      LOGGED_IN = /\b(log ?out|sign ?out|my account|my profile|dashboard)\b|लॉग ?आउट/;
      ELEMENTS = "a[href],button,input,select,textarea,[role=button],[role=link],[role=tab],h1,h2,h3,summary";
      roleOf2 = (el) => {
        const t = el.tagName.toLowerCase();
        return el.getAttribute("role") ?? (t === "a" ? "link" : /^h\d$/.test(t) ? "heading" : t === "input" ? el.type || "textbox" : t);
      };
      label2 = (el) => nameOf(el).replace(/\s+/g, " ").trim().slice(0, 80);
      fingerprintOf = (role, text2) => `${role}|${norm(text2).replace(/\d+/g, "#").replace(/#( #)+/g, "#")}`;
      SiteMapReporter = class {
        constructor(url, flowKey, doc = document, post = (url2, body) => {
          void fetch(url2, { method: "POST", body, keepalive: true, credentials: "omit", headers: { "content-type": "text/plain" } }).catch(() => {
          });
        }, settleMs = 1500) {
          this.url = url;
          this.flowKey = flowKey;
          this.doc = doc;
          this.post = post;
          this.settleMs = settleMs;
          this.sent = /* @__PURE__ */ new Set();
          this.navSent = false;
          this.timer = null;
        }
        /** The page may have changed: report it once it has been still for a moment. */
        seen() {
          if (this.timer) clearTimeout(this.timer);
          this.timer = setTimeout(() => this.flush(), this.settleMs);
        }
        flush() {
          this.timer = null;
          try {
            if (optedOut(this.doc)) return;
            const page = observe(this.doc);
            if (this.sent.has(page.hash) || !page.fingerprint.length && !page.elements.length) return;
            this.sent.add(page.hash);
            const body = { flow: this.flowKey, page };
            if (!this.navSent) {
              body.nav = navIndex(this.doc);
              this.navSent = true;
            }
            let text2 = JSON.stringify(body);
            if (text2.length > 6e4) text2 = JSON.stringify({ flow: this.flowKey, page: { ...page, elements: page.elements.slice(0, 40) } });
            this.post(this.url, text2);
          } catch {
          }
        }
        stop() {
          if (this.timer) clearTimeout(this.timer);
          this.timer = null;
        }
      };
      HEADING2 = "h1,h2,h3,h4,h5,h6,[role=heading]";
      LINE = "p,li,dt,dd,tr,caption,figcaption,blockquote,label,summary,[role=row]";
      BUTTON = "button,[role=button],input[type=submit],input[type=button],a[href]";
      ACTION_LINK = /^(book|apply|register|enrol|enroll|sign ?up|subscribe|buy|add to|order|pay|donate|download|request|schedule|get (?:a )?quote|contact|enquire|inquire|start|try|join|check|track|submit)\b/i;
      MapChangeWatcher = class {
        constructor(url, flowKey, map, doc = document, post = (url2, body) => {
          void fetch(url2, { method: "POST", body, keepalive: true, credentials: "omit", headers: { "content-type": "text/plain" } }).catch(() => {
          });
        }) {
          this.url = url;
          this.flowKey = flowKey;
          this.map = map;
          this.doc = doc;
          this.post = post;
          this.reported = /* @__PURE__ */ new Set();
        }
        /** Returns what it did, for tests and the log: "same" | "changed" | "skipped". */
        check() {
          try {
            if (optedOut(this.doc)) return "skipped";
            const key = mapPageKey(this.doc.defaultView.location.href);
            if (this.reported.has(key)) return "skipped";
            if (Array.from(this.doc.querySelectorAll("a,button")).some((el) => LOGGED_IN.test(norm(label2(el))))) return "skipped";
            const now = pageStructureHash(this.doc);
            if (!now) return "skipped";
            const known = this.map.pages[key];
            if (known === now) return "same";
            this.reported.add(key);
            this.post(this.url, JSON.stringify({ flow: this.flowKey, url: key, mapVersion: this.map.mapVersion, oldHash: known ?? "0".repeat(32), newHash: now }));
            return "changed";
          } catch {
            return "skipped";
          }
        }
      };
    }
  });

  // ../../voice-bot-sdk/packages/client/src/session.ts
  function cleanAgentText(text2, streaming = false) {
    const clean = text2.replace(/<\|[\w-]*\|>/g, "");
    return streaming ? clean.replace(/<(\|[\w-]*\|?)?$/, "") : clean;
  }
  function readIceCache(baseUrl) {
    try {
      if (typeof sessionStorage === "undefined") return null;
      const hit = JSON.parse(sessionStorage.getItem(ICE_CACHE_KEY + baseUrl) ?? "null");
      if (!hit || !Array.isArray(hit.servers) || Date.now() - hit.at > ICE_CACHE_MS) return null;
      return hit.servers;
    } catch {
      return null;
    }
  }
  function writeIceCache(baseUrl, servers) {
    try {
      if (typeof sessionStorage !== "undefined") sessionStorage.setItem(ICE_CACHE_KEY + baseUrl, JSON.stringify({ at: Date.now(), servers }));
    } catch {
    }
  }
  function uuid() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      return (c === "x" ? r : r & 3 | 8).toString(16);
    });
  }
  function pagePath() {
    return typeof location === "undefined" ? void 0 : location.pathname;
  }
  function createSession(options) {
    return new VoxioSession(options);
  }
  function blankVideoTrack() {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const capture = canvas.captureStream;
    if (typeof capture !== "function") return null;
    canvas.getContext("2d")?.fillRect(0, 0, 2, 2);
    return capture.call(canvas, 1).getVideoTracks()[0] ?? null;
  }
  var DEFAULT_BASE_URL, DATA_CHANNEL_LABEL, END_FLUSH_MS, END_FLUSH_MARGIN_MS, SPEAKING_HANGOVER_MS, STABLE_MS, DISCONNECT_GRACE_MS, num, ICE_SETTLE_MS, ICE_RELAY_GRACE_MS, ICE_CACHE_MS, ICE_CACHE_KEY, sleep4, VoxioSession;
  var init_session = __esm({
    "../../voice-bot-sdk/packages/client/src/session.ts"() {
      "use strict";
      init_auth();
      init_emitter();
      init_endpoints();
      init_errors();
      init_logger();
      init_meter();
      init_resume();
      init_handlers();
      init_runner();
      init_overlay();
      init_snapshot();
      init_sitemap();
      DEFAULT_BASE_URL = ENVIRONMENTS.standard.voice;
      DATA_CHANNEL_LABEL = "web_actions";
      END_FLUSH_MS = 500;
      END_FLUSH_MARGIN_MS = 100;
      SPEAKING_HANGOVER_MS = 400;
      STABLE_MS = 1e4;
      DISCONNECT_GRACE_MS = 5e3;
      num = (v) => typeof v === "number" ? v : void 0;
      ICE_SETTLE_MS = 300;
      ICE_RELAY_GRACE_MS = 1e3;
      ICE_CACHE_MS = 10 * 60 * 1e3;
      ICE_CACHE_KEY = "voxio:ice:";
      sleep4 = (ms) => new Promise((r) => setTimeout(r, ms));
      VoxioSession = class extends Emitter {
        /** @param options At least `flowKey`. Throws for an endpoint outside voxio.in. */
        constructor(options) {
          super();
          this._state = "idle";
          this._muted = false;
          this.pc = null;
          this.channel = null;
          this.mic = null;
          this.audioEl = null;
          this.runner = null;
          this.snapshot = null;
          this.siteMap = null;
          this.mapWatch = null;
          /** Bumped on stop/restart so callbacks from an old connection are ignored. */
          this.generation = 0;
          this.retries = 0;
          this.startedAt = 0;
          this.agentQuietSince = 0;
          this.stableTimer = null;
          this.disconnectTimer = null;
          this.destroyed = false;
          this.reply = null;
          this.replyRaw = "";
          this._requiredInput = "user_input";
          /** Single-use token from the latest offer answer; sent to rejoin this call. */
          this.resumeToken = null;
          /** The resume-timeout in effect (the server's answer, else the option); undefined = the default. */
          this.resumeTimeoutS = void 0;
          this.onPageHide = null;
          this.options = options;
          this.voiceUrl = resolveEndpoint("voice", options, options.baseUrl);
          if (options.debug !== void 0) setDebug(options.debug);
          this._sessionId = options.sessionId ?? uuid();
          this.env = {
            createAudioElement: () => {
              const el = new Audio();
              el.autoplay = true;
              return el;
            },
            ...options.env
          };
          this.meter = new LevelMeter(this.env.createAudioContext);
        }
        static {
          this.llm = "VoxioSession: one browser voice call with a flow's agent over WebRTC. new VoxioSession({flowKey, environment?, media?, webActions?}) or createSession(). Methods: start() (from a click), stop(), destroy(), mute(), setMicrophone(id), sendText(text), sendAgentInput(obj). Getters: state, muted, sessionId, requiredInput, localStream. Events: state, reply, agent, inputRequest, level, mute, agentAudio, agentVideo, webAction, webActionResult, message, ended, error. Related: <voxio-agent> widget and useVoxioSession (wrap it), WebActionRunner (runs page actions), Voxio (server SDK).";
        }
        /** Current state; changes are also sent as the `state` event. */
        get state() {
          return this._state;
        }
        /** Whether the microphone is muted. */
        get muted() {
          return this._muted;
        }
        /** This call's id (yours if you passed `sessionId`); look it up later with the server SDK. */
        get sessionId() {
          return this._sessionId;
        }
        /** The input key the agent last asked for (`user_input` until it says otherwise). */
        get requiredInput() {
          return this._requiredInput;
        }
        /** The visitor's microphone (and camera, if on) while a call is live. */
        get localStream() {
          return this.mic;
        }
        /**
         * The saved state for a live call this browser can still rejoin (a page load or drop, within its timeout), or null.
         * The widget uses it to reconnect automatically on the next page.
         */
        static pendingResume(options) {
          if (options.resume === false || !options.flowKey) return null;
          try {
            return loadResume(options.flowKey, resolveEndpoint("voice", options, options.baseUrl), Date.now(), false);
          } catch {
            return null;
          }
        }
        /**
         * An ended conversation this browser can still continue (within its `resumeTimeout`), or null.
         * Use it to offer "Continue your last conversation"; `start()` continues it.
         */
        static canContinue(options) {
          if (options.resume === false || !options.flowKey) return null;
          try {
            return loadResume(options.flowKey, resolveEndpoint("voice", options, options.baseUrl), Date.now(), true);
          } catch {
            return null;
          }
        }
        /** Forgets any saved conversation, so the next `start()` begins a new one. */
        static forgetConversation() {
          clearResume();
        }
        /** Puts back what the last field the agent filled held before (up to 10 back). False when nothing to undo. */
        undoLastFill() {
          return undoLastFill();
        }
        /** Opens the microphone and connects. Call it from a click or tap. */
        async start() {
          if (this.destroyed) throw new Error("This session was destroyed.");
          if (this._state !== "idle" && this._state !== "ended" && this._state !== "error") return;
          if (!hasAuth(this.options)) {
            return this.fail(new VoxioError("auth", "A flowKey is required."));
          }
          if (this._state !== "idle" && !this.options.sessionId) this._sessionId = uuid();
          const generation = ++this.generation;
          this.retries = 0;
          this.resumeToken = null;
          this._requiredInput = "user_input";
          this.setState("connecting");
          this.setupRunner();
          const unsupported = this.checkSupport();
          if (unsupported) return this.fail(unsupported);
          try {
            this.mic = await this.openMedia();
          } catch (err) {
            if (generation === this.generation) this.fail(mediaError(err));
            return;
          }
          if (generation !== this.generation) {
            this.stopTracks();
            return;
          }
          this.applyMute();
          this.meter.attach("user", this.mic);
          this.startedAt = Date.now();
          await this.connect(generation);
        }
        /** Hangs up and releases the microphone. The session can be started again. */
        async stop() {
          if (this._state === "idle" || this._state === "ended" || this._state === "error") return;
          this.end("user");
        }
        /** Stops the session for good and drops every listener. */
        destroy() {
          if (this.destroyed) return;
          if (this._state !== "idle" && this._state !== "ended" && this._state !== "error") this.end("user");
          this.destroyed = true;
          if (this.onPageHide) window.removeEventListener("pagehide", this.onPageHide);
          this.onPageHide = null;
          this.meter.close();
          this.runner?.dispose();
          this.runner = null;
          this.snapshot?.stop();
          this.snapshot = null;
          this.siteMap?.stop();
          this.siteMap = null;
          this.mapWatch = null;
          if (this.audioEl) {
            this.audioEl.srcObject = null;
            this.audioEl = null;
          }
          this.removeAllListeners();
        }
        /** Mutes (or unmutes with `false`) the microphone without ending the call. Emits `mute`. */
        mute(muted = true) {
          if (this._muted === muted) return;
          this._muted = muted;
          this.applyMute();
          this.emit("mute", muted);
        }
        /** Switches to another microphone without dropping the call. */
        async setMicrophone(deviceId) {
          this.options.microphone = deviceId;
          if (!this.mic) return;
          const next = await this.getUserMedia({ audio: this.audioConstraints() });
          const track = next.getAudioTracks()[0];
          if (!track) return;
          const sender = this.pc?.getSenders().find((s) => s.track?.kind === "audio");
          await sender?.replaceTrack(track);
          this.mic.getAudioTracks().forEach((t) => {
            t.stop();
            this.mic?.removeTrack(t);
          });
          this.mic.addTrack(track);
          this.applyMute();
          this.meter.attach("user", this.mic);
        }
        /**
         * Types a message to the agent during a call, as if the visitor had said it.
         * Returns false when the call isn't connected.
         */
        sendText(text2) {
          const sent = this.sendAgentInput({ [this._requiredInput]: text2 });
          if (sent) this.closeReply(true);
          return sent;
        }
        /**
         * Sends `{ agent: input }` to the flow as-is, for input nodes that expect
         * other keys than `user_input`. Returns false when the call isn't connected.
         */
        sendAgentInput(input) {
          return this.send({ agent: input });
        }
        // ---------------------------------------------------------------- internals
        /** Why this browser/page can't make a call (HTTPS, WebRTC, mic API), or null when it can. */
        checkSupport() {
          if (typeof window !== "undefined" && window.isSecureContext === false) {
            return new VoxioError("insecure-context", "Voice needs the page to be served over HTTPS.");
          }
          const hasRtc = this.env.RTCPeerConnection ?? (typeof RTCPeerConnection !== "undefined" ? RTCPeerConnection : void 0);
          const hasMedia = this.env.getUserMedia ?? (typeof navigator !== "undefined" ? navigator.mediaDevices?.getUserMedia : void 0);
          if (!hasRtc || !hasMedia) return new VoxioError("unsupported", "This browser does not support voice calls.");
          return null;
        }
        /** Microphone settings: echo cancellation, noise suppression, auto gain, chosen device. */
        audioConstraints() {
          return {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            ...this.options.microphone ? { deviceId: { exact: this.options.microphone } } : {}
          };
        }
        /** getUserMedia, or the test environment's fake. */
        getUserMedia(constraints) {
          if (this.env.getUserMedia) return this.env.getUserMedia(constraints);
          return navigator.mediaDevices.getUserMedia(constraints);
        }
        /** Opens the mic (and camera if `media.camera`). */
        openMedia() {
          const media = this.options.media ?? {};
          return this.getUserMedia({
            audio: media.audio === false ? false : this.audioConstraints(),
            video: media.camera ? true : false
          });
        }
        /** Enables or disables the mic tracks to match `muted`. */
        applyMute() {
          this.mic?.getAudioTracks().forEach((t) => t.enabled = !this._muted);
        }
        /** Creates the web-action runner and page snapshot watcher for a new connection (unless web actions are off). */
        setupRunner() {
          this.runner?.dispose();
          this.runner = null;
          this.snapshot?.stop();
          this.snapshot = null;
          this.siteMap?.stop();
          this.siteMap = null;
          this.mapWatch = null;
          const opt = this.options.webActions;
          const config = typeof opt === "object" ? opt : { enabled: opt !== false };
          if (config.enabled === false) return;
          this.runner = new WebActionRunner(
            config,
            // Each ack and navigating message names the page the action ran on (path only), for the call's record.
            (ack) => this.send({ ...ack, page: pagePath() }),
            (msg, status, result) => {
              this.snapshot?.notify();
              this.emit("webActionResult", msg, status, result);
            },
            (actionId) => this.expectPageLoad(actionId),
            () => this.emit("webActionsStopped")
          );
          const runner = this.runner;
          runner.onMute = () => this.mute(!this._muted);
          runner.muted(this._muted);
          runner.voice(this._state);
          this.on("reply", (r) => {
            if (this.runner === runner) runner.say(r.text, r.final);
          });
          this.on("mute", (m) => {
            if (this.runner === runner) runner.muted(m);
          });
          if (config.snapshot !== false && typeof document !== "undefined") {
            const root = config.root;
            this.snapshot = new SnapshotWatcher(
              () => typeof root === "function" ? root() : root ?? document.body,
              (snapshot) => {
                const sent = this.send({
                  ...snapshot,
                  ...config.explore ? { explore: config.explore } : {},
                  ...config.siteKnowledge === false ? { knowledge: false } : {}
                });
                this.siteMap?.seen();
                this.mapWatch?.check();
                return sent;
              }
            );
            const url = config.siteMap === false ? null : siteMapUrl(typeof config.siteMap === "string" ? config.siteMap : void 0);
            if (url && this.options.flowKey) this.siteMap = new SiteMapReporter(url, this.options.flowKey);
            if (url && this.options.flowKey) {
              const flowKey = this.options.flowKey;
              void fetch(url.replace(/site-map$/, "site-knowledge"), {
                method: "POST",
                body: JSON.stringify({ flow: flowKey, hashes: true }),
                credentials: "omit",
                headers: { "content-type": "text/plain" }
              }).then((r) => r.ok ? r.json() : null).then((m) => {
                if (!m?.ok || !m.mapVersion || !this.siteMap) return;
                this.mapWatch = new MapChangeWatcher(url.replace(/site-map$/, "site-map-changed"), flowKey, { mapVersion: m.mapVersion, pages: m.pages ?? {} });
                this.mapWatch.check();
              }).catch(() => {
              });
            }
            if (url && this.options.flowKey && config.explore === "map") {
              void fetch(url.replace(/site-map$/, "site-knowledge"), {
                method: "POST",
                body: JSON.stringify({ flow: this.options.flowKey, prepare: true }),
                credentials: "omit",
                headers: { "content-type": "text/plain" }
              }).catch(() => {
              });
            }
          }
        }
        /** Negotiates, retrying network failures with backoff; gives up after the retry budget. */
        async connect(generation) {
          for (; ; ) {
            try {
              await this.negotiate(generation);
              return;
            } catch (err) {
              if (generation !== this.generation) return;
              this.closePeer();
              const error = err instanceof VoxioError ? err : new VoxioError("network", "Could not reach the voice server.");
              if (error.fatal || this.retries >= (this.options.maxRetries ?? 3)) {
                return this.fail(error);
              }
              const delay = (this.options.retryDelayMs ?? 1e3) * 2 ** this.retries;
              this.retries++;
              logger.debug(`connection failed, retry ${this.retries} in ${delay}ms`);
              await sleep4(delay);
              if (generation !== this.generation) return;
            }
          }
        }
        /** One connection attempt: ICE servers, peer connection, data channel, offer/answer with the voice server. */
        async negotiate(generation) {
          const auth = await authHeaders(this.options);
          const iceServers = await this.fetchIceServers(auth);
          if (generation !== this.generation) return;
          const Peer = this.env.RTCPeerConnection ?? RTCPeerConnection;
          const pc = new Peer({ iceServers });
          this.pc = pc;
          for (const track of this.mic.getTracks()) pc.addTrack(track, this.mic);
          if (this.wantsAgentVideo() && !this.mic.getVideoTracks().length) {
            const blank = (this.env.createBlankVideoTrack ?? blankVideoTrack)();
            if (blank) pc.addTrack(blank, this.mic);
            else logger.warn("could not create a video track; the avatar will not be shown");
          }
          const channel = pc.createDataChannel(DATA_CHANNEL_LABEL, { ordered: true });
          this.channel = channel;
          channel.onmessage = (e) => {
            if (generation === this.generation) this.onChannelMessage(e.data);
          };
          channel.onopen = () => {
            if (generation === this.generation) this.snapshot?.start();
          };
          pc.ontrack = (e) => {
            if (generation !== this.generation) return;
            const stream = e.streams[0] ?? new MediaStream([e.track]);
            if (e.track.kind === "audio") this.onAgentAudio(stream);
            else if (e.track.kind === "video") this.emit("agentVideo", stream);
          };
          pc.onconnectionstatechange = () => {
            if (generation === this.generation) this.onConnectionState(pc.connectionState, generation);
          };
          const iceReady = this.waitForIce(pc, iceServers);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          await iceReady;
          if (generation !== this.generation) return;
          const body = {
            sdp: pc.localDescription?.sdp,
            type: pc.localDescription?.type,
            session_id: this._sessionId
          };
          const resumeWith = this.options.resume === false ? null : this.resumeToken ?? (this.options.flowKey ? loadResume(this.options.flowKey, this.baseUrl)?.resume_token : null) ?? null;
          if (resumeWith) {
            body.resume = true;
            body.resume_token = resumeWith;
          }
          const timeout = this.options.resumeTimeout;
          if (timeout !== void 0) {
            if (typeof timeout !== "number" || !Number.isFinite(timeout) || timeout < 0 || timeout > RESUME_TIMEOUT_MAX_S) {
              throw new VoxioError("rejected", `resumeTimeout must be a number of seconds from 0 to ${RESUME_TIMEOUT_MAX_S} (1 day).`);
            }
          }
          if (this.options.customs || timeout !== void 0) {
            body.customs = {
              ...this.options.customs ?? {},
              ...timeout !== void 0 ? { "resume-timeout": timeout } : {}
            };
          }
          if (this.options.recording !== void 0) body.recording = this.options.recording;
          const participants = this.participantsGraph();
          if (participants) body.participants = participants;
          const fetchFn = this.env.fetch ?? fetch;
          let res;
          try {
            res = await fetchFn(`${this.baseUrl}/rtc/offer/audio`, {
              method: "POST",
              headers: { "Content-Type": "application/json", ...auth },
              body: JSON.stringify(body)
            });
          } catch {
            throw new VoxioError("network", "Could not reach the voice server.");
          }
          if (!res.ok) throw httpError(res.status, await serverError(res));
          const answer = await res.json();
          if (generation !== this.generation) return;
          if (typeof answer.session_id === "string" && answer.session_id) this._sessionId = answer.session_id;
          if (typeof answer.resume_timeout === "number") this.resumeTimeoutS = answer.resume_timeout;
          this.rememberResume(answer.resume_token);
          if (resumeWith) {
            if (answer.resumed === true) this.emit("resumed", { sessionId: this._sessionId });
            else this.emit("resumeFailed");
          }
          await pc.setRemoteDescription({ type: answer.type, sdp: answer.sdp });
        }
        /** Who sends what to whom: the explicit `participants`, or one built for avatar video. */
        participantsGraph() {
          if (this.options.participants) return this.options.participants;
          if (!this.options.media?.video) return void 0;
          return {
            ai_participant: "assistant",
            participants: [{ name: "user", connections: [{ name: "assistant", audio: true, video: true }] }]
          };
        }
        /** Mirrors the server's rule: some non-AI participant receives video from the AI participant. */
        /** True when the agent should send video (an avatar) to the visitor. */
        wantsAgentVideo() {
          const g = this.participantsGraph();
          if (!g?.ai_participant) return false;
          return (g.participants ?? []).some(
            (p) => p.name !== g.ai_participant && (p.connections ?? []).some((c) => c.name === g.ai_participant && c.video)
          );
        }
        /** The voice service origin. */
        get baseUrl() {
          return this.voiceUrl;
        }
        /**
         * STUN/TURN servers from the voice service; falls back to none after two tries. Kept for this tab
         * for a few minutes (`ICE_CACHE_MS`), so a call rejoining after a page load doesn't ask again.
         */
        async fetchIceServers(auth) {
          const cached = readIceCache(this.baseUrl);
          if (cached) return cached;
          const fetchFn = this.env.fetch ?? fetch;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await fetchFn(`${this.baseUrl}/rtc/ice-servers`, { headers: auth });
              if (res.ok) {
                const json = await res.json();
                const servers = json.ice_servers ?? [];
                if (servers.length) writeIceCache(this.baseUrl, servers);
                return servers;
              }
            } catch {
            }
            if (attempt === 0) await sleep4(500);
          }
          return [];
        }
        /**
         * Resolves once the offer has the candidates it needs: when gathering completes, or shortly
         * after the first relay (TURN) candidate (`ICE_SETTLE_MS`), or after the first public (STUN)
         * one: `ICE_SETTLE_MS` with no TURN server given, `ICE_RELAY_GRACE_MS` with one, to give the
         * relay a chance. Some STUN/TURN servers never answer, and waiting for "complete" then cost
         * the whole cap (5 s) on every connect. `iceGatheringTimeoutMs` stays the upper limit.
         */
        waitForIce(pc, iceServers = []) {
          if (pc.iceGatheringState === "complete") return Promise.resolve();
          const urls = iceServers.flatMap((s) => Array.isArray(s.urls) ? s.urls : [s.urls]);
          const turn = urls.some((u) => /^turns?:/i.test(u));
          return new Promise((resolve) => {
            let settle;
            let settleAt = Infinity;
            const done = () => {
              pc.removeEventListener("icegatheringstatechange", check);
              pc.removeEventListener("icecandidate", onCandidate);
              clearTimeout(timer);
              clearTimeout(settle);
              resolve();
            };
            const settleIn = (ms) => {
              if (Date.now() + ms >= settleAt) return;
              settleAt = Date.now() + ms;
              clearTimeout(settle);
              settle = setTimeout(done, ms);
            };
            const check = () => {
              if (pc.iceGatheringState === "complete") done();
            };
            const onCandidate = (e) => {
              if (!e.candidate) return done();
              const type = e.candidate.type ?? / typ (\w+)/.exec(e.candidate.candidate)?.[1];
              if (type === "relay") settleIn(ICE_SETTLE_MS);
              else if (type === "srflx") settleIn(turn ? ICE_RELAY_GRACE_MS : ICE_SETTLE_MS);
            };
            const timer = setTimeout(done, this.options.iceGatheringTimeoutMs ?? 5e3);
            pc.addEventListener("icegatheringstatechange", check);
            pc.addEventListener("icecandidate", onCandidate);
          });
        }
        /** Reacts to the peer connection: going live, a short disconnect grace, or a reconnect/fail. */
        onConnectionState(state, generation) {
          if (state === "connected") {
            this.clearTimer("disconnectTimer");
            if (this._state === "connecting") this.setState("listening");
            this.clearTimer("stableTimer");
            this.stableTimer = setTimeout(() => this.retries = 0, STABLE_MS);
            this.startMeter();
            return;
          }
          if (state === "disconnected") {
            this.clearTimer("disconnectTimer");
            this.disconnectTimer = setTimeout(() => {
              if (generation === this.generation && this.pc?.connectionState !== "connected") this.reconnect(generation);
            }, DISCONNECT_GRACE_MS);
            return;
          }
          if (state === "failed") this.reconnect(generation);
        }
        /** Drops the broken connection and connects again, keeping the session id. */
        reconnect(generation) {
          this.clearTimer("stableTimer");
          this.clearTimer("disconnectTimer");
          this.closePeer();
          this.runner?.clear();
          if (this.retries >= (this.options.maxRetries ?? 3)) {
            this.fail(new VoxioError("connection-lost", "The connection dropped."));
            return;
          }
          this.retries++;
          this.setState("connecting");
          void this.connect(generation);
        }
        /** Plays the agent's audio and measures its level. */
        onAgentAudio(stream) {
          if (!this.audioEl) this.audioEl = this.env.createAudioElement();
          this.audioEl.srcObject = stream;
          void this.audioEl.play?.()?.catch?.(() => {
          });
          this.meter.attach("agent", stream);
          if (this.runner) this.runner.metered = this.meter.active;
          this.emit("agentAudio", stream);
        }
        /** Starts level ticks: emits `level`, flips between speaking/listening, feeds the web-action runner. */
        startMeter() {
          if (this.runner) this.runner.metered = this.meter.active;
          this.meter.start((levels, now) => {
            this.emit("level", levels);
            this.runner?.level(this._state === "speaking" ? levels.agent : levels.user);
            const loud = levels.agent > SPEAKING_LEVEL;
            this.runner?.tick(now, loud);
            if (loud) {
              this.agentQuietSince = 0;
              if (this._state === "listening") this.setState("speaking");
            } else if (this._state === "speaking") {
              if (!this.agentQuietSince) this.agentQuietSince = now;
              else if (now - this.agentQuietSince > SPEAKING_HANGOVER_MS) this.setState("listening");
            }
          });
        }
        /** Parses a data channel message and routes it: agent packet, web action, error, transcript. */
        onChannelMessage(raw) {
          let msg;
          try {
            msg = typeof raw === "string" ? JSON.parse(raw) : raw;
          } catch {
            return;
          }
          if (!msg || typeof msg !== "object") return;
          if (msg.type === void 0 && msg.agent && typeof msg.agent === "object") {
            return this.onAgentPacket(msg.agent);
          }
          switch (msg.type) {
            case "web_action":
              return this.onWebAction(msg);
            case "hangup":
              this.end("remote");
              return;
            case "error":
              return this.onServerError(msg);
            default:
              this.emit("message", msg);
          }
        }
        /** Handles one agent packet: emits `agent`, builds the streaming `reply`, updates `requiredInput`. */
        onAgentPacket(p) {
          this.emit("agent", p);
          if (typeof p.chunk === "string") {
            if (!this.reply) {
              this.replyRaw = "";
              this.reply = { text: "", final: false, interrupted: false, node: typeof p.node === "string" ? p.node : void 0 };
            }
            this.replyRaw += p.chunk;
            this.reply = { ...this.reply, text: cleanAgentText(this.replyRaw, p.is_last !== true), final: p.is_last === true };
            this.emit("reply", this.reply);
            if (p.is_last === true) this.reply = null;
          }
          const out = p.out && typeof p.out === "object" ? p.out : void 0;
          const speak = typeof p.speak === "string" ? p.speak : typeof out?.speak === "string" ? out.speak : void 0;
          if (speak !== void 0 && typeof p.chunk !== "string") {
            this.closeReply(false);
            const text2 = cleanAgentText(speak).replace(/\s+/g, " ").trim();
            const node = typeof p.node === "string" ? p.node : void 0;
            if (text2) this.emit("reply", { text: text2, final: true, interrupted: false, node });
          }
          if (p.waiting_for_input === true) {
            this.closeReply(false);
            if (typeof p.required_variable === "string" && p.required_variable) this._requiredInput = p.required_variable;
            this.emit("inputRequest", { key: this._requiredInput });
          }
          if (p.prompt_tokens !== void 0 || p.completion_tokens !== void 0 || p.total_time !== void 0) {
            this.emit("usage", {
              promptTokens: num(p.prompt_tokens),
              completionTokens: num(p.completion_tokens),
              totalTime: num(p.total_time),
              raw: p
            });
          }
        }
        /** Finishes a reply that never got its last chunk. */
        /** Finishes the current reply (emits it with `final: true`). */
        closeReply(interrupted) {
          if (!this.reply) return;
          const done = { ...this.reply, text: cleanAgentText(this.replyRaw), final: true, interrupted };
          this.reply = null;
          this.emit("reply", done);
        }
        /** The server refused something we sent (for example text input). The call stays up. */
        /** Turns a server error message into a VoxioError and fails the session. */
        onServerError(msg) {
          const pick2 = (...keys) => {
            for (const k of keys) if (typeof msg[k] === "string" && msg[k]) return msg[k];
            return void 0;
          };
          this.emit(
            "error",
            new VoxioError("rejected", "The agent refused the message.", void 0, {
              detail: pick2("message", "detail", "error"),
              requestId: pick2("request_id")
            })
          );
        }
        /** Queues a web action for the runner, or reports it to the host page when the runner is off. */
        onWebAction(msg) {
          if (typeof msg.id !== "string" || !msg.action || typeof msg.action.action !== "string") return;
          if (this.runner) {
            this.runner.push(msg);
            return;
          }
          let acked = false;
          this.emit("webAction", msg, (result) => {
            if (acked) return;
            acked = true;
            this.send({ type: "web_action_ack", id: msg.id, ...toResult(result), page: pagePath() });
          });
        }
        /** Keeps the new single-use token and saves it so the next page (or an F5) can rejoin. */
        rememberResume(token) {
          if (typeof token !== "string" || !token) return;
          this.resumeToken = token;
          if (this.options.resume === false || !this.options.flowKey) return;
          const previous = loadResume(this.options.flowKey, this.baseUrl);
          const now = Date.now();
          saveResume({
            session_id: this._sessionId,
            resume_token: token,
            at: now,
            issued: now,
            base_url: this.baseUrl,
            flow: flowFingerprint(this.options.flowKey),
            ...(this.resumeTimeoutS ?? this.options.resumeTimeout) !== void 0 ? { timeout_s: this.resumeTimeoutS ?? this.options.resumeTimeout } : {},
            ...previous?.consented ? { consented: true } : {}
          });
          if (!this.onPageHide && typeof window !== "undefined") {
            this.onPageHide = () => {
              if (this._state !== "idle" && this._state !== "ended" && this._state !== "error") updateResume({ at: Date.now() });
            };
            window.addEventListener("pagehide", this.onPageHide);
          }
        }
        /** The call is over: keep it marked ended while its timeout outlasts the live hold, else forget it. */
        settleResume() {
          this.resumeToken = null;
          forgetCursor();
          const timeout = this.resumeTimeoutS ?? this.options.resumeTimeout ?? 30;
          if (timeout > 30) updateResume({ ended: true, at: Date.now(), expected: false });
          else clearResume();
        }
        /**
         * About to leave the page for the agent's navigate: the next page should rejoin, and the server is told
         * (`navigating`) as the page goes. Returns a function that undoes it (the route changed without a load).
         */
        expectPageLoad(actionId) {
          if (this.options.resume === false || typeof window === "undefined") return () => {
          };
          updateResume({ expected: true, at: Date.now() });
          const onHide = () => this.send({ type: "navigating", id: actionId, page: pagePath() });
          window.addEventListener("pagehide", onHide, { once: true });
          return () => {
            window.removeEventListener("pagehide", onHide);
            updateResume({ expected: false });
          };
        }
        /** Sends JSON on the data channel. False when it isn't open. */
        send(payload) {
          if (this.channel?.readyState !== "open") return false;
          try {
            this.channel.send(JSON.stringify(payload));
            return true;
          } catch {
            return false;
          }
        }
        /** Ends the call normally and emits `ended`. */
        end(reason) {
          this.generation++;
          const hungUp = reason === "user" && this.send({ type: "end" });
          this.settleResume();
          this.closeReply(true);
          this.teardown(hungUp);
          this.setState("ended");
          this.emit("ended", {
            reason,
            seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1e3) : 0,
            sessionId: this._sessionId
          });
          this.startedAt = 0;
        }
        /** Ends the call with an error: emits `error` (and `ended` if it was live). */
        fail(error) {
          logger.error(error.message);
          const wasLive = this.startedAt > 0;
          this.generation++;
          this.settleResume();
          this.closeReply(true);
          this.teardown();
          this.setState("error");
          this.emit("error", error);
          if (wasLive) {
            this.emit("ended", {
              reason: "error",
              seconds: Math.round((Date.now() - this.startedAt) / 1e3),
              sessionId: this._sessionId
            });
          }
          this.startedAt = 0;
        }
        /** Stops timers, meter, runner, snapshot, peer and tracks. */
        teardown(flush = false) {
          this.clearTimer("stableTimer");
          this.clearTimer("disconnectTimer");
          this.meter.stop();
          this.runner?.clear();
          this.snapshot?.stop();
          this.siteMap?.flush();
          this.closePeer(flush);
          this.stopTracks();
          if (this.audioEl) this.audioEl.srcObject = null;
        }
        /**
         * Closes the peer connection and data channel. With `flush`, a message just sent (the hang-up `end`)
         * gets out first: `send()` only queues it, and closing at once can drop it. Waits until the channel's
         * buffer is empty plus a short margin, at most {@link END_FLUSH_MS}.
         */
        closePeer(flush = false) {
          const pc = this.pc;
          const channel = this.channel;
          this.pc = null;
          this.channel = null;
          if (!pc) return;
          pc.ontrack = null;
          pc.onconnectionstatechange = null;
          const close = () => {
            try {
              pc.close();
            } catch {
            }
          };
          if (!flush || channel?.readyState !== "open") return close();
          const started = Date.now();
          const wait2 = () => {
            const buffered = channel.readyState === "open" ? channel.bufferedAmount : 0;
            if (Date.now() - started >= END_FLUSH_MS) return close();
            if (buffered === 0) return void setTimeout(close, END_FLUSH_MARGIN_MS);
            setTimeout(wait2, 20);
          };
          wait2();
        }
        /** Stops the mic/camera tracks (turns the browser's recording light off). */
        stopTracks() {
          this.mic?.getTracks().forEach((t) => t.stop());
          this.mic = null;
        }
        /** Clears one of the session's timers. */
        clearTimer(name) {
          const t = this[name];
          if (t) clearTimeout(t);
          this[name] = null;
        }
        /** Changes state and emits `state` when it actually changed. */
        setState(state) {
          if (this._state === state) return;
          this._state = state;
          logger.debug(`state: ${state}`);
          this.runner?.present(state === "listening" || state === "speaking");
          this.runner?.voice(state);
          this.emit("state", state);
        }
      };
      cleanAgentText.llm = "cleanAgentText(text, streaming?): removes <|marker|> tokens from agent text; with streaming, also hides a half-sent marker at the end. Used for AgentReply.text. Related: VoxioSession 'reply' event.";
      createSession.llm = "createSession(options): returns new VoxioSession(options). Related: VoxioSession, the <voxio-agent> widget (wraps it), useVoxioSession (React hook).";
    }
  });

  // ../../voice-bot-sdk/packages/client/src/supervisor.ts
  function commandId() {
    return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
  function waitForIce(pc) {
    if (pc.iceGatheringState === "complete") return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        pc.removeEventListener("icegatheringstatechange", check);
        resolve();
      };
      const check = () => {
        if (pc.iceGatheringState === "complete") done();
      };
      const timer = setTimeout(done, 3e3);
      pc.addEventListener("icegatheringstatechange", check);
    });
  }
  var SupervisorSession;
  var init_supervisor = __esm({
    "../../voice-bot-sdk/packages/client/src/supervisor.ts"() {
      "use strict";
      init_emitter();
      init_endpoints();
      init_errors();
      SupervisorSession = class extends Emitter {
        /** @param options The token from your server, plus where the voice service is. */
        constructor(options) {
          super();
          this.options = options;
          this.pc = null;
          this.channel = null;
          this.mic = null;
          this.pending = /* @__PURE__ */ new Map();
          this._state = null;
          this.closed = false;
          if (!options?.token) throw new TypeError("SupervisorSession needs a token from voxio.takeover.token().");
          this.voiceUrl = resolveEndpoint("voice", options, options.baseUrl);
        }
        static {
          this.llm = "SupervisorSession (voxioagent/client): the supervisor's browser in a live takeover. new SupervisorSession({token, iceServers, environment}) with a token from voxio.takeover.token(sessionId) (server). connect(); whisper(text) (next agent turn), adopt(text) (every turn), say(text) (spoken in the agent's voice), hold('relay'|'direct'), resume(), status(), mute(), close(). Events: open, state, timeoutWarning, audio, closed, error. Each command resolves with a TakeoverAck ({ok, code, error}). Related: VoxioSession (the caller's side), Takeover (server).";
        }
        /** The call's takeover state, once known. */
        get state() {
          return this._state;
        }
        /** The hold mode while holding. */
        get mode() {
          return this._mode;
        }
        /** Opens the microphone and joins the call. Resolves once commands can be sent. */
        async connect() {
          if (this.pc) return;
          const env = this.options.env ?? {};
          try {
            const gum = env.getUserMedia ?? ((c) => navigator.mediaDevices.getUserMedia(c));
            this.mic = await gum({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...this.options.microphone ? { deviceId: { exact: this.options.microphone } } : {} }
            });
          } catch (err) {
            throw this.failWith(mediaError(err));
          }
          const Peer = env.RTCPeerConnection ?? RTCPeerConnection;
          const pc = new Peer({ iceServers: this.options.iceServers ?? [] });
          this.pc = pc;
          for (const track of this.mic.getAudioTracks()) pc.addTrack(track, this.mic);
          const channel = pc.createDataChannel("supervisor", { ordered: true });
          this.channel = channel;
          const opened = new Promise((resolve) => channel.onopen = () => resolve());
          channel.onmessage = (e) => this.onMessage(e.data);
          channel.onclose = () => this.close();
          pc.ontrack = (e) => this.emit("audio", e.streams[0] ?? new MediaStream([e.track]));
          pc.onconnectionstatechange = () => {
            if (pc.connectionState === "failed" || pc.connectionState === "closed") this.close();
          };
          await pc.setLocalDescription(await pc.createOffer());
          await waitForIce(pc);
          const fetchFn = env.fetch ?? fetch;
          let res;
          try {
            res = await fetchFn(`${this.voiceUrl}/rtc/offer/supervisor`, {
              method: "POST",
              headers: { "Content-Type": "application/json", token: this.options.token },
              body: JSON.stringify({ sdp: pc.localDescription?.sdp, type: pc.localDescription?.type })
            });
          } catch {
            throw this.failWith(new VoxioError("network", "Could not reach the voice server."));
          }
          if (!res.ok) throw this.failWith(httpError(res.status, await serverError(res)));
          const answer = await res.json();
          await pc.setRemoteDescription({ type: answer.type, sdp: answer.sdp });
          let timer;
          const timedOut = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new VoxioError("network", "The supervisor connection did not open.")), 2e4);
          });
          try {
            await Promise.race([opened, timedOut]);
          } catch (err) {
            throw this.failWith(err);
          } finally {
            clearTimeout(timer);
          }
          this.emit("open");
        }
        /** Plain guidance for the agent's next turn. Plain text only; flags in `text` are honoured as written. */
        whisper(text2, options = {}) {
          return this.command({ type: "whisper", text: text2, ...options.sender ? { sender: options.sender } : {} });
        }
        /** Guidance sent with every agent turn for the rest of the call (at most 10 per call). */
        adopt(text2, options = {}) {
          return this.whisper(`<Adopt>${text2}</>`, options);
        }
        /** Spoken to the caller in the agent's voice at the next point the agent would speak. Refused during a direct hold. */
        say(text2, options = {}) {
          return this.whisper(`<Say this>${text2}</>`, options);
        }
        /** Freezes the flow and takes over: `relay` (default) speaks through the agent, `direct` talks to the caller yourself. */
        hold(mode = "relay") {
          return this.command({ type: "hold", mode });
        }
        /** Hands the call back to the agent, which continues from where it froze. */
        resume() {
          return this.command({ type: "resume" });
        }
        /** State, mode, whispers and events so far. */
        status() {
          return this.command({ type: "status" });
        }
        /** Mutes or unmutes the supervisor's microphone. */
        mute(muted = true) {
          this.mic?.getAudioTracks().forEach((t) => t.enabled = !muted);
        }
        /**
         * Sends a raw command and resolves with its ack. An `id` is added when missing; resending the same id
         * returns the first answer without running it again.
         */
        command(payload) {
          const channel = this.channel;
          if (!channel || channel.readyState !== "open") {
            return Promise.reject(new VoxioError("network", "The supervisor connection is not open."));
          }
          const id = payload.id ?? commandId();
          return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
              this.pending.delete(id);
              reject(new VoxioError("network", `No answer to "${payload.type}".`));
            }, this.options.commandTimeoutMs ?? 1e4);
            this.pending.set(id, (ack) => {
              clearTimeout(timer);
              resolve(ack);
            });
            channel.send(JSON.stringify({ ...payload, id }));
          });
        }
        /** Leaves the call (a hold resumes by itself on the server) and releases the microphone. */
        close() {
          if (this.closed) return;
          this.closed = true;
          this.mic?.getTracks().forEach((t) => t.stop());
          this.mic = null;
          try {
            this.pc?.close();
          } catch {
          }
          this.pc = null;
          this.channel = null;
          for (const resolve of this.pending.values()) resolve({ type: "ack", ok: false, code: "closed", error: "The connection closed." });
          this.pending.clear();
          this.emit("closed");
        }
        /** Routes a server message: acks to their command, state and warnings to events. */
        onMessage(raw) {
          let msg;
          try {
            msg = typeof raw === "string" ? JSON.parse(raw) : raw;
          } catch {
            return;
          }
          if (!msg || typeof msg !== "object") return;
          if (msg.type === "ack") {
            const ack = msg;
            if (typeof ack.state === "string") this.setState(ack.state, ack.mode);
            const done = typeof ack.id === "string" ? this.pending.get(ack.id) : void 0;
            if (done) {
              this.pending.delete(ack.id);
              done(ack);
            }
            return;
          }
          if (msg.type === "state" && typeof msg.state === "string") {
            this.setState(msg.state, msg.mode);
            return;
          }
          if (msg.type === "timeout_warning") {
            this.emit("timeoutWarning", { seconds: Number(msg.seconds) || 0 });
            return;
          }
          this.emit("message", msg);
        }
        /** Records and announces a state change. */
        setState(state, mode) {
          if (state === this._state && mode === this._mode) return;
          this._state = state;
          this._mode = mode ?? void 0;
          this.emit("state", { state, mode: this._mode });
        }
        /** Emits the error, closes, and returns it for throwing. */
        failWith(error) {
          this.emit("error", error);
          this.close();
          return error;
        }
      };
    }
  });

  // ../../voice-bot-sdk/packages/client/src/index.ts
  var src_exports = {};
  __export(src_exports, {
    DEFAULT_BASE_URL: () => DEFAULT_BASE_URL,
    DEFAULT_ISLAND_LABELS: () => DEFAULT_ISLAND_LABELS,
    DEFAULT_OVERLAY_LABELS: () => DEFAULT_OVERLAY_LABELS,
    ENVIRONMENTS: () => ENVIRONMENTS,
    Emitter: () => Emitter,
    ISLAND_ANCHORS: () => ISLAND_ANCHORS,
    Island: () => Island,
    MapChangeWatcher: () => MapChangeWatcher,
    RESUME_KEY: () => RESUME_KEY,
    RESUME_LIVE_HOLD_S: () => RESUME_LIVE_HOLD_S,
    RESUME_TIMEOUT_DEFAULT_S: () => RESUME_TIMEOUT_DEFAULT_S,
    RESUME_TIMEOUT_MAX_S: () => RESUME_TIMEOUT_MAX_S,
    RISKY_PHRASES: () => RISKY_PHRASES,
    SiteMapReporter: () => SiteMapReporter,
    SupervisorSession: () => SupervisorSession,
    VoxioError: () => VoxioError,
    VoxioSession: () => VoxioSession,
    WebActionOverlay: () => WebActionOverlay,
    WebActionRunner: () => WebActionRunner,
    authHeaders: () => authHeaders,
    builtInHandlers: () => builtInHandlers,
    checkEndpoint: () => checkEndpoint,
    classify: () => classify,
    cleanAgentText: () => cleanAgentText,
    clearResume: () => clearResume,
    createSession: () => createSession,
    crossOriginFrame: () => crossOriginFrame,
    decide: () => decide,
    deepQueryAll: () => deepQueryAll,
    find: () => find,
    forgetCursor: () => forgetCursor,
    isRisky: () => isRisky,
    loadResume: () => loadResume,
    locate: () => locate,
    logger: () => logger,
    mapPageKey: () => mapPageKey,
    nameOf: () => nameOf,
    navIndex: () => navIndex,
    nearest: () => nearest,
    observe: () => observe,
    optedOut: () => optedOut,
    pageShape: () => pageShape,
    pageStructureHash: () => pageStructureHash,
    pageUrl: () => pageUrl,
    performAction: () => performAction,
    resolveEndpoint: () => resolveEndpoint,
    runAction: () => runAction,
    saveResume: () => saveResume,
    score: () => score,
    setDebug: () => setDebug,
    siteMapUrl: () => siteMapUrl,
    suspicious: () => suspicious,
    takeSnapshot: () => takeSnapshot,
    undoLastFill: () => undoLastFill,
    updateResume: () => updateResume
  });
  var init_src = __esm({
    "../../voice-bot-sdk/packages/client/src/index.ts"() {
      "use strict";
      init_session();
      init_resume();
      init_endpoints();
      init_auth();
      init_errors();
      init_runner();
      init_handlers();
      init_gate();
      init_snapshot();
      init_sitemap();
      init_overlay();
      init_island();
      init_locate();
      init_snapshot();
      init_logger();
      init_emitter();
      init_supervisor();
    }
  });

  // src/lib/lab/demo.ts
  var SCRIPTS = {
    home: [
      { voice: "speaking" },
      { say: "Hi! I can show you around Sunrise Clinic. Let me point out our doctors first." },
      { act: { action: "scroll_to", target: "Our doctors" } },
      { act: { action: "highlight", target: "Doctors" } },
      { say: "Now opening the booking page for you." },
      { act: { action: "navigate", url: "/lab/book" } }
    ],
    doctors: [
      { voice: "speaking" },
      { say: "Dr Iyer\u2019s waitlist button appears a moment after the page loads, so I\u2019ll wait for it." },
      { act: { action: "click", target: "Join Dr Iyer\u2019s waitlist" } },
      { say: "\u0939\u093F\u0902\u0926\u0940 \u092E\u0947\u0902 \u092C\u093E\u0924 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092F\u0939 \u092C\u091F\u0928 \u0939\u0948\u0964" },
      { act: { action: "highlight", target: "\u0905\u092A\u0949\u0907\u0902\u091F\u092E\u0947\u0902\u091F \u092C\u0941\u0915 \u0915\u0930\u0947\u0902" } },
      { voice: "listening" },
      { wait: 1500 }
    ],
    pricing: [
      { voice: "speaking" },
      { say: "Here are our prices. A general consultation is listed first." },
      { act: { action: "scroll_to", target: "Pricing" } },
      { voice: "listening" },
      { wait: 1200 }
    ],
    book: [
      { voice: "thinking" },
      { wait: 700 },
      { voice: "speaking" },
      { say: "I\u2019ll fill in your name, phone and email together, then pick Dr Rao." },
      { act: { action: "group", parallel: true, actions: [
        { action: "fill_field", target: "Full name", value: "Asha Verma" },
        { action: "fill_field", target: "Phone number", value: "9876543210" },
        { action: "fill_field", target: "Email", value: "asha@example.com" }
      ] } },
      { act: { action: "fill_field", target: "Doctor", value: "Dr Rao" } },
      { act: { action: "fill_field", target: "Reason for visit", value: "Fever since Monday" } },
      { say: "All filled. I\u2019ll confirm the booking only when you say yes." },
      { act: { action: "click", target: "Confirm booking" } },
      { voice: "listening" },
      { wait: 1500 }
    ],
    account: [
      { voice: "speaking" },
      { say: "This button is inside a shadow root, and the next is inside a frame." },
      { act: { action: "click", target: "Update address" } },
      { act: { action: "click", target: "Request a call back" } },
      { say: "Paying needs your OK, so I\u2019ll ask before pressing it." },
      { act: { action: "click", target: "Pay \u20B9500" } },
      { voice: "listening" },
      { wait: 1500 }
    ]
  };
  var playing = null;
  async function playDemo(page, options, log) {
    playing?.stop();
    const { WebActionRunner: WebActionRunner2 } = await Promise.resolve().then(() => (init_src(), src_exports));
    const waiters = /* @__PURE__ */ new Map();
    let stopped = false;
    const runner = new WebActionRunner2(
      { ...options, timing: "immediate" },
      () => {
      },
      (msg, status, result) => {
        log(`demo: ${msg.action.action} ${String(msg.action.target ?? msg.action.url ?? "")} \u2192 ${status}${result?.reason ? ` \xB7 ${result.reason}` : ""}`, status === "ok");
        waiters.get(msg.id)?.(status === "ok");
        waiters.delete(msg.id);
      },
      void 0,
      () => {
        stopped = true;
        for (const w of waiters.values()) w(false);
        waiters.clear();
      }
    );
    const sleep5 = (ms) => new Promise((r) => setTimeout(r, ms));
    let speaking = false;
    const meter = setInterval(() => runner.level(speaking ? 0.3 + Math.random() * 0.7 : 0.05), 90);
    const end = () => {
      stopped = true;
      clearInterval(meter);
      runner.dispose();
      playing = null;
    };
    playing = { stop: end };
    runner.present(true);
    runner.voice("connecting");
    await sleep5(600);
    let n = 0;
    for (const beat of SCRIPTS[page] ?? SCRIPTS.home) {
      if (stopped) break;
      if ("voice" in beat) {
        speaking = beat.voice === "speaking";
        runner.voice(beat.voice);
      } else if ("say" in beat) {
        speaking = true;
        runner.voice("speaking");
        const words = beat.say.split(" ");
        for (let i = 1; i <= words.length && !stopped; i++) {
          runner.say(words.slice(0, i).join(" "), i === words.length);
          await sleep5(110);
        }
        await sleep5(beat.ms ?? 500);
      } else if ("wait" in beat) await sleep5(beat.wait);
      else {
        const id = `demo-${Date.now()}-${n++}`;
        const done = new Promise((r) => {
          waiters.set(id, r);
          setTimeout(() => r(false), 15e3);
        });
        runner.push({ type: "web_action", id, turn_id: 1, action: beat.act });
        const ok = await done;
        if (!ok && !stopped) {
          runner.voice("speaking");
          runner.say("That didn\u2019t work, so I stopped here.", true);
          await sleep5(1500);
          break;
        }
        if (beat.act.action === "navigate") return;
      }
    }
    speaking = false;
    if (!stopped) {
      runner.voice("listening");
      await sleep5(2500);
    }
    end();
    log("demo: finished");
  }

  // scripts/webnav-lab/gui/.cache/demo-entry.ts
  window.playDemo = playDemo;
})();
