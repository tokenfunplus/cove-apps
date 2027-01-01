import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { randomStream, smooth } from './valley.js';

const { PI, sin, cos, hypot, max, min } = Math;
const turn = PI * 2;

// Flat facets of a stone stack, bound with a narrow woven belt. The
// eight-sided collar gives each repeat of the stitch an unbroken face.
function cairn() {
  const rng = randomStream(32944);
  const b = new Batch();
  const slab = new T.DodecahedronGeometry(1);
  const collar = new T.CylinderGeometry(1, 1, 1, 8);
  const gold = 0xf7bb54;
  for (const [y, r, h, tint] of [
    [0.03, 0.9, 0.32, 0x48515b],
    [0.32, 0.73, 0.2, 0x697478],
    [0.5, 0.62, 0.16, 0x51585c],
    [0.87, 0.58, 0.13, 0xa7a092],
  ]) {
    b.add(slab, 0, y, 0, r, h, r * 0.89, tint, 0, 0.03, rng() * turn, 0.026);
  }
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      r = 0.58 + 0.45 * rng(),
      s = 0.074 + rng() * 0.17;
    b.add(
      slab,
      r * cos(a),
      0.05,
      r * sin(a),
      s,
      s * 0.68,
      s,
      [0x86a442, 0x939598, 0x5c6c6a, 0x6d872a][i % 4],
      0,
      rng(),
      a,
    );
  }
  const ring = (y, r, h, c) => b.add(collar, 0, y, 0, r, h, r, c, 0, 0, PI / 8);
  ring(0.665, 0.476, 0.29, 0x243548);
  ring(0.576, 0.501, 0.04, 0xac5231);
  ring(0.806, 0.482, 0.027, gold);
  ring(0.775, 0.483, 0.018, 0xe04324);
  ring(0.61, 0.486, 0.02, gold);
  for (let i = 0; i < 8; i++) {
    b.at(0, 0, 0, (i * PI) / 4, () => {
      const z = 0.444;
      for (const side of [-1, 1]) {
        b.box(0.116 * side, 0.691, z, 0.109, 0.023, 0.017, gold, 0, side * 0.83);
        b.box(0.147 * side, 0.691, z, 0.081, 0.015, 0.018, 0xd65828, 0, -side * 0.83);
      }
      b.box(0, 0.691, z, 0.101, 0.101, 0.015, gold, 0, 0.785);
      b.box(0, 0.691, z + 0.012, 0.073, 0.073, 0.016, 0xad2d14, 0, 0.785);
      b.box(0, 0.691, z + 0.026, 0.035, 0.035, 0.016, 0xffe792, 0, 0.785);
      if (i % 2 === 0) {
        const d = i ? 1 : -1;
        b.box(0, 0.491, 0.525, 0.137, 0.242, 0.029, 0xbd321d, 0, d * 0.11, 0, -0.56);
        b.box(0.015 * d, 0.385, 0.619, 0.141, 0.041, 0.022, gold, 0, d * 0.11, 0, -0.56);
        b.box(0.015 * d, 0.405, 0.607, 0.138, 0.011, 0.027, 0x283442, 0, d * 0.11, 0, -0.56);
      }
    });
  }
  ring(0.957, 0.349, 0.087, 0x324454);
  ring(1, 0.313, 0.018, gold);
  ring(1.026, 0.264, 0.042, 0x213744);
  return b.mesh(cel(new T.MeshLambertMaterial({ vertexColors: true })));
}

