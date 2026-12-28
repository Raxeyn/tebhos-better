import * as store from "./store.js";
import { addStyle, removeStyle, h, S } from "./dom.js";

export const defaults = {
  base: "", accent: "", text: "", font: "", fontScale: 100, radius: 100,
  bg: "none", c1: "#0b3b46", c2: "#7a2f4b", c3: "#ff7a5c", angle: 135, animate: true,
  surface: 62, blur: 0, dim: 25, fit: "cover",
};
export const gradients = [
  ["Mercan", "#0b3b46", "#7a2f4b", "#ff7a5c"], ["Derin deniz", "#03121f", "#0b4a6f", "#1fb6a6"],
  ["Akşamüstü", "#2b1240", "#b23a5e", "#f7b267"], ["Kuzey ışığı", "#061826", "#116a5b", "#8a5cf6"],
  ["Şeftali", "#5b2333", "#f28f6b", "#ffd9b0"], ["Leylak", "#251a4a", "#6b4fbf", "#e3a7f0"],
  ["Orman", "#07190f", "#1f5b36", "#b8d468"], ["Kor", "#150606", "#7b1414", "#ff8a1f"],
];
export const fonts = {
  "": "TEBHOS varsayılanı", "system-ui, sans-serif": "Sistem", "Georgia, serif": "Georgia (serif)",
  "'Trebuchet MS', sans-serif": "Trebuchet", "Verdana, sans-serif": "Verdana",
  "'Comic Sans MS', 'Comic Neue', cursive": "Comic Sans", "ui-monospace, Consolas, monospace": "Eş aralıklı",
};

export const state = () => ({ ...defaults, ...store.get("appearance", {}) });
export function update(patch) { store.set("appearance", { ...store.get("appearance", {}), ...patch }); apply(); }
export function reset() { store.del("appearance"); store.blobs.del("bg").catch(() => {}); apply(); }

// Temel üç renkten TEBHOS'un tüm yüzey değişkenlerini türetir.
const surf = { "background-primary": 0, "background-secondary": 3, "background-secondary-lighter": 5, "background-secondary-alt": 6, "background-tertiary": 9, "background-channel-header": 5, "guild-list-foreground": 7, "background-header-secondary": 5, "background-header-primary": 5, "background-textarea": 8, "background-header-primary-hover": 12, "panel-control-bg": 6, "form-surface-background": 6 };
const texts = { "text-primary": 100, "text-secondary": 88, "text-chat": 92, "text-primary-muted": 72, "text-chat-muted": 68, "text-tertiary": 64, "text-tertiary-muted": 58, "text-tertiary-secondary": 54 };
const mods = { "background-modifier-hover": 8, "background-modifier-selected": 14, "background-modifier-accent": 12, "background-modifier-accent-focus": 22 };
const I = "!important;";
const mapping = [
  ...Object.entries(surf).map(([k, n]) => `--${k}:color-mix(in srgb,color-mix(in srgb,var(--bexy-text) ${n}%,var(--bexy-base)) var(--bexy-alpha),transparent)${I}`),
  ...Object.entries(texts).map(([k, n]) => `--${k}:color-mix(in srgb,var(--bexy-text) ${n}%,var(--bexy-base))${I}`),
  ...Object.entries(mods).map(([k, n]) => `--${k}:color-mix(in srgb,var(--bexy-text) ${n}%,transparent)${I}`),
].join("");
const accents = [
  ...["brand-primary", "accent-primary", "button-primary-fill"].map((k) => `--${k}:var(--bexy-accent)${I}`),
  ...["brand-secondary", "brand-primary-pressed", "brand-primary-shade", "button-primary-active-fill"].map((k) => `--${k}:color-mix(in srgb,var(--bexy-accent) 82%,#000)${I}`),
  ...["brand-primary-light", "text-link", "markup-link-color", "markup-mention-text"].map((k) => `--${k}:color-mix(in srgb,var(--bexy-accent) 78%,var(--bexy-text))${I}`),
  `--markup-mention-fill:color-mix(in srgb,var(--bexy-accent) 20%,transparent)${I}`,
  // TEBHOS'ta brand-primary-fill zemin değil, marka rengi üstündeki yazıdır.
  ...["brand-primary-fill", "button-primary-text", "text-on-brand-primary", "brand-primary-foreground"].map((k) => `--${k}:var(--bexy-on-accent)${I}`),
].join("");
// Pencere, menü ve ipuçları arka plan açıkken de okunur kalsın diye opak tutulur.
const overlays = ["Modals", "Modal", "ContextMenu", "PopoverPopout", "Tooltip", "Sheet", "Toasts", "ExpressionPickerPopout", "Autocomplete"].map((m) => `html.bexy-on [class*="${m}.module__"]`).join(",");
const color = (s) => (/^#[0-9a-f]{6}$/i.test(s) ? s : "");
export function onColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (L + 0.05) > (L + 0.05) / 0.06 ? "#ffffff" : "#101014";
}

