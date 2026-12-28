// Kalıcı depo: localStorage hızlı erişim için, IndexedDB yedek ve büyük dosyalar için.
const PREFIX = "bexy:";
const mem = new Map();
const ls = (() => { try { const s = window.localStorage; s.getItem("x"); return s; } catch { return null; } })();

let dbp;
function db() {
  return (dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open("bexy", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
async function idb(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction("kv", mode);
    const q = fn(tx.objectStore("kv"));
    tx.oncomplete = () => res(q?.result);
    tx.onerror = tx.onabort = () => rej(tx.error);
  });
}

export const blobs = {
  get: (k) => idb("readonly", (s) => s.get("blob:" + k)),
  set: (k, v) => idb("readwrite", (s) => s.put(v, "blob:" + k)),
  del: (k) => idb("readwrite", (s) => s.delete("blob:" + k)),
};

export function get(key, fallback) {
  if (mem.has(key)) return mem.get(key);
  try {
    const raw = ls?.getItem(PREFIX + key);
    if (raw != null) { const v = JSON.parse(raw); mem.set(key, v); return v; }
  } catch {}
  return fallback;
}
export function set(key, value) {
  mem.set(key, value);
  try { ls?.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { console.warn("[Bexy] localStorage yazılamadı", e); }
  idb("readwrite", (s) => s.put(value, "kv:" + key)).catch(() => {});
}
export function del(key) {
  mem.delete(key);
  try { ls?.removeItem(PREFIX + key); } catch {}
  idb("readwrite", (s) => s.delete("kv:" + key)).catch(() => {});
}

// TEBHOS çıkış yaparken localStorage'ı temizlerse ayarları IndexedDB'den geri getirir.
export async function restore() {
  if (ls?.getItem(PREFIX + "alive")) return false;
  let n = 0;
  try {
    const d = await db();
    await new Promise((res, rej) => {
      const c = d.transaction("kv").objectStore("kv").openCursor(IDBKeyRange.bound("kv:", "kv:\uffff"));
      c.onerror = () => rej(c.error);
      c.onsuccess = () => {
        const cur = c.result;
        if (!cur) return res();
        const k = cur.key.slice(3);
        if (!mem.has(k)) { mem.set(k, cur.value); try { ls?.setItem(PREFIX + k, JSON.stringify(cur.value)); } catch {} n++; }
        cur.continue();
      };
    });
  } catch {}
  set("alive", 1);
  return n > 0;
}
