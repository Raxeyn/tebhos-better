/**
 * @name Sade Sohbet
 * @author Bexy
 * @version 1.0.0
 * @description Avatar, tepki, GIF ve önizlemeleri istediğin gibi gizler.
 */
module.exports = class {
  start() {
    const S = BexyApi.S, m = BexyApi.Tebhos.sel.messages;
    const parts = { avatars: S("Message", "messageAvatar"), reactions: S("MessageReactions", "reactionsGrid"), gifs: '[class*="EmbedGifv.module__"]', embeds: '[class*="EmbedCard.module__"],[class*="EmbedYouTube.module__"]', typing: S("TypingUsers", "typing") };
    BexyApi.DOM.addStyle(Object.entries(parts).filter(([k]) => this.settings[k]).map(([k, s]) => (k === "typing" ? s : `${m} :is(${s})`) + "{display:none!important}").join(""));
  }
  stop() {}
};
module.exports.settings = [
  { type: "switch", id: "avatars", name: "Avatarları gizle", value: false },
  { type: "switch", id: "reactions", name: "Tepkileri gizle", value: false },
  { type: "switch", id: "gifs", name: "GIF'leri gizle", value: true },
  { type: "switch", id: "embeds", name: "Bağlantı önizlemelerini gizle", value: true },
  { type: "switch", id: "typing", name: "\"Yazıyor\" bilgisini gizle", value: false },
];
