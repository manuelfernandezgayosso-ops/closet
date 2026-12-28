// Outfit rules. Pure functions, no DOM and no storage, so they can be tested in Node.
// The engine only ever combines items it is given. It never makes one up.

export const COLOURS = {
  white:     { label: 'White', hex: '#f7f7f5', l: 97, kind: 'neutral' },
  cream:     { label: 'Cream', hex: '#ece3cf', l: 90, kind: 'neutral' },
  lightgrey: { label: 'Light grey', hex: '#c3c6c9', l: 79, kind: 'neutral' },
  grey:      { label: 'Mid grey', hex: '#84888d', l: 56, kind: 'neutral' },
  charcoal:  { label: 'Charcoal', hex: '#3d4045', l: 27, kind: 'neutral' },
  black:     { label: 'Black', hex: '#17181a', l: 8, kind: 'neutral' },
  navy:      { label: 'Navy', hex: '#1f2a44', l: 17, kind: 'neutral' },
  denim:     { label: 'Denim blue', hex: '#43597a', l: 37, kind: 'neutral' },
  lightblue: { label: 'Light blue', hex: '#b5cde6', l: 81, kind: 'neutral' },
  blue:      { label: 'Bright blue', hex: '#2f62b5', l: 42, kind: 'accent' },
  beige:     { label: 'Beige', hex: '#cdb994', l: 76, kind: 'neutral' },
  tan:       { label: 'Tan', hex: '#b07a45', l: 55, kind: 'neutral' },
  brown:     { label: 'Brown', hex: '#6b4630', l: 33, kind: 'neutral' },
  darkbrown: { label: 'Dark brown', hex: '#3d2a20', l: 19, kind: 'neutral' },
  burgundy:  { label: 'Burgundy', hex: '#5e1f2f', l: 22, kind: 'accent' },
  olive:     { label: 'Olive', hex: '#5f6040', l: 40, kind: 'accent' },
  green:     { label: 'Green', hex: '#27573f', l: 33, kind: 'accent' },
  pink:      { label: 'Pink', hex: '#e8c3c8', l: 82, kind: 'accent' },
  lavender:  { label: 'Lavender', hex: '#c5bcdc', l: 78, kind: 'accent' },
  purple:    { label: 'Purple', hex: '#5a3a78', l: 31, kind: 'accent' },
  red:       { label: 'Red', hex: '#b32a2e', l: 40, kind: 'accent' },
  orange:    { label: 'Orange', hex: '#d9772b', l: 60, kind: 'accent' },
  yellow:    { label: 'Yellow', hex: '#e3c14a', l: 79, kind: 'accent' },
  silver:    { label: 'Silver', hex: '#b9bdc2', l: 76, kind: 'neutral' },
  gold:      { label: 'Gold', hex: '#c2a35a', l: 68, kind: 'neutral' },
};

export const PATTERNS = {
  plain: 'Plain', vstripe: 'Vertical stripe', hstripe: 'Horizontal stripe', check: 'Check', print: 'Print or logo',
};
export const FITS = { relaxed: 'Relaxed', regular: 'Regular', slim: 'Slim' };
export const WEIGHTS = { light: 'Light', mid: 'Medium', heavy: 'Heavy' };

export const GROUPS = {
  tops: 'Shirts and tops', knits: 'Knitwear', tailoring: 'Suits and jackets', trousers: 'Trousers',
  coats: 'Coats', shoes: 'Shoes', extras: 'Accessories', gym: 'Gym',
};

// slot: where the piece sits in an outfit
export const TYPES = {
  dressShirt:    { label: 'Dress shirt', group: 'tops', slot: 'top' },
  casualShirt:   { label: 'Casual shirt', group: 'tops', slot: 'top' },
  polo:          { label: 'Polo', group: 'tops', slot: 'top' },
  tshirt:        { label: 'T-shirt', group: 'tops', slot: 'top' },
  turtleneck:    { label: 'Turtleneck', group: 'knits', slot: 'top' },
  fineKnit:      { label: 'Fine sweater', group: 'knits', slot: 'mid' },
  chunkyKnit:    { label: 'Chunky sweater', group: 'knits', slot: 'mid' },
  cardigan:      { label: 'Cardigan', group: 'knits', slot: 'mid' },
  quarterZip:    { label: 'Quarter-zip', group: 'knits', slot: 'mid' },
  hoodie:        { label: 'Hoodie', group: 'knits', slot: 'mid' },
  suit:          { label: 'Suit (jacket and trousers)', short: 'Suit', group: 'tailoring', slot: 'bottom' },
  blazer:        { label: 'Blazer', group: 'tailoring', slot: 'jacket' },
  waistcoat:     { label: 'Waistcoat', group: 'tailoring', slot: 'mid' },
  overshirt:     { label: 'Overshirt', group: 'tailoring', slot: 'jacket' },
  dressTrousers: { label: 'Dress trousers', group: 'trousers', slot: 'bottom', plural: true },
  chinos:        { label: 'Chinos', group: 'trousers', slot: 'bottom', plural: true },
  jeans:         { label: 'Jeans', group: 'trousers', slot: 'bottom', plural: true },
  shorts:        { label: 'Shorts', group: 'trousers', slot: 'bottom', plural: true },
  overcoat:      { label: 'Wool overcoat', group: 'coats', slot: 'outer', temp: [-15, 9] },
  raincoat:      { label: 'Raincoat or trench', group: 'coats', slot: 'outer', temp: [4, 18], dry: true },
  lightJacket:   { label: 'Light jacket', group: 'coats', slot: 'outer', temp: [6, 17] },
  puffer:        { label: 'Down jacket', group: 'coats', slot: 'outer', temp: [-20, 6] },
  parka:         { label: 'Parka', group: 'coats', slot: 'outer', temp: [-40, 0], dry: true },
  dressShoes:    { label: 'Dress shoes', group: 'shoes', slot: 'shoes', plural: true },
  loafers:       { label: 'Loafers', group: 'shoes', slot: 'shoes', plural: true },
  dressBoots:    { label: 'Dress boots', group: 'shoes', slot: 'shoes', plural: true },
  sneakers:      { label: 'Everyday sneakers', group: 'shoes', slot: 'shoes', plural: true },
  winterBoots:   { label: 'Winter boots', group: 'shoes', slot: 'shoes', plural: true },
  tie:           { label: 'Tie', group: 'extras', slot: 'tie' },
  belt:          { label: 'Belt', group: 'extras', slot: 'belt' },
  watch:         { label: 'Watch', group: 'extras', slot: 'watch' },
  pocketSquare:  { label: 'Pocket square', group: 'extras', slot: 'square' },
  scarf:         { label: 'Scarf', group: 'extras', slot: 'scarf' },
  gloves:        { label: 'Gloves', group: 'extras', slot: 'gloves', plural: true },
  hat:           { label: 'Winter hat', group: 'extras', slot: 'hat' },
  bag:           { label: 'Bag', group: 'extras', slot: 'bag' },
  gymTop:        { label: 'Gym top', group: 'gym', slot: 'top' },
  gymBottom:     { label: 'Gym shorts or joggers', group: 'gym', slot: 'bottom', plural: true },
  gymShoes:      { label: 'Gym shoes', group: 'gym', slot: 'shoes', plural: true },
};

