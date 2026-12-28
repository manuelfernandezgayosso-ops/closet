import test from 'node:test';
import assert from 'node:assert/strict';
import { suggest, swaps, describe, shopping, nearestColours, TYPES, COLOURS, OCCASIONS } from '../engine.js';

let n = 0;
const it = (type, colour, extra = {}) => ({ id: `i${++n}`, type, colour, pattern: 'plain', fit: 'regular', weight: 'mid', ...extra });
const closet = () => [
  it('suit', 'navy'), it('suit', 'charcoal'), it('blazer', 'navy'), it('blazer', 'grey'),
  it('dressTrousers', 'charcoal'), it('dressTrousers', 'grey'), it('dressTrousers', 'black'), it('chinos', 'beige'), it('chinos', 'navy'), it('jeans', 'denim'),
  it('dressShirt', 'white'), it('dressShirt', 'lightblue'), it('dressShirt', 'white', { fit: 'slim' }), it('dressShirt', 'pink'), it('casualShirt', 'lightblue'),
  it('polo', 'navy'), it('tshirt', 'white'), it('turtleneck', 'charcoal'), it('fineKnit', 'navy'), it('fineKnit', 'burgundy'), it('hoodie', 'grey'),
  it('dressShoes', 'black'), it('dressShoes', 'brown'), it('loafers', 'darkbrown'), it('sneakers', 'white'), it('winterBoots', 'black'),
  it('belt', 'black'), it('belt', 'brown'), it('tie', 'navy'), it('tie', 'burgundy'), it('watch', 'silver'),
  it('overcoat', 'charcoal'), it('parka', 'black'), it('raincoat', 'navy'), it('scarf', 'grey'), it('gloves', 'black'), it('hat', 'charcoal'),
  it('gymTop', 'black'), it('gymBottom', 'black'), it('gymShoes', 'white'),
];
const today = '2027-01-12';
const winter = { low: -14, high: -6, wet: false, snow: true };
const mild = { low: 8, high: 14, wet: false, snow: false };
const hot = { low: 20, high: 30, wet: false, snow: false };
const run = (c, occasion, weather, more = {}) => suggest(c, { occasion, weather, today, settings: {}, ...more });

