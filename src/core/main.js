import * as store from "./store.js";
import * as dom from "./dom.js";
import { sel } from "./tebhos.js";
import * as appearance from "./appearance.js";
import { plugins, themes, setUI } from "./addons.js";
import * as api from "./api.js";
import * as ui from "./ui.js";
import builtinPlugins from "bexy:plugins";
import builtinThemes from "bexy:themes";

function customCss() { const c = store.get("css", ""); c ? dom.addStyle("custom", c) : dom.removeStyle("custom"); }

const until = (test) => test() ? null : new Promise((r) => { const o = new MutationObserver(() => test() && (o.disconnect(), r())); o.observe(document, { childList: true, subtree: true }); });

async function boot() {
  if (window.top !== window || window.BexyApi) return;
  api.install();
  setUI(ui);
  if (await store.restore()) console.info("[Bexy] Ayarlar yedekten geri yüklendi");
  themes.init(builtinThemes);
  plugins.init(builtinPlugins);
  dom.observe();
  await until(() => document.documentElement);
  themes.startAll(); appearance.apply(); customCss();

  await until(() => document.body);
  appearance.apply();
  ui.mount({ customCss });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", dom.settleStyles, { once: true }); else dom.settleStyles();
  addEventListener("load", dom.settleStyles, { once: true });

  // Üst üste üç açılış yarıda kalırsa ya da adreste #bexy-safe varsa eklentiler kapalı başlar.
  const crashes = store.get("boots", 0);
  if (location.hash === "#bexy-safe" || crashes >= 3) {
    store.set("boots", 0);
    ui.toast("Güvenli mod: eklentiler bu açılışta çalıştırılmadı.", { type: "warning", timeout: 8000 });
    plugins.on.clear();
  } else {
    store.set("boots", crashes + 1);
    setTimeout(() => store.set("boots", 0), 6000);
    await plugins.startAll();
  }

  const button = (cls, label) => dom.h("button", { type: "button", class: "bexy-entry " + cls, title: "Bexy (Alt+B)", "aria-label": "Bexy ayarları", onclick: (e) => { e.stopPropagation(); ui.toggle(); } }, ui.logo(cls === "nav" ? 24 : 20), label);
  dom.addStyle("entry", `.bexy-entry{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;color:var(--text-tertiary,#aab);flex:none}
.bexy-entry:hover{color:var(--text-primary,#fff)}.bexy-entry:focus-visible{outline:2px solid #ff7a5c;border-radius:8px}.bexy-entry.bar{width:32px;height:32px;border-radius:8px}.bexy-entry.nav{flex:1;flex-direction:column;gap:2px;font-size:11px;min-height:48px}
.bexy-entry.float{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));width:48px;height:48px;border-radius:16px;background:#12262c;color:#ff7a5c;box-shadow:0 6px 20px #0006;z-index:9000}`);
  const spots = new Map(), float = button("float");
  const place = () => (spots.size ? float.remove() : document.body.append(float));
  const spot = (s, cls, label) => dom.watch(s, (el) => { const b = button(cls, label); el.append(b); spots.set(el, b); place(); }, (el) => { spots.get(el)?.remove(); spots.delete(el); place(); });
  spot(sel.userControls, "bar"); spot(sel.mobileNav, "nav", "Bexy"); place();
  // React düğmeyi silerse geri koy.
  setInterval(() => { for (const [el, b] of spots) if (el.isConnected && !b.isConnected) el.append(b); }, 2000);
  console.info(`%cBexy ${__VERSION__}`, "color:#ff7a5c;font-weight:bold", `${plugins.items.size} eklenti, ${themes.items.size} tema`);
}
boot().catch((e) => console.error("[Bexy] açılamadı", e));
