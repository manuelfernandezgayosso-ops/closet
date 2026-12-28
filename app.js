import {
  COLOURS, TYPES, GROUPS, PATTERNS, FITS, WEIGHTS, OCCASIONS, DEFAULT_SETTINGS, SLOT_NAMES,
  suggest, swaps, describe, shopping, nameOf,
} from './engine.js';
import * as db from './db.js';
import { readPhoto } from './photo.js';
import { recognise, stop } from './recognise.js';
import { findCity, forecast } from './weather.js';

const $ = (s) => document.querySelector(s);
const view = $('#view'); const sheet = $('#sheet');
// Builds elements with text nodes only, so nothing typed or imported can become markup.
function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'); const e = document.createElement(t);
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'checked' || k === 'value' || k === 'open') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter((x) => x != null && x !== false));
  return e;
}
const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const dayStr = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const niceDay = (s) => (s === dayStr() ? 'Today' : s === dayStr(-1) ? 'Yesterday' : s === dayStr(1) ? 'Tomorrow'
  : new Date(`${s}T12:00`).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }));
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const fail = (what) => (err) => { console.error(err); toast(what); };

// ---- State ----
const S = {
  tab: 'dress', items: [], photos: new Map(), settings: { ...DEFAULT_SETTINGS }, history: [], saved: [], rejected: [],
  ready: false, occasion: 'work', day: 0, weather: null, sky: 'none', manual: null, looks: null, at: 0, lock: [], group: 'all',
  last: {}, added: 0, taking: false,
};
const byId = (id) => S.items.find((i) => i.id === id);
const labelled = () => S.items.filter((i) => i.type);
const waiting = () => S.items.filter((i) => !i.type);
const saveMeta = (k) => db.setMeta(k, S[k]).catch(fail('That could not be saved. Check that your phone has free space.'));
const src = (id) => S.photos.get(id) || '';
const setSrc = (id, p) => { if (S.photos.has(id)) URL.revokeObjectURL(S.photos.get(id)); S.photos.set(id, URL.createObjectURL(new Blob([p.buf], { type: p.type }))); };
const img = (it, cls) => h(cls ? `img.${cls}` : 'img', { src: src(it.id), alt: it.type ? nameOf(it) : 'Unlabelled piece' });

const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// ---- Weather ----
const weatherNow = () => S.manual || (S.weather && S.weather.days[dayStr(S.day)]) || null;
async function loadWeather() {
  if (!S.settings.city) { S.sky = 'none'; return; }
  const fresh = S.weather && S.weather.for === S.settings.city.name && Date.now() - S.weather.at < 36e5;
  if (fresh) { S.sky = 'ok'; return; }
  S.sky = 'loading';
  try {
    S.weather = { for: S.settings.city.name, at: Date.now(), days: await forecast(S.settings.city) };
    S.sky = 'ok'; db.setMeta('weather', S.weather).catch(() => {});
  } catch { S.sky = 'fail'; }
  S.looks = null; if (S.tab === 'dress' && S.ready) render();
}
const TEMPS = [['Deep cold', -20, -14, true], ['Freezing', -6, -2, true], ['Cold', 2, 6], ['Cool', 9, 14], ['Mild', 16, 20], ['Hot', 23, 30]];

// ---- Dress tab ----
const opts = () => ({ occasion: S.occasion, settings: S.settings, weather: weatherNow(), history: S.history, today: dayStr(S.day), liked: S.saved, rejected: S.rejected, lock: S.lock });
function compute() { S.looks = suggest(S.items, opts()); S.at = 0; }
const pick = (k, v) => { S[k] = v; S.looks = null; if (k === 'occasion') S.lock = []; render(); };

function dressView() {
  if (!labelled().length) return emptyStart();
  if (!S.looks) compute();
  const look = S.looks[S.at];
  const w = weatherNow();
  return [
    h('h1', {}, S.day ? 'What to wear tomorrow' : 'What to wear today'),
    h('div.sky', {},
      h('button.small', { onclick: skySheet, style: 'min-height:2.75rem' }, w
        ? [`Feels like ${Math.round(w.low)}° to ${Math.round(w.high)}°`, w.snow ? ', snow' : w.wet ? ', wet' : '', ' ', h('span.linkish', {}, 'Change')]
        : [S.sky === 'loading' ? 'Checking the weather… ' : S.sky === 'fail' ? 'Weather is unavailable. ' : 'No weather yet. ', h('span.linkish', {}, 'Set it')]),
      h('button.chip', { onclick: () => pick('day', S.day ? 0 : 1) }, S.day ? 'See today' : 'Plan tomorrow')),
    h('div.chips.scroll', { role: 'group', 'aria-label': 'Occasion' }, Object.entries(OCCASIONS).map(([k, l]) =>
      h('button.chip', { 'aria-pressed': String(k === S.occasion), onclick: () => pick('occasion', k) }, l))),
    waiting().length ? h('p.small', {}, `${plural(waiting().length, 'photo')} still to label, so ${waiting().length === 1 ? 'it is' : 'they are'} not used yet. `, h('button.linkish', { onclick: labelNext }, 'Label now')) : null,
    S.lock.length ? h('p.small', {}, `Built around your ${nameOf(S.lock[0]).toLowerCase()}. `, h('button.linkish', { onclick: () => { S.lock = []; S.looks = null; render(); } }, 'Clear')) : null,
    look ? lookCard(look) : h('div.banner', {}, h('p', {}, 'Nothing in your closet suits this occasion yet, so there is no outfit to show.'), h('p', {}, 'Add pieces for it, or pick another occasion.')),
  ];
}

