/**
 * @name Hızlı Metin
 * @author Bexy
 * @version 1.0.0
 * @description Kısaltmaları uzun metne çevirir: ;slm yazıp boşluğa bas.
 */
module.exports = class {
  start() {
    const map = new Map(this.settings.list.split("\n").map((l) => { const i = l.indexOf("="); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; }).filter(Boolean));
    BexyApi.DOM.listen(document, "keydown", (e) => {
      if (e.key !== " " || e.isComposing) return;
      const el = e.target.closest?.(BexyApi.Tebhos.sel.composer), s = getSelection();
      if (!el || !s.isCollapsed || s.anchorNode?.nodeType !== 3) return;
      const word = s.anchorNode.data.slice(0, s.anchorOffset).match(/\S+$/)?.[0], full = map.get(word);
      if (!full) return;
      e.preventDefault(); e.stopPropagation();
      s.setBaseAndExtent(s.anchorNode, s.anchorOffset - word.length, s.anchorNode, s.anchorOffset);
      // Lexical seçim değişimini bir sonraki turda görür.
      setTimeout(() => BexyApi.Tebhos.insertText(full + " ", el), 20);
    }, true);
  }
  stop() {}
};
module.exports.settings = [{ type: "textarea", id: "list", name: "Kısaltmalar", note: "Her satıra bir tane: kısaltma = metin", value: ";slm = Selam, nasılsın?\n;tsk = Teşekkür ederim!\n;omw = Yoldayım, birazdan oradayım." }];
