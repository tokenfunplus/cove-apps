import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';

const { PI, cos, sin, atan2, hypot } = Math;
const sides = [-1, 1];
const ink = 0x251e30,
  iron = 0x3c3642,
  felt = 0x4a2535;
const brass = 0xa25b28,
  shade = 0x663321,
  gold = 0xeaa944,
  rim = 0xffda79,
  glint = 0xfff6ce;
const cedar = [0x92431f, 0xad5425, 0x9f481e, 0x854024, 0xb76430];
import {shrines} from './trials.js';
const colors = {
  ...Object.fromEntries(shrines.map(b=>[b.id,[b.stone,b.glow,b.metal]])),
  sash: [0x145769, 0x23f2cc, 0xe0fffc],
  pearl: [0x382962, 0x848bff, 0xffead8],
  acorn: [0x235031, 0x93ed50, 0xffe276],
  ranger: [0x164431, 0x41bc74, 0xdff796],
  polar: [0x143966, 0x52aee9, 0xd4fbff],
  raven: [0x641b32, 0xc42e40, 0xffd18b],
  briar: [0x195936, 0x61d568, 0xfdff78],
  rime: [0x334787, 0x6597ff, 0xb8ffff],
  cinder: [0x5f201f, 0xff5123, 0xffdd6c],

  soles: [0x562039, 0xff5b1d, 0xffda70],
  torc: [0x143c67, 0xffb642, 0xbaffff],
  clasp: [0x25285f, 0x428de7, 0xb4edff],
  spur: [0x164039, 0x15be84, 0x8effd5],
  boots: [0x8c3517, 0xf9871f, 0xffdb5f],
  brooch: [0x44226e, 0xae64ed, 0xffc1fc],
  shell: [0x124677, 0x2dbcff, 0xa5fff7],
  heart: [0x842137, 0xef3048, 0xffaa79],
  lantern: [0x91531d, 0xffae1b, 0xfff18a],
  horn: [0x09534d, 0x19d8a4, 0xabffcb],
};

const pin = new T.IcosahedronGeometry(1);
const handle = new T.TorusGeometry(1, 0.127, 6, 20);
const barrel = new T.CylinderGeometry(1, 1, 1, 12).rotateZ(PI * 0.5);
const facet = new T.CylinderGeometry(0.64, 1, 1, 8).rotateY(PI / 8).rotateX(PI * 0.5);
const rhombus = new T.OctahedronGeometry(1);
let finish;

function painted() {
  if (finish) return finish;
  finish = cel(new T.MeshLambertMaterial({ vertexColors: true }));
  const celShader = finish.onBeforeCompile;
  finish.customProgramCacheKey = () => 'vik:cedar';
  finish.onBeforeCompile = (shader, renderer) => {
    celShader.call(finish, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
      #include <common>
      varying vec3 board;
    `,
      )
      .replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      board = position;
    `,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
      #include <common>
      varying vec3 board;
    `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      // Narrow ribbons in object space follow the planks as the lid turns.
      float cedar=step(.18,pigment.r)*(1.-step(.22,pigment.g))*(1.-step(.07,pigment.b));
      float grain=(board.y+.84*abs(board.z))*287.+2.*sin(board.x*6.+board.y*33.)+.64*sin(board.x*33.);
      float contrast=1.-smoothstep(.29,2.6,fwidth(grain));
      outgoingLight*=1.+cedar*(.069*sin(grain)+.057*sin(grain*1.49))*contrast;
      outgoingLight+=step(.31,pigment.g)*step(.68,pigment.r)*vec3(.23,.15,.04)*step(.91,dot(normal,normalize(vViewPosition+vec3(.4,.85,.1))));
      #include <opaque_fragment>
    `,
      );
  };
  return finish;
}

