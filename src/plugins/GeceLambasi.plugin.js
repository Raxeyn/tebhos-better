/**
 * @name Gece Lambası
 * @author Bexy
 * @version 1.0.0
 * @description Akşam saatlerinde ekrana sıcak bir filtre koyar, gözünü yormaz.
 */
module.exports = class {
  start() {
    const f = BexyApi.DOM.mount(BexyApi.DOM.createElement("div", { "aria-hidden": "true", style: { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "2147482000", mixBlendMode: "multiply", transition: "opacity 1s", background: `rgb(255,${255 - this.settings.power},${255 - this.settings.power * 1.8})` } }));
    const tick = () => { const h = new Date().getHours(), { from, to } = this.settings; f.style.opacity = (from === to || (from < to ? h >= from && h < to : h >= from || h < to)) ? 1 : 0; };
    tick(); BexyApi.DOM.interval(tick, 30000);
  }
  stop() {}
};
module.exports.settings = [
  { type: "slider", id: "power", name: "Sıcaklık", min: 10, max: 110, value: 50 },
  { type: "slider", id: "from", name: "Başlangıç saati", min: 0, max: 23, unit: ":00", value: 20 },
  { type: "slider", id: "to", name: "Bitiş saati", min: 0, max: 23, unit: ":00", value: 7 },
];
