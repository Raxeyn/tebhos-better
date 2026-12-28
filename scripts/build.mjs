// Tek kaynaktan bütün paketleri üretir: userscript, uzantı, masaüstü, Android ve site verisi.
import { build } from "esbuild";
import { readdir, readFile, writeFile, mkdir, cp } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { version } = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const meta = (code) => Object.fromEntries([...code.match(/\/\*\*([\s\S]*?)\*\//)[1].matchAll(/@(\w+)\s+(.*)/g)].map((m) => [m[1], m[2].trim()]));
const read = async (dir) => Promise.all((await readdir(path.join(root, "src", dir))).sort().map(async (f) => { const code = await readFile(path.join(root, "src", dir, f), "utf8"); return { file: f, code, meta: meta(code) }; }));
const plugins = await read("plugins"), themes = await read("themes");

const virtual = { name: "bexy", setup(b) {
  b.onResolve({ filter: /^bexy:/ }, (a) => ({ path: a.path, namespace: "bexy" }));
  b.onLoad({ filter: /.*/, namespace: "bexy" }, (a) => ({ loader: "js", contents: a.path === "bexy:themes"
    ? `export default ${JSON.stringify(themes.map(({ code, meta }) => ({ code, meta })))}`
    : `export default [${plugins.map((p) => `{meta:${JSON.stringify(p.meta)},factory(module,exports,BdApi,BexyApi){${p.code}\n}}`).join(",")}].map(p=>{const m={exports:{}};p.factory(m,m.exports);p.schema=m.exports.settings;return p})` }));
} };
const out = await build({ entryPoints: [path.join(root, "src/core/main.js")], bundle: true, write: false, minify: true, format: "iife", target: ["chrome111", "firefox121", "safari16.4"], charset: "utf8", legalComments: "none", define: { __VERSION__: JSON.stringify(version) }, loader: { ".css": "text" }, plugins: [virtual] });
const js = out.outputFiles[0].text;

const raw = "https://raw.githubusercontent.com/Raxeyn/tebhos-better/main/dist/bexy.user.js";
const user = `// ==UserScript==
// @name         Bexy
// @namespace    https://github.com/Raxeyn/tebhos-better
// @version      ${version}
// @description  TEBHOS için eklenti, tema ve özelleştirme
// @match        https://tebhos.com/*
// @run-at       document-start
// @inject-into  auto
// @grant        none
// @noframes
// @updateURL    ${raw}
// @downloadURL  ${raw}
// ==/UserScript==
${js}`;
const put = async (f, d) => { const p = path.join(root, f); await mkdir(path.dirname(p), { recursive: true }); await writeFile(p, d); };
await put("dist/bexy.js", js);
await put("dist/bexy.user.js", user);
await put("extension/bexy.js", js);
await put("desktop/preload.js", `const { webFrame } = require("electron");\nif (location.origin === "https://tebhos.com" && window.top === window) webFrame.executeJavaScript(${JSON.stringify(js)});\n`);
await put("android/app/src/main/assets/bexy.js", js);
await put("docs/catalog.js", `window.BEXY=${JSON.stringify({ version, plugins: plugins.map((p) => ({ ...p.meta, file: p.file })), themes: themes.map((t) => ({ ...t.meta, file: t.file })) })};\n`);
const man = JSON.parse(await readFile(path.join(root, "extension/manifest.json"), "utf8"));
await put("extension/manifest.json", JSON.stringify({ ...man, version }, null, 2) + "\n");
console.log(`Bexy ${version}: ${(js.length / 1024).toFixed(0)} KB, ${plugins.length} eklenti, ${themes.length} tema`);
