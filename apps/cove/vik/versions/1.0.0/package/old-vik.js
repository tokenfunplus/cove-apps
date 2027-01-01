import { armor, crest } from './carapace.js';
import { planting, shore, wake } from './alpine-art.js';
import { weathered, visage } from './patina.js';
import {
  T,
  Batch,
  sweep,
  surface,
  randomStream,
  finish,
  group,
  cone,
  egg,
  pole,
  pebble,
  hoop,
  sides,
  tau,
  gold,
  tar,
  honey,
  red,
  ice,
  flecks,
  cottage,
  bell,
} from './wonder-art.js';
import { turtle, turtleYaw, lakeOffset } from './wonders.js';
const { sin, cos, PI, max, min } = Math;
function schools(parent) {
  const shoals = [];
  for (const s of sides) {
    const b = new Batch();
    for (let k = 0; k < 18; k++) {
      const x = (k % 4) * 0.22,
        y = sin(k * 5.31) * 1.75,
        z = (k - 9) * 0.77;
      const paint = k % 4 ? 0x75acab : 0xffbf45;
      b.add(egg, x, y, z, 0.17, 0.24, 0.61, paint);
      b.add(egg, x, y - 0.09, z, 0.16, 0.16, 0.58, 0xfce6ad);
      b.add(cone, x, y, z - 0.71, 0.21, 0.43, 0.26, paint, 0, 0, 0, PI / 2);
      b.add(egg, x - 0.149 * s, y + 0.06, z + 0.31, 0.05, 0.057, 0.058, 0x1b2831);
    }
    const school = finish(parent, b);
    school.position.set(s * 13.07, 9.14, 0);
    shoals.push(school);
  }
  return (t) =>
    shoals.forEach((m, i) => {
      const a = t * 0.37 + i * PI;
      m.position.z = 5.1 * sin(a);
      m.rotation.y = PI * (0.5 - 0.5 * Math.tanh(6 * cos(a)));
      m.position.y = 9.51 + 0.32 * sin(2 * a);
    });
}
export function drowned(g, map) {
  const b = new Batch(),
    rng = randomStream(155),
    town = group(g);
  b.box(0, -0.55, 0, 27, 1, 27, 0x5a696b, 2);
  for (let k = 0; k < 35; k++)
    for (let i = -4; i <= 4; i++)
      b.box(
        i * 0.88 + (k % 2) * 0.36,
        -0.13 + rng() * 0.028,
        (k - 17) * 0.754,
        0.856,
        0.25,
        0.73,
        [0x989483, 0x837e77, 0x768688][Math.floor(rng() * 3)],
        2,
      );
  for (const s of sides) {
    for (let j = -1; j <= 1; j++) {
      const z = j * 8;
      cottage(
        b,
        s * 7.56,
        0,
        z,
        (-s * PI) / 2,
        [red, 0x31676b, 0xa16b32][1 + s * j],
        [0x56713c, 0x414c58, 0x915037][1 + j],
        0.93,
      );
      b.add(pole, s * 3.6, 1.64, z + 3.64, 0.086, 3.42, 0.086, tar, 6);
      b.add(egg, s * 3.6, 3.21, z + 3.64, 0.21, 0.3, 0.2, 0xffdc88);
      b.add(cone, s * 3.6, 3.58, z + 3.64, 0.32, 0.33, 0.33, tar);
      for (let k = 0; k < 5; k++)
        b.add(
          pole,
          s * (3.7 + 0.23 * cos(k * 2)),
          0.27,
          z + 2.68 + 0.38 * sin(k),
          0.32,
          0.66,
          0.32,
          honey,
          6,
        );
    }
    for (const j of [-4, 4]) {
      sweep(
        b,
        [
          [-3.62, 3.6, j],
          [0, 2.88, j + 0.3],
          [3.62, 3.6, j],
        ],
        0.024,
        tar,
        5,
      );
      for (let k = 1; k <= 8; k++)
        b.add(
          cone,
          k * 0.74 - 3.33,
          2.88 + 0.056 * (k - 4.5) ** 2,
          j + 0.29,
          0.159,
          0.41,
          0.12,
          [0xb94427, 0xe3be60, 0x1e6869][k % 3],
          0,
          PI,
        );
    }
    b.box(s * 2.34, 3.11, -11.92, 1.24, 6.22, 2.41, 0x797774, 2);
    b.box(s * 1.62, 6.68, -11.93, 4.17, 0.7, 3.12, tar, 5, -s * 0.53);
    for (let i = 0; i < 9; i++) b.box(s * 2.61, 6.22 + i * 0.1, -11.95, 1.1, 0.17, 2.86, 0x454845, 3);
    for (let k = 0; k < 25; k++) {
      const y = k * 0.5;
      b.box(s * 2.93, y - 0.12, 12 + k * 0.625, 0.28, 1.68, 0.65, tar, 5);
      if (k % 4 === 0) b.box(s * 2.93, y + 0.46, 12 + k * 0.625, 0.24, 1.58, 0.24, honey, 6);
    }
    b.beam([s * 2.93, 1, 12], [s * 2.93, 13.28, 27.2], 0.15, 0.16, honey);
  }
  for (let j = 0; j < 26; j++) b.box(0, 0.5 * j - 0.25, 12 + j * 0.625, 5.91, 0.51, 0.64, 0x797570, 2);
  b.box(0, 2.4, -13.03, 4, 5, 0.25, 0x162425);
  bell(b, 0, 5.86, -11.77, 1.1);
  finish(town, b, map);
  const wall = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { t: { value: 0 } },
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v;uniform float t;
    void main(){
      float u=v.x+v.z,h=v.y;
      float thread=cos(u*3.+sin(h*.86+t))*sin(h*3.-t+u*.65);
      float caustic=pow(1.-abs(sin(u*1.1+sin(2.*h+t))*cos(1.4*h-t*.81+sin(u*2.3))),14.);
      float lip=smoothstep(11.44,12.08,h+.13*thread);
      vec3 rgb=mix(vec3(.01,.12,.26),vec3(.017,.74,.71),smoothstep(0.,12.,h))+.038*thread+vec3(.25,.57,.62)*caustic*.46+lip;
      gl_FragColor=vec4(rgb,.86+.12*lip);
      #include <colorspace_fragment>
    }`,
  });
  const walls = group(g);
  for (const s of sides) {
    const sheet = (x, z, w, yaw, holder = walls) => {
      const geo = new T.PlaneGeometry(w, 12.24);
      geo.rotateY(yaw);
      geo.translate(x, 6, z);
      const mesh = new T.Mesh(geo, wall);
      holder.add(mesh);
      return mesh;
    };
    sheet(13.5 * s, 0, 27, PI / 2);
    sheet(s * 8.29, 13.5, 10.4, 0);
    if (s === 1) sheet(0, -13.5, 27, 0);
    sheet(s * 3.1, 20.9, 15, PI / 2, town);
  }
  const fish = schools(town);
  return (p) => {
    walls.scale.set(p.split, 1, p.split);
    wall.uniforms.t.value = p.time;
    town.visible = p.split > 0.035;
    town.scale.x = Math.max(0.01, p.split);
    town.scale.z = Math.max(0.01, p.split);
    fish(p.time);
  };
}
export function turtleIsle(lake, map, height) {
  lake.position.set(0, 0, 0);
  shore(lake, height, lakeOffset + 103, -119);
  const g = group(lake),
    plants = planting(g);
  const b = new Batch(),
    rnd = randomStream(432);
  const jade = 0x285452,
    spruceTint = 0x235356,
    pale = 0x689884,
    belly = 0xada384,
    moss = 0x779244;
  // A scalloped skirt of paired scutes frames the flat patch of ground.
  b.add(egg, 0, -0.85, 0, 12.45, 3.83, 12.55, 0x36443e);
  b.add(pole, 0, 2.37, 0, 11.81, 1.51, 11.81, 0x829947);
  for (let j = 0; j < 25; j++) {
    const a = (tau * j) / 25;
    b.at(0, 0, 0, a, () => {
      const y = 2.4 + 0.23 * rnd(),
        w = 1.53;
      for (let k = 0; k < 3; k++) {
        const h = 1 - 0.21 * k;
        surface(b, 18, 7, [0x424c3c, 0x787447, 0x546c44][k], (u, v) => {
          const t = 2 * u - 1,
            m = 1 - t * t,
            s = v * h;
          return [
            t * w * h * (0.91 + 0.13 * sin(v * PI)),
            y - 0.5 + 0.38 * k - 2.14 * s - 0.41 * m * v,
            11.61 + 0.29 * k + 0.88 * s + 0.33 * m + 0.29 * sin(v * PI),
          ];
        });
      }
      sweep(
        b,
        [
          [-w, 1.78, 11.9],
          [-1, 0.04, 12.96],
          [0, -0.67, 13.25],
          [1, 0.04, 12.96],
          [w, 1.78, 11.9],
        ],
        0.062,
        0xa38553,
        7,
      );
      for (let k = 0; k < 5; k++) {
        const x = 2.6 * rnd() - 1.3;
        b.add(
          pebble,
          x,
          2.67,
          11.37 + rnd() * 0.45,
          0.71 + rnd() * 0.46,
          0.47 + rnd() * 0.31,
          0.84,
          k % 2 ? moss : 0x657d43,
        );
        if (j % 3 !== 0)
          sweep(
            b,
            [
              [x, 2.91, 11.7],
              [x + 0.14, 2.55, 12.4],
              [x, 2.12 - rnd(), 12.99],
            ],
            [0.17, 0.19, 0.02],
            k % 2 ? 0x90ad45 : 0x658440,
            6,
            7,
          );
      }
    });
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.34,
      r = 1.7 + 3.3 * rnd(),
      x = -3.82 + r * cos(a),
      z = r * sin(a);
    plants.tree(x, 3.07, z, 4 + 8 * rnd(), 580 + i);
    b.add(pebble, x, 3.15, z, 1.2, 0.62, 0.93, 0x6c803f);
  }
  weathered(g, b, 1.3, 0.15);
  for (let i = 0; i < 362; i++) {
    const r = 11.64 * Math.sqrt(rnd()),
      a = tau * rnd(),
      x = r * sin(a),
      z = r * cos(a);
    if (Math.abs(x) < 1.3 && z > 4) continue;
    plants.flower(x, 3.104, z, 0.24 + rnd() * 0.39, i % 2 ? 2 : 3, 960 + i);
  }
  // A fringe of saxifrage spills over the shell between the plates.
  for (let i = 0; i < 150; i++) {
    const a = (tau * i) / 150;
    plants.flower(11.68 * sin(a), 3.05, 11.68 * cos(a), 0.41 + 0.38 * rnd(), Math.floor(i / 5) % 4, 448 + i);
  }
  for (let i = 0; i < 780; i++) {
    const r = 11.57 * Math.sqrt(rnd()),
      a = tau * rnd();
    plants.grass(r * sin(a), 3.115, r * cos(a), 0.16 + 0.22 * rnd(), i);
  }
  plants.draw();
  const head = group(g, 0, 0.98, -11.18);
  head.rotation.y = PI;
  visage(
    b,
    [
      [-4, 0.2, -1, 0],
      [-2, 2.41, -1.64, 1.09],
      [1.72, 2.33, -1.47, 1.12],
      [4.28, 2.71, -1.49, 1.36],
      [6.28, 2.25, -0.86, 1.39],
      [7.87, 1.29, -0.26, 0.99],
      [8.41, 0.06, -0.14, 0.54],
    ],
    belly,
  );
  visage(
    b,
    [
      [-5, 0.1, -1, 0],
      [-1, 2.29, -1.32, 2.34],
      [1.44, 2.4, -0.71, 2.31],
      [3.23, 2.89, -0.33, 2.81],
      [5.19, 2.71, 0.06, 2.46],
      [6.5, 2.14, 0.31, 1.89],
      [7.83, 1.51, 0.33, 1.51],
      [8.54, 0.67, 0.032, 1.14],
      [8.86, 0.06, -0.41, 0.29],
    ],
    jade,
    0.06,
  );
  for (const s of sides) {
    const line = (pts, r, c) =>
      sweep(
        b,
        pts.map(([x, y, z]) => [s * x, y, z]),
        r,
        c,
        9,
      );
    line(
      [
        [0.01, 0.12, 8.54],
        [1.39, 0.31, 7.93],
        [2.06, 0.28, 6.76],
        [2.64, 0.19, 5.55],
        [2.89, 0.37, 4.62],
      ],
      [0.031, 0.079, 0.081, 0.069, 0.019],
      0x193c40,
    );
    line(
      [
        [0.01, 0.27, 8.49],
        [1.29, 0.59, 8.07],
        [2.12, 0.55, 6.72],
        [2.65, 0.53, 5.8],
      ],
      [0.24, 0.21, 0.15, 0.01],
      0xb8b879,
    );
    b.add(egg, 0.73 * s, 1.14, 8.04, 0.18, 0.13, 0.26, 0x193638);
    // A weathered ridge hoods the small gold iris. Deep interlocking
    // scutes stretch back over the neck, clear of the boardable shell.
    b.at(s * 2.49, 1.43, 5.17, s * 1.03, () => {
      b.add(egg, 0, 0, 0.035, 0.89, 0.457, 0.35, 0x172d30);
      b.add(egg, 0, -0.011, 0.297, 0.33, 0.298, 0.148, 0xd39540);
      b.add(egg, 0, 0.031, 0.38, 0.117, 0.272, 0.092, 0x12171a);
      b.add(egg, -0.122, 0.125, 0.434, 0.051, 0.046, 0.019, 0xfff6db);
      const rim = (p, r, c) =>
        crest(
          b,
          p.map(([x, y, z]) => [x * s, y, z]),
          r,
          c,
          [0, 1, 0],
          0.91,
          0.163,
          9,
          9,
        );
      rim(
        [
          [-1.4, -0.1, -0.02],
          [-0.56, -0.26, 0.27],
          [0.18, -0.297, 0.33],
          [0.76, -0.18, 0.27],
          [1.64, 0.04, -0.1],
        ],
        [0.018, 0.116, 0.101, 0.144, 0.034],
        pale,
      );
      rim(
        [
          [-1.4, 0.03, -0.18],
          [-0.61, 0.165, 0.26],
          [0.18, 0.42, 0.34],
          [1.16, 0.53, 0.16],
          [2, 0.81, -0.39],
        ],
        [0.09, 0.22, 0.21, 0.24, 0.04],
        0x263f37,
      );
      rim(
        [
          [-1.8, 0.11, -0.62],
          [-0.53, 0.61, 0.08],
          [0.61, 0.83, 0.14],
          [1.91, 1.16, -0.33],
          [2.63, 1.27, -0.61],
        ],
        [0.05, 0.35, 0.34, 0.26, 0.021],
        0x627b5a,
      );
    });
    for (let j = 0; j < 6; j++) {
      const z = 6.96 - j * 1.05;
      const scute = (p, r, c, k = 0.67) =>
        crest(
          b,
          p.map(([x, y, z]) => [s * x, y, z]),
          r,
          c,
          [0, 1, 0],
          k,
          0.156,
          10,
          9,
        );
      scute(
        [
          [0.23, 1.86, z],
          [0.69, 2.23 + 0.37 * sin(0.71 * j), z - 0.49],
          [1.13, 2.79 + 0.42 * sin(0.71 * j), z - 1.46],
          [1.63, 3.01 + 0.43 * sin(0.71 * j), z - 2.04],
        ],
        [0.22, 0.44, 0.34, 0.016],
        [0x284b46, 0x426456, 0x52735c][j % 3],
        1.24,
      );
      scute(
        [
          [1.12, 1.92, z - 0.14],
          [1.7, 2.18, z - 0.61],
          [2.5, 2.49, z - 1.38],
          [3.07, 2.72, z - 2.21],
        ],
        [0.13, 0.46, 0.316, 0.024],
        j % 2 ? 0x344e49 : 0x516655,
        1.14,
      );
      scute(
        [
          [1, 1.3, z - 2],
          [2.43, 1.41, z - 2.2],
          [2.92, 0.93, z - 2.52],
          [3.21, 0.71, z - 3.52],
        ],
        [0.11, 0.56, 0.37, 0.04],
        j % 2 ? 0x3a6456 : 0x537a67,
      );
    }
    line(
      [
        [0.012, -0.29, 8.71],
        [0.71, -0.16, 8.34],
        [1.38, 0.21, 7.79],
        [2.06, 0.25, 6.8],
      ],
      [0.051, 0.16, 0.15, 0.04],
      0x8a7953,
    );
    for (let i = 0; i < 5; i++) {
      line(
        [
          [1.12, 2.32, 5.1 - i * 0.75],
          [2.09, 2.23, 4 - i * 0.87],
          [2.83, 1.34, 3.51 - i * 0.77],
          [2.49, 0.17, 3.62 - i * 0.81],
        ],
        [0.03, 0.28, 0.23, 0.03],
        i % 2 ? 0x518b73 : pale,
      );
      for (let k = 0; k < 3; k++) {
        const x = 2.8 - 0.24 * k - 0.067 * i;
        b.add(pebble, x * s, 0.66 + k * 0.52, 3.81 - i * 0.75, 0.23, 0.29, 0.43, k % 2 ? 0xa6ba79 : 0x73a57c);
      }
    }
    for (let j = 0; j < 9; j++) {
      const z = 6.91 - j * 0.63;
      b.add(
        pebble,
        s * (0.59 + 0.32 * sin(0.39 * j)),
        1.69 + 0.96 * sin(0.327 * j),
        z,
        0.74,
        0.28,
        0.62,
        j % 2 ? 0x426445 : 0x577661,
        0,
        -s * 0.36,
        0,
        0.14,
      );
    }
  }
  armor(head, b, 3.01, 0.015);
  const fins = [];
  for (const s of sides)
    for (const k of sides) {
      const joint = group(g, 9 * s, -0.3, k * 6);
      const fin = (pts, r, c, flat) =>
        sweep(
          b,
          pts.map(([x, y, z]) => [s * x, y, z]),
          r,
          c,
          14,
          24,
          flat,
        );
      fin(
        [
          [0, 0, 0],
          [4, 0.36, -1],
          [8, 0.3, 0.63],
          [10, 0.01, 3],
          [11.3, -0.39, 6],
        ],
        [1.7, 2.55, 2.07, 1.31, 0.014],
        spruceTint,
        0.33,
      );
      fin(
        [
          [1, 0, -1],
          [5, 0.31, -3.19],
          [9, 0.14, -0.58],
          [11.3, -0.41, 6],
        ],
        [0.32, 0.41, 0.26, 0.01],
        pale,
        0.64,
      );
      for (let i = 0; i < 10; i++) {
        b.add(
          pebble,
          (3 + i * 0.79) * s,
          0.77 - i * 0.063,
          -0.81 + i * i * 0.047,
          0.84,
          0.39 - i * 0.026,
          1.81 - i * 0.071,
          i % 2 ? jade : pale,
          0,
          0,
          -s * i * 0.12,
        );
      }
      armor(joint, b, 2.8, 0);
      fins.push(joint);
    }
  // The reflection camera only draws layer 1. Keep the water foam out of it.
  g.traverse((node) => {
    if (node.isMesh) node.layers.enable(1);
  });
  const wash = wake(g);
  const foam = flecks(
    g,
    158,
    (i, t) => {
      const v = (t * 0.47 + i * 0.311) % 1,
        a = i * 2.64;
      return [
        (i % 2 ? -1 : 1) * (12.41 + 1.76 * v + 0.49 * sin(a)),
        0.082 + 0.047 * sin(5 * t + a),
        -7.8 + 13 * v + 2.78 * cos(a),
      ];
    },
    0.32,
    0xd2fcff,
    0.68,
  );
  return (p) => {
    const q = turtle(p.tide),
      t = p.tide;
    g.position.set(q.x, 0, q.z);
    g.rotation.y = turtleYaw(t);
    head.position.y = 1.06 + 0.18 * sin(t * 0.81);
    head.rotation.y = PI + 0.118 * sin(0.47 * t);
    head.rotation.x = 0.045 * cos(0.83 * t);
    fins.forEach((f, i) => {
      const a = t * 1.04 + (i % 2) * 1.86 + (i > 1 ? 0.41 : 0),
        s = i < 2 ? -1 : 1;
      f.rotation.z = s * (0.151 * sin(a) - 0.061);
      f.rotation.y = s * 0.164 * cos(a);
    });
    foam(t);
    wash(t);
  };
}
