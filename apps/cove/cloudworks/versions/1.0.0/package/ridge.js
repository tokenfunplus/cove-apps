// The cloud bank remains fed by new air while its leading tuft crosses the
// divide. All positions live in the box, so the fan can be viewed in orbit.
import { altitude, ease } from './passage.js';
const T = window.THREE;
const { sin, cos } = Math;
// The actual snow cap sits slightly east of the centre of the island.
const summit = (q) => 0.44 * Math.exp(-0.39 * q * q);

function airStream(scene) {
  // Tapered meshes stay legible at panel widths and on dense displays where
  // WebGL line primitives would otherwise be a single device pixel.
  const geo = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(3000 * 3), 3);
  const rgba = new T.BufferAttribute(new Float32Array(3000 * 4), 4);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', rgba);
  const indices = [];
  for (let i = 0; i < 2998; i += 2) indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  geo.setIndex(indices);
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  });
  mat.forceSinglePass = true;
  const mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 11;
  scene.add(mesh);
  const blue = new T.Color(0x8fffff),
    gold = new T.Color(0xffda85),
    ice = new T.Color(0xb2fcff);
  const edge = new T.Color(0x104775),
    dusk = new T.Color(0x955116),
    color = new T.Color();
  let count = 0;
  function pair(x, y, z, dx, dy, tint, opacity) {
    for (const sign of [-1, 1]) {
      pos.setXYZ(count, x + sign * dx, y + sign * dy, z);
      rgba.setXYZW(count, tint.r, tint.g, tint.b, opacity);
      count++;
    }
  }
  return (c, flow, t, small) => {
    mesh.visible = !!flow;
    if (!flow) return;
    count = 0;
    const scale = small ? 1.43 : 1;
    const phase = t * (1.42 + c.speed * 0.115);
    const wind = c.wind;
    function stroke(q, j, width, alpha, outline = false) {
      const u = Math.max(-4.61, Math.min(4.61, q));
      const y = altitude(c, u) - 0.93 + j * 0.25 + sin(u * 1.56 + t * 0.9 + j) * 0.063;
      const slope = (altitude(c, u + 0.04) - altitude(c, u - 0.04)) / 0.08;
      const radius = width / Math.hypot(1, slope);
      const mix = ease(-0.49, 0.94, u);
      if (outline) color.copy(edge).lerp(dusk, mix);
      else color.copy(j === 0 ? blue : ice).lerp(gold, mix);
      const fade = 1 - ease(4.28, 4.67, Math.abs(q));
      pair(
        u * wind + summit(u),
        y,
        0.21 - j * 0.52 + sin(u * 1.1) * 0.21,
        -radius * slope * wind,
        radius,
        color,
        fade * alpha,
      );
    }
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k <= 88; k++) {
        const x = -4.61 + (9.22 * k) / 88;
        stroke(x, j, 0.014 * scale, j === 0 ? 0.42 : 0.21);
      }
      for (let i = 0; i < 3; i++) {
        const end = -4.72 + ((phase + j * 1.63 + i * 3.4) % 10.2);
        const weight = (j === 0 ? 1 : 0.67) * scale;
        for (const outline of [true, false]) {
          const a = (j === 0 ? 0.99 : 0.76) * (outline ? 0.6 : 1);
          const b = outline ? 0.025 : 0;
          const head = 0.245 * weight;
          const last = end + (outline ? 0.044 : 0);
          for (let k = 0; k <= 21; k++) {
            const p = k / 21;
            stroke(end - head - 1.18 * (1 - p), j, weight * (0.033 + b) * p, a * ease(0, 0.72, p), outline);
          }
          stroke(end - head, j, weight * (0.118 + b), a, outline);
          stroke(last, j, 0, 0.96 * a, outline);
          stroke(last, j, 0, 0, outline);
        }
      }
    }
    geo.setDrawRange(0, (count / 2 - 1) * 6);
    pos.needsUpdate = rgba.needsUpdate = true;
  };
}

// Small beads lift off the windward water before coalescing into the cloud.
function spray(scene, dots) {
  const geometry = new T.BufferGeometry();
  const points = new T.BufferAttribute(new Float32Array(42 * 3), 3);
  geometry.setAttribute('position', points);
  const grains = new T.Points(
    geometry,
    new T.PointsMaterial({
      map: dots,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      color: 0x79f2ff,
      size: 0.22,
    }),
  );
  grains.frustumCulled = false;
  grains.renderOrder = 9;
  scene.add(grains);
  return (c, flow, t) => {
    grains.visible = !!flow && c.evaporation > 0;
    if (!grains.visible) return;
    const n = Math.round(c.evaporation * 0.42);
    for (let j = 0; j < n; j++) {
      const p = (0.61803 * j + t * (0.448 + c.speed * 0.026)) % 1;
      const q = -4.66 + 1.99 * p * p + 0.132 * cos(j * 83 + p * 9);
      const y = 0.08 + p * 1.72 + p * p * 1.33 + 0.09 * sin(j * 37 + p * 7);
      points.setXYZ(j, q * c.wind, y, 0.48 + 0.55 * sin(j * 29 + p * 5));
    }
    grains.material.opacity = 0.88 + 0.09 * cos(t * 3);
    geometry.setDrawRange(0, n);
    points.needsUpdate = true;
  };
}

