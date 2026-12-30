import { tr } from './locale.js';

const tau = Math.PI * 2;
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
const tones = ['#79edff', '#ff8673', '#ffdc8e'];

// Keep the warning on the ground even if the target moves or dies. The four
// descending chevrons help distinguish the blast from the permanent site ring.
export function drawBlast(ctx, p, r, aspect, phase, heavy) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, aspect);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  gradient.addColorStop(0, '#f739150c');
  gradient.addColorStop(0.75, '#ee3b1c26');
  gradient.addColorStop(1, heavy ? '#ff1e1cd2' : '#ff6114ad');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, tau);
  ctx.fill();
  ctx.strokeStyle = '#490e16';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = heavy ? '#ff6b40' : '#ffc975';
  ctx.lineWidth = 3;
  ctx.stroke();
  const ring = r * (0.05 + 0.95 * phase);
  ctx.strokeStyle = '#ffe3a3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, ring, 0, tau);
  ctx.stroke();
  ctx.fillStyle = '#ff470e28';
  ctx.fill();
  ctx.lineJoin = 'round';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(tau / 8);
    const size = i % 2 ? 5 : 9;
    ctx.beginPath();
    ctx.moveTo(-size, r + size);
    ctx.lineTo(0, r - size);
    ctx.lineTo(size, r + size);
    ctx.lineTo(0, r + 0.43 * size);
    ctx.closePath();
    ctx.strokeStyle = '#65120e';
    ctx.stroke();
    ctx.fillStyle = '#fff7bc';
    ctx.fill();
  }
  ctx.restore();
}

export function dragonPlate(ctx, e, now, x, y) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px Georgia, serif';
  const name = tr('Ashwing');
  const hp = Math.ceil(e.hp) + ' / ' + e.maxHp;
  const w = Math.max(156, ctx.measureText(name).width + ctx.measureText(hp).width + 30);
  const half = Math.round(w / 2);
  const life = clamp(e.hp / e.maxHp, 0, 1);
  ctx.fillStyle = '#190e13eb';
  const charging = e.tremor;
  const exposed = e.exposed > now;
  const edge = exposed ? '#93ebff' : charging ? '#ff8154' : '#efc481';
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1;
  ctx.fillRect(-half, -22, half * 2, 31);
  ctx.strokeRect(0.5 - half, -21.5, half * 2 - 1, 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffeac2';
  ctx.fillText(name, 7 - half, -7);
  ctx.textAlign = 'right';
  ctx.font = 'bold 12px Georgia,serif';
  ctx.fillStyle = exposed ? '#9feaff' : '#ffc298';
  ctx.fillText(hp, half - 7, -7);
  const width = 2 * half - 10;
  ctx.fillStyle = '#09060d';
  ctx.fillRect(5 - half, -3, width, 8);
  const grad = ctx.createLinearGradient(0, -2, 0, 5);
  grad.addColorStop(0, '#ffd76c');
  grad.addColorStop(0.32, life < 0.5 ? '#ff5335' : '#ff8932');
  grad.addColorStop(1, '#aa2321');
  ctx.fillStyle = grad;
  ctx.fillRect(5 - half, -2, width * life, 7);
  ctx.fillStyle = '#3610188c';
  for (let i = 1; i < 10; i++) ctx.fillRect(Math.round(5 - half + (width * i) / 10), -2, 1, 7);
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(half * sign, 1);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fillStyle = '#350a12';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = edge;
    ctx.fillRect(-1.5, -2.5, 3, 5);
    ctx.restore();
  }
  if (charging || exposed) {
    const progress = clamp(
      charging ? (now - charging.start) / (charging.at - charging.start) : (e.exposed - now) / 3,
      0,
      1,
    );
    ctx.fillStyle = '#200a11';
    ctx.fillRect(-half, 10, half * 2, 5);
    ctx.fillStyle = edge;
    ctx.fillRect(1 - half, 11, progress * (2 * half - 2), 3);
  }
  ctx.restore();
  return { x, y: y - 6, w: 2 * half };
}

export function sitePlate(ctx, site, p, width, height) {
  if (p.x < 0 || p.x > width || p.y < 56 || p.y > height) return;
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));
  ctx.font = 'bold 12px Georgia, serif';
  const ongoing = site.progress > 0 && site.claim != null;
  const name = site.contested
    ? tr('Contested')
    : tr('Resource post') + (ongoing ? ' · ' + Math.floor(100 * site.progress) + '%' : '');
  const half = Math.ceil(ctx.measureText(name).width * 0.5 + 8);
  const color = site.contested ? '#ffb06a' : tones[ongoing ? site.claim : (site.owner ?? 2)];
  ctx.fillStyle = '#0f1317e5';
  ctx.fillRect(-half, -16, half * 2, ongoing ? 25 : 20);
  ctx.strokeStyle = site.contested ? '#ffe794' : '#bd9c60';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5 - half, -15.5, half * 2 - 1, ongoing ? 24 : 19);
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(name, 0, -2);
  if (ongoing) {
    ctx.fillStyle = '#334043';
    ctx.fillRect(4 - half, 2, half * 2 - 8, 3);
    ctx.fillStyle = color;
    ctx.fillRect(4 - half, 2, (half * 2 - 8) * site.progress, 3);
  }
  ctx.restore();
}
