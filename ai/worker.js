// Recognises the garment in a photo, entirely on this phone. Nothing is uploaded.
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('./', import.meta.url).href;
// Order matches the model's output. The text descriptions are already baked into the model.
const TYPES = ['dressShirt', 'casualShirt', 'polo', 'tshirt', 'turtleneck', 'fineKnit', 'chunkyKnit', 'cardigan', 'quarterZip', 'hoodie', 'suit', 'blazer', 'waistcoat', 'overshirt', 'dressTrousers', 'chinos', 'jeans', 'shorts', 'overcoat', 'raincoat', 'lightJacket', 'puffer', 'parka', 'dressShoes', 'loafers', 'dressBoots', 'sneakers', 'winterBoots', 'tie', 'belt', 'watch', 'pocketSquare', 'scarf', 'gloves', 'hat', 'bag', 'gymTop', 'gymBottom', 'gymShoes'];
let session;
self.onmessage = async ({ data: { id, pixels } }) => {
  try {
    session ??= ort.InferenceSession.create(new URL('garments.onnx', import.meta.url).href, { executionProviders: ['wasm'] });
    const s = await session;
    const n = 224 * 224; const x = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) { x[i] = pixels[i * 4]; x[n + i] = pixels[i * 4 + 1]; x[2 * n + i] = pixels[i * 4 + 2]; }
    const { scores } = await s.run({ image: new ort.Tensor('float32', x, [1, 3, 224, 224]) });
    const top = [...scores.data].map((v, i) => [v, TYPES[i]]).sort((a, b) => b[0] - a[0]).slice(0, 3);
    // On test photos the first answer was right about 9 times in 10 when it led by this much.
    self.postMessage({ id, seen: { types: top.map((t) => t[1]), sure: top[0][0] - top[1][0] >= 0.01 } });
  } catch (e) { session = undefined; self.postMessage({ id, error: String(e) }); }
};
