# Eklenti ve tema yazma

## Eklenti

`Ad.plugin.js` dosyası, başlık ve `start`/`stop` içeren bir sınıftan oluşur:

```js
/**
 * @name Selamcı
 * @author Sen
 * @version 1.0.0
 * @description Yeni mesajda bildirim gösterir.
 */
module.exports = class {
  start() {
    BexyApi.Tebhos.onMessage((m) => {
      if (m.text.includes(this.settings.word)) BexyApi.UI.showToast(`${m.authorName}: ${m.text}`);
    });
  }
  stop() {}
};
module.exports.settings = [{ type: "text", id: "word", name: "Kelime", value: "selam" }];
```

`BexyApi` ile eklenen stil, dinleyici, zamanlayıcı ve öğeler eklenti kapanınca kendiliğinden temizlenir. `stop` içinde yalnızca kendi yaptıklarını geri al.

| Bölüm | İşlevler |
|---|---|
| `DOM` | `addStyle(id?, css)`, `removeStyle`, `createElement`, `mount(el, parent?)`, `onAdded(seçici, eklendi, kalktı?)`, `listen(hedef, olay, f)`, `interval(f, ms)` |
| `Data` | `load(k)`, `save(k, v)`, `delete(k)` |
| `UI` | `showToast(metin, {type, timeout})`, `alert`, `showConfirmationModal(başlık, içerik, {onConfirm})` |
| `Patcher` | `before`, `after`, `instead` (`nesne, "ad", f`), `unpatchAll` |
| `Tebhos` | `onMessage(f)`, `composer()`, `insertText(metin)`, `sel` (hazır seçiciler) |
| `Plugins`, `Themes` | `getAll`, `isEnabled`, `enable`, `disable`, `toggle`, `reload` |

Ayar türleri: `switch`, `slider` (`min`, `max`, `step`, `unit`), `color`, `select` (`options`), `text`, `textarea`. Ayar değişince eklenti yeniden başlar; bunu istemezsen `onSettings(id, değer)` tanımla.

`BdApi` aynı nesnenin diğer adıdır. `BdApi.Webpack` ve `BdApi.React` yoktur.

## Tema

```css
/**
 * @name Benim Temam
 * @description Kısa açıklama
 * @colors #101820 #f2f2f2 #fee715
 */
:root {
  --bexy-base: #101820;
  --bexy-text: #f2f2f2;
  --bexy-accent: #fee715;
  --bexy-on-accent: #101820; /* vurgu rengi üstündeki yazı */
}
```

Kalan yüzeyler bu renklerden hesaplanır. Tek tek öğeleri de değiştirebilirsin; sınıf adlarının sonundaki rastgele kısım değiştiği için `[class*="ChannelItem.module__channelItem___"]` biçiminde seç.
