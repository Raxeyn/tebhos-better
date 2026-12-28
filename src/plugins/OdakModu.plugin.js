/**
 * @name Odak Modu
 * @author Bexy
 * @version 1.0.0
 * @description Alt+O ile sunucu, kanal ve üye listelerini gizler; yalnızca sohbet kalır.
 */
module.exports = class {
  start() {
    const { sel } = BexyApi.Tebhos;
    BexyApi.DOM.addStyle(["rail", "side", "members"].map((k, i) => this.settings[k] ? `html.bexy-focus :is(${[sel.guildRail, sel.sidebar, sel.members][i]}){display:none!important}` : "").join(""));
    BexyApi.DOM.listen(window, "keydown", (e) => {
      if (e.altKey && !e.ctrlKey && e.code === "KeyO") { e.preventDefault(); BexyApi.UI.showToast(document.documentElement.classList.toggle("bexy-focus") ? "Odak modu açık. Kapatmak için Alt+O." : "Odak modu kapalı."); }
    }, true);
  }
  stop() { document.documentElement.classList.remove("bexy-focus"); }
};
module.exports.settings = [
  { type: "switch", id: "rail", name: "Sunucu listesini gizle", value: true },
  { type: "switch", id: "side", name: "Kanal listesini gizle", value: true },
  { type: "switch", id: "members", name: "Üye listesini gizle", value: true },
];
