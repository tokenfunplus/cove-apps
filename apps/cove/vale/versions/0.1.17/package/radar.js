import { biome, explored, shroud } from './scouting.js';
import { pathsFor, laneColors } from './battlefield.js';
import { W, H, bridges, camps, shops, riverX, woods, mapId, mapSeed, roads, regions } from './map.js';
import { campDelay, visible } from './engine.js';

const ink = '#111d23';
const team = ['#34d8ff', '#ff5845'];
const trim = ['#bbf9ff', '#ffe0a0'];
const tau = Math.PI * 2;
const markerScale = () =>
  mapId === 'wilds' ? 1.55 : mapId === 'reach' ? 1.32 : mapId === 'vale' ? 1 : 1.15;
const laneTower = (e) => e.kind === 'tower' && e.lane != null;

// The same silhouettes identify strategic sites on the overview and its shortcuts.
export const standardPath =
  'M-1.9 -2.5h.57v.36C-.1 -2.6 1 -1.02 2.46 -1.93L1.36 -.36 2.46 .99C1.16 1.76 -.07 .19 -1.33 .68V2.55H-1.9Z';
export const drakePath =
  'M0 -2.4L.79 -1.46 2.98 -2.57 2.44 -.58 1.21 .29 2.21 .46 1.51 1.23 .72 1.08 .52 2.24 0 2.64 -.52 2.24 -.72 1.08 -1.51 1.23 -2.21 .46 -1.21 .29 -2.44 -.58 -2.98 -2.57 -.79 -1.46Z';
export const postTint = (p) => (p.contested ? '#ff9956' : (team[p.owner] ?? '#ffe094'));
export const drakeTint = (awake) => (awake ? '#ff8450' : '#d4bddc');

function dot(ctx, x, z, r, fill) {
  ctx.beginPath();
  ctx.arc(x, z, r, 0, tau);
  ctx.fillStyle = fill;
  ctx.fill();
}

// Water, paths and elevation stay fixed. Paint this layer once at the
// backing resolution, with the same coordinate system as the battlefield.
function landscape(canvas, match) {
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const ctx = layer.getContext('2d');
  ctx.scale(layer.width / W, layer.height / H);
  const snow = biome(mapId, mapSeed) === 'frost',
    ash = biome(mapId, mapSeed) === 'cinder';
  ctx.fillStyle = snow ? '#aacadd' : ash ? '#bc6633' : '#789052';
  ctx.fillRect(0, 0, W, H);
  for (const [x, z, w, h, color] of regions) {
    ctx.save();
    ctx.translate(x, z);
    ctx.scale(w, h);
    const region = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.13);
    region.addColorStop(0, color);
    region.addColorStop(0.65, color + 'dc');
    region.addColorStop(1, color + '00');
    ctx.fillStyle = region;
    ctx.fillRect(-1.14, -1.14, 2.28, 2.28);
    ctx.restore();
  }
  let seed = 9451;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 750; i++) {
    dot(ctx, random() * W, random() * H, 0.4 + random() * 4.1, i % 2 ? '#335b3c23' : '#e8c26c18');
  }
  const margin = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.61);
  margin.addColorStop(0, '#15303300');
  margin.addColorStop(1, '#0d272dcc');
  ctx.fillStyle = margin;
  ctx.fillRect(0, 0, W, H);
  ctx.lineCap = ctx.lineJoin = 'round';
  function trail(width, x, z, ...rest) {
    ctx.beginPath();
    ctx.moveTo(x, z);
    for (let i = 0; i < rest.length; i += 6) ctx.bezierCurveTo(...rest.slice(i, i + 6));
    ctx.lineWidth = width;
    ctx.stroke();
  }
  // Simplified strokes follow the roads in terrain.js, including the detour
  // around the thicket between the inner camps.
  ctx.strokeStyle = snow ? '#f7f2e9' : ash ? '#ffbc66' : '#e0bf80';
  if (!match?.story && !match?.lanes)
    for (let side = 0; side < 2; side++) {
      ctx.save();
      if (side) {
        ctx.translate(W, H);
        ctx.scale(-1, -1);
      }
      if (roads.length) {
        for (const [weight, ...points] of roads) trail(1.87 * weight, ...points);
      } else {
        trail(1.7, 8, 48, 16, 52, 17, 54, 21, 51, 26, 47, 29, 40, 33, 39, 37, 38, 39, 37, 45, 37);
        trail(1.4, 21, 51, 32, 49, 31, 61, 42, 60, 49, 60, 51, 60, 57, 60);
        trail(1.2, 16, 51, 11, 43, 17, 41, 16, 33, 15, 25, 18, 21, 19, 17);
        trail(1.4, 19, 17, 28, 13, 30, 17, 37, 15, 40, 14, 42, 14, 44, 14);
        trail(1.05, 33, 39, 26, 34, 25, 29, 31, 24, 34, 22, 35, 19, 34, 16);
        trail(1, 16, 34, 24, 33, 23, 41, 28, 44);
      }
      ctx.restore();
    }
  ctx.beginPath();
  for (let z = -1; z <= H + 1; z++) ctx.lineTo(riverX(z), z);
  const river = snow
    ? ['#edf7ff', '#55e5ff', '#257dad', '#0e588c']
    : ash
      ? ['#3b2123', '#dd310d', '#ff731e', '#ffdd64']
      : ['#376a50', '#91d1af', '#378d9b', '#2b7188'];
  for (const [i, width] of [5.9, 4.9, 3.65, 2.1].entries()) {
    const color = river[i];
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  for (const z of bridges) {
    const x = riverX(z);
    ctx.fillStyle = '#533b29';
    ctx.fillRect(x - 3.6, z - 2.25, 7.2, 4.5);
    ctx.fillStyle = z === bridges[0] ? '#c9f4ff' : z === bridges[1] ? '#ffe4ad' : '#edab52';
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 3.5 + i * 1.2, z - 1.53, 1, 3.06);
  }
  if (mapId === 'reach') {
    for (const z of [23, 45, 67, 89]) {
      const x = riverX(z);
      dot(ctx, x, z, 1.84, '#123345');
      dot(ctx, x, z, 1.12, z === 23 ? '#a8f6ff' : z === 89 ? '#9effa5' : '#fff2bd');
    }
  }
  const forest = snow
    ? ['#43758a', '#143a56', '#92ddec']
    : ash
      ? ['#48262d', '#2b202c', '#ed8628']
      : ['#234b39', '#142f2f', '#4b894a'];
  for (const p of woods) dot(ctx, p.x, p.z, 2.3, forest[0]);
  for (const { x, z } of woods) {
    ctx.beginPath();
    ctx.moveTo(x, z - 2.15);
    ctx.lineTo(x + 1.44, z + 1.16);
    ctx.lineTo(x - 1.44, z + 1.16);
    ctx.closePath();
    ctx.fillStyle = forest[1];
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, z - 2.15);
    ctx.lineTo(x, z + 0.51);
    ctx.lineTo(x - 1.44, z + 1.16);
    ctx.fillStyle = forest[2];
    ctx.fill();
  }
  return layer;
}

