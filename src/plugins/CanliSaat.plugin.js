/**
 * @name Canlı Saat
 * @author Bexy
 * @version 1.0.0
 * @description Kanal başlığına canlı saat ekler.
 */
module.exports = class {
  start() {
    BexyApi.DOM.addStyle(`.bexy-clock{align-self:center;padding:0 10px;font-size:14px;font-variant-numeric:tabular-nums;color:var(--text-chat);white-space:nowrap;order:-1}`);
    const all = new Map();
    const text = () => new Date().toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit", second: this.settings.seconds ? "2-digit" : undefined });
    BexyApi.DOM.onAdded(BexyApi.Tebhos.sel.headerRight, (el) => { const c = BexyApi.DOM.createElement("time", { class: "bexy-clock" }, text()); el.append(c); all.set(el, c); }, (el) => { all.get(el)?.remove(); all.delete(el); });
    BexyApi.DOM.interval(() => { const t = text(); for (const c of all.values()) if (c.textContent !== t) c.textContent = t; }, 1000);
  }
  stop() {}
};
module.exports.settings = [{ type: "switch", id: "seconds", name: "Saniyeyi göster", value: false }];