function stud(b, x, y, z, r = 0.017) {
  b.add(pin, x, y, z, r, r, r * 0.78, rim);
}
function jewel(b, x, y, z, w, h, palette) {
  const [low, gem, light] = palette;
  for (const [scale, offset, tint] of [
    [1.54, 0, shade],
    [1.44, 0.007, gold],
    [1.21, 0.015, rim],
    [1.1, 0.022, low],
  ]) {
    b.add(facet, x, y, z + offset, w * scale, h * scale, 0.017, tint);
  }
  b.add(facet, x, y, z + 0.046, w, h, 0.045, gem);
  b.add(rhombus, x, y, z + 0.068, w * 0.53, h * 0.61, 0.015, light);
  b.add(rhombus, x - w * 0.28, y + h * 0.41, z + 0.075, w * 0.161, h * 0.23, 0.007, glint);
}

// The interlaced ribbon alternates in depth at every crossover. Keeping
// the dark strand beneath the polished edge makes the knot legible at dusk.
function knot(b, s, z, low) {
  const path = [
    [0.122, 0.336],
    [0.226, 0.425],
    [0.414, 0.258],
    [0.474, 0.331],
    [0.39, 0.413],
    [0.211, 0.257],
    [0.122, 0.336],
  ];
  for (let i = 0; i < path.length - 1; i++) {
    const [x, y] = path[i],
      [u, v] = path[i + 1];
    const front = i === 4 ? 0.011 : 0;
    const length = hypot(u - x, v - y);
    for (const [width, depth, tint] of [
      [0.042, 0, low],
      [0.025, 0.005, gold],
      [0.008, 0.009, rim],
    ]) {
      b.box(
        (s * (x + u)) / 2,
        (y + v) / 2,
        z + depth + front,
        length + 0.011,
        width,
        0.007,
        tint,
        0,
        atan2(v - y, s * (u - x)),
      );
    }
  }
  for (const x of [0.213, 0.409]) b.add(rhombus, s * x, 0.337, z + 0.01, 0.026, 0.04, 0.01, rim);
}

