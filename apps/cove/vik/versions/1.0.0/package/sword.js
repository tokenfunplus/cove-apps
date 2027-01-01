import { motion } from './arts.js';
import { worn, weapons } from './wardrobe.js';
import { forgeShape, glows } from './forge.js';
import { tool } from './wild-scene.js';
import * as T from './three.js';

const { sin, cos, PI } = Math;
const rad = PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - x * 2));
const tip = 1.51;

// A faceted glass fuller between two silver cutting edges. Repeat the
// measuring notches, brass arcs and pole star of the instrument in the ruins.
function forge() {
  const v = [],
    rgb = [];
  const deep = 0x13263d,
    blue = 0x115270,
    bronze = 0x994919,
    gold = 0xffb540,
    light = 0xffeb9d,
    green = 0x19d9cc,
    ice = 0xcffff6;
  const pigment = new T.Color();
  function face(tint, ...corners) {
    pigment.set(tint);
    for (let i = 2; i < corners.length; i++)
      for (const p of [corners[0], corners[i - 1], corners[i]]) {
        v.push(...p);
        rgb.push(pigment.r, pigment.g, pigment.b);
      }
  }
  // Cross-section down each half blade, from the light well to the edge.
  const levels = [
    [0.12, 0.064, 0.021],
    [0.26, 0.084, 0.023],
    [0.331, 0.066, 0.019],
    [1.152, 0.053, 0.015],
    [1.27, 0.057, 0.014],
    [tip, 0.0001, 0.0001],
  ];
  const facets = [
    [0, 1],
    [0.19, 1],
    [0.29, 0.79],
    [0.69, 0.67],
    [0.77, 0.61],
    [0.95, 0.12],
    [1, 0],
  ];
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      const point = ([y, w, d], i) => [s * w * facets[i][0], y, side * d * facets[i][1]];
      const colors = [green, blue, s * side > 0 ? 0x218fac : 0x1a709b, 0x8ee8fa, 0xecffff, 0x35607b];
      for (let l = 1; l < levels.length; l++) {
        const a = levels[l - 1],
          b = levels[l];
        for (let i = 0; i < colors.length; i++)
          face(colors[i], point(a, i), point(a, i + 1), point(b, i + 1), point(b, i));
      }
      function ray(tint, x, y, X, Y, w, z) {
        const k = w / Math.hypot(X - x, Y - y),
          a = (Y - y) * k,
          b = (x - X) * k;
        face(
          tint,
          [s * (x - a), y - b, side * z],
          [s * (x + a), y + b, side * z],
          [s * (X + a), Y + b, side * z],
          [s * (X - a), Y - b, side * z],
        );
      }
      for (let i = 0; i < 6; i++) {
        const y = 0.4 + i * 0.083;
        ray(i % 3 === 0 ? light : ice, 0, y, 0.026, y + 0.031, 0.004, 0.02);
        if (i % 3 === 0) ray(light, 0, y + 0.062, 0.026, y + 0.031, 0.004, 0.02);
      }
      ray(ice, 0, 0.859, 0, 1.254, 0.004, 0.017);
      ray(ice, 0, 1.16, 0.023, 1.206, 0.004, 0.017);
      ray(ice, 0, 1.252, 0.023, 1.206, 0.004, 0.017);

      // Two upswept, bevelled wings, plus the little hook on each end.
      const guard = [
        [0, 0.137, 0.055],
        [0.093, 0.132, 0.033],
        [0.17, 0.166, 0.026],
        [0.204, 0.214, 0.018],
        [0.216, 0.274, 0.001],
      ];
      const ridge = ([x, y, w], j) => [
        x * s,
        y + w * [1, 0.65, -0.43, -1][j],
        side * [0, 0.026, 0.024, 0][j] * Math.min(1, 42 * w),
      ];
      for (let i = 1; i < guard.length; i++)
        for (let j = 0; j < 3; j++)
          face(
            [light, i === 2 ? blue : gold, bronze][j],
            ridge(guard[i - 1], j),
            ridge(guard[i], j),
            ridge(guard[i], j + 1),
            ridge(guard[i - 1], j + 1),
          );
      ray(gold, 0.082, 0.112, 0.138, 0.217, 0.011, 0.016);
      ray(light, 0, 0.168, 0.051, 0.228, 0.009, 0.027);
      ray(gold, 0.051, 0.228, 0, 0.329, 0.009, 0.027);
      ray(ice, 0, 0.184, 0, 0.288, 0.005, 0.028);
      // An eight-point compass set in a dark bezel.
      function star(tint, r, z) {
        const center = [0, 0.135, z * side];
        face(
          tint,
          center,
          [s * r * 1.3, 0.135, z * side],
          [s * r * 0.34, 0.135 + r * 0.34, z * side],
          [0, 0.135 + r, z * side],
        );
        face(
          tint,
          center,
          [s * r * 1.3, 0.135, z * side],
          [s * r * 0.34, 0.135 - r * 0.34, z * side],
          [0, 0.135 - r, z * side],
        );
      }
      star(light, 0.099, 0.031);
      star(deep, 0.078, 0.032);
      star(green, 0.061, 0.034);
      star(ice, 0.043, 0.035);
    }
  // Octagonal leather grip with raised wraps and a counterweight.
  function band(y, h, r, R, tint) {
    const point = (i, a, b) => [Math.cos((i * PI) / 6) * b, a, Math.sin((i * PI) / 6) * b];
    for (let i = 0; i < 12; i++)
      face(
        i % 6 === 2 && tint === gold ? light : tint,
        point(i, y, r),
        point(i + 1, y, r),
        point(i + 1, y + h, R),
        point(i, y + h, R),
      );
  }
  band(-0.142, 0.256, 0.023, 0.023, deep);
  for (let i = 0; i < 10; i++) band(-0.128 + i * 0.022, 0.013, 0.025, 0.024, blue);
  band(-0.236, 0.056, 0.001, 0.043, gold);
  band(-0.18, 0.039, 0.043, 0.028, green);
  band(-0.141, 0.025, 0.033, 0.033, gold);
  band(0.084, 0.026, 0.03, 0.039, gold);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  return new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
}

