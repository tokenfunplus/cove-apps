import * as T from './three.js';
import { group, ball, post, box, batch } from './shore.js';
import { travelArt } from './travel-art.js';
import { pipBasket } from './decor.js';
import { period, raining } from './island.js';

const { sin, cos, PI } = Math;
const charm = [0xfb9f31, 0xf7ce50, 0xf58d86, 0x54ced1, 0xa396ea, 0x7de1a3];
export function littleLife(scene, outside, home, pip) {
  // Six small prints are made lazily from the same local drawings as the journal.
  const pins = new Map();
  function pin(i) {
    const obj = group(home, i < 3 ? -2.87 + i * 0.925 : 1.015 + (i - 3) * 0.925, 3.25, -2.27);
    obj.rotation.z = (i % 2 ? 1 : -1) * 0.054;
    box(obj, 0xfff3cf, 0, 0, 0, 0.84, 0.51, 0.04);
    box(obj, 0x955d38, 0, 0.253, 0.04, 0.07, 0.12, 0.085);
    ball(obj, charm[i], 0, 0.272, 0.088, 0.047, 0.045, 0.04);
    batch(obj);
    const picture = new T.Mesh(
      new T.PlaneGeometry(0.756, 0.374),
      new T.MeshBasicMaterial({ color: 0xffffff }),
    );
    picture.position.set(0, 0.027, 0.023);
    obj.add(picture);
    const img = new Image();
    img.onload = () => {
      const tex = new T.Texture(img);
      tex.colorSpace = T.SRGBColorSpace;
      tex.needsUpdate = true;
      picture.material.map = tex;
      picture.material.needsUpdate = true;
    };
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(travelArt(i, true).replace('width="100%"', 'width="420" height="210"'));
    pins.set(i, obj);
  }
  // A toy that rolls, bounces and slows before Pip springs after it.
  const toy = group(scene),
    dish = group(scene);
  ball(toy, 0xe84259, 0, 0, 0, 0.16, 0.16, 0.16);
  for (let i = 0; i < 3; i++) {
    const thread = new T.Mesh(
      new T.TorusGeometry(0.163, 0.013, 4, 24),
      new T.MeshLambertMaterial({ color: 0xffdb60 }),
    );
    thread.rotation.set(0, i * 0.84, i * 0.61);
    toy.add(thread);
  }
  post(dish, 0x52aeab, 0, 0.056, 0, 0.46, 0.105);
  post(dish, 0xfff1be, 0, 0.109, 0, 0.5, 0.036);
  ball(dish, 0xf38a62, 0, 0.163, 0, 0.176, 0.075, 0.086);
  batch(toy);
  batch(dish);
  toy.visible = dish.visible = false;
  // Two pairs of wings pivot around a common thorax.
  const moth = group(outside);
  const wings = [-1, 1].map((sign) => {
    const g = group(moth);
    ball(g, 0x354562, sign * 0.082, 0, 0, 0.105, 0.014, 0.099);
    ball(g, 0xffdb38, sign * 0.08, 0.006, 0, 0.086, 0.017, 0.08);
    ball(g, 0xff8657, sign * 0.061, 0, 0.091, 0.066, 0.022, 0.068);
    batch(g);
    return g;
  });
  const wreath = group(outside, -2.34, 2, 0.54);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.345,
      y = x * x * 0.109;
    box(wreath, 0xc88745, x, y, 0, 0.36, 0.018, 0.018).rotation.z = 0.211 * x;
    const banner = group(wreath, x, y - 0.074, 0);
    const flag = new T.Mesh(
      new T.ConeGeometry(0.172, 0.248, 3),
      new T.MeshLambertMaterial({ color: charm[i % 6] }),
    );
    flag.rotation.x = PI;
    flag.position.y = -0.044;
    banner.add(flag);
  }
  batch(wreath);
  const rest = () => {
    toy.visible = dish.visible = moth.visible = false;
  };
  let time = 0,
    pause = 0,
    playAt = -100,
    what = '',
    origin = null,
    facing = 1,
    waiting = false;
  function perform(key) {
    what = key;
    playAt = time;
    origin = pip.root.position.clone();
    facing = origin.x > 0 ? -1 : 1;
  }
  function sync(s) {
    if (s.room)
      s.mem.pages.forEach((day, i) => {
        if (day && !pins.has(i)) pin(i);
      });
    wreath.visible = s.day % 7 === 0 || !s.mem.welcomed;
  }
  function reset(s) {
    rest();
    origin = null;
    waiting = false;
    pause = time + 3;
    const b = s.room && pipBasket(s);
    pip.root.position.set(...(b ? [b.x, b.y, b.z] : s.room ? [0.85, 0.07, 1.12] : [-1.49, 0.04, 2.51]));
    pip.root.rotation.y = b ? b.yaw + 0.31 : 0.45;
  }
  function animate(t, dt, s, reduced, hold) {
    time = t;
    const a = t - playAt;
    const phase = period(s);
    const inside = s.room,
      b = inside && pipBasket(s),
      pos = pip.root.position;
    const dayTime = reduced ? 0 : t;
    rest();
    if (hold) {
      pause = t + 3.8;
      origin = null;
      return [false, ''];
    }
    if (origin && a < 4.1) {
      const tossing = what === 'play',
        target = tossing ? toy : dish,
        age = reduced ? 1.85 : a;
      const range = inside ? 0.78 : 1.59;
      target.visible = true;
      const k = Math.min(1, age / 1.61),
        h = age < 1.61 ? Math.abs(sin(PI * 3 * k)) * (1 - k) * 0.91 : 0;
      target.position.set(
        origin.x + facing * (0.39 + (tossing ? k * range : 0)),
        inside ? 0.064 : 0.048,
        origin.z,
      );
      if (tossing) {
        target.rotation.z = -k * 11 * facing;
        target.position.y += 0.16 + h;
        const f = T.MathUtils.smoothstep(age, 0.31, 1.74);
        pos.x = origin.x + facing * f * range;
        pos.y =
          origin.y +
          (!reduced ? 0.29 * Math.max(0, sin(PI * Math.min(1, Math.max(0, (age - 0.78) / 0.72)))) : 0);
      }
      pip.root.rotation.y = facing * 1.46;
      pause = t + 1;
      return [!reduced && tossing && age > 0.31 && age < 1.74, age > 1.74 || !tossing ? 'nibble' : ''];
    }
    origin = null;
    const nap = phase === 3 || (raining(s.day) && inside);
    const watch = !inside && phase === 2;
    const hunt = !inside && !watch && !nap && !raining(s.day);
    const ahead = 1.38 * sin(dayTime * 0.66 - 0.51);
    if (hunt) {
      moth.visible = true;
      moth.position.set(ahead, 0.77 + 0.19 * sin(dayTime * 3.1), 2.8 + 0.22 * cos(dayTime * 1.26));
      moth.rotation.y = dayTime * 0.85;
      wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.5 + 0.61 * sin(dayTime * 16))));
    }
    const dest = inside
      ? b
        ? [b.x, b.z]
        : [0.85, 1.1]
      : watch
        ? [0.04, 4.27]
        : nap || raining(s.day)
          ? [-1.62, 1.09]
          : [ahead, 2.66];
    const dx = dest[0] - pos.x,
      dz = dest[1] - pos.z,
      len = Math.hypot(dx, dz);
    if (!reduced && t > pause && len > (hunt ? 0.48 : 0.029)) {
      const step = Math.min(len, dt * (inside ? 1.04 : 1.74));
      pos.x += (dx / len) * step;
      pos.z += (dz / len) * step;
      pos.y = inside
        ? 0.065 + (b ? (b.y - 0.065) * Math.max(0, 1 - len * 2) : 0)
        : pos.z > 3.6
          ? 0.027
          : 0.045;
      pip.root.rotation.y = Math.atan2(dx, dz);
      waiting = true;
      return [true, ''];
    }
    if (waiting) {
      pause = t + (hunt ? 1.35 : 2);
      waiting = false;
    }
    if (t > pause)
      pip.root.rotation.y = watch
        ? 0.22
        : inside && b
          ? b.yaw + 0.31
          : hunt
            ? 0.57 * sin(dayTime * 1.35)
            : 0.38;
    return [false, nap || (inside && phase === 1) ? 'sleep' : ''];
  }
  return { sync, reset, perform, animate, rest, pins };
}
