import { nearestColours, toLab } from './engine.js';
const MAX = 900;

export async function readPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    await img.decode();
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); // redrawing also drops location data
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
    if (!blob) throw new Error('Could not read photo');
    return { photo: { type: 'image/jpeg', buf: await blob.arrayBuffer() }, guess: guessColours(c) };
  } finally { URL.revokeObjectURL(url); }
}

// The main colour of the middle of the photo, ignoring whatever matches the background at the edges.
function guessColours(src) {
  const n = 48; const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data;
  const px = (x, y) => { const i = (y * n + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const mean = (list) => [0, 1, 2].map((i) => list.reduce((s, p) => s + p[i], 0) / list.length);
  const edge = [];
  for (let i = 0; i < n; i++) edge.push(px(i, 0), px(i, n - 1), px(0, i), px(n - 1, i));
  const bg = toLab(mean(edge));
  const mid = [];
  for (let y = 12; y < 38; y++) for (let x = 14; x < 34; x++) mid.push(px(x, y));
  const fg = mid.filter((p) => Math.hypot(...toLab(p).map((v, i) => v - bg[i])) > 14);
  const use = fg.length > mid.length * 0.08 ? fg : mid;
  const votes = {};
  for (const p of use) nearestColours(p, 2).forEach((k, i) => { votes[k] = (votes[k] || 0) + (i ? 0.35 : 1); });
  return Object.entries(votes).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
}