export const OCCASIONS = {
  work: 'Daily work', meeting: 'Key meeting', dinner: 'Dinner out',
  weekend: 'Weekend', formal: 'Formal event', gym: 'Gym',
};

export const DEFAULT_SETTINGS = {
  city: null, walk: true, office: 'jacket', slim: 'avoid', taller: true, middle: true,
  complexion: 'skip', budget: 100, ai: true,
};

// Each slot lists the types that suit the occasion, with a preference score.
// none: the cost of going without. need: true means the outfit is incomplete without it.
function plan(occasion, settings) {
  const tailoredShoes = { dressShoes: 3, loafers: 2.4, dressBoots: 2.4 };
  const P = {
    work: {
      jacket: {
        bottom: { need: true, types: { dressTrousers: 3, chinos: 1.8, suit: 1.8 } },
        top: { need: true, types: { dressShirt: 3, casualShirt: 1.4, turtleneck: 1.2, polo: 0 } },
        jacket: { types: { blazer: 3 }, none: 1.5 },
        mid: { types: { fineKnit: 0.4, cardigan: 0, quarterZip: -0.2, waistcoat: -0.5 }, none: 0 },
        shoes: { need: true, types: { ...tailoredShoes, sneakers: -1 } },
        belt: { types: { belt: 1 }, none: 0 },
        tie: { types: { tie: -1.6 }, none: 0 },
      },
      suit: {
        bottom: { need: true, types: { suit: 8, dressTrousers: 1.5 } },
        top: { need: true, types: { dressShirt: 3 } },
        jacket: { types: { blazer: 2 }, none: 3 },
        mid: { types: { fineKnit: -0.5, waistcoat: 0 }, none: 0 },
        shoes: { need: true, types: { dressShoes: 3, loafers: 1.2, dressBoots: 1.8 } },
        belt: { types: { belt: 1 }, none: 0 },
        tie: { types: { tie: 2 }, none: 1 },
      },
      shirt: {
        bottom: { need: true, types: { dressTrousers: 2.6, chinos: 2.6 } },
        top: { need: true, types: { dressShirt: 2.4, casualShirt: 2.2, polo: 1.4, turtleneck: 1.4 } },
        jacket: { types: { blazer: 1 }, none: 0 },
        mid: { types: { fineKnit: 1, cardigan: 0.6, quarterZip: 0.6 }, none: 0 },
        shoes: { need: true, types: { loafers: 2.8, dressShoes: 2.4, dressBoots: 2.6, sneakers: 1 } },
        belt: { types: { belt: 1 }, none: 0 },
      },
    }[settings.office] ,
    meeting: {
      bottom: { need: true, types: { suit: 10, dressTrousers: 2 } },
      top: { need: true, types: { dressShirt: 3 } },
      jacket: { types: { blazer: 3 }, none: 4, want: 'a suit or blazer' },
      mid: { types: { waistcoat: -0.8, fineKnit: -4 }, none: 0 },
      shoes: { need: true, types: { dressShoes: 3.5, dressBoots: 1.2, loafers: 0.8 } },
      belt: { types: { belt: 1 }, none: 0 },
      tie: { types: { tie: 2 }, none: 1.2, want: 'a tie that suits this shirt' },
      square: { types: { pocketSquare: -0.2 }, none: 0 },
    },
    dinner: {
      bottom: { need: true, types: { dressTrousers: 3, chinos: 2.4, suit: 1.6, jeans: 1.2 } },
      top: { need: true, types: { dressShirt: 2.2, casualShirt: 2.2, turtleneck: 2.6, polo: 1, tshirt: 0 } },
      jacket: { types: { blazer: 3, overshirt: 0.8 }, none: 1.5 },
      mid: { types: { fineKnit: 0.6, cardigan: 0.2, waistcoat: -1 }, none: 0 },
      shoes: { need: true, types: { loafers: 3, dressBoots: 3, dressShoes: 2.2, sneakers: 0.8 } },
      belt: { types: { belt: 1 }, none: 0 },
      square: { types: { pocketSquare: 0 }, none: 0 },
    },
    weekend: {
      bottom: { need: true, types: { jeans: 2.6, chinos: 2.8, shorts: 0, dressTrousers: -1 } },
      top: { need: true, types: { casualShirt: 2.4, polo: 2.4, tshirt: 2.2, turtleneck: 2 } },
      jacket: { types: { overshirt: 2, blazer: -2.5 }, none: 0 },
      mid: { types: { fineKnit: 1.6, cardigan: 1.2, chunkyKnit: 1, quarterZip: 1.2, hoodie: 0 }, none: 0 },
      shoes: { need: true, types: { sneakers: 2.8, dressBoots: 2.4, loafers: 2, winterBoots: 0.6 } },
      belt: { types: { belt: 0.6 }, none: 0 },
    },
    formal: {
      bottom: { need: true, types: { suit: 11, dressTrousers: 1 } },
      top: { need: true, types: { dressShirt: 3 } },
      jacket: { types: { blazer: 2 }, none: 5, want: 'a suit or blazer' },
      mid: { types: { waistcoat: 0.6 }, none: 0 },
      shoes: { need: true, types: { dressShoes: 4, dressBoots: 0.6, loafers: 0.4 } },
      belt: { types: { belt: 1 }, none: 0 },
      tie: { types: { tie: 3 }, none: 2, want: 'a tie that suits this shirt' },
      square: { types: { pocketSquare: 1 }, none: 0 },
    },
    gym: {
      bottom: { need: true, types: { gymBottom: 4 } },
      top: { need: true, types: { gymTop: 4, tshirt: 0.5 } },
      mid: { types: { hoodie: 1, quarterZip: 0.4 }, none: 0 },
      shoes: { need: true, types: { gymShoes: 4 } },
    },
  }[occasion];
  if (occasion !== 'gym') P.watch = { types: { watch: 0.5 }, none: 0 };
  P.bag = { types: { bag: occasion === 'dinner' || occasion === 'formal' ? -1 : 0.3 }, none: 0 };
  return P;
}

