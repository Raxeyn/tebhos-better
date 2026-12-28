import * as store from "./store.js";
import { h, svg } from "./dom.js";
import { plugins, themes, onChange, parseMeta } from "./addons.js";
import * as look from "./appearance.js";
import css from "./panel.css";

let host, root, dialog, body, hooks = {}, tab = "look", query = "", onlyOn = false;
const icons = {
  look: ["M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.5-1-2-1-3s1-2 2.5-2H18a3 3 0 0 0 3-3c0-4.5-4-8-9-8Z", "M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"],
  plugins: ["M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8ZM12 17v4"],
  themes: ["M4 5h16v5H4zM4 14h7v5H4zM15 14h5v5h-5z"],
  css: ["M8 4c-3 0-3 2-3 4s0 4-2 4c2 0 2 2 2 4s0 4 3 4M16 4c3 0 3 2 3 4s0 4 2 4c-2 0-2 2-2 4s0 4-3 4"],
  more: ["M4 7h10M18 7h2M4 17h2M10 17h10", "M16 5v4M8 15v4"],
};
const tabs = { look: "Görünüm", plugins: "Eklentiler", themes: "Temalar", css: "Özel CSS", more: "Ayarlar" };

export const logo = (n = 24) => svg(["M7 4h5.5a4 4 0 0 1 0 8H7V4Z", "M7 12h7a4 4 0 0 1 0 8H7v-8Z"], n);

export function mount(x) {
  hooks = x;
  host = h("bexy-root", { style: { position: "fixed", inset: "0", zIndex: "2147483000", pointerEvents: "none" } });
  root = host.attachShadow({ mode: "open" });
  root.append(h("style", {}, css), h("div", { class: "toasts", role: "status", "aria-live": "polite" }));
  document.documentElement.append(host);
  // Bexy ilk yüklenen betik olduğu için bu dinleyici TEBHOS'un kısayollarından önce çalışır:
  // panele yazılanlar sohbet kutusuna kaçmaz.
  for (const ev of ["keydown", "keyup", "keypress"]) window.addEventListener(ev, (e) => {
    if (ev === "keydown" && e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyB") { e.preventDefault(); e.stopImmediatePropagation(); toggle(); return; }
    if (dialog || root.querySelector(".confirm") || e.composedPath().includes(host)) { if (ev === "keydown") panelKey(e); e.stopImmediatePropagation(); }
  }, true);
  onChange(() => dialog && ["plugins", "themes", "more"].includes(tab) && render());
}
function panelKey(e) {
  if (e.key === "Escape") { const c = root.querySelector(".confirm"); c ? c.cancel() : close(); }
  if (e.key === "Tab") {
    const scope = root.querySelector(".confirm") || dialog; if (!scope) return;
    if (root.activeElement?.tagName === "TEXTAREA" && !e.shiftKey) { e.preventDefault(); document.execCommand("insertText", false, "  "); return; }
    const f = [...scope.querySelectorAll("button,input,select,textarea")].filter((x) => x.offsetParent && !x.disabled);
    const i = f.indexOf(root.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0)?.focus(); }
  }
}

export function toast(text, { type = "info", timeout = 3500 } = {}) {
  if (!root) return void console.info("[Bexy]", text);
  const t = h("div", { class: "toast " + type }, String(text));
  root.querySelector(".toasts").append(t);
  setTimeout(() => t.remove(), timeout);
}
export function confirm(title, content, { confirmText = "Tamam", cancelText = "Vazgeç", danger = false, onConfirm, onCancel } = {}) {
  return new Promise((res) => {
    const finish = (v) => { box.remove(); (v ? onConfirm : onCancel)?.(); res(v); };
    const ok = h("button", { class: "btn " + (danger ? "danger" : "primary"), onclick: () => finish(true) }, confirmText);
    const box = h("div", { class: "confirm", role: "alertdialog", "aria-label": title }, h("div", { class: "sheet" }, h("h2", {}, title),
      ...[].concat(content).map((c) => (c instanceof Node ? c : h("p", {}, String(c)))),
      h("div", { class: "row end" }, cancelText && h("button", { class: "btn", onclick: () => finish(false) }, cancelText), ok)));
    box.cancel = () => finish(false);
    root.append(box); ok.focus();
  });
}

