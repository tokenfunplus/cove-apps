// The toolbar and the moving tools share the same little hand-drawn objects.
// Only the toolbar includes stationary drops. During play water comes out of
// the spout and follows the point on the fur instead.
const art = {
  bath: `
    <path d="M11 37H18L15 46Q14 48 10 47Q8 46 9 44ZM39 37H32L35 46Q36 48 40 47Q42 46 41 44Z" fill="#efaf69"/>
    <path d="M5 24H45L43 33Q41 43 31 43H19Q9 43 7 33Z" fill="#80cfbf"/>
    <path d="M12 35Q20 42 42 33Q39 41 31 41H19Q14 41 12 35Z" fill="#5bad9d" stroke="none"/>
    <path d="M11 30Q11 34 14 35" stroke="#e7fff3" stroke-width="3"/>
    <path d="M6 24Q2 16 10 15Q11 7 18 10Q23 7 25 15Q39 9 45 23" fill="#f9ffff" stroke="#679797"/>
    <circle cx="7" cy="6" r="3.7" fill="#ceeff4" stroke="#76a1aa" stroke-width="1.6"/>
    <path d="M25 17C16 11 24 0 31 3Q37 5 35 13Q42 16 44 12Q48 21 39 25H27Q21 23 25 17Z" fill="#ffd45d" stroke="#a8632a"/>
    <path d="M23 10L17 12Q19 17 25 14Z" fill="#ff8156" stroke="#ae5938" stroke-width="1.7"/>
    <circle cx="27.6" cy="9.1" r="1.6" fill="#61311c" stroke="none"/>
    <path d="M32 18Q35 22 39 18" stroke="#df8f36" stroke-width="2.6"/>
    <rect x="2" y="22" width="46" height="7" rx="3.5" fill="#c0f1dd"/>
    <path d="M8 25H30" stroke="#faffea" stroke-width="2"/>
    <path d="M9 22C8 16 15 15 17 19Q25 17 22 24Q21 26 18 25Q14 30 9 26" fill="#f9ffff" stroke="#659a9a" stroke-width="1.7"/>`,
  water: `
    <g transform="translate(19 17) rotate(32)">
      <path d="M5-11Q21-13 32 2Q35 8 30 9Q27 10 24 6Q17-2 9-2Z" fill="#86c8eb" stroke="#785044"/>
      <path d="M16-6Q23-4 29 4" stroke="#ccf4ff" stroke-width="2.4"/>
      <path d="M-13 0Q-11-13 0-13Q11-13 13 0Z" fill="#a2dcf2" stroke="#755545"/>
      <path d="M-8-4Q-6-9-1-9" stroke="#fff9e6" stroke-width="2.5"/>
      <rect x="-15" y="-2" width="30" height="7" rx="3.5" fill="#ffdd96"/>
      <path d="M-10 2v.5M-5 2v.5M0 2v.5M5 2v.5M10 2v.5" stroke-width="2.5"/>
    </g>`,
  soap: `
    <g transform="rotate(-26 25 28)">
      <rect x="4" y="13" width="42" height="29" rx="10" fill="#e88791"/>
      <rect x="4" y="12" width="42" height="24" rx="10" fill="#ffb5bf" stroke="#af5c51" stroke-width="2"/>
      <path d="M9 22Q10 16 17 16H27" stroke="#fff2db" stroke-width="2.8"/>
      <path d="M25 31C10 22 21 17 25 22C30 17 40 22 25 31Z" fill="#ffe9dc" stroke="#e77d87" stroke-width="1.6"/>
    </g>
    <g fill="#f6ffff" stroke="#659cab" stroke-width="1.8">
      <path d="M13 18Q3 18 7 11Q8 9 11 9C10 1 23 0 23 9C30 11 26 18 21 17Q19 21 13 18Z"/>
      <circle cx="32" cy="4" r="3.4" fill="#c9f1ff"/>
      <circle cx="42" cy="34" r="5.5"/>
      <circle cx="35" cy="40" r="3.3" fill="#c9f1ff"/>
    </g>`,
  rinse: `
    <path d="M34 10C44-1 55 15 43 24L39 20Q48 13 41 12Q38 12 38 16" fill="#84caba"/>
    <path d="M26 23L11 19L7 22L24 35Z" fill="#8ed7c3"/>
    <g transform="rotate(-25 31 22)">
      <path d="M20 13H42V33Q41 38 31 38Q21 38 20 33Z" fill="#80cfb9"/>
      <path d="M24 18V31" stroke="#c2f5df" stroke-width="3"/>
      <rect x="18" y="9" width="26" height="7" rx="3" fill="#cdf2d2"/>
      <path d="M33 32L29 28Q24 23 28 21Q31 20 33 23Q36 19 39 22Q41 26 33 32Z" fill="#fff2c9" stroke="#4e9d85" stroke-width="1.6"/>
    </g>
    <path d="M13 18L15 23Q11 28 3 25L5 16Q8 15 13 18Z" fill="#ffc272"/>
    <path d="M3 24L5 16" stroke="#ad632f" stroke-width="4"/>`,
  dry: `
    <g transform="translate(30 17) rotate(-29)">
      <path d="M-5 6H4L2 27Q1 32-5 30Q-8 29-7 25Z" fill="#ee7961"/>
      <path d="M-2 17V21" stroke="#ffdfaa" stroke-width="2.8"/>
      <path d="M-21-7L-7-5V6L-21 8Z" fill="#f7bd78"/>
      <path d="M-12-7L4-12C19-15 22 11 6 12L-12 7Z" fill="#ff9080"/>
      <path d="M-7-5L2-8" stroke="#ffddd1" stroke-width="2.9"/>
      <ellipse cx="6" rx="6.2" ry="8.3" fill="#ffdfb1" stroke="#a95746" stroke-width="1.9"/>
      <path d="M4-3V3M8-3V3" stroke="#ae604a" stroke-width="1.9"/>
    </g>`,
  brush: `
    <g transform="translate(25 25) rotate(-36)">
      <path d="M-20 9V-6Q-20-13-14-13H14Q20-13 20-6V9Q20 13 16 13Q13 13 13 10V0H11V10C11 14 5 14 5 10V0H3V10C3 14-3 14-3 10V0H-5V10C-5 14-11 14-11 10V0H-13V10Q-13 13-16 13Q-20 13-20 9Z" fill="#ffca78" stroke="#995634" stroke-width="2"/>
      <path d="M-20-4Q-22-14-14-14H14Q22-14 20-4Q19-1 16-1H-16Q-19-1-20-4Z" fill="#ceabe2"/>
      <path d="M-14-10H-6" stroke="#fff4d5" stroke-width="2.5"/>
      <path d="M10-12L12-9L15-7L12-5L10-2L8-5L5-7L8-9Z" fill="#fff5d8" stroke="none"/>
    </g>`,
};
const accents = {
  water: `<path d="M7 19 3 25M14 24 9 32M21 28 17 34M6 37 5 39M14 39 12 43M25 35 21 44" stroke="#419ad4" stroke-width="3.4"/>`,
  rinse: `<path d="M6 30Q3 36 4 42M12 31Q10 36 13 45M18 34L21 40M22 45V46" stroke="#419ad4" stroke-width="3.3"/>`,
  dry: `<path d="M5 27 1 29M8 32Q-2 39 4 42M13 36Q7 40 9 44C12 49 20 46 17 42" stroke="#60aaaf" stroke-width="2.8"/>`,
  brush: `<path d="M36 32Q37 40 43 40Q37 41 36 48Q35 41 29 40Q35 39 36 32Z" fill="#ffcf66" stroke="#c58535" stroke-width="1.7"/>`,
};