const CORE = ['bottom', 'top', 'jacket', 'mid', 'shoes'];
const REST = ['belt', 'tie', 'square', 'watch', 'outer', 'walkShoes', 'scarf', 'gloves', 'hat', 'bag'];
export const SLOT_NAMES = {
  bottom: 'trousers', top: 'shirt', jacket: 'jacket', mid: 'layer', shoes: 'shoes', belt: 'belt', tie: 'tie',
  square: 'pocket square', watch: 'watch', outer: 'coat', walkShoes: 'boots for the walk', scarf: 'scarf',
  gloves: 'gloves', hat: 'winter hat', bag: 'bag',
};
const NEED_NAMES = {
  work: { bottom: 'dress trousers or chinos', top: 'a shirt', shoes: 'smart shoes' },
  meeting: { bottom: 'a suit or dress trousers', top: 'a dress shirt', shoes: 'dress shoes' },
  dinner: { bottom: 'smart trousers', top: 'a shirt', shoes: 'smart shoes' },
  weekend: { bottom: 'chinos or jeans', top: 'a casual top', shoes: 'casual shoes' },
  formal: { bottom: 'a suit or dress trousers', top: 'a dress shirt', shoes: 'dress shoes' },
  gym: { bottom: 'gym shorts or joggers', top: 'a gym top', shoes: 'gym shoes' },
};

const C = (it) => COLOURS[it.colour] || COLOURS.grey;
const dark = (it) => C(it).l < 35;
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export const nameOf = (it) => {
  const t = TYPES[it.type];
  return `${C(it).label} ${lc(t.short || t.label)}`;
};
const leather = (it) => (it.colour === 'black' ? 'black'
  : ['brown', 'darkbrown', 'tan', 'burgundy'].includes(it.colour) ? 'brown' : 'other');
const isSuit = (it) => it && it.type === 'suit';

