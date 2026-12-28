/**
 * @name Yazım Efekti
 * @author Bexy
 * @version 1.0.0
 * @description Mesaj yazarken imleçten kıvılcım çıkarır.
 */
module.exports = class {
  start() {
    BexyApi.DOM.addStyle(`.bexy-spark{position:fixed;width:6px;height:6px;border-radius:50%;pointer-events:none;z-index:9000}`);
    const colors = ["#ff7a5c", "#ffd166", "#5fd3b0", "#8ab4ff"];
    BexyApi.DOM.listen(document, "input", (e) => {
      if (!e.target.closest?.(BexyApi.Tebhos.sel.composer) || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const s = getSelection(); if (!s.rangeCount) return;
      const b = s.getRangeAt(0).getBoundingClientRect(); if (!b.x && !b.y) return;
      for (let i = 0; i < this.settings.count; i++) {
        const d = BexyApi.DOM.createElement("i", { class: "bexy-spark", style: { left: b.x + "px", top: b.y + b.height / 2 + "px", background: colors[i % 4] } });
        document.body.append(d);
        const a = Math.random() * 6.3, r = 20 + Math.random() * 30;
        d.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.2)` }], { duration: 450, easing: "ease-out" }).onfinish = () => d.remove();
      }
    }, true);
  }
  stop() { for (const d of document.querySelectorAll(".bexy-spark")) d.remove(); }
};
module.exports.settings = [{ type: "slider", id: "count", name: "Kıvılcım sayısı", min: 1, max: 12, value: 5 }];
