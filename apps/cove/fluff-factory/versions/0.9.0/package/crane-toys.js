import * as T from './three.js';
import { makeBunny } from './bunny.js';
import { makePattern } from './pattern.js';
import { styleCloth } from './pile.js';
import { makeSewn, disposeObject } from './sewn.js';

const { clamp } = T.MathUtils;

// Each filled panel is symmetric about z=0. Integrating the thickness of
// its front triangles gives both the mass and the pivot for a lopsided toy.
function panelShape(toy) {
  const { geometry, frontCount, width, height } = toy.pattern;
  const body = toy.parts[0].scale;
  const s = 1.74 / Math.max(width * body.x, height);
  const vertices = geometry.attributes.position;
  const points = Array.from({ length: frontCount }, (_, i) =>
    new T.Vector3().fromBufferAttribute(vertices, i).multiply(body).multiplyScalar(s)
  );
  const center = new T.Vector3();
  let volume = 0;
  const indices = geometry.index.array;
  for (let i = 0; i < indices.length / 2; i += 3) {
    const a = points[indices[i]],
      b = points[indices[i + 1]],
      c = points[indices[i + 2]];
    const area2 = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    const weight = (area2 * (a.z + b.z + c.z)) / 3;
    center.x += (a.x + b.x + c.x) * weight;
    center.y += (a.y + b.y + c.y) * weight;
    volume += weight;
  }
  center.multiplyScalar(1 / (3 * volume));

  // Inscribe balls at the midplane. A distance to the nearest mesh sample
  // respects concave outlines and does not bridge a gap between the ears.
  const candidates = [];
  const step = Math.max(1, frontCount / 420);
  for (let i = 0; i < frontCount; i += step) {
    const { x, y, z } = points[Math.floor(i)];
    if (!z) continue;
    let d2 = z * z;
    for (const p of points) {
      const dx = p.x - x,
        dy = p.y - y;
      d2 = Math.min(d2, dx * dx + dy * dy + p.z * p.z);
    }
    const radius = Math.sqrt(d2) + 0.022;
    // Keep a minimum contact patch for pencil-thin stitches. Rank by the
    // actual thickness so the centers follow the middle of each stroke.
    candidates.push({ x: x - center.x, y: y - center.y, r: Math.max(0.09, radius), radius, gap: 0 });
  }
  // Visit the thickest spot first, then cover the largest remaining
  // exposed patch. Thin lines get more, smaller points of contact.
  const balls = [];
  while (balls.length < 15) {
    let best,
      score = 0;
    for (const c of candidates) {
      const gain = (c.gap + c.radius) * Math.sqrt(c.radius);
      if (gain > score) {
        best = c;
        score = gain;
      }
    }
    if (!best || (balls.length >= 8 && score < 0.018)) break;
    const { x, y, r } = best;
    balls.push({ x, y, z: 0, r });
    for (const c of candidates) {
      const gap = Math.hypot(c.x - x, c.y - y) - r;
      c.gap = balls.length === 1 ? gap : Math.min(c.gap, gap);
    }
  }
  return { balls, center, volume, s };
}

