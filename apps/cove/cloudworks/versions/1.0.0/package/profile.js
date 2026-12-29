import { habitats } from './climate.js';
import { sequence } from './terrain.js';

export function section(canvas, paint) {
  const g = canvas.getContext('2d'),
    images = [0, 1, 2, 3].map((i) => {
      const image = new Image();
      image.onload = paint;
      image.src = 'assets/puffs' + i + '.webp';
      return image;
    });
  return ({ c, result, t, progress, flow }, lang, tr) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(3, devicePixelRatio);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const small = w < 530,
      r = sequence(215),
      peak = (c.height / 700) * h * 0.416;
    const base = 0.747 * h;
    const land = (x) => base - peak * Math.max(0, 1 - Math.abs(x / w - 0.5) * 3.2) ** 1.15;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    const sky = g.createLinearGradient(0, 0, 0, h);
    for (let [a, b] of [
      [0, '#09192e'],
      [0.36, '#546585'],
      [0.71, '#ffb568'],
      [0.8, '#35859e'],
      [1, '#08263b'],
    ])
      sky.addColorStop(a, b);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const circle = (x, y, rad, color) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
    };
    g.shadowColor = '#ffb84e';
    g.shadowBlur = 44;
    circle(w * 0.26, 0.604 * h, w * 0.041, '#ffefba');
    g.shadowBlur = 0;
    for (let i = 0; i < 70; i++) circle(r() * w, r() * 0.318 * h, r() * 1.16, '#ffe4bf99');
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      g.moveTo(0, h);
      for (let i = 0; i <= 110; i++) {
        let x = (i / 110) * w;
        g.lineTo(
          x,
          base - (0.72 - j * 0.23) * peak * (0.31 + 0.7 * Math.sin(i * 0.07 + j) ** 2 + r() * 0.11),
        );
      }
      g.lineTo(w, h);
      g.fillStyle = ['#65577466', '#484b6688', '#2b3f58bb'][j];
      g.fill();
    }
    for (let j = 0; j < 5; j++) {
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w + 4; x += 3)
        g.lineTo(
          x,
          x < w * 0.085 || x > w * 0.915
            ? base + 26 + j * 13
            : land(x) + j * 0.04 * h + r() * 5 + (j ? Math.sin(x * 0.029 + j) * 4 : 0),
        );
      g.lineTo(w, h);
      g.fillStyle = ['#96b976', '#536d4a', '#836248', '#543f37', '#202637'][j];
      g.fill();
    }
    const stroke = (a, b, x, y, col, n = 1) => {
      g.lineWidth = n;
      g.strokeStyle = col;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(x, y);
      g.stroke();
    };
    for (let i = 0; i < 90; i++) {
      const x = w * (0.11 + r() * 0.78),
        y = land(x) + 1;
      if (y < base - 0.67 * peak) continue;
      const s = h * (0.019 + r() * 0.038);
      g.fillStyle = c.habitat === 2 ? '#e5f2fc' : '#224636';
      g.beginPath();
      g.moveTo(x - s * 0.23, y);
      g.lineTo(x, y - s);
      g.lineTo(x + s * 0.23, y);
      g.fill();
    }
    // Match the 3D parcel's horizontal phase. Keep the base of the entire
    // moving cloud clear of the nearer shoulder as it rounds the crest.
    const lead = flow?.lead;
    const px = lead ? w * (0.5 + lead.x * 0.096) : 0;
    const pw = lead ? w * (0.13 + 0.13 * lead.build - 0.07 * lead.dry) : 0;
    const ph = lead ? h * (0.12 + 0.074 * lead.build - 0.095 * lead.dry) : 0;
    const near = px < w / 2 ? Math.min(w / 2, px + pw * 0.43) : Math.max(w / 2, px - pw * 0.43);
    const foot = lead
      ? Math.min(
          base - h * 0.046 - (peak * (lead.y - 1.79)) / (0.59 + c.height * 0.00528),
          land(near) - h * 0.024,
        )
      : 0;
    if (lead) {
      // Water glints gather into an updraft, even when the air stays dry.
      for (let k = 0; k < 18; k++) {
        const p = (t * (0.45 + c.speed * 0.038) + k * 0.618) % 1;
        const offshore = 0.018 + (k % 5) * 0.009 + 0.14 * p * p;
        const x = w * (c.wind > 0 ? offshore : 1 - offshore);
        const y = base + 0.071 * h - p * (0.218 + (k % 3) * 0.018) * h;
        g.globalAlpha = (Math.sin(p * Math.PI) * (c.humidity + c.evaporation * 0.5)) / 155;
        circle(x, y, 1.1 + (k % 4) * 0.45, '#bdfbff');
      }
      g.globalAlpha = 1;
    }
    const cloud = (image, alpha, x, y, width, height) => {
      if (!image.naturalWidth || alpha <= 0) return;
      g.globalAlpha = Math.min(1, alpha);
      g.drawImage(image, x - width / 2, y - height, width, height);
      g.globalAlpha = 1;
    };
    for (let i = 0; i < 2; i++) {
      const side = i ? 'east' : 'west',
        state = result[side],
        x = w * (i ? 0.77 : 0.23);
      const f = Math.min(1, Math.max(0, (progress - 0.14) * 3.4));
      const cy = h * (0.349 - (0.086 * c.height) / 700);
      const air = flow?.sides[i];
      const bankX = x + 0.01 * w + Math.sin(t * 0.36) * 6;
      const bankY = cy + 0.146 * h;
      if (air) {
        const shade = g.createRadialGradient(x, base - 0.15 * h, 0, x, base - 0.15 * h, w * 0.3);
        shade.addColorStop(0, '#061b46aa');
        shade.addColorStop(1, '#061b4600');
        g.globalAlpha = air.shade;
        g.fillStyle = shade;
        g.fillRect(0, 0, w, h);
        g.globalAlpha = 1;
        cloud(
          images[i],
          air.remnant,
          bankX + c.wind * w * (1 - flow.linger) * 0.035,
          bankY,
          w * 0.36,
          h * (0.17 + 0.072 * flow.linger),
        );
      }
      cloud(
        images[i],
        air ? Math.sqrt(air.cover) : f * state.cloud * 0.03,
        bankX,
        bankY,
        w * 0.36,
        h * 0.242,
      );
      if (state.fog) {
        const fog = g.createRadialGradient(x, base, 2, x, base, w * 0.22);
        fog.addColorStop(0, '#e7f3fc');
        fog.addColorStop(1, '#e7f3fc00');
        g.globalAlpha = f * state.fog * 0.01;
        g.fillStyle = fog;
        g.fillRect(0, 0, w, h);
        g.globalAlpha = 1;
      }
      // The first shower starts at the leading parcel's base and feeds
      // into the standing bank. Only draw drops the falling front has reached.
      const moving = air && flow.front === i ? 1 - air.depth : 0;
      const origin = (cy + h * 0.1) * (1 - moving) + (foot - ph * 0.17) * moving;
      const source = x * (1 - moving) + px * moving;
      const count = Math.min(310, (state.rain + state.snow) * 82);
      g.globalAlpha = air ? air.fall : 1;
      for (let k = 0; k < count && (air || progress > 0.38); k++) {
        const a = source + (r() - 0.5) * (0.23 * w * (1 - moving) + pw * 0.65 * moving);
        const p = (r() + t * (state.snow ? 0.245 : 0.83)) % 1;
        const length = state.snow ? 0 : 6 + r() * 6;
        if (air && p > air.depth) continue;
        const end = land(a) - h * 0.02;
        if (air && origin >= end) continue;
        const b = origin + (end - origin) * p;
        if (state.snow) circle(a, b, 1.67, '#fff');
        else
          stroke(
            a,
            b,
            a + c.wind * 1.18,
            air ? Math.min(b + length, land(a) - 2) : b + length,
            '#cbf0ff',
            1.3,
          );
      }
      g.globalAlpha = 1;
    }
    if (lead) cloud(images[3], lead.opacity, px, foot, pw, ph);
    const trail = g.createLinearGradient(c.wind > 0 ? 0 : w, 0, c.wind > 0 ? w : 0, 0);
    trail.addColorStop(0, '#55ddff');
    trail.addColorStop(0.44, '#affbff');
    trail.addColorStop(0.57, '#fff1bf');
    trail.addColorStop(1, '#ffc353');
    for (let j = 0; j < 3; j++) {
      let y = (x) => land(x) - h * (0.12 + 0.043 * j);
      g.lineWidth = 1.6;
      g.setLineDash([5, 6]);
      g.lineDashOffset = -t * c.wind * (13 + 5 * c.speed);
      g.strokeStyle = flow ? trail : '#fffae8bf';
      g.beginPath();
      for (let x = w * 0.056; x <= w * 0.944; x += 2) g.lineTo(x, y(x));
      g.stroke();
      g.setLineDash([]);
      for (let k = 0; k < 4; k++) {
        const phase = flow ? t * c.wind * (0.03 + c.speed * 0.009) + j * 0.028 : 0;
        const x = w * (flow ? 0.06 + 0.88 * ((((k * 0.25 + phase) % 1) + 1) % 1) : 0.12 + k * 0.25);
        const gold = x > w * 0.5 === c.wind > 0;
        const tint = flow ? (gold ? '#ffe190' : '#92f7ff') : '#fff8ca';
        g.save();
        g.translate(x, y(x));
        g.rotate(Math.atan((y(x + 1) - y(x - 1)) / 2) + (c.wind < 0 ? Math.PI : 0));
        stroke(-6, -4, 0, 0, tint, 2.4);
        stroke(-6, 4, 0, 0, tint, 2.4);
        g.restore();
      }
    }
    const label = (s, x, y, size) => {
      g.font = '600 ' + size + 'px system-ui';
      g.textAlign = 'center';
      g.fillStyle = '#0b203dda';
      const length = g.measureText(s).width + 18;
      g.beginPath();
      g.roundRect(x - length / 2, y - size - 3, length, size + 11, 6);
      g.fill();
      g.fillStyle = '#fff4d0';
      g.fillText(s, x, y);
    };
    const scale = small ? 11 : 14;
    label(c.height + ' m', w * 0.5, base - 0.43 * peak + 3, scale + 1);
    label((c.temp - c.height / 125).toFixed(1) + ' °C', w * 0.5, land(w * 0.5) - h * 0.226, scale);
    for (let i = 0; i < 2; i++) {
      const key = i ? 'east' : 'west',
        x = (i ? 0.766 : 0.234) * w;
      const up = (c.wind === 1) === (i === 0);
      label(tr(up ? 'rise' : 'down'), x, h * 0.119, scale);
      label(habitats[c.habitat][key](lang), x, h * 0.886, scale + 1);
    }
  };
}