function illustration(kind, cursor = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-2 -2 54 54" ${cursor ? 'width="192" height="192"' : ''} fill="none" stroke="#925335" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${art[kind]}${cursor ? '' : accents[kind] || ''}</svg>`;
}

export function bathIcon(kind) {
  return illustration(kind);
}

// Tool center and outlet, relative to the contact point in the 54-unit artwork.
const anchors = {
  water: [34, -32, 25, -36],
  rinse: [26, -35, 8, -34],
  dry: [42, -29, 29, -27],
  soap: [18, -21],
  brush: [11, -19],
};
const turn = 2 * Math.PI;
const random = (n) => (2 * Math.random() - 1) * n;
const sparkle = 'M0-1Q.12-.18.86 0Q.12.18 0 1Q-.12.18-.86 0Q-.12-.18 0-1Z';

function bubbleSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 80;
  const g = canvas.getContext('2d');
  g.translate(40, 40);
  const film = g.createRadialGradient(-8, -7, 3, 0, 0, 38);
  film.addColorStop(0, '#fcffff36');
  film.addColorStop(0.65, '#efffff7a');
  film.addColorStop(0.88, '#9fe1f6bc');
  film.addColorStop(1, '#fff7fa');
  g.fillStyle = film;
  g.strokeStyle = '#ffffffed';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 37, 0, turn);
  g.fill();
  g.stroke();
  g.lineCap = 'round';
  for (const [from, to, color] of [
    [3.6, 4.51, '#fff'],
    [0.64, 1.54, '#ffc8db'],
  ]) {
    g.beginPath();
    g.arc(0, 0, 28, from, to);
    g.strokeStyle = color;
    g.lineWidth = 6;
    g.stroke();
  }
  g.beginPath();
  g.arc(-29, 1, 3, 0, turn);
  g.fillStyle = 'white';
  g.fill();
  return canvas;
}