let back;
export const toggle = () => (dialog ? close() : open());
export function close() { dialog?.remove(); dialog = null; back?.focus?.(); }
export function open(to) {
  if (to) tab = to;
  back = document.activeElement;
  dialog = h("div", { class: "wrap", onclick: (e) => e.target === dialog && close() }, h("section", { class: "panel", role: "dialog", "aria-modal": "true", "aria-label": "Bexy" },
    h("nav", {}, h("div", { class: "brand" }, logo(26), h("b", {}, "Bexy")),
      Object.entries(tabs).map(([id, name]) => h("button", { class: "tab", "data-tab": id, onclick: () => { tab = id; query = ""; render(); body.scrollTop = 0; } }, svg(icons[id]), h("span", {}, name))),
      h("small", {}, "sürüm " + __VERSION__)),
    h("main", {}, h("header", {}, h("h1", {}), h("button", { class: "icon", "aria-label": "Kapat", onclick: close }, svg("M6 6l12 12M18 6L6 18"))), (body = h("div", { class: "body" })))));
  root.append(dialog); render();
  root.querySelector(`[data-tab=${tab}]`).focus();
}
function render() {
  for (const b of root.querySelectorAll(".tab")) b.toggleAttribute("aria-current", b.dataset.tab === tab);
  root.querySelector("h1").textContent = tabs[tab];
  const top = body.scrollTop, focused = body.contains(root.activeElement) && root.activeElement.getAttribute("aria-label");
  body.replaceChildren(...[pages[tab]()].flat(Infinity).filter(Boolean));
  body.scrollTop = top;
  if (focused) body.querySelector(`[aria-label="${CSS.escape(focused)}"]`)?.focus();
}

// --- Denetimler
const field = (name, note, ctl) => h("label", { class: "field" }, h("span", {}, name, note && h("small", {}, note)), ctl);
const toggleEl = (on, f, label) => h("input", { type: "checkbox", class: "switch", role: "switch", checked: on, "aria-label": label, onchange: (e) => f(e.target.checked) });
const slider = (v, min, max, unit, f, step = 1) => {
  const o = h("output", {}, v + unit);
  return h("span", { class: "slider" }, h("input", { type: "range", min: String(min), max: String(max), step: String(step), value: String(v), oninput: (e) => { o.textContent = e.target.value + unit; f(+e.target.value); } }), o);
};
const select = (v, opts, f) => h("select", { onchange: (e) => f(e.target.value) }, Object.entries(opts).map(([k, n]) => h("option", { value: k, selected: k === v }, n)));
const colorEl = (v, f, fallback) => h("span", { class: "color" }, h("input", { type: "color", value: v || fallback, oninput: (e) => { f(e.target.value); } }),
  fallback && v && h("button", { class: "link", onclick: (e) => { e.preventDefault(); f(""); render(); } }, "Sıfırla"));
const group = (title, ...k) => h("section", { class: "group" }, h("h2", {}, title), ...k);
function pick(accept, multiple = false) {
  return new Promise((res) => { const i = h("input", { type: "file", accept, multiple, onchange: () => res([...i.files]) }); i.click(); });
}

