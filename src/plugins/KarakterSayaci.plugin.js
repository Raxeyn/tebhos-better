/**
 * @name Karakter Sayacı
 * @author Bexy
 * @version 1.0.0
 * @description Yazarken karakter ve kelime sayısını yazı kutusunun köşesinde gösterir.
 */
module.exports = class {
  start() {
    BexyApi.DOM.addStyle(`.bexy-count{position:absolute;right:10px;top:-22px;padding:1px 8px;border-radius:8px;font-size:12px;font-variant-numeric:tabular-nums;color:var(--text-chat);background:var(--background-textarea);pointer-events:none;z-index:5}`);
    const { composer, sel } = BexyApi.Tebhos;
    const box = BexyApi.DOM.createElement("div", { class: "bexy-count" });
    BexyApi.DOM.mount(box);
    const update = () => {
      const el = composer(), text = (el?.innerText || "").trim(), home = el?.closest(sel.composerBox) || el?.parentElement;
      box.hidden = !text; box.style.display = text ? "" : "none";
      if (!text || !home) return;
      if (box.parentElement !== home) { if (getComputedStyle(home).position === "static") home.style.position = "relative"; home.append(box); }
      box.textContent = `${[...text].length} karakter, ${text.split(/\s+/).length} kelime`;
    };
    BexyApi.DOM.interval(update, 1000);
    BexyApi.DOM.listen(document, "input", () => setTimeout(update), true);
  }
  stop() {}
};