function casket(palette) {
  const b = new Batch(),
    [low, gem] = palette;
  // Hollow box, velvet lining, brass edge on both faces of the lip.
  b.box(0, 0.094, 0, 1.298, 0.104, 0.804, shade);
  b.box(0, 0.156, 0, 1.202, 0.038, 0.746, felt);
  for (const s of sides) {
    b.box(0.53 * s, 0.176, 0, 0.014, 0.005, 0.6, brass);
    b.box(0, 0.176, 0.293 * s, 1.06, 0.005, 0.014, brass);
    for (const a of sides)
      b.box(0.484 * s, 0.177, 0.244 * a, 0.124, 0.005, 0.012, brass, 0, 0, (s * a * PI) / 4);
  }
  for (const s of sides) {
    b.at(0, 0, 0, s === 1 ? 0 : PI, () => {
      b.box(0, 0.332, 0.368, 1.225, 0.431, 0.044, ink);
      for (let i = 0; i < 4; i++) {
        const y = 0.192 + i * 0.099;
        b.box(0, y, 0.384, 1.244, 0.095, 0.042, cedar[i]);
        b.box(0, y + 0.043, 0.406, 1.236, 0.006, 0.003, cedar[4]);
        b.box(0, y, 0.348, 1.13, 0.098, 0.009, felt);
      }
      b.box(0, 0.096, 0.414, 1.332, 0.092, 0.034, brass);
      b.box(0, 0.129, 0.428, 1.338, 0.014, 0.019, gold);
      b.box(0, 0.166, 0.412, 1.304, 0.049, 0.022, low);
      b.box(0, 0.19, 0.42, 1.302, 0.012, 0.012, rim);
      b.box(0, 0.504, 0.384, 1.344, 0.078, 0.088, brass);
      b.box(0, 0.478, 0.421, 1.35, 0.017, 0.028, rim);
      b.box(0, 0.538, 0.385, 1.347, 0.014, 0.1, gold);
      b.box(0, 0.537, 0.385, 1.112, 0.02, 0.043, brass);
      for (let i = -6; i <= 6; i++) b.add(pin, i * 0.087, 0.55, 0.386, 0.01, 0.004, 0.01, rim);
      b.box(0, 0.516, 0.432, 1.348, 0.019, 0.012, low);
      for (const a of sides) {
        const x = 0.551 * a;
        b.box(x, 0.307, 0.408, 0.139, 0.471, 0.036, ink);
        b.box(x, 0.301, 0.422, 0.113, 0.487, 0.029, brass);
        b.box(x, 0.307, 0.441, 0.076, 0.46, 0.013, low);
        for (const d of sides) b.box(x + d * 0.045, 0.31, 0.444, 0.012, 0.46, 0.015, gold);
        for (const y of [0.148, 0.233, 0.401, 0.478]) stud(b, x, y, 0.454);
        b.add(rhombus, x, 0.318, 0.452, 0.039, 0.058, 0.016, gold);
        b.add(rhombus, x, 0.318, 0.463, 0.019, 0.033, 0.011, gem);
        b.box(a * 0.609, 0.058, 0.361, 0.158, 0.116, 0.17, ink);
        b.box(a * 0.609, 0.076, 0.368, 0.164, 0.061, 0.174, brass);
        b.box(a * 0.609, 0.089, 0.369, 0.166, 0.012, 0.177, rim);
        knot(b, a, 0.409, low);
      }
      b.box(0, 0.338, 0.415, 0.178, 0.189, 0.036, ink, 0, PI / 4);
      b.box(0, 0.325, 0.441, 0.148, 0.148, 0.037, gold, 0, PI / 4);
      b.box(0, 0.315, 0.464, 0.113, 0.113, 0.021, low, 0, PI / 4);
      b.add(pin, 0, 0.318, 0.479, 0.023, 0.023, 0.014, glint);
      b.box(0, 0.286, 0.478, 0.02, 0.05, 0.006, brass);
    });
    b.at(0, 0, 0, (s * PI) / 2, () => {
      b.box(0, 0.313, 0.597, 0.742, 0.43, 0.068, ink);
      for (let i = 0; i < 4; i++) b.box(0, 0.193 + i * 0.099, 0.62, 0.789, 0.095, 0.041, cedar[3 - i]);
      for (const x of [-0.349, 0.349]) {
        b.box(x, 0.307, 0.644, 0.112, 0.427, 0.047, brass);
        b.box(x, 0.305, 0.667, 0.068, 0.412, 0.014, low);
        for (const y of [0.164, 0.263, 0.388, 0.478]) stud(b, x, y, 0.678);
      }
      for (const y of [0.102, 0.503]) {
        b.box(0, y, 0.622, 0.857, 0.077, 0.101, brass);
        b.box(0, y + 0.029, 0.623, 0.861, 0.015, 0.107, gold);
      }
      b.box(0, 0.338, 0.653, 0.206, 0.206, 0.02, low, 0, PI / 4);
      b.box(0, 0.338, 0.669, 0.165, 0.165, 0.025, gold, 0, PI / 4);
      b.add(handle, 0, 0.285, 0.704, 0.134, 0.108, 0.119, brass);
      b.add(barrel, 0, 0.386, 0.7, 0.184, 0.032, 0.034, rim);
      b.add(barrel, 0, 0.386, 0.7, 0.109, 0.034, 0.037, low);
      for (const d of sides) b.add(rhombus, d * 0.226, 0.333, 0.655, 0.037, 0.077, 0.012, gold);
    });
    b.add(barrel, 0.537 * s, 0.565, -0.428, 0.213, 0.048, 0.048, ink);
    for (const a of [-0.072, 0, 0.072])
      b.add(barrel, 0.537 * s + a, 0.565, -0.428, 0.055, 0.05, 0.05, gold);
  }
  return b.mesh(painted());
}

