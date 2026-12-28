/**
 * @name Balon Sohbet
 * @author Bexy
 * @version 1.0.0
 * @description Mesajları konuşma balonuna çevirir; seninkiler farklı renkte olur.
 */
module.exports = class {
  start() {
    const { sel } = BexyApi.Tebhos, r = this.settings.round;
    BexyApi.DOM.addStyle(`${sel.message} ${sel.messageText}:not(:empty){width:fit-content;max-width:min(100%,46rem);padding:.45em .8em;margin-top:2px;border-radius:${r}px;border-top-left-radius:4px;background:var(--background-modifier-selected)}
[data-flx-author-self="true"] ${sel.messageText}:not(:empty){background:${this.settings.color};color:${this.ink()}}`);
  }
  ink() { const n = parseInt(this.settings.color.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 140 ? "#111" : "#fff"; }
  stop() {}
};
module.exports.settings = [
  { type: "color", id: "color", name: "Senin balonun", value: "#ff7a5c" },
  { type: "slider", id: "round", name: "Yuvarlaklık", min: 4, max: 28, unit: " px", value: 16 },
];