function board(look, onPiece) {
  const o = look.items;
  const outside = ['outer', 'walkShoes', 'scarf', 'gloves', 'hat'];
  const main = (o.bottom?.type === 'suit' ? ['bottom', 'mid', 'top', 'shoes'] : ['jacket', 'mid', 'top', 'bottom', 'shoes']).filter((s) => o[s]);
  const small = ['tie', 'belt', 'square', 'watch', 'bag'].filter((s) => o[s]);
  const out = outside.filter((s) => o[s]);
  const tile = (s, cls) => h(`button.piece${cls}`, { onclick: () => onPiece(s), 'aria-label': `${nameOf(o[s])}. Change it` }, img(o[s]), h('span', {}, nameOf(o[s])));
  const odd = main.length + look.missing.length;
  const cls = odd === 3 || odd >= 5 ? '.three' : '';
  // Five pieces read best as three above two; three as one row.
  return h('div.board', {},
    h('div.pieces', {}, main.map((s, i) => tile(s, odd === 5 && i >= 3 ? '' : cls)),
      look.missing.map((m) => h('div.gap.small', { style: cls ? 'grid-column: span 4' : '' }, `You don't have ${m} for this yet`))),
    small.length ? h('div.pieces', { style: 'margin-top:.75rem' }, small.map((s) => tile(s, '.four'))) : null,
    out.length ? [h('h3', {}, S.settings.walk ? 'For the walk' : 'Outside'), h('div.pieces', {}, out.map((s) => tile(s, '.four')))] : null);
}

function lookCard(look) {
  const wornKey = `${dayStr(S.day)}|${S.occasion}`;
  const isWorn = S.history.some((x) => x.key === wornKey && x.core === look.core);
  const isSaved = S.saved.some((x) => x.core === look.core && x.occasion === S.occasion);
  return [
    board(look, (s) => swapSheet(look, s)),
    look.complete && look.reasons.length ? h('ul.why', {}, look.reasons.map((r) => h('li', {}, r))) : null,
    look.notes.map((n) => h('p.note', {}, n)),
    h('div.row', {},
      h('button.btn.main', { onclick: () => wear(look, isWorn) }, isWorn ? 'Undo' : S.day ? 'Wear tomorrow' : 'Wear today'),
      S.looks.length > 1 ? h('button.btn', { onclick: () => { S.at = (S.at + 1) % S.looks.length; render(true); } }, `Next look (${S.at + 1}/${S.looks.length})`) : null),
    h('div.row', {},
      h('button.btn', { onclick: () => toggleSave(look, isSaved) }, isSaved ? 'Saved' : 'Save look'),
      h('button.btn', { onclick: () => reject(look) }, 'Not for me')),
    h('p.soft.small', {}, 'Tap a piece to change it.'),
  ];
}
const idsOf = (look) => Object.values(look.items).map((i) => i.id);
const slim = (look) => ({ items: idsOf(look), slots: Object.fromEntries(Object.entries(look.items).map(([s, i]) => [s, i.id])), core: look.core, occasion: S.occasion });
function wear(look, undo) {
  const key = `${dayStr(S.day)}|${S.occasion}`;
  S.history = S.history.filter((x) => x.key !== key);
  if (!undo) S.history.unshift({ ...slim(look), key, date: dayStr(S.day) });
  S.history.sort((a, b) => b.date.localeCompare(a.date)); S.history = S.history.slice(0, 400);
  saveMeta('history'); toast(undo ? 'Removed from your diary' : 'Added to your diary. I will rest these pieces for a few days.'); render(true);
}
function toggleSave(look, on) {
  S.saved = on ? S.saved.filter((x) => !(x.core === look.core && x.occasion === S.occasion)) : [slim(look), ...S.saved];
  saveMeta('saved'); toast(on ? 'Removed from saved looks' : 'Look saved'); render(true);
}
function reject(look) {
  S.rejected = [...new Set([...S.rejected, look.core])]; saveMeta('rejected');
  S.looks.splice(S.at, 1); if (S.at >= S.looks.length) S.at = 0;
  if (!S.looks.length) S.looks = null;
  toast('You will not see that combination again'); render(true);
}

