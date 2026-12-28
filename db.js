// Everything the person saves lives in this phone's own storage (IndexedDB).
// The database name is specific to this app because all github.io sites of one account share storage.
const NAME = 'closet-outfits'; let dbp;
const open = () => (dbp ??= new Promise((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => {
    const d = r.result;
    d.createObjectStore('items', { keyPath: 'id' });
    d.createObjectStore('photos'); // id -> { type, buf }
    d.createObjectStore('meta');
  };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { dbp = undefined; no(r.error); };
}));
async function tx(stores, mode, fn) {
  const d = await open();
  return new Promise((ok, no) => {
    const t = d.transaction(stores, mode);
    const req = fn(...[].concat(stores).map((s) => t.objectStore(s)));
    t.oncomplete = () => ok(req?.result);
    t.onerror = t.onabort = () => no(t.error || new Error('Storage failed'));
  });
}
export const allItems = () => tx('items', 'readonly', (s) => s.getAll());
export const putItem = (it) => tx('items', 'readwrite', (s) => s.put(it));
export const addItem = (it, photo) => tx(['items', 'photos'], 'readwrite', (s, p) => { if (photo) p.put(photo, it.id); return s.put(it); });
export const putPhoto = (id, photo) => tx('photos', 'readwrite', (s) => s.put(photo, id));
export const delItem = (id) => tx(['items', 'photos'], 'readwrite', (s, p) => { p.delete(id); s.delete(id); });
export const getMeta = (k) => tx('meta', 'readonly', (s) => s.get(k));
export const setMeta = (k, v) => tx('meta', 'readwrite', (s) => s.put(v, k));
export async function allPhotos() {
  const d = await open();
  return new Promise((ok, no) => {
    const out = new Map(); const t = d.transaction('photos', 'readonly');
    t.objectStore('photos').openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { out.set(c.key, c.value); c.continue(); } };
    t.oncomplete = () => ok(out); t.onerror = () => no(t.error);
  });
}
// Restore replaces matching pieces and keeps the rest, in one transaction, so a failure changes nothing.
export const restore = (items, photos, meta) => tx(['items', 'photos', 'meta'], 'readwrite', (i, p, m) => {
  items.forEach((x) => i.put(x)); photos.forEach(([id, x]) => p.put(x, id));
  Object.entries(meta).forEach(([k, v]) => m.put(v, k));
});
