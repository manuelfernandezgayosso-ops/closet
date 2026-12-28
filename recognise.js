// Runs the on-phone recogniser in the background. If it cannot start, labelling simply works without it.
let worker; let n = 0; const waitingFor = new Map();
function start() {
  worker = new Worker(new URL('ai/worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { const w = waitingFor.get(data.id); waitingFor.delete(data.id); if (data.error) w?.no(new Error(data.error)); else w?.ok(data.seen); };
  worker.onerror = (e) => { waitingFor.forEach((w) => w.no(new Error(e.message || 'The recogniser could not start'))); waitingFor.clear(); worker.terminate(); worker = undefined; };
}
export async function recognise(url) {
  const img = new Image(); img.src = url; await img.decode();
  const s = Math.min(img.naturalWidth, img.naturalHeight);
  const c = document.createElement('canvas'); c.width = c.height = 224;
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 224, 224);
  const pixels = g.getImageData(0, 0, 224, 224).data;
  if (!worker) start();
  return new Promise((ok, no) => { const id = ++n; waitingFor.set(id, { ok, no }); worker.postMessage({ id, pixels }, [pixels.buffer]); });
}
export function stop() { worker?.terminate(); worker = undefined; waitingFor.forEach((w) => w.no(new Error('stopped'))); waitingFor.clear(); }
