(() => {
  'use strict';
  const kinds = ['fan', 'bookmark', 'pin', 'lantern', 'case'];
  const palettes = [
    ['Jade cliffs', '青崖流金', ['#074445', '#85ac94', '#f6ead5', '#bc381c', '#daaa55']],
    ['Evening blossoms', '晚樱', ['#571f34', '#e99a9b', '#ffedde', '#af3759', '#d39a62']],
    ['After the storm', '雨过天青', ['#18385d', '#8bb8c8', '#f4ebd6', '#355c82', '#d6b067']],
    ['Camellia', '山茶', ['#35201c', '#bc8357', '#f4d8b2', '#9e1d0e', '#e4ae4a']],
    ['Pine smoke', '松烟', ['#192326', '#87847a', '#f4efe1', '#495953', '#c29d56']],
    ['Iris', '鸢尾', ['#302649', '#aba0d9', '#ffece5', '#754476', '#dea650']],
  ];
  const beijingOffset = 8 * 3600000;
  const lastPrintTime = Date.UTC(10000, 0, 1) - beijingOffset - 1;
  const day = (now = Date.now()) => new Date(now + beijingOffset).toISOString().slice(0, 10);
  function daily(date = day()) {
    const d = Math.floor(Date.parse(date) / 86400000);
    const i = d % palettes.length;
    return [
      palettes[i][2][0],
      palettes[(i + Math.floor(d / 6)) % 6][2][d % 3 ? 1 : 2],
      palettes[(i + 2) % 6][2][4],
    ];
  }
  function custom(colors) {
    assert(Array.isArray(colors) && colors.length === 5);
    for (const color of colors) assert(typeof color === 'string' && /^#[0-9a-f]{6}$/.test(color));
    return colors.slice();
  }
  function base(palette = 0, w = 1000, h = 680, empty = false, colors) {
    const date = palette === -1 ? day() : '';
    return {
      v: 1,
      w,
      h,
      seed: 1 + Math.floor(Math.random() * 2147483645),
      colors: palette === -2 ? custom(colors) : date ? daily(date) : palettes[palette][2].slice(),
      palette,
      date,
      empty,
    };
  }
  const num = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  function assert(test) {
    if (!test) throw new Error('Invalid Ripple file');
  }
  // Starting baths also arrive in untrusted, editable Chat text. Construct a new
  // object so extra properties can never affect a future drawing or saved work.
  function parseBase({ v, w, h, colors, seed, palette, date, empty }) {
    assert(v === 1 && num(w, 500, 1080) && num(h, 500, 1080) && num(seed, 1, 2147483646));
    assert(
      num(palette, -2, palettes.length - 1) && typeof date === 'string' && typeof empty === 'boolean',
    );
    if (palette === -1) {
      const ms = Date.parse(date);
      assert(/^20\d\d-\d\d-\d\d$/.test(date) && Number.isFinite(ms) && day(ms) === date);
    } else assert(date === '');
    if (palette === -2) colors = custom(colors);
    else {
      const expected = date ? daily(date) : palettes[palette][2];
      assert(Array.isArray(colors) && colors.length === expected.length);
      assert(expected.every((color, i) => colors[i] === color));
      colors = expected.slice();
    }
    return { v, w, h, colors, seed, palette, date, empty };
  }
  const cost = (action) => (action[0] === 3 ? action[1] : action[0] === 0 ? 8 : 1);
  const maxCost = 3600;
  const plain = (x) => typeof x === 'string' && !/[\x00-\x1f\x7f-\x9f]/.test(x);
  function parse(work, unfinished = false) {
    const { id, kind, pair, title, stamps, created, ops, dips } = work;
    const bath = parseBase(work.bath);
    const extra = {};
    if (work.season !== undefined) {
      assert(num(work.season, 0, 23));
      extra.season = work.season;
    }
    if (work.fortune !== undefined) {
      const d = work.fortune;
      assert(
        typeof d === 'string' &&
          /^20\d\d-\d\d-\d\d$/.test(d) &&
          Number.isFinite(Date.parse(d)) &&
          day(Date.parse(d)) === d &&
          bath.palette === -2 &&
          work.season === undefined,
      );
      extra.fortune = d;
    }
    if (work.duet === true) extra.duet = true;
    if (work.manualTitle === true) extra.manualTitle = true;

    const { w, h, colors } = bath;
    assert(kinds.includes(kind) && typeof pair === 'boolean' && (!pair || kind === 'fan'));
    assert(typeof id === 'string' && /^[\da-z-]{1,64}$/i.test(id) && num(created, 1, lastPrintTime));
    assert(
      plain(title) &&
        title.trim().length > 0 &&
        title.length <= 64 &&
        Array.isArray(stamps) &&
        stamps.length === 2 &&
        [...stamps].every((x) => plain(x) && [...x].length <= 4),
    );
    assert(Array.isArray(ops) && ops.length <= 2800);
    let total = 0,
      motion = 0,
      hasPaint = !bath.empty;
    for (const a of ops) {
      assert(Array.isArray(a) && num(a[0], 0, 3));
      if (a[0] === 3) {
        // A single touch can drive at most 40 simulation ticks.
        assert(a.length === 2 && num(a[1], 1, motion));
        motion -= a[1];
      } else {
        motion = 40;
        const [, x, y, l, r] = a;
        assert(a.length === 5 && num(x, 0, w - 1) && num(y, 0, h - 1));
        if (a[0] === 0) {
          assert(num(l, 1, 220) && num(r, 0, colors.length - 1));
          hasPaint = true;
        } else assert(num(l, 0, w - 1) && num(r, 0, h - 1) && Math.hypot(l - x, r - y) <= 150);
      }
      total += cost(a);
      assert(total <= maxCost);
    }
    assert(
      Array.isArray(dips) &&
        (dips.length === (pair ? 2 : 1) || (unfinished && dips.length < (pair ? 2 : 1))),
    );
    assert(hasPaint || !dips.length);
    for (const p of dips) {
      assert(
        num(p.x, 0, w - 1) &&
          num(p.y, 0, h - 1) &&
          num(p.size, 16, Math.min(w, h)) &&
          p.size <= 2 * Math.min(p.x, w - p.x, p.y, h - p.y) &&
          Array.isArray(p.turns) &&
          p.turns.length === 101 &&
          [...p.turns].every((a) => num(a, -280, 280)),
      );
    }
    return {
      ...extra,
      id,
      title,
      created,
      kind,
      pair,
      stamps: stamps.slice(),
      bath,
      ops: ops.map((action) => action.slice()),
      dips: dips.map(({ x, y, size, turns }) => ({ x, y, size, turns: turns.slice() })),
    };
  }
  function create({ w, h, colors, seed, empty }) {
    return new Lacquer(w, h, colors, seed, empty);
  }
  // op 0 is a drop; 1 and 2 are segments; 3 run-length encodes simulation ticks.
  function apply(engine, [type, x, y, a, b], present = true) {
    if (type === 0) engine.drop(x, y, a, b, present);
    else if (type === 3) engine.advance(x, present);
    else engine.stroke(x, y, a, b, type === 1 ? 'comb' : 'swirl', present);
  }
  function logSize(ops) {
    return ops.reduce((a, b) => a + cost(b), 0);
  }
  async function build(work, { signal, onProgress } = {}) {
    signal?.throwIfAborted();
    onProgress?.(0);
    signal?.throwIfAborted();
    const engine = create(work.bath);
    const total = logSize(work.ops);
    let completed = 0,
      last = performance.now();
    for (const action of work.ops) {
      apply(engine, action, false);
      completed += cost(action);
      if (completed < total && performance.now() - last >= 24) {
        onProgress?.(completed / total);
        await new Promise((r) => setTimeout(r, 0));
        signal?.throwIfAborted();
        last = performance.now();
      }
    }
    if (total) engine.present();
    onProgress?.(1);
    return engine;
  }
  window.Recipe = {
    base,
    parseBase,
    parse,
    kinds,
    palettes,
    day,
    daily,
    apply,
    create,
    build,
    maxCost,
    cost,
    logSize,
  };
})();
