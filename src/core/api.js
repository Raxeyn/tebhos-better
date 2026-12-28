import * as store from "./store.js";
import * as dom from "./dom.js";
import * as tebhos from "./tebhos.js";
import { plugins, themes } from "./addons.js";
import * as ui from "./ui.js";

const cleanups = new Map();
const patches = [];
function track(owner, f) { if (!cleanups.has(owner)) cleanups.set(owner, new Set()); cleanups.get(owner).add(f); return () => { cleanups.get(owner)?.delete(f); f(); }; }

function patch(owner, type, obj, key, cb) {
  let p = patches.find((x) => x.obj === obj && x.key === key);
  if (!p) {
    const orig = obj[key];
    if (typeof orig !== "function") throw new Error(`${key} bir fonksiyon değil`);
    p = { obj, key, orig, before: new Set(), instead: new Set(), after: new Set() };
    const safe = (f) => { try { return f(); } catch (e) { console.error("[Bexy]", e); } };
    obj[key] = function (...args) {
      for (const f of p.before) safe(() => f(this, args));
      let ret = [...p.instead].reduce((next, f) => (...a) => f(this, a, next), (...a) => orig.apply(this, a))(...args);
      for (const f of p.after) { const r = safe(() => f(this, args, ret)); if (r !== undefined) ret = r; }
      return ret;
    };
    Object.assign(obj[key], orig);
    patches.push(p);
  }
  p[type].add(cb);
  return track(owner, () => {
    p[type].delete(cb);
    if (!p.before.size && !p.instead.size && !p.after.size && patches.includes(p)) { patches.splice(patches.indexOf(p), 1); obj[key] = p.orig; }
  });
}
const Utils = {
  debounce(f, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; },
  escapeHTML: (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
  className: (...a) => a.flatMap((x) => (x && typeof x === "object" ? Object.keys(x).filter((k) => x[k]) : x || [])).join(" "),
  extend: Object.assign,
};
const webpackError = () => { throw new Error("Bu eklenti Discord'un iç modüllerini istiyor; TEBHOS'ta çalışmaz."); };

function make(owner) {
  const pre = (id) => `${owner}:${id}`;
  // BetterDiscord tarzı çağrılarda ilk parametre olarak gelen eklenti adını da kabul eder.
  const strip = (a, n) => (a.length > n ? a.slice(1) : a);
  return {
    version: __VERSION__, S: dom.S,
    DOM: {
      addStyle(...a) { const [id, css] = a.length > 1 ? a : ["main", a[0]]; dom.addStyle(pre(id), css); track(owner, () => dom.removeStyle(pre(id))); },
      removeStyle: (id = "main") => dom.removeStyle(pre(id)),
      createElement: (tag, props, ...k) => dom.h(tag, props, ...k),
      onAdded: (sel, a, r) => track(owner, dom.watch(sel, a, r)),
      mount(el, parent = document.body) { parent.append(el); track(owner, () => el.remove()); return el; },
      listen(target, ev, f, opt) { target.addEventListener(ev, f, opt); return track(owner, () => target.removeEventListener(ev, f, opt)); },
      interval(f, ms) { const t = setInterval(f, ms); return track(owner, () => clearInterval(t)); },
    },
    Data: {
      load: (...a) => { const [k] = strip(a, 1); return store.get("data:" + pre(k)); },
      save: (...a) => { const [k, v] = strip(a, 2); store.set("data:" + pre(k), v); },
      delete: (...a) => { const [k] = strip(a, 1); store.del("data:" + pre(k)); },
    },
    UI: { showToast: ui.toast, alert: (t, b) => ui.confirm(t, b, { cancelText: null }), showConfirmationModal: ui.confirm },
    Patcher: {
      before: (...a) => patch(owner, "before", ...strip(a, 3)), after: (...a) => patch(owner, "after", ...strip(a, 3)),
      instead: (...a) => patch(owner, "instead", ...strip(a, 3)), unpatchAll: () => cleanup(owner),
    },
    Plugins: addonApi(plugins), Themes: addonApi(themes), Utils,
    Logger: Object.fromEntries(["log", "info", "warn", "error", "debug"].map((k) => [k, (...a) => console[k](`[${owner}]`, ...a)])),
    Tebhos: { ...tebhos, onMessage: (cb) => track(owner, tebhos.onMessage(cb)) },
    get Webpack() { return webpackError(); }, get React() { return webpackError(); }, get ReactDOM() { return webpackError(); },
  };
}
const addonApi = (m) => ({
  getAll: () => m.getAll().map((x) => x.meta), get: (n) => m.get(n)?.instance || m.get(n)?.meta, isEnabled: (n) => m.isEnabled(n),
  enable: (n) => m.enable(n), disable: (n) => m.disable(n), toggle: (n) => m.toggle(n), reload: (n) => m.reload(n),
});
export function cleanup(owner) { const c = [...(cleanups.get(owner) || [])]; cleanups.delete(owner); for (const f of c.reverse()) try { f(); } catch (e) { console.error("[Bexy]", e); } }

export function install() {
  const cache = new Map();
  const api = make("Konsol");
  Object.defineProperties(api, {
    for: { value: (n) => { if (!cache.has(n)) cache.set(n, make(n)); return cache.get(n); } }, cleanup: { value: cleanup },
  });
  window.BexyApi = api;
  window.BdApi ??= api;
}
