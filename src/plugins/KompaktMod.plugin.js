/**
 * @name Kompakt Mod
 * @author Bexy
 * @version 1.0.0
 * @description Boşlukları daraltır, ekrana daha çok mesaj ve kanal sığar.
 */
module.exports = class {
  start() {
    BexyApi.DOM.addStyle(`html{--message-group-spacing:${this.settings.gap}px!important;--guild-list-item-box-size:2.5rem!important;--guild-icon-size:2.25rem!important;--layout-guild-list-width:4rem!important;--member-list-item-padding-block:.1rem!important;--friend-row-padding-block:.4rem!important;--layout-header-height:3rem!important}`);
  }
  stop() {}
};
module.exports.settings = [{ type: "slider", id: "gap", name: "Mesaj aralığı", min: 0, max: 16, unit: " px", value: 6 }];
