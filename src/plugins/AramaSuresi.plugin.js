/**
 * @name Arama Süresi
 * @author Bexy
 * @version 1.0.0
 * @description Sesli kanalda ne kadar kaldığını gösterir.
 */
module.exports = class {
  start() {
    BexyApi.DOM.addStyle(`.bexy-call{padding:4px 12px;font-size:13px;font-variant-numeric:tabular-nums;color:var(--status-online,#3ba55d)}`);
    let since = 0;
    const box = BexyApi.DOM.mount(BexyApi.DOM.createElement("div", { class: "bexy-call" }));
    box.style.display = "none";
    BexyApi.DOM.interval(() => {
      const w = document.querySelector(BexyApi.Tebhos.sel.voiceConnection), live = w && [...w.children].some((c) => c !== box);
      if (!live) { since = 0; box.style.display = "none"; return; }
      since ||= Date.now();
      if (box.parentElement !== w) w.append(box);
      const s = Math.floor((Date.now() - since) / 1000), z = (n) => String(n).padStart(2, "0");
      box.style.display = ""; box.textContent = `Seste: ${s >= 3600 ? Math.floor(s / 3600) + ":" : ""}${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`;
    }, 1000);
  }
  stop() {}
};
