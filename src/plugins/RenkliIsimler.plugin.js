/**
 * @name Renkli İsimler
 * @author Bexy
 * @version 1.0.0
 * @description Herkese kalıcı bir isim rengi verir; kalabalık sohbeti takip etmek kolaylaşır.
 */
module.exports = class {
  start() {
    const { sel, onMessage } = BexyApi.Tebhos, rules = new Map();
    const flush = BexyApi.Utils.debounce(() => { if (this.on) BexyApi.DOM.addStyle([...rules.values()].join("")); }, 60);
    this.on = true;
    onMessage((m) => {
      if (!/^\w+$/.test(m.authorId || "") || rules.has(m.authorId)) return;
      let n = 7; for (const c of m.authorId) n = (n * 31 + c.charCodeAt(0)) >>> 0;
      rules.set(m.authorId, `[data-flx-author-id="${m.authorId}"] ${sel.username},[data-flx-author-id="${m.authorId}"] ${sel.username} *{color:hsl(${n % 360} 75% ${this.settings.light}%)!important}`);
      flush();
    });
  }
  stop() { this.on = false; }
};
module.exports.settings = [{ type: "slider", id: "light", name: "Açıklık", note: "Açık temada düşür", min: 25, max: 85, unit: "%", value: 70 }];
