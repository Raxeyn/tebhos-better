/**
 * @name Büyük Emoji
 * @author Bexy
 * @version 1.0.0
 * @description Emojileri büyütür.
 */
module.exports = class {
  start() { BexyApi.DOM.addStyle(`html{--emoji-size-emoji:${this.settings.inline}em!important;--emoji-size-jumbo-emoji:${this.settings.jumbo}rem!important}`); }
  stop() {}
};
module.exports.settings = [
  { type: "slider", id: "inline", name: "Yazı içinde", min: 1, max: 4, step: 0.1, unit: "×", value: 2 },
  { type: "slider", id: "jumbo", name: "Tek başına", min: 2, max: 10, step: 0.5, unit: "×", value: 5 },
];