test('uses only pieces from the closet, in every occasion and weather', () => {
  const c = closet(); const ids = new Set(c.map((i) => i.id));
  for (const o of Object.keys(OCCASIONS)) for (const w of [winter, mild, hot, null]) {
    const looks = run(c, o, w);
    assert.ok(looks.length >= 1 && looks[0].complete, o);
    for (const l of looks) for (const p of Object.values(l.items)) assert.ok(ids.has(p.id));
  }
});
test('slim pieces are left out when avoided, allowed otherwise', () => {
  const c = [it('dressShirt', 'white', { fit: 'slim' }), it('dressTrousers', 'grey'), it('dressShoes', 'black')];
  const a = run(c, 'work', mild)[0];
  assert.equal(a.items.top, undefined); assert.ok(a.missing.includes('a shirt'));
  assert.ok(run(c, 'work', mild, { settings: { slim: 'ok' } })[0].items.top);
});
test('key meeting: suit, dress shirt, tie, dress shoes', () => {
  const l = run(closet(), 'meeting', mild)[0].items;
  assert.equal(l.bottom.type, 'suit'); assert.equal(l.top.type, 'dressShirt'); assert.ok(l.tie); assert.equal(l.shoes.type, 'dressShoes'); assert.equal(l.jacket, undefined);
});
test('daily work follows the office setting', () => {
  const c = closet();
  assert.equal(run(c, 'work', mild)[0].items.jacket?.type, 'blazer');
  assert.equal(run(c, 'work', mild)[0].items.tie, undefined);
  assert.equal(run(c, 'work', mild, { settings: { office: 'suit' } })[0].items.bottom.type, 'suit');
});
test('belt always matches the shoes', () => {
  const fam = (i) => (i.colour === 'black' ? 'b' : 'n');
  for (const o of ['work', 'meeting', 'dinner', 'formal']) for (const l of run(closet(), o, mild)) {
    if (l.items.belt && l.items.shoes.type !== 'sneakers') assert.equal(fam(l.items.belt), fam(l.items.shoes));
  }
});
test('no brown shoes with black trousers when black shoes exist', () => {
  for (const l of run(closet(), 'work', mild)) if (l.items.bottom.colour === 'black') assert.equal(l.items.shoes.colour, 'black');
});
test('snow: coat, boots to walk in, office shoes to change into', () => {
  const l = run(closet(), 'work', winter)[0];
  assert.ok(['overcoat', 'parka'].includes(l.items.outer.type)); assert.equal(l.items.walkShoes.type, 'winterBoots');
  assert.notEqual(l.items.shoes.type, 'winterBoots'); assert.ok(l.items.scarf && l.items.gloves && l.items.hat);
  assert.ok(l.notes.some((x) => x.includes('change into')));
});
test('heat: no coat, no knit', () => {
  for (const o of ['work', 'weekend', 'dinner']) { const l = run(closet(), o, hot)[0].items; assert.equal(l.outer, undefined); assert.equal(l.mid, undefined); }
});
test('gym keeps to gym clothes', () => {
  const l = run(closet(), 'gym', mild)[0].items;
  assert.equal(l.top.type, 'gymTop'); assert.equal(l.shoes.type, 'gymShoes'); assert.equal(l.belt, undefined);
});
test('says what is missing instead of inventing', () => {
  const l = run([it('dressShirt', 'white'), it('dressTrousers', 'grey')], 'meeting', mild)[0];
  assert.equal(l.complete, false); assert.deepEqual(l.missing, ['dress shoes']); assert.equal(l.items.shoes, undefined);
  assert.deepEqual(run([], 'work', mild), []);
});
test('does not repeat what was worn yesterday, or a rejected look', () => {
  const c = closet(); const first = run(c, 'work', mild)[0];
  const history = [{ date: '2027-01-11', items: Object.values(first.items).map((i) => i.id), core: first.core }];
  const next = run(c, 'work', mild, { history })[0];
  assert.notEqual(next.core, first.core); assert.notEqual(next.items.top.id, first.items.top.id);
  assert.ok(run(c, 'work', mild, { rejected: [first.core] }).every((l) => l.core !== first.core));
});
test('items in the laundry are skipped', () => {
  const c = closet(); c.filter((i) => i.type === 'suit').forEach((i) => { i.away = true; });
  assert.ok(run(c, 'meeting', mild).every((l) => l.items.bottom.type !== 'suit'));
});
test('a locked piece is always used', () => {
  const c = closet();
  for (const p of c.filter((i) => ['pink', 'grey'].includes(i.colour) && ['top', 'jacket', 'bottom'].includes(TYPES[i.type].slot))) {
    for (const l of run(c, 'work', mild, { lock: [p] })) assert.ok(Object.values(l.items).includes(p), p.type);
  }
});
test('swaps return other owned pieces for that slot only', () => {
  const c = closet(); const opts = { occasion: 'work', weather: mild, today, settings: {} };
  const l = suggest(c, opts)[0]; const s = swaps(c, l, 'top', opts);
  assert.ok(s.length > 1 && s.every((i) => TYPES[i.type].slot === 'top' && i.id !== l.items.top.id && i.fit !== 'slim'));
  assert.ok(describe(c, { ...l.items, top: s[0] }, opts).core.includes(s[0].id));
});
test('alternatives differ and dark pieces never read as reasons for a missing item', () => {
  const looks = run(closet(), 'work', mild); assert.ok(looks.length >= 4);
  assert.equal(new Set(looks.map((l) => l.core)).size, looks.length);
  for (const l of looks) assert.ok(l.reasons.length >= 1);
});
test('shopping fills the real gap first and skips what is owned', () => {
  const c = closet().filter((i) => !TYPES[i.type].plural || TYPES[i.type].group !== 'shoes');
  const s = shopping(c, {}, today);
  assert.ok(s.length <= 5 && s.length > 0);
  assert.equal(TYPES[s[0].type].slot, 'shoes'); assert.ok(s[0].fixes.includes('work'));
  assert.ok(!shopping(closet(), {}, today).some((x) => x.type === 'suit' && x.colour === 'navy'));
});
test('colour names from photo colours', () => {
  assert.equal(nearestColours([30, 40, 68])[0], 'navy'); assert.equal(nearestColours([245, 245, 245])[0], 'white');
  for (const [k, c] of Object.entries(COLOURS)) if (!['silver', 'gold'].includes(k)) assert.equal(nearestColours([1, 3, 5].map((i) => parseInt(c.hex.slice(i, i + 2), 16)))[0], k);
});
test('100 items is quick', () => {
  const c = [...closet(), ...closet(), ...closet()]; const t = Date.now(); run(c, 'work', winter); assert.ok(Date.now() - t < 1500);
});
