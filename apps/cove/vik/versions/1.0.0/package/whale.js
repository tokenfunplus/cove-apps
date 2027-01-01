import * as T from './three.js';
import { smooth, randomStream } from './valley.js';
import { shoreline } from './strand.js';

const { sin, cos, PI, abs, max, min, hypot, sqrt } = Math;
const tau = 2 * PI;

// Choose the crossing once, while the animal is submerged. It keeps its
// course even when the player brakes, turns or follows the spout.
export function crossingCourse(p, height, side = 1) {
  if (p.x > -775 || p.x > shoreline(p.z) - 18 || height(p.x, p.z) > -3.5) return null;
  const heading = p.yaw,
    fx = sin(heading),
    fz = -cos(heading);
  const angle = heading + side * 1.23;
  const vx = sin(angle) * 6.45,
    vz = -cos(angle) * 6.45;
  const lead = 30 + min(p.speed, 32) * 1.94;
  const x = p.x + fx * lead + side * fz * 5,
    z = p.z + fz * lead - side * fx * 5;
  for (let t = -4; t <= 9; t += 1.6) {
    for (const dx of [-6, 0, 6]) {
      if (height(x + vx * t + dx * cos(angle), z + vz * t + dx * sin(angle)) > -3.9) return null;
    }
  }
  return { x, z, vx, vz, angle };
}