// ---- Rules about two pieces together. Each returns [score, reason?]. ----
function pairRules(slotA, a, slotB, b, ctx) {
  const out = [];
  const add = (n, why, rank) => out.push([n, why, rank]);
  const k = `${slotA}+${slotB}`;
  const gap = Math.abs(C(a).l - C(b).l);
  const s = ctx.settings;

  if (k === 'bottom+jacket') {
    if (a.colour === b.colour) add(-2.5);
    else if (dark(a) && dark(b)) add(s.taller ? 1.4 : 0.8, s.taller
      ? `The ${lc(nameOf(b))} and ${lc(nameOf(a))} are close in depth, so the eye reads one long line and you look taller.`
      : `The ${lc(nameOf(b))} and ${lc(nameOf(a))} sit close in depth, which looks calm and deliberate.`);
    if (new Set([a.colour, b.colour]).has('black') && ['navy', 'brown', 'darkbrown'].some((c) => c === a.colour || c === b.colour)) add(-1.8);
    if (s.taller && gap > 45) add(-0.8);
    if (b.colour === 'navy' && ['grey', 'charcoal', 'lightgrey'].includes(a.colour)) add(0.8, `Navy over ${lc(C(a).label)} is the most dependable pairing in tailoring.`);
  }
  if (k === 'bottom+top') {
    const visible = !ctx.hasJacket && !ctx.hasMid;
    if (a.colour === b.colour && !isSuit(a)) add(ctx.occasion === 'weekend' ? -0.4 : -1.2);
    if (isSuit(a)) shirtUnderJacket(b, a, add);
    else if (visible && s.taller) {
      if (gap > 60) add(-0.8);
      else if (gap < 35) add(0.7, `Keeping the ${lc(nameOf(b))} and ${lc(nameOf(a))} close in tone avoids a line across the waist.`);
    }
  }
  if (k === 'top+jacket') shirtUnderJacket(a, b, add);
  if (k === 'bottom+mid' || k === 'jacket+mid') {
    if (a.colour === b.colour) add(-0.8);
    if (k === 'jacket+mid' && s.middle) add(-0.8); // a third layer adds bulk
    if (k === 'bottom+mid' && dark(a) && dark(b)) add(0.6, `The ${lc(nameOf(b))} stays dark like the trousers, which keeps the middle quiet.`);
  }
  if (k === 'top+mid') {
    if (C(a).l > C(b).l + 15) add(0.8);
    if (a.colour === b.colour) add(-0.8);
    if (a.type === 'turtleneck') add(-6); // two knits on top of each other
    if (a.type === 'tshirt' && b.type === 'waistcoat') add(-5);
  }
  if (k === 'bottom+shoes' && ctx.occasion !== 'gym' && !['sneakers', 'winterBoots'].includes(b.type)) {
    const lb = leather(b);
    if (lb === 'brown' && a.colour === 'black') add(-2.5);
    if (lb === 'brown' && ['navy', 'grey', 'denim', 'beige', 'olive', 'lightgrey'].includes(a.colour)) add(0.9, `${C(b).label} leather warms up ${lc(C(a).label)} without competing with it.`);
    if (lb === 'black' && ['navy', 'charcoal', 'grey', 'black'].includes(a.colour)) add(1, `Black shoes with ${lc(C(a).label)} are the cleanest, most formal finish.`);
    if (lb === 'black' && ['beige', 'tan', 'brown'].includes(a.colour)) add(-1.4);
    if (['meeting', 'formal'].includes(ctx.occasion)) add(lb === 'black' ? 1 : b.colour === 'tan' ? -1.8 : 0);
    if (s.taller && gap < 22) add(0.6, `Shoes close in depth to the trousers add visual length to the leg.`);
  }
  if (k === 'bottom+shoes' && b.type === 'sneakers' && C(b).l > C(a).l + 35) add(ctx.occasion === 'weekend' ? 0 : -0.6);
  if (k === 'shoes+belt') {
    if (a.type === 'sneakers') add(leather(b) === 'other' ? 0 : -0.2);
    else if (leather(a) === leather(b)) add(a.colour === b.colour ? 2 : 1, `The belt and shoes match, so the leather looks considered.`, 0.2);
    else add(-6);
  }
  if (k === 'top+belt' && a.type === 'tshirt') add(-0.5);
  if (k === 'top+tie') {
    if (a.type !== 'dressShirt') add(-8);
    add(C(b).l < C(a).l - 20 ? 1.4 : -3, C(b).l < C(a).l - 20 ? `The darker tie draws the eye up and down, not across.` : undefined);
    if (a.pattern !== 'plain' && b.pattern !== 'plain') add(-2);
  }
  if (k === 'bottom+tie' || k === 'jacket+tie') {
    if (k === 'bottom+tie' && !isSuit(a)) return out;
    if (a.colour === b.colour) add(0.1);
  }
  if (k === 'tie+square' && a.colour === b.colour && a.pattern === b.pattern) add(-1);
  if (slotB === 'outer') {
    if ((slotA === 'jacket' && a.type === 'blazer') || (slotA === 'bottom' && isSuit(a))) {
      if (b.type === 'overcoat') add(1.2, `The overcoat is long enough to cover the jacket.`);
      if (b.type === 'puffer' || b.type === 'lightJacket') add(-1.5);
    }
    if (slotA === 'bottom' && b.colour === 'black' && a.colour === 'navy') add(-0.3);
  }
  if (['scarf', 'gloves', 'hat'].includes(slotB) && slotA === 'outer') {
    add(C(b).kind === 'neutral' ? 0.5 : -0.2);
  }
  if (slotA === 'shoes' && ['watch', 'bag'].includes(slotB) && leather(b) !== 'other' && leather(a) !== 'other') {
    add(leather(a) === leather(b) ? 0.5 : -0.6);
  }
  return out;
}
function shirtUnderJacket(shirt, jacket, add) {
  if (C(shirt).l > C(jacket).l + 20) {
    add(1.4, ['white', 'lightblue'].includes(shirt.colour)
      ? `A ${lc(C(shirt).label)} shirt under a darker jacket keeps attention on your face.` : undefined);
  } else add(shirt.type === 'dressShirt' ? -1 : 0.2);
  if (shirt.type === 'tshirt') add(-1);
}

