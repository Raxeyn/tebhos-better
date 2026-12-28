/**
 * @name Hava Efekti
 * @author Bexy
 * @version 1.0.0
 * @description Ekrana kar, kabarcık ya da ateş böceği yağdırır.
 */
module.exports = class {
  start() {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) BexyApi.UI.showToast("Cihazında hareket azaltma açık, efekt gösterilmiyor.");
    else this.run();
  }
  run() {
    const c = BexyApi.DOM.mount(BexyApi.DOM.createElement("canvas", { "aria-hidden": "true", style: { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "8000" } }));
    const g = c.getContext("2d"), { kind, count } = this.settings, rnd = Math.random;
    const size = () => { c.width = innerWidth; c.height = innerHeight; };
    size(); BexyApi.DOM.listen(window, "resize", size);
    const dots = Array.from({ length: count }, () => ({ x: rnd(), y: rnd(), r: 1 + rnd() * 3, v: 0.3 + rnd(), p: rnd() * 6.3 }));
    let last = 0;
    const draw = (t) => {
      this.raf = requestAnimationFrame(draw);
      if (t - last < 32) return;
      const dt = Math.min(t - last, 100) / 1000; last = t;
      g.clearRect(0, 0, c.width, c.height);
      for (const d of dots) {
        d.y += (kind === "kar" ? 1 : kind === "kabarcik" ? -1 : Math.sin(t / 2000 + d.p) * 0.3) * d.v * 0.06 * dt;
        d.x += Math.sin(t / 1500 + d.p) * 0.012 * dt;
        d.y = (d.y + 1.02) % 1.02; d.x = (d.x + 1) % 1;
        const x = d.x * c.width, y = d.y * c.height;
        g.beginPath(); g.arc(x, y, kind === "kabarcik" ? d.r * 2 : d.r, 0, 6.3);
        if (kind === "kabarcik") { g.strokeStyle = "rgba(190,235,255,.5)"; g.stroke(); }
        else { g.fillStyle = kind === "kar" ? "rgba(255,255,255,.75)" : `rgba(255,226,120,${0.25 + 0.55 * Math.abs(Math.sin(t / 900 + d.p))})`; g.fill(); }
      }
    };
    this.raf = requestAnimationFrame(draw);
  }
  stop() { cancelAnimationFrame(this.raf); }
};
module.exports.settings = [
  { type: "select", id: "kind", name: "Efekt", options: { kar: "Kar", kabarcik: "Kabarcık", bocek: "Ateş böceği" }, value: "kar" },
  { type: "slider", id: "count", name: "Yoğunluk", min: 10, max: 200, value: 60 },
];