// A barrel lid built from pitched staves. The last bevel of each metal
// band follows the same ellipse as the boards under it.
function cap(palette) {
  const b = new Batch(),
    [low, gem] = palette;
  const n = 12;
  const arch = (t) => [0.629 + 0.301 * sin(PI * t), 0.392 * cos(PI * t)];
  for (let i = 0; i < n; i++) {
    const [a, u] = arch(i / n),
      [c, v] = arch((i + 1) / n);
    const theta = atan2(u - v, c - a),
      dy = (a + c) / 2,
      dz = (u + v) / 2,
      length = hypot(u - v, c - a);
    const band = (x, w, h, lift, tint, pad = 0.004) => {
      b.box(x, dy + lift * sin(theta), dz + lift * cos(theta), w, length + pad, h, tint, 0, 0, 0, -theta);
    };
    band(0, 1.266, 0.035, 0, cedar[(i * 3 + 1) % 5], -0.0015);
    band(0, 1.224, 0.027, -0.022, shade, 0.012);
    band(0, 1.184, 0.008, -0.039, felt, 0.009);
    for (const side of sides) {
      band(side * 0.522, 0.019, 0.009, -0.046, brass, 0.005);
      band(side * 0.477, 0.007, 0.009, -0.046, brass, 0.005);
      b.add(pin, side * 0.477, dy - 0.052 * sin(theta), dz - 0.052 * cos(theta), 0.015, 0.014, 0.015, gold);
    }
    for (const s of sides) {
      const x = s * 0.551;
      band(x, 0.145, 0.041, 0.025, ink, 0.012);
      band(x, 0.122, 0.034, 0.042, brass, 0.012);
      band(x, 0.074, 0.019, 0.054, low, 0.013);
      for (const edge of [-0.047, 0.047]) band(x + edge, 0.012, 0.019, 0.058, gold, 0.017);
      if (i % 2 === 0)
        b.add(pin, x, dy + 0.069 * sin(theta), dz + 0.069 * cos(theta), 0.021, 0.021, 0.021, rim);
      band(s * 0.639, 0.065, 0.048, 0.012, brass, 0.012);
      band(s * 0.659, 0.034, 0.012, 0.04, rim, 0.016);
      band(s * 0.191, 0.025, 0.009, 0.022, gold, 0.009);
    }
  }
  for (const s of sides) {
    b.at(0, 0, 0, s === 1 ? 0 : PI, () => {
      b.box(0, 0.598, 0.392, 1.334, 0.089, 0.071, shade);
      b.box(0, 0.58, 0.396, 1.35, 0.036, 0.077, gold);
      b.box(0, 0.57, 0.425, 1.334, 0.012, 0.025, rim);
      b.box(0, 0.617, 0.424, 1.339, 0.034, 0.023, low);
      for (let j = -4; j <= 4; j++) stud(b, j * 0.142, 0.616, 0.436, 0.012);
      for (const a of sides) {
        for (let j = 0; j < 4; j++) {
          const h = 0.085 - j * 0.017;
          b.box(a * (0.225 + 0.067 * j), 0.716, 0.397, 0.021, h, 0.015, gold, 0, a * 0.89, 0, -0.38);
        }
      }
    });
    b.at(0, 0, 0, (s * PI) / 2, () => {
      // Cut each end board under the curved band.
      for (let j = -6; j <= 6; j++) {
        const x = j * 0.06,
          h = 0.036 + 0.293 * Math.sqrt(1 - (x / 0.392) ** 2);
        b.box(x, 0.578 + h / 2, 0.617, 0.06, h, 0.052, cedar[(j + 8) % 5]);
      }
      b.box(0, 0.598, 0.627, 0.868, 0.086, 0.092, brass);
      b.box(0, 0.57, 0.629, 0.865, 0.017, 0.1, gold);
      for (let j = -2; j <= 2; j++) {
        b.box(0.051 * j, 0.735, 0.657, 0.016, 0.18, 0.032, gold, 0, -j * 0.51);
      }
      jewel(b, 0, 0.696, 0.674, 0.043, 0.052, palette);
    });
  }
  // A compass rose stamped into the velvet inside the lid.
  b.add(facet, 0, 0.861, 0, 0.134, 0.134, 0.025, shade, 0, 0, 0, PI / 2);
  b.add(handle, 0, 0.842, 0, 0.109, 0.109, 0.072, brass, 0, 0, 0, PI / 2);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    const w = j % 2 ? 0.055 : 0.079;
    b.add(rhombus, sin(a) * w, 0.834, cos(a) * w, 0.024, 0.009, w, j % 2 ? brass : gold, 0, 0, a);
  }
  for (const s of sides) {
    b.box(0.3 * s, 0.878, 0, 0.367, 0.016, 0.012, brass);
    for (const j of [0.225, 0.34]) {
      for (const d of sides)
        b.box((j + 0.023) * s, 0.869, d * 0.036, 0.103, 0.012, 0.012, gold, 0, 0, d * s * 0.76);
      b.add(rhombus, j * s, 0.873, 0, 0.054, 0.012, 0.027, brass);
    }
  }
  // The eight-pointed compass on the crown can also be seen from above.
  b.add(facet, 0, 0.946, 0, 0.172, 0.146, 0.018, brass, 0, 0, 0, -PI / 2);
  b.add(facet, 0, 0.954, 0, 0.132, 0.114, 0.015, low, 0, 0, 0, -PI / 2);
  for (let j = 0; j < 4; j++)
    b.box(0, 0.965, 0, j % 2 ? 0.129 : 0.219, 0.013, 0.015, rim, 0, 0, (j * PI) / 4);
  b.add(rhombus, 0, 0.976, 0, 0.052, 0.025, 0.055, gem);
  // The clasp follows the opening leaf and uncovers the lower keyhole.
  b.box(0, 0.608, 0.44, 0.153, 0.21, 0.038, iron);
  b.add(barrel, 0, 0.663, 0.46, 0.209, 0.029, 0.03, brass);
  b.box(0, 0.518, 0.456, 0.214, 0.214, 0.04, brass, 0, PI / 4);
  b.box(0, 0.518, 0.478, 0.185, 0.185, 0.033, rim, 0, PI / 4);
  b.box(0, 0.518, 0.495, 0.159, 0.159, 0.028, low, 0, PI / 4);
  for (const s of sides) {
    stud(b, s * 0.101, 0.518, 0.514, 0.013);
    stud(b, 0, 0.518 + s * 0.105, 0.514, 0.013);
  }
  jewel(b, 0, 0.518, 0.51, 0.057, 0.072, palette);
  const mesh = b.mesh(painted());
  mesh.geometry.translate(0, -0.552, 0.424);
  mesh.position.set(0, 0.552, -0.424);
  return mesh;
}