// ---- Rules about one piece on its own ----
function itemRules(slot, it, ctx) {
  const out = [];
  const add = (n, why, rank) => out.push([n, why, rank]);
  const { settings: s, weather: w, occasion } = ctx;
  const body = ['top', 'mid', 'jacket', 'bottom'].includes(slot);

  if (it.fit === 'slim' && s.slim === 'prefer' && body) add(0.8);
  if (body && occasion !== 'gym') {
    if (s.middle) {
      if (it.pattern === 'hstripe' && slot !== 'bottom') add(-2);
      if (it.pattern === 'print') add(-1.5);
      if (it.pattern === 'vstripe') add(0.4, `The vertical stripe lengthens the torso.`);
      if (slot === 'jacket' && it.type === 'blazer') add(0.8, `An open or single-buttoned jacket frames the torso and skims past the middle.`);
      if ((slot === 'mid' || slot === 'jacket' || isSuit(it)) && dark(it)) add(0.5);
      if (it.type === 'chunkyKnit' || it.type === 'hoodie') add(-0.8);
    } else if (it.pattern === 'print') add(-0.8);
    if (C(it).kind === 'accent') add(slot === 'bottom' || slot === 'jacket' ? -1.2 : -0.4);
  }
  if (slot === 'top') {
    const flattering = {
      fair: ['lightblue', 'navy', 'grey', 'burgundy', 'green'],
      medium: ['white', 'lightblue', 'navy', 'burgundy', 'olive', 'cream', 'pink'],
      deep: ['white', 'lightblue', 'pink', 'lavender', 'cream', 'yellow'],
    }[s.complexion];
    if (flattering && occasion !== 'gym') {
      if (flattering.includes(it.colour)) add(0.5, `${C(it).label} works well next to your skin tone.`);
      else if (it.colour === 'beige') add(-0.5);
    }
  }
  if (['meeting', 'formal'].includes(occasion)) {
    if (slot === 'top') add(it.colour === 'white' ? 1 : it.colour === 'lightblue' ? 0.7 : -0.8);
    if (isSuit(it)) add(['navy', 'charcoal'].includes(it.colour) ? 1 : it.colour === 'black' ? (occasion === 'formal' ? 0.5 : -0.6) : -0.6,
      ['navy', 'charcoal'].includes(it.colour) ? `A ${lc(C(it).label)} suit carries authority without trying.` : undefined);
  }
  if (w && body) {
    if (it.weight === 'heavy' && w.high > 18) add(-2.5);
    if (it.weight === 'light' && w.high < 3) add(-0.7);
    if (it.weight === 'heavy' && w.high < 3) add(0.5);
    if (it.type === 'shorts') add(w.high >= 22 ? 2.5 : -8);
    if (slot === 'mid') add(w.high < 6 ? 1 : w.high > 18 ? -3.5 : 0, w.high < 6 ? `The extra layer keeps you warm on the way without needing a heavier coat.` : undefined, 0.5);
    if (it.type === 'turtleneck') add(w.high < 8 ? 0.6 : -2.5);
    if (slot === 'jacket' && w.high > 27) add(-1);
  }
  if (slot === 'shoes' && w && it.type === 'winterBoots') add(ctx.snowy ? 3 : -5);
  if (slot === 'shoes' && w && it.type === 'loafers' && (w.wet || ctx.snowy)) add(-0.8);

  // Rotation: let pieces rest, and do not repeat what colleagues just saw.
  const d = ctx.lastWorn.get(it.id);
  if (d !== undefined && !['watch', 'bag', 'belt', 'outer', 'walkShoes', 'gloves', 'hat', 'scarf'].includes(slot)) {
    const rest = { top: 5, bottom: 3, jacket: 2, mid: 4, shoes: 2, tie: 5, square: 3 }[slot] || 2;
    if (d < rest) add(-3.2 * (1 - d / rest));
  } else if (d === undefined && ctx.history.length > 5 && ['top', 'bottom', 'jacket', 'mid', 'shoes', 'tie'].includes(slot)) {
    add(0.4, `You haven't logged wearing the ${lc(nameOf(it))} yet.`);
  }
  return out;
}

// ---- Rules about the whole outfit ----
function wholeRules(o, ctx) {
  const out = [];
  const add = (n, why) => out.push([n, why]);
  if (ctx.occasion === 'gym') return out;
  const seen = ['bottom', 'top', 'jacket', 'mid', 'tie'].map((s) => o[s]).filter(Boolean);
  const accents = new Set(seen.filter((i) => C(i).kind === 'accent').map((i) => i.colour));
  const colours = new Set(seen.map((i) => i.colour));
  if (accents.size > 1) add(-2.2 * (accents.size - 1));
  if (colours.size > 3) add(-1.2 * (colours.size - 3));
  else if (accents.size === 0 && seen.length >= 3) add(0.6, `Only quiet neutrals, which is what makes it look modern and expensive.`);
  else if (accents.size === 1 && seen.length >= 3) add(0.2, `One colour, ${lc(COLOURS[[...accents][0]].label)}, against neutrals gives it a single point of interest.`);
  const patterned = seen.filter((i) => i.pattern && i.pattern !== 'plain').length;
  if (patterned > 1) add(-1.4 * (patterned - 1));
  return out;
}

function outerRules(it, ctx) {
  const t = ctx.outsideTemp;
  const [lo, hi] = TYPES[it.type].temp;
  const dist = t < lo ? lo - t : t > hi ? t - hi : 0;
  const out = [[2.5 - dist * 0.5]];
  if (ctx.weather.wet && !ctx.snowy) out.push([TYPES[it.type].dry || it.dry ? 1.5 : -1.2, TYPES[it.type].dry || it.dry ? `The ${lc(nameOf(it))} handles the rain.` : undefined]);
  const smart = ['work', 'meeting', 'formal', 'dinner'].includes(ctx.occasion);
  const pref = smart ? { overcoat: 1.6, raincoat: 0.6, parka: -0.4, puffer: -0.8, lightJacket: -0.6 }
    : ctx.occasion === 'gym' ? { overcoat: -4, raincoat: -0.5, puffer: 1, parka: 0.6, lightJacket: 1 }
      : { overcoat: 0.2, puffer: 0.5, parka: 0.5, lightJacket: 0.8, raincoat: 0.2 };
  out.push([pref[it.type] || 0]);
  if (ctx.settings.taller && it.type === 'overcoat') out.push([0, undefined]);
  return out;
}

