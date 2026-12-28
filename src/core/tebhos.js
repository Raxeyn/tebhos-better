// TEBHOS arayüzüne dokunan her şey burada: uygulama güncellenirse yalnızca bu dosya düzeltilir.
import { S, watch } from "./dom.js";

export const sel = {
  message: "[data-flx-message-id]",
  messageText: S("Message", "messageText"),
  username: S("Message", "messageUsername"),
  composer: `${S("LexicalChannelTextareaContent", "composerEditable")}, [data-channel-textarea] [data-lexical-editor], [data-lexical-editor="true"]`,
  composerBox: S("TextareaInput", "textareaOuter"),
  chat: S("ChannelChatLayout", "container"),
  messages: S("ChannelMessages", "messagesWrapper"),
  headerRight: S("ChannelHeader", "headerRightSection"),
  guildRail: S("GuildsLayout", "guildListScrollerWrapper"),
  sidebar: `${S("GuildNavbar", "guildNavbarContainer")}, ${S("DirectMessageLayout", "dmListColumn")}`,
  members: S("MemberListContainer", "memberListContainer"),
  userControls: S("UserArea", "controlsContainer"),
  voiceConnection: S("UserArea", "voiceConnectionWrapper"),
  mobileNav: S("MobileBottomNav", "container"),
};

export const composer = () => document.activeElement?.closest?.(sel.composer) || document.querySelector(sel.composer);

export function insertText(text, el = composer()) {
  if (!el) return false;
  el.focus();
  return document.execCommand("insertText", false, text);
}
export function messageInfo(el) {
  const d = el.dataset;
  return {
    el, id: d.flxMessageId, channelId: d.flxChannelId, guildId: d.flxGuildId, authorId: d.flxAuthorId,
    authorName: d.flxAuthorName || d.flxAuthorUsername, self: d.flxAuthorSelf === "true" || d.flxAuthorSelf === "",
    bot: d.flxAuthorBot === "true", text: el.querySelector(sel.messageText)?.textContent ?? "",
  };
}
export const onMessage = (cb) => watch(sel.message, (el) => cb(messageInfo(el)));
