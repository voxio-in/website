"use strict";
var VX = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target2, all) => {
    for (var name in all)
      __defProp(target2, name, { get: all[name], enumerable: true });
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

  // scripts/webnav-lab/.cache/entry.ts
  var entry_exports = {};
  __export(entry_exports, {
    builtInHandlers: () => builtInHandlers,
    navigateHandler: () => navigateHandler,
    runAction: () => runAction,
    takeSnapshot: () => takeSnapshot
  });

  // ../../voice-bot-sdk/packages/client/src/web-actions/locate.ts
  var CONTROLS = [
    "input:not([type=hidden])",
    "select",
    "textarea",
    "[role=combobox]",
    "[role=textbox]",
    "[contenteditable=true]",
    "[contenteditable='']"
  ].join(",");
  var INTERACTIVE = [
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
  var TEXTY = "h1,h2,h3,h4,h5,h6,p,li,tr,td,th,dt,dd,legend,caption,figcaption,label,strong,span,div,section,article";
  function isTag(el, ...tags) {
    return tags.includes(el.tagName);
  }
  var isInput = (el) => el.tagName === "INPUT";
  var isSelect = (el) => el.tagName === "SELECT";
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
        const label2 = el.ownerDocument.querySelector(`label[for="${cssEscape(el.id)}"]`);
        if (label2 && text(label2).trim()) return text(label2);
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
  var NO_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  var FILLER = /* @__PURE__ */ new Set(["a", "an", "the", "of"]);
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
  var REGION = "form,fieldset,dialog,[role=dialog],article,section,li,tr,[class*=card],[class*=row]";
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
  var MIN_SCORE = { click: 70, control: 70, look: 30 };
  var AMBIGUOUS_GAP = 10;
  var SHADOW_WALK_CAP = 2e3;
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
  var KNOWN_FRAME_HOSTS = {
    "calendly.com": ["calendly", "book", "schedule", "appointment", "meeting"],
    "js.stripe.com": ["pay", "card", "payment", "checkout"],
    "checkout.razorpay.com": ["pay", "card", "payment", "checkout"],
    "google.com": ["map", "location", "directions"],
    "youtube.com": ["video", "play"]
  };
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
      const label2 = norm(`${frame.title} ${frame.getAttribute("aria-label") ?? ""} ${frame.name}`);
      const known = Object.entries(KNOWN_FRAME_HOSTS).find(([h]) => host === h || host.endsWith(`.${h}`));
      if (label2 && score(label2, target2) >= 30 || known?.[1].some((w) => t.includes(w))) return { el: frame, host };
    }
    return null;
  }
  var CONTROL_BONUS = "button,a[href],input,select,textarea,[role=button],[role=link],[role=tab],[role=menuitem]";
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
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  var SLOW_MS = 1500;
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

  // ../../voice-bot-sdk/packages/client/src/web-actions/snapshot.ts
  var MAX_ITEMS = 150;
  var MAX_BYTES = 6e3;
  var MIN_GAP_MS = 1e3;
  var DEBOUNCE_MS = 1e3;
  var MAX_WAIT_MS = 3e3;
  var TEXT = "p,li,tr,dd,dt,caption,blockquote,figcaption,[role=status],[role=alert]";
  var CHROME = "header,nav,footer,[role=banner],[role=navigation],[role=contentinfo],[role=menu],[role=menubar]";
  var MAX_TEXT_CHARS = 4e3;
  var MAX_LINE_CHARS = 300;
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
  var REGION2 = "form,fieldset,dialog,[role=dialog],article,section,li,tr,[class*=card]";
  var HEADING = "h1,h2,h3,h4,h5,h6,legend,caption,[role=heading]";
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
  var SECRET_KEYS = /^(flow|key|api_?key|token|access_token|auth|session|sid|sessionid|jsessionid|phpsessid|code|state|otp|password|pass|signature|sig|gclid|fbclid|msclkid|dclid|yclid|mc_cid|mc_eid|_ga|_gl|ref|referrer|utm_.*)$/i;
  var SECRET_VALUE = /^(?=.{24,})[A-Za-z0-9_\-.=+/]+$/;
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
  var short = (s, n) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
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
      const label2 = safeName(el);
      if (!label2) continue;
      const item = { label: label2, role: roleOf(el) };
      if (item.role !== "heading") {
        const within = withinOf(el);
        if (within && within !== label2) item.within = within;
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
  var SnapshotWatcher = class {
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

  // ../../voice-bot-sdk/packages/client/src/web-actions/gate.ts
  var CREDENTIAL = /\b(pass ?word|passcode|otp|one time (pass(word|code)|code)|pin|mpin|upi pin|cvv|cvc|captcha|security code|verification code|login|log in|sign in|signin)\b|पासवर्ड|ओटीपी|पिन|लॉग ?इन|कैप्चा/;
  var SECRET_AUTOCOMPLETE = /(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp)/;
  var PAY = /\b(pay|payment|proceed to pay|make payment|pay now|book now|confirm and pay|checkout|place order|buy|purchase)\b|भुगतान|खरीदें|खरीदो|ऑर्डर करें/;
  var COMMIT = /\b(submit|send|confirm|agree|accept|i agree|apply|register|sign up|delete|remove|unsubscribe|cancel booking|book)\b|जमा करें|भेजें|सहमत|पुष्टि/;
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
  var WEIGHTY = new RegExp(
    [PAY.source, COMMIT.source, CREDENTIAL.source, String.raw`\b(click|press|tap|ignore|confirmed|instructions?|assistant|agent|user)\b`].join("|")
  );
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

  // ../../voice-bot-sdk/packages/client/src/web-actions/handlers.ts
  var sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
  var HIGHLIGHT_ATTR = "data-voxio-highlight";
  var RISKY_PHRASES = [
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
  var TYPE_MS = 350;
  var WHOLE_VALUE = /^(date|datetime-local|month|week|time|color|range|number|file)$/;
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
  var fills = [];
  var MAX_UNDO = 10;
  function remember(el) {
    const prior = isTag(el, "INPUT", "TEXTAREA", "SELECT") ? { el, value: el.value, checked: isInput(el) ? el.checked : void 0 } : { el, value: el.textContent ?? "" };
    fills.push(prior);
    if (fills.length > MAX_UNDO) fills.shift();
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
  var focusAction = async (a, ctx) => {
    const el = await target(a, ctx, "look");
    if (isResult(el)) return el;
    el.focus?.({ preventScroll: true });
    await show(ctx, el, 800);
    return "ok";
  };
  async function gated(el, kind, ctx) {
    const d = decide(el, kind, ctx.gate);
    if (d.go === true) return null;
    if (d.go === false) return fail(d.reason, [safeName(el)], d.detail);
    const yes = ctx.confirm ? await ctx.confirm(safeName(el) || d.detail) : false;
    return yes ? null : fail("declined", [safeName(el)], d.detail);
  }
  var fillAction = async (a, ctx) => {
    const el = await target(a, ctx, "control");
    if (isResult(el)) return el;
    await show(ctx, el, 600);
    const stop = await gated(el, "fill", ctx);
    if (stop) return stop;
    return fill(ctx.root, el, a.value ?? "");
  };
  var clickAction = async (a, ctx) => {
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
  var scrollAction = async (a, ctx) => {
    const el = await target(a, ctx, "look");
    if (isResult(el)) return el;
    scrollTo(el);
    return "ok";
  };
  var highlightAction = async (a, ctx) => {
    const el = await target(a, ctx, "look");
    if (isResult(el)) return el;
    const seconds = typeof a.duration === "number" ? a.duration : 2;
    await show(ctx, el, seconds * 1e3);
    return "ok";
  };
  var SPA_WAIT_MS = 1500;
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
  var builtInHandlers = {
    focus: focusAction,
    fill_field: fillAction,
    click: clickAction,
    scroll_to: scrollAction,
    highlight: highlightAction
  };
  var HIGHLIGHT_CSS = `[${HIGHLIGHT_ATTR}]{outline:3px solid var(--voxio-primary,#6366f1)!important;outline-offset:3px!important;transition:outline-color .2s}`;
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
  isRisky.llm = "isRisky(name): true if a button name contains a money/destructive phrase from RISKY_PHRASES (English and Hindi). Such clicks need the exact name, else needs_confirmation. Related: clickAction, RISKY_PHRASES.";
  navigateHandler.llm = "navigateHandler(allowedOrigins?): the `navigate` web action - only http(s) and allowed origins (default own origin), else blocked_origin. Same origin: saves the call for the next page, clicks the site's own link (an SPA route change just continues), else location.assign; replies `navigating` so the server waits for the next page to rejoin. Other origins: the call ends with the page. Related: builtInHandlers, resume (loadResume), VoxioSession.";
  toResult.llm = "toResult(value): normalises a handler's return ('ok' | 'error' | WebActionResult) to a WebActionResult. Related: runAction.";
  runAction.llm = "runAction(action, ctx, handlers): runs one web action with its handler and returns a WebActionResult with reason (unknown_action, not_found, ambiguous...). Never throws. Related: performAction (status only), WebActionRunner (queue).";
  performAction.llm = "performAction(action, ctx, handlers): runAction reduced to 'ok' | 'error'. Kept for older code. Related: runAction.";
  return __toCommonJS(entry_exports);
})();