export function ridge(scene, maps, sprite, dots) {
  const ribbons = airStream(scene);
  const vapor = spray(scene, dots);
  const tufts = [0, 1, 3, 2, 3, 2, 1].map((tex, j) => sprite(maps[tex], 0xffffff, 5 + j * 0.23));
  const tail = [3, 2, 1].map((tex) => sprite(maps[tex], 0xfff9ea, 5));
  const glow = sprite(dots, 0x9ef6ff, 3);
  glow.material.blending = T.AdditiveBlending;
  const warm = sprite(dots, 0xffcb79, 2);
  warm.material.blending = T.AdditiveBlending;
  const tint = new T.Color(0xd4edff),
    sunny = new T.Color(0xffeed3);
  // Sunlit openings between the cloud and the dry side. A gentle wash of
  // gold makes the shadow on the rainy slope visible without a text cue.
  return function draw(c, flow, t, small, volume) {
    ribbons(c, flow, t, small);
    vapor(c, flow, t);
    for (const s of tufts) s.visible = false;
    for (const s of tail) s.visible = false;
    glow.visible = warm.visible = false;
    if (!flow) return;
    const { lead, time, sides } = flow;
    const wet = sides[flow.front].shade;
    const lee = sides[1 - flow.front];
    const sun = wet * (1 - lee.shade);
    warm.visible = sun > 0.02;
    warm.scale.set(5.8, 5.6, 1);
    warm.material.opacity = 0.4 * sun;
    warm.position.set(c.wind * 2.95, 2.25, -2.38);
    glow.visible = time < 1.7;
    glow.scale.set(3, 2.15, 1);
    glow.material.opacity = 0.59 * ease(0, 0.36, time) * (1 - ease(0.71, 1.7, time));
    glow.position.set(lead.x, lead.y - 0.25, 0.37);
    if (volume) return;
    // Puffs at different depths travel with the flow. They grow together
    // along the slope, then separate into smaller filaments as the air sinks.
    for (let j = 0; j < tufts.length; j++) {
      const s = tufts[j];
      const offset = [0, -0.45, 0.41, -0.82, 0.79, -1.12, 0.22][j];
      const q = lead.q + offset * (0.45 + 0.43 * lead.build + 0.52 * lead.dry);
      const dissolve = ease(0.11, 4.38, q);
      const alpha = lead.opacity * ease(-4.77, -3.33, q) * (1 - ease(3.2, 4.56, q));
      if (alpha < 0.006) continue;
      const strength = (0.57 + 0.43 * lead.build) * (1 - 0.39 * dissolve);
      const width = [2.5, 1.94, 1.47, 1.91, 1.28, 1.1, 1.69][j] * strength;
      const height = [1.49, 1.39, 1.22, 0.8, 1.05, 0.58, 1.15][j] * strength;
      const side = Math.sign(offset);
      s.visible = true;
      s.position.set(
        q * c.wind + summit(q),
        altitude(c, q) +
          [0.04, -0.06, 0.04, -0.12, -0.18, 0.09, -0.21][j] +
          0.074 * sin(j + t * 2.1) +
          0.31 * dissolve * sin(j * 13 + t),
        [-0.66, 0.12, 0.19, 0.41, 0.35, -0.04, 0.54][j] + 0.38 * dissolve * side,
      );
      s.scale.set(width, height, 1);
      s.material.opacity = alpha * (j === 0 ? 1 : 0.94);
      s.material.color.copy(tint).lerp(sunny, 0.45 + 0.55 * dissolve);
    }
    // Wisps feed the windward bank after the visible crossing, without
    // covering the summit or implying a second shower downwind.
    for (let j = 0; j < tail.length; j++) {
      const s = tail[j];
      const p = (t * 0.185 + c.speed * t * 0.012 + j / 3) % 1;
      const q = -4.44 + p * 4.67;
      const size = 0.76 + 1.25 * p;
      s.visible = true;
      s.position.set(q * c.wind + summit(q), altitude(c, q) + 0.05 * sin(t + j), 0.04 + 0.56 * cos(j * 5));
      s.scale.set(size, size * 0.54, 1);
      s.material.opacity = wet * ease(1.47, 2.69, time) * ease(0, 0.31, p) * (1 - ease(0.68, 1, p)) * 0.74;
    }
  };
}