let layer, mediaUrl, themed = false, token = 0;
export function setThemed(v) { themed = v; apply(); }

export function apply() {
  const a = state(), hasBg = a.bg !== "none";
  const base = color(a.base), text = color(a.text), accent = color(a.accent);
  const on = hasBg || themed || base || text || accent;
  document.documentElement.classList.toggle("bexy-on", !!on);
  const recolor = hasBg || themed || base || text;
  let css = "";
  if (on) {
    // :where() özgüllüğü sıfırlar; böylece tema dosyasındaki :root değerleri bunları ezer.
    css += `:where(html){--bexy-base:#131316;--bexy-text:#f4f4f7;--bexy-accent:#4f46e5;--bexy-on-accent:#fff}:where(html.theme-light){--bexy-base:#ffffff;--bexy-text:#17171c}`;
    css += `html.bexy-on{--bexy-alpha:${hasBg ? a.surface : 100}%;${base ? `--bexy-base:${base}${I}` : ""}${text ? `--bexy-text:${text}${I}` : ""}${accent ? `--bexy-accent:${accent}${I}--bexy-on-accent:${onColor(accent)}${I}` : ""}}`;
    if (recolor) css += `html.bexy-on,${overlays}{${mapping}}${overlays}{--bexy-alpha:100%}`;
    if (accent || themed) css += `html.bexy-on{${accents}}`;
  }
  if (hasBg) css += `html{background:var(--bexy-base)!important}body{background:transparent!important;isolation:isolate}#root,${S("App", "appContainer")},${S("AppLayout", "appLayout")}{background:transparent!important}`;
  if (a.font) css += `html{--font-sans:${a.font}${I}--font-sans-primary:${a.font}${I}}body{font-family:${a.font}}`;
  if (a.fontScale !== 100) css += `html{--font-size:${a.fontScale / 100}rem${I}}`;
  if (a.radius !== 100) css += `html{${Object.entries({ sm: 0.25, md: 0.375, lg: 0.5, xl: 0.75, "2xl": 1 }).map(([k, v]) => `--radius-${k}:${(v * a.radius) / 100}rem${I}`).join("")}}`;
  css ? addStyle("appearance", css) : removeStyle("appearance");
  paint(a);
}

async function paint(a) {
  const mine = ++token;
  if (a.bg === "none" || !document.body) { layer?.remove(); layer = null; return; }
  if (!layer) layer = h("div", { id: "bexy-bg", "aria-hidden": "true" });
  if (!layer.isConnected) document.body.prepend(layer);
  addStyle("bg", `#bexy-bg{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}#bexy-bg>*{position:absolute;inset:0;width:100%;height:100%}
#bexy-bg .g{background-size:220% 220%}#bexy-bg .g.m{animation:bexy-drift 28s ease-in-out infinite alternate}@keyframes bexy-drift{from{background-position:0 0}to{background-position:100% 100%}}@media(prefers-reduced-motion:reduce){#bexy-bg .g.m{animation:none}}`);
  let art;
  if (a.bg === "file") {
    const file = await store.blobs.get("bg").catch(() => null);
    if (mine !== token) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    mediaUrl = null;
    if (file) {
      mediaUrl = URL.createObjectURL(file);
      art = file.type.startsWith("video/") ? h("video", { src: mediaUrl, autoplay: true, loop: true, muted: true, playsInline: true }) : h("img", { src: mediaUrl, alt: "" });
      art.style.objectFit = a.fit;
    }
  }
  if (!art) {
    art = h("div", { class: "g" + (a.animate ? " m" : "") });
    art.style.backgroundImage = `linear-gradient(${a.angle}deg,${a.c1},${a.c2},${a.c3})`;
  }
  if (a.blur) { art.style.filter = `blur(${a.blur}px)`; art.style.transform = "scale(1.06)"; }
  layer.replaceChildren(art, h("div", { style: { background: `rgba(0,0,0,${a.dim / 100})` } }));
  if (art.play) art.play().catch(() => {});
}