function humpback() {
  const vertices = [],
    colors = [],
    indices = [];
  const rgb = new T.Color();
  const rand = randomStream(149);
  function grid(cols, rows, fn, reverse = false) {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const [x, y, z, tint, k = 1] = fn(i / cols, j / rows, i, j);
        const b = vertices.length / 3,
          a = b - cols - 1;
        vertices.push(x, y, z);
        rgb.setHex(tint);
        colors.push(rgb.r * k, rgb.g * k, rgb.b * k);
        if (i && j) {
          if (reverse) indices.push(a - 1, b - 1, a, a, b - 1, b);
          else indices.push(a - 1, a, b - 1, a, b, b - 1);
        }
      }
  }
  function spot(x, y, z, w, h, l, c, facets = 8) {
    grid(facets, 6, (u, v) => {
      const a = u * tau,
        b = PI * (v - 0.5);
      return [x + w * sin(a) * cos(b), y + h * sin(b), z + l * cos(a) * cos(b), c];
    });
  }
  const navy = 0x17334e,
    back = 0x315776,
    silver = 0xa8d4db,
    ivory = 0xe2efdb;
  const spine = [
    [-13, 0.015, 0.02, 0.37],
    [-12.78, 1.08, 0.44, 0.4],
    [-12.04, 1.87, 0.77, 0.49],
    [-10.4, 2.42, 1.3, 0.58],
    [-8.35, 2.8, 1.86, 0.46],
    [-6.47, 2.94, 2.34, 0.24],
    [-4.1, 3.04, 2.75, 0.04],
    [-1.1, 2.97, 2.72, 0.03],
    [1.85, 2.57, 2.36, 0.032],
    [4.22, 1.95, 1.93, 0.081],
    [6.51, 1.28, 1.32, 0.095],
    [9, 0.73, 0.85, 0.053],
    [10.64, 0.53, 0.51, 0.061],
    [11.48, 0.23, 0.14, 0.02],
  ];
  const radius = new T.CatmullRomCurve3(spine.map(([z, w, h]) => new T.Vector3(z, w, h)));
  const rows = Array.from({ length: 94 }, (_, i) => {
    const t = i / 93,
      v = t * (spine.length - 1),
      a = min(spine.length - 2, Math.floor(v));
    const { x: z, y: w, z: h } = radius.getPoint(t);
    return { z, w, h, c: spine[a][3] + (spine[a + 1][3] - spine[a][3]) * (v - a) };
  });
  grid(84, 93, (u, v, i, j) => {
    const a = (u - 0.5) * tau,
      { z, w, h, c } = rows[j];
    const d = cos(a),
      s = sin(a);
    const fold = d < -0.18 && z < -0.5 ? 0.051 * cos(42 * a + 0.9 * v) : 0;
    const edge = -0.42 + 0.05 * sin(a * 7 + z * 1.6) + 0.08 * sin(z * 0.48 + 0.71);
    const top = d > 0.52 + 0.13 * cos(z * 0.71) + 0.023 * sin(17 * a);
    const lip = z < -6 && abs(d + 0.035) < 0.055;
    const tint = lip ? 0x081d30 : d < edge ? (d < -0.78 ? ivory : silver) : top ? back : navy;
    const mottled =
      0.96 +
      0.041 * sin(a * 18 + z) +
      0.035 * cos(z * 4.33 - a * 7) +
      0.077 * sin(z * 1.38 + 1.61 * a) +
      fold * 3;
    return [s * (w + fold), c + d * (h + fold), z, tint, mottled];
  });
  for (const s of [-1, 1]) {
    // The curved flukes have a notched trailing edge and a scalloped rim.
    grid(
      28,
      34,
      (u, v) => {
        const a = u * tau,
          f = sin(v * PI);
        const x = 0.017 + v * 5.21;
        const chord = 1.02 * sqrt(1 - v) + 0.74 * f;
        const sweep = 11.12 + 2.42 * v * v + 0.26 * f;
        const edge = cos(a) > 0.3 ? 0.11 * sin(v * 48) * f : 0;
        return [
          s * x,
          0.15 + 0.41 * sin(v * PI * 1.5) + 0.32 * (1 - v ** 2) * sin(a),
          sweep + cos(a) * chord + edge,
          sin(a) < -0.13 ? ivory : v > 0.94 ? silver : navy,
          0.87 + 0.26 * f + 0.1 * cos(12 * u),
        ];
      },
      s > 0,
    );
    grid(
      20,
      27,
      (u, v) => {
        const a = u * tau;
        const rad = (0.64 + 0.53 * sin(v * PI)) * (1 - v ** 4);
        const scallop = sin(42 * v) * 0.095;
        return [
          s * (2.13 + 4.91 * v),
          -0.34 - 0.7 * sin(PI * v) + 0.31 * rad * sin(a),
          -4.71 + v * (2.25 + v * 2.07) + cos(a) * (rad + scallop),
          v > 0.44 || sin(a) < 0 ? silver : back,
          0.88 + 0.099 * sin(18 * v),
        ];
      },
      s > 0,
    );
    spot(s * 2.774, 0.45, -7.93, 0.148, 0.24, 0.31, 0x07182b);
    spot(s * 2.9, 0.511, -8.04, 0.041, 0.081, 0.101, 0xffdc93);
    spot(s * 0.36, 2.483, -6.65, 0.216, 0.141, 0.44, 0x132537);
    for (let i = 0; i < 47; i++) {
      const { w, h, z, c } = rows[6 + Math.floor(rand() * 31)],
        a = 0.51 + rand() * 0.85;
      const r = 0.036 + rand() ** 4 * 0.116;
      spot(
        s * (w + 0.018) * sin(a),
        c + (h + 0.016) * cos(a),
        z,
        r,
        r * 0.84,
        r * 1.31,
        i % 5 ? 0x61859b : 0xc1d7ca,
        5,
      );
    }
    for (let i = 0; i < 42; i++) {
      const { w, h, z, c } = rows[36 + Math.floor(rand() * 41)],
        a = 0.88 + rand() * 0.82;
      const r = 0.039 + rand() * 0.066;
      spot(s * w * sin(a), c + h * cos(a), z, r, r * 0.79, r * 1.96, i % 3 ? 0x47718a : 0x6991a1, 5);
    }
  }
  grid(14, 11, (u, v) => {
    const a = u * tau,
      r = (1 - v) ** 1.25;
    return [0.31 * r * sin(a), 1.47 + 1.46 * v, 4.49 + 1.41 * v + 0.56 * v * v + 1.45 * r * cos(a), back];
  });
  const shape = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(vertices, 3);
  shape.setAttribute('position', pos);
  shape.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  shape.setIndex(indices);
  const body = new T.Mesh(
    shape,
    new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 37, specular: 0x75949f }),
  );
  body.frustumCulled = false;
  function animate(age) {
    const arch = smooth(3.4, 6.56, age) * (1 - smooth(6.56, 8.58, age));
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i],
        y = vertices[i + 1],
        z = vertices[i + 2];
      const tail = smooth(0.4, 11.3, z),
        fin = z < 1 ? smooth(2.8, 7, abs(x)) : 0;
      const bend = tail * (0.21 * sin(age * 2.17 - z * 0.236) + 0.86 * arch);
      const joint = max(0, z - 5.25);
      pos.setXYZ(
        i / 3,
        x,
        y * cos(bend) + joint * sin(bend) + fin * (0.52 * sin(age * 1.42) + 0.42),
        z - joint * (1 - cos(bend)) - y * sin(bend),
      );
    }
    pos.needsUpdate = true;
    shape.computeVertexNormals();
    body.rotation.x = 0.098 * (1 - smooth(1.21, 3.15, age)) - 0.32 * smooth(3.4, 5.96, age);
    body.rotation.z = 0.065 * sin(age * 0.88);
    body.position.y = -6.8 + 7.17 * smooth(0.19, 2.28, age) - 12.37 * smooth(4.12, 9.12, age);
  }
  return { body, animate };
}

