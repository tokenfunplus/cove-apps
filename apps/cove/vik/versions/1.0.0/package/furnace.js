import * as T from './three.js';
import { cel } from './cel.js';
import { at } from './peninsula.js';
import { kiln, warmStone } from './magma.js';
import { randomStream } from './valley.js';

const { PI, sin, cos, hypot } = Math;

// Assemble in court space, with the gate facing the approach. All the
// masonry shares one grain texture and one draw per primitive.
function build(root, shared) {
  const stone = cel(new T.MeshLambertMaterial());
  const light = new T.MeshBasicMaterial();
  const box = new T.BoxGeometry();
  const facet = new T.CylinderGeometry(0.41, 0.51, 1, 8);
  const gem = new T.OctahedronGeometry(0.55);
  const batches = new Map();
  const transform = new T.Object3D();
  function put(geometry, x, y, z, w, h, d, tint, turn = 0, glow = false, yaw = 0) {
    const key = geometry.uuid + glow;
    if (!batches.has(key)) batches.set(key, { geometry, glow, rows: [] });
    transform.position.set(x, y, z);
    transform.rotation.set(0, yaw, turn, 'YXZ');
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    batches.get(key).rows.push([transform.matrix.clone(), new T.Color(tint)]);
  }
  const block = (...args) => put(box, ...args);
  const stud = (...args) => put(gem, ...args);
  const pier = (...args) => put(facet, ...args);
  function beam(x, y, a, b, z, size, depth, color, light = false) {
    block(
      (x + a) * 0.5,
      (y + b) * 0.5,
      z,
      hypot(y - b, x - a),
      size,
      depth,
      color,
      Math.atan2(b - y, a - x),
      light,
    );
  }
  function finish() {
    for (const { geometry, glow, rows } of batches.values()) {
      const mesh = new T.InstancedMesh(geometry, glow ? light : stone, rows.length);
      rows.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.receiveShadow = !glow;
      mesh.castShadow = !glow;
      root.add(mesh);
    }
    const original = stone.onBeforeCompile;
    stone.onBeforeCompile = function (s, r) {
      original.call(this, s, r);
      s.uniforms.oxide = shared.grain;
      s.vertexShader =
        'varying vec3 pillar;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        pillar=(instanceMatrix*vec4(position,1.)).xyz;`,
        );
      s.fragmentShader =
        'uniform sampler2D oxide; varying vec3 pillar;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec2 coords=vec2(pillar.x+.39*pillar.z,pillar.y-.78*pillar.z);
        vec3 dust=texture2D(oxide,coords*.073).rgb-.5;
        vec3 rough=texture2D(oxide,coords*.317+.043*dust.rg).rgb-.5;
        diffuseColor.rgb*=.91+dust.r*.67+rough.g*.32+step(.18,dust.g+rough.r)*.21;
        diffuseColor.rgb+=vec3(.053,.008,0.)*(1.-smoothstep(-1.,7.,pillar.y));`,
        );
    };
    stone.customProgramCacheKey = () => 'furnace-stone';
  }
  return { block, stud, pier, beam, finish };
}

const stone = 0x41425a,
  slate = 0x27263e,
  edge = 0x70647b,
  copper = 0xd88238,
  gold = 0xffc160,
  ice = 0x6bfbff;
const yaw = -Math.atan2(0.6, 0.8);
function groupAt(scene, u, v, y) {
  const g = new T.Group(),
    [x, z] = at(u, v);
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  scene.add(g);
  return g;
}
function sanctuary(scene, objects, shared) {
  const root = groupAt(scene, 1248, 37, 463.2);
  const { block, stud, pier, beam, finish } = build(root, shared);
  const rand = randomStream(57281);
  const coin = () => (rand() > 0.58 ? edge : stone);
  const barrier = (x, z, w, h) => {
    const [a, b] = at(1248 - z, 37 + x);
    objects.box(a, b, w, w, yaw, h, 'rock');
  };
  for (const s of [-1, 1]) {
    const x = 6.95 * s,
      z = -11.4;
    barrier(x, z, 2.15, 19);
    block(x, 0.35, z, 5.2, 1.1, 5, slate);
    block(x, 1.05, z, 4.9, 0.38, 4.8, copper);
    for (let i = 0; i < 10; i++) {
      const w = 4.35 - i * 0.138;
      block(x, 2 + i * 1.43, z, w, 1.39, w, coin(), 0, false, 0.009 * sin(i));
    }
    for (const h of [1.5, 4.4, 12.92, 15.8]) {
      const w = h > 10 ? 3.87 : 4.8;
      block(x, h, z, w, 0.51, w, slate);
      block(x, h + 0.086, z, w + 0.09, 0.107, w + 0.09, gold);
    }
    pier(x, 18.6, z, 3.1, 5.2, 3.1, slate);
    stud(x, 21.85, z, 1.62, 3.85, 1.7, copper);
    stud(x, 21.9, z + 1, 1.12, 2.59, 1.24, ice, 0, true);
    block(x, 8.6, z + 2.04, 1.3, 7.5, 0.35, slate);
    for (const k of [-1, 1]) {
      beam(x, 5.37, x + k * 0.84, 8.3, z + 2.3, 0.134, 0.19, gold);
      beam(x + k * 0.84, 8.3, x, 11.69, z + 2.3, 0.134, 0.19, gold);
    }
    stud(x, 8.33, z + 2.42, 0.79, 3.83, 0.74, ice, 0, true);
    beam(0, 21.3, s * 10.7, 14.1, z, 2.39, 3, slate);
    beam(0, 22.2, s * 10.9, 14.9, z + 1.64, 0.38, 0.38, gold);
    beam(0, 20.62, s * 10.45, 13.57, z + 1.6, 0.24, 0.34, copper);
    beam(s * 8.7, 15.44, s * 11.83, 18.74, z, 0.68, 0.9, copper);
    for (let i = 0; i < 6; i++) {
      const a = s * (i + 0.37) * 1.61;
      stud(a, 20.72 - 0.68 * Math.abs(a), z + 1.76, 0.71, 0.92, 0.5, i % 2 ? copper : ice, 0, i % 2 === 0);
    }
    // Collapsed colonnade, leaving room for a full dodge on either flank.
    for (let i = 0; i < 5; i++) {
      const az = (i * 0.51 + 0.34) * s;
      const u = 17 * sin(az),
        v = 17 * cos(az);
      const h = (i === 0 ? 8.4 : 4.5 + rand() * 7) * (s < 0 && i === 0 ? 0.45 : 1);
      barrier(u, v, 1.12, h);
      block(u, 0.07, v, 2.7, 0.89, 2.7, slate);
      for (let k = 0; k < 5; k++)
        pier(u, 0.4 + ((k + 0.5) * h) / 5, v, 2.17, h / 5 - 0.04, 2.17, coin(), 0.035 * rand());
      pier(u, h + 0.53, v, 2.58, 0.43, 2.58, copper);
      if (rand() > 0.3) stud(u, h + 1.51, v, 1.86, 2.9, 1.62, stone, s * 0.23);
    }
  }
  block(0, 13.13, -11.4, 14.1, 1.68, 3.9, slate);
  block(0, 12.42, -11.4, 14.5, 0.23, 4.16, gold);
  for (let i = -3; i <= 3; i++) block(i * 1.68, 13.34, -9.36, 1.58, 1.28, 0.4, coin());
  const y = 11,
    z = -8.63;
  for (let i = 0; i < 32; i++) {
    const a = (i * 2 * PI) / 32;
    const x = cos(a),
      v = sin(a);
    block(x * 4.67, y + v * 4.67, z, 1, 0.95, 1.15, slate, a);
    block(x * 4.56, y + v * 4.56, z + 0.63, 0.19, 0.907, 0.19, gold, a);
    block(x * 4.25, y + v * 4.25, z + 0.42, 0.174, 0.831, 0.16, ice, a, true);
    if (i % 4 === 0) stud(4.9 * x, y + v * 4.9, z + 0.91, 1.65, 0.86, 1, gold, a);
  }
  stud(0, 23, -11.3, 1.8, 4.9, 1.86, gold);
  const core = new T.Mesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: ice }));
  core.position.set(0, y, z);
  core.scale.set(1.27, 3.45, 1.27);
  root.add(core);
  for (const k of [-1, 1]) {
    beam(0, y - 3.78, 2.52 * k, y, z, 0.24, 0.37, gold);
    beam(2.52 * k, y, 0, y + 3.78, z, 0.24, 0.37, gold);
  }
  finish();
  return { root, core };
}

// Follow the pool rim, then skirt the tall basalt columns on the way into the cleft.
// A pulse travels between the flames. Terrain still hides them from the far side.
function springLights(scene, height) {
  const trail = [
    [557, 132], [571, 133], [588, 125], [593, 108], [584, 92],
    [577, 82], [577, 70], [581, 61], [588, 57],
  ];
  const material = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float clock;
      varying float phase, opacity;
      varying vec2 st;
      void main() {
        float i = float(gl_InstanceID);
        phase = clock * 2.1 + i * 2.4;
        float pulse = pow(max(0., cos(clock * 1.55 - i * .69)), 5.);
        vec4 center = modelViewMatrix * instanceMatrix[3];
        float d = length(center.xyz);
        opacity = smoothstep(1., 3., d) * (1. - smoothstep(39., 69., d));
        st = position.xy;
        center.xy += vec2(.12 * sin(phase), .14 * cos(phase * .74));
        center.xy += st * (.89 + .36 * pulse);
        gl_Position = projectionMatrix * center;
      }
    `,
    fragmentShader: `
      varying vec2 st;
      varying float phase, opacity;
      void main() {
        float lift = smoothstep(-.15, .51, st.y);
        float sway = .1 * sin(st.y * 9. - phase * 1.75) * lift;
        vec2 p = vec2((st.x + sway) * (1. + lift * 1.9), st.y * (.61 + .075 * sin(phase)));
        float r = length(p);
        float flame = 1. - smoothstep(.21, .25, r);
        float halo = .38 * exp(-5.4 * dot(st, st));
        vec3 blue = mix(vec3(.015, .14, 1.), vec3(.04, .79, 1.), 1. - smoothstep(.13, .22, r));
        vec3 color = mix(blue, vec3(.89, 1., 1.), 1. - smoothstep(.06, .13, length(p + vec2(0., .06))));
        gl_FragColor = vec4(color, opacity * max(flame, halo));
        #include <colorspace_fragment>
      }
    `,
  });
  const lights = new T.InstancedMesh(new T.PlaneGeometry(2, 2), material, trail.length);
  const matrix = new T.Matrix4();
  trail.forEach(([u, v], i) => {
    const [x, z] = at(u, v);
    lights.setMatrixAt(i, matrix.makeTranslation(x, height(x, z) + 1.38, z));
  });
  scene.add(lights);
  return lights;
}