const sum = (rules) => rules.reduce((n, r) => n + r[0], 0);

function makeContext({ occasion, settings, weather, history = [], today, liked = [] }) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  if (!['jacket', 'suit', 'shirt'].includes(s.office)) s.office = 'jacket';
  const lastWorn = new Map();
  const now = Date.parse(today);
  for (const h of history) {
    const days = Math.round((now - Date.parse(h.date)) / 864e5);
    if (!(days >= 0)) continue; // today counts, future plans do not
    for (const id of h.items) if (!lastWorn.has(id) || lastWorn.get(id) > days) lastWorn.set(id, days);
  }
  const likedPairs = new Set();
  for (const l of liked) for (const a of l.items) for (const b of l.items) if (a < b) likedPairs.add(`${a}|${b}`);
  const w = weather || null;
  return {
    occasion, settings: s, weather: w, history, lastWorn, likedPairs, today,
    snowy: !!w && (w.snow || w.low <= -8),
    // Driving or transit means less time outside, so a lighter coat is enough.
    outsideTemp: w ? w.low + (s.walk ? 0 : 5) : null,
  };
}

function eligible(items, ctx) {
  return items.filter((it) => it.type && TYPES[it.type] && !it.away
    && !(ctx.settings.slim === 'avoid' && it.fit === 'slim'));
}

function options(slot, items, ctx, plans, locks) {
  const locked = locks.find((it) => slotFor(it, ctx) === slot);
  if (locked) return [locked];
  if (slot === 'outer') return ctx.weather && ctx.outsideTemp < 16 ? items.filter((i) => TYPES[i.type].slot === 'outer') : [];
  if (slot === 'walkShoes') return ctx.snowy && ctx.occasion !== 'weekend' ? items.filter((i) => i.type === 'winterBoots') : [];
  if (['scarf', 'gloves', 'hat'].includes(slot)) {
    const limit = { scarf: 3, gloves: 0, hat: -5 }[slot];
    return ctx.weather && ctx.outsideTemp <= limit ? items.filter((i) => TYPES[i.type].slot === slot) : [];
  }
  const p = plans[slot];
  return p ? items.filter((i) => i.type in p.types && TYPES[i.type].slot === slot) : [];
}
function slotFor(it, ctx) {
  if (it.type === 'winterBoots' && ctx.occasion !== 'weekend') return 'walkShoes';
  return TYPES[it.type].slot;
}

function scoreAdd(o, slot, it, ctx, plans) {
  let n = 0;
  if (slot === 'outer') n += sum(outerRules(it, ctx));
  else if (plans[slot]) n += plans[slot].types[it.type] ?? -2;
  else n += 1;
  n += sum(itemRules(slot, it, ctx));
  const c2 = { ...ctx, hasJacket: !!o.jacket || isSuit(o.bottom), hasMid: !!o.mid };
  for (const other of Object.keys(o)) {
    if (!o[other]) continue;
    n += sum(pairRules(other, o[other], slot, it, c2));
    const key = o[other].id < it.id ? `${o[other].id}|${it.id}` : `${it.id}|${o[other].id}`;
    if (ctx.likedPairs.has(key)) n += 0.4;
  }
  return n;
}

const coreKey = (o) => CORE.map((s) => (o[s] ? o[s].id : '-')).join('|');

/**
 * Returns looks from best to worst, each { items: {slot: item}, reasons, missing, notes, score }.
 * lock: items that must be in the outfit. rejected: core keys the person said no to.
 */
export function suggest(allItems, opts) {
  const ctx = makeContext(opts);
  const plans = plan(ctx.occasion, ctx.settings);
  const locks = opts.lock || [];
  const items = eligible(allItems, ctx);
  const rejected = new Set(opts.rejected || []);
  const recent = new Set(ctx.history.filter((h) => {
    const d = (Date.parse(ctx.today) - Date.parse(h.date)) / 864e5; return d >= 0 && d <= 14;
  }).map((h) => h.core));

  let beam = [{ o: {}, n: 0 }];
  for (const slot of CORE) {
    const p = plans[slot];
    const choices = options(slot, items, ctx, plans, locks);
    const isLocked = choices.length === 1 && locks.includes(choices[0]);
    const next = [];
    for (const st of beam) {
      // A locked blazer rules out a suit; a suit rules out a blazer.
      const suitOn = isSuit(st.o.bottom);
      const usable = slot === 'jacket' && suitOn ? [] : choices.filter((it) =>
        !(slot === 'bottom' && isSuit(it) && locks.some((l) => TYPES[l.type].slot === 'jacket')));
      for (const it of usable) next.push({ o: { ...st.o, [slot]: it }, n: st.n + scoreAdd(st.o, slot, it, ctx, plans) });
      if (!isLocked || !usable.length) {
        let cost = p && !(slot === 'jacket' && suitOn) ? (p.need ? 12 : p.none || 0) : 0;
        next.push({ o: st.o, n: st.n - cost });
      }
    }
    next.sort((a, b) => b.n - a.n);
    beam = next.slice(0, 400);
  }

  const looks = [];
  const seen = new Set();
  for (const st of beam) {
    const key = coreKey(st.o);
    if (seen.has(key) || rejected.has(key) || !Object.keys(st.o).length) continue;
    seen.add(key);
    let { o, n } = st;
    for (const slot of REST) {
      const choices = options(slot, items, ctx, plans, locks);
      if (!choices.length) continue;
      const forced = locks.includes(choices[0]) && choices.length === 1;
      if (slot === 'belt' && !forced && (!o.bottom || !o.shoes || !o.top)) continue;
      let best = null; let bestN = forced ? -Infinity : -(plans[slot]?.none || 0);
      for (const it of choices) {
        const v = scoreAdd(o, slot, it, ctx, plans);
        if (v > bestN) { best = it; bestN = v; }
      }
      n += best ? bestN : -(plans[slot]?.none || 0);
      if (best) o = { ...o, [slot]: best };
    }
    n += sum(wholeRules(o, ctx));
    if (recent.has(key)) n -= 4;
    looks.push({ items: o, score: n, core: key });
  }
  looks.sort((a, b) => b.score - a.score);
  const picked = diverse(looks, opts.count || 6);
  return picked.map((l) => explain(l, ctx, plans, items));
}

