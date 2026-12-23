import { featureSize } from './features.js';
import { palette } from './shelf.js';

// The first five expressions also power the editor's Quick face button.
const expressions = [
  ['eye', 'eye', 'smile'],
  ['wink', 'eye', 'cat'],
  ['button', 'button', 'smile'],
  ['eye', 'eye', 'cat', 'nose'],
  ['wink', 'wink', 'smile', 'nose'],
  ['eye', 'wink', 'smile'],
  ['wink', 'wink', 'cat'],
  ['button', 'eye', 'smile', 'nose'],
];

// Keep these in personality order so each reveal has its own visual signature.
const characters = [
  { mood: 6, pin: 'flower', names: ['Pillow', 'Nomi', 'Mallow'] },
  { mood: 3, pin: 'cherry', names: ['Pudding', 'Muffin', 'Boba'] },
  { mood: 0, pin: 'bow', names: ['Lulu', 'Peaches', 'Dumpling'] },
  { mood: 4, pin: 'star', names: ['Wish', 'Twinkle', 'Misty'] },
  { mood: 1, pin: 'bandage', names: ['Fizz', 'Ziggy', 'Rascal'] },
  { mood: 5, pin: 'sprout', names: ['Pip', 'Clover', 'Kiki'] },
  { mood: 2, pin: 'crown', names: ['Luna', 'Nova', 'Juno'] },
  { mood: 7, pin: 'heart', names: ['Poppy', 'Button', 'Bibi'] },
];

const fabrics = [
  ['Vanilla', 'Biscuit', 'Peach', 'Lilac'],
  ['Peach', 'Vanilla', 'Butter'],
  ['Mint', 'Vanilla', 'Butter'],
  ['Biscuit', 'Vanilla', 'Butter'],
  ['Lilac', 'Vanilla', 'Peach'],
  ['Butter', 'Vanilla', 'Peach', 'Biscuit'],
];

const rounded = (n) => Math.round(n * 10000) / 10000;
const faceScale = (pattern) => Math.min(1.32, pattern.radius * 1.02);

export function simpleFace(pattern, mood) {
  const [left, right, mouth, nose] = expressions[mood];
  const [x, y] = pattern.anchor;
  const scale = faceScale(pattern);
  const items = [];
  const spacing = Math.max(0.076, scale);
  const add = (kind, dx, dy, s = 1, angle = 0) => {
    const a = rounded(x + dx * spacing),
      b = rounded(y + dy * spacing);
    if (!pattern.surface(a, b)) return;
    const pin = { kind, x: a, y: b, scale: rounded(Math.max(0.2, scale * s)) };
    if (angle) pin.angle = angle;
    items.push(pin);
  };
  const angle = mood === 6 ? 180 : 0;
  add(left, -0.42, 0.12, 1, angle);
  add(right, 0.42, 0.12, 1, angle);
  // The smallest stitch has a fixed physical size. Leave the cheeks bare
  // when the widest part of a thin doodle barely fits a pair of eyes.
  if (scale >= 0.25) {
    add('blush', -0.55, -0.077, 0.86);
    add('blush', 0.55, -0.077, 0.86);
    if (nose) add(nose, 0, 0.015, 0.85);
  }
  add(mouth, 0, -0.142, mood === 2 ? 0.67 : 0.92);
  return items;
}

function decorate(pattern, items, kind, side) {
  const [x, y] = pattern.anchor;
  const scale = faceScale(pattern);
  const radius = Math.max(...featureSize[kind]);
  const spacing = Math.max(0.2, scale);
  const front = ['sprout', 'crown'].includes(kind);
  const cheek = ['heart', 'bandage'].includes(kind);
  // First try the intended position, then slide inward or try the opposite
  // side. Pins sit on the same curved surface used for manual placement.
  const slots = [
    front ? [0, 0.81] : cheek ? [0.65, -0.5] : [0.61, 0.68],
    [0.49, 0.64],
    [0, 0.69],
    [0, -0.65],
    [0.96, 0.12],
    [0, 1.15],
    [1.35, 0],
    [0.69, -0.69],
  ];
  for (const factor of [1.35, 1, 0.72]) {
    const size = rounded(Math.max(0.2, scale * factor));
    const reach = size * radius;
    for (const [dx, dy] of slots) {
      for (const sign of dx ? [side, -side] : [1]) {
        const a = rounded(x + sign * dx * spacing),
          b = rounded(y + dy * spacing);
        const hit = pattern.surface(a, b);
        if (!hit || hit.normal.z < 0.55) continue;
        const clear = items.every(
          (p) => Math.hypot(a - p.x, b - p.y) > reach + Math.max(...featureSize[p.kind]) * p.scale
        );
        if (!clear) continue;
        items.push({ kind, x: a, y: b, scale: size, angle: sign * (front ? -6 : cheek ? 19 : -14) });
        return;
      }
    }
  }
}

function shuffle(values, random) {
  const deck = values.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function makeLitter(draft, pattern, random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const personas = shuffle(
    characters.map((_, i) => i),
    random
  );
  const prints = shuffle(
    ['solid', 'dots', 'fade', 'patches', 'stripes', pick(['solid', 'fade', 'dots'])],
    random
  );
  const lengths = shuffle([true, true, true, false, false, false], random);
  return shuffle(fabrics, random).map(([base, ...accents], i) => {
    const persona = personas[i];
    const { mood, pin, names } = characters[persona];
    const features = simpleFace(pattern, mood);
    decorate(pattern, features, pin, random() < 0.5 ? -1 : 1);
    return {
      name: pick(names),
      persona,
      color: palette.get(base),
      accent: palette.get(pick(accents)),
      print: prints[i],
      fluffy: lengths[i],
      stuffing: 62 + Math.floor(random() * 35),
      strokes: structuredClone(draft.strokes),
      features,
    };
  });
}
