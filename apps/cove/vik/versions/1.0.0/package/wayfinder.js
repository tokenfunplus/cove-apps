import * as T from './three.js';
import { Batch } from './village.js';
import { smooth, clamp } from './valley.js';

const { PI, cos, sin, hypot, atan2 } = Math;
const turn = 2 * PI,
  X = 391,
  Z = -2094;
const night = 0x14273b,
  blue = 0x16475b,
  bronze = 0x9e4b21,
  brass = 0xd78b37,
  gold = 0xffce56,
  light = 0xfff0a8,
  jade = 0x18eed6,
  glass = 0x019ca4;

// The compass face echoes the eight-point calendar, with a hinged bail, a
// sighting ring and a free needle. The plates have painted highlights so
// their fine engravings remain legible in the shadow of the crystal.
function instrument() {
  const frame = new Batch(),
    needle = new Batch(),
    plinth = new Batch();
  const jewel = new T.OctahedronGeometry(1),
    disc = new T.CylinderGeometry(1, 1, 1, 48);
  const finish = new T.MeshBasicMaterial({ vertexColors: true });
  function rim(r, tube, z, c) {
    frame.add(new T.TorusGeometry(r, tube, 6, 56), 0, 0, z, 1, 1, 1, c);
  }
  function layer(r, d, z, c) {
    frame.add(disc, 0, 0, z, r, d, r, c, 0, 0, 0, PI / 2);
  }
  layer(0.226, 0.073, 0, bronze);
  layer(0.219, 0.08, 0, brass);
  layer(0.209, 0.016, 0.041, night);
  layer(0.152, 0.008, 0.048, blue);
  layer(0.205, 0.012, -0.041, night);
  rim(0.198, 0.006, -0.048, gold);
  rim(0.157, 0.004, -0.048, glass);
  layer(0.093, 0.008, -0.048, blue);
  layer(0.032, 0.015, -0.055, gold);
  layer(0.022, 0.015, -0.061, jade);
  rim(0.221, 0.009, 0.035, gold);
  rim(0.211, 0.004, 0.046, light);
  rim(0.165, 0.005, 0.053, brass);
  rim(0.153, 0.003, 0.053, jade);
  rim(0.127, 0.002, 0.054, glass);
  frame.add(new T.TorusGeometry(0.046, 0.009, 6, 24), 0, 0.277, 0, 1, 1, 1, gold);
  frame.box(0, 0.232, 0, 0.061, 0.031, 0.049, brass);
  const mount = new T.TorusGeometry(0.254, 0.006, 6, 64);
  frame.add(mount, 0, 0, 0, 1, 1, 1, brass, 0, 0, 0, 0.35);
  for (let i = 0; i < 48; i++) {
    const a = (i * turn) / 48,
      c = cos(a),
      s = sin(a);
    frame.box(0.19 * s, 0.19 * c, 0.053, 0.005, i % 3 ? 0.014 : 0.033, 0.006, i % 3 ? gold : light, 0, -a);
    if (i % 3 === 0)
      frame.add(jewel, 0.178 * s, 0.178 * c, -0.048, 0.013, 0.014, 0.009, i % 6 ? jade : gold);
    if (i % 6) continue;
    frame.add(jewel, 0.088 * s, 0.088 * c, -0.052, 0.027, i % 12 ? 0.055 : 0.08, 0.011, brass, 0, -a);
    frame.add(
      jewel,
      0.088 * s,
      0.088 * c,
      -0.055,
      0.018,
      i % 12 ? 0.04 : 0.07,
      0.011,
      i % 12 ? gold : light,
      0,
      -a,
    );
    frame.add(jewel, 0.224 * s, 0.224 * c, 0.041, 0.029, 0.047, 0.019, bronze, 0, -a);
    frame.add(jewel, 0.224 * s, 0.224 * c, 0.047, 0.025, 0.043, 0.017, gold, 0, -a);
    frame.add(jewel, 0.224 * s, 0.224 * c, 0.059, 0.014, 0.027, 0.012, i % 12 ? glass : jade, 0, -a);
    const n = i % 12 ? 0.108 : 0.158;
    needle.add(
      jewel,
      n * 0.5 * s,
      n * 0.5 * c,
      0.064,
      0.032,
      n * 0.54,
      0.018,
      i % 12 ? brass : gold,
      0,
      -a,
    );
    needle.add(
      jewel,
      n * 0.53 * s,
      n * 0.53 * c,
      0.069,
      0.016,
      n * 0.41,
      0.019,
      i % 12 ? gold : light,
      0,
      -a,
    );
  }
  needle.add(jewel, 0, 0.085, 0.074, 0.026, 0.088, 0.017, light);
  needle.add(jewel, 0, -0.066, 0.075, 0.019, 0.081, 0.016, jade);
  needle.add(disc, 0, 0, 0.079, 0.045, 0.022, 0.045, bronze, 0, 0, 0, PI / 2);
  needle.add(disc, 0, 0, 0.091, 0.038, 0.011, 0.038, gold, 0, 0, 0, PI / 2);
  needle.add(new T.IcosahedronGeometry(1), 0, 0, 0.099, 0.029, 0.029, 0.021, jade);
  for (const [r, h, c] of [
    [0.77, 0.132, night],
    [0.751, 0.146, brass],
    [0.7, 0.16, blue],
    [0.499, 0.165, gold],
    [0.479, 0.17, night],
    [0.28, 0.175, glass],
    [0.257, 0.18, night],
  ]) {
    plinth.add(disc, 0, h / 2, 0, r, h, r, c);
  }
  for (let i = 0; i < 24; i++) {
    plinth.at(0, 0, 0, (turn * i) / 24, () => {
      const cardinal = i % 3 === 0;
      plinth.add(
        jewel,
        0,
        0.164,
        0.597,
        cardinal ? 0.066 : 0.031,
        0.026,
        cardinal ? 0.102 : 0.044,
        cardinal ? gold : brass,
      );
      if (cardinal) {
        plinth.add(jewel, 0, 0.18, 0.597, 0.031, 0.018, 0.052, jade);
        plinth.add(jewel, 0, 0.174, 0.39, 0.031, 0.012, 0.121, light);
      }
    });
  }
  const plate = plinth.mesh(finish),
    dial = frame.mesh(finish),
    pointer = needle.mesh(finish);
  dial.add(pointer);
  return { plate, dial, pointer };
}

