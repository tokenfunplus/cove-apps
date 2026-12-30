import { biome } from './scouting.js';
import { buildLandmarks } from './landmarks.js';
import { laneColors } from './battlefield.js';
import * as T from './three.js';
import { merchantStall, lantern } from './merchant-model.js';
import { getAtlas } from './models.js';
import {
  W,
  H,
  starts,
  shops,
  mines,
  woods,
  camps,
  riverX,
  bridges,
  regions,
  roads,
  mapId,
  mapSeed,
} from './map.js';

const tau = 2 * Math.PI;
const frontier = () => biome(mapId, mapSeed) === 'frost' || biome(mapId, mapSeed) === 'cinder';
const climate = () =>
  biome(mapId, mapSeed) === 'frost' ? { RIME: 1 } : biome(mapId, mapSeed) === 'cinder' ? { CINDER: 1 } : {};
const clamp = (n) => Math.min(1, Math.max(0, n));
const besideBridge = (z, margin = 0) => bridges.some((b) => Math.abs(b - z) < 2.7 + margin);
const shore = (z, side) =>
  riverX(z) + side * (2.35 + 0.09 * Math.sin(3 * z + side) + 0.13 * Math.cos(1.32 * z));

export { regions };
function region(x, z, zone) {
  const dx = (x - zone[0]) / zone[2],
    dz = (z - zone[1]) / zone[3];
  return 1 - dx * dx - dz * dz;
}
function autumn(x, z) {
  if (roads.length)
    return Math.max(
      region(x, z, regions[2]),
      region(x, z, regions[3]),
      region(x, z, regions[4]),
      region(x, z, regions[5]),
    );
  if (z > 45) return Math.max(region(x, z, regions[3]), region(x, z, regions[4]));
  if (z < 28) return region(x, z, regions[5]);
  return region(x, z, regions[2]);
}

// Paint the fields once. The two halves share a road network, but the surface
// has continuous noise across the river, from large clearings down to pebbles.
function meadow(scene, random, mode, paths) {
  const pad = 8,
    scale = mapId === 'wilds' ? 17 : mapId === 'reach' ? 19 : frontier() ? 21 : 28;
  const snowfield = biome(mapId, mapSeed) === 'frost',
    badlands = biome(mapId, mapSeed) === 'cinder';
  const paint = document.createElement('canvas');
  const w = (paint.width = (W + 2 * pad) * scale);
  const h = (paint.height = (H + 2 * pad) * scale);
  const ctx = paint.getContext('2d');
  ctx.scale(scale, scale);
  ctx.translate(pad, pad);
  ctx.lineCap = ctx.lineJoin = 'round';

  function blot(x, z, rx, rz, color) {
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.save();
    ctx.translate(x, z);
    ctx.scale(rx, rz);
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const trails = [];
  // Retain one pass of both routes for the gravel and cart-rut detail.
  let pass = 0;
  function path(width, a, b, ...points) {
    if (pass < 2) {
      const coords = [a, b, ...points];
      const route = pass ? coords.map((v, i) => (i % 2 ? H : W) - v) : coords;
      trails.push({ width, route });
    }
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a, b);
    for (let i = 0; i < points.length; i += 6) ctx.bezierCurveTo(...points.slice(i, i + 6));
    ctx.stroke();
  }

  // Build a soft mask. Include the paths to the outer mines and the shortcuts
  // to each camp so the route is legible from the main camera and at high zoom.
  for (const width of [3.25, 2.3, 1.68, 1.14]) {
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    if (paths.length) {
      // Encode straight segments as cubics so gravel follows each actual waypoint.
      paths.forEach((nodes, lane) => {
        const first = nodes[0],
          points = [];
        for (let i = 1; i < nodes.length; i++) {
          const a = nodes[i - 1],
            b = nodes[i];
          points.push(
            (2 * a.x + b.x) / 3,
            (2 * a.z + b.z) / 3,
            (a.x + 2 * b.x) / 3,
            (a.z + 2 * b.z) / 3,
            b.x,
            b.z,
          );
        }
        pass = width === 3.25 ? 0 : 2;
        path(
          width * (mode === 'lanes' ? (lane === 1 ? 1.85 : 1.6) : lane === 0 ? 1.38 : 0.96),
          first.x,
          first.z,
          ...points,
        );
      });
      continue;
    }
    for (let i = 0; i < 2; i++) {
      ctx.save();
      if (i) {
        ctx.translate(W, H);
        ctx.scale(-1, -1);
      }
      if (roads.length) {
        for (const [weight, ...points] of roads) path(width * weight, ...points);
      } else {
        path(width, 10, 49, 16, 52, 17, 54, 21, 51, 26, 47, 29, 40, 33, 39, 37, 38, 39, 37, 45, 37);
        path(width * 0.86, 21, 51, 32, 49, 31, 61, 42, 60, 49, 60, 51, 60, 57, 60);
        path(width * 0.75, 16, 51, 11, 43, 17, 41, 16, 33, 15, 25, 18, 21, 19, 17);
        path(width * 0.9, 19, 17, 28, 13, 30, 17, 37, 15, 40, 14, 42, 14, 44, 14);
        path(width * 0.7, 33, 39, 26, 34, 25, 29, 31, 24, 34, 22, 35, 19, 34, 16);
        path(width * 0.52, 16, 34, 24, 33, 23, 41, 28, 44);
        path(width * 0.48, 20, 52, 20, 55, 19, 56, 22, 58);
      }
      pass++;
      ctx.restore();
    }
  }
  for (const p of [...starts, ...camps, ...(paths.length ? [] : mines)]) {
    const radius = starts.includes(p) ? 6 : p.tier ? 3.2 : 3.5;
    blot(p.x, p.z, radius, radius * 0.9, '#ffffff');
  }
  // Shoppers wear an oval patch of bare earth along the counter.
  for (const p of shops) {
    blot(p.x, p.z + 0.43, 4.2, 3.48, '#ffffff');
    blot(p.x, p.z + 1.3, 3.75, 2.5, '#ffffff');
    ctx.fillStyle = '#fff';
    ctx.fillRect(p.x - 1.61, p.z - 0.83, 3.22, 2.72);
  }
  const pixels = ctx.getImageData(0, 0, w, h);
  const mask = pixels.data;
  const color = ctx.createImageData(w, h);
  const clearing = new Uint8Array(w * h);
  const dst = color.data;
  const rand = Float32Array.from({ length: 65536 }, () => random() - 0.5);
  function noise(x, y) {
    const u = Math.floor(x),
      v = Math.floor(y);
    const i = (u + v * 257) & 65535;
    const a = x - u,
      b = y - v;
    return (
      ((1 - a) * rand[i] + a * rand[(i + 1) & 65535]) * (1 - b) +
      ((1 - a) * rand[(i + 257) & 65535] + a * rand[(i + 258) & 65535]) * b
    );
  }
  const ridges = (z) => 0.4 * Math.cos(3 * z) + 0.6 * Math.sin(1.6 * z);
  for (let j = 0; j < h; j++) {
    const z = j / scale - pad,
      center = riverX(z),
      edge = ridges(z);
    for (let i = 0; i < w; i++) {
      const x = i / scale - pad;
      const index = (j * w + i) * 4;
      const patch = noise(x * 0.173, z * 0.173);
      const tuft = noise(x * 0.64, z * 0.64);
      const brush = noise(x * 2.77, z * 4.2);
      const fleck = rand[(j * 153 + i) & 65535];
      const offsetX = Math.round(scale * (0.94 * tuft + 0.4 * brush + 0.12 * fleck));
      const offsetZ = Math.round(scale * (1.24 * noise(x, z) + 0.67 * brush + 0.12 * fleck));
      const track = mask[index + (offsetX + offsetZ * w) * 4 + 3] || 0;
      const water = Math.abs(x - center) - 2.35;
      const beach = clamp(0.95 - water * 1.1 + edge * 0.16 + brush);
      // A heavily trodden yard spreads between the keep, mine and barracks.
      // Preserve occasional islands of living grass at its ragged outer rim.
      const town = starts[x < W * 0.5 ? 0 : 1];
      const dx = (x - town.x) / 9.25,
        dz = (z - town.z) / 7.05;
      const distance = dx * dx + dz * dz;
      const yard = clamp(
        3.6 * (1.02 - distance + patch * 0.74 + tuft * 0.53 + brush * 0.27 + fleck * 0.12),
      );
      const dirt = clamp(Math.max(track / 220, beach, yard) + (brush + tuft) * 0.22);
      clearing[j * w + i] = dirt * 255;
      const rim = clamp(0.7 - Math.min(x, z, W - x, H - z) * 0.3 + tuft);
      const shade = 1 - rim * 0.53 - clamp(-water * 1.8) * 0.35;
      const warmth = patch * 1.18 + tuft * 0.5;
      const flecks = noise(x * 7.64, z * 8.3);
      const detail = tuft * 11 + brush * 18 + fleck * 15 + flecks * 19;
      const packed = yard * (0.93 - track * 0.0009);
      const stain = packed * (18 - 19 * patch) + 12 * patch;
      // Wind-scoured snow, wet blue-green peat and patches of bronze sedge.
      // Noise breaks up the contours so there is no hard seam at a crossing.
      const breaks = patch * 0.51 + tuft * 0.34 + brush * 0.19 + fleck * 0.08;
      // Snow gives way to polished blue ice on the banks. On the rift,
      // red sediment lies in the same hollows between plates of basalt.
      if (snowfield || badlands) {
        const packedTrack = Math.max(yard * 0.56, dirt * 0.91);
        const outcrop = clamp(
          0.19 + breaks * 2.95 + Math.max(region(x, z, regions[4]), region(x, z, regions[5])) * 0.43,
        );
        const shelf = clamp(0.99 - water * 0.34 + breaks);
        if (snowfield) {
          const flurry = detail * 0.78 + patch * 25 - packedTrack * 76 - outcrop * 55;
          dst[index] = shade * (202 + flurry - shelf * 51 + yard * 16);
          dst[index + 1] = shade * (224 + flurry * 0.9 - shelf * 14);
          dst[index + 2] = shade * (242 + flurry * 0.71 - yard * 16);
        } else {
          const coal = clamp(0.44 + warmth * 1.4 + outcrop * 0.72 + brush * 0.27);
          const slag = (1 - packedTrack) * coal;
          dst[index] = shade * (146 + packedTrack * 55 - slag * 67 + shelf * 41 + detail * 1.4);
          dst[index + 1] = shade * (75 + packedTrack * 46 - slag * 20 - shelf * 26 + detail);
          dst[index + 2] = shade * (50 + packedTrack * 19 + slag * 17 - shelf * 30 + detail * 0.9);
        }
        dst[index + 3] = 255;
        continue;
      }
      const frost =
        z < (mapId === 'reach' ? 46 : mapId === 'wilds' ? 57 : 32)
          ? clamp(0.4 + 2.38 * (region(x, z, regions[0]) + breaks))
          : 0;
      const mire =
        z > (mapId === 'reach' ? 68 : mapId === 'wilds' ? 79 : 44)
          ? clamp(0.34 + 2.3 * (region(x, z, regions[1]) + breaks))
          : 0;
      const copper = clamp((autumn(x, z) + breaks) * 1.65) * clamp(0.62 + warmth * 1.47 + brush * 0.4);
      const snow = frost * (1 - 0.45 * dirt) * clamp(0.85 + tuft * 0.59 + patch * 0.6);
      const turf = 1 - dirt;
      const red =
        (76 + warmth * 44 + copper * 108 - mire * 22) * turf + (179 + tuft * 30 - stain - mire * 39) * dirt;
      const green =
        (123 + warmth * 39 + copper * 5 - mire * 4) * turf + (134 + tuft * 31 - stain - mire * 13) * dirt;
      const blue =
        (57 - warmth * 6 - copper * 18 + mire * 43) * turf +
        (79 + tuft * 26 - stain * 0.45 + mire * 19) * dirt;
      dst[index] = shade * (red + (196 - red) * snow + detail);
      dst[index + 1] = shade * (green + (227 - green) * snow + detail);
      dst[index + 2] = shade * (blue + (246 - blue) * snow + frost * (1 - snow) * 66 + detail);
      dst[index + 3] = 255;
    }
  }
  ctx.putImageData(color, 0, 0);
  for (const p of woods) {
    blot(p.x, p.z, 3.2, 2.8, snowfield ? '#234b75cf' : badlands ? '#3f1922d7' : '#214322ce');
    blot(p.x + 0.82, p.z + 0.52, 2.4, 1.6, snowfield ? '#0a334e91' : badlands ? '#27131fdb' : '#112c22ad');
  }
  function speck(x, z, rx, rz, angle, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(x, z, rx, rz, angle, 0, tau);
    ctx.fill();
  }
  const sands = snowfield
    ? ['#24456738', '#f1f6ff81', '#95bcdf7c']
    : ['#70412740', '#fce2a14b', '#af663d48', '#ffeab35e'];
  const moss = snowfield
    ? ['#effbff9f', '#6189b13f', '#38538423']
    : badlands
      ? ['#2a23353f', '#f399563d', '#531d2344']
      : ['#d5e85d37', '#285e3635', '#fff7a125', '#97c8582f', '#21614938'];
  for (let i = 0; i < (mapId === 'reach' ? 31000 : 19000); i++) {
    const x = random() * W,
      z = random() * H;
    const colors = isRoad(x, z) ? sands : moss;
    const c = colors[Math.floor(random() * colors.length)];
    const size = 0.05 + random() ** 3 * 0.24;
    for (let j = 0; j < 3; j++)
      speck(x + random() * 0.4, z + random() * 0.36, size, size * 0.47, random() - 0.5, c);
  }
  paintTracks(ctx, trails, random);
  if (mode === 'lanes') {
    // Worn stone shoulders and enameled arrows identify the same road on both banks.
    for (const [lane, nodes] of paths.entries()) {
      const trim = laneColors[lane],
        half = lane === 1 ? 2.32 : 1.93;
      let phase = 0;
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1],
          b = nodes[i],
          len = Math.hypot(b.x - a.x, b.z - a.z);
        const angle = Math.atan2(b.z - a.z, b.x - a.x);
        for (let d = 0.25; d < len; d += 0.76) {
          const x = a.x + d * Math.cos(angle),
            z = a.z + d * Math.sin(angle);
          if (Math.abs(x - riverX(z)) < 3.5 || starts.some((p) => Math.hypot(p.x - x, p.z - z) < 5.25))
            continue;
          ctx.save();
          ctx.translate(x, z);
          ctx.rotate(angle);
          for (const side of [-1, 1]) {
            const y = side * half;
            ctx.fillStyle = '#412e24af';
            ctx.fillRect(-0.34, y - 0.14, 0.7, 0.37);
            ctx.fillStyle =
              phase % 5 === 0 ? trim : lane === 1 ? '#99aaba' : lane === 0 ? '#929784' : '#b29573';
            ctx.fillRect(-0.32, y - 0.17, 0.63, 0.28);
            ctx.fillStyle = '#fff6';
            ctx.fillRect(-0.32, y - 0.17, 0.6, 0.06);
          }
          if (phase % 12 === 3) {
            for (const width of [0.23, 0.115]) {
              ctx.strokeStyle = width > 0.12 ? '#251b1795' : trim + 'c8';
              ctx.lineWidth = width;
              ctx.beginPath();
              ctx.moveTo(-0.4, -0.48);
              ctx.lineTo(0.16, 0);
              ctx.lineTo(-0.4, 0.48);
              ctx.stroke();
            }
          }
          phase++;
          ctx.restore();
        }
      }
    }
  }
  if (frontier()) fractures(ctx, isRoad, random);
  else paintGrass(ctx, isRoad, random);
  for (const p of starts) {
    // Shallow gravel indentations on the trodden earth.
    for (let k = 0; k < 130; k++) {
      const a = random() * tau,
        radius = 3 + random() * 5;
      const x = p.x + Math.cos(a) * radius,
        z = p.z + Math.sin(a) * radius * 0.73;
      for (let j = 0; j < 4; j++) {
        const dx = x + random() * 0.46,
          dz = z + random() * 0.33;
        const r = 0.024 + random() ** 2 * 0.083;
        speck(dx + 0.013, dz + 0.029, r, r * 0.64, a, '#64391f71');
        speck(dx, dz, r * 0.92, r * 0.46, a, '#f5ce8e9d');
      }
    }
    // Remnants of a courtyard surrounding the keep.
    for (let n = 0; n < 3; n++) {
      const radius = 2.12 + n * 0.41,
        count = 25 + n * 5;
      for (let i = 0; i < count; i++) {
        if (random() < 0.08 + n * n * 0.124) continue;
        ctx.save();
        ctx.translate(p.x, p.z);
        ctx.rotate(((i + n * 0.7) * tau) / count);
        ctx.translate(radius + 0.15, 0);
        paver(ctx, 0.37, 0.47, random);
        ctx.restore();
      }
    }
  }
  for (const mid of bridges) {
    for (const side of [-1, 1]) {
      // The cobbled approaches weather away into the trail.
      for (let k = 0; k < 4; k++) {
        for (let i = -5; i <= 5; i++) {
          const row = i - (k % 2 ? 0.0 : 0.5);
          if (random() < k * 0.16 + Math.abs(row) * 0.054) continue;
          const x = riverX(mid) + side * (3.7 + k * 0.37);
          const z = mid + row * 0.44;
          ctx.fillStyle = '#554132a8';
          ctx.fillRect(x - 0.18, z - 0.15, 0.36, 0.43);
          ctx.fillStyle = random() < 0.6 ? '#b4a283' : '#ccbb96';
          ctx.fillRect(x - 0.18, z - 0.22, 0.35, 0.41);
        }
      }
    }
  }
  for (const p of camps) {
    // Fragments of an old stone circle remain after the defenders are gone.
    const radius = 2.05 + p.tier * 0.13;
    blot(p.x, p.z, radius, radius, '#56362783');
    ctx.save();
    ctx.translate(p.x, p.z);
    for (let i = 0; i < 28; i++) {
      ctx.rotate(tau / 28);
      if (random() < 0.42) continue;
      const isRune = !(i % 7);
      const x = radius + random() * 0.12;
      const length = isRune ? 0.61 : 0.28 + random() * 0.1;
      ctx.fillStyle = '#50382991';
      ctx.fillRect(x, -0.16, length, 0.41);
      ctx.fillStyle = random() < 0.6 ? '#a1a080' : '#b7ac8e';
      ctx.fillRect(x - 0.05, -0.18, length, 0.36);
      if (isRune) {
        ctx.fillStyle = '#e6ca84';
        ctx.fillRect(x + 0.02, -0.05, 0.4, 0.1);
      }
    }
    ctx.restore();
  }
  function groundWear(x, z) {
    const i = Math.floor((x + pad) * scale);
    const j = Math.floor((z + pad) * scale);
    return clearing[i + w * j] / 255;
  }
  function isRoad(x, z) {
    return groundWear(x, z) > 0.34;
  }
  const floor = new T.Mesh(new T.PlaneGeometry(w / scale, h / scale), meadowMaterial(paint, clearing));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(W / 2, -0.015, H / 2);
  scene.add(floor);
  const background = new T.Mesh(
    new T.PlaneGeometry(W + 120, H + 120),
    new T.MeshBasicMaterial({ color: snowfield ? 0x3f587c : badlands ? 0x39202a : 0x193e37 }),
  );
  background.rotation.x = -Math.PI / 2;
  background.position.set(W / 2, -0.3, H / 2);
  scene.add(background);
  return { isRoad, groundWear, blot, speck };
}