function bunnyShape(toy, fill) {
  const s = 0.52,
    balls = [],
    center = new T.Vector3();
  let weight = 0;
  toy.root.updateMatrixWorld(true);
  for (const part of toy.parts) {
    const add = (x, y, z, r) => {
      const pos = new T.Vector3(x, y, z).applyMatrix4(part.matrixWorld).multiplyScalar(s);
      const scale = new T.Vector3().setFromMatrixScale(part.matrixWorld);
      r *= (s * (scale.x + scale.y + scale.z)) / 3;
      balls.push({ x: pos.x, y: pos.y, z: pos.z, r });
      center.addScaledVector(pos, r ** 3);
      weight += r ** 3;
    };
    if (part.name === 'tummy') add(0, -0.035, 0, 0.789);
    else if (part.name === 'face') {
      add(0, 0, 0, 0.88);
      for (const side of [-1, 1]) add(side * 0.46, -0.048, 0, 0.608);
    } else if (part.name.endsWith('ear')) {
      // Sample opposite points on two rings along the bent ear.
      const { position, uv } = part.geometry.attributes;
      let stride = 1;
      while (uv.getY(stride) === 0) stride++;
      for (const f of [0.43, 0.7]) {
        const row = Math.round(f * (position.count / stride - 1)) * stride;
        const point = new T.Vector3().fromBufferAttribute(position, row);
        point.lerp(new T.Vector3().fromBufferAttribute(position, row + (stride - 1) / 2), 0.5);
        add(point.x, point.y, point.z, 0.256);
      }
    } else add(0, 0, 0, part.name.endsWith('foot') ? 0.407 : part.name === 'tail' ? 0.25 : 0.31);
  }
  center.multiplyScalar(1 / weight);
  for (const b of balls) {
    b.x -= center.x;
    b.y -= center.y;
    b.z -= center.z;
  }
  return { balls, center, s, volume: 0.86 + 0.005 * fill };
}

export function makePrize(settings) {
  const fill = settings.stuffing ?? 70;
  const toy = settings.strokes
    ? makeSewn(makePattern(settings.strokes), settings.features, { fibers: 21800 })
    : makeBunny({ miniature: true });
  styleCloth(toy.controls, settings);
  const pose = {
    position: new T.Vector3(),
    rotation: new T.Euler(),
    scale: new T.Vector3(1, 1, 1),
    ears: [new T.Vector2(), new T.Vector2()],
  };
  toy.pose(pose, 0, fill);
  const { balls, center, s, volume } = toy.pattern ? panelShape(toy) : bunnyShape(toy, fill);
  // A little pellet ballast along the lower seam makes the heads tip up
  // when the toys settle. Keep the cloth and all colliders on the same pivot.
  const ballast = toy.pattern ? Math.min(0.19, toy.pattern.height * s * 0.12, volume * 0.19) : 0.09;
  center.y -= ballast;
  for (const ball of balls) ball.y += ballast;
  const printing = { value: false };
  const mass = clamp(0.44 + 0.0023 * fill + 0.266 * volume, 0.55, 1.36);
  for (const part of toy.parts) {
    for (const mesh of [part, ...part.children]) {
      mesh.material.defines.MINIATURE = 1;
      mesh.material.uniforms.miniatureScale = { value: s };
      mesh.material.uniforms.printing = printing;
    }
  }

  pose.scale.setScalar(s);
  pose.position.copy(center).negate();
  toy.pose(pose, 0, fill);
  const root = new T.Group(),
    cushion = new T.Group(),
    frame = new T.Group();
  root.add(cushion);
  cushion.add(frame);
  frame.add(toy.root);
  const localVelocity = new T.Vector3();
  return {
    root,
    balls,
    mass,
    printing,
    pose({ p, q, v, grip = 0, squish = 0, time = 0 }) {
      root.position.copy(p);
      root.quaternion.copy(q);
      // Compression is aligned with gravity, even for a prize on its side.
      cushion.quaternion.copy(q).invert();
      frame.quaternion.copy(q);
      const yieldFactor = 1.18 - 0.004 * fill;
      const lateral = 1 + (0.088 * squish - 0.114 * grip) * yieldFactor;
      cushion.scale.set(lateral, 1 + (0.062 * grip - 0.196 * squish) * yieldFactor, lateral);
      if (toy.rig) {
        localVelocity.copy(v).applyQuaternion(cushion.quaternion);
        pose.ears.forEach((ear, i) => {
          const side = i * 2 - 1;
          ear.x =
            0.028 * clamp(localVelocity.x, -5, 5) +
            side * (0.12 * squish + 0.043 * grip * Math.sin(time * 7 + i));
          ear.y = -0.027 * clamp(localVelocity.z, -5, 5) + 0.064 * squish;
        });
        toy.pose(pose, 0, fill);
      }
    },
    dispose() {
      root.removeFromParent();
      disposeObject(root);
      root.clear();
    },
  };
}
