export const S = (mod, local) => `[class*="${mod}.module__${local}___"]`;

export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "style" && typeof v === "object") for (const [p, x] of Object.entries(v)) p.startsWith("--") ? e.style.setProperty(p, x) : (e.style[p] = x);
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "class" || k === "className") e.className = v;
    else if (k in e && typeof v !== "string") e[k] = v;
    else if (k === "value") e.value = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
  return e;
}
export function svg(d, size = 20) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", size); s.setAttribute("height", size);
  s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
  s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
  for (const p of [].concat(d)) { const x = document.createElementNS(s.namespaceURI, "path"); x.setAttribute("d", p); s.append(x); }
  return s;
}

const styles = new Map();
export function addStyle(id, css) {
  let el = styles.get(id);
  if (!el) { el = document.createElement("style"); el.dataset.bexy = id; styles.set(id, el); }
  if (el.textContent !== css) el.textContent = css;
  if (!el.isConnected) (document.head || document.documentElement).append(el);
}
export function removeStyle(id) { styles.get(id)?.remove(); styles.delete(id); }
// document-start'ta <head> henüz yoktur; oluşunca stilleri sona taşı ki TEBHOS'un stillerini ezsinler.
export function settleStyles() { for (const el of styles.values()) document.head.append(el); }

const watchers = new Set();
let queued = false;
function scan() {
  queued = false;
  for (const w of [...watchers]) {
    for (const el of w.live) if (!el.isConnected) { w.live.delete(el); run(w.removed, el); }
    for (const el of document.querySelectorAll(w.sel)) if (!w.live.has(el)) { w.live.add(el); run(w.added, el); }
  }
}
function run(fn, el) { try { fn?.(el); } catch (e) { console.error("[Bexy]", e); } }
// requestAnimationFrame arka plandaki sekmede durduğu için zamanlayıcı kullanılıyor.
const kick = () => { if (!queued && watchers.size) { queued = true; setTimeout(scan, 30); } };
export function observe() { new MutationObserver(kick).observe(document, { childList: true, subtree: true }); }
export function watch(sel, added, removed) {
  const w = { sel, added, removed, live: new Set() };
  watchers.add(w); kick();
  return () => { watchers.delete(w); for (const el of w.live) run(removed, el); w.live.clear(); };
}