// A split vane with a bent central shaft and small notches along each edge.
function feather() {
  const pos = [],
    colors = [];
  const paint = new T.Color();
  function tip(h, s, depth) {
    return [0.16 * h * h + s, h - 0.58, depth - 0.59 * s * s + 0.08 * h * h];
  }
  function panel(points, tones) {
    for (const k of [0, 1, 2, 0, 2, 3]) {
      paint.setHex(tones[k]);
      pos.push(...points[k]);
      colors.push(paint.r, paint.g, paint.b);
    }
  }
  for (const side of [-1, 1]) {
    const shaft = (h) => tip(h, side * (0.013 - 0.008 * h), 0.018);
    const edge = (h) =>
      tip(
        h,
        0.198 * side * Math.pow(max(0, sin((PI * (h - 0.24)) / 0.92)), 0.68) * (side === 1 ? 0.76 : 1),
        0,
      );
    for (let i = 0; i < 17; i++) {
      const a = i / 17,
        b = (i + 1) / 17;
      panel(
        [shaft(a * 1.16), tip(a * 1.16, 0, 0.029), tip(b * 1.16, 0, 0.029), shaft(b * 1.16)],
        [0xffaf34, 0xffffdc, 0xffffdc, 0xfac860],
      );
      const notch = (i + side) % 4 === 0 ? 0.024 : 0.002;
      const base = (t) => tip(0.19 + 0.97 * t ** 1.62, 0, 0.008);
      const color = i < 4 ? 0xe53813 : i < 11 ? 0xff5919 : 0xffbc38;
      panel(
        [base(a), edge(0.31 + 0.85 * a + 0.001), edge(0.31 + 0.85 * b - notch), base(b)],
        [side === 1 ? 0xa61b1a : 0xcd3016, color, i < 13 ? 0xffcf52 : 0xfff2a5, 0xff861d],
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
}

function aura() {
  return new T.Mesh(
    new T.PlaneGeometry(2.5, 2.5),
    new T.ShaderMaterial({
      vertexShader: `varying vec2 local;
   void main(){local=uv-.5; vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
   gl_Position=projectionMatrix*(center+vec4(position.xy,0.,0.));}`,
      fragmentShader: `varying vec2 local;
   void main(){
    float d=length(local)*2.;
    float alpha=.53*pow(max(0.,1.-d),3.);
    gl_FragColor=vec4(1.,.52,.06,alpha);
   }`,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
}

export function plumeStone(scene, height, spot) {
  const root = new T.Group(),
    magic = new T.Group();
  root.position.set(spot.x, height(spot.x, spot.z), spot.z);
  scene.add(root);
  root.add(cairn(), magic);
  const plume = feather(),
    glow = aura();
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: 0xffe798 }),
    64,
  );
  sparks.frustumCulled = false;
  const sparkle = new T.Color();
  for (let i = 0; i < sparks.count; i++) {
    sparks.setColorAt(i, sparkle.setHex(i % 5 === 0 ? 0xff7a26 : i % 3 === 0 ? 0xffd356 : 0xffffff));
  }
  const matrix = new T.Matrix4(),
    scale = new T.Vector3();
  magic.add(plume, glow, sparks);
  return (p, dt, time, gust) => {
    const dx = p.x - spot.x,
      dz = p.z - spot.z,
      dist = hypot(dx, dz);
    root.visible = dist < 145;
    if (!root.visible) return;
    const t = p.canGlide ? p.time - p.featherTime : 0;
    magic.visible = !p.canGlide || (t >= 0 && t < 2);
    if (!magic.visible) return;
    const arc = smooth(0.08, 1.07, t),
      sweep = sin(PI * arc),
      a = time * 1.7;
    const finish = p.y - root.position.y + 1.45;
    const twist = turn * arc;
    const x = (dx - 0.2 * sin(p.yaw)) * arc + sweep * 0.66 * sin(twist);
    const z = (dz + 0.2 * cos(p.yaw)) * arc + sweep * 0.66 * cos(twist);
    const y = (2.06 + 0.1 * sin(a)) * (1 - arc) + finish * arc + 1.39 * sweep;
    plume.position.set(x, y, z);
    plume.rotation.set(
      0.17 * sin(a),
      Math.atan2(dx, dz) + 0.39 * sin(a * 0.53) + twist,
      -0.42 + 0.13 * cos(a * 0.8),
      'YXZ',
    );
    plume.scale.setScalar((1 + 0.24 * sweep) * (1 - smooth(0.78, 1.1, t)));
    glow.position.copy(plume.position);
    glow.scale.setScalar((1 + 0.08 * cos(a) + 0.55 * sweep) * (1 - smooth(0.94, 1.32, t)));
    for (let i = 0; i < sparks.count; i++) {
      const burst = i >= 36;
      const v = burst
        ? max(0, min(1, (t - 0.79 - (i % 5) * 0.04) / 1.03))
        : (time * 0.36 + i * 0.61803) % 1;
      const w = i * 2.4 + v * 4.1;
      const r = burst ? v * 2.45 : (0.19 + (0.45 * (i % 11)) / 10) * (0.76 + 0.45 * sin(v * PI));
      const s =
        sin(v * PI) * (burst ? 0.052 : 0.018 + 0.009 * cos(a + i)) * (burst ? 1 : 1 - smooth(0.4, 1.38, t));
      const h = burst
        ? finish + v * (1.1 + 1.94 * sin(i))
        : 1.02 + (1.97 + gust * 0.44) * v + arc * (y - 2);
      matrix
        .makeRotationZ(0.44 * cos(w))
        .scale(scale.set(s * 0.66, s * (i % 3 === 0 ? 2.48 : 1.4), s * 0.66))
        .setPosition((burst ? dx : x) + r * cos(w), h, (burst ? dz : z) + r * sin(w));
      sparks.setMatrixAt(i, matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  };
}