// Fasten the blade diagonally across the pack, with the axe head up.
export function stowedWeapon(pack) {
  let current, mesh;
  return (kind, cloak, draw) => {
    if (!kind) {
      if (mesh) mesh.visible = false;
      return;
    }
    if (!mesh) {
      mesh = new T.Mesh(
        forgeShape(kind),
        new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
      );
      mesh.name = 'Carried weapon';
      pack.add(mesh);
    }
    if (current !== kind) {
      current = kind;
      mesh.geometry = forgeShape(kind);
    }
    const axe = kind === 'cinder';
    mesh.position.set(axe ? 0.281 : -0.259, axe ? -0.169 : 0.48, cloak ? 0.315 : 0.405);
    mesh.rotation.set(-0.088, 0, axe ? 0.696 : Math.PI + 0.696);
    mesh.scale.setScalar((axe ? 0.618 : 0.693) * (1 - ease(draw * 2.5)));
    mesh.visible = draw < 0.4;
  };
}

// Keep a narrow halo readable when the sword is edge-on. Extrude in
// camera space along the projected blade normal, without a bloom pass.
function bladeLight(weapon) {
  const pulse = { value: 0 },
    heat = { value: 0 };
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { pulse, heat, flame: { value: new T.Color() } },
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord = uv;
        vec4 p = modelViewMatrix * vec4(0., uv.y*1.65, 0., 1.);
        vec3 axis = modelViewMatrix[1].xyz;
        vec2 n = vec2(-axis.y,axis.x) * p.z - vec2(-p.y,p.x) * axis.z;
        float r = length(modelViewMatrix[0].xyz);
        p.xy += (uv.x-.5)*.51*r*n / max(length(n),.0001);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform float pulse,heat;
      uniform vec3 flame;
      varying vec2 coord;
      void main(){
        float x = abs(coord.x - .5)*2.;
        float y = coord.y;
        float along = smoothstep(.05,.15,y)*(1.-smoothstep(.76,.97,y));
        float glint = max(0.,1.-abs(y - pulse)*10.);
        float aura = (1.-x)*(1.-x)*along*(.26+heat*.37+glint*.6);
        float fleck = pow(glint,8.)*(1.-x)*.53;
        gl_FragColor = vec4(mix(flame,vec3(1.,.86,.44),glint),aura+fleck*along);
        #include <colorspace_fragment>
      }`,
  });
  const light = new T.Mesh(new T.PlaneGeometry(0.51, 1.65), material);
  light.frustumCulled = false;
  weapon.add(light);
  return (t, power, kind) => {
    const tint = material.uniforms.flame.value;
    if (kind) tint.set(glows[kind]);
    else tint.setRGB(0.03, 0.9, 0.84);
    pulse.value = ((t * 0.86) % 2.65) - 0.3;
    heat.value = power;
  };
}

// Sample the blade in world space. A rushing step and a change of facing
// then leave the afterimage behind, even when the camera is orbiting.
function sweep(root, weapon) {
  const bands = [
    [0.14, 0x0d8bbb, 0],
    [0.67, 0x17ebdb, 0.39],
    [0.86, 0xa1fcf5, 0.48],
    [0.885, 0xecffff, 0.83],
    [0.895, 0x57faff, 0.15],
    [0.96, 0x26eee4, 0.57],
    [0.984, 0xecffff, 1],
    [0.995, 0xffedab, 0.79],
    [1.035, 0xffd72c, 0],
    [1.072, 0xf8efaa, 0],
    [1.082, 0xfffbbe, 0.69],
    [1.097, 0xffd72c, 0],
  ];
  const samples = Array.from({ length: 24 }, () => ({ a: new T.Vector3(), b: new T.Vector3(), time: -1 }));
  const n = bands.length,
    stride = 4,
    rows = (samples.length - 1) * stride + 1,
    geo = new T.BufferGeometry();
  const indices = [],
    pt = new T.BufferAttribute(new Float32Array(rows * n * 3), 3),
    tint = new T.BufferAttribute(new Float32Array(rows * n * 4), 4);
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < n; j++) {
      const k = i * n + j,
        c = new T.Color(bands[j][1]);
      tint.setXYZ(k, c.r, c.g, c.b);
      if (i && j) indices.push(k - 1, k, k - n, k - n, k - n - 1, k - 1);
    }
  geo.setIndex(indices);
  geo.setAttribute('position', pt.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color', tint.setUsage(T.DynamicDrawUsage));
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    }),
  );
  mesh.visible = false;
  mesh.frustumCulled = false;
  root.add(mesh);
  const inv = new T.Matrix4(),
    point = new T.Vector3();
  const a = new T.Vector3(),
    b = new T.Vector3();
  let last = -1,
    count = 0;
  // Cubic interpolation of both edges avoids angular creases when only
  // a handful of game frames fit inside the fastest part of the swing.
  function interpolate(out, i, key, u) {
    const L = samples[Math.max(0, i - 1)],
      A = samples[i],
      B = samples[i + 1],
      R = samples[Math.min(count - 1, i + 2)];
    const d = (A.time - B.time) * u * (1 - u);
    const l = ((1 - u) * d) / (L.time - B.time);
    const r = (u * d) / (A.time - R.time);
    out
      .lerpVectors(A[key], B[key], ease(u))
      .addScaledVector(L[key], -l)
      .addScaledVector(B[key], l)
      .addScaledVector(A[key], r)
      .addScaledVector(R[key], -r);
  }
  let lastTint;
  return (time, attack, progress, kind) => {
    if (lastTint !== kind) {
      lastTint = kind;
      const core = new T.Color(glows[kind] ?? 0xffffff);
      for (let j = 0; j < n; j++) {
        const c = new T.Color(bands[j][1]);
        if (kind && j < 6) c.lerp(core, j === 3 ? 0.27 : 0.92);
        for (let i = j; i < tint.count; i += n) tint.setXYZ(i, c.r, c.g, c.b);
      }
      tint.needsUpdate = true;
    }
    mesh.visible = false;
    if (!attack || progress < 0.16 || progress > 0.85) {
      count = 0;
      return;
    }
    weapon.updateWorldMatrix(true, false);
    inv.copy(root.matrixWorld).invert();
    if (progress < last || time - samples[0].time > 0.11 || time < samples[0].time) count = 0;
    last = progress;
    if (!count || time > samples[0].time) {
      const current = samples.pop();
      current.a.set(0, 0, 0).applyMatrix4(weapon.matrixWorld);
      current.b.set(0, tip, 0).applyMatrix4(weapon.matrixWorld);
      current.time = time;
      samples.unshift(current);
      count = Math.min(count + 1, samples.length);
    }
    const strength = ease((progress - 0.16) / 0.16) * ease((0.85 - progress) / 0.29);
    let row = 0;
    for (; row < (count - 1) * stride; row++) {
      const i = Math.floor(row / stride),
        f = row / stride - i;
      const fade = 1 - ease((time - mix(samples[i].time, samples[i + 1].time, f)) / 0.135);
      interpolate(a, i, 'a', f);
      interpolate(b, i, 'b', f);
      for (let j = 0; j < n; j++) {
        const k = row * n + j,
          [u, , alpha] = bands[j];
        point.lerpVectors(a, b, mix(0.982, u, fade)).applyMatrix4(inv);
        pt.setXYZ(k, point.x, point.y, point.z);
        tint.setW(k, fade * strength * alpha);
      }
      if (fade === 0) {
        row++;
        break;
      }
    }
    pt.needsUpdate = tint.needsUpdate = true;
    geo.setDrawRange(0, 6 * Math.max(0, row - 1) * (n - 1));
    mesh.visible = row > 1;
  };
}

// Each key is in degrees relative to the traveler's forward axis.
// The body winds up first. The wrist leads the edge through the center
// of the cut and the shoulder follows through as the weight settles.
// Hip yaw, chest yaw, lean, arm azimuth, lift, flex, blade azimuth,
// elevation, blade roll, free arm swing, hip drop (metres).
const guard = [-9, -19, 9, 54, -46, 50, 80, -24, 54, 12, 0.063];
const cuts = [
  [
    [-23, -53, 3, 85, 4, 68, 127, 33, 31, 34, 0.11],
    [24, 57, 23, -75, -26, 27, -114, -23, 25, -57, 0.145],
  ],
  [
    [28, 52, 22, -67, -37, 66, -108, -22, -29, -47, 0.155],
    [-22, -45, 4, 74, 19, 32, 109, 30, -25, 45, 0.046],
  ],
  [
    [-26, -41, -6, 32, 54, 49, 67, 86, 74, 15, 0.055],
    [19, 29, 38, -27, -27, 23, -39, -24, 69, -59, 0.176],
  ],
];
const flinch = [-11, -35, -20, 74, -26, 51, 99, -11, -5, 15, 0.124];
const kneel = [-6, -21, 58, 60, -57, 58, 74, -8, 29, 15, 0.409];
const slip = [-17, -32, 36, 97, -53, 36, 129, -13, 4, 21, 0.229];

export function swordplay(root, pelvis, torso, head, arms) {
  const { shoulder, elbow, hand } = arms[1];
  const weapon = forge();
  weapon.name = 'Drawn weapon';
  const standard = weapon.geometry;
  let drawn;
  // The closed fist's thumb is on the -Z side. Cant the grip so that
  // the knuckles extend toward the point when the wrist straightens.
  const cant = 0.82;
  weapon.position.set(-0.012, -0.085, -0.004);
  weapon.rotation.x = -PI / 2 - cant;
  hand.add(weapon);
  const trace = sweep(root, weapon),
    shine = bladeLight(weapon);
  const original = weapon.children.slice();
  const props = {};
  let held = 'sword',
    blocking = false;
  const euler = new T.Euler(),
    target = new T.Quaternion(),
    chest = new T.Quaternion();
  const grip = new T.Quaternion().setFromEuler(new T.Euler(cant, 0, 0));
  const pose = guard.slice(),
    lastPose = guard.slice(),
    start = guard.slice();
  let previous = 'idle',
    combo = -1,
    recoverAt = -1,
    previousTime = -1,
    walk = 0;
  let weight = 0,
    attack = false,
    progress = 0,
    sway = 0,
    stance = 0,
    step = 0,
    shift = 0,
    dip = 0,
    hurt = 0;
  function prepare(state, t, travel, lift) {
    const c = state.combat;
    weight = c?.draw ?? 0;
    weapon.visible = weight > 0.001;
    if (!weapon.visible) {
      previous = 'idle';
      for (let i = 0; i < guard.length; i++) lastPose[i] = start[i] = guard[i];
      recoverAt = previousTime = -1;
      trace(t, false, 0);
      return;
    }
    drawn = worn(state, weapons);
    weapon.geometry = drawn ? forgeShape(drawn) : standard;
    const action = c.action;
    held = c.arm || 'sword';
    blocking = c.block;
    if (held !== 'sword' && !props[held]) props[held] = tool(held, weapon);
    if (held === 'axe' && state.wild?.wood && !props.axe.userData.torch) {
      const flame = new T.Mesh(new T.OctahedronGeometry(0.089), new T.MeshBasicMaterial({ color: 0xff8f22 }));
      flame.position.y = 0.98;
      props.axe.add(flame);
      props.axe.userData.torch = flame;
    }
    const ember = props.axe?.userData.torch;
    if (ember) {
      ember.visible = !!state.wild?.wood;
      ember.scale.y = 2.3 + 0.67 * sin(19 * t);
    }
    const custom = held === 'sword' || drawn === 'cinder';
    weapon.material.visible = custom;
    for (const part of original) part.visible = custom;
    for (const [key, g] of Object.entries(props)) g.visible = key === held && !custom;
    const changed = previous !== action || combo !== c.combo || c.progress < progress;
    if (changed) {
      // Preserve the finishing pose for a buffered follow-up. A lone
      // stroke instead comes back to guard with a lower, slower return.
      for (let j = 0; j < start.length; j++) start[j] = lastPose[j];
      recoverAt = t;
    }
    previous = action;
    combo = c.combo;
    progress = c.progress;
    attack = action === 'attack';
    const dodge = action === 'dodge';
    const top = action === 'down';
    const speed = travel * (1 - lift);
    const special = attack ? motion(c, drawn) : null;
    const curve = attack ? (special?.curve ?? cuts[c.combo]) : null;
    const a = attack ? curve[0] : dodge ? slip : top ? kneel : flinch;
    const b = attack ? curve[1] : a;
    const cut = special && c.art ? ease(special.phase) :
      combo === 2
        ? ease((progress - 0.156) / 0.358)
        : ease((progress - (combo === 1 ? 0.201 : 0.185)) / 0.411);
    const idle = action === 'idle';
    const amount = idle
      ? ease((t - recoverAt) / 0.31)
      : top
        ? ease(progress / 0.38)
        : ease(progress / (attack ? (c.art === 'briar' ? 0.1 : 0.19) : 0.23));
    const settle =
      top || idle ? 0 : attack ? 0.26 * ease((progress - 0.64) / 0.36) : ease((progress - 0.5) / 0.5);
    for (let j = 0; j < pose.length; j++) {
      const key = idle ? guard[j] : mix(a[j], b[j], cut);
      lastPose[j] = mix(mix(start[j], key, amount), guard[j], settle);
      pose[j] = lastPose[j];
    }
    if (c.art && special) {
      const drive = sin(PI * ease(special.phase));
      pose[10] += drive * (c.art === 'briar' ? 0.027 : 0.053);
      pose[9] -= drive * 18;
    }
    if (blocking) pose.splice(0, 10, 0, -20, 4, -26, -9, 58, -49, 39, 22, 65);
    else if (held === 'bow') pose.splice(0, 10, 12, 36, 4, 5, -4, 10, 0, 88, 0, 37 + 44 * c.charge);
    else if (held === 'spear' && attack)
      pose.splice(0, 10, 6, 14, 14, 2, -8, 67 - 61 * sin(progress * PI), 0, -1, 2, -51);
    if (idle) pose[7] -= 4 * sin(PI * amount);
    for (let j = 0; j < pose.length - 1; j++) pose[j] *= rad;
    const dt = t - previousTime;
    walk = mix(walk, idle ? speed : 0, dt < 0 ? 1 : 1 - Math.exp(-dt * 27));
    previousTime = t;
    pose[2] += 0.19 * walk;
    pose[3] += 0.46 * walk;
    pose[5] -= 0.24 * walk;
    pose[6] += 0.76 * walk;
    pose[7] += 0.11 * walk;
    pose[7] += 0.024 * cos(t * 3) * (idle ? 1 : 0);
    pose[4] += 0.034 * sin(t * 3) * (idle ? 1 : 0);
    step = attack ? sin(PI * ease((progress - 0.11) / 0.72)) : 0;
    dip = dodge ? amount * (1 - settle) : 0;
    hurt = action === 'hurt' || top ? amount * (1 - settle) : 0;
    const direction = dodge ? c.dodgeYaw - state.yaw : 0;
    sway = sin(direction) * dip;
    shift = cos(direction) * dip;
    stance = weight * (1 - lift) * (1 - walk);
    pelvis.position.y -= stance * (pose[10] - 0.105 * dip + 0.008 * sin(t * 4));
    pelvis.position.x += stance * (sway * 0.073 + pose[0] * 0.1);
    pelvis.position.z += stance * (-0.055 * step - 0.064 * shift);
    pelvis.rotation.y = mix(pelvis.rotation.y, pose[0], stance);
  }

  // Widen the contact points before solving leg IK, keeping both soles
  // at the sampled ground rather than tilting the whole character.
  function plant(leg, side, grade, cross) {
    if (!weapon.visible || !stance) return;
    const x = side * (0.206 + 0.046 * step + 0.086 * dip);
    const z = side * (0.141 + 0.125 * step + 0.084 * shift);
    const target = leg.target;
    // The retreating boot releases first, then the lead boot catches
    // the slide. Their separation follows the actual evade direction.
    const lead = side * (sway - shift);
    const raise = 0.146 * dip * (1 + lead * cos(PI * progress));
    target.x = mix(target.x, x, stance);
    target.z = mix(target.z, z, stance);
    target.y = mix(target.y, 0.115 + x * cross - z * grade + raise, stance);
    leg.sole.x = mix(leg.sole.x, Math.atan(grade) - raise * 1.43, stance);
    leg.sole.y = mix(leg.sole.y, -side * 0.23, stance);
  }
  function finish(t) {
    if (!weapon.visible) return;
    const [, twist, lean, az, lift, bend, yaw, pitch, roll, counter] = pose;
    torso.rotation.set(
      mix(torso.rotation.x, -lean - 0.27 * shift, weight),
      mix(torso.rotation.y, twist - pelvis.rotation.y, weight),
      mix(torso.rotation.z, 0.1 * twist - 0.56 * sway, weight),
      'YXZ',
    );
    head.rotation.x = mix(head.rotation.x, 0.67 * lean - 0.18 * hurt, weight);
    head.rotation.y = mix(head.rotation.y, -0.84 * twist, weight);
    head.rotation.z = mix(head.rotation.z, 0.29 * sway, weight);
    const free = arms[0];
    free.shoulder.rotation.x = mix(free.shoulder.rotation.x, counter, weight);
    free.shoulder.rotation.z = mix(free.shoulder.rotation.z, -0.37 - 0.41 * step - 0.42 * dip, weight);
    free.elbow.rotation.x = mix(free.elbow.rotation.x, 0.86 + 0.66 * hurt - 0.45 * step, weight);
    // Aim the arm in the same space as the sword. Compensate for the
    // twisting rib cage, then for the moving elbow at the wrist.
    chest.multiplyQuaternions(pelvis.quaternion, torso.quaternion);
    target.setFromEuler(euler.set(PI * 0.5 + lift - bend * 0.5, -az, 0, 'YXZ'));
    shoulder.quaternion.slerp(target.premultiply(chest.invert()), weight);
    elbow.rotation.x = mix(elbow.rotation.x, bend, weight);
    chest.invert().multiply(shoulder.quaternion).multiply(elbow.quaternion).invert();
    target.setFromEuler(euler.set(pitch, -yaw, roll, 'YXZ')).multiply(grip);
    hand.quaternion.slerp(target.premultiply(chest), weight);
    weapon.scale.set(ease(weight * 1.83), ease(weight), ease(weight * 1.83));
    if (weapon.material.visible) shine(t, 1 - weight + step, drawn);
    trace(t, attack, progress, drawn);
  }
  return { prepare, plant, finish };
}
