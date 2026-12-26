// Keyframes use seconds. Focus ends at 4, the window closes at 24 and settles at 30.
globalThis.PaperMotion = (() => {
  // shared
  function tr(x = 0, y = 0, deg = 0, ox = 768, oy = 512, alpha = 1) {
    return [x, y, deg, ox, oy, alpha];
  }
  function ease(t, a, b) {
    const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * k * (k * (k * 6 - 15) + 10);
  }
  function phase(t, a, b, c, d) {
    return ease(t, a, b) - ease(t, c, d);
  }
  function wave(t, a, b) {
    return Math.sin(Math.PI * ease(t, a, b));
  }

  // sea
  function sea(t) {
    const p = {},
      s = Math.sin;
    const move = (name, ...params) => (p["sea-" + name] = tr(...params));
    const cut = (a, b, c, d) => phase(t, a, b, c, d);
    const current = cut(4, 9.8, 24, 29.2);
    const r = ease(t, 5.65, 25.4);
    const n = (2 * Math.PI * t) / 30;
    const bend = (name, x, y, degrees, dy, dt, dur, off) => {
      const m = cut(4 + dt, 4 + dt + dur, 24 + (5.2 - dt - dur) * 0.96, 29.15 - dt);
      const tide = s(3 * n + off) * 0.91 + 0.48 * s(6 * n + off);
      const amount =
        degrees * m +
        (name.startsWith("kelp-") ? tide + Math.sign(degrees) * 1.42 : tide) +
        Math.sign(degrees) * (1.4 * s(Math.PI * m));
      move(name, 0, dy * m, amount, x, y);
    };
    bend("fern-l", 306, 957, -37, 2, 0.04, 2.78, 1.2);
    bend("fern-r", 1235, 923, 31, 24, 0.28, 2.96, 2.3);
    bend("ribbon-l", 210, 919, -31, 16, 0.72, 3.11, 1.7);
    bend("ribbon-r", 1312, 922, 29, 31, 0.97, 3.23, 2.8);
    bend("kelp-l", 81, 907, -19, 23, 1.17, 3.17, 1.4);
    bend("kelp-r", 1443, 925, 21, 42, 1.56, 3.31, 2.2);
    bend("garden-l", 267, 964, 37, 88, 1.44, 3.02, 3.6);
    bend("garden-r", 1266, 921, -36, 113, 1.82, 3.24, 2.8);
    move("gleam", 29 * s(2 * n), 6 * s(4 * n));
    move("school", -198 + 336 * r, 14 * s(5 * n));
    move("bubbles", 22 * s(3 * n), 103 - 215 * r, 0, 0, 0, 0.55 + 0.35 * s(n));
    move("pearls", 13 * s(3 * n + 0.75), 187 - 346 * r, 0, 0, 0, 0.45 + 0.42 * current);
    move("shoal", 139 - 280 * r, 19 * s(5 * n));
    const lavender = cut(5.52, 10.4, 24.3, 28.54),
      a = 5 * n + 0.3;
    p["sea-lavender"] = [
      -7 + 16 * s(a * 0.6),
      593 * (1 - lavender) + 68 - 147 * r + 12 * s(a),
      -2 + 6 * s(a * 0.4),
      1154,
      371,
      1,
      0.98 + 0.053 * s(a),
    ];
    const blue = cut(6.21, 11.54, 24.08, 27.34);
    p["sea-blue"] = [
      -88 + 44 * s(2 * n + 0.83),
      423 * (1 - blue) + 13 + 18 * s(7 * n + 0.33),
      4 * s(3 * n),
      948,
      642,
      1,
      0.98 + 0.07 * s(7 * n + 0.2),
    ];
    const drift = cut(5.84, 10.44, 24.27, 28.1),
      b = 6 * n + 0.61;
    const x = 63 + 18 * s(2 * n + 0.28),
      y = 590 * (1 - drift) + 23 - 112 * r + 12 * s(b);
    const tilt = 5.1 * s(3 * n + 0.22);
    p["sea-bell"] = [x, y, tilt, 307, 414, 1, 1 + 0.058 * s(b + 0.72)];
    p["sea-tentacles"] = [x, y - 5, tilt + 5.2 * s(b - 0.63), 307, 414, 1, 1 - 0.04 * s(b)];
    return p;
  }

  // extra-sea
  function seaRoof(t) {
    const out = {};
    const raise = (name, amount, start, duration, offset) => {
      const m = phase(t, 4 + start, 4 + start + duration, 29 - start - duration, 29 - start);
      const n = (t * Math.PI) / 15;
      const drift = 2 * Math.sin(n * 3 + offset) + 1.2 * Math.sin(n * 5 + offset * 2);
      out["sea-" + name] = tr(0, -amount * m + drift - 3.21);
    };
    raise("undertow", 24, 0.08, 2.71, 1.7);
    raise("eddy", 49, 0.37, 3.08, 2.5);
    raise("swell", 79, 0.76, 3.68, 3.35);
    raise("foam", 95, 1.08, 3.83, 4.45);
    return out;
  }

  // books
  function books(t) {
    const p = {},
      set = (id, x = 0, y = 0, a = 0, cx = 768, cy = 512, alpha = 1, sy = 1) =>
        (p["books-" + id] = [x, y, a, cx, cy, alpha, sy]);
    const slide = (a, b, c, d) => phase(t, a, b, c, d);
    const s = Math.sin;
    set("caseL", -138 * slide(4.03, 6.38, 26.7, 29.18));
    set("caseR", 138 * slide(4.36, 6.7, 26.38, 28.9));
    set("stackL", -227 * slide(4.91, 7.66, 25.54, 28.34));
    set("stackR", 227 * slide(5.21, 7.9, 25.23, 28.0));
    set("blind", 0, -657 * slide(5.85, 9.37, 24.1, 27.13));
    set("lower", 0, 231 * slide(5.31, 7.98, 24.68, 27.55));
    set("pools", 6 * s(2.2 * t), 1.2 * s(1.8 * t), 0, 760, 714, 0.58 + 0.27 * s(4.7 * t));
    const walk = 82 * (t - 16),
      step = s(walk * 0.117),
      bob = 2 * Math.abs(step);
    set("guest", walk, -bob);
    set("umbrella", walk, -bob + 2 * s(t), 3.2 * s(t * 2.5), 785, 691);
    set("shoe", walk, -bob, -18 * step, 762, 716);
    set("backshoe", walk, -bob, 18 * step, 752, 716);
    for (let i = 0; i < 2; i++) {
      const cycle = (t * (i ? 1.54 : 2.13) + i * 0.56) % 1;
      const y = (cycle - 0.5) * 213;
      set(i ? "mist" : "rain", -y * 0.24, y, 0, 768, 512, 0.9 * slideRain(cycle));
    }
    function slideRain(v) {
      return Math.min(1, Math.max(0, Math.min(v, 1 - v) * 7));
    }
    set("drops", 1.2 * s(t), -52 + (t - 6) * 6.2 + 3 * s(2 * t), 0, 768, 512, 0.72);
    set("glow", 0, 0, 0, 768, 512, 0.72 + 0.13 * s(t * 4) + 0.06 * s(t * 7.4));
    const awake = slide(3.12, 4.59, 26.31, 28.61),
      stretch = slide(3.23, 5.04, 26.21, 28.87);
    const turn = stretch * (1.8 * s(t * 0.67) + 2.3 * s(t * 0.33));
    const pose = [-9 * stretch, 21 - 37 * stretch + 1.7 * s(2.37 * t), -9 + 16 * awake + turn, 1176, 800];
    const eyes =
      slide(3.39, 3.55, 26.79, 27.02) *
      (1 - slide(3.95, 4.06, 4.15, 4.33)) *
      (1 - slide(12.2, 12.31, 12.43, 12.55)) *
      (1 - slide(21.08, 21.19, 21.3, 21.42));
    set("head", ...pose);
    set("eyes", ...pose, eyes);
    set("sleep", ...pose, 1 - eyes);
    set("tail", 0, 0, (-6 * awake + 4 * s(t * 1.53) + 2 * s(t * 3.1)) * stretch, 1411, 828);
    return p;
  }

  // space
  function space(t) {
    const p = {},
      set = (name, ...vals) => (p["space-" + name] = tr(...vals));
    const f = phase(t, 4.84, 9.35, 24.04, 28.62),
      drift = ease(t, 5.5, 25.1),
      s = Math.sin;
    const m = ease(t, 12.6, 17.6);
    set("wish", 810 - 1560 * m, -313 + 611 * m, 0, 0, 0, phase(t, 12.7, 14.5, 15.65, 17.62));
    set("dust", 68 * drift, -23 * drift);
    set("shine0", 0, 0, 1.1 * s(t * 0.47), 768, 452, 0.82 + 0.17 * s(t * 2.13));
    set("shine1", 0, 0, -1.6 * s(t * 0.37), 768, 452, 0.7 + 0.3 * s(t * 2.27));
    set("saturn", -315 * (1 - f) + 58 * drift, 115 * (1 - f) + 60 - 99 * drift, -6 + 9 * drift, 389, 614);
    set("mint", 167 * (1 - f) - 48 * drift, 47 * drift, 14 * s(t * 0.19), 1183, 227);
    set("satellite", -124 * (1 - f) + 126 * drift, 142 * (1 - f) - 55 * drift, 80 * drift, 651, 786);
    const float = phase(t, 6.32, 10.89, 24.02, 27.54);
    set(
      "walker",
      463 * (1 - float) + 43 - 76 * drift,
      81 * (1 - float) + 21 * s(0.65 * t) - 62 * drift,
      -8 + 5 * s(0.76 * t) + 8 * drift,
      1133,
      589,
    );
    const north = phase(t, 4.18, 7.56, 25.9, 29.23),
      south = phase(t, 4.5, 7.93, 25.44, 28.95);
    set("shutter0", 203 * north, -541 * north, 19 * north, 768, 452);
    set("shutter1", -226 * south, 706 * south, 22 * south, 768, 452);
    for (let i = 0; i < 6; i++) {
      const offset = [0.68, 0.35, 0, 1.9, 1.52, 1.08][i],
        u = phase(t, 4.02 + offset, 7.48 + offset, 24.03 + 1.9 - offset, 29.21 - offset);
      const a = ((-79 + i * 60) * Math.PI) / 180;
      const r = [468, 721, 704, 588, 730, 735][i] * u;
      set("blade" + i, Math.cos(a) * r, Math.sin(a) * r, 26 * u + 5 * s(Math.PI * u), 768, 452);
    }
    for (let i = 0; i < 2; i++) {
      const loc = p["space-blade" + (i ? 2 : 4)];
      set("charm" + i, loc[0], loc[1], loc[2] + 0.72 * s(1.12 * t), 768, 452);
    }
    return p;
  }

  // city
  function city(t) {
    const open = (a, b, c, d) => phase(t, a, b, c, d);
    const p = {},
      pi = Math.PI;
    const set = (name, x = 0, y = 0, ang = 0, cx = 768, cy = 512, o = 1, sy = 1) =>
      (p["city-" + name] = [x, y, ang, cx, cy, o, sy]);
    const route = ease(t, 4.5, 27.2),
      tilt = Math.sin(t * 0.93);
    const first = open(4.2, 7.7, 26.2, 29.2);
    const sky = open(4.8, 8.1, 25.3, 28.9);
    const deck = open(4.12, 6.9, 26.5, 29.2);
    set("sun", 0, 326 * (1 - sky));
    set("wisps", -31 + 76 * route, 45 * (1 - first) + 4 * Math.sin(0.51 * t));
    set("depth", 0, 240 * (1 - sky));
    set("distant", 0, 353 * (1 - open(5.8, 8.66, 25.12, 27.6)));
    set("west", 0, 863 * (1 - open(5.48, 8.5, 24.62, 27.39)));
    set("east", 0, 664 * (1 - open(6.09, 8.86, 24.24, 26.8)));
    set("drift", -56 + 140 * route, 323 * (1 - first) + 11 * Math.sin(0.71 * t));
    const lift = 333 * (1 - open(6.5, 9.05, 24.6, 27.9));
    set("track", 0, lift);
    set("railcar", -665 + 1570 * ease(t, 6.4, 25.4), lift + 3.5);
    set("floats", 0, 210 * (1 - open(6.8, 9.46, 24.09, 26.32)));
    const sx = 949 - 1860 * route,
      sy = -29 + 9 * tilt + 35 * Math.min(1, Math.abs(sx) / 454) ** 3,
      roll = -1.25 + 0.93 * Math.sin(0.62 * t);
    set("zeppelin", sx, sy, roll, 798, 177);
    const a = (roll * pi) / 180;
    set(
      "propeller",
      sx + 221 * (Math.cos(a) - 1),
      sy + 221 * Math.sin(a),
      roll,
      1019,
      177,
      1,
      0.08 + 0.92 * Math.abs(Math.cos(t * 10.6)),
    );
    set("morning", 0, 672 * open(5.37, 8.28, 24.67, 28.65));
    set("terraces", 0, 454 * open(5, 7.8, 25.4, 28.7));
    set("gateL", 0, 779 * open(4.12, 6.79, 26.38, 29.2));
    set("gateR", 0, 812 * open(4.6, 7, 26.04, 28.9));
    set("canopy", 0, -300 * first);
    set("flags", 0, -62 - 371 * open(4.08, 7.08, 25.99, 29.18));
    set("balustrade", 0, 232 * deck);
    set("lights", 0, 412 * deck);
    return p;
  }

  // cycle
  function pose(t) {
    const ease = (start, end) => {
      const k = Math.min(1, Math.max(0, (t - start) / (end - start)));
      return k * k * k * (k * (k * 6 - 15) + 10);
    };
    const phase = (a, b, c, d) => ease(a, b) - ease(c, d);
    const sway = (a, b) => Math.sin(Math.PI * ease(a, b));
    const tr = (x = 0, y = 0, deg = 0, ox = 768, oy = 512, alpha = 1) => [x, y, deg, ox, oy, alpha];
    const rise = phase(4.02, 5.75, 26.23, 27.91);
    const breath = phase(2.5, 5.7, 26.7, 29.2);
    const roll = phase(5.3, 11.8, 24.8, 28.3),
      wind = breath * Math.sin(t * 0.88),
      f = phase(4.1, 9.5, 24, 28.1);
    const travel = ease(4.7, 26.3);
    const lift = sway(3.8, 8.4),
      settle = sway(24.5, 29.75);
    const movement = lift - 0.65 * settle;
    const top = phase(4.1, 5.92, 27.33, 29.2);
    const lc = phase(4.39, 6.28, 26.97, 28.79),
      rc = phase(4.81, 6.78, 26.43, 28.42);
    const v = phase(5.1, 7.36, 25.95, 28.1);
    const l = phase(5.55, 7.79, 25.38, 27.61),
      r = phase(5.98, 8.28, 24.96, 27.15);
    const rear = phase(6.38, 8.29, 24.81, 26.85),
      mid = phase(6.94, 8.86, 24.5, 26.45),
      front = phase(7.45, 9.48, 24.25, 26.04);
    const p = {
      workSky: tr(0, -986 * rise),
      workText: tr(0, -986 * rise),
      roof: tr(0, -438 * top),
      leftCurl: tr(-745 * lc, -35 * lc),
      rightCurl: tr(728 * rc, -16 * rc),
      lid: tr(0, -510 * v),
      leftWing: tr(-774 * l, -16 * l),
      rightWing: tr(766 * r, 20 * r),
      frontBush: tr(0, 450 * front),
      midBush: tr(0, 572 * mid),
      rearBush: tr(0, 642 * rear),
      "pwl-top": tr(-32 * lift - 14 * settle, 1.8 * wind, -1.15 * f - 2.63 * movement + 0.48 * wind, 4, 325),
      "pwl-base": tr(-16 * lift - 13 * settle, 8 * lift, -1.4 * lift - 1.53 * settle + 0.35 * wind, 0, 956),
      "pwf-sprig": tr(19 * movement, -8 * movement, 1.78 * f + 1.25 * movement + 0.72 * wind, 1534, 374),
      "pwc-land": tr(-58 * (1 - f), 0),
      "pwc-hills": tr(-22 * (1 - f), 0),
      "pwc-boat": tr(154 - 317 * travel, 3 * Math.sin(2.65 * t), 2.15 * Math.sin(2.35 * t), 1065, 720),
      "pwc-sea": tr(0, 1.65 * Math.sin(t * 1.4)),
      sun: tr(35 * (1 - roll), 159 * (1 - roll)),
      cloud1: tr(-120 + 143 * travel, -6 * Math.sin(t * 0.63)),
      cloud2: tr(218 - 340 * travel, 16 * (1 - f)),
      gulls: tr(
        275 - 740 * travel,
        -42 + 84 * travel + 18 * Math.sin(t * 0.92),
        -6 * Math.sin(1.9 * t),
        908,
        548,
      ),
      "lake-cloud": tr(-76 + 145 * travel, -1.8 * wind),
      "lake-balloon": tr(
        9 * Math.cos(0.53 * t),
        147 * (1 - roll) + 7 * Math.cos(0.68 * t),
        1.8 * Math.cos(0.8 * t),
        1117,
        423,
      ),
      "lake-peaks": tr(-25 * (1 - f), 0),
      "lake-cabin": tr(-55 * (1 - f), 0),
      "lake-swan": tr(136 - 237 * travel, 2.3 * Math.sin(2.9 * t), 1.4 * Math.sin(2.35 * t), 937, 726),
      "lake-young": tr(
        136 - 237 * travel + 6 * wind,
        2.5 * Math.sin(2.9 * t - 1.4),
        1.85 * Math.sin(2.4 * t - 1.64),
        1042,
        728,
      ),
      "night-moon": tr(12 * (1 - roll), 58 * (1 - roll)),
      "night-aurora": tr(40 * Math.sin(t * 0.35), 8 * Math.cos(t * 0.51)),
      "night-silk": tr(-36 * Math.sin(t * 0.37), -7 * Math.cos(t * 0.48)),
      "night-ridge": tr(24 * (1 - f)),
      "night-village": tr(-44 * (1 - f)),
      "night-whale": tr(
        33 - 88 * travel,
        1.4 * Math.cos(t * 2.2) + 9 * (1 - phase(8.2, 11, 16.4, 19.8)),
        5 * Math.cos(t * 1.25),
        969,
        758,
      ),
      hedge: tr(),
      sill: tr(0, 8 * movement),
    };
    p.mantle = p.frontBush;
    for (let j = 0; j < 3; j++) {
      const h = phase(5 + j * 0.4, 7.3 + j * 0.45, 24.6 - j, 26.2 - j);
      const x = t - 8;
      p["flurry" + j] = tr(
        17 * Math.sin(0.54 * x + j * 7) - 3 * x,
        -54 - j * 42 + (11 + 4 * j) * x,
        0,
        768,
        512,
        0.88 * h,
      );
    }
    const arch = phase(7.87, 11, 16.78, 20.28);
    p["night-whale"][6] = 0.04 + 0.96 * arch;
    p["night-whale"][5] = phase(7.87, 8.35, 19.86, 20.11);
    p["night-foam"] = tr(
      33 - 88 * travel,
      2 * Math.cos(t * 2.2),
      0,
      969,
      758,
      phase(7.26, 8.16, 20.35, 22.61),
    );
    const sw = 1.82 * movement + wind * 0.46;
    const brx = 9 * lift + 3 * settle,
      bry = 3.8 * wind,
      brA = 1.48 * movement + wind * 0.31;
    p["pwf-branch"] = tr(brx, bry, brA, 1534, 781);
    function follow(parent, ox, oy, angle, dx = 0, dy = 0, alpha = 1) {
      const [x, y, a, px, py] = parent,
        s = Math.sin((a * Math.PI) / 180),
        c = Math.cos((a * Math.PI) / 180) - 1;
      return tr(
        x + (ox - px) * c - (oy - py) * s + dx,
        y + (ox - px) * s + (oy - py) * c + dy,
        a + angle,
        ox,
        oy,
        alpha,
      );
    }
    p["frost-perch"] = p["pwf-branch"];
    for (const k of ["meadow-", "frost-"]) {
      p[k + "top"] = p["pwl-top"];
      p[k + "base"] = p["pwl-base"];
      p[k + "sprig"] = p["pwf-sprig"];
    }
    const up = phase(2.75, 3.65, 28.05, 29.35);
    const chirp = sway(3.05, 3.79) + sway(23.75, 24.38);
    const blink =
      phase(10.02, 10.13, 10.18, 10.27) + phase(17.21, 17.31, 17.38, 17.5) + phase(25.03, 25.15, 25.2, 25.33);
    const awake = phase(2.92, 3.05, 28.53, 28.66) - blink;
    const jig = 2.2 * Math.sin(2.7 * t);
    p.body = follow(
      p["pwf-branch"],
      1342,
      791,
      (up - 1) * 9 + 2.7 * chirp + up * 1.15 * Math.sin(t * 1.65),
      0,
      3.6 * (1 - up) + jig - 4 * chirp,
    );
    p.tail = follow(p.body, 1390, 763, 7 * chirp + 1.4 * wind + 4 * sway(9.4, 10.44) - 4 * sway(17, 18.15));
    p.wing = follow(p.body, 1314, 687, -8 * chirp + 1.7 * wind + 3 * lift);
    p.eye = follow(p.body, 1281, 642, 0, 0, 0, awake);
    p.doze = follow(p.body, 1281, 642, 0, 0, 0, 1 - awake);
    p.budBranch = tr(15 * f + 12 * movement, -7 * f, 2.3 * f + sw, 1218, 138);
    p.budStalk = tr(-48 * f, -12 * f + 3 * wind, -8 * f - 2.5 * movement, 250, 804);
    function petals(id, base, x, y, off) {
      const spread = phase(2.65 + off, 4.46 + off, 26.9 + off, 28.85 + off);
      for (let i = 0; i < 5; i++) {
        const n = i - 2;
        p[id + i] = follow(base, x, y, n * (5 + 67 * spread), 0, 0, 0.94);
      }
      p[id + "c"] = follow(base, x, y, 0, 0, 0, phase(3.47 + off, 4.03 + off, 27.34 + off, 27.99 + off));
    }
    petals("lowBud", p.budStalk, 356, 717, 0.32);
    petals("topBud", p.budBranch, 1064, 155, 0);
    const tucked = ease(10.1, 11.76);
    p.center = tr(0, 45 * (1 - f) - 541 * tucked);
    p.welcome = tr(0, -542 * (1 - ease(23.86, 24.98)) + 12 * settle);
    const active = phase(4, 5.24, 27.43, 28.75),
      mini = phase(10.78, 11.96, 23.83, 24.68);
    p.pause = tr(163 * active - 186 * mini, 0);
    p.take = tr(0, 213 * phase(3.96, 4.8, 28.08, 28.91));
    p.small = tr(-83 * mini, 205 * (1 - mini));

    return p;
  }

  // original
  function originalWorld(t, s) {
    const p = pose(t);
    if (!s) return p;
    const ease = (a, b) => {
      const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
      return k * k * k * (k * (k * 6 - 15) + 10);
    };
    const step = (a, b, c, d) => ease(a, b) - ease(c, d);
    const wave = (a, b) => Math.sin(Math.PI * ease(a, b));
    const tr = (x = 0, y = 0, deg = 0, ox = 768, oy = 512, alpha = 1) => [x, y, deg, ox, oy, alpha];
    const wake = step(2.76, 3.81, 27.94, 29.25),
      air = step(3.3, 8.8, 24.25, 29.6),
      move = wave(4, 10.5) - wave(24.5, 29.9);
    if (s === 1) {
      p["fog-one"] = tr(0, 949 * step(4.07, 6.85, 25.78, 28.47));
      p["fog-two"] = tr(0, 727 * step(4.52, 7.56, 25.24, 27.82));
      p["fog-three"] = tr(0, 653 * step(5.14, 8.07, 24.84, 27.4));
      p["fog-four"] = tr(0, 508 * step(6.14, 9.26, 24.25, 26.87));
      p.workText = p["fog-one"];
      p["lake-peaks"] = tr(0, 45 * (1 - air));
      p["lake-cabin"] = tr(0, 22 * (1 - air));
      p["lake-cloud"] = tr(-42 + 144 * ease(4, 26), 2 * Math.sin(t));
      p["lake-balloon"][1] = 272 * (1 - step(5.1, 13, 24.8, 28.83)) + 7 * Math.cos(0.69 * t);
      p["mist-left"] = tr(-7 * move, 0, -1.48 * move + 0.96 * Math.sin(t * 1.89), 218, 976);
      p["mist-right"] = tr(10 * move, 0, 1.46 * move + 0.85 * Math.cos(t * 1.57), 1390, 1000);
      const take = step(2.8, 7.7, 23.5, 28.6),
        sweep = step(5.9, 15.45, 17.92, 27.86);
      const drift = step(3.2, 4.9, 27.24, 28.72),
        flutter = Math.sin(20 * t + 4 * Math.sin(t * 2.2));
      const x = 66 * take + 634 * sweep + 39 * drift * Math.cos(t * 1.31);
      const y = -147 * take - 84 * sweep + drift * (28 * Math.cos(2.08 * t) + 39 * Math.sin(1.53 * t));
      p["mist-butterfly"] = tr(x, y, (11 + 23 * Math.cos(2.05 * t) + 10 * flutter) * drift, 250, 714);
      p["mist-butterfly"][6] = 0.85 + 0.13 * Math.sin(t * 2.73) - drift * (0.27 * flutter + 0.17);
      p.center[1] += 228 * (1 - ease(4.84, 6.63)) - 30;
    } else {
      p.workText = tr(0, 592 * step(3.99, 5.23, 27.42, 28.84));
      p.center[1] += 565 * (1 - ease(4.95, 6.52));
      p.welcome[1] += 650 * ease(26.49, 27.57);
      p.woodL = tr(-872 * step(4.84, 7.7, 25.26, 27.67));
      p.woodR = tr(898 * step(5.24, 8.26, 24.84, 27.36));
      p.ridgeL = tr(-528 * step(5.78, 8.76, 24.3, 26.73), 438 * step(5.78, 8.76, 24.3, 26.73));
      p.ridgeR = tr(483 * step(6.19, 9.36, 24.08, 26.47), 478 * step(6.19, 9.36, 24.08, 26.47));
      p["forest-back-left"] = tr(82 * (1 - step(4.64, 7.29, 25.27, 28.47)));
      p["forest-back-right"] = tr(-82 * (1 - step(4.88, 7.76, 25.09, 28.27)));
      p["forest-left"] = tr(-27 * step(3.99, 6.12, 26.62, 29.34));
      p["forest-right"] = tr(25 * step(4.23, 6.59, 26.19, 28.93));
      const blink = step(11.02, 11.14, 11.27, 11.4) + step(21.67, 21.76, 21.9, 22.03);
      const eye = step(2.82, 2.99, 28.64, 28.84) - blink;
      const gaze = -5 * wave(4.4, 8.4) + 2.6 * wave(11, 14.2) - 4 * wave(18, 20.7) + 2.8 * wave(23.76, 25);
      const head = tr(0, 1.6 * Math.cos(t * 2.6), (1 - wake) * 14 + gaze, 277, 728);
      p["fox-head"] = head;
      p["fox-eye"] = [...head];
      p["fox-eye"][5] = eye;
      p["fox-sleep"] = [...head];
      p["fox-sleep"][5] = 1 - eye;
      p["fox-tail"] = tr(
        0,
        0,
        4.3 * wave(3, 4.6) + 2 * Math.sin(1.9 * t) * air + 2.15 * wave(27.3, 29.6),
        211,
        817,
      );
      p["night-moon"][1] = 90 * (1 - step(6.4, 12.6, 24.27, 28.86));
    }
    return p;
  }

  // glade
  function glade(t) {
    const p = {},
      g = (id, ...v) => (p["glade-" + id] = tr(...v));
    const cut = (a, b, c, d) => phase(t, a, b, c, d);
    const s = Math.sin,
      n = (t * Math.PI) / 15,
      r = ease(t, 5, 26);
    const bloom = cut(4.45, 9.36, 24.2, 28.76);
    g("reflection", 8 * s(n * 7), 1 + 1.2 * s(n * 5), 0, 768, 636, 0.56 + 0.12 * s(n * 6));
    g("specks", 38 * s(2 * n), 49 - 92 * bloom + 9 * s(3 * n), 0, 768, 512, 0.65 + 0.31 * s(9 * n));
    g("lamps", 0, 15 * (1 - bloom) + s(n * 4), 0, 768, 682);
    g(
      "spark0",
      34 * s(n * 2.6),
      106 - 137 * bloom + 19 * s(n * 6),
      4.8 * s(n * 3),
      768,
      540,
      0.76 + 0.21 * s(n * 11),
    );
    g(
      "spark1",
      58 * s(n * 2),
      112 - 165 * bloom + 17 * s(n * 5),
      5.6 * s(n * 2),
      768,
      440,
      0.72 + 0.26 * s(n * 8 + 0.35),
    );
    const show = cut(7.66, 11.31, 22.8, 25.78),
      flight = cut(11.07, 16.48, 19.3, 23.76);
    g(
      "spark2",
      -174 + 255 * r + 58 * s(n * 4) - 66 * s(n * 5) * flight,
      190 - 228 * show + 39 * s(n * 3) - 187 * flight,
      17 * s(n * 3 + 1),
      812,
      561,
      (0.89 + 0.1 * s(11 * n)) * show,
    );
    const petals = [
      [-160, 93, -17, 1.63, 0.91],
      [160, 93, 17, 1.74, 0.91],
      [-139, 172, -35, 1.15, 0.82],
      [139, 172, 35, 1.21, 0.82],
      [-137, 180, -53, 0.7, 0.79],
      [137, 180, 53, 0.85, 0.79],
      [0, 31, 0, 1.91, 0.197],
      [-86, 19, -33, 0.04, 0.97],
      [86, 19, 33, 0.16, 0.97],
    ];
    for (let k = 0; k < petals.length; k++) {
      const [x, y, deg, dt, sy] = petals[k];
      const u = cut(4 + dt, 7.55 + dt, 25.96 - dt, 29.22 - dt);
      const lean = deg * u + Math.sign(deg) * 2.8 * s(Math.PI * u);
      p["glade-petal" + k] = [u * x, u * y - 8 * s(Math.PI * u), lean, 768, 833, 1, 1 - (1 - sy) * u];
    }
    g("lotus", 0, 2 * s(4 * n) - 9 * bloom);
    const rise = cut(3.06, 5.14, 26.1, 28.81);
    const awake =
      cut(3.69, 3.94, 26.7, 27.07) - cut(11.4, 11.54, 11.61, 11.77) - cut(19.09, 19.19, 19.29, 19.44);
    const face = [
      -rise * 8,
      14 - 32 * rise + 3.4 * s(n * 6),
      6 - 12 * rise + rise * 3.5 * s(3 * n),
      1176,
      719,
    ];
    g("head", ...face);
    g("eyes", ...face, awake);
    g("sleep", ...face, 1 - awake);
    return p;
  }

  // savanna
  function savanna(t) {
    const p = {},
      s = Math.sin;
    const set = (id, x = 0, y = 0, r = 0, ox = 768, oy = 512, o = 1, sy = 1) =>
      (p["savanna-" + id] = [x, y, r, ox, oy, o, sy]);
    const open = (a, b, c, d) => phase(t, a, b, c, d);
    const way = ease(t, 4.2, 27.5);
    set("sun", 34 - 79 * way, 359 * (1 - open(4.37, 9.01, 24.04, 28.8)) + 46 * way);
    set("clouds", -92 * way, 5 * s(0.5 * t));
    set(
      "flock",
      -347 + 814 * way,
      -21 * (1 - open(4.11, 7.33, 25.1, 28.12)) + 26 * s(0.62 * t),
      3 * s(0.43 * t),
      752,
      177,
      1,
      0.95 + 0.08 * s(3.9 * t),
    );
    set("acacia", 0, 0, -0.29 * s(0.57 * t), 225, 732);
    const advance = 31 * (t - 16);
    const tucked = 248 * (1 - open(6.2, 9.75, 24.23, 27.04));
    for (let n = 0; n < 2; n++) {
      const id = n ? "calf" : "mom",
        ox = n ? 617 : 855,
        oy = n ? 704 : 658;
      const step = (n ? 4.25 : 3.15) * t + 0.21;
      const shift = (n ? 7.4 : 9.9) * s(step);
      const dy = (n ? 1.8 : 2.4) * s(step * 2);
      const bob = n ? -0.9 : 1;
      const swing = (n ? 4.7 : 3.6) * s(step - 0.59);
      const lift = n ? 6 : 8;
      const x = advance + (n ? 6 * s(0.61 * t) : 0);
      const y = tucked + (n ? 9 : 3);
      set(id + "A", x - shift, y - lift * Math.max(0, -Math.cos(step)));
      set(id + "B", x + shift, y - lift * Math.max(0, Math.cos(step)));
      set(id, x, y + dy, bob * s(step + 0.39), ox, oy);
      set(id + "Ear", x, y + dy, swing - 2, ox + (n ? 37 : 60), oy - (n ? 27 : 47));
    }
    for (let i = 0; i < 4; i++) {
      const a = [1.55, 1.03, 0.51, 0][i],
        left = i % 2 === 0;
      const k = open(4.02 + a, 7.68 + a, 25.55 - a, 29.17 - a);
      const deg = [42, -37, 51, -56][i];
      set(
        "fan" + "ABCD"[i],
        (left ? -1 : 1) * (i < 2 ? 53 : 81) * k,
        [162, 124, 170, 140][i] * k,
        k * deg + Math.sign(deg) * 1.2 * s(Math.PI * k),
        left ? 0 : 1536,
        [315, 290, 387, 423][i],
      );
    }
    return p;
  }

  // stage
  function theatreStage(t) {
    const p = {},
      s = Math.sin,
      cut = (a, b, c, d) => phase(t, a, b, c, d);
    const set = (id, x = 0, y = 0, a = 0, cx = 768, cy = 512, alpha = 1) =>
      (p["stage-" + id] = [x, y, a, cx, cy, alpha]);
    for (let i = 0; i < 2; i++) {
      const side = i ? "R" : "L",
        v = i ? 1 : -1,
        h = 0.25 * i;
      const first = cut(4 + h, 6.84 + h, 26.32 - h, 29.18 - h);
      set("wings" + side, v * 181 * first, -57 * first);
      const second = cut(4.63 + h, 7.54 + h, 25.46 - h, 28.56 - h);
      set("drape" + side, v * 391 * second, -124 * second);
      const last = cut(5.28 + h, 9.22 + h, 24.27 - h, 27.82 - h);
      set("velvet" + side, v * 668 * last, -176 * last);
      set("fan" + side, v * 352 * second, -156 * second);
    }
    const rise = cut(4.2, 6.92, 26.3, 29.05);
    set("swag", 0, -281 * rise);
    set("skyglow", 22 * s(0.41 * t), 15 * s(0.72 * t), 0, 768, 512, cut(11, 12.6, 22.4, 23.81));
    const move = ease(t, 10.59, 24.35);
    for (let i = 0; i < 3; i++) {
      set("horse" + i, -390 + 780 * i - 780 * move, 41 * s(1.49 * t + i * 2.23));
      set("back" + i, (i - 1) * 780 + 780 * move, 17 * s(1.84 * t + 2 * i));
    }
    return p;
  }

  // material
  function handwork() {
    let seed = 1844;
    function rnd() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const N = 512,
      mask = 511;
    const a = new Float32Array(N * N),
      grain = new Float32Array(N * N),
      fiber = new Float32Array(N * N),
      curl = new Float32Array(N * N);
    function dab(buf, x, y, p) {
      const u = x | 0,
        v = y | 0,
        dx = x - u,
        dy = y - v,
        m = (u & mask) + ((v & mask) << 9),
        n = ((u + 1) & mask) + ((v & mask) << 9);
      buf[m] += p * (1 - dx) * (1 - dy);
      buf[n] += p * dx * (1 - dy);
      buf[(m + 512) & 262143] += p * (1 - dx) * dy;
      buf[(n + 512) & 262143] += p * dx * dy;
    }
    for (let k = 0; k < a.length; k++) a[k] = rnd() + rnd() + rnd() - 1.5;
    function field(x, y, n) {
      const i = x >> n,
        j = y >> n,
        s = 1 << n;
      let u = (x & (s - 1)) / s,
        v = (y & (s - 1)) / s;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const l = i + 512 * j,
        m = ((i + 1) & (511 >> n)) + (j << 9),
        h = ((j + 1) & (511 >> n)) << 9;
      return (a[l] * (1 - u) + a[m] * u) * (1 - v) + (a[h + i] * (1 - u) + a[h + (m & 511)] * u) * v;
    }
    for (let y = 0, i = 0; y < N; y++)
      for (let x = 0; x < N; x++, i++) {
        curl[i] = field(x, y, 3) + field(x, y, 5) * 0.65 + field(x, y, 2) * 0.6;
        grain[i] =
          a[i] * 9 + field(x, y, 1) * 9 + field(x, y, 2) * 8 + field(x, y, 3) * 5 + field(x, y, 5) * 5;
      }
    for (let j = 0; j < 35600; j++) {
      let x = N + rnd() * N,
        y = N + rnd() * N,
        angle = 6.28 * rnd(),
        twist = (rnd() - 0.5) * 0.19;
      const length = 4 + Math.floor(rnd() ** 1.7 * 46),
        level = (rnd() - 0.28) * 40 * (j % 11 ? 0.93 : 1.65),
        w = 1.2 + rnd() * 0.64;
      for (let i = 0; i < length; i++) {
        const p = level * Math.sin(((i + 0.4) * Math.PI) / length);
        dab(fiber, x, y, p);
        dab(fiber, x + 0.5, y + 0.22, p * 0.48);
        dab(fiber, x + w * 0.57, y + w, -p * 0.83);
        x += Math.cos(angle);
        y += Math.sin(angle);
        angle += twist + (rnd() - 0.5) * 0.53;
      }
    }
    function fuzz(raw, width, height, id, j, stencil) {
      const w = width,
        h = height,
        step = w * 4;
      const ar = new Uint8ClampedArray(raw.length),
        pix = new Uint8ClampedArray(raw.length);
      const smooth =
        /rain|mist-sky|drops|dust|pools|shine|eyes|sleep|gleam|glow|bubbles|pearls|propeller/.test(id);
      const bk = /sky$|night$/.test(id);
      const large =
        /fog-|[Ww]ing|[Rr]idge|[Cc]url|Bush|forest-|pwl-|pwf-|roof|petal|fan[A-D]|drape|curtain|^sea-|blade|shutter|saturn|terrace|canopy|gate|rim|morning|balustrade|case|stack|blind|deck|lights|sill/.test(
          id,
        );
      const warp = smooth ? 0.08 : bk ? 0.33 : large ? 1.32 : 0.78,
        shade = smooth ? 0.38 : bk ? 0.6 : large ? 0.91 : 0.85;
      const shift = j * 8391,
        off = j * 37;
      const plies = stencil && new Uint8Array(w * h);
      for (let y = 0, i = 0; y < h; y++) {
        const r = ((y + off) & 511) * 512;
        for (let x = 0; x < w; x++, i += 4) {
          if (x < 5 || y < 5 || x >= w - 5 || y >= h - 5) {
            ar[i] = raw[i];
            ar[i + 1] = raw[i + 1];
            ar[i + 2] = raw[i + 2];
            ar[i + 3] = raw[i + 3];
            continue;
          }
          const m = r + ((x + off * 3) & 511);
          const u = (curl[m] * 1.14 + a[m] * 0.94) * warp,
            v = (curl[(m + 73358) & 262143] * 1.14 + a[(m + 53404) & 262143] * 0.98) * warp;
          const k =
            i +
            4 * Math.max(-4, Math.min(4, Math.round(u))) +
            step * Math.max(-4, Math.min(4, Math.round(v)));
          const al = raw[i + 3],
            bl = raw[k + 3];
          if (!al && !bl) continue;
          const mixed = al * 0.34 + bl * 0.66;
          ar[i + 3] = mixed;
          if (plies && stencil[k + 3] > 106) plies[i >> 2] = stencil[k];
          for (let c = 0; c < 3; c++)
            ar[i + c] = (raw[i + c] * al * 0.34 + raw[k + c] * bl * 0.66) / (mixed + 0.001);
        }
      }
      const deep =
        smooth || bk || /shutter|tentacles|school|shoal|wisps|track|flags|railcar|guest|shoe/.test(id)
          ? 0
          : large
            ? 9
            : 5;
      const drop = 2 * w + 1;
      const backEdge = deep * step + 16;
      const bevel = /glade-head|frog|face|eyes|gulls|flock|guest|school|shoal|mist-butterfly/.test(id)
        ? 0.55
        : 1;
      for (let y = 0, i = 0; y < h; y++) {
        const row = ((y + off) & 511) * 512,
          row2 = (((y >> 1) + off * 5) & 511) * 512;
        for (let x = 0; x < w; x++, i += 4) {
          let al = ar[i + 3];
          if (!al && (!deep || x < 5 || y < deep || !(ar[i - 3 * step - 4 + 3] || ar[i - backEdge + 3])))
            continue;
          const at = i >> 2;
          const ply = plies ? plies[at] : 0;
          const m = row + ((x + shift + (ply >> 5) * 79) & 511),
            q = row2 + (((x >> 1) + shift) & 511);
          let g = (grain[m] + fiber[m] * 0.69 + fiber[q] * 0.48 + grain[q] * 0.32) * shade;
          if (g > 21) g += Math.min(19, (g - 21) * 0.38);
          let l = 0,
            k = i;
          if (deep && al < 245 && x > 4 && y >= deep) {
            const alt = i - 3 * step - 4;
            k = ar[alt + 3] > ar[i - backEdge + 3] ? alt : i - backEdge;
            l = ar[k + 3] * (1 - al / 255);
          }
          const alpha = al + l;
          if (!alpha) continue;
          let v = 0,
            pressure = 0;
          if (al && x >= 3 && y >= 4 && x < w - 3 && y < h - 4 && !smooth) {
            const top = i - step * 2 - 4,
              bottom = i + step * 2 + 4;
            v = (ar[bottom + 3] - ar[top + 3]) * 0.26;
            if (id === "space-shutter1") v = 0;
            if (ply && x > 6 && y > 12 && x < w - 6 && y < h - 8) {
              // The near lip catches light. The receiving patch darkens most
              // at the joint, then recovers as the shadow widens downhill.
              const near = plies[at - drop] - ply;
              const far = plies[at + drop] - ply;
              const fall = plies[at - drop * 3] - ply;
              const outer = plies[at - drop * 6] - ply;
              if (near < 0 && near > -ply) v += bevel * Math.min(49, -near * 11);
              if (far < 0 && far > -ply) v -= bevel * Math.min(58, -far * 12);
              pressure =
                Math.min(0.29, Math.max(0, near * 0.06)) +
                Math.min(0.18, Math.max(0, fall * 0.035)) +
                Math.min(0.08, Math.max(0, outer * 0.015)) +
                Math.min(0.16, Math.max(0, far * 0.034)) +
                Math.min(0.075, Math.max(0, (plies[at + 3 * drop] - ply) * 0.016));
              pressure *= bevel;
            } else if (ar[top + 3] > 130 && ar[bottom + 3] > 130) {
              let contrast = 0;
              for (let c = 0; c < 3; c++) {
                contrast += Math.abs(ar[top + c] - ar[i + c]) - Math.abs(ar[bottom + c] - ar[i + c]);
              }
              v += Math.max(-27, Math.min(38, contrast * 0.156));
            }
          }
          if (v < 0) v *= 0.53;
          const tint = v + g;
          for (let c = 0; c < 3; c++) {
            const b = ar[i + c] * (1 - pressure);
            const val = b + tint * (b < 38 && tint < 0 ? 0.56 : b > 218 && tint > 0 ? 0.42 : 1);
            pix[i + c] = (val * al + l * (ar[k + c] * 0.53 + 3 + g * 0.67)) / alpha;
          }
          pix[i + 3] = alpha;
        }
      }
      if (!smooth && !bk && !id.includes("shutter")) {
        for (let y = 6; y < h - 6; y++)
          for (let x = 6, i = y * step + 24; x < w - 6; x++, i += 4) {
            const alpha = ar[i + 3];
            if (alpha < 119) continue;
            const dx = ar[i - 1] - ar[i + 7],
              dy = ar[i - step + 3] - ar[i + step + 3];
            if (Math.abs(dx) + Math.abs(dy) < 106) continue;
            const base = Math.atan2(dy, dx);
            for (let n = 0; n < 4; n++) {
              const ang = base + (rnd() - 0.5) * 3.32,
                du = Math.cos(ang),
                dv = Math.sin(ang);
              const len = (large ? 1 : 0.62) * (1 + rnd() ** 2 * 9.6),
                amount = 0.12 + rnd() * 0.38,
                light = (rnd() - 0.19) * 86;
              for (let r = -1; r < len; r += 0.8) {
                const X = Math.round(x + r * du),
                  Y = Math.round(y + r * dv + 0.49 * Math.sin(r * 0.91));
                if (X < 0 || X >= w || Y < 0 || Y >= h) break;
                const o = 4 * (X + Y * w),
                  f = amount * (1 - r / len),
                  b = (pix[o + 3] / 255) * (1 - f),
                  v = f + b;
                for (let c = 0; c < 3; c++) pix[o + c] = ((ar[i + c] + light) * f + pix[o + c] * b) / v;
                pix[o + 3] = v * 255;
              }
            }
          }
      }
      return pix;
    }
    return fuzz;
  }
  function heightOf(id) {
    if (
      /^(skyback|workSky|eye|doze|fox-eye|fox-sleep|night-silk|night-aurora|night-water|night-foam|lake-water|mist-sky|flurry|pwc-sea|gulls|sun|lowBud|topBud|wing|tail|bud|fox-tail|glade-(specks|spark|eyes|sleep|reflection|sky|fly|fire|glow|ray|stars|halo|haze|beam)|savanna-(sky|flock|mom[AB]|calf[AB])|stage-(sky|gleam|glint|light|halo|beam|bulb))/.test(
        id,
      )
    )
      return 0;
    if (
      /^(glade-(frog|head|lamps)|savanna-(sun|mom|calf|clouds)|cloud|lake-|night-|pwc-|mist-butterfly|mist-banks|fog-one|forest-back|fox-body|body|fox-head|savanna-(calfEar|momEar))/.test(
        id,
      )
    )
      return 0.54;
    if (/(Bush|forest-|fog-|petal|drape|fan[A-D]|curtain)/.test(id)) return 1.04;
    if (
      /sea-(sky|gleam|pearls|bubbles)|books-(sky|eyes|sleep|pools|drops|glow|rain|mist|shoe|backshoe)|space-(night|shine|dust|wish|shutter1)|city-(sky|propeller)/.test(
        id,
      )
    )
      return 0;
    if (
      /city-(track|floats)|space-(nebula|shutter0)|sea-(school|shoal|tentacles)|books-(guest|umbrella)|wisps/.test(
        id,
      )
    )
      return 0.42;
    if (
      /case|blade|sill|sea-(bed|garden|fern|ribbon)|canopy|lights|charm|gate|rim|head|stack|blind|terraces/.test(
        id,
      )
    )
      return 1.15;
    return 0.84;
  }

  // depth
  function raised(id) {
    return /^(roof|leftCurl|rightCurl|leftWing|rightWing|lid|rearBush|midBush|frontBush|fog-|wood|ridge|savanna-fan|glade-petal|stage-(curtain|valance|velvet|wings|fan|swag|drape))|sea-(eddy|undertow|swell|kelp|ribbon|fern|garden|surf|roof|tide|foam|shelf|water|curl)|books-(case|stack|blind|lower)|space-(blade|charm)|city-(morning|terrace|gate|canopy|balustrade|lights)/.test(
      id,
    );
  }
  function paintLayers(ids) {
    return ids.flatMap((id) => (heightOf(id) > 0 ? ["cast-" + id, id] : [id]));
  }
  function addDepth(p, t, s) {
    const shifts = {
      wingsL: 0,
      wingsR: 0.25,
      velvetL: 1.28,
      velvetR: 1.53,
      drapeL: 0.63,
      drapeR: 0.88,
      fanL: 0.63,
      fanR: 0.88,
      swag: 0.2,
      roof: 0.1,
      leftCurl: 0.39,
      rightCurl: 0.81,
      lid: 1.1,
      leftWing: 1.55,
      rightWing: 1.98,
      rearBush: 2.38,
      midBush: 2.94,
      frontBush: 3.45,
      one: 0.07,
      two: 0.51,
      three: 1.14,
      four: 2.14,
      woodL: 0.84,
      woodR: 1.24,
      ridgeL: 1.78,
      ridgeR: 2.19,
      fanA: 1.55,
      fanB: 1.03,
      fanC: 0.51,
      fanD: 0,
      petal0: 1.63,
      petal1: 1.74,
      petal2: 1.15,
      petal3: 1.21,
      petal4: 0.7,
      petal5: 0.85,
      petal6: 1.91,
      petal7: 0.04,
      petal8: 0.16,
      undertow: 0.08,
      eddy: 0.37,
      swell: 0.76,
      foam: 1.08,
      "fern-l": 0,
      "fern-r": 0.27,
      "ribbon-l": 0.72,
      "ribbon-r": 0.98,
      "kelp-l": 1.17,
      "kelp-r": 1.56,
      "garden-l": 1.44,
      "garden-r": 1.82,
      caseL: 0,
      caseR: 0.36,
      stackL: 0.91,
      stackR: 1.21,
      blind: 1.85,
      lower: 1.31,
      blade0: 0.68,
      blade1: 0.35,
      blade2: 0,
      blade3: 1.9,
      blade4: 1.52,
      blade5: 1.08,
      charm0: 1.52,
      charm1: 0,
      morning: 1.37,
      terraces: 1,
      gateL: 0.12,
      gateR: 0.6,
      canopy: 0.2,
      balustrade: 0.12,
      lights: 0.12,
    };
    const ids = addDepth.ordered[s];
    for (const id of ids) {
      const d = heightOf(id);
      if (!d) continue;
      const [x, y, a, ox, oy, opacity, v = 1] = p[id] || tr();
      const off = shifts[id.slice(id.indexOf("-") + 1)] || 0;
      const lifts = raised(id);
      const l = lifts
        ? phase(t, 3.7 + off, 4.52 + off, 5.28 + off, 7.36 + off) +
          phase(t, Math.max(24, 25.68 - off), Math.max(24.8, 27.36 - off), 28.64 - off, 29.32 - off)
        : 0;
      const below =
        /Bush|^fog-|^ridge|^forest-bank|^mist-grass|^hedge|^sill|^savanna-(fan|bank|plain)|^glade-(floor|bank|base)|^stage-(apron|floor|base)|sea-(bed|depth|reef|garden)|city-(morning|terrace|balustrade|deck|gate|lights|depth)|books-(sill|lower)|space-rim/.test(
          id,
        );
      // Each sheet presses briefly into the pile as it lands. Its contact
      // shadow stays attached while the cast shadow draws back under the lip.
      const press = lifts ? wave(t, 29.02 - off, 29.79 - off) : 0;
      const dx = (9 + 14 * l - 4 * press) * d,
        dy = (below ? -1 : 1) * (14 + 16 * l - 7 * press) * d;
      if (lifts) {
        const scale = 1 + 0.031 * l - 0.005 * press;
        p[id] = [x - 5 * l, y - 8 * l + 2 * press, a, ox, oy, opacity, v * scale, scale];
      }
      p["cast-" + id] = [
        x + dx,
        y + dy,
        a,
        ox,
        oy,
        opacity * (below ? 0.76 : 0.94) * (1 - l * 0.35),
        v * (1 + l * 0.008),
        1 + l * 0.008,
      ];
    }
    return p;
  }

  // motion
  function world(t, s) {
    if (s >= 4 && s < 7) {
      const p = originalWorld(t, s - 4);
      p.brand = tr();
      return addDepth(p, t, s);
    }
    const p = [sea, books, space, city, null, null, null, glade, savanna, theatreStage][s](t);
    if (!s) Object.assign(p, seaRoof(t));
    const gone = phase(t, 4, 4.68, 27.41, 28.39);
    const dock = s === 9 ? 5.37 : s === 7 ? 6.65 : s === 1 ? 6.88 : 10.48;
    const small = phase(t, dock, dock + 1.24, 23.87, 24.69);
    const active = phase(t, 4, 5.24, 27.43, 28.75);
    const hide = phase(t, 10.08, 11.36, 30, 31);
    p.workText = tr(0, -61 * gone, 0, 0, 0, 1 - gone);
    p.center = tr(0, 65 * (1 - ease(t, 4.41, 5.51)) - 85 * hide, 0, 0, 0, phase(t, 4.49, 5.38, 10.12, 11.28));
    p.welcome = tr(
      0,
      -53 * (1 - ease(t, 23.88, 24.96)) + 48 * ease(t, 26.37, 27.36),
      0,
      0,
      0,
      phase(t, 23.98, 24.89, 26.43, 27.23),
    );
    if (s === 2) {
      p.welcome[1] -= 96;
      p.center[1] -= 35;
    }
    p.brand = tr();
    if (s === 3) {
      const shift = phase(t, 4.19, 5.21, 6.36, 7.21) + phase(t, 26.55, 27.42, 28.04, 28.95);
      p.brand = tr(0, -124 * shift);
    }
    if (s === 1) {
      p.center = tr(
        0,
        p["books-blind"][1] + 26 + 49 * (1 - ease(t, 4.46, 5.47)),
        0,
        0,
        0,
        phase(t, 4.5, 5.4, 6.92, 7.63),
      );
      p.welcome = tr(0, -48 * (1 - ease(t, 23.88, 24.8)), 0, 0, 0, phase(t, 23.98, 24.57, 24.95, 25.43));
      p.workText = tr(
        0,
        p["books-blind"][1] - 61 * phase(t, 4, 4.66, 7, 8),
        0,
        0,
        0,
        1 - phase(t, 4, 4.68, 25.67, 26.28),
      );
    }
    if (s === 7) {
      p.center = tr(
        0,
        30 + 38 * (1 - ease(t, 4.34, 5.35)) + 111 * ease(t, 6.1, 7.49),
        0,
        0,
        0,
        phase(t, 4.42, 5.19, 6.49, 7.29),
      );
      p.welcome = tr(0, -53 * (1 - ease(t, 23.91, 24.62)), 0, 0, 0, phase(t, 23.94, 24.52, 25.06, 25.54));
    }
    if (s === 9) {
      p.workText = tr(0, -38 * phase(t, 4, 4.51, 28.12, 28.87), 0, 0, 0, 1 - phase(t, 4, 4.49, 28.16, 28.86));
      p.center = tr(0, 22 - 56 * ease(t, 5.17, 5.86), 0, 0, 0, phase(t, 4.31, 4.89, 5.28, 5.96));
      p.welcome = tr(0, -35 * (1 - ease(t, 26.97, 27.46)), 0, 0, 0, phase(t, 26.98, 27.45, 27.94, 28.32));
    }
    p.pause = tr(163 * active - 186 * small, 0);
    p.take = tr(0, 213 * phase(t, 3.96, 4.8, 28.08, 28.91));
    p.small = tr(-83 * small, 205 * (1 - small));

    return addDepth(p, t, s);
  }
  function initAtlas(data) {
    addDepth.ordered = data.scenes.map((g, i) => [...g, ...data.pre[i], ...data.front[i]]);
    return data.scenes.map((g, i) => [
      ...paintLayers(g),
      ":rest",
      ":welcome",
      ...paintLayers(data.pre[i]),
      ":work",
      ...paintLayers(data.front[i]),
    ]);
  }

  return { world, initAtlas, heightOf, handwork };
})();