// Each droplet is launched at the blowhole's position at its birth, so
// momentum carries the spray forward while a finer veil drifts downwind.
function spray() {
  const plume = 2410,
    shoulders = 530,
    count = plume + shoulders + 220,
    rand = randomStream(973);
  const shape = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(count * 3), 3),
    look = new T.BufferAttribute(new Float32Array(count * 2), 2);
  const seed = Array.from({ length: count }, () => [rand(), rand(), rand(), rand(), rand()]);
  shape.setAttribute('position', pos);
  shape.setAttribute('look', look);
  const dust = new T.Points(
    shape,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      attribute vec2 look;varying float opacity;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(look.x*673./max(.4,-p.z),1.,171.);
        opacity=look.y;
      }`,
      fragmentShader: `
      varying float opacity;
      void main(){
        float r=length(gl_PointCoord*2.-1.);
        gl_FragColor=vec4(.864,.964,1.,(1.-smoothstep(.09,1.,r))*opacity);
      }`,
    }),
  );
  dust.frustumCulled = false;
  dust.renderOrder = 25;
  function draw(age, surface, storm) {
    let n = 0;
    for (let i = 0; i < count; i++) {
      const [a, b, c, d, e] = seed[i];
      const angle = b * tau;
      if (i < plume) {
        const birth = 1.93 + 1.89 * a,
          t = age - birth;
        const mist = i < 880,
          jet = i >= 1700;
        const life = jet ? 0.67 + 0.51 * c : mist ? 2.09 + 0.98 * c : 1.56 + 1.44 * d;
        if (t < 0 || t > life) continue;
        const power = (0.81 + 0.19 * sin(PI * a)) * (10.15 + 5.34 * d);
        const radius = jet ? 0.075 + t * (0.18 + 0.96 * c) : 0.045 + t * (0.24 + 1.91 * c * c) + t * t * (mist ? 0.52 : 0.161);
        const z = -6.7 + t * (mist ? 3.95 : jet ? 1.7 : 2.15) + radius * cos(angle);
        const y = 2.77 + power * t - (mist ? 4.83 : 6.61) * t * t;
        if (y < 0.017) continue;
        pos.setXYZ(n, radius * sin(angle) + t * t * (0.36 + 0.54 * storm), y, z);
        look.setXY(
          n,
          jet ? 0.33 + t * (0.52 + 0.36 * e) : mist ? 0.25 + t * (0.52 + 0.62 * e) : 0.046 + e * 0.14,
          (jet ? 0.53 : mist ? 0.215 : 0.89) * (1 - smooth(0.44, 1, t / life)),
        );
      } else {
        // Broken white water and turbulent spray trace both shoulders at
        // the surface, then collect around the flukes during the sound.
        const sounding = i >= plume + shoulders;
        const t = (age + a * 0.67) % 0.67,
          tail = smooth(4.3, 6.74, age);
        const z = sounding ? 8 + 7 * d : -11.6 + 22 * d + tail * 5;
        const opacity = sounding ? smooth(5.44, 6.88, age) * (1 - smooth(7.9, 9.6, age)) : surface;
        if (opacity <= 0) continue;
        const w = sounding ? 1 + 5 * c : 1.17 + 1.72 * sin(PI * d) + 0.66 * c;
        const x = (e < 0.5 ? 1 : -1) * (w + t * (0.75 + 1.14 * c));
        pos.setXYZ(n, x, 0.036 + max(0, t * (b * (sounding ? 5.42 : 2.28) - t * 5.54)), z + t * 6.4);
        look.setXY(n, (0.11 + b * 0.55) * (0.76 + 0.72 * t), opacity * (1 - t / 0.67) * 0.862);
      }
      n++;
    }
    pos.needsUpdate = look.needsUpdate = true;
    shape.setDrawRange(0, n);
  }
  return { dust, draw };
}

export function whalePassage(scene, height) {
  let pack,
    course,
    start = 0,
    next = 0,
    previous = -1,
    side = 1,
    check = 0;
  const rand = randomStream(2841);
  return (p, time) => {
    if (!course) {
      if (time < next || time < check || (!p.swimming && !p.soaring) || p.y > 24 || p.x > -771) return;
      check = time + 0.37;
      course = crossingCourse(p, height, side);
      if (!course) return;
      start = time;
      previous = -1;
      side = -side;
      if (!pack) {
        const root = new T.Group();
        pack = { root, ...humpback(), ...spray() };
        pack.body.layers.enable(3);
        root.add(pack.body, pack.dust);
        scene.add(root);
      }
      pack.root.visible = true;
    }
    const age = time - start;
    const { x, z, vx, vz, angle } = course;
    const { root, animate, draw } = pack;
    root.position.set(x + (age - 2.36) * vx, 0, z + (age - 2.36) * vz);
    const range = hypot(root.position.x - p.x, root.position.z - p.z);
    if (age > 9.7 || range > 226) {
      root.visible = false;
      course = null;
      next = time + 48 + rand() * 64;
      return;
    }
    root.rotation.y = -angle;
    animate(age);
    draw(age, smooth(0.54, 1.56, age) * (1 - smooth(4.1, 6.16, age)), p.rain);
    p.whaleRange = range;
    if (previous < 1.92 && age >= 1.92) p.whaleBreath = p.time;
    if (previous < 7.31 && age >= 7.31) p.whaleDive = p.time;
    previous = age;
  };
}
