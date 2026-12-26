// A clock-driven airship painted in the same coordinate space as the skyline.
globalThis.Blimp = (() => {
  'use strict';
  const ink = '#170c30', cream = '#fff9c7', red = '#ff3043';
  const paths = new Map();
  const tau = Math.PI * 2;

  function draw(ctx, w, h, now) {
    const t = now / 1000;
    const leg = (0.4 + t * 0.024) / 1.2;
    const dir = Math.floor(leg) % 2 ? -1 : 1;
    const x = 0.5 + dir * ((leg % 1) - 0.5) * 1.2;
    if (x < -0.07 || x > 1.07 || !w || !h) return;
    const y = (w < 600 ? 0.36 : 0.29) + 0.023 * Math.sin(t * 1.36) - 0.024 * Math.sin(t * 0.45);
    const unit = Math.min(w * 0.119 / 252, h * 0.32 / 150);
    ctx.save();
    ctx.translate(x * w, y * h);
    ctx.scale(unit * dir, unit);
    ctx.rotate(-0.04 + Math.sin(t * 1.36 + 1.1) * 0.044);
    ctx.lineJoin = ctx.lineCap = 'round';

    function shape(d, color, weight = 0, edge = ink) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      const path = paths.get(d);
      if (color) {
        ctx.fillStyle = color;
        ctx.fill(path);
      }
      if (weight) {
        ctx.lineWidth = weight;
        ctx.strokeStyle = edge;
        ctx.stroke(path);
      }
    }
    function oval(x, y, a, b, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, a, b, 0, 0, tau);
      ctx.fill();
    }
    function rotor(x, y, size, phase) {
      const lift = Math.cos(phase);
      oval(x, y, size * 0.24, size, '#9bf4ff43');
      for (const side of [-1, 1]) {
        const tip = y + side * lift * size * 0.54;
        oval(x + side * 2 * Math.sin(phase), tip, 5, 2 + Math.abs(tip - y), ink);
        oval(x + side * 2 * Math.sin(phase), tip, 2.6, 1 + Math.abs(tip - y), '#a1f9ff');
      }
      oval(x, y, 8, 7, ink);
      oval(x, y - 1, 5, 4, '#ffba29');
    }

    // Swept tailplanes and two counter-rotating propellers.
    shape('M-62 -20 L-102 -60 Q-114 -64 -119 -57 L-109 -17 L-95 -4 L-113 35 Q-103 42 -91 34 L-58 13Z', red, 6);
    shape('M-114 -50 L-95 -46 L-87 -38 L-111 -41Z M-102 20 L-84 17 L-94 25 L-106 28Z', cream);
    shape('M-109 -31 L-75 -23 L-76 7 L-97 16Z', '#ae1044');
    shape('M-122 -14 L-72 -23 L-75 8 L-122 -3Z', '#76418b', 5);
    rotor(-122, -9, 26, t * 22 + 0.43);

    // The lower gondola swings slightly behind the envelope.
    ctx.save();
    ctx.translate(0, 41);
    ctx.rotate(Math.sin(t * 1.36 - 0.7) * 0.046);
    shape('M-33 0 L75 0 L66 26 Q63 36 50 36 L-3 36 Q-25 34 -33 0Z', red, 6);
    shape('M-19 24 Q15 32 64 22 L59 30 Q35 37 -4 33Z', '#a1174a');
    shape('M-13 8 L60 4 L54 22 Q17 29 -8 24Z', ink, 4);
    shape('M-5 12 L8 12 L9 21 L-2 20Z M15 12 L30 10 L29 21 L16 21Z M37 9 L54 7 L50 18 L36 20Z', '#55f4ff');
    shape('M42 9 L50 7 L41 19 L36 20Z', cream);
    shape('M-50 10 L-23 10 L-15 25 L-50 22Z', '#ffad19', 5);
    rotor(-51, 16, 18, 1 - t * 24);
    ctx.restore();

    // A hard-edged warm gold envelope with a violet reflected underside.
    const hull = 'M-100 -8 C-69 -57 16 -72 76 -47 C120 -27 135 10 91 32 C46 57 -61 56 -100 -8Z';
    const varnish = ctx.createLinearGradient(0, -57, 0, 46);
    for (const [p, color] of [[0,'#fff588'],[0.34,'#ffbc18'],[0.7,'#ff6e0a'],[1,'#b01d61']]) {
      varnish.addColorStop(p, color);
    }
    shape(hull, varnish, 7);
    shape('M-93 -9 Q-63 18 18 22 Q80 27 114 -7 Q104 42 21 44 Q-56 43 -93 -9Z', '#e62741');
    shape('M-59 24 Q-10 44 62 34 Q-4 55 -59 24Z', '#822673');
    shape('M-89 -17 Q-34 -65 48 -52 Q3 -55 -47 -30Z', cream);
    shape('M-77 -32 L-64 -38 Q-77 -8 -53 26 L-65 18 Q-84 -8 -77 -32Z', red, 3);
    shape('M18 -55 Q40 -27 24 44 L36 42 Q54 -21 28 -54Z', '#ef3251', 3);
    shape('M40 -47 Q74 -45 92 -25 Q73 -35 48 -36Z', '#fff099');
    shape(hull, null, 6);
    shape('M-111 -8 L-82 -18 L-64 -11 L-80 -4 L-111 -3Z', '#ff4553', 4);

    // Chasing lamp and pulsing meter in a brass marquee, no lettering.
    shape('M-66 -20 Q-61 -29 -45 -29 L16 -29 Q27 -28 27 -14 L26 8 Q24 19 13 19 L-45 18 Q-62 17 -66 -20Z', '#ffd93a', 5);
    shape('M-60 -19 Q-55 -24 -47 -24 L15 -24 Q22 -24 21 -13 L20 9 Q19 14 11 14 L-43 13 Q-55 13 -60 -19Z', ink);
    oval(-44, -6, 9, 9, '#8b1845');
    oval(-44, -6, 6.4 + 1.1 * Math.sin(t * 5), 7, '#ff2449');
    oval(-46, -8, 3.6, 3.2, '#fff4ce');
    for (let i = 0; i < 6; i++) {
      const a = 4 + 10 * (0.5 + 0.5 * Math.sin(i * 1.58 - t * 5 + Math.sin(t * 3 + i)));
      ctx.fillStyle = i === Math.floor(t * 4) % 6 ? cream : i < 4 ? '#52fff4' : '#ff5cb6';
      ctx.fillRect(-30 + 8 * i, -5 - a, 5.5, a * 2);
    }

    // The pilot's face is painted directly on the bow.
    shape('M48 -24 Q77 -33 106 -18 Q113 15 80 10 Q49 13 48 -24Z', ink, 4);
    const blink = Math.min(1, Math.abs((t + 1.3) % 4.9 - 4.7) * 10);
    for (const dx of [-14, 14]) {
      const height = 2.2 + blink * 8.6;
      oval(80 + dx, -7, 6, height, '#46f9fd');
      oval(81 + dx, -7 - height * 0.43, 3.7, height * 0.45, 'white');
    }
    shape('M57 12 Q78 20 98 10 Q78 39 57 12Z', cream, 3.5);
    oval(54, 6, 5, 3, '#ff8280');
    oval(105, 4, 4, 2.5, '#ff8280');
    ctx.save();
    ctx.translate(56, -42);
    const shine = 0.38 + 0.62 * Math.max(0, Math.cos(t * 2.6)) ** 8;
    ctx.scale(shine, shine);
    shape('M0 -14 L3 -3 L15 0 L3 3 L0 12 L-3 3 L-15 0 L-3 -3Z', 'white');
    ctx.restore();
    ctx.restore();
  }

  return Object.freeze({ draw });
})();