function diverse(looks, count) {
  const out = [];
  const main = ['bottom', 'top', 'jacket', 'shoes'];
  for (const minDiff of [2, 1]) {
    for (const l of looks) {
      if (out.length >= count) return out;
      if (out.includes(l)) continue;
      // Alternatives should still be good, not just different.
      if (out.length && l.score < out[0].score - 7) continue;
      const ok = out.every((p) => main.filter((s) => p.items[s]?.id !== l.items[s]?.id).length >= minDiff);
      if (ok) out.push(l);
    }
  }
  return out;
}

function explain(look, ctx, plans, items) {
  const o = look.items;
  const c2 = { ...ctx, hasJacket: !!o.jacket || isSuit(o.bottom), hasMid: !!o.mid };
  const rules = [];
  const slots = [...CORE, ...REST].filter((s) => o[s]);
  slots.forEach((s, i) => {
    rules.push(...itemRules(s, o[s], c2));
    if (s === 'outer') rules.push(...outerRules(o[s], c2));
    for (let j = 0; j < i; j++) rules.push(...pairRules(slots[j], o[slots[j]], s, o[s], c2));
  });
  rules.push(...wholeRules(o, c2));
  const reasons = [...new Set(rules.filter((r) => r[1] && r[0] > 0).sort((a, b) => (b[2] ?? b[0]) - (a[2] ?? a[0])).map((r) => r[1]))].slice(0, 3);

  const missing = []; const notes = [];
  for (const s of CORE.concat('tie')) {
    const p = plans[s];
    if (!p || o[s]) continue;
    if (p.need) missing.push(NEED_NAMES[ctx.occasion][s]);
    else if (p.want && !(s === 'jacket' && isSuit(o.bottom))) notes.push(`This occasion calls for ${p.want}, and I found none in your closet.`);
  }
  if (plans.belt && !o.belt && o.shoes && o.shoes.type !== 'sneakers' && o.bottom) {
    notes.push(items.some((i) => i.type === 'belt') ? `None of your belts match these shoes, so I left the belt out.` : `No belt in your closet yet. Match it to the shoes.`);
  }
  if (ctx.weather) {
    if (ctx.outsideTemp < 10 && !o.outer) notes.push(`It feels like ${Math.round(ctx.weather.low)}°, and there is no coat in your closet yet.`);
    if (ctx.snowy && ctx.occasion !== 'weekend') {
      if (o.walkShoes) notes.push(`Wear the boots outside and change into your ${o.shoes ? lc(nameOf(o.shoes)) : 'shoes'} when you arrive.`);
      else if (o.shoes) notes.push(`There is snow or deep cold, and you have no winter boots listed. Protect the ${lc(nameOf(o.shoes))}.`);
    }
  }
  return { ...look, reasons, missing, notes, complete: missing.length === 0 };
}

/** Other pieces for one slot, best first, with everything else kept. */
export function swaps(allItems, look, slot, opts) {
  const ctx = makeContext(opts);
  const plans = plan(ctx.occasion, ctx.settings);
  const items = eligible(allItems, ctx);
  const rest = Object.fromEntries(Object.entries(look.items).filter(([s]) => s !== slot));
  // Pair rules read in a fixed order, so score the whole outfit each time.
  return options(slot, items, ctx, plans, [])
    .filter((it) => it.id !== look.items[slot]?.id && !(slot === 'bottom' && isSuit(it) && rest.jacket))
    .map((it) => ({ it, n: scoreWhole({ ...rest, [slot]: it }, ctx, plans) }))
    .sort((a, b) => b.n - a.n).map((x) => x.it);
}
function scoreWhole(o, ctx, plans) {
  let n = 0; let built = {};
  for (const s of [...CORE, ...REST]) if (o[s]) { n += scoreAdd(built, s, o[s], ctx, plans); built = { ...built, [s]: o[s] }; }
  return n + sum(wholeRules(o, ctx));
}
/** Rebuilds a look after a swap so its reasons and notes stay true. */
export function describe(allItems, lookItems, opts) {
  const ctx = makeContext(opts);
  const plans = plan(ctx.occasion, ctx.settings);
  return explain({ items: lookItems, core: coreKey(lookItems), score: scoreWhole(lookItems, ctx, plans) }, ctx, plans, eligible(allItems, ctx));
}