// Branching fissures follow the grain of the shelf. Leave travelled ground
// clear so terrain markings cannot be mistaken for a spell telegraph.
function fractures(ctx, isRoad, random) {
  const snow = biome(mapId, mapSeed) === 'frost';
  const spread = (x, z, angle, n, fork) => {
    for (let i = 0; i < n; i++) {
      const length = 0.22 + random() * 0.52;
      angle += random() * 1.7 - 0.85;
      const u = x + Math.cos(angle) * length,
        v = z + Math.sin(angle) * length;
      if (isRoad(u, v)) break;
      ctx.lineTo(u, v);
      if (fork && i === 2) {
        spread(u, v, angle + 1.2, 3, false);
        ctx.moveTo(u, v);
      }
      x = u;
      z = v;
    }
  };
  for (let i = 0; i < (snow ? 460 : 910); i++) {
    const x = random() * W,
      z = random() * H;
    if (isRoad(x, z)) continue;
    const bank = Math.abs(x - riverX(z)) < 6;
    ctx.beginPath();
    ctx.moveTo(x, z);
    spread(x, z, random() * tau, 5 + random() * 3, true);
    ctx.lineWidth = snow ? 0.071 : 0.11;
    ctx.strokeStyle = snow ? '#34709854' : '#34172c91';
    ctx.stroke();
    ctx.lineWidth = 0.038;
    ctx.strokeStyle = snow ? '#eeffff91' : bank ? '#ffb21fcd' : '#ee85365b';
    ctx.stroke();
  }
}

// One static mesh per district. The orthographic camera can cull the forests
// outside its view without paying a draw call for each stone, blade or trunk.
function scenery(scene, random) {
  const cells = new Map(),
    colors = new Map();
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map: getAtlas() });
  function pigment(hex) {
    if (!colors.has(hex)) {
      const pigment = new T.Color(hex);
      const { r, g, b } = pigment;
      const leaves = g > r * 1.23 && g > b * 0.88 && g < 0.7;
      const timber = !leaves && r > g * 1.52 && g > b * 1.31 && g < 0.37;
      // Tile indices follow the model atlas for timber, leaves and stone.
      const tile = leaves ? 4 : timber ? 3 : 5;
      if (leaves && biome(mapId, mapSeed) === 'frost') pigment.setRGB(g * 0.47, g * 0.9, g * 1.22);
      if (leaves && biome(mapId, mapSeed) === 'cinder') pigment.setRGB(g * 1.5, g * 0.39, g * 0.08);
      pigment.multiplyScalar(leaves ? 2.51 : timber ? 2.26 : 1.98);
      colors.set(hex, { pigment, tile });
    }
    return colors.get(hex);
  }
  function triangle(p, q, r, color, base = 1, tip = 1) {
    const key = Math.floor(p[0] / 20) + Math.floor(p[2] / 20) * 64;
    if (!cells.has(key)) cells.set(key, { points: [], tints: [], uvs: [] });
    const { points, tints, uvs } = cells.get(key);
    points.push(...p, ...q, ...r);
    const {
      pigment: { r: red, g, b },
      tile,
    } = pigment(color);
    // Project the shared leaf, wood or mineral finish onto each facet.
    const flatRock = tile === 5 && q[1] === p[1] && r[1] === p[1];
    const phase = flatRock ? Math.sin(12.72 * p[0] + 7.68 * p[2]) : 0;
    const u = (tile % 4) * 0.25 + 0.125 + phase * 0.019,
      v = (tile >= 4 ? 0.25 : 0.75) + phase * 0.13;
    const scale =
      0.091 /
      Math.max(
        0.8,
        Math.abs(q[0] - p[0]),
        Math.abs(r[0] - p[0]),
        Math.abs(q[2] - p[2]),
        Math.abs(r[2] - p[2]),
      );
    const vertical = 0.19 / Math.max(0.84, Math.abs(q[1] - p[1]), Math.abs(r[1] - p[1]));
    const longPlank = tile === 3 && Math.max(Math.abs(q[2] - p[2]), Math.abs(r[2] - p[2])) > 1.6;
    for (const point of [p, q, r]) {
      const dx = point[0] - p[0],
        dy = point[1] - p[1],
        dz = point[2] - p[2];
      if (flatRock)
        uvs.push(u + (phase < 0 ? -1 : 1) * dx * scale, v + (phase > 0.5 ? -1 : 1) * dz * scale);
      else if (longPlank) uvs.push(u + dx * 0.035, v - dz * scale * 1.78);
      else uvs.push(u + (dx * 0.7 + dz * 0.3) * scale, v + vertical * 0.72 * dy - dz * scale * 0.65);
    }
    tints.push(red * base, g * base, b * base, red * base, g * base, b * base, red * tip, g * tip, b * tip);
  }
  function commit() {
    for (const { points, tints, uvs } of cells.values()) {
      const geom = new T.BufferGeometry();
      geom.setAttribute('position', new T.Float32BufferAttribute(points, 3));
      geom.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
      geom.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
      geom.computeVertexNormals();
      scene.add(new T.Mesh(geom, material));
    }
    cells.clear();
  }
  function column(x, y, z, rx, rz, h, color, { n = 6, taper = 0.7, rough = 0, spin = 0 } = {}) {
    const low = [],
      high = [];
    for (let i = 0; i < n; i++) {
      const angle = spin + (i * tau) / n;
      const shape = 1 + rough * (random() - 0.5);
      const dx = Math.sin(angle) * rx * shape;
      const dz = Math.cos(angle) * rz * shape;
      low.push([x + dx, y, z + dz]);
      high.push([x + dx * taper, y + h * (1 + rough * (random() - 0.5) * 0.62), z + dz * taper]);
    }
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      triangle(low[i], low[next], high[i], color, 0.74, 1.16);
      if (taper > 0) {
        triangle(high[next], high[i], low[next], color, 1.16, 0.74);
        if (i > 0 && i < n - 1) triangle(high[0], high[i], high[next], color, 1.14, 1.14);
      }
    }
  }
  function box(x, y, z, w, h, d, color) {
    column(x, y, z, w * Math.SQRT1_2, d * Math.SQRT1_2, h, color, { n: 4, taper: 1, spin: Math.PI / 4 });
  }
  function rock(x, z, r, color, h = r * 0.78, y = -0.02) {
    column(x, y, z, r, r * 0.85, h, color, { rough: 0.57, n: 5, taper: 0.52, spin: random() });
  }
  return { triangle, column, rock, box, commit };
}