function badge(ctx, path, fill, outline = ink, width = 0.83) {
  ctx.lineWidth = width;
  ctx.strokeStyle = outline;
  ctx.stroke(path);
  ctx.fillStyle = fill;
  ctx.fill(path);
}

// Always leave unit positions readable on the small map. The paused atlas
// uses its larger scale to show a clock face inside the same progress ring.
function campClock(ctx, site, cycle, g) {
  const left = Math.max(0, cycle.at - g.time);
  const elapsed = Math.max(0, 1 - left / campDelay(site.tier, g));
  ctx.save();
  ctx.translate(site.x, site.z);
  ctx.scale(Math.min(markerScale(), 1.25), Math.min(markerScale(), 1.25));
  dot(ctx, 0, 0, 2.8, ink);
  dot(ctx, 0, 0, 2.45, '#526d7d');
  dot(ctx, 0, 0, 1.9, '#0a2130');
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.5;
  ctx.strokeStyle = cycle.blocked ? '#f1c876' : '#91edf9';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, -tau / 4, tau * (elapsed - 0.25));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -1.12);
  ctx.lineTo(0, 0);
  ctx.lineTo(0.84, 0.43);
  ctx.stroke();
  ctx.restore();
}

export function makeRadar(canvas, match) {
  const backdrop = landscape(canvas, match);
  const trails = pathsFor(match),
    story = !!match?.story;
  const ctx = canvas.getContext('2d');
  const castle = new Path2D(
    'M-2.8 -2.55h1.3v1.35h.8v-1.6H.7v1.6h.8v-1.35h1.3v5.1h-2.1v-1.3a.7 .7 0 0 0-1.4 0v1.3h-2.1Z',
  );
  const standard = new Path2D(standardPath);
  const drake = new Path2D(drakePath);
  const eyes = new Path2D(
    'M-1.4 -1.15L-.28 -.49 -.38 -.05 -1.1 -.45ZM1.4 -1.15L.28 -.49 .38 -.05 1.1 -.45Z',
  );
  const diamond = new Path2D('M0 -2.5L2.4 0 0 2.5 -2.4 0Z');
  const stall = new Path2D('M-2.15 -2.4H2.15L2.96 -.43L2.52 .22V2.36H-2.52V.22L-2.96 -.43Z');
  const awning = new Path2D(
    'M-2.15 -2.4H2.15L2.96 -.43Q2.64 .45 1.73 -.1Q1.18 .54 .58 -.1Q0 .47 -.58 -.1Q-1.18 .54 -1.73 -.1Q-2.64 .45 -2.96 -.43Z',
  );
  const stripes = new Path2D(
    'M-1.3 -2.4H-.43L-.58 -.1Q-1.18 .54 -1.73 -.1ZM1.3 -2.4H.43L.58 -.1Q1.18 .54 1.73 -.1Z',
  );
  const chest = new Path2D('M-1.86 1.48V-.77Q-1.84 -1.5 -1.03 -1.5H1.03Q1.84 -1.5 1.86 -.77V1.48Z');
  const star = new Path2D(
    'M0 -3.1L.91 -.94 3.15 -.72 1.45 .78 1.94 3 0 1.78 -1.94 3 -1.45 .78 -3.15 -.72 -.91 -.94Z',
  );
  ctx.lineJoin = 'round';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 4.3px Arial, sans-serif';

  function icon(e, selected) {
    ctx.save();
    ctx.translate(e.x, e.z);
    ctx.scale(markerScale(), markerScale());
    const color = team[e.team];
    if (e.kind === 'shop') {
      badge(ctx, stall, '#ffe27d', ink, 1.08);
      ctx.fillStyle = '#074347';
      ctx.fillRect(-1.83, 0, 3.66, 1.74);
      badge(ctx, awning, '#33f2cd', ink, 0.46);
      ctx.fillStyle = '#fff39a';
      ctx.fill(stripes);
      ctx.fillRect(-0.45, 0.58, 0.9, 1.45);
    } else if (e.kind === 'loot') {
      badge(ctx, chest, '#ffbb51', ink, 0.88);
      ctx.fillStyle = '#7a342b';
      ctx.fillRect(-1.48, -0.13, 2.96, 0.54);
      ctx.fillStyle = '#fffac0';
      ctx.fillRect(-0.4, -0.33, 0.8, 0.98);
    } else if (laneTower(e)) {
      ctx.scale(0.65, 0.8);
      badge(ctx, castle, color, ink, 1.5);
      badge(ctx, castle, color, trim[e.team], 0.44);
    } else if (e.kind === 'keep') {
      ctx.scale(0.93, 0.93);
      badge(ctx, castle, color, ink, 1.62);
      badge(ctx, castle, color, selected ? 'white' : trim[e.team], 0.54);
    } else if (e.kind === 'hero') {
      ctx.scale(0.9, 0.9);
      badge(ctx, star, color, ink, 1.49);
      badge(ctx, star, color, selected ? 'white' : trim[e.team], selected ? 0.98 : 0.47);
    } else if (e.kind === 'mine') {
      badge(ctx, diamond, '#ffc837', ink, 1);
      ctx.fillStyle = '#fff4a3';
      ctx.fillRect(-0.61, -1.1, 1.01, 1.04);
    } else if (e.speed) {
      const size = e.kind === 'worker' ? 0.87 : 1.16;
      dot(ctx, 0, 0, size + 0.42, selected ? 'white' : ink);
      dot(ctx, 0, 0, size, color);
    } else {
      ctx.fillStyle = selected ? 'white' : ink;
      ctx.fillRect(-1.69, -1.69, 3.38, 3.38);
      ctx.fillStyle = color;
      ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
    }
    ctx.restore();
  }

  function marker(p, boss) {
    const color = boss ? drakeTint(p.id != null) : postTint(p);
    ctx.save();
    ctx.translate(p.x, p.z);
    const scale = markerScale() * (boss ? 1.18 : 1);
    ctx.scale(scale, scale);
    dot(ctx, 0, 0, 3.43, ink);
    dot(ctx, 0, 0, 3.03, color);
    dot(ctx, 0, 0, 2.69, boss ? '#361626' : '#122a34');
    if (boss) {
      badge(ctx, drake, color, ink, 0.34);
      ctx.fillStyle = '#421220';
      ctx.fill(eyes);
    } else {
      badge(ctx, standard, color, ink, 0.3);
      if (p.progress > 0 && p.claim != null) {
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = team[p.claim];
        ctx.beginPath();
        ctx.arc(0, 0, 3.13, -tau / 4, tau * (p.progress - 0.25));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function quest(p, time, escort) {
    ctx.save();
    ctx.translate(p.x, p.z);
    ctx.scale(markerScale(), markerScale());
    const phase = (time % 1.6) / 1.6;
    ctx.strokeStyle = '#ffdc60';
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath();
    ctx.arc(0, 0, 3.8 + phase * 3.1, 0, tau);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.scale(1.4, 1.4);
    badge(ctx, diamond, '#ffdf68', ink, 1.06);
    ctx.scale(0.6, 0.6);
    if (escort) badge(ctx, chest, '#704225', '#4c291a', 0.68);
    else badge(ctx, diamond, '#663207', '#fffab3', 0.5);
    ctx.restore();
  }

  function tracks(paths) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const [lane, path] of paths.entries()) {
      if (!path.length) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].z);
      for (const p of path) ctx.lineTo(p.x, p.z);
      ctx.lineWidth = 2.38;
      ctx.strokeStyle = '#102334b5';
      ctx.stroke();
      ctx.lineWidth = story ? (lane === 0 ? 1.05 : 0.62) : 1.37;
      ctx.strokeStyle = story ? '#ffdb80db' : laneColors[lane];
      ctx.stroke();
    }
    ctx.restore();
  }

  return function draw(g, view, ids) {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    const party = [],
      leaders = [],
      mines = [],
      live = new Set();
    const sight = new Path2D();
    let escort;
    for (const e of g.entities) {
      if (e.hp <= 0) continue;
      if (e.caravan) escort = e;
      if (e.team === 2) {
        if (e.kind === 'mine' && explored(g, e)) mines.push(e);
        if (e.camp != null && explored(g, camps[e.camp])) live.add(e.camp);
        continue;
      }
      if (e.team === 0) {
        const range = e.progress === 1 ? e.sight : 5;
        sight.moveTo(e.x + range, e.z);
        sight.arc(e.x, e.z, range, 0, tau);
      } else if (e.kind === 'keep' ? g.survey && !g.survey.keep : !laneTower(e) && !visible(g, e.x, e.z))
        continue;
      if (e.kind === 'hero' || e.kind === 'keep') leaders.push(e);
      else party.push(e);
    }

    ctx.drawImage(backdrop, 0, 0, W, H);
    ctx.fillStyle = '#0b1b307e';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.clip(sight);
    ctx.drawImage(backdrop, 0, 0, W, H);
    ctx.restore();

    if (g.survey) {
      // Only the surveyor's river chart is public. Forests, resources and towns need line of sight.
      ctx.save();
      ctx.globalAlpha = 0.936;
      ctx.drawImage(shroud(g), 0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (let x = 0; x < W; x += W / 8) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let z = 0; z < H; z += H / 6) {
        ctx.moveTo(0, z);
        ctx.lineTo(W, z);
      }
      ctx.strokeStyle = '#c8c9c21a';
      ctx.lineWidth = 0.25;
      ctx.stroke();
      ctx.beginPath();
      for (let z = 0; z <= H; z += 0.5) ctx.lineTo(riverX(z), z);
      ctx.strokeStyle = '#456c83a6';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.strokeStyle = '#142e45';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      for (const z of bridges) {
        ctx.fillStyle = '#bfac81';
        ctx.fillRect(riverX(z) - 2.5, z - 0.45, 5, 0.9);
      }
      ctx.restore();
    }
    if (trails.length) tracks(trails);
    for (const [line, color] of [
      [1.13, '#12202bc2'],
      [0.62, '#fffbea'],
    ]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.strokeRect(view.x - view.w / 2, view.z - view.h / 2, view.w, view.h);
    }

    for (const e of mines) icon(e, false);
    if (g.campCycles)
      for (const [id, cycle] of Object.entries(g.campCycles))
        if (cycle.at > 0 && camps[id] && explored(g, camps[id])) campClock(ctx, camps[id], cycle, g);
    for (const id of live) {
      const { x, z, tier } = camps[id];
      ctx.save();
      ctx.translate(x, z);
      ctx.scale(Math.min(markerScale(), 1.25), Math.min(markerScale(), 1.25));
      if (g.campCycles?.[id]?.clears) dot(ctx, 0, 0, 3.23, '#91edf9');
      dot(ctx, 0, 0, 2.93, ink);
      dot(ctx, 0, 0, 2.49, ['', '#98eb77', '#ffb055', '#e7a3ff'][tier]);
      ctx.fillStyle = ink;
      ctx.fillText(String(tier), 0, 0.21);
      ctx.restore();
    }
    for (const e of shops) if (explored(g, e)) icon({ kind: 'shop', x: e.x, z: e.z }, false);
    for (const e of g.loot || []) if (visible(g, e.x, e.z)) icon({ kind: 'loot', x: e.x, z: e.z }, false);
    for (const e of party) icon(e, ids.includes(e.id));
    // Only public objectives are global. Nearby armies still use the sight mask.
    if (g.objectives) {
      for (const p of g.objectives.sites) marker(p, false);
      if (!g.story) marker(g.objectives.boss, true);
    }
    if (g.story?.waypoint) quest(g.story.waypoint, g.time, false);
    if (escort) quest(escort, g.time, true);
    // Keep the player's star on top when two heroes overlap in a fight.
    leaders.sort((a, b) => b.team - a.team);
    for (const e of leaders) icon(e, ids.includes(e.id));
  };
}
