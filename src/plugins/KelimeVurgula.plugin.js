/**
 * @name Kelime Vurgula
 * @author Bexy
 * @version 1.0.0
 * @description Seçtiğin kelimeleri mesajlarda renklendirir.
 */
// CSS Highlight API kullanır; mesajların HTML'ine dokunmaz.
module.exports = class {
  start() {
    if (!window.Highlight || !CSS.highlights) throw new Error("Bu tarayıcı vurgulamayı desteklemiyor.");
    const words = this.settings.words.split(",").map((w) => w.trim().toLocaleLowerCase("tr")).filter(Boolean);
    const { sel } = BexyApi.Tebhos;
    BexyApi.DOM.addStyle(`::highlight(bexy-words){background:${this.settings.color};color:#111}`);
    const paint = () => {
      const ranges = [];
      if (words.length) for (const el of document.querySelectorAll(sel.messageText)) {
        const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (it.nextNode()) {
          const n = it.currentNode, t = n.data.toLocaleLowerCase("tr");
          if (t.length !== n.data.length) continue;
          for (const w of words) for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + w.length)) { const r = new Range(); r.setStart(n, i); r.setEnd(n, i + w.length); ranges.push(r); }
        }
      }
      CSS.highlights.set("bexy-words", new Highlight(...ranges));
    };
    const soon = BexyApi.Utils.debounce(paint, 120);
    BexyApi.Tebhos.onMessage(soon);
    BexyApi.DOM.interval(paint, 3000);
  }
  stop() { CSS.highlights?.delete("bexy-words"); }
};
module.exports.settings = [
  { type: "text", id: "words", name: "Kelimeler", note: "Virgülle ayır", value: "duyuru, önemli" },
  { type: "color", id: "color", name: "Renk", value: "#ffd166" },
];
