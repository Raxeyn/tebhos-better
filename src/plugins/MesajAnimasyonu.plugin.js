/**
 * @name Mesaj Animasyonu
 * @author Bexy
 * @version 1.0.0
 * @description Yeni gelen mesajlar yumuşak bir hareketle belirir.
 */
module.exports = class {
  start() {
    const since = Date.now(), seen = new Set();
    BexyApi.Tebhos.onMessage((m) => {
      if (seen.has(m.id)) return; seen.add(m.id);
      if (seen.size > 2000) seen.delete(seen.values().next().value);
      // Kanal açılırken topluca gelenleri oynatma, yalnızca listenin sonuna ekleneni oynat.
      this.burst = Date.now() - (this.last || since) < 60 ? (this.burst || 0) + 1 : 0; this.last = Date.now();
      const all = document.querySelectorAll(BexyApi.Tebhos.sel.message);
      if (this.burst || all[all.length - 1] !== m.el || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const from = { kay: "translateY(14px)", yandan: "translateX(-24px)", buyu: "scale(.94)" }[this.settings.kind];
      m.el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration: this.settings.ms, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }
  stop() {}
};
module.exports.settings = [
  { type: "select", id: "kind", name: "Hareket", options: { kay: "Alttan kay", yandan: "Yandan gel", buyu: "Büyü" }, value: "kay" },
  { type: "slider", id: "ms", name: "Süre", min: 100, max: 800, step: 50, unit: " ms", value: 250 },
];