// Camera-facing sparkles, glints, and the bloom inside the lid are drawn
// together. Evaluate the arcs at the supplied age so pausing or missing
// the start of the effect does not launch a second shower.
let sparks;
function burst(color) {
  if (!sparks) {
    const pos = [],
      seq = [];
    for (let j = 0; j < 54; j++) {
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        pos.push(u, v, j);
      const i = 4 * j;
      seq.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    sparks = new T.BufferGeometry();
    sparks.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    sparks.setIndex(seq);
    sparks.boundingSphere = new T.Sphere(new T.Vector3(0, 1.65, 0), 3.28);
  }
  const flash = new T.Mesh(
    sparks,
    new T.ShaderMaterial({
      uniforms: { clock: { value: new T.Vector3() }, tint: { value: new T.Color(color) } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform vec3 clock;
      uniform vec3 tint;
      varying vec2 local;
      varying vec4 paint;
      varying float glow;
      float hash(float n){return fract(sin(n*83.459)*2157.1);}
      void main(){
        float id=position.z;
        float age=clock.x;
        local=position.xy;
        vec3 origin=vec3(0.,.54,0.);
        vec2 size=vec2(0.);
        float angle=0.;
        glow=0.;
        vec3 candle=vec3(1.,.39,.033);
        paint=vec4(candle,0.);
        if(age<0.){
          // A quiet intermittent reflection near the clasp and on the crown.
          if(id<2.){
            float t=clock.y*2.65+id*2.92;
            float lit=pow(max(0.,sin(t)),6.);
            size=vec2(.094,.119)*lit;
            origin=id<.5?vec3(-.014,.548,.601):vec3(.046,1.02,.025);
            angle=.18*cos(t);
            paint=vec4(1.,.74,.21,lit*clock.z);
          }
        }else if(id<3.){
          float t=max(0.,age-.112);
          float k=smoothstep(0.,.21,t)*(1.-smoothstep(.34,1.23,t));
          glow=1.;
          origin.y=.51+t*.24;
          if(id<.5){
            size=vec2(1.25,.83)*(1.+t*.34);
            paint=vec4(candle,k*.94);
          }else{
            origin.y+=t*.875;
            origin.x=(id-1.5)*.57;
            size=vec2(.255,1.25)*k;
            angle=(1.5-id)*.59;
            paint=vec4(mix(candle,tint,.39),k*.56);
          }
        }else{
          float s=hash(id+1.),h=hash(id+36.3);
          float t=clamp((age-.137-s*.34)/(.95+h*.72),0.,1.);
          float light=smoothstep(0.,.1,t)*(1.-smoothstep(.47,1.,t));
          float a=2.4*id+t*.97;
          float rad=(.22+1.72*hash(id+23.))*(1.-(1.-t)*(1.-t));
          origin+=vec3(rad*cos(a),(2.06+3.14*h)*t-3.09*t*t,rad*sin(a));
          origin.y+=.955*t;
          float twinkle=.78+.22*sin(29.*t+id);
          size=vec2(.014+.041*h)*vec2(1.,1.4)*light*twinkle;
          if(mod(id,3.)<.5)size*=vec2(.48,2.25);
          angle=.17*sin(id+8.*t);
          paint=vec4(mod(id,4.)<.5?tint:mix(candle,vec3(1.,.93,.64),h),light);
        }
        vec4 p=modelViewMatrix*vec4(origin,1.);
        p.xy+=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(local*size);
        gl_Position=projectionMatrix*p;
      }
    `,
      fragmentShader: `
      varying vec4 paint;
      varying vec2 local;
      varying float glow;
      void main(){
        vec2 a=abs(local);
        float r=dot(a,a);
        float diamond=sqrt(a.x)+sqrt(a.y);
        float ray=1.-smoothstep(.91,1.13,diamond);
        float fall=exp(-r*4.2)*(1.-smoothstep(.66,1.,r));
        float opacity=mix(.94*ray+.36*fall,fall,glow);
        gl_FragColor=vec4(mix(paint.rgb,vec3(1.),.54*exp(-r*21.)),opacity*paint.a);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  flash.renderOrder = 4;
  return flash;
}

export function createChest(kind) {
  const palette = colors[kind] ?? colors.lantern;
  const root = new T.Group(),
    trunk = casket(palette),
    lid = cap(palette),
    shine = burst(palette[1]);
  root.add(trunk, lid, shine);
  function update(age, dt, time, distance) {
    const closed = age < 0;
    const t = Math.max(0, age - 0.089);
    // Weight the initial lift and let the lid rebound against its stop.
    const open = age > 1.75 ? 1 : 1 - Math.exp(-6.9 * t) * (cos(t * 10.8) + 0.63889 * sin(t * 10.8));
    lid.rotation.x = -1.796 * open;
    shine.visible = closed ? distance < 18 : age < 2.25;
    if (shine.visible) {
      shine.material.uniforms.clock.value.set(age, time, 1 - T.MathUtils.smoothstep(distance, 12, 18));
    }
    const shadow = distance < 32;
    trunk.castShadow = lid.castShadow = shadow;
  }
  return { root, update };
}
