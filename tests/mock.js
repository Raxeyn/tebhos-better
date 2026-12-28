let n = 0;
window.say = (who, text, self = false) => {
  const d = document.createElement("div"); d.className = "m Message.module__message___x";
  Object.assign(d.dataset, { flxMessageId: ++n, flxAuthorId: who === "Ece" ? "11" : who === "Mert" ? "22" : "33", flxAuthorName: who, flxAuthorSelf: String(self) });
  d.innerHTML = '<b class="Message.module__messageUsername___x"></b><div class="Message.module__messageText___x"></div>';
  d.children[0].textContent = who; d.children[1].textContent = text; document.getElementById("ms").append(d);
};
say("Ece", "Akşam oyuna giren var mı?"); say("Mert", "Önemli duyuru: turnuva saat 21:00'de."); say("Raxeyn", "Ben varım!", true);
window.appKeys = 0; addEventListener("keydown", () => window.appKeys++);
