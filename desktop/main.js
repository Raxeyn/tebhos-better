// Resmî TEBHOS uygulamasına dokunmaz; web sürümünü kendi penceresinde açar.
// İkisi yan yana kurulu kalabilir.
const { app, BrowserWindow, Menu, desktopCapturer, session, shell } = require("electron");
const path = require("node:path");

const HOME = "https://tebhos.com/app";
const ours = (url) => { try { return new URL(url).origin === "https://tebhos.com"; } catch { return false; } };
const allowed = new Set(["media", "notifications", "fullscreen", "clipboard-sanitized-write", "display-capture", "speaker-selection"]);
let win;

function open() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 420, minHeight: 500, backgroundColor: "#0c1a1f", title: "Bexy", icon: path.join(__dirname, "icon.png"), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  const wc = win.webContents;
  wc.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  wc.on("will-navigate", (e, url) => { if (!ours(url)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  wc.on("before-input-event", (e, i) => {
    if (i.type !== "keyDown") return;
    if (i.key === "F12") wc.toggleDevTools();
    if (i.key === "F5" || (i.control && i.key.toLowerCase() === "r")) { e.preventDefault(); wc.reload(); }
  });
  win.loadURL(HOME);
}

// Ekran paylaşımı: hangi ekranın ya da pencerenin paylaşılacağını sorar.
async function chooseScreen(_req, done) {
  let answered = false;
  const answer = (v) => { if (answered) return; answered = true; try { done(v); } catch {} };
  try {
    const list = await desktopCapturer.getSources({ types: ["screen", "window"], thumbnailSize: { width: 96, height: 54 } });
    const pick = (source, sound) => () => answer({ video: source, ...(sound && process.platform === "win32" ? { audio: "loopback" } : {}) });
    Menu.buildFromTemplate(list.map((s) => ({ label: s.name.slice(0, 60), icon: s.thumbnail.isEmpty() ? undefined : s.thumbnail, submenu: process.platform === "win32" ? [{ label: "Sesle paylaş", click: pick(s, true) }, { label: "Sessiz paylaş", click: pick(s, false) }] : undefined, click: pick(s, false) })))
      .popup({ window: win, callback: () => setTimeout(() => answer({}), 200) });
  } catch { answer({}); }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.setAppUserModelId("app.bexy.desktop");
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on("window-all-closed", () => app.quit());
  app.whenReady().then(() => {
    const s = session.defaultSession;
    s.setPermissionRequestHandler((wc, perm, cb, d) => cb(allowed.has(perm) && ours(d.requestingUrl || wc.getURL())));
    s.setPermissionCheckHandler((_wc, perm, origin) => allowed.has(perm) && ours(origin));
    s.setDisplayMediaRequestHandler(chooseScreen);
    Menu.setApplicationMenu(null);
    open();
  });
}
