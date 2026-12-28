import { chromium } from "playwright";
import http from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";

// TEBHOS'un canlı script-src ve img-src kurallarının ilgili kısmı.
const csp = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self' blob: data:; object-src 'none'";
const dir = import.meta.dirname, srv = http.createServer(async (q, r) => {
  const js = q.url.startsWith("/mock.js");
  r.writeHead(200, { "content-type": js ? "text/javascript" : "text/html; charset=utf-8", "content-security-policy": csp });
  r.end(await readFile(`${dir}/mock.${js ? "js" : "html"}`));
}).listen(0);
const url = `http://localhost:${srv.address().port}/`, bundle = await readFile(`${dir}/../dist/bexy.js`, "utf8");
await mkdir(dir + "/shots", { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const errors = [];
async function page(opt) {
  const c = await browser.newContext(opt); await c.addInitScript(bundle);
  const p = await c.newPage(); p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(url); await p.waitForTimeout(300); return p;
}
const v = (p, name, s = "html") => p.evaluate(([n, s]) => getComputedStyle(document.querySelector(s)).getPropertyValue(n).trim(), [name, s]);
const bg = (p, s) => p.evaluate((s) => getComputedStyle(document.querySelector(s)).backgroundColor, s);
let count = 0; const ok = (n) => console.log("✓", n, ++count && "");

const p = await page({ viewport: { width: 1280, height: 800 } });
await p.click(".bexy-entry.bar"); assert(await p.locator(".panel").isVisible()); ok("panel kullanıcı alanındaki düğmeden açılıyor");
assert.equal(await p.locator(".bexy-entry.float").count(), 0);

const before = await p.evaluate(() => appKeys);
await p.click("[data-tab=plugins]"); await p.fill("input[type=search]", "saat"); await p.press("input[type=search]", "x");
assert.equal(await p.evaluate(() => appKeys), before); ok("panelde yazılanlar uygulamaya sızmıyor");
await p.fill("input[type=search]", "");

const names = await p.evaluate(() => BexyApi.Plugins.getAll().map((x) => x.name));
for (const n of names) {
  await p.evaluate((n) => BexyApi.Plugins.enable(n), n); await p.waitForTimeout(40);
  assert(await p.evaluate((n) => BexyApi.Plugins.isEnabled(n), n), n);
}
await p.waitForTimeout(1200);
assert(await p.locator(".bexy-clock").count()); assert.match(await p.locator(".bexy-entry.bar").getAttribute("title"), /Bexy/);
assert.equal(await p.evaluate(() => CSS.highlights.get("bexy-words").size), 2); ok(`${names.length} eklentinin hepsi açılıyor`);
await p.screenshot({ path: dir + "/shots/plugins.png" });
await p.keyboard.press("Escape"); assert.equal(await p.locator(".panel").count(), 0);

await p.click("#ed"); await p.keyboard.type("hey ;slm "); await p.waitForTimeout(100);
assert.match((await p.textContent("#ed")).replace(/\u00a0/g, " "), /^hey Selam, nasılsın\? $/); ok("Hızlı Metin kısaltmayı açıyor");
await p.waitForTimeout(100); assert.match(await p.textContent(".bexy-count"), /karakter/); ok("Karakter Sayacı sayıyor");
await p.keyboard.press("Alt+o"); assert(!(await p.locator(".rail").isVisible())); await p.keyboard.press("Alt+o"); assert(await p.locator(".rail").isVisible()); ok("Odak Modu");
await p.evaluate(() => { voice.innerHTML = "<b>Bağlı</b>"; }); await p.waitForTimeout(2200); assert.match(await p.textContent(".bexy-call"), /Seste: 00:0/); ok("Arama Süresi");
await p.evaluate(() => say("Ece", "yeni mesaj")); await p.waitForTimeout(150);
await p.evaluate((ns) => ns.forEach((n) => BexyApi.Plugins.disable(n)), names); await p.waitForTimeout(100);
assert.equal(await p.locator(".bexy-clock,.bexy-count,.bexy-call,canvas").count(), 0);
assert.equal(await p.evaluate(() => [...document.querySelectorAll("style[data-bexy]")].filter((s) => BexyApi.Plugins.getAll().some((x) => s.dataset.bexy.startsWith(x.name))).length), 0); ok("kapatılan eklenti iz bırakmıyor");

await p.evaluate(() => BexyApi.Themes.enable("Orman"));
assert.equal(await v(p, "--bexy-base"), "#10190f"); const forest = await bg(p, ".chat"); await p.evaluate(() => BexyApi.Themes.enable("Lavanta")); assert.notEqual(await bg(p, ".chat"), forest);
assert.equal(await p.evaluate(() => BexyApi.Themes.isEnabled("Orman")), false); ok("temalar uygulanıyor, aynı anda bir tane");
assert.deepEqual(await p.evaluate(() => { const c = getComputedStyle(cta); return [c.backgroundColor, c.color]; }), ["rgb(109, 69, 196)", "rgb(255, 255, 255)"]); ok("vurgu rengi üstündeki yazı okunuyor");
await p.evaluate(() => BexyApi.Themes.disable("Lavanta")); assert.equal(await bg(p, ".chat"), "rgb(26, 26, 31)"); ok("tema kapanınca TEBHOS renkleri geri geliyor");

await p.keyboard.press("Alt+b"); await p.click("[data-tab=look]"); await p.click("text=Renk geçişi"); await p.waitForTimeout(100);
assert.match(await bg(p, ".chat"), /0\.62/); assert.doesNotMatch(await bg(p, "#modal"), /\/ 0\.|, 0\./); ok("renk geçişi arka planı görünüyor, pencereler okunur kalıyor");
await p.screenshot({ path: dir + "/shots/look.png" });
await p.click("text=Resim veya video");
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
let [fc] = await Promise.all([p.waitForEvent("filechooser"), p.click("text=Dosya seç")]); await fc.setFiles({ name: "a.png", mimeType: "image/png", buffer: png }); await p.waitForTimeout(400);
assert.equal(await p.evaluate(() => document.querySelector("#bexy-bg img")?.naturalWidth), 1); ok("resim arka planı CSP altında yükleniyor");

await p.click("[data-tab=css]"); await p.fill("textarea.code", "body{outline:3px solid rgb(1, 2, 3)}"); assert.match(await p.evaluate(() => getComputedStyle(document.body).outlineColor), /1, 2, 3/); ok("Özel CSS canlı");

await p.click("[data-tab=plugins]");
const upload = async (name, code) => { [fc] = await Promise.all([p.waitForEvent("filechooser"), p.click("text=Dosyadan yükle")]); await fc.setFiles({ name, mimeType: "text/javascript", buffer: Buffer.from(code) }); };
await upload("t.plugin.js", `/**\n * @name Dis Eklenti\n * @version 2.0.0\n */\nmodule.exports = class { start(){ BdApi.DOM.addStyle("t","body{--t:1}"); BdApi.Data.save("Dis Eklenti","k",5); this.k=BdApi.Data.load("Dis Eklenti","k"); window.__t=this.k; } stop(){ BdApi.DOM.removeStyle("t"); window.__t=0; } };`);
await p.click("text=Güveniyorum, yükle"); await p.waitForTimeout(100); await p.evaluate(() => BexyApi.Plugins.enable("Dis Eklenti")); assert.equal(await p.evaluate(() => __t), 5); ok("dışarıdan BetterDiscord biçimli eklenti CSP altında çalışıyor");
errors.length && assert.deepEqual(errors, []);
await upload("d.plugin.js", `/**\n * @name Discord Isi\n */\nmodule.exports = class { start(){ BdApi.Webpack.getModule(()=>1) } stop(){} };`);
await p.click("text=Güveniyorum, yükle"); await p.waitForTimeout(100); await p.evaluate(() => BexyApi.Plugins.enable("Discord Isi")); assert.equal(await p.evaluate(() => BexyApi.Plugins.isEnabled("Discord Isi")), false); ok("Discord'a özgü eklenti çökertmeden kapanıyor");
await upload("e.plugin.js", `/**\n * @name Bozuk\n */\nmodule.exports = class {{{`); await p.click("text=Güveniyorum, yükle"); await p.waitForTimeout(100); await p.evaluate(() => BexyApi.Plugins.enable("Bozuk")); assert.equal(await p.evaluate(() => BexyApi.Plugins.isEnabled("Bozuk")), false); ok("bozuk eklenti çökertmiyor");
errors.length = 0;

await p.reload(); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => __t), 5); assert(await p.locator("#bexy-bg img").count()); ok("ayarlar yenilemede korunuyor");
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500); assert(await p.evaluate(() => BexyApi.Plugins.isEnabled("Dis Eklenti"))); ok("localStorage silinse de yedekten dönüyor");
await p.goto(url + "#bexy-safe"); await p.reload(); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => window.__t), undefined); ok("güvenli mod");

const m = await page({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await m.tap(".bexy-entry.nav"); assert(await m.locator(".panel").isVisible());
await m.tap("text=Renk geçişi"); await m.screenshot({ path: dir + "/shots/mobile-look.png" }); await m.tap("[data-tab=themes]"); await m.waitForTimeout(100); await m.screenshot({ path: dir + "/shots/mobile-themes.png" });
assert(await m.evaluate(() => document.querySelector("bexy-root").shadowRoot.querySelector(".body").scrollWidth <= 390)); ok("mobil panel alt menüden açılıyor ve taşmıyor");
assert.deepEqual(errors, []);
console.log(`${count} test geçti`); await browser.close(); srv.close();