function stream(scene) {
  const points = [],
    cross = [],
    shadows = [],
    indices = [];
  for (let k = 0; k <= (H + 104) * 4; k++) {
    const z = k / 4 - 52;
    points.push(shore(z, -1), -0.004, z, shore(z, 1), -0.004, z);
    cross.push(-1, 1);
    const distance = Math.min(...bridges.map((b) => Math.abs(z - b)));
    const shade = 0.52 + 0.48 * clamp((distance - 2.63) / 0.67);
    shadows.push(shade, shade);
    const i = k * 2;
    if (k) indices.push(i - 2, i, i - 1, i - 1, i, i + 1);
  }
  const bed = new T.BufferGeometry();
  bed.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  bed.setAttribute('lateral', new T.Float32BufferAttribute(cross, 1));
  bed.setAttribute('shade', new T.Float32BufferAttribute(shadows, 1));
  bed.setIndex(indices);
  const water = new T.ShaderMaterial({
    defines: climate(),
    uniforms: { clock: { value: 0 } },
    vertexShader: `
      varying vec2 world;
      varying float across;
      varying float shadow;
      attribute float lateral;
      attribute float shade;
      void main() {
        world = position.xz;
        across = lateral;
        shadow = shade;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec2 world;
      varying float across;
      varying float shadow;
      #if defined(CINDER) || defined(RIME)
      float grain(vec2 p) {
        vec3 q=fract(vec3(p.xyx)*vec3(.127,.159,.141));
        q+=dot(q,q.yzx+21.04);
        return fract((q.x+q.y)*q.z);
      }
      float shoal(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),
                   mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
      }
      #endif
      void main() {
        float x = world.x;
        float z = world.y;
        float t = clock;
        float wave = sin(7.2 * x + 2.5 * z + t) + 0.8 * cos(3.4 * x - 5.5 * z + t * 1.3);
        float depth = abs(across) + 0.053 * wave;
        float ripples = sin(24. * z - t*2.4 + 1.2 * wave + 0.7*sin(x*6.5+z*2.));
        vec3 c = mix(vec3(.012,.147,.25), vec3(.047,.492,.477), smoothstep(.08,1.,depth));
        c += (.5 + .5 * wave) * vec3(.009,.053,.061) + ripples * .009;
        float latitude = z * ${(74 / H).toFixed(5)};
        float ice = 1.-smoothstep(13.,29.,latitude+wave);
        float marsh = smoothstep(45.,61.,latitude+wave);
        c = mix(c,mix(vec3(.015,.093,.24),vec3(.29,.68,.86),depth),ice*.88);
        c = mix(c,mix(vec3(.016,.086,.102),vec3(.13,.37,.227),depth),marsh*.86);
        float current = sin(z*8.-t*2.+wave*1.5+across*8.) + cos(6.*x+z*4.-t*.82);
        c += smoothstep(.82,1.63,current)*vec3(.035,.056,.048);
        float glint = smoothstep(.935,.999,ripples)*smoothstep(.61,1.,cos(x*4.7 + z*4.1 + t*1.9));
        float foam = smoothstep(.946,.986,depth+.021*ripples);
        foam += smoothstep(.51,1.,depth)*smoothstep(1.52,1.94,current)*.66;
        glint *= 1. - smoothstep(.05,.18,fwidth(z));
        #ifdef CINDER
        // Golden channels slide between dark rafts of crust.
        vec2 drift = vec2(x, z - t*.29);
        float clinker = shoal(drift*1.18 + wave*.061) + .38*shoal(drift*4.2);
        float shear = (clinker-.68)*3.2 + .33*sin(4.9*x + wave*.66 + t*.21);
        float crust = smoothstep(.18,.44,shear + .22*current + depth*.48);
        float filigree = shoal(drift*12. + wave*.12);
        vec3 core = mix(vec3(.95,.058,.004),vec3(1.,.72,.07),smoothstep(-1.6,1.7,current - depth));
        c = mix(core,vec3(.078,.019,.024)+.059*filigree,crust*.95);
        c += vec3(.42,.19,.02)*(1.-smoothstep(.01,.23,abs(shear-.21))) + foam*vec3(.63,.15,.01) + (filigree-.5)*vec3(.14,.098,.014);
        gl_FragColor=vec4(c*shadow,1.);
        #else
        #ifdef RIME
        float shelf = abs(across) + .63*(shoal(world*1.44)-.5) + .18*(shoal(world*5.4)-.5);
        float floe = smoothstep(.49,.55,shelf);
        c = mix(vec3(.008,.105,.27),vec3(.032,.58,.81),depth) + .035*current;
        c = mix(c,vec3(.39,.77,.94)+.11*shoal(world*9.),floe*.69);
        c += .24*(1.-smoothstep(.49,.62,shelf))*floe + .08*(shoal(world*1.46 - vec2(0.,t*.58))-.5);
        #endif
        gl_FragColor = vec4(mix(c,vec3(.82,.98,.94),min(.86,.53*glint+.67*foam))*shadow,1.);
        #endif
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(bed, water));
  return (seconds) => {
    water.uniforms.clock.value = seconds;
  };
}

// Cut quartz with a tilted shaft. Adjacent blue and white faces keep the edge
// visible in the open snow and under the darker forest canopy.
function crystal({ triangle }, x, y, z, h, lean = 0) {
  const ring = (i, cap) => {
    const a = (i * tau) / 5 + 0.24;
    const r = h * (cap ? 0.138 : 0.176);
    return [
      x + Math.cos(a) * r + (cap ? lean * 0.74 : 0),
      y + (cap ? h * (0.69 + 0.062 * Math.sin(i * 2)) : 0),
      z + Math.sin(a) * r,
    ];
  };
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5,
      a = ring(i, false),
      b = ring(j, false),
      c = ring(j, true),
      d = ring(i, true);
    const blue = [0x3685b2, 0x52cae3, 0x99dff5, 0x4699c4, 0xaaf5ff][i];
    triangle(a, b, c, blue, 0.54, 1.45);
    triangle(c, d, a, blue, 1.44, 0.6);
    triangle(c, d, [x + lean, y + h, z], i % 2 ? 0x76d9fd : 0xc2f6ff, 1.4, 1.85);
  }
}

function causeway(z, shapes, random) {
  const { column, box, triangle } = shapes;
  const ice = biome(mapId, mapSeed) === 'frost' || (biome(mapId, mapSeed) !== 'cinder' && z === bridges[0]);
  const dark = biome(mapId, mapSeed) === 'cinder';
  const mid = riverX(z);
  const block = dark ? 0x42333b : ice ? 0x637988 : 0x7d7267;
  const trim = dark ? 0xfa7628 : ice ? 0xc4eef0 : 0xe1ad50;
  const slab = dark
    ? [0x745450, 0x83554c, 0x574047, 0x72565b]
    : ice
      ? [0x7894aa, 0x839fae, 0x7394a3, 0x8098af]
      : [0xa19480, 0x918475, 0xbbac91, 0x9c8e7e];
  box(mid, -0.07, z, 7.26, 0.078, 5.48, ice ? 0x3d4c64 : 0x46372b);
  for (let row = -4; row <= 4; row++) {
    for (let i = 0; i < (row % 2 ? 9 : 8); i++) {
      const l = Math.max(-4, i - 4 - (row % 2 ? 0.5 : 0)),
        r = Math.min(4, l + (l === -4 && row % 2 ? 0.5 : 1));
      box(
        mid + (l + r) * 0.45,
        0.009,
        z + row * 0.56,
        (r - l) * 0.9 - 0.018,
        0.025 + random() * 0.014,
        0.548,
        slab[Math.floor(random() * 4)],
      );
    }
  }
  // A sun rose on the old bridge and a six-point seal on the ice crossing.
  const points = ice ? 6 : 8;
  const at = (i, r, h) => [mid + r * Math.cos((i * tau) / points), h, z + r * Math.sin((i * tau) / points)];
  for (const [r, h, c] of [
    [1.39, 0.053, block],
    [1.32, 0.057, trim],
    [1.24, 0.061, ice ? 0x2d5875 : 0x53473c],
  ]) {
    column(mid, 0.048, z, r, r, h - 0.048, c, { n: points * 2, taper: 1 });
  }
  for (let i = 0; i < points; i++) {
    const k = ice || i % 2 === 0 ? 1.52 : 1.02;
    triangle(at(i, k, 0.065), at(i - 0.5, 0.56, 0.065), at(i, 0.28, 0.065), trim, 0.98, 1.2);
    triangle(at(i, 0.28, 0.065), at(i + 0.5, 0.56, 0.065), at(i, k, 0.065), ice ? 0x5cbeda : 0xac7131);
  }
  column(mid, 0.065, z, 0.35, 0.35, 0.01, trim, { n: points, taper: 0.92 });
  for (const sign of [-1, 1]) {
    const at = z + sign * 2.68;
    for (let i = -5; i <= 5; i++) {
      const x = mid + i * 0.66;
      box(x, 0.038, at, 0.65, 0.29, 0.34, block);
      box(x, 0.323, at, 0.66, 0.097, 0.38, ice ? 0xd6eaf4 : 0xb4a589);
      box(x, 0.152, at - sign * 0.174, 0.64, 0.053, 0.031, trim);
    }
    for (let i = -2; i <= 2; i++) {
      const x = mid + i * 1.74,
        end = Math.abs(i) === 2,
        r = end ? 0.445 : 0.296;
      for (const [y, h, size, c] of [
        [0, 0.24, 1.3, block],
        [0.24, 0.46, 1, ice ? 0x425675 : 0x685345],
        [0.7, 0.09, 1.1, trim],
        [0.79, 0.1, 1.24, block],
      ]) {
        column(x, y, at, size * r, size * r, h, c, { n: 4, taper: 0.93, spin: Math.PI / 4 });
      }
      box(x, 0.37, at + r * 0.69, 0.078, 0.245, 0.065, trim);
      if (end && ice) crystal(shapes, x, 0.89, at, 1.18);
      else if (end) {
        column(x, 0.9, at, 0.244, 0.244, 0.29, 0xe1a74a, { n: 6, taper: 1.53 });
        column(x, 1.18, at, 0.313, 0.313, 0.11, 0x494548, { n: 8, taper: 0.9 });
        column(x, 1.28, at, 0.22, 0.22, 0.49, 0xffae30, { n: 6, taper: 0 });
        column(x, 1.3, at + 0.09, 0.139, 0.139, 0.327, 0xfff69f, { n: 5, taper: 0 });
      } else
        column(x, 0.88, at, r, r, 0.17, ice ? 0xd1f2ff : 0xceb380, { n: 4, taper: 0, spin: Math.PI / 4 });
    }
  }
}

// The high silhouettes sit in the channel itself. The walkable ledges
// stay open on both banks, including all bridge approaches.
function channel(field, shapes, random) {
  const { column, rock } = shapes;
  const ice = biome(mapId, mapSeed) === 'frost';
  const basalt = (x, z, h, r) => {
    column(x, 0, z, r, r, h * 0.8, 0x392936, { taper: 0.94 });
    column(x, h * 0.8, z, r * 0.94, r * 0.94, 0.074, 0xff7017, { taper: 1 });
    column(x, h * 0.8 + 0.065, z, r * 0.96, r * 0.96, h * 0.2, 0x5f4748, { taper: 0.88, rough: 0.11 });
  };
  for (let z = 2; z < H - 1; z += 1.13 + random() * 1.2) {
    if (besideBridge(z, 1.8)) continue;
    const side = random() < 0.5 ? -1 : 1;
    const x = shore(z, side) - side * 0.47;
    if (ice) {
      const r = 0.42 + random() * 0.5;
      column(x, 0, z, r, r * 0.7, 0.09, 0x9ad8ec, { n: 7, taper: 0.96, rough: 0.29, spin: random() });
      column(x, 0.08, z, r * 0.87, r * 0.64, 0.06, 0xd6eeff, { n: 6, taper: 0.92 });
      if (random() < 0.62) crystal(shapes, x, 0.05, z, 0.43 + random() * 1.08, -side * 0.26);
    } else {
      for (let i = -1; i <= 1; i++)
        basalt(x + i * 0.42, z + i * 0.17, 0.26 + random() * 0.79, 0.23 + random() * 0.27);
    }
    field.blot(x + side * 0.65, z, 2.55, 1.8, ice ? '#b7f8ffac' : '#ff5f0acc');
  }
  for (const z of mapId === 'wilds'
    ? bridges.slice(1).map((v, i) => (v + bridges[i]) / 2)
    : [8, (16 + H / 2) / 2, (H - 16 + H / 2) / 2, H - 8]) {
    const x = riverX(z);
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8;
      const u = x + Math.cos(a) * 0.91,
        v = z + Math.sin(a) * 0.98;
      if (ice) {
        rock(u, v, 0.61, 0x689bb6, 0.45);
        crystal(shapes, u, 0.2, v, 1.03 + random() * 1.46, 0.6 * Math.cos(a));
      } else basalt(u, v, 0.91 + random() * 1.84, 0.51);
    }
    if (ice) {
      crystal(shapes, x, 0.06, z, 4.64, 0.55);
      crystal(shapes, x - 0.67, 0.04, z + 0.39, 3.41, -0.89);
    } else basalt(x, z, 4.08, 0.68);
  }
  // Broken veins mark the tree line near the starting yards.
  for (const { x, z } of woods) {
    if (random() > 0.26) continue;
    const u = x + 0.81,
      v = z + 0.81;
    if (field.isRoad(u, v)) continue;
    for (let i = -1; i <= 1; i++) {
      const h = (1.28 - 0.58 * Math.abs(i)) * (0.71 + random() * 0.41);
      if (ice) crystal(shapes, u + i * 0.23, 0, v, h, i * 0.31);
      else basalt(u + i * 0.32, v + i * 0.14, h, 0.21);
    }
  }
}

function landscapeDetails(field, shapes, random) {
  if (frontier()) return channel(field, shapes, random);
  if (mapId === 'wilds') {
    for (let z = 1; z < H - 1; z += 0.5 + random() * 1.7) {
      if (besideBridge(z, 2.2)) continue;
      const shoreX = riverX(z) + (random() > 0.5 ? 1 : -1) * (1.55 + random() * 0.85);
      shapes.rock(shoreX, z, 0.18 + random() * 0.39, random() < 0.5 ? 0x7f8877 : 0x575f50, 0.27);
      field.blot(shoreX, z, 1.6, 1.1, '#132d2660');
    }
    return;
  }
  const { column, rock, box, triangle } = shapes;
  function rubble(x, z, height) {
    field.blot(x + 0.21, z + 0.13, 1.34, 0.82, '#201e1fe0');
    const count = Math.ceil(height / 0.31);
    box(x, 0, z, 0.96, 0.13, 0.8, 0x776f64);
    for (let i = 0; i < count; i++) {
      const h = 0.72 - i * 0.039;
      column(x + i * 0.027, 0.12 + i * 0.3, z, h * 0.67, h * 0.64, 0.294, i % 2 ? 0x918f82 : 0x80817a, {
        n: 4,
        spin: 0.68 + i * 0.041,
        taper: 0.98,
        rough: 0.084,
      });
    }
    for (let j = 0; j < 8; j++) {
      const k = random() * tau;
      const u = x + Math.cos(k) * (0.51 + random() * 0.49),
        v = z + Math.sin(k) * (0.39 + random() * 0.27);
      field.blot(u + 0.037, v + 0.13, 0.39, 0.28, '#15221fa8');
      rock(u, v, 0.124 + random() * 0.24, j % 3 ? 0x777672 : 0x98a284);
    }
    for (let j = 0; j < 6; j++)
      rock(
        x - 0.24 + random() * 0.38,
        z + 0.25 + random() * 0.22,
        0.103 + random() * 0.16,
        j % 2 ? 0x77a648 : 0x668342,
        0.13,
        0.19 + j * 0.039,
      );
  }
  // The outer formations scale with the size of the valley.
  const scatter = (points) =>
    mapId === 'reach' ? points.map(([x, z, ...rest]) => [(x * W) / 90, (z * H) / 74, ...rest]) : points;
  // Broken threshold blocks trace the former citadel. Smaller fragments
  // alongside each keep echo the stonework without covering a staging area.
  for (const [x, z, h] of scatter([
    [26.82, 48.55, 0.61],
    [27.94, 48.71, 0.18],
    [25.68, 57.63, 0.34],
    [63, 25.45, 0.6],
    [64.2, 25.52, 0.24],
    [41.1, 32.88, 1.45],
    [40, 32.95, 0.34],
    [39, 33.31, 0.17],
    [50.26, 40.82, 0.58],
    [51.41, 40.71, 1.29],
    [51.63, 32.62, 0.41],
    [29.66, 44.79, 0.54],
    [14.87, 45.17, 0.39],
  ]))
    rubble(x, z, h);
  for (const [x, z] of scatter([
    [36.6, 9.14],
    [51.6, 12.2],
    [45.21, 9.2],
    [38.55, 19],
    [31.91, 12.55],
    [48.7, 19.65],
    [26, 20],
    [52.4, 4],
    [36.52, 3.86],
    [29, 23.1],
  ])) {
    field.blot(x + 0.24, z + 0.12, 1.38, 1.12, '#22486ab5');
    const scale = 0.56 + random() * 0.65,
      lean = random() - 0.5;
    for (let i = -2; i <= 2; i++) {
      const h = (2.03 - 0.55 * Math.abs(i)) * scale * (0.74 + random() * 0.51);
      crystal(shapes, x + i * 0.31, 0, z + (i % 2) * 0.18, h, i * 0.24 + lean);
      rock(x + i * 0.38, z + 0.22 + random() * 0.26, 0.22 + random() * 0.17, i % 2 ? 0x8cc4dd : 0x9caebc);
    }
  }
  // Clusters of mushrooms along the southern bank and at the forest roots.
  for (const [x, z] of scatter([
    [42.56, 56.1],
    [52.99, 63.84],
    [55.3, 56.43],
    [39.88, 61.1],
    [43, 66],
    [31, 62],
    [22, 59.48],
    [12.7, 59.8],
    [52, 69],
    [56.65, 66.81],
    [38, 71],
    [54, 55.25],
    [32, 51.8],
    [61, 58.71],
  ])) {
    const patch = 0.52 + random() * 0.61,
      tilt = random() * tau;
    const cap = random() < 0.56 ? 0xbc3622 : 0xc77326;
    for (let i = -2; i <= 2; i++) {
      const u = x + Math.cos(tilt) * i * 0.32 + (random() - 0.5) * 0.25,
        v = z + Math.sin(tilt) * i * 0.32 + (random() - 0.5) * 0.47;
      const h = (0.67 - 0.18 * Math.abs(i)) * patch * (0.76 + random() * 0.38),
        r = h * 0.64;
      field.blot(u, v + 0.07, r * 1.7, r * 1.36, '#102326db');
      column(u, 0, v, r * 0.33, r * 0.33, h, 0xe3c699, { n: 5 });
      column(u, h * 0.86, v, r, r, h * 0.14, 0xffdc9b, { n: 7, taper: 1 });
      column(u, h, v, r, r, h * 0.51, i % 2 ? 0xe35728 : cap, { n: 7, taper: 0.36 });
      for (let k = 0; k < 3; k++) {
        const a = i + (k * tau) / 3;
        column(
          u + r * 0.635 * Math.cos(a),
          h * 1.232,
          v + r * 0.635 * Math.sin(a),
          r * 0.13,
          r * 0.13,
          h * 0.132,
          0xffefc5,
          { n: 4, taper: 0.69 },
        );
      }
    }
  }
  // The Reach's four monuments sit in the stream, clear of all walkable routes.
  if (mapId === 'reach') {
    for (const z of [23, 45, 67, 89]) {
      const x = riverX(z),
        ice = z === 23,
        fen = z === 89;
      const stone = ice ? 0x798ea7 : fen ? 0x546f57 : 0x706659;
      const trim = ice ? 0xc5e7ff : fen ? 0xb2c473 : 0xe8b753;
      for (let i = 0; i < 17; i++) {
        const a = (i * tau) / 17,
          u = x + Math.cos(a) * 1.22,
          v = z + Math.sin(a) * 1.49;
        rock(u, v, 0.32 + random() * 0.48, i % 2 ? stone : 0x43454a, 0.32 + random() * 0.55);
      }
      column(x, 0, z, 1.43, 1.65, 0.75, stone, { n: 8, rough: 0.13 });
      if (ice) {
        for (let i = -2; i <= 2; i++)
          crystal(shapes, x + i * 0.46, 0.65, z + 0.39 * (i % 2), 5.8 - Math.abs(i) * 1.85, i * 0.48);
        continue;
      }
      // Crowned basalt spires, fractured on one side of the middle crossing.
      const h = fen ? 2.73 : z === 45 ? 4.58 : 3.76;
      for (let i = -1; i <= 1; i++) {
        const a = x + i * 0.98,
          b = z + (i === 0 ? -0.25 : 0.15);
        const height = i === 0 ? h : i === (z === 67 ? -1 : 1) ? h * 0.51 : 0.72;
        const r = i ? 0.43 : 0.77;
        column(a, 0.64, b, r, r, height, stone, { n: 6, taper: 0.63 });
        for (const dy of [0, 0.23, 0.94]) {
          const radius = r * (1.06 - 0.33 * dy);
          column(a, 0.65 + height * dy, b, radius, radius, 0.12, dy === 0.23 ? 0x373538 : trim, {
            n: 6,
            taper: 0.96,
          });
        }
        column(a, 0.64 + height, b, r * 0.66, r * 0.66, r * 1.31, i ? stone : trim, { n: 6, taper: 0 });
        if (i) continue;
        const tint = fen ? 0x89f392 : 0xffce54;
        column(a, 1.37, b, 0.09, r * 0.87, height * 0.65, tint, { n: 4, taper: 0.89 });
        for (const side of [-1, 1]) {
          const v = b + side * 0.6;
          const jewel = [a, 0.58 + height, v + side * 0.14];
          for (let k = 0; k < 4; k++) {
            const point = (j) => [
              a + Math.sin((j * Math.PI) / 2) * 0.28,
              0.58 + height + Math.cos((j * Math.PI) / 2) * 0.58,
              v,
            ];
            triangle(point(k), point(k + 1), jewel, tint, 0.85, 1.75);
          }
        }
      }
    }
  }
  // Shoreline reeds and rushes only grow in the water, clear of the decks.
  for (let z = mapId === 'reach' ? 75 : 51; z < H - 1; z += 0.74) {
    if (besideBridge(z, 0.78)) continue;
    const side = random() < 0.5 ? -1 : 1;
    const bank = shore(z, side);
    for (let j = 0; j < 7; j++) {
      const x = bank - side * random() * 0.48,
        v = z + random() * 0.44;
      const height = 0.25 + random() * 0.71;
      triangle(
        [x - 0.052, 0, v],
        [x + 0.052, 0, v],
        [x + random() * 0.44 - 0.22, height, v - 0.21],
        j % 3 ? 0x94b056 : 0xc4b343,
        0.36,
        1.41,
      );
      if (j % 3 === 0) {
        column(x, 0, v, 0.018, 0.018, height, 0xbeb756, { n: 3 });
        column(x, height, v, 0.052, 0.052, 0.228, 0x8c4324, { n: 5, taper: 0.8 });
      }
    }
  }
}

const timberBridge = (z) =>
  !frontier() && (mapId === 'reach' ? z === bridges[3] || z === bridges[4] : z === bridges[2]);
function bridge(z, shapes, random) {
  if (!timberBridge(z)) return causeway(z, shapes, random);
  const { column, box } = shapes;
  const mid = riverX(z);
  const planks = [0xb57944, 0xc28954, 0xc58f4f, 0xa96b38, 0xb37948];
  box(mid, -0.055, z, 7.22, 0.065, 5.4, 0x472e27);
  for (let i = 0; i < 16; i++) {
    const x = mid + (i - 7.5) * 0.45;
    const length = 5.25 + random() * 0.16;
    const h = 0.033 + random() * 0.02;
    const grain = planks[Math.floor(random() * 5)];
    box(x, 0.01, z, 0.427, h, length, grain);
    for (const sign of [-1, 1]) {
      box(x, 0.01 + h, z + 2.38 * sign, 0.428, 0.002, 0.43, 0x8d542e);
      box(x, 0.01 + h, z + 2.21 * sign, 0.073, 0.012, 0.079, 0x423029);
      box(x + 0.14, 0.01 + h, z + (1.57 + random() * 0.48) * sign, 0.016, 0.004, 0.53, 0xe9ac6a);
      box(x - 0.095, 0.01 + h, z + random() * sign, 0.019, 0.004, 0.3 + random() * 1.1, 0x975833);
    }
  }
  for (const sign of [-1, 1]) {
    const at = z + sign * 2.68;
    box(mid, 0.04, at, 7.48, 0.22, 0.21, 0x814a29);
    box(mid, 0.55, at, 7.18, 0.13, 0.12, 0xc68e55);
    for (let i = -2; i <= 2; i++) {
      const x = mid + i * 1.78;
      const end = Math.abs(i) === 2;
      const h = end ? 1.05 : 0.84;
      column(x, -0.03, at, 0.21, 0.21, h, 0x805037, { taper: 0.9 });
      for (const level of [0.27, 0.42, h - 0.1])
        column(x, level, at, 0.226, 0.226, 0.08, 0x4f4740, { taper: 1 });
      if (end) {
        column(x, 0, at, 0.48, 0.48, 0.48, 0x7d8077, { n: 7 });
        column(x, h - 0.04, at, 0.254, 0.254, 0.113, 0xd8983a, { n: 5, taper: 0.83 });
        column(x, h + 0.06, at, 0.19, 0.19, 0.381, 0xffeb75, { n: 5, taper: 1 });
        column(x, h + 0.44, at, 0.31, 0.31, 0.22, 0x404449, { n: 5, taper: 0.12 });
        for (const s of [-1, 1]) box(x + s * 0.141, h + 0.05, at + 0.103, 0.043, 0.41, 0.047, 0x5a3422);
      }
    }
  }
}

function detail(field, shapes, random) {
  const { isRoad, blot } = field;
  const { triangle, column, rock } = shapes;
  const choose = (list) => list[Math.floor(random() * list.length)];
  const stones =
    biome(mapId, mapSeed) === 'cinder'
      ? [0x463038, 0x685161, 0x753721]
      : [0x827f69, 0xb0ac8c, 0x9c9b86, 0x6b7667];
  const flowers = [0xe9b442, 0xe1dcab, 0x8797df, 0xd89053, 0xe6c767];
  const blades =
    biome(mapId, mapSeed) === 'cinder'
      ? [0xd86b19, 0xfa9e31, 0xa64922]
      : biome(mapId, mapSeed) === 'frost'
        ? [0x92b7d6, 0x6193a5]
        : [0x8cb545, 0x8eb142, 0xbac956, 0x699b43, 0x7abe4b];
  function tuft(x, z, r, color, flower = 0) {
    const count = flower ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const dz = (random() - 0.5) * r;
      const tip = r * (0.68 + random() * 0.74);
      const shift = (i / (count - 1) - 0.5) * r;
      triangle(
        [x + shift * 0.6 - r * 0.14, 0, z],
        [x + shift * 0.6 + r * 0.14, 0, z],
        [x + shift * 1.82, tip, z + dz],
        color,
        0.63,
        1.41,
      );
    }
    if (flower) {
      const a = random() * tau,
        h = r * (1.1 + random() * 0.85);
      const bell = flower === 0x8797df;
      triangle([x - 0.025, 0, z], [x + 0.023, 0, z], [x, h + 0.06, z], 0x628333);
      for (let k = 0; k < 5; k++) {
        const angle = a + (k * tau) / 5;
        const dx = Math.cos(angle) * r * 0.55,
          dz = Math.sin(angle) * r * 0.55;
        const y = bell ? h - 0.062 : h + 0.024;
        triangle(
          [x + dx * 0.77 - dz * 0.47, y, z + dz * 0.77 + dx * 0.47],
          [x + dx * 0.91 + dz * 0.47, y, z + dz * 0.91 - dx * 0.47],
          [x, h, z],
          flower,
          1.44,
          0.74,
        );
      }
      triangle(
        [x - 0.047, h + 0.05, z],
        [x + 0.047, h + 0.05, z],
        [x, h + 0.055, z + 0.069],
        bell ? 0x9cd8ff : 0xffb419,
      );
    }
  }
  for (let i = 0; i < (mapId === 'reach' ? 1860 : 990); i++) {
    const a = random() * W,
      b = random() * H;
    if (Math.abs(a - riverX(b)) < 3.24 || isRoad(a, b)) continue;
    if (Math.abs(a - riverX(b)) < 5 && besideBridge(b, 0.73)) continue;
    const seed = random();
    const cold = region(a, b, regions[0]) > 0;
    const color = cold
      ? choose([0x729aa7, 0xa7cae5])
      : autumn(a, b) > 0.06
        ? choose([0xd89239, 0xc86a22, 0xddaf43])
        : choose(blades);
    const bloom = seed > 0.84 ? (cold ? 0xc2f1ff : choose(flowers)) : 0;
    const amount = bloom ? 6 : 4;
    for (let j = 0; j < amount; j++) {
      const x = a + (random() - 0.5) * 1.37,
        z = b + (random() - 0.5) * 0.92;
      if (isRoad(x, z)) continue;
      const size = random() * 0.17 + 0.13;
      tuft(x, z, size, color, random() > 0.29 ? bloom : 0);
      if (bloom) field.speck(x + 0.04, z + 0.04, size * 0.73, size * 0.53, 0.4, '#112b2742');
      if (seed < 0.15) {
        rock(x + 0.18, z + 0.11, size, choose(stones));
        blot(x + 0.22, z + 0.14, size * 1.7, size * 1.3, '#2a3e30a6');
      }
    }
  }
  for (const sign of [-1, 1]) {
    for (let z = -5; z < H + 5; z += 0.31) {
      if (besideBridge(z, 0.46)) continue;
      const at = shore(z, sign);
      const radius = 0.12 + random() ** 2 * 0.41;
      const ice = region(at, z, regions[0]) > 0;
      rock(at, z, radius, ice ? choose([0xaccfda, 0x758c9e, 0x6080a2]) : choose(stones));
      if (biome(mapId, mapSeed) === 'cinder') continue;
      if (ice) {
        if (random() < 0.28) rock(at + sign * 0.26, z, 0.35 + random() * 0.31, 0xd8ecf7, 0.17);
        continue;
      }
      if (random() < 0.2) {
        for (let i = 0; i < 4; i++)
          tuft(
            at + sign * (0.25 + random() * 0.24),
            z + random() * 0.46,
            0.2 + random() * 0.43,
            choose(blades),
          );
      } else if (random() < 0.21) {
        for (let i = 0; i < 5; i++) {
          const x = at - sign * (0.17 + random() * 0.63);
          column(x, 0, z + random() * 0.72, 0.14, 0.14, 0.022, 0x86bc52, { n: 7, taper: 1 });
        }
      }
    }
  }
  function fern(x, z, size) {
    blot(x + 0.1, z + 0.1, size * 1.5, size * 1.1, '#0b332a9e');
    const base = [x, 0.013, z];
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.4 + random() * 0.34,
        r = size * (1 - i * 0.047);
      const dx = Math.sin(angle) * r,
        dz = Math.cos(angle) * r;
      const h = r * (0.48 + i * 0.08);
      const spine = [x + dx * 0.51, h, z + dz * 0.51],
        tip = [x + dx, h * 0.72, z + dz];
      const a = [x + dx * 0.54 + dz * 0.14, h * 0.72, z + dz * 0.54 - dx * 0.14];
      const b = [x + dx * 0.54 - dz * 0.14, h * 0.72, z + dz * 0.54 + dx * 0.14];
      const c = i < 3 ? 0x457e33 : 0x70af3d;
      triangle(base, a, spine, c, 0.52, 1.38);
      triangle(b, base, spine, c, 0.63, 1.51);
      triangle(a, spine, tip, c, 1.11, 1.65);
      triangle(spine, b, tip, c, 1.21, 1.8);
    }
  }
  for (const p of woods) {
    for (let i = 0; i < 8; i++) {
      const a = random() * tau;
      const x = p.x + Math.cos(a) * 1.28,
        z = p.z + Math.sin(a) * 1.14;
      if (i % 2 === 0) fern(x, z, 0.42 + random() * 0.39);
      else
        rock(x, z, 0.18 + random() * 0.26, choose([0x4b7c36, 0x408448, 0x67993f]), 0.19 + random() * 0.18);
    }
  }
  for (let k = 0; k < 174; k++) {
    const x = random() * W,
      z = random() * H;
    if (
      isRoad(x, z) ||
      Math.abs(x - riverX(z)) < 2.55 ||
      (Math.abs(x - riverX(z)) < 5.4 && besideBridge(z, 0.56))
    )
      continue;
    fern(x, z, 0.38 + random() * 0.29);
  }
  for (const start of starts) {
    const s = start.x < W / 2 ? 1 : -1;
    for (const [dx, dz] of [
      [7.08, -6.32],
      [-9.7, -2.1],
    ]) {
      const x = start.x + dx * s,
        z = start.z + dz * s;
      fern(x - 0.41, z + 0.16, 0.59);
      fern(x + 0.35, z + 0.29, 0.41);
      const bloom = choose(flowers);
      for (let j = 0; j < 11; j++)
        tuft(
          x - 0.97 + random() * 1.86,
          z + 0.26 + random() * 0.53,
          0.15 + random() * 0.16,
          choose(blades),
          j % 3 ? bloom : 0,
        );
    }
  }
}

function rim(field, shapes, random) {
  const { column, rock } = shapes;
  const winter = [0x315568, 0x678998, 0xc2e2f2];
  const fir = [0x175247, 0x197350, 0x409349];
  const juniper = [0x2c6341, 0x52963b, 0x8fbb46];
  const gold = [0x8d6130, 0xc4892c, 0xf0b538];
  const deepFir = [0x143842, 0x164b46, 0x22625a];
  const deepJuniper = [0x18473b, 0x225342, 0x347253];
  function tree(x, z, y, size, near) {
    const t = random();
    const tones =
      biome(mapId, mapSeed) === 'cinder'
        ? near
          ? [0x612827, 0xa34016, 0xdb7421]
          : [0x231824, 0x52212a, 0x8b3521]
        : biome(mapId, mapSeed) === 'frost'
          ? winter
          : region(x, z, regions[0]) > -0.2
            ? winter
            : near
              ? t < 0.69
                ? fir
                : t < 0.94
                  ? juniper
                  : gold
              : t < 0.55
                ? deepFir
                : deepJuniper;
    if (near) {
      column(x, y, z, size * 0.057, size * 0.057, size * 0.56, 0x653925, { n: 5 });
      field.blot(x + 0.47, z + 0.43, 2.12, 1.38, '#0d22278f');
    }
    for (let k = near ? 0 : 1; k < 3; k++) {
      const r = size * (0.396 - k * 0.074);
      column(x, y + size * (k * 0.181 + 0.148), z, r, r, size * (0.52 - k * 0.022), tones[k], {
        n: near ? 7 : 5,
        taper: 0,
        rough: 0.23,
        spin: random(),
      });
    }
  }
  for (const axis of [0, 1]) {
    const length = axis ? H : W;
    for (const sign of [-1, 1]) {
      const offset = sign === 1 ? (axis ? W : H) : 0;
      function plant(i, d, layer) {
        const x = axis ? offset + d * sign : i;
        const z = axis ? i : offset + d * sign;
        if (Math.abs(x - riverX(z)) < 3) return;
        const ridge = 0.38 + 1.47 * (1 + Math.sin(i * 0.21 + sign)) * 0.5 + random() * 1.32;
        const size = 1.35 + random() * 0.81 + layer * 0.63;
        if (layer < 2) {
          // Keep the near rim below the line of sight to the last playable row.
          const south = !axis && sign === 1;
          const height = south ? Math.min(ridge * (layer + 1), d * 0.52) : ridge * (layer + 1);
          rock(x, z, size, random() < 0.43 ? 0x586964 : 0x667269, height);
          rock(x, z, size * 0.63, 0x487340, 0.32, height - 0.24);
          if (random() > 0.22) {
            const span = 2.3 + random() * 2.15;
            tree(x, z, height - 0.38, south ? Math.min(span, d * 0.64) : span, true);
          }
        } else {
          tree(x, z, -1, Math.min(d, 5 + random() * 3 + layer * 0.82), false);
        }
      }
      for (let k = 0; k < 7; k++) {
        const spacing = k < 2 ? 1.86 : 2.8 + 0.35 * k;
        const dist = [1.86, 4.36, 7.72, 11.37, 15.9, 21.1, 27][k];
        for (let i = -dist; i < length + dist; i += spacing)
          plant(i + random() * 1.15, dist + random() * 0.96, k);
      }
    }
  }
}

// A single depth-tested particle pass. Snow drifts down in the highlands,
// leaves tumble over the ruins and insects hover over the marsh at night.
function weather(scene, random, wind) {
  const points = [],
    kinds = [];
  if (frontier()) {
    const snow = biome(mapId, mapSeed) === 'frost';
    for (let n = 0; n < (snow ? 1730 : 815); n++) {
      const z = random() * H;
      const x = snow || n % 3 ? random() * W : riverX(z) + (random() - 0.5) * 6;
      points.push(x, random() * 4.5, z);
      kinds.push(snow ? 0 : 1);
    }
  } else
    for (const [kind, count] of [
      [0, 355],
      [1, 58],
      [2, 138],
    ]) {
      const [x, z, rx, rz] = regions[kind === 0 ? 0 : kind === 1 ? 2 : 1];
      for (let n = 0; n < (mapId === 'reach' ? 2 * count : count); n++) {
        const a = random() * tau,
          r = Math.sqrt(random());
        points.push(x + Math.cos(a) * r * rx, random() * 4.5, z + Math.sin(a) * r * rz);
        kinds.push(kind);
      }
    }
  for (const [i, z] of bridges.entries()) {
    for (const sign of [-1, 1])
      for (const side of [-1, 1]) {
        points.push(
          riverX(z) + side * (timberBridge(z) ? 3.56 : 3.48),
          timberBridge(z) ? 1.29 : 1.57,
          z + 2.68 * sign,
        );
        kinds.push(
          biome(mapId, mapSeed) === 'frost' || (i === 0 && biome(mapId, mapSeed) !== 'cinder') ? 3 : 4,
        );
      }
  }
  if (mapId === 'reach') {
    for (const [z, h] of [
      [23, 5.5],
      [45, 5.16],
      [67, 4.34],
      [89, 3.31],
    ]) {
      points.push(riverX(z), h, z + 0.51);
      kinds.push(z === 23 ? 3 : z === 89 ? 5 : 4);
    }
  }
  for (const { x, z } of shops) {
    points.push(x + lantern[0], lantern[1], z + lantern[2] + 0.25);
    kinds.push(4);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('kind', new T.Float32BufferAttribute(kinds, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { wind },
    defines: climate(),
    vertexShader: `
      uniform float wind;
      attribute float kind;
      varying vec4 pigment;
      varying float shape;
      void main() {
        vec3 p=position;
        float seed=dot(p.xz,vec2(57.17,11.38));
        float speed=wind*(.77+.19*sin(seed));
        float size;
        shape=kind;
        if(kind < 1.5) {
          #ifdef CINDER
          float h=fract(p.y*.22+speed*.24);
          #else
          float h=fract(p.y*.22-speed*.25);
          #endif
          p.y=h*4.5;
          p.x+=1.8*(1.-h)+.4*sin(speed*2.+seed);
          p.z+=.56*sin(seed+speed);
          pigment=kind<.5 ? vec4(.95,.99,1.,.86) : vec4(1.,.65,.12,.84);
          size=kind<.5 ? .074+.026*sin(seed) : .17;
          #ifdef CINDER
          pigment=vec4(1.,.58+.26*sin(seed+speed*5.),.09,.9);
          size=.13+.057*cos(seed);
          #endif
          pigment.a*=smoothstep(0.,.16,min(h,1.-h));
        } else if (kind<2.5) {
          p.y=.61+.33*sin(seed+speed*1.2);
          p.x+=.62*sin(speed+seed);
          p.z+=.43*sin(speed*1.43+seed);
          pigment=vec4(.77,1.,.3,.51+.43*sin(speed*3.+seed));
          size=.29;
        } else {
          float flicker=sin(wind*8.+seed)+sin(wind*13.+seed);
          p.y+=.032*flicker;
          size=1.61+.065*flicker;
          pigment=kind>4.5 ? vec4(.42,1.,.45,.6) : kind<3.5 ? vec4(.32,.96,1.,.47):vec4(1.,.69,.12,.51);
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(size*projectionMatrix[1][1]*350.,1.45,156.);
      }`,
    fragmentShader: `
      varying vec4 pigment;
      varying float shape;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        if(shape>.5 && shape<1.5) q.y=(q.y+.58*q.x)*2.6;
        float r=length(q);
        float glow=pow(max(0.,1.-r),2.);
        float opacity=shape<1.5 ? 1.-smoothstep(.46,1.,r) : glow;
        gl_FragColor=vec4(mix(pigment.rgb,vec3(1.),glow*.7),pigment.a*opacity);
      }`,
  });
  scene.add(new T.Points(geo, material));
}

export function makeTerrain(scene, mode = 'classic', paths = []) {
  let seed = 192718 ^ mapSeed;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const field = meadow(scene, random, mode, paths);
  const shapes = scenery(scene, random);
  detail(field, shapes, random);
  wayside(field, shapes, random);
  rim(field, shapes, random);
  for (const z of bridges) bridge(z, shapes, random);
  landscapeDetails(field, shapes, random);
  shapes.commit();
  const landmarks = buildLandmarks(scene, mode, mapId, paths);
  const flow = stream(scene);
  const wind = meadowFringe(scene, field, random);
  weather(scene, random, wind);
  return (time) => {
    landmarks?.(time);
    flow(time);
    wind.value = time;
  };
}

// Use the slope of the wear mask to grow a broken fringe out over the dirt.
// Batch by district so offscreen grass can be culled. The wind is a single
// uniform shared by every blade, with no per-frame changes to the geometry.
function meadowFringe(scene, field, random) {
  const { groundWear, speck, blot } = field;
  const spans = bridges.map((z) => ({ x: riverX(z), z }));
  const plots = new Map();
  const step = roads.length ? 0.21 : 0.17;
  for (let j = 0; j < H; j += step) {
    for (let i = 0; i < W; i += step) {
      const x = i + random() * step,
        z = j + random() * step;
      const wear = groundWear(x, z);
      const bank = Math.abs(x - riverX(z));
      if (wear > 0.68 || bank < 2.78) continue;
      if (bank < 5.5 && spans.some((p) => Math.abs(x - p.x) < 3.9 && Math.abs(z - p.z) < 2.9)) continue;
      const dx = groundWear(x + 0.19, z) - groundWear(x - 0.19, z);
      const dz = groundWear(x, z + 0.19) - groundWear(x, z - 0.19);
      const slope = Math.abs(dx) + Math.abs(dz);
      const clump =
        Math.sin(x * 1.86 + z * 0.74) + Math.sin(z * 3.13 - x * 2.42) + Math.sin(x * 1.25 - z * 4.2);
      const edge = slope > 0.19 || wear > 0.17;
      if (random() > (edge ? 0.73 + clump * 0.16 : 0.008 + Math.max(0, clump - 1) * 0.15)) continue;
      const frost = region(x, z, regions[0]) > -0.02;
      const fen = region(x, z, regions[1]) > 0;
      const amber = biome(mapId, mapSeed) === 'cinder' || autumn(x, z) > 0.13;
      if (frost && clump < 0.47) continue;
      const district = Math.floor(x / 17) + Math.ceil(W / 17) * Math.floor(z / 17);
      if (!plots.has(district)) plots.set(district, { vertices: [], shades: [] });
      const { vertices, shades } = plots.get(district);
      const direction = edge ? Math.atan2(dz, dx) : clump * 0.74;
      const size = 0.082 + random() * 0.093 + (edge ? 0.045 : 0);
      const value = 90 + random() * 35 + clump * 6 + (edge ? 18 : 0);
      const straw = random() * 18 + wear * 25;
      speck(x, z, size * 0.92, size * 0.46, direction, '#18250e59');
      const count = edge ? 5 : 3;
      for (let s = 0; s < count; s++) {
        const angle = direction + (s - (count - 1) / 2) * 0.58 + random() * 0.39;
        const length = size * (0.71 + random() * 0.96);
        const width = 0.017 + random() * 0.023;
        const ox = Math.cos(angle),
          oz = Math.sin(angle);
        const bx = x + (random() - 0.5) * 0.14,
          bz = z + (random() - 0.5) * 0.12;
        const tip = value + random() * 28;
        vertices.push(
          bx - oz * width,
          0.009,
          bz + ox * width,
          bx + oz * width,
          0.009,
          bz - ox * width,
          bx + ox * length,
          size * (0.54 + random() * 0.84),
          bz + oz * length,
        );
        if (frost) shades.push(51, 72, 107, 66, 94, 122, tip * 0.82, tip * 1.02, tip * 1.12);
        else if (amber) shades.push(69, 44, 15, 98, 69, 22, tip * 1.12, tip * 0.87, tip * 0.34);
        else if (fen) shades.push(19, 39, 30, 33, 67, 56, tip * 0.48, tip * 0.92, tip * 0.69);
        else shades.push(31, 51, 19, 46, 72, 28, tip * 0.59 + straw, tip, tip * 0.41);
      }
    }
  }
  // New shoots between wheel tracks, thinning out toward the keep.
  for (const p of starts) {
    const sign = p.x < W / 2 ? 1 : -1;
    for (const [dx, dz, span, slope] of [
      [-4.9, 3.55, 1.85, 0.42],
      [1.8, -4.51, 1.46, -0.36],
      [2.1, 5.2, 1.16, -0.7],
      [-7.54, -0.28, 0.84, -1.4],
    ]) {
      for (let k = 0; k < 360 * span; k++) {
        const u = (random() + random() - 1) * span;
        const v = (random() + random() - 1) * 0.67 + Math.sin(u * 3.2) * 0.17;
        const x = p.x + sign * (dx + Math.cos(slope) * u - Math.sin(slope) * v);
        const z = p.z + sign * (dz + Math.sin(slope) * u + Math.cos(slope) * v);
        const length = 0.03 + random() * 0.066;
        const angle = random() * 1.75 + 0.55;
        speck(x, z + 0.04, length, 0.032, angle, '#4e391d8e');
        speck(
          x,
          z,
          length,
          0.028,
          angle,
          biome(mapId, mapSeed) === 'frost'
            ? '#b5e1f39f'
            : biome(mapId, mapSeed) === 'cinder'
              ? '#c7712980'
              : random() < 0.56
                ? '#497025bf'
                : '#86aa3fb6',
        );
      }
    }
  }
  // Scattered needles and fallen leaves over cool pockets of forest soil.
  for (const p of woods) {
    for (let k = 0; k < 10; k++) {
      const a = random() * tau,
        r = 0.74 + random() * 1.38;
      const x = p.x + Math.cos(a) * r,
        z = p.z + Math.sin(a) * r;
      blot(x, z, 0.51, 0.37, '#2a271357');
      for (let i = 0; i < 7; i++) {
        const u = x + random() * 0.5 - 0.25,
          v = z + random() * 0.4 - 0.2;
        const length = 0.044 + random() * 0.063,
          angle = random() * tau;
        speck(u, v + 0.028, length, 0.033, angle, '#141c0c9c');
        speck(u, v, length, 0.028, angle, random() < 0.63 ? '#bca34e80' : '#d68c4182');
      }
    }
  }
  const wind = { value: 0 };
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { wind },
    vertexShader: `
      uniform float wind;
      attribute vec3 tint;
      varying vec3 shade;
      void main(){
        vec3 p=position;
        float wave=sin(p.x*1.44+p.z*.68-wind*1.95)+.38*sin(p.z*2.7-wind*3.4);
        p.x+=p.y*.19*wave;
        shade=tint*(1.+wave*p.y*.18);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 shade;
      void main(){
        gl_FragColor=vec4(shade,1.);
      }`,
  });
  for (const { vertices, shades } of plots.values()) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('tint', new T.Uint8BufferAttribute(shades, 3, true));
    scene.add(new T.Mesh(geometry, material));
  }
  return wind;
}

// Weathered sandstone blocks with chipped corners and a sun-facing bevel.
function paver(ctx, w, h, random) {
  const stone = ['#b6a488', '#b89c79', '#cab28b', '#a18969', '#d5b083'][Math.floor(random() * 5)];
  const corner = 0.12 + random() * 0.24;
  function face(y, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-0.5 * w, (-0.5 + corner) * h + y);
    ctx.lineTo((-0.5 + corner) * w, -0.5 * h + y);
    ctx.lineTo(0.35 * w, -0.5 * h + y);
    ctx.lineTo(0.5 * w, -0.34 * h + y);
    ctx.lineTo(0.46 * w, 0.33 * h + y);
    ctx.lineTo(0.3 * w, 0.5 * h + y);
    ctx.lineTo(-0.36 * w, 0.45 * h + y);
    ctx.lineTo(-0.49 * w, 0.28 * h + y);
    ctx.fill();
  }
  face(0.06, '#513930a2');
  face(-0.042, '#e4ce9f');
  face(0, stone);
}

function paintTracks(ctx, trails, random) {
  // Sample each curve in the direction of travel, then use its normal to
  // place worn tracks, intermittent flagstones and a broken gravel shoulder.
  for (const { width, route } of trails) {
    const points = [];
    let dist = 0;
    for (let j = 0; j + 7 < route.length; j += 6) {
      const [a, b, c, d, e, f, g, h] = route.slice(j, j + 8);
      for (let k = 0; k < 120; k++) {
        const t = k / 120,
          u = 1 - t;
        const x = u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * e + t * t * t * g;
        const z = u * u * u * b + 3 * u * u * t * d + 3 * u * t * t * f + t * t * t * h;
        const angle = Math.atan2(
          (d - b) * u * u + 2 * (f - d) * t * u + (h - f) * t * t,
          (c - a) * u * u + 2 * (e - c) * t * u + (g - e) * t * t,
        );
        if (points.length) {
          const last = points[points.length - 1];
          dist += Math.hypot(last.x - x, last.z - z);
        }
        points.push({ x, z, dist, angle });
      }
    }
    for (const side of [-1, 1]) {
      if (width >= 2.25) {
        ctx.save();
        ctx.setLineDash([1.71, 0.16, 1.1, 0.62, 3.6, 0.29, 0.74, 0.36]);
        for (const [offset, weight, color] of [
          [0, 0.24, '#6e3c2214'],
          [0.08, 0.045, '#ffe5a960'],
          [0, 0.091, '#62351f44'],
        ]) {
          ctx.beginPath();
          for (const { x, z, angle, dist } of points) {
            const at = side * (width * 0.147 + 0.036 * Math.sin(dist * 2.9) + offset);
            ctx.lineTo(x - at * Math.sin(angle), z + at * Math.cos(angle));
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = weight;
          ctx.stroke();
        }
        ctx.restore();
      }
      let at = 0;
      for (const { x, z, angle, dist } of points) {
        if (dist < at) continue;
        at = dist + 0.11 + 0.34 * random();
        const lane = side * (width * (0.32 + 0.16 * random()) + random() * 0.32);
        ctx.save();
        ctx.translate(x - lane * Math.sin(angle), z + lane * Math.cos(angle));
        ctx.rotate(angle);
        const r = 0.026 + random() ** 3 * 0.11;
        ctx.fillStyle = '#5b38256a';
        ctx.fillRect(-r, 0, r * 2, r * 1.32);
        ctx.fillStyle = '#efd29d92';
        ctx.fillRect(-r, -r * 0.49, r * 1.88, r * 0.85);
        ctx.restore();
      }
    }
    let next = 0.3;
    const phase = random() * tau;
    for (const { x, z, angle, dist } of points) {
      if (dist < next) continue;
      next = dist + 0.32;
      const strength = Math.sin(dist * 0.94 + phase) * 0.32 + 0.32;
      for (let i = -1; i <= 1; i++) {
        if (random() > strength) continue;
        ctx.save();
        ctx.translate(x, z);
        ctx.rotate(angle);
        ctx.translate((i === 0 ? 0.13 : 0) + random() * 0.08, i * 0.38 + random() * 0.08);
        ctx.rotate((random() - 0.5) * 0.47);
        ctx.globalAlpha = 0.46 + random() * 0.47;
        paver(ctx, 0.22 + random() * 0.12, 0.2 + random() * 0.17, random);
        ctx.restore();
      }
    }
  }
}

function paintGrass(ctx, isRoad, random) {
  // Batch fine brush marks by pigment. Their shared lean gives each patch
  // a little movement without extra transparent meshes or per-frame work.
  for (const hue of ['#213f3783', '#d5d95c68', '#d8e18168', '#21573887', '#497724ab']) {
    ctx.fillStyle = hue;
    for (let k = 0; k < 10; k++) {
      ctx.beginPath();
      for (let n = 0; n < 320; n++) {
        const a = random() * W,
          b = random() * H;
        if (isRoad(a, b)) continue;
        const lean = (random() - 0.5) * 0.21;
        const count = 4 + Math.floor(random() * 8);
        for (let j = 0; j < count; j++) {
          const x = a + random() * 0.75,
            z = b + random() * 0.49;
          const size = 0.04 + random() * 0.125;
          ctx.moveTo(x - size * 0.24, z);
          ctx.lineTo(x + lean + (random() - 0.5) * 0.18, z - size);
          ctx.lineTo(x + size * 0.24, z);
        }
      }
      ctx.fill();
    }
  }
}

// Timberwork is built along arbitrary axes so wagon wheels, snapped limbs
// and sloping rails can all share the same static geometry batches.
function wayside(field, shapes, random) {
  const { triangle, box, column, rock } = shapes;
  const { blot, speck } = field;
  const iron = 0x41414a,
    brass = 0xd79a3f,
    pale = 0xffdc74,
    oak = 0x87502d,
    bark = 0x56301e;
  function timber(a, b, r, c, end = r, n = 6) {
    const direction = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const up = Math.abs(direction.y) > 0.98 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
    const side = up.cross(direction).normalize();
    const crown = direction.clone().cross(side);
    let p, q;
    for (let i = 0; i <= n; i++) {
      const angle = (tau * i) / n,
        sa = Math.sin(angle),
        ca = Math.cos(angle);
      const dx = side.x * ca + crown.x * sa,
        dy = side.y * ca + crown.y * sa,
        dz = side.z * ca + crown.z * sa;
      const nextP = [a[0] + r * dx, a[1] + r * dy, a[2] + r * dz];
      const nextQ = [b[0] + end * dx, b[1] + end * dy, b[2] + end * dz];
      if (i) {
        triangle(p, nextP, q, c, 0.82, 1.06);
        triangle(q, nextP, nextQ, c, 1, 1.14);
        triangle(q, nextQ, b, c, 1, 1);
        triangle(nextP, p, a, c, 0.8, 0.8);
      }
      p = nextP;
      q = nextQ;
    }
  }
  function quad(a, b, c, d, color, shade = 1) {
    triangle(a, b, d, color, shade, shade * 1.13);
    triangle(d, b, c, color, shade, shade * 1.13);
  }
  function marker(x, z, coat) {
    blot(x + 0.22, z + 0.18, 1.25, 0.78, '#15281de0');
    speck(x + 0.38, z + 0.27, 0.84, 0.12, 0.57, '#0c161745');
    for (const [y, r, h, c] of [
      [0, 0.43, 0.18, 0x635b53],
      [0.18, 0.35, 0.21, 0x8f8472],
      [0.39, 0.38, 0.09, 0xb5a78a],
    ])
      column(x, y, z, r, r, h, c, { n: 4, taper: 0.94, spin: 0.78 });
    column(x, 0.4, z, 0.114, 0.114, 1.73, oak, { n: 7, taper: 0.79 });
    for (const y of [0.51, 1.58, 1.98]) column(x, y, z, 0.146, 0.146, 0.09, brass, { n: 8, taper: 1 });
    column(x, 2.08, z, 0.14, 0.14, 0.23, pale, { n: 6, taper: 0 });
    box(x + 0.12, 1.81, z, 1.69, 0.135, 0.14, bark);
    box(x + 0.12, 1.941, z, 1.72, 0.035, 0.16, brass);
    timber([x, 1.39, z], [x - 0.41, 1.83, z], 0.067, oak);
    timber([x - 0.58, 1.81, z], [x - 0.58, 1.51, z], 0.032, iron);
    const l = x - 0.58;
    column(l, 1.05, z, 0.19, 0.19, 0.09, iron);
    box(l, 1.14, z, 0.255, 0.295, 0.255, 0xffef83);
    for (const side of [-1, 1]) box(l + 0.13 * side, 1.12, z + 0.128, 0.046, 0.34, 0.049, bark);
    column(l, 1.43, z, 0.267, 0.267, 0.15, iron, { n: 4, taper: 0.31, spin: 0.78 });
    // A folded pennant, brass binding and an embroidered gold lozenge.
    const cloth = (u, v, d = 0) => [
      x + 0.2 + u * 0.68 + 0.05 * v,
      1.84 - v,
      z + 0.072 + 0.095 * Math.sin(u * 4.8 + v * 1.35) + d,
    ];
    for (let i = 0; i < 4; i++) {
      const a = i / 4,
        b = a + 0.25;
      const bottom = (u) => 0.84 + 0.34 * (1 - Math.abs(u * 2 - 1));
      for (const [y, h, c] of [
        [0, 0.09, pale],
        [0.09, 0.99, coat],
        [0.99, 1.06, brass],
      ]) {
        quad(
          cloth(a, bottom(a) * y),
          cloth(b, bottom(b) * y),
          cloth(b, bottom(b) * h),
          cloth(a, bottom(a) * h),
          c,
          1.4 - i * 0.13,
        );
      }
    }
    quad(
      cloth(0.5, 0.24, 0.061),
      cloth(0.78, 0.49, 0.061),
      cloth(0.5, 0.78, 0.061),
      cloth(0.22, 0.49, 0.061),
      pale,
    );
    for (let i = 0; i < 3; i++)
      rock(x + random() * 0.71 - 0.35, z + 0.21 + random() * 0.21, 0.16, 0x738139);
  }
  function fence(x, z, dx, dz) {
    for (let i = 0; i < 3; i++) {
      const a = x + dx * i,
        b = z + dz * i,
        h = 0.57 + random() * 0.2;
      blot(a, b, 0.52, 0.4, '#2e291ddc');
      column(a, 0, b, 0.114, 0.114, h, oak, { n: 5, taper: 0.95 });
      column(a, h, b, 0.115, 0.115, 0.048, 0xd6a265, { n: 5 });
      if (i === 2) break;
      for (const y of [0.19, 0.42])
        timber([a, y, b], [a + dx, y + (random() - 0.35) * 0.16, b + dz], 0.071, 0x9e693a, 0.09, 5);
      speck(
        a + dx * 0.5 + 0.11,
        b + dz * 0.5 + 0.06,
        Math.hypot(dx, dz) * 0.51,
        0.094,
        Math.atan2(dz, dx),
        '#10241766',
      );
    }
  }
  function barrel(x, z) {
    blot(x + 0.14, z + 0.12, 0.64, 0.54, '#23190de0');
    column(x, 0, z, 0.255, 0.255, 0.33, oak, { n: 10, taper: 1.17 });
    column(x, 0.33, z, 0.3, 0.3, 0.35, 0xb77137, { n: 10, taper: 0.85 });
    for (const y of [0.09, 0.46]) column(x, y, z, 0.295, 0.295, 0.078, iron, { n: 10, taper: 1 });
    column(x, 0.65, z, 0.278, 0.278, 0.063, bark, { n: 10, taper: 1 });
    column(x, 0.709, z, 0.219, 0.219, 0.015, 0xd39c58, { n: 10, taper: 1 });
    for (const s of [-1, 1]) box(x + s * 0.073, 0.724, z, 0.018, 0.012, 0.37, oak);
  }
  function oreCart(x, z) {
    blot(x + 0.16, z + 0.06, 1.52, 0.76, '#201714e0');
    for (const side of [-1, 1]) {
      box(x + 0.37, 0.21, z + 0.29 * side, 2.05, 0.094, 0.08, bark);
      box(x + 0.92, 0.241, z + 0.29 * side, 0.33, 0.066, 0.074, 0xb57742);
      for (let j = 0; j < 3; j++) {
        box(x - 0.1, 0.32 + j * 0.132, z + side * 0.35, 1.26, 0.115, 0.066, j === 1 ? 0x955226 : 0xb17945);
        box(x - 0.1 + side * 0.59, 0.32 + j * 0.132, z, 0.071, 0.115, 0.63, oak);
      }
      for (const a of [-1, 1]) box(x - 0.1 + a * 0.5, 0.27, z + side * 0.39, 0.087, 0.49, 0.045, iron);
      const axle = z + side * 0.5;
      for (let i = 0; i < 8; i++) {
        const pt = (k) => [
          x - 0.1 + Math.cos((k * tau) / 8) * 0.34,
          0.38 + Math.sin((k * tau) / 8) * 0.34,
          axle,
        ];
        timber(pt(i), pt(i + 1), 0.062, bark, 0.062, 4);
        timber([x - 0.1, 0.38, axle], pt(i), 0.03, 0xb97b45, 0.041, 4);
      }
      timber([x - 0.1, 0.38, axle - 0.09], [x - 0.1, 0.38, axle + 0.09], 0.111, brass, 0.111, 7);
    }
    box(x - 0.1, 0.55, z, 1.22, 0.076, 0.61, 0x634b43);
    for (let j = 0; j < 17; j++)
      rock(
        x - 0.5 + random() * 0.85,
        z - 0.23 + random() * 0.46,
        0.175,
        j % 3 ? 0x736559 : brass,
        0.13 + random() * 0.19,
        0.57,
      );
  }
  for (const shop of shops) merchantStall(shop, field, shapes, { timber, barrel, quad });
  if (roads.length) {
    // Lanterns and hanging banners flag the danger level before contact.
    for (const { x, z, tier } of camps) {
      const side = x < W / 2 ? 1 : -1;
      marker(x + side * 2.25, z - 2.35, [0, 0x519438, 0xe67017, 0x8e36d3][tier]);
      if (tier > 1) barrel(x + side * 2.93, z - 2.02);
      if (tier === 3) {
        marker(x - side * 2.25, z - 2.35, 0x8e36d3);
        fence(x - 1.11, z - 2.94, 2.27, 0.03);
      }
    }
  }
  for (const [team, start] of starts.entries()) {
    const sign = team ? -1 : 1;
    const p = (dx, dz) => [start.x + sign * dx, start.z + sign * dz];
    const coat = team ? 0xb42e37 : 0x1a62b2;
    marker(...p(7.08, -6.32), coat);

    {
      const [x, z] = p(-2.91, -7.6);
      blot(x + 0.12, z + 0.16, 0.86, 0.59, '#101916b8');
      column(x, 0, z, 0.43, 0.43, 0.16, 0x635b53, { n: 5 });
      column(x, 0.14, z, 0.28, 0.28, 0.64, 0x9a8f77, { n: 4, taper: 0.79, spin: 0.78 });
      column(x, 0.75, z, 0.33, 0.33, 0.095, brass, { n: 4, taper: 0.92, spin: 0.78 });
      column(x, 0.84, z, 0.23, 0.23, 0.37, 0xffe173, { n: 6, taper: 1 });
      for (const a of [-1, 1]) box(x + a * 0.16, 0.83, z + 0.144, 0.036, 0.43, 0.048, bark);
      column(x, 1.19, z, 0.41, 0.41, 0.21, iron, { n: 4, taper: 0.42, spin: 0.78 });
      column(x, 1.4, z, 0.13, 0.13, 0.16, brass, { n: 4, taper: 0 });
    }
    oreCart(...p(-9.62, -3.5));
    barrel(...p(-9.8, -4.48));
    fence(...p(-10.8, -2.11), 1.34 * sign, 0.58 * sign);

    barrel(...p(3.19, 4.49));
    barrel(...p(3.53, 4.03));
    fence(...p(8.76, -5.93), 0.76 * sign, -0.97 * sign);
  }
  for (const { x, z } of woods) {
    const a = random() * tau;
    const px = x + 1.85 * Math.cos(a),
      pz = z + 1.77 * Math.sin(a);
    if (field.isRoad(px, pz) || random() < 0.4) continue;
    const r = 0.2 + random() * 0.15;
    const h = 0.22 + random() * 0.27;
    blot(px + 0.1, pz + 0.07, 0.83, 0.62, '#182819d9');
    for (let k = 0; k < 5; k++) {
      const angle = k * 1.257 + random() * 0.4;
      timber(
        [px, h * 0.62, pz],
        [px + Math.sin(angle) * r * 1.64, 0.012, pz + Math.cos(angle) * r * 1.64],
        r * 0.43,
        bark,
        0.047,
        5,
      );
    }
    column(px, 0, pz, r * 1.34, r * 1.34, h, bark, { n: 9, taper: 0.77, rough: 0.13 });
    column(px, h, pz, r * 0.93, r * 0.93, 0.02, 0xcb9154, { n: 9, taper: 1 });
    column(px, h + 0.02, pz, r * 0.64, r * 0.64, 0.015, 0x9e6038, { n: 9, taper: 1 });
    column(px, h + 0.035, pz, r * 0.47, r * 0.47, 0.014, 0xe0a05b, { n: 8, taper: 1 });
    if (random() < 0.27) {
      const at = px + random() * 0.52 - 0.26;
      const front = pz + 0.7;
      timber([at - 0.89, 0.18, front - 0.27], [at + 0.68, 0.16, front + 0.19], 0.21, bark, 0.19, 8);
      timber([at + 0.68, 0.16, front + 0.19], [at + 0.7, 0.16, front + 0.196], 0.143, 0xcf9958, 0.143, 8);
      timber([at, 0.18, front], [at - 0.17, 0.52, front], 0.104, oak, 0.061, 5);
      speck(at, front, 0.93, 0.22, 0.28, '#14322ca8');
      for (let i = 0; i < 4; i++)
        rock(at - 0.72 + random(), front - 0.14 + random() * 0.17, 0.134, 0x669345, 0.11, 0.27);
    }
  }
}

// Sample the painted grass and soil in world space so zooming and scrolling
// never move the grain relative to the paths. Keep the large-scale color map
// independent of the small brush strokes, gravel, and cracks in the soil.
function meadowMaterial(paint, clearing) {
  const image = document.getElementById('ground');
  // Road and snow can have the same hue. Keep the wear channel independent
  // of the hand-painted colors when choosing between soil and grass.
  const wear = new T.DataTexture(clearing, paint.width, paint.height, T.RedFormat);
  wear.minFilter = wear.magFilter = T.LinearFilter;
  wear.needsUpdate = true;
  const base = new T.CanvasTexture(paint);
  base.anisotropy = 4;
  const tiles = new T.Texture(image);
  tiles.anisotropy = 4;
  if (image.complete && image.naturalWidth) tiles.needsUpdate = true;
  else
    image.addEventListener(
      'load',
      () => {
        tiles.needsUpdate = true;
      },
      { once: true },
    );
  return new T.ShaderMaterial({
    defines: climate(),
    uniforms: { wear: { value: wear }, land: { value: base }, tiles: { value: tiles } },
    vertexShader: `
      varying vec2 local;
      varying vec2 world;
      void main(){
        local=uv;
        world=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader: `
      uniform sampler2D wear;
      uniform sampler2D land;
      uniform sampler2D tiles;
      varying vec2 local;
      varying vec2 world;
      vec2 atlas(vec2 p){
        return abs(fract(p)*2.-1.)*vec2(.486,.972)+vec2(.007,.014);
      }
      void main(){
        vec3 soil=texture2D(land,local).rgb;
        vec2 p=world+sin(world.yx*1.28)*.128+sin(world*.77+world.yx*.44)*.28;
        vec3 rye=texture2D(tiles,atlas(mat2(.93,.37,-.37,.93)*p/9.2)).rgb;
        vec3 clover=texture2D(tiles,atlas(mat2(.81,-.59,.59,.81)*p/6.8+.32)).rgb;
        vec3 turf=mix(rye,clover,.39+.21*sin(p.x*.75+p.y*.9));
        vec3 earth=texture2D(tiles,atlas(mat2(.98,-.2,.2,.98)*p/14.1)+vec2(.5,0.)).rgb;
        float blade=dot(turf,vec3(.3,.6,.1))-.265;
        float rock=dot(earth,vec3(.3,.6,.1))-.317;
        float traffic=texture2D(wear,vec2(local.x,1.-local.y)).r;
        float frost=smoothstep(.39,.71,soil.b-soil.r*.17);
        float yard=smoothstep(.34,.66,traffic-blade*1.31+rock*.47);
        vec3 grassColor=soil*vec3(.79,.856,.67)+blade*vec3(.96,1.18,.64);
        vec3 roadColor=soil*vec3(.915,.958,1.04)+rock*.58;
        vec3 field=mix(grassColor,roadColor,yard);
        vec3 snow=soil*vec3(.94,.99,1.) + rock*.29 + blade*.15 - yard*vec3(.099,.082,.12);
        #ifdef CINDER
        gl_FragColor=vec4(soil + (rock*.6 + blade*.37)*vec3(1.,.78,.59) - yard*.04,1.);
        #elif defined(RIME)
        gl_FragColor=vec4(soil + (rock*.28 + blade*.19)*vec3(.85,1.,1.),1.);
        #else
        gl_FragColor=vec4(mix(field,snow,frost),1.0);
        #endif
      }`,
  });
}