function swapSheet(look, slot) {
  const it = look.items[slot]; const list = swaps(S.items, look, slot, opts());
  const put = (n) => {
    const items = { ...look.items }; if (n) items[slot] = n; else delete items[slot];
    S.looks[S.at] = describe(S.items, items, opts()); closeSheet(); render(true);
  };
  const optional = !['top', 'bottom', 'shoes'].includes(slot);
  openSheet(`Change the ${slot === 'bottom' && it.type === 'suit' ? 'suit' : SLOT_NAMES[slot]}`,
    list.length ? [h('p.soft.small', {}, 'Your other options, best match first.'), h('div.grid', {}, list.map((n) => h('button.thumb', { onclick: () => put(n) }, img(n), h('span', {}, nameOf(n)))))]
      : h('p', {}, 'You have nothing else that suits this occasion.'),
    h('div.row', {}, optional ? h('button.btn', { onclick: () => put(null) }, 'Leave it out') : null,
      h('button.btn', { onclick: () => { closeSheet(); editSheet(it); } }, 'Edit this piece')));
}

function skySheet() {
  openSheet('Weather',
    h('p.soft', {}, 'How does it feel outside?'),
    h('div.chips', {}, TEMPS.map(([l, low, high, snow]) => h('button.chip', { 'aria-pressed': String(S.manual?.low === low), onclick: () => { S.manual = { low, high, snow: !!snow, wet: false }; S.looks = null; closeSheet(); render(); } }, l))),
    h('div.row', {}, h('button.btn', { onclick: () => { S.manual = { ...(weatherNow() || { low: 9, high: 14, snow: false }), wet: true }; S.looks = null; closeSheet(); render(); } }, "It's raining"),
      S.settings.city ? h('button.btn', { onclick: () => { S.manual = null; S.looks = null; S.weather = null; closeSheet(); render(); loadWeather(); } }, 'Use the forecast') : h('button.btn', { onclick: () => { closeSheet(); go('settings'); } }, 'Set my city')));
}

function emptyStart() {
  const n = waiting().length;
  return [h('h1', {}, 'Start with one work outfit'),
    h('p', {}, 'Add two shirts, two pairs of trousers, a blazer and a pair of shoes. That is enough for a first suggestion, and you can add the rest over time.'),
    h('div.banner', {}, h('p', {}, h('b', {}, 'For good photos')), h('p', {}, 'Hang or lay one piece at a time on a plain background, near a window, and fill the frame.')),
    n ? h('button.btn.main.wide', { onclick: labelNext }, `Label ${plural(n, 'photo')}`) : null, addButtons(!n)];
}

// ---- Adding ----
function addButtons(primary = true) {
  const pickFiles = (camera) => {
    const i = h('input', { type: 'file', accept: 'image/*', capture: camera ? 'environment' : null, multiple: !camera, style: 'display:none' });
    i.addEventListener('change', () => { const f = [...i.files]; i.remove(); if (f.length) importPhotos(f, camera); });
    document.body.append(i); i.click();
  };
  S.pickFiles = pickFiles;
  return h('div.row', {}, h(`button.btn${primary ? '.main' : ''}`, { onclick: () => pickFiles(true) }, 'Take a photo'), h('button.btn', { onclick: () => pickFiles(false) }, 'Choose photos'));
}
async function importPhotos(files, camera) {
  let done = 0; let bad = 0; let full = false;
  for (const f of files) {
    if (files.length > 1) toast(`Adding ${done + bad + 1} of ${files.length}`);
    try {
      const { photo, guess } = await readPhoto(f);
      const it = { id: uid(), type: null, colour: null, guess, pattern: 'plain', fit: 'regular', weight: 'mid', added: Date.now() + done };
      await db.addItem(it, photo); S.items.push(it); setSrc(it.id, photo); done++;
    } catch (e) { console.error(e); bad++; if (e?.name === 'QuotaExceededError') { full = true; break; } }
  }
  navigator.storage?.persist?.().catch(() => {});
  S.added += done; saveMeta('added'); S.taking = camera;
  if (full) toast('Your phone is out of space for photos. Free some space, then add the rest.');
  else if (bad) toast(`${plural(bad, 'photo')} could not be read. Try saving as JPEG.`);
  render(); if (done) { labelNext(); lookAtPhotos(); }
}

// ---- Recognition: works through unlabelled photos one by one, in the order they will be shown ----
let looking = false; let onSeen = null;
async function lookAtPhotos() {
  if (looking || !S.settings.ai) return;
  looking = true; S.aiFailed = false;
  try {
    for (;;) {
      const it = waiting().filter((i) => !i.seen).sort((a, b) => a.added - b.added)[0];
      if (!it || !S.settings.ai) break;
      const seen = await recognise(src(it.id));
      if (it.type || !S.items.includes(it)) continue; // labelled or deleted meanwhile
      it.seen = seen; await db.putItem({ ...it }); onSeen?.(it);
    }
  } catch (e) { console.warn('Recognition unavailable', e); S.aiFailed = true; onSeen?.(null); }
  looking = false;
}

