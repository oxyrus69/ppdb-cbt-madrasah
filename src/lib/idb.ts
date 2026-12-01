// IndexedDB native (tanpa library) + localStorage fallback untuk ujian offline.
const DB_NAME = "ppdb_cbt";
const STORE = "answers";
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function idbSave(key: string, value: any) {
  try {
    const db = await openDb();
    await new Promise<void>((res, rej) => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(value, key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  } catch { localStorage.setItem(`idb_${key}`, JSON.stringify(value)); }
}
export async function idbGet(key: string): Promise<any> {
  try {
    const db = await openDb();
    return await new Promise((res, rej) => { const tx = db.transaction(STORE, "readonly"); const r = tx.objectStore(STORE).get(key); r.onsuccess = () => res(r.result ?? null); r.onerror = () => rej(r.error); });
  } catch { const v = localStorage.getItem(`idb_${key}`); return v ? JSON.parse(v) : null; }
}
export async function idbDelete(key: string) {
  try { const db = await openDb(); await new Promise<void>((res) => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).delete(key); tx.oncomplete = () => res(); tx.onerror = () => res(); }); } catch { localStorage.removeItem(`idb_${key}`); }
}
