// Tiny IndexedDB queue for completions made while offline.
const open = () => new Promise((res, rej) => { const r = indexedDB.open("el-queue", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("ops", { keyPath: "opId" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const run = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction("ops", mode), q = fn(t.objectStore("ops"));
  t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); };
export const qAdd = (op) => run("readwrite", (s) => s.put(op));
export const qAll = () => run("readonly", (s) => s.getAll());
export const qDel = (id) => run("readwrite", (s) => s.delete(id));