// View-facing glints keep a narrow golden thread visible against both
// light sky and the shaded ruin without covering the engraving.
function beacon() {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { glow: { value: 1 }, warp: { value: 0 } },
      vertexShader: `
      varying vec2 xy;
      void main(){
        xy=position.xy;
        vec4 eye=modelViewMatrix[3];
        eye.xy+=position.xy*vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
        gl_Position=projectionMatrix*eye;
      }
    `,
      fragmentShader: `
      uniform float glow,warp;
      varying vec2 xy;
      void main(){
        vec2 p=abs(xy);
        float halo=pow(max(0.,1.-length(p)),2.);
        float crosslight=pow(max(0.,1.-p.x-p.y-21.*p.x*p.y),2.);
        vec3 col=mix(vec3(1.,.49,.094), vec3(.12,.96,1.),warp);
        gl_FragColor=vec4(col,glow*(halo*.49+crosslight));
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  mesh.renderOrder = 8;
  return mesh;
}
function magic(root, floor) {
  const halo = beacon(),
    ray = beacon();
  const bits = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 96);
  bits.frustumCulled = false;
  bits.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const color = new T.Color(),
    scale = new T.Vector3(),
    mat = new T.Matrix4();
  for (let i = 0; i < bits.count; i++)
    bits.setColorAt(i, color.setHex(i % 5 === 0 ? jade : i % 3 ? light : gold));
  root.add(bits, halo, ray);
  let compass, angle;
  return (p, dt, time, warp, take) => {
    root.visible = true;
    const arriving = warp >= 0,
      collecting = take >= 0;
    const arc = collecting ? smooth(0.08, 1.04, take) : 0;
    const lift = sin(arc * PI);
    const reveal = arriving || collecting ? 1 : smooth(4, 3.26, p.combat.celebration || 0);
    const fade = arriving
      ? 1 - smooth(0.08, 1.22, warp)
      : collecting
        ? 1 - smooth(0.68, 1.23, take)
        : reveal;
    const clock = arriving ? warp : take;
    const x = arriving ? p.x : X + (p.x - X) * arc + lift * 0.53 * cos(arc * turn);
    const z = arriving ? p.z : Z + (p.z - Z) * arc + lift * 0.53 * sin(arc * turn);
    const h = arriving ? p.y : floor;
    // The center tile remains walkable. Lift the dial clear of the traveler
    // or their mount as they cross it, then settle it into the pickup arc.
    const distance = hypot(p.x - X, p.z - Z);
    const clear = (0.68 + 1.15 * (p.mount || 0)) * smooth(1.58, 0.46, distance);
    const rest = 1.64 + 0.089 * sin(time * 2.45) + clear + 1.24 * (1 - reveal);
    const y = arriving ? 1.05 : rest * (1 - arc) + lift * 1.32 + arc * (p.y - h + 1.26);
    if (!arriving) {
      if (!compass) {
        compass = instrument();
        root.add(compass.plate, compass.dial);
      }
      const { dial, plate, pointer } = compass;
      plate.visible = dial.visible = fade > 0;
      plate.scale.setScalar(fade);
      dial.position.set(x - X, y, z - Z);
      const target = atan2(p.x - X, p.z - Z);
      if (angle === undefined) angle = target;
      if (distance > 0.16) {
        const d = target - angle;
        angle += atan2(sin(d), cos(d)) * (1 - Math.exp(-13 * dt));
      }
      dial.rotation.set(
        -0.235 + 0.096 * sin(time * 1.6),
        angle + 0.34 * cos(time * 1.42) + turn * arc,
        0.093 * sin(time * 1.22),
        'YXZ',
      );
      dial.scale.setScalar(fade * (1 + 0.39 * lift));
      pointer.rotation.z = 0.25 * sin(time * 1.6) + 0.059 * sin(time * 7) - arc * turn;
    } else if (compass) compass.plate.visible = compass.dial.visible = false;
    root.position.set(arriving ? p.x : X, h, arriving ? p.z : Z);
    const pulse = 0.94 + 0.12 * sin(time * 3.35);
    ray.position.set(0, arriving ? 1.55 : 3.15, 0);
    ray.scale.set(arriving ? 1.63 : 0.185, arriving ? 2.45 : 3.63, 1);
    ray.material.uniforms.warp.value = halo.material.uniforms.warp.value = arriving ? 1 : 0;
    ray.material.uniforms.glow.value = arriving ? fade * 1.04 : (1 - arc) * pulse * 1.42 * reveal;
    halo.position.set(x - root.position.x, y, z - root.position.z);
    halo.scale.set(arriving ? 2.53 : 1.13, arriving ? 2.06 : 0.91, 1);
    halo.material.uniforms.glow.value = fade * pulse * (arriving ? 1.75 : 0.68 + lift);
    for (let i = 0; i < bits.count; i++) {
      const a = i * 2.39996;
      const seed = 0.5 + 0.5 * cos(72.87 * i);
      let dx, dy, dz, size;
      if (arriving || (collecting && take > 0.75)) {
        const u = clamp((clock - (arriving ? 0 : 0.75) - seed * 0.28) / 1.03);
        const spin = a + u * turn * (i % 2 ? 1 : -1);
        const r = 0.26 + sin(PI * u) * (0.76 + seed * 0.41);
        dx = p.x - root.position.x + sin(spin) * r;
        dz = p.z - root.position.z + cos(spin) * r;
        dy = p.y - h + 0.08 + u * (2.08 + 0.55 * cos(a * 2) + 0.56 * sin(3 * a)) + 0.26 * sin(PI * u);
        size = sin(PI * u) * (0.013 + 0.025 * seed);
      } else {
        const u = (i * 0.417 + time * (0.31 + seed * 0.21)) % 1;
        const r = 0.084 + (0.19 + 0.34 * seed) * sin(PI * u);
        const spin = a + turn * u;
        dx = (x - X) * u + r * cos(spin);
        dz = (z - Z) * u + r * sin(spin);
        dy = 0.14 + u * (i % 3 ? y : y + 3.25);
        size = sin(PI * u) * (0.007 + 0.011 * seed) * (1 - arc) * reveal;
      }
      mat
        .makeRotationZ(0.39 * sin(a + time * 3))
        .scale(scale.set(size, size * (i % 4 ? 2.14 : 4.51), size))
        .setPosition(dx, dy, dz);
      bits.setMatrixAt(i, mat);
    }
    bits.instanceMatrix.needsUpdate = true;
  };
}
export function createWayfinder(scene, height) {
  let draw, root;
  function build() {
    root = new T.Group();
    root.visible = false;
    scene.add(root);
    draw = magic(root, height(X, Z));
  }
  function update(p, dt, time) {
    const warp = p.time - p.warpTime;
    const take = p.time - p.dialTime;
    const arriving = warp >= 0 && warp < 1.36;
    const collecting = p.hasDial && take >= 0 && take < 2.08;
    const nearby = p.combat?.cleared && !p.combat.replay && hypot(p.x - X, p.z - Z) < 76;
    if (!arriving && (!nearby || (p.hasDial && !collecting))) {
      if (root) root.visible = false;
      return;
    }
    if (!draw) build();
    draw(p, dt, time, arriving ? warp : -1, collecting ? take : -1);
  }
  update.prepare = (gpu) => {
    if (draw) return;
    build();
    gpu.compile(root);
  };
  return update;
}
