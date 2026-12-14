// IndexedDB: toàn bộ dữ liệu nằm trên máy
const DB_NAME = 'gymtracker';
const VERSION = 1;
export const DATA_STORES = ['workouts', 'body', 'sleep', 'food'];
let dbp;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, VERSION);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('kv');
      for (const s of DATA_STORES) d.createObjectStore(s, {keyPath: 'date'});
      d.createObjectStore('photos', {keyPath: 'id', autoIncrement: true}).createIndex('date', 'date');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return dbp;
}

function run(store, mode, fn) {
  return open().then(d => new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    let out;
    const req = fn(t.objectStore(store));
    if (req) req.onsuccess = () => { out = req.result; };
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

export const db = {
  get: (s, k) => run(s, 'readonly', st => st.get(k)),
  put: (s, v, k) => run(s, 'readwrite', st => (k === undefined ? st.put(v) : st.put(v, k))),
  del: (s, k) => run(s, 'readwrite', st => st.delete(k)),
  all: s => run(s, 'readonly', st => st.getAll()),
  clear: s => run(s, 'readwrite', st => st.clear()),
};
