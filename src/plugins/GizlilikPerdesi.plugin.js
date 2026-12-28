/**
 * @name Gizlilik Perdesi
 * @author Bexy
 * @version 1.0.0
 * @description Pencereden ayrıldığında mesajları bulanıklaştırır. Yanından geçen okuyamaz.
 */
module.exports = class {
  start() {
    const { sel } = BexyApi.Tebhos, root = document.documentElement;
    BexyApi.DOM.addStyle(`html.bexy-veil :is(${sel.messages},${sel.sidebar}){filter:blur(${this.settings.amount}px)!important}` +
      (this.settings.hover ? `${sel.messages} :is(${sel.message}):not(:hover){filter:blur(${this.settings.amount}px)}` : ""));
    BexyApi.DOM.listen(window, "blur", () => root.classList.add("bexy-veil"));
    BexyApi.DOM.listen(window, "focus", () => root.classList.remove("bexy-veil"));
  }
  stop() { document.documentElement.classList.remove("bexy-veil"); }
};
module.exports.settings = [
  { type: "slider", id: "amount", name: "Bulanıklık", min: 3, max: 24, unit: " px", value: 10 },
  { type: "switch", id: "hover", name: "Hep açık", note: "Mesajlar yalnızca üzerine gelince okunur", value: false },
];
