import * as store from "./store.js";
import { addStyle, removeStyle } from "./dom.js";
import { setThemed } from "./appearance.js";

// BetterDiscord'un /** @name ... */ başlık biçimiyle uyumlu.
export function parseMeta(code) {
  const block = code.match(/\/\*\*([\s\S]*?)\*\//)?.[1];
  if (!block) return null;
  const meta = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^\s*\*?\s*@(\w+)\s+(.*?)\s*$/);
    if (m) meta[m[1]] = m[2];
  }
  return meta.name ? meta : null;
}

const listeners = new Set();
export const onChange = (f) => (listeners.add(f), () => listeners.delete(f));
let ui = { toast() {} };
export const setUI = (u) => (ui = u);

class Manager {
  constructor(kind) { this.kind = kind; this.items = new Map(); this.on = new Set(); }
  init(builtin) {
    this.on = new Set(store.get(this.kind + ":on", []));
    for (const b of builtin) this.add({ ...b, builtin: true });
    for (const code of Object.values(store.get(this.kind + ":user", {}))) { const meta = parseMeta(code); if (meta && !this.items.has(meta.name)) this.add({ meta, code }); }
  }
  add(item) { this.items.set(item.meta.name, item); }
  getAll() { return [...this.items.values()]; }
  get(name) { return this.items.get(name); }
  isEnabled(name) { return this.on.has(name); }
  changed() { store.set(this.kind + ":on", [...this.on]); for (const f of listeners) f(this.kind); }
  async enable(name) {
    const it = this.get(name);
    if (!it || this.on.has(name)) return;
    this.on.add(name); this.changed();
    await this.start(it);
  }
  disable(name) {
    const it = this.get(name);
    if (!it || !this.on.has(name)) return;
    this.on.delete(name); this.stop(it); this.changed();
  }
  toggle(name) { return this.on.has(name) ? this.disable(name) : this.enable(name); }
  async reload(name) { const it = this.get(name); if (it && this.on.has(name)) { this.stop(it); await this.start(it); } }
  install(code) {
    const meta = parseMeta(code);
    if (!meta) throw new Error("Dosyanın başında /** @name ... */ başlığı yok.");
    const old = this.get(meta.name);
    if (old?.builtin) throw new Error(`"${meta.name}" adı Bexy ile gelen bir eklentide kullanılıyor.`);
    if (old) this.disable(meta.name);
    this.add({ meta, code });
    store.set(this.kind + ":user", { ...store.get(this.kind + ":user", {}), [meta.name]: code });
    this.changed();
    return meta;
  }
  remove(name) {
    if (this.get(name)?.builtin) return;
    this.disable(name); this.items.delete(name);
    const u = { ...store.get(this.kind + ":user", {}) }; delete u[name];
    store.set(this.kind + ":user", u); this.changed();
  }
  async startAll() { for (const n of [...this.on]) { const it = this.get(n); if (it) await this.start(it); } }
}

const pending = new Map();
// TEBHOS'un güvenlik politikası eval'i kapatıyor ama blob: betiklerine izin veriyor.
function compile(it) {
  if (it.factory) return Promise.resolve(it.factory);
  return new Promise((res, rej) => {
    const id = Math.random().toString(36).slice(2);
    const url = URL.createObjectURL(new Blob([`window.__bexyDefine(${JSON.stringify(id)},function(module,exports,BdApi,BexyApi){${it.code}\n});\n//# sourceURL=bexy/${encodeURIComponent(it.meta.name)}.plugin.js`], { type: "text/javascript" }));
    const s = document.createElement("script");
    const done = (f, v) => { URL.revokeObjectURL(url); s.remove(); pending.delete(id); f(v); };
    pending.set(id, (fn) => { it.factory = fn; done(res, fn); });
    s.onload = () => pending.has(id) && done(rej, new Error("Kodda söz dizimi hatası var."));
    s.onerror = () => done(rej, new Error("Betik yüklenemedi."));
    s.src = url; document.documentElement.append(s);
  });
}
Object.defineProperty(window, "__bexyDefine", { value: (id, fn) => pending.get(id)?.(fn) });

class Plugins extends Manager {
  settingsOf(name) {
    const schema = this.get(name)?.schema || [];
    return { ...Object.fromEntries(schema.map((s) => [s.id, s.value])), ...store.get("cfg:" + name, {}) };
  }
  setSetting(name, id, value) {
    store.set("cfg:" + name, { ...store.get("cfg:" + name, {}), [id]: value });
    const i = this.get(name)?.instance;
    if (i) i.settings = this.settingsOf(name);
    if (i?.onSettings) i.onSettings(id, value); else this.reload(name);
  }
  async start(it) {
    const name = it.meta.name;
    try {
      const factory = await compile(it);
      if (!this.on.has(name) || it.instance) return;
      const module = { exports: {} };
      const api = window.BexyApi.for(name);
      factory(module, module.exports, api, api);
      const P = module.exports.default || module.exports;
      it.schema = P.settings || it.schema;
      const inst = typeof P === "function" ? (P.prototype?.start ? new P(it.meta) : P(it.meta)) : P;
      inst.settings ??= this.settingsOf(name);
      it.instance = inst; it.error = null;
      await inst.start();
    } catch (e) {
      console.error(`[Bexy] ${name} başlatılamadı`, e);
      it.error = String(e?.message || e);
      this.on.delete(name); this.stop(it); this.changed();
      ui.toast(`${name} başlatılamadı: ${it.error}`, { type: "error" });
    }
  }
  stop(it) {
    const inst = it.instance; it.instance = null;
    try { inst?.stop?.(); } catch (e) { console.error("[Bexy]", e); }
    window.BexyApi.cleanup(it.meta.name);
  }
}
class Themes extends Manager {
  // Aynı anda tek tema: renkler birbirine karışmasın.
  async enable(name) { for (const n of [...this.on]) if (n !== name) this.disable(n); await super.enable(name); }
  start(it) { addStyle("theme:" + it.meta.name, it.code); setThemed(true); }
  stop(it) { removeStyle("theme:" + it.meta.name); setThemed(this.on.size > 0); }
}
export const plugins = new Plugins("plugins");
export const themes = new Themes("themes");