// ---- Shopping: only used when the person asks ----
// floor: rough lowest price for a decent new one. A guess, shown only as a caution.
const STAPLES = [
  ['suit', 'navy', 300], ['suit', 'charcoal', 300], ['blazer', 'navy', 150], ['blazer', 'charcoal', 150],
  ['dressTrousers', 'charcoal', 60], ['dressTrousers', 'navy', 60], ['dressTrousers', 'grey', 60],
  ['chinos', 'navy', 40], ['chinos', 'beige', 40], ['chinos', 'charcoal', 40], ['jeans', 'denim', 50],
  ['dressShirt', 'white', 40], ['dressShirt', 'lightblue', 40], ['casualShirt', 'white', 35], ['casualShirt', 'lightblue', 35],
  ['polo', 'navy', 30], ['tshirt', 'white', 15], ['turtleneck', 'charcoal', 50],
  ['fineKnit', 'navy', 50], ['fineKnit', 'charcoal', 50], ['fineKnit', 'burgundy', 50],
  ['dressShoes', 'black', 120], ['dressShoes', 'darkbrown', 120], ['loafers', 'darkbrown', 100], ['dressBoots', 'black', 130], ['sneakers', 'white', 70],
  ['belt', 'black', 30], ['belt', 'darkbrown', 30], ['tie', 'navy', 25], ['tie', 'burgundy', 25],
  ['overcoat', 'navy', 220], ['overcoat', 'charcoal', 220], ['raincoat', 'navy', 120], ['parka', 'black', 220], ['winterBoots', 'black', 120],
  ['scarf', 'charcoal', 25], ['gloves', 'black', 30], ['gymTop', 'black', 20], ['gymBottom', 'black', 25], ['gymShoes', 'black', 80],
];
const DEPTH = 6; // judge a piece by the best six looks, so variety counts and not only the single best one
const SEASONS = {
  winter: { low: -12, high: -4, wet: false, snow: true },
  mild: { low: 7, high: 14, wet: true, snow: false },
  summer: { low: 18, high: 27, wet: false, snow: false },
};

export function shopping(allItems, settings, today) {
  const owned = allItems.filter((i) => i.type).map((i) => ({ ...i, away: false }));
  const weightOf = { work: 5, meeting: 2, dinner: 1.5, weekend: 1.5, formal: 0.7, gym: 0.4 };
  const base = {}; // best look now, per occasion and season
  const runs = [];
  for (const occasion of Object.keys(OCCASIONS)) for (const season of Object.keys(SEASONS)) {
    const opts = { occasion, settings, weather: SEASONS[season], history: [], today };
    base[`${occasion}|${season}`] = suggest(owned, { ...opts, count: DEPTH });
    runs.push([occasion, season, opts]);
  }
  const out = [];
  for (const [type, colour, floor] of STAPLES) {
    if (owned.some((i) => i.type === type && (i.colour === colour || (leather(i) !== 'other' && TYPES[type].slot === 'belt' && leather(i) === leather({ colour }))))) continue;
    const idea = { id: '~idea', type, colour, pattern: 'plain', fit: 'regular', weight: 'mid' };
    const share = CORE.includes(TYPES[type].slot) ? 1 : 0.35; // clothes first, then accessories and coats
    let gain = 0; const helps = new Map(); const fixes = new Set();
    for (const [occasion, season, opts] of runs) {
      // Only count occasions the piece is really right for, not ones where it would just pass.
      if (share === 1 && !((plan(occasion, { ...DEFAULT_SETTINGS, ...settings })[TYPES[type].slot]?.types[type] ?? 0) >= 1)) continue;
      const before = base[`${occasion}|${season}`];
      const after = suggest([...owned, idea], { ...opts, count: DEPTH });
      if (!after.some((l) => Object.values(l.items).includes(idea))) continue;
      const g = (total(after) - total(before)) * weightOf[occasion] * share;
      if (g <= 0) continue;
      gain += g; helps.set(occasion, (helps.get(occasion) || 0) + g);
      const gone = (before[0]?.missing || []).filter((m) => !after[0].missing.includes(m));
      if (gone.length) fixes.add(occasion);
    }
    if (gain <= 0) continue;
    const top = [...helps].sort((a, b) => b[1] - a[1]).map(([o]) => o);
    const count = share === 1 ? newLooks(owned, idea, settings, today, top[0]) : 0;
    out.push({ type, colour, floor, gain, helps: top, fixes: [...fixes], count, name: nameOf(idea) });
  }
  out.sort((a, b) => b.gain - a.gain);
  // One suggestion per type, so the list is not five shades of the same thing.
  const types = new Set();
  return out.filter((x) => !types.has(x.type) && types.add(x.type)).slice(0, 5);
}
function total(looks) {
  const floor = -10;
  let n = 0;
  for (let i = 0; i < DEPTH; i++) n += looks[i] ? Math.max(looks[i].score, floor) : floor;
  return n / DEPTH;
}
// How many good complete looks the piece would join, for its most useful occasion.
function newLooks(owned, idea, settings, today, occasion) {
  const season = idea.type === 'winterBoots' ? 'winter' : 'mild';
  const looks = suggest([...owned, idea], { occasion, settings, weather: SEASONS[season], history: [], today, lock: [idea], count: 40 });
  return looks.filter((l) => l.complete).length;
}

// ---- Colour from a photo ----
export function nearestColours(rgb, n = 3) {
  const lab = toLab(rgb);
  return Object.entries(COLOURS).filter(([k]) => k !== 'silver' && k !== 'gold')
    .map(([k, c]) => [k, Math.hypot(...toLab(hexRgb(c.hex)).map((v, i) => v - lab[i]))])
    .sort((a, b) => a[1] - b[1]).slice(0, n).map(([k]) => k);
}
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function toLab([r, g, b]) {
  const f = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)];
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const y = h(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