// ---- Labelling: two taps for most pieces ----
function labelNext() {
  const it = waiting().sort((a, b) => a.added - b.added)[0];
  if (!it) { closeSheet(); render(); return; }
  const left = waiting().length;
  form(it, left > 1 ? `${left} photos to label` : 'What is this?', async (v) => {
    S.last = { group: TYPES[v.type].group, type: v.type };
    delete v.guess; delete v.seen;
    await db.putItem(v); delete it.guess; delete it.seen; Object.assign(it, v); S.looks = null;
    if (waiting().length) labelNext();
    else { closeSheet(); render(); toast('Added to your closet'); if (S.taking) afterPhoto(); }
  }, left > 1 ? 'Save and next' : 'Save');
}
function afterPhoto() {
  openSheet(`${plural(labelled().length, 'piece')} in your closet`, h('p', {}, 'Ready for the next one?'),
    h('div.row', {}, h('button.btn.main', { onclick: () => { closeSheet(); S.pickFiles(true); } }, 'Take another'), h('button.btn', { onclick: closeSheet }, 'Done')));
}
function editSheet(it) {
  form(it, nameOf(it), async (v) => { await db.putItem(v); Object.assign(it, v); S.looks = null; closeSheet(); render(); toast('Saved'); }, 'Save', true);
}
function form(it, title, onSave, saveLabel, editing) {
  const useSeen = () => it.seen && S.settings.ai;
  const v = { ...it, type: it.type || (useSeen() ? (it.seen.sure ? it.seen.types[0] : null) : S.last.type) || null, colour: it.colour || it.guess?.[0] || null };
  let touched = false; let other = false;
  let group = v.type ? TYPES[v.type].group : useSeen() ? TYPES[it.seen.types[0]].group : S.last.group || 'tops'; let more = false; let drawn = false;
  const draw = () => {
    const y = drawn ? sheet.scrollTop : 0; const x = drawn ? sheet.querySelector('.scroll')?.scrollLeft : null; drawn = true;
    const choice = (label, obj, key, dots) => h('fieldset', {}, h('legend', {}, label), h('div.chips', {}, Object.entries(obj).map(([k, l]) =>
      h('button.chip', { 'aria-pressed': String(v[key] === k), onclick: () => { v[key] = k; draw(); } }, dots ? h('i.dot', { style: `background:${COLOURS[k].hex}` }) : null, l))));
    const first = [...new Set([...(it.guess || []), ...(v.colour ? [v.colour] : [])])];
    const colours = Object.fromEntries([...first, ...Object.keys(COLOURS).filter((k) => !first.includes(k))].map((k) => [k, COLOURS[k].label]));
    openSheet(title,
      h('img.labelpic', { src: src(it.id), alt: 'The piece you are labelling' }),
      !editing && S.settings.ai && !S.aiFailed ? h('fieldset', { 'aria-live': 'polite' }, h('legend', {}, 'It looks like'),
        it.seen ? h('div.chips', {}, it.seen.types.map((k) => h('button.chip', { 'aria-pressed': String(v.type === k), onclick: () => { touched = true; other = false; v.type = k; group = TYPES[k].group; draw(); } }, TYPES[k].label)),
          h('button.chip', { 'aria-pressed': String(other), onclick: () => { touched = true; other = true; v.type = null; draw(); } }, 'Something else'))
          : h('p.soft.small', {}, 'Looking at the photo… The first time takes longer, while the recogniser downloads.')) : null,
      !editing && useSeen() && !other ? null : h('fieldset', {}, h('legend', {}, editing || !S.settings.ai || S.aiFailed || other ? 'What is it?' : 'Or choose it yourself'),
        h('div.chips.scroll', {}, Object.entries(GROUPS).map(([k, l]) => h('button.chip', { 'aria-pressed': String(group === k), onclick: () => { touched = true; group = k; if (!v.type || TYPES[v.type].group !== k) v.type = null; draw(); } }, l))),
        h('div.chips', { style: 'margin-top:.625rem' }, Object.entries(TYPES).filter(([, t]) => t.group === group).map(([k, t]) => h('button.chip', { 'aria-pressed': String(v.type === k), onclick: () => { touched = true; v.type = k; draw(); } }, t.label)))),
      choice(it.guess ? 'Main colour (my guess is first, so check it)' : 'Main colour', colours, 'colour', true),
      h('details', { open: more || editing, ontoggle: (e) => { more = e.target.open; } }, h('summary', {}, 'Pattern, fit and weight'),
        choice('Pattern', PATTERNS, 'pattern'), choice('Fit', FITS, 'fit'), choice('Weight', WEIGHTS, 'weight'),
        v.type && TYPES[v.type].slot === 'outer' ? toggle('Waterproof', !!v.dry, (on) => { v.dry = on; }) : null),
      v.fit === 'slim' && S.settings.slim === 'avoid' ? h('p.note', {}, 'Slim pieces are left out of suggestions. You can change that in Settings.') : null,
      editing ? [toggle('Not available (laundry, repair, storage)', !!v.away, (on) => { v.away = on; }), editing && it.type ? wornLine(it) : null,
        h('div.row', {}, h('button.btn', { onclick: () => { S.lock = [it]; S.looks = null; if (TYPES[it.type].group === 'gym') S.occasion = 'gym'; closeSheet(); go('dress'); } }, 'Build an outfit around it'),
          h('button.btn', { onclick: () => askDelete(it) }, 'Delete'))]
        : h('div.row', {}, h('button.btn', { onclick: () => askDelete(it, true) }, 'Delete this photo')),
      h('div.dock', {}, h('button.btn.main.wide', { disabled: !v.type || !v.colour, onclick: () => onSave(v).catch(fail('That could not be saved. Check that your phone has free space.')) }, saveLabel)));
    sheet.scrollTop = y;
    const bar = sheet.querySelector('.scroll'); const on = bar?.querySelector('[aria-pressed=true]');
    if (bar) bar.scrollLeft = x ?? (on ? on.offsetLeft - bar.offsetLeft - 18 : 0);
  };
  draw();
  onSeen = editing ? null : (which) => {
    if (!sheet.open || (which && which !== it)) return;
    if (which && touched && !it.seen.types.includes(v.type)) other = true; // keep a choice already made by hand
    if (which && !touched) { v.type = it.seen.sure ? it.seen.types[0] : null; group = TYPES[it.seen.types[0]].group; }
    draw();
  };
}
function wornLine(it) {
  const n = S.history.filter((x) => x.items.includes(it.id)); const past = n.filter((x) => x.date <= dayStr());
  return h('p.soft.small', {}, past.length ? `Worn ${plural(past.length, 'time')}, last ${niceDay(past[0].date).toLowerCase() === 'today' ? 'today' : `on ${niceDay(past[0].date)}`}.` : 'No wears logged yet.');
}
function askDelete(it, unlabelled) {
  onSeen = null;
  openSheet('Delete this piece?', h('p', {}, 'Its photo and details will be removed from this phone. This cannot be undone.'),
    h('div.row', {}, h('button.btn.main', { onclick: async () => {
      try { await db.delItem(it.id); } catch (e) { fail('It could not be deleted. Try again.')(e); return; }
      S.items = S.items.filter((x) => x !== it); S.lock = S.lock.filter((x) => x !== it); URL.revokeObjectURL(src(it.id)); S.photos.delete(it.id); S.looks = null;
      closeSheet(); render(); toast('Deleted'); if (unlabelled && waiting().length) labelNext();
    } }, 'Delete'), h('button.btn', { onclick: () => (unlabelled ? labelNext() : editSheet(it)) }, 'Keep')));
}