const pages = {
  look() {
    const a = look.state(), up = look.update, re = (p) => { up(p); render(); };
    const kinds = { none: "Yok", gradient: "Renk geçişi", file: "Resim veya video" };
    return [
      group("Arka plan", h("div", { class: "seg", role: "group" }, Object.entries(kinds).map(([k, n]) => h("button", { "aria-pressed": String(a.bg === k), onclick: () => re({ bg: k }) }, n))),
        a.bg === "gradient" && [
          h("div", { class: "swatches" }, look.gradients.map(([n, c1, c2, c3]) => h("button", { title: n, "aria-label": n, "aria-pressed": String(a.c1 === c1 && a.c3 === c3), style: { backgroundImage: `linear-gradient(135deg,${c1},${c2},${c3})` }, onclick: () => re({ c1, c2, c3 }) }))),
          field("Renkler", null, h("span", { class: "color" }, ["c1", "c2", "c3"].map((k) => h("input", { type: "color", "aria-label": "Renk " + k[1], value: a[k], oninput: (e) => up({ [k]: e.target.value }) })))),
          field("Açı", null, slider(a.angle, 0, 360, "°", (v) => up({ angle: v }))),
          field("Yavaşça hareket etsin", null, toggleEl(a.animate, (v) => up({ animate: v }))),
        ],
        a.bg === "file" && [
          h("button", { class: "btn primary", onclick: async () => {
            const [f] = await pick("image/*,video/*"); if (!f) return;
            if (f.size > 80e6) return toast("Dosya 80 MB'tan küçük olmalı.", { type: "error" });
            try { await store.blobs.set("bg", f); up({ bg: "file" }); toast("Arka plan değişti.", { type: "success" }); } catch { toast("Dosya kaydedilemedi. Tarayıcı deposu dolu olabilir.", { type: "error" }); }
          } }, "Dosya seç"),
          h("p", { class: "note" }, "JPG, PNG, GIF, WebP, MP4 ya da WebM. Dosya yalnızca bu cihazda durur."),
          field("Yerleşim", null, select(a.fit, { cover: "Ekranı kapla", contain: "Sığdır", fill: "Esnet" }, (v) => up({ fit: v }))),
        ],
        a.bg !== "none" && [
          field("Panel doluluğu", "Düşük değer arka planı daha çok gösterir", slider(a.surface, 0, 100, "%", (v) => up({ surface: v }))),
          field("Bulanıklık", null, slider(a.blur, 0, 40, " px", (v) => up({ blur: v }))),
          field("Karartma", null, slider(a.dim, 0, 90, "%", (v) => up({ dim: v }))),
        ]),
      group("Renkler", field("Vurgu", "Düğmeler, bağlantılar, bahsetmeler", colorEl(a.accent, (v) => up({ accent: v }), "#4f46e5")),
        field("Zemin", "Diğer paneller bundan türetilir", colorEl(a.base, (v) => up({ base: v }), "#131316")),
        field("Yazı", null, colorEl(a.text, (v) => up({ text: v }), "#f4f4f7"))),
      group("Yazı ve şekil", field("Yazı tipi", null, select(a.font, look.fonts, (v) => up({ font: v }))),
        field("Sohbet yazı boyutu", null, slider(a.fontScale, 75, 160, "%", (v) => up({ fontScale: v }), 5)),
        field("Köşe yuvarlaklığı", null, slider(a.radius, 0, 250, "%", (v) => up({ radius: v }), 10))),
      h("button", { class: "btn", onclick: async () => { if (await confirm("Görünüm sıfırlansın mı?", "Arka plan, renk ve yazı ayarların silinir. Eklentilerine dokunulmaz.", { confirmText: "Sıfırla", danger: true })) { look.reset(); render(); } } }, "Görünümü sıfırla"),
    ];
  },
  plugins: () => addonPage(plugins, ".js", "eklenti"),
  themes: () => addonPage(themes, ".css", "tema"),
  css() {
    const save = (v) => { store.set("css", v); hooks.customCss(); };
    return [h("p", { class: "note" }, "Yazdıkça uygulanır. TEBHOS değişkenleri: --background-primary, --text-chat, --brand-primary…"),
      h("textarea", { class: "code", spellcheck: "false", "aria-label": "Özel CSS", placeholder: ":root {\n  --brand-primary: #ff7a5c;\n}", value: store.get("css", ""), oninput: (e) => save(e.target.value) }),
      h("button", { class: "btn", onclick: () => download("bexy-ozel.css", store.get("css", "")) }, "Dosya olarak indir")];
  },
  more: () => [
    group("Yedek", h("p", { class: "note" }, "Görünümünü, eklenti seçimlerini ve özel CSS'ini tek dosyaya alır. Arka plan dosyası ve dışarıdan yüklediğin kodlar dahil değildir."),
      h("div", { class: "row" }, h("button", { class: "btn primary", onclick: exportAll }, "Yedeği indir"), h("button", { class: "btn", onclick: importAll }, "Yedekten yükle"))),
    group("Kısayol ve güvenli mod", h("p", { class: "note" }, "Alt+B bu paneli açar. Bir eklenti TEBHOS'u bozarsa adresin sonuna #bexy-safe yazıp sayfayı yenile; Bexy eklentisiz açılır."),
      h("button", { class: "btn", onclick: () => { for (const p of plugins.getAll()) plugins.disable(p.meta.name); toast("Tüm eklentiler kapatıldı."); } }, "Tüm eklentileri kapat")),
    group("Hakkında", h("p", { class: "note" }, `Bexy ${__VERSION__}. TEBHOS'un resmî ürünü değildir; TEBHOS ekibiyle bağlantısı yoktur.`)),
  ],
};
function download(name, text) {
  const url = URL.createObjectURL(new Blob([text])); h("a", { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function exportAll() {
  const cfg = Object.fromEntries(plugins.getAll().map((p) => [p.meta.name, store.get("cfg:" + p.meta.name)]).filter((x) => x[1]));
  download("bexy-yedek.json", JSON.stringify({ bexy: 1, appearance: store.get("appearance", {}), css: store.get("css", ""), plugins: [...plugins.on], themes: [...themes.on], cfg }, null, 2));
}
async function importAll() {
  const [f] = await pick(".json,application/json"); if (!f) return;
  let d; try { d = JSON.parse(await f.text()); } catch {}
  if (d?.bexy !== 1) return toast("Bu bir Bexy yedeği değil.", { type: "error" });
  if (!(await confirm("Yedek yüklensin mi?", "Şu anki görünümün ve eklenti seçimlerin yedektekilerle değişir."))) return;
  for (const p of plugins.getAll()) plugins.disable(p.meta.name);
  for (const t of themes.getAll()) themes.disable(t.meta.name);
  for (const [n, c] of Object.entries(d.cfg || {})) if (plugins.get(n) && c && typeof c === "object") store.set("cfg:" + n, c);
  const clean = Object.fromEntries(Object.entries(d.appearance || {}).filter(([k, v]) => k in look.defaults && typeof v === typeof look.defaults[k] && !(typeof v === "string" && /[;{}<>]/.test(v))));
  store.set("appearance", clean); store.set("css", String(d.css || "")); look.apply(); hooks.customCss();
  for (const n of d.themes || []) await themes.enable(n);
  for (const n of d.plugins || []) await plugins.enable(n);
  toast("Yedek yüklendi.", { type: "success" }); render();
}

function addonPage(m, ext, noun) {
  const all = m.getAll().sort((a, b) => a.meta.name.localeCompare(b.meta.name, "tr"));
  const list = h("div", { class: m === themes ? "cards themes" : "cards" });
  const draw = () => {
    const q = query.toLocaleLowerCase("tr");
    const show = all.filter((x) => (!onlyOn || m.isEnabled(x.meta.name)) && `${x.meta.name} ${x.meta.description}`.toLocaleLowerCase("tr").includes(q));
    list.replaceChildren(...(show.length ? show.map((x) => card(m, x)) : [h("p", { class: "note" }, `Buna uyan ${noun} yok.`)]));
  };
  draw();
  return [h("div", { class: "row tools" },
    h("input", { type: "search", placeholder: `${noun[0].toLocaleUpperCase("tr") + noun.slice(1)} ara`, "aria-label": "Ara", value: query, oninput: (e) => { query = e.target.value; draw(); } }),
    h("label", { class: "check" }, h("input", { type: "checkbox", checked: onlyOn, onchange: (e) => { onlyOn = e.target.checked; draw(); } }), "Yalnızca açık olanlar"),
    h("button", { class: "btn", onclick: () => installFile(m, ext, noun) }, "Dosyadan yükle")), list];
}
async function installFile(m, ext, noun) {
  for (const f of await pick(ext, true)) {
    try {
      const code = await f.text(), meta = parseMeta(code);
      if (!meta) throw new Error("Dosyanın başında /** @name ... */ başlığı yok.");
      if (m === plugins && !(await confirm(`${meta.name} yüklensin mi?`, ["Eklentiler TEBHOS hesabına tam erişimle çalışır: mesajlarını okuyabilir, senin adına işlem yapabilir.", "Yalnızca kodunu ya da yazarını tanıdığın eklentileri yükle."], { confirmText: "Güveniyorum, yükle", danger: true }))) continue;
      m.install(code); toast(`${meta.name} yüklendi. Açmak için düğmesine dokun.`, { type: "success" });
    } catch (e) { toast(`${f.name}: ${e.message}`, { type: "error", timeout: 6000 }); }
  }
}
function card(m, x) {
  const { name, description, author, version } = x.meta, on = m.isEnabled(name);
  const has = m === plugins && on && (x.schema?.length || x.instance?.getSettingsPanel);
  const el = h("article", { class: "card" + (on ? " on" : "") },
    x.meta.colors && h("div", { class: "preview", "aria-hidden": "true" }, x.meta.colors.split(" ").map((c) => h("i", { style: { background: c } }))),
    h("div", { class: "head" }, h("h3", {}, name), toggleEl(on, () => m.toggle(name), name)),
    h("p", {}, description || ""),
    !x.builtin && h("p", { class: "note" }, `${author || "Yazar belirtilmemiş"}, ${version || "sürümsüz"}`),
    (has || !x.builtin) && h("div", { class: "row" },
      has && h("button", { class: "link", "aria-expanded": "false", onclick: (e) => {
        const s = el.querySelector(".settings");
        e.target.setAttribute("aria-expanded", String(!s));
        s ? s.remove() : el.append(h("div", { class: "settings" }, settings(x)));
      } }, "Ayarlar"),
      !x.builtin && h("button", { class: "link red", onclick: async () => (await confirm(`${name} silinsin mi?`, "İstersen dosyasından yeniden yükleyebilirsin.", { confirmText: "Sil", danger: true })) && m.remove(name) }, "Sil")));
  return el;
}
function settings(x) {
  const name = x.meta.name;
  if (x.instance?.getSettingsPanel) { const p = x.instance.getSettingsPanel(); if (typeof p === "string") { const d = h("div"); d.innerHTML = p; return d; } return p; }
  const v = plugins.settingsOf(name);
  return x.schema.map((s) => {
    const f = (val) => plugins.setSetting(name, s.id, val);
    const slow = (e) => f(e.target.value);
    const ctl = { switch: () => toggleEl(v[s.id], f), slider: () => slider(v[s.id], s.min, s.max, s.unit || "", f, s.step), color: () => colorEl(v[s.id], f), select: () => select(v[s.id], s.options, f),
      text: () => h("input", { type: "text", value: v[s.id], onchange: slow }), textarea: () => h("textarea", { rows: 4, value: v[s.id], onchange: slow }) }[s.type]();
    return field(s.name, s.note, ctl);
  });
}
