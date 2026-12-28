/**
 * @name Panel Genişliği
 * @author Bexy
 * @version 1.0.0
 * @description Kanal ve üye listelerinin genişliğini ayarlar. Geniş ekranda çalışır.
 */
module.exports = class {
  start() { BexyApi.DOM.addStyle(`@media(min-width:721px){html{--layout-sidebar-width:${this.settings.side}px!important;--layout-member-list-width:${this.settings.members}px!important}}`); }
  stop() {}
};
module.exports.settings = [
  { type: "slider", id: "side", name: "Kanal listesi", min: 200, max: 480, unit: " px", value: 280 },
  { type: "slider", id: "members", name: "Üye listesi", min: 160, max: 420, unit: " px", value: 240 },
];