// ---- Closet tab ----
function closetView() {
  const list = labelled(); const wait = waiting().length;
  const counts = {}; list.forEach((i) => { const g = TYPES[i.type].group; counts[g] = (counts[g] || 0) + 1; });
  if (S.group !== 'all' && !counts[S.group]) S.group = 'all';
  const order = Object.keys(TYPES);
  const shown = list.filter((i) => S.group === 'all' || TYPES[i.type].group === S.group).sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || a.colour.localeCompare(b.colour));
  return [h('div.top', {}, h('h1', {}, 'Closet'), h('span.soft', {}, plural(list.length, 'piece'))), addButtons(),
    wait ? h('div.banner', {}, h('p', {}, `${plural(wait, 'photo')} to label.`), h('button.btn.main.wide', { onclick: labelNext }, 'Label now')) : null,
    list.length ? h('div.chips.scroll', { style: 'margin-top:1rem' }, [['all', 'All'], ...Object.entries(GROUPS).filter(([k]) => counts[k])].map(([k, l]) =>
      h('button.chip', { 'aria-pressed': String(S.group === k), onclick: () => { S.group = k; render(true); } }, k === 'all' ? l : `${l} ${counts[k]}`)))
      : h('p.soft', {}, 'Your clothes will appear here once you add them. You can choose many photos at once and label them one after another.'),
    h('div.grid', {}, shown.map((i) => h(`button.thumb${i.away ? '.away' : ''}`, { onclick: () => editSheet(i) }, img(i), h('span', {}, nameOf(i), i.away ? ' (away)' : '')))),
    list.length >= 6 ? [h('h2', {}, 'Thinking of buying something?'), h('p', {}, 'See which few pieces would add the most to what you already own.'), h('button.btn.wide', { onclick: shopSheet }, 'What should I buy next?')] : null];
}
function shopSheet() {
  openSheet('What to buy next', h('p', {}, 'Comparing each idea with your closet…'));
  setTimeout(() => {
    const s = S.settings; const list = shopping(S.items, s, dayStr()); const b = Number(s.budget) || 0;
    openSheet('What to buy next',
      list.length ? h('p.soft.small', {}, 'These are ideas to shop for. You do not own them, and they never appear in your outfits. Most useful first.') : h('p', {}, 'Your closet already covers your occasions well. I would not buy anything now.'),
      list.map((x) => {
        const occ = x.helps.slice(0, 2).map((o) => OCCASIONS[o].toLowerCase()).join(' and ');
        const fit = ['tops', 'knits', 'tailoring', 'trousers'].includes(TYPES[x.type].group) ? (s.slim === 'prefer' ? 'slim fit' : 'regular fit') : '';
        const q = `men's ${x.name.toLowerCase().replace(/ \(.*\)/, '')} ${fit}${b ? ` under $${b}` : ''}`;
        return h('div.entry', {}, h('b', {}, x.name),
          h('p.small', {}, x.fixes.length ? `Fills a gap: you cannot complete an outfit for ${x.fixes.map((o) => OCCASIONS[o].toLowerCase()).join(' or ')} without it. ` : `Most useful for ${occ}. `,
            x.count > 1 ? `It works in ${x.count >= 40 ? 'at least 40' : x.count} outfits with what you own.` : ''),
          b && x.floor > b ? h('p.small.soft', {}, `Good ones usually cost more than $${b} new. Look at sales or second-hand.`) : null,
          h('a.linkish', { href: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q)}`, target: '_blank', rel: 'noopener noreferrer', style: 'display:inline-flex;align-items:center' }, 'Search shops'));
      }), h('div.row', {}, h('button.btn', { onclick: closeSheet }, 'Close')));
  }, 60);
}

// ---- Looks tab ----
function looksView() {
  const entry = (x, title, onclick) => { const its = x.items.map(byId).filter(Boolean); return h('button.entry', { onclick }, h('b', {}, title), h('div.strip', {}, its.slice(0, 5).map((i) => img(i)))); };
  const open = (x) => {
    const items = Object.fromEntries(Object.entries(x.slots).map(([s, id]) => [s, byId(id)]).filter(([, i]) => i));
    const gone = Object.keys(x.slots).length - Object.keys(items).length; const away = Object.values(items).filter((i) => i.away);
    S.occasion = x.occasion; S.lock = []; compute();
    S.looks.unshift(describe(S.items, items, opts())); S.at = 0; go('dress', true);
    if (gone) toast(`${plural(gone, 'piece')} from this look ${gone === 1 ? 'is' : 'are'} no longer in your closet`);
    else if (away.length) toast(`Your ${nameOf(away[0]).toLowerCase()} is marked as not available`);
  };
  return [h('h1', {}, 'Looks'), h('h2', {}, 'Saved'),
    S.saved.length ? S.saved.map((x) => entry(x, OCCASIONS[x.occasion], () => open(x))) : h('p.soft', {}, 'Save a look you like and it stays here. Saved pairings are also favoured in new suggestions.'),
    h('h2', {}, 'Diary'),
    S.history.length ? S.history.slice(0, 60).map((x) => entry(x, `${niceDay(x.date)}, ${OCCASIONS[x.occasion].toLowerCase()}`, () => open(x))) : h('p.soft', {}, 'Tap "Wear today" on a look and it is recorded here, so your outfits do not repeat.')];
}

// ---- Settings ----
function toggle(label, on, set) { return h('label.switch', {}, h('span', {}, label), h('input', { type: 'checkbox', role: 'switch', checked: on, onchange: (e) => set(e.target.checked) })); }
function preferences(setup) {
  const s = S.settings; const save = (k, val) => { s[k] = val; S.looks = null; saveMeta('settings'); };
  const choice = (label, key, obj) => { const f = h('fieldset', {}, h('legend', {}, label)); const c = h('div.chips'); f.append(c);
    const draw = () => c.replaceChildren(...Object.entries(obj).map(([k, l]) => h('button.chip', { 'aria-pressed': String(s[key] === k), onclick: () => { save(key, k); draw(); } }, l))); draw(); return f; };
  const res = h('div.chips', { style: 'margin-top:.5rem', 'aria-live': 'polite' });
  const cityLine = h('p.small.soft', {}, s.city ? `Using ${s.city.name}, ${s.city.region}.` : 'Used for the forecast only.');
  const input = h('input', { type: 'search', id: 'city', placeholder: 'Type a city', autocomplete: 'off', enterkeyhint: 'search' });
  const look = async () => {
    if (!input.value.trim()) return; res.replaceChildren('Searching…');
    try {
      const list = await findCity(input.value.trim());
      res.replaceChildren(...(list.length ? list.map((c) => h('button.chip', { style: 'white-space:normal', onclick: () => { save('city', c); S.weather = null; S.manual = null; res.replaceChildren(); input.value = ''; cityLine.textContent = `Using ${c.name}, ${c.region}.`; loadWeather(); } }, `${c.name}, ${c.region}`)) : ['No city found with that name. Check the spelling.']));
    } catch { res.replaceChildren('The city search needs an internet connection. You can set the weather by hand instead.'); }
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { input.blur(); look(); } });
  return [
    h('fieldset', {}, h('label.lab', { for: 'city' }, 'Your city'), h('div.row', { style: 'margin:0' }, input, h('button.btn', { style: 'flex:none', onclick: look }, 'Find')), res, cityLine),
    choice('What do you wear on a normal office day?', 'office', { jacket: 'Jacket, no tie', suit: 'Suit and tie', shirt: 'Shirt, no jacket' }),
    choice('Slim-fit clothes', 'slim', { avoid: 'Avoid them', ok: 'Fine', prefer: 'Prefer them' }),
    choice('Skin tone, for colours near your face', 'complexion', { fair: 'Fair', medium: 'Medium or olive', deep: 'Deep', skip: 'Skip' }),
    h('fieldset', {}, h('legend', {}, 'Dress to'), toggle('Look taller', s.taller, (v) => save('taller', v)), toggle('Slim the middle', s.middle, (v) => save('middle', v)), toggle('Suit walking to work', s.walk, (v) => save('walk', v))),
    setup ? null : h('fieldset', {}, h('label.lab', { for: 'budget' }, 'Shopping budget per piece ($)'), h('input', { type: 'number', id: 'budget', inputmode: 'numeric', min: 0, value: s.budget, onchange: (e) => save('budget', Math.max(0, Number(e.target.value) || 0)) })),
  ];
}
function settingsView() {
  return [h('h1', {}, 'Settings'), preferences(false),
    h('h2', {}, 'Photo recognition'),
    toggle('Suggest what each piece is', S.settings.ai, (v) => { S.settings.ai = v; saveMeta('settings'); if (v) lookAtPhotos(); else stop(); }),
    h('p.soft.small', {}, 'It runs on this phone and never uploads your photos. The first use downloads about 41 MB, so Wi-Fi is best.'),
    h('h2', {}, 'Backup'),
    h('p', {}, 'Your photos and closet are stored only on this phone. Save a backup to Files or iCloud Drive so you can restore them if you lose the phone or delete the app.'),
    h('p.soft.small', {}, S.lastBackup ? `Last backup: ${niceDay(S.lastBackup)}.` : 'No backup yet.'),
    h('div.row', {}, h('button.btn.main', { onclick: backup }, 'Back up'), h('button.btn', { onclick: pickRestore }, 'Restore')),
    S.rejected.length ? [h('h2', {}, 'Looks you turned down'), h('button.btn.wide', { onclick: () => { S.rejected = []; saveMeta('rejected'); S.looks = null; render(true); toast('All combinations can be suggested again'); } }, `Bring back ${plural(S.rejected.length, 'look')}`)] : null,
    h('h2', {}, 'Privacy'), h('p.soft.small', {}, 'There is no account and no tracking. The only outside service used is Open-Meteo, which receives your city to return a forecast.')];
}
const b64 = (buf) => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
const META = ['settings', 'history', 'saved', 'rejected'];
async function backup() {
  toast('Preparing your backup…');
  try {
    const photos = await db.allPhotos();
    const parts = [`{"app":"closet","version":1,"items":${JSON.stringify(S.items)},"meta":${JSON.stringify(Object.fromEntries(META.map((k) => [k, S[k]])))},"photos":{`];
    let first = true; for (const [id, p] of photos) { parts.push(`${first ? '' : ','}${JSON.stringify(id)}:"${b64(p.buf)}"`); first = false; }
    parts.push('}}');
    const file = new File(parts, `closet-backup-${dayStr()}.json`, { type: 'application/json' });
    // Sharing must follow a tap directly, and preparing 100 photos takes a moment, so ask for a second tap.
    openSheet('Backup ready', h('p', {}, `${plural(S.items.length, 'piece')}, ${(file.size / 1e6).toFixed(1)} MB. Choose "Save to Files" next.`),
      h('div.row', {}, h('button.btn.main', { onclick: () => deliver(file) }, 'Save the file'), h('button.btn', { onclick: closeSheet }, 'Cancel')));
  } catch (e) { fail('The backup could not be made. Try again.')(e); }
}
async function deliver(file) {
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const u = URL.createObjectURL(file); const a = h('a', { href: u, download: file.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
    S.lastBackup = dayStr(); S.added = 0; saveMeta('lastBackup'); saveMeta('added'); closeSheet(); render(true); toast('Backup saved');
  } catch (e) { if (e.name !== 'AbortError') fail('The file could not be saved. Try again.')(e); }
}
function pickRestore() {
  const i = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
  i.addEventListener('change', async () => {
    const f = i.files[0]; i.remove(); if (!f) return;
    let d; try { d = check(JSON.parse(await f.text())); } catch { toast('That file is not a Closet backup.'); return; }
    openSheet('Restore this backup?', h('p', {}, `It holds ${plural(d.items.length, 'piece')}. Pieces already on this phone stay, and your settings, diary and saved looks are replaced by the ones in the backup.`),
      h('div.row', {}, h('button.btn.main', { onclick: async () => {
        try { await db.restore(d.items, d.photos, d.meta); await load(); S.ready = true; await db.setMeta('ready', true); S.looks = null; closeSheet(); render(); loadWeather(); toast('Backup restored'); } catch (e) { fail('The backup could not be restored. Nothing was changed.')(e); }
      } }, 'Restore'), h('button.btn', { onclick: closeSheet }, 'Cancel')));
  });
  document.body.append(i); i.click();
}
function check(d) {
  if (d?.app !== 'closet' || !Array.isArray(d.items)) throw new Error('not a backup');
  const items = d.items.filter((x) => x && typeof x.id === 'string' && (x.type === null || (Object.hasOwn(TYPES, x.type) && Object.hasOwn(COLOURS, x.colour))));
  const meta = {}; const m = d.meta || {};
  if (m.settings && typeof m.settings === 'object') meta.settings = m.settings;
  for (const k of ['history', 'saved']) if (Array.isArray(m[k])) meta[k] = m[k].filter((x) => x && Array.isArray(x.items) && x.slots && Object.hasOwn(OCCASIONS, x.occasion));
  if (Array.isArray(m.rejected)) meta.rejected = m.rejected.filter((x) => typeof x === 'string');
  return { items, meta, photos: items.filter((x) => typeof d.photos?.[x.id] === 'string').map((x) => [x.id, { type: 'image/jpeg', buf: unb64(d.photos[x.id]) }]) };
}

// ---- First run ----
function installView() {
  return [h('h1', {}, 'First, put Closet on your Home Screen'), h('p', {}, 'Your iPhone keeps the Home Screen app and Safari separate. If you add clothes here in Safari, they will not appear in the app.'),
    h('ol', {}, h('li', {}, 'Tap the Share button in Safari. On newer iPhones it may be inside the ••• menu.'), h('li', {}, 'Choose Add to Home Screen, then Add.'), h('li', {}, 'Open Closet from your Home Screen and set it up there.')),
    h('button.linkish', { onclick: () => { S.inSafari = true; render(); } }, 'Use it in Safari anyway')];
}
function setupView() {
  return [h('h1', {}, 'A few details first'), h('p.soft', {}, 'They stay on this phone. You can change them at any time in Settings.'), preferences(true),
    h('div.dock', {}, h('button.btn.main.wide', { onclick: () => { S.ready = true; db.setMeta('ready', true).catch(fail('That could not be saved.')); saveMeta('settings'); render(); loadWeather(); } }, 'Continue')),
    h('button.linkish', { onclick: pickRestore }, 'I have a backup to restore')];
}

// ---- Shell ----
function openSheet(title, ...kids) {
  sheet.replaceChildren(h('div', {}, h('div.top', {}, h('h1', { style: 'font-size:1.375rem' }, title), h('button.linkish', { onclick: closeSheet }, 'Close')), kids));
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
function closeSheet() { onSeen = null; if (sheet.open) sheet.close(); }
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
sheet.addEventListener('close', () => { if (!sheet.open) onSeen = null; if (S.ready) render(true); });
function go(tab, keep) { S.tab = tab; if (!keep) S.at = 0; render(); }
const TABS = { dress: ['Dress', dressView], closet: ['Closet', closetView], looks: ['Looks', looksView], settings: ['Settings', settingsView] };
function render(stay) {
  const y = scrollY;
  const setup = isIOS && !installed && !S.inSafari && !S.items.length ? installView : !S.ready ? setupView : null;
  const nudge = !setup && S.added >= 10 && S.tab !== 'settings' ? h('p.small', {}, `${S.added} new pieces since your last backup. `, h('button.linkish', { onclick: () => go('settings') }, 'Back up')) : null;
  view.replaceChildren(...[(setup || TABS[S.tab][1])(), nudge].flat(9).filter(Boolean));
  $('#tabs').replaceChildren(...(setup ? [] : Object.entries(TABS).map(([k, [l]]) => h('button', { 'aria-current': k === S.tab ? 'page' : null, onclick: () => { S.taking = false; go(k); } }, l))));
  scrollTo(0, stay ? y : 0);
}
async function load() {
  const [items, photos] = await Promise.all([db.allItems(), db.allPhotos()]);
  S.items = items; photos.forEach((p, id) => setSrc(id, p));
  for (const k of [...META, 'added', 'lastBackup', 'weather', 'ready']) { const v = await db.getMeta(k); if (v !== undefined) S[k] = v; }
  S.settings = { ...DEFAULT_SETTINGS, ...S.settings };
}
let openedOn = dayStr();
document.addEventListener('visibilitychange', () => { // a Home Screen app can stay open for days
  if (document.hidden || !S.ready) return;
  if (openedOn !== dayStr()) { openedOn = dayStr(); S.day = 0; S.manual = null; S.looks = null; if (!sheet.open) render(); }
  loadWeather();
});
load().then(() => { render(); if (S.ready) { loadWeather(); lookAtPhotos(); } }).catch((e) => { console.error(e); view.replaceChildren(h('h1', {}, 'Closet cannot open its storage'), h('p', {}, 'Private Browsing blocks it. Open this page in a normal Safari tab or from your Home Screen, then try again.')); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
