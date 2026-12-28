# Bexy

TEBHOS'a eklenti, tema, arka plan ve özel CSS ekler. Windows, Android, iPhone ve tarayıcıda çalışır.

Bexy bağımsız bir topluluk projesidir; TEBHOS ve BetterDiscord ile bağlantısı yoktur. Fikri BetterDiscord'dan alır, kodu sıfırdan yazılmıştır.

## Neler var

- **17 eklenti:** Karakter Sayacı, Odak Modu, Gizlilik Perdesi, Hızlı Metin, Kelime Vurgula, Balon Sohbet, Hava Efekti ve diğerleri
- **8 tema**, ayrıca kendi vurgu, zemin ve yazı rengin
- **Arka plan:** hareketli renk geçişi, resim, GIF ya da video; bulanıklık, karartma ve panel doluluğu ayarı
- **Yazı tipi, yazı boyutu, köşe yuvarlaklığı**
- **Canlı CSS düzenleyici**
- **Dosyadan eklenti ve tema yükleme** (`.plugin.js`, `.theme.css`)
- **Yedek alma ve geri yükleme**

Paneli **Alt+B** ile, bilgisayarda kullanıcı alanındaki, telefonda alt menüdeki Bexy düğmesiyle açarsın.

## Kurulum

| Cihaz | Yol |
|---|---|
| Windows | [Releases](https://github.com/Raxeyn/tebhos-better/releases/latest) sayfasından `Bexy-win-x64.exe`. Resmî TEBHOS uygulamasına dokunmaz. |
| Android | Aynı sayfadan `Bexy-android.apk` |
| iPhone, iPad | [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) uygulaması ve [bexy.user.js](https://raw.githubusercontent.com/Raxeyn/tebhos-better/main/dist/bexy.user.js), Safari'de |
| Tarayıcı | Tampermonkey ve [bexy.user.js](https://raw.githubusercontent.com/Raxeyn/tebhos-better/main/dist/bexy.user.js) |
| Chrome uzantısı | `npm ci && npm run build`, sonra `chrome://extensions` > Geliştirici modu > Paketlenmemiş öğe yükle > `extension/` |

Windows kurulum dosyası imzalı değildir, SmartScreen uyarı gösterir. Android uygulamasında geçiş anahtarıyla giriş çalışmayabilir; e-posta ile giriş yap.

## Bilmen gerekenler

- BetterDiscord eklentilerinin çoğu Discord'un iç modüllerini kullanır ve TEBHOS'ta **çalışmaz**. Yalnızca DOM, Data, UI ve Patcher kullanan basit eklentiler çalışabilir.
- Dışarıdan yüklenen eklentiler hesabına tam erişimle çalışır. Tanımadığın kodu yükleme.
- TEBHOS Pro'nun ücretli özelliklerini açmaz.
- TEBHOS güncellenince bir parça bozulabilir. Arayüz seçicileri tek dosyadadır: `src/core/tebhos.js`.
- Bir şey bozulursa adresin sonuna `#bexy-safe` ekleyip yenile; eklentiler kapalı açılır.

## Geliştirme

```sh
npm ci
npm run build   # bütün paketleri src/ klasöründen üretir
npm test        # TEBHOS'un güvenlik politikasını taklit eden sayfada tarayıcı testi
cd desktop && npm i && npm start
```

`v1.0.0` gibi bir etiket gönderince GitHub Actions kurulum dosyalarını derleyip Releases'a koyar. Site `docs/` klasöründedir (Settings > Pages > `main` / `docs`).

Eklenti yazmak için: [docs/EKLENTI-YAZMA.md](docs/EKLENTI-YAZMA.md)