export function createSpray(canvas) {
  const g = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const film = bubbleSprite();
  const star = new Path2D(sparkle);
  const tools = {};
  const particles = [];
  let hand,
    frame = 0,
    last = 0,
    next = 0,
    width,
    height,
    ratio;
  for (const kind of Object.keys(anchors)) {
    const img = (tools[kind] = new Image());
    img.onload = () => {
      if (hand?.kind === kind) schedule();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(illustration(kind, true));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function fit() {
    const density = Math.min(2, devicePixelRatio, Math.sqrt(3000000 / (innerWidth * innerHeight)));
    if (width === innerWidth && height === innerHeight && ratio === density) return;
    width = innerWidth;
    height = innerHeight;
    ratio = density;
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function emit({ kind, x, y, size, side }) {
    function add(type, spread, r, vx, vy, life) {
      if (particles.length >= 54) particles.shift();
      particles.push({
        type,
        x: x + random(spread) * size,
        y: y + random(spread) * size,
        r: r * size,
        vx: vx * size,
        vy: vy * size,
        life,
        age: 0,
        phase: random(Math.PI),
      });
    }
    if (kind === 'duck') {
      for (let i = 0; i < 14; i++)
        add('bubble', 10, 10 + random(6), random(82) - 32, -110 + random(44), 1.15 + random(0.47));
    } else if (kind === 'soap') {
      add('bubble', 14, 9 + random(5), random(19), -27 + random(16), 1.15 + random(0.6));
      add('bubble', 17, 4 + random(2), random(17), -16 + random(10), 0.65 + random(0.3));
    } else if (kind === 'water' || kind === 'rinse') {
      for (let i = 0; i < 3; i++)
        add('drop', 8, 2.7 + random(1.2), random(83) - 17 * side, -65 + random(60), 0.35 + random(0.14));
    } else if (kind === 'dry') {
      add('fluff', 13, 2.5 + random(1), side * (-100 + random(35)), 65 + random(35), 0.48 + random(0.21));
    } else {
      add('star', 16, 7 + random(3), random(13), -34 + random(17), 0.61 + random(0.2));
    }
  }

  function drawParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      const t = p.age / p.life;
      if (t >= 1) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.save();
      g.globalAlpha = Math.min(1, (1 - t) * 4);
      g.translate(p.x, p.y);
      if (p.type === 'bubble') {
        const r = p.r * Math.min(1, 0.1 + 9 * t) * (1 + 0.08 * Math.sin(t * 16 + p.phase));
        p.vx += Math.sin(t * 7 + p.phase) * dt * 26;
        g.drawImage(film, -r, -r, 2 * r, 2 * r);
      } else if (p.type === 'star') {
        const r = p.r * Math.sin(t * Math.PI);
        g.rotate(p.phase * 0.18 + t * 0.38);
        g.scale(r, r);
        g.lineWidth = 0.17;
        g.strokeStyle = '#e7a341';
        g.fillStyle = '#fffbd3';
        g.fill(star);
        g.stroke(star);
      } else {
        const drop = p.type === 'drop';
        p.vy += dt * (drop ? 550 : -160);
        g.rotate(Math.atan2(p.vy, p.vx));
        g.beginPath();
        g.ellipse(0, 0, p.r * (drop ? 1.25 : 1.6), p.r * 0.86, 0, 0, turn);
        g.fillStyle = drop ? '#82d5f6cd' : '#fff8e8de';
        g.fill();
        g.strokeStyle = '#ffffffcc';
        g.stroke();
      }
      g.restore();
    }
  }

  function drawHand(now) {
    const { kind, x, y, size, side } = hand;
    const [cx, cy, sx, sy] = anchors[kind];
    const image = tools[kind];
    g.save();
    g.translate(x, y);
    g.scale(side * size, size);
    g.lineCap = 'round';
    if (sx) {
      const air = kind === 'dry',
        water = kind === 'water';
      const count = water ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * (water ? 5 : 4);
        const startX = sx + offset;
        const startY = sy + offset * (water ? 0.6 : air ? 0.9 : 0);
        const endX = air ? -9 : 0,
          endY = air ? 9 : 0;
        const wind = air ? Math.sin(now * 0.012 + i) * 4 : 0;
        g.beginPath();
        g.moveTo(startX, startY);
        g.quadraticCurveTo(
          air ? startX * 0.45 + wind : offset - 1,
          air ? -7 + wind : startY * 0.77,
          endX + offset * 1.6,
          endY + offset
        );
        g.strokeStyle = air ? '#fffdf4ed' : '#faffffcc';
        g.lineWidth = water ? 3.5 : 5;
        g.stroke();
        g.lineWidth = water ? 2 : 3;
        g.strokeStyle = air ? '#9ce3dccc' : '#61c8f1ef';
        g.setLineDash(air ? [13, 11] : water ? [5, 6] : [9, 3]);
        g.lineDashOffset = i * 7 - now * 0.095;
        g.stroke();
        g.setLineDash([]);
      }
    }
    if (image.naturalWidth) {
      g.shadowOffsetY = 3;
      g.shadowBlur = 5;
      g.shadowColor = '#76432b4d';
      g.drawImage(image, cx - 27, cy - 27, 54, 54);
    }
    g.restore();
  }

  function draw(now) {
    frame = 0;
    const dt = Math.max(0, (now - last) / 1000);
    last = now;
    fit();
    g.clearRect(0, 0, width, height);
    if (reduced.matches) particles.length = 0;
    drawParticles(dt);
    if (hand) {
      if (!reduced.matches && now >= next) {
        emit(hand);
        next = now + (hand.kind === 'brush' ? 85 : 44);
      }
      drawHand(reduced.matches ? 0 : now);
    }
    if (particles.length || (hand && !reduced.matches)) schedule();
  }

  function stroke(kind, x, y, unit) {
    const size = Math.min(1.42, Math.max(0.82, unit / 88));
    const side = x + size * 70 > innerWidth ? -1 : 1;
    if (kind !== hand?.kind) next = 0;
    hand = { kind, x, y, size, side };
    // Bubbles pop beneath the rinse, leaving the rest of the coat undisturbed.
    if (kind === 'rinse') {
      for (const p of particles) {
        if (p.type === 'bubble' && Math.hypot(p.x - x, p.y - y) < size * 42)
          p.life = Math.min(p.life, p.age + 0.08);
      }
    }
    schedule();
  }
  function release() {
    hand = null;
    if (width) schedule();
  }
  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    hand = null;
    particles.length = 0;
    if (width) g.clearRect(0, 0, width, height);
  }
  function bubbles(x, y, size) {
    if (reduced.matches) return;
    if (!particles.length) last = performance.now();
    emit({ kind: 'duck', x, y, size });
    schedule();
  }
  return { stroke, release, clear, bubbles };
}