// Stone markers follow the broken causeway, never blocking its centre.
export function furnace(scene, height, objects, shared) {
  const { root, core } = sanctuary(scene, objects, shared);
  const approach = groupAt(scene, 1162, 28, 0);
  const stairs = build(approach, shared);
  for (let i = 0; i < 46; i++) {
    const s = ((i + 0.5) * 54) / 46,
      v = Math.min(1, s / 48),
      x = 7 * v * v * (3 - 2 * v);
    const y = height(...at(1162 + s, 28 + x));
    if (i % 7 === 1 && i < 41)
      for (const side of [-1, 1]) {
        const w = x + side * 4.31,
          h = 3.65 + 1.5 * sin(i + side);
        stairs.pier(w, y + h / 2 - 2, -s, 1.5, h + 4, 1.5, slate);
        stairs.pier(w, y + h - 0.08, -s, 1.63, 0.21, 1.63, copper);
        stairs.stud(w, y + h + 1, -s, 0.73, 1.9, 0.72, ice, 0, true);
        objects.rock(...at(1162 + s, 28 + w), 0.64, h);
      }
  }
  stairs.finish();

  // The entrance to the side cleft is just visible between two springs.
  const cave = groupAt(scene, 588, 52, height(...warmStone));
  const ledge = build(cave, shared);
  for (let i = 0; i < 20; i++) {
    const a = i * 0.23 + 1.31;
    const x = cos(a) * 5,
      z = sin(a) * 4.1;
    const h = 4 + cos(i * 3.8) + sin(a - 2.1) * 1.12;
    ledge.pier(x, h * 0.5 - 1, z, 2.75, h + 2, 2.75, i % 3 === 0 ? stone : slate, sin(a) * 0.09);
    objects.rock(...at(588 - z, 52 + x), 1.05, h);
    if (i % 3 === 0) ledge.stud(x, h + 0.78, z, 1 + cos(i) * 0.54, 2.45, 1.25, copper, 0.23 * sin(i));
  }
  for (const side of [-1, 1]) {
    ledge.block(-4.07, 2.12, side * 1.9, 0.27, 3.6, 1.27, edge);
    ledge.pier(3.39, 0.68, side * 3, 1.32, 2.1, 1.32, edge);
    ledge.stud(3.39, 2.16, side * 3, 0.59, 1, 0.59, 0xffc347, 0, true);
  }
  ledge.finish();
  const lights = springLights(scene, height);

  // Protection must be readable underfoot even with the HUD hidden.
  const runes = new T.Group();
  scene.add(runes);
  const sigil = build(runes, shared);
  for (let i = 0; i < 28; i++) {
    const a = (2 * PI * i) / 28;
    sigil.block(0.61 * cos(a), 0, 0.61 * sin(a), 0.049, 0.024, 0.135, ice, 0, true, -a);
    if (!(i % 4)) sigil.stud(0.74 * cos(a), 0, 0.74 * sin(a), 0.21, 0.039, 0.107, 0xfff6c6, 0, true, -a);
  }
  sigil.finish();
  return (p, time) => {
    const d = hypot(p.x - kiln.x, p.z - kiln.z);
    root.visible = approach.visible = d < 475 && !p.inVault;
    cave.visible = !p.inVault && hypot(p.x - warmStone[0], p.z - warmStone[1]) < 296;
    lights.visible = cave.visible && !p.treasures.includes('soles');
    if (lights.visible) lights.material.uniforms.clock.value = time;
    if (root.visible) {
      core.rotation.y = time * 0.73;
      core.position.y = 11 + 0.28 * sin(time * 1.4);
      core.material.color.setHex(p.defeated.includes('kiln') ? 0xffd160 : ice);
    }
    runes.visible = !!p.heat?.guarded;
    if (runes.visible) {
      runes.position.set(p.x, p.y + 0.117, p.z);
      runes.rotation.y = time * 0.6;
      runes.scale.setScalar((p.mounted ? 1.75 : 1) * (0.96 + 0.06 * sin(time * 4.1)));
    }
  };
}
