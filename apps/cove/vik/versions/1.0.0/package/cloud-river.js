import { canopyView } from './canopy-view.js';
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
  rockIsland,
  pine,
} from './wonder-art.js';
import { stones, roadY, frostZ, herdLead, frostLimits } from './wonders.js';
import { hangingMeadow } from './hanging-meadow.js';
const { sin, cos, abs, PI, max, min, hypot } = Math;
function rapids(parent, y, span, r, swirl) {
  const g = group(parent, 0, y, 0);
  const mat = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: { t: { value: 0 }, span: { value: span }, spin: { value: swirl } },
    vertexShader: `uniform float t,span,spin;varying vec2 v;
    void main(){
      v=uv;vec3 p=position;float h=p.y/span;
      float a=h*10.-t*.53;
      p.xz*=.82+.16*sin(7.*uv.x*6.28-a*2.)+.11*sin(5.*uv.x*6.28+a)+1.4*exp(-h*24.)+.78*pow(h,16.);
      p.xz+=vec2(sin(a),cos(a))*(spin*min(1.,h*12.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `varying vec2 v;uniform float t,span;
    void main(){
      float h=v.y, u=v.x*6.283+h*7.-t*.38;
      float k=.5+.5*cos(17.*u+1.8*sin(5.*u+13.*h-t*2.));
      float part=pow(k,6.)*.5+pow(.5+.5*sin(6.*u),7.)*.75;
      float spume=pow(.5+.5*sin(h*145.-t*8.+2.*sin(u*9.)),7.);
      vec3 col=mix(vec3(.016,.43,.65),vec3(.18,.9,.89),k);
      col+=part*(.63+.58*spume)+.96*pow(1.-h,17.);
      gl_FragColor=vec4(col,.48+part*.41);
      #include <colorspace_fragment>
    }`,
  });
  const geo = new T.CylinderGeometry(r, r, span, 64, 112, true);
  geo.translate(0, span * 0.5, 0);
  const water = new T.Mesh(geo, mat);
  g.add(water);
  const dots = flecks(
    g,
    Math.round(span * 4),
    (i, t) => {
      const h = (t * (13 + (i % 7)) + i * 2.876) % span,
        a = h * 0.026 + i * 31.7,
        radius = r * (0.57 + (i % 30) / 19);
      return [sin(a) * radius, h, cos(a) * radius];
    },
    r * 0.128,
    0xcffffb,
    0.88,
  );
  return (t) => {
    mat.uniforms.t.value = t;
    dots(t);
  };
}
export function rising(g) {
  const b = new Batch(),
    rng = randomStream(321);
  const water = rapids(g, -346, 346, 9.2, 3.5);
  // An annular basin leaves the centre of the stream open below the lake.
  for (let i = 0; i < 46; i++) {
    const a = (i * tau) / 46,
      r = 36 + 2 * cos(i * 0.89);
    b.add(pebble, r * cos(a), -10, r * sin(a), 9, 11, 10, 0x657482);
    b.add(pebble, (r - 10) * cos(a), -17, (r - 10) * sin(a), 11, 13 + 6 * rng(), 8, 0x455568);
    if (i % 4 === 0 && sin(a) < 0.61) pine(b, 36 * cos(a), -0.5, 36 * sin(a), 5 + 11 * rng());
  }
  for (let j = 0; j < 3; j++) {
    const r = 43 - j * 6;
    surface(b, 72, 1, [0x82a250, 0xccbd8a, 0x57d2c4][j], (u, v) => [
      cos(u * tau) * (r - v * 6),
      -0.02 - v * 0.027,
      sin(u * tau) * (r - v * 6),
    ]);
  }
  b.add(pole, 0, -0.12, 0, 25.4, 0.32, 25.4, 0x21a5bc);
  for (let j = 0; j < 3; j++)
    b.add(pole, 0, -1.21 - j * 0.036, 0, 43 - j * 6, 2.28, 43 - j * 6, [0x70954a, 0xc9bb87, 0x67cfce][j]);
  for (let i = 0; i < 120; i++) {
    const a = i * 2.4,
      r = 33 + rng() * 9;
    b.add(pebble, r * cos(a), -0.04, r * sin(a), 1.3, 0.38 + rng(), 1.5, 0x8d9e8f);
  }
  for (let i = 0; i < 7; i++)
    surface(b, 70, 1, [0xf59b91, 0xfbc076, 0xffea9c, 0x8de7ae, 0x60c4db, 0x9cb4ea, 0xbc99df][i], (u, v) => {
      const a = PI * u,
        r = 46 - i * 0.73 - v * 0.73;
      return [cos(a) * r * 0.41 + 18, -295 + sin(a) * r, cos(a) * r * 0.91 + 7];
    });
  finish(g, b);
  const veil = new T.Mesh(
    new T.CircleGeometry(30.7, 96),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 } },
      side: T.DoubleSide,
      vertexShader: `varying vec2 uv0;
      void main(){uv0=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float clock; varying vec2 uv0;
      void main(){
        vec2 p=uv0;
        float d=length(p),a=atan(p.y,p.x);
        float tide=d+.21*sin(11.*a+clock)+.32*sin(7.*a+clock*.57);
        float foam=smoothstep(.87,.99,sin(tide*3.-clock*2.))*.51+smoothstep(29.3,31.,tide);
        float streak=abs(sin(5.3*p.y+2.*sin(p.x*1.6+p.y*.92+clock))*cos(p.x+p.y*3.+clock));
        vec3 color=mix(vec3(.005,.18,.33),vec3(.065,.78,.72),smoothstep(8.,30.,d));
        color+=.18*pow(1.-streak,12.)+foam*.38;
        gl_FragColor=vec4(color,.96);
        #include <colorspace_fragment>
      }`,
    }),
  );
  veil.position.y = 0.118;
  veil.rotation.x = -PI / 2;
  g.add(veil);
  const rings = [];
  for (let i = 0; i < 6; i++) {
    const m = new T.Mesh(
      new T.TorusGeometry(1, 0.011, 5, 80),
      new T.MeshBasicMaterial({ color: 0xccfff4, transparent: true }),
    );
    m.rotation.x = PI / 2;
    m.position.y = 0.15;
    g.add(m);
    rings.push(m);
  }
  const fish = [];
  for (let i = 0; i < 19; i++) {
    b.add(egg, 0, 0, 0, 0.45, 1.39, 0.52, i % 3 ? 0xe9ab44 : ice);
    b.add(cone, 0, -1.35, 0, 0.63, 0.83, 0.46, 0xfcc67a);
    for (const s of sides) b.add(egg, 0.385 * s, 0.61, 0, 0.11, 0.11, 0.11, tar);
    fish.push(finish(g, b));
  }
  return (p) => {
    const t = p.time;
    water(t);
    veil.material.uniforms.clock.value = t;
    rings.forEach((m, j) => {
      const u = (t * 0.23 + j / 6) % 1;
      m.scale.setScalar(0.8 + 24 * u);
      m.material.opacity = 1 - u;
    });
    fish.forEach((m, i) => {
      const a = t * 0.47 + i;
      m.position.set(14 * cos(a), -342 + ((i * 17.73 + 9 * t) % 341), 14 * sin(a));
      m.rotation.z = 0.39 * cos(a);
    });
  };
}
export function hanging(g, shared) {
  const b = new Batch(),
    rng = randomStream(132),
    firs = [];
  rockIsland(b, 48, 18);
  const firstPine = b.positions.length / 3;
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4,
      r = 13 + Math.sqrt(rng()) * 31;
    pine(b, cos(a) * r, -8, sin(a) * r, 28 + rng() * 73, true);
    if (i % 7 === 0) {
      const h = 14 + rng() * 16;
      pine(b, cos(a) * r, -0.6, sin(a) * r, h);
      firs.push({ x: cos(a) * r, z: sin(a) * r, h });
    }
  }
  for (let k = 0; k < 24; k++) {
    const a = (k * tau) / 24,
      x = cos(a) * 46,
      z = sin(a) * 46;
    sweep(
      b,
      [
        [x * 0.77, 0, z * 0.77],
        [x + 0.5, 1.2, z],
        [x * 1.05, -6, z * 1.06],
        [x * 1.1, -22, z * 1.11],
        [x * 1.08, -40, z],
      ],
      [0.21, 1.16, 1, 0.61, 0.05],
      0x694834,
      7,
    );
  }
  const meadow = hangingMeadow(g, b, firs);
  const forest = finish(g, b);
  // The walkable shelf and the trees share one draw. Keep the shelf opaque.
  const branches = new Uint8Array(forest.geometry.attributes.position.count);
  branches.fill(1, firstPine);
  forest.geometry.setAttribute('treePart', new T.BufferAttribute(branches, 1));
  canopyView(forest.material, shared);
  const seeds = flecks(
    g,
    570,
    (i, t) => [45 * sin(i * 2.11 + t * 0.05), -(i * 7.1 + t * 2.6) % 92, 37 * cos(i * 17 + t * 0.04)],
    0.33,
    0xffdb79,
  );
  return (p, gust) => {
    meadow(p, gust);
    seeds(p.time);
  };
}
export function weightless(g) {
  const b = new Batch();
  for (const [i, [x, z, h]] of stones.entries()) {
    b.at(x - 895, h - 128, z + 2010, 0, () => {
      rockIsland(b, 5.5, 3.6);
      if (i % 3) pine(b, 2.8, 0, -2, 6 + i * 0.42);
    });
  }
  finish(g, b);
  const spray = rapids(g, -1, 63, 2.4, 2.1);
  for (let i = 0; i < 84; i++) {
    const a = 2.399 * i,
      r = 6 + (i % 14),
      s = 0.35 + (i % 4) * 0.32;
    b.add(pebble, r * cos(a), 6 + ((i * 7.6) % 54), r * sin(a), s, 1.5 * s, s, i % 2 ? 0x7c8578 : 0x4f6168);
  }
  const ring = finish(g, b);
  return (p) => {
    ring.rotation.y = p.time * 0.056;
    ring.position.y = sin(p.time);
    spray(p.time);
  };
}
function reindeer(parent, white) {
  const g = group(parent),
    b = new Batch();
  const fur = white ? 0xfff6da : 0x885334,
    cream = 0xfff2cb,
    hoof = 0x322c27,
    horn = white ? 0xe7b256 : 0x553827;
  b.add(egg, 0, 1.25, 0, 0.91, 0.43, 0.405, fur);
  b.add(egg, -0.7, 1.48, 0, 0.24, 0.21, 0.23, cream);
  b.add(egg, 0.73, 1.589, 0, 0.366, 0.64, 0.36, cream, 0, -0.45);
  b.add(egg, 1.08, 2.13, 0, 0.39, 0.29, 0.249, fur, 0, -0.37);
  b.add(egg, 1.37, 2, 0, 0.216, 0.155, 0.198, cream);
  b.add(egg, 1.53, 2, 0, 0.086, 0.113, 0.157, hoof);
  for (const s of sides) {
    b.add(egg, 1.19, 2.19, 0.216 * s, 0.07, 0.072, 0.037, hoof);
    b.add(egg, 0.84, 2.32, 0.239 * s, 0.21, 0.087, 0.114, fur, 0, -0.63);
    const k = white ? 1.4 : 1;
    b.at(1.03, 2.32, 0, 0, () => {
      sweep(
        b,
        [
          [0, 0, 0.131 * s],
          [-0.36, 0.28 * k, 0.46 * s],
          [-0.74, 0.73 * k, 0.61 * s],
          [-0.93, 1.16 * k, 0.71 * s],
          [-0.82, 1.49 * k, 0.824 * s],
        ],
        [0.078, 0.071, 0.059, 0.034, 0.002],
        horn,
        7,
      );
      for (let i = 0; i < 4; i++) {
        const x = -0.26 - i * 0.19,
          y = 0.19 + i * 0.238,
          z = (0.37 + i * 0.11) * s;
        sweep(
          b,
          [
            [x, y * k, z],
            [x + 0.23, (y + 0.109) * k, z],
            [x + 0.43, (y + 0.49) * k, z + s * 0.07],
          ],
          [0.054, 0.037, 0.004],
          horn,
          5,
          7,
        );
      }
    });
  }
  finish(g, b);
  const legs = [];
  for (const x of [-0.58, 0.58])
    for (const s of sides) {
      const joint = group(g, x, 1.23, s * 0.212);
      b.add(egg, -0.02, -0.244, 0, 0.146, 0.36, 0.133, fur);
      sweep(
        b,
        [
          [0, -0.28, 0],
          [x * 0.13, -0.68, 0],
          [-0.04, -1.08, 0],
          [0, -1.2, 0],
        ],
        [0.126, 0.081, 0.05, 0.066],
        fur,
        6,
        9,
      );
      b.add(egg, 0.029, -1.19, 0, 0.105, 0.068, 0.08, hoof);
      finish(joint, b);
      legs.push(joint);
    }
  return (x, t, d) => {
    const f = t * 8.2 + d;
    g.visible = x >= 1088 && x < 1461;
    if (!g.visible) return;
    const z = frostZ(x);
    g.position.set(x, roadY(x) + 0.22 * abs(sin(f)), z + sin(d) * 3.28);
    g.rotation.y = -Math.atan(0.31 * cos((x - 1430) * 0.014));
    g.scale.setScalar((white ? 2.78 : 1.95) * min(1, (x - 1087) * 0.082, (1462 - x) * 0.08));
    legs.forEach((l, i) => (l.rotation.z = 0.64 * sin(f + (i % 2) * 1.27 + (i >= 2 ? 0 : 3.14))));
  };
}
export function crossingIce(g) {
  const b = new Batch(),
    bank = group(g, 1430, 413, -3210);
  rockIsland(b, 48, 29);
  for (let i = 0; i < 16; i++) pine(b, 29 + 8 * cos(i), 0, 35 * sin(i), 8 + 6 * sin(i * 4));
  for (let i = 0; i < 450; i++) {
    const r = Math.sqrt(i / 450) * 47;
    b.add(pebble, r * sin(i * 2.4), 0.06, r * cos(i * 2.4), 0.27, 0.38, 0.26, i % 2 ? 0xffe58d : 0xf7edbe);
  }
  finish(bank, b);
  const animals = Array.from({ length: 11 }, (_, i) => reindeer(g, i === 0));
  for (let i = 0; i < 4; i++)
    surface(b, 158, 5, [0x74d9ff, 0xdefbff, 0x3fb8e4, 0xb4f5ff][i], (u, v) => {
      const x = 1087 + u * 312,
        w = 7.85 + 0.29 * sin(u * 115);
      return [
        x,
        roadY(x) - (i === 0 ? 0.13 : i === 3 ? 1.84 : 1.84 * v),
        frostZ(x) + w * (i === 0 ? 2 * v - 1 : i === 1 ? -1 : i === 2 ? 1 : 2 * v - 1),
      ];
    });
  for (let i = 0; i < 154; i++) {
    const x = 1088 + 2 * i;
    b.add(pebble, x, roadY(x) - 1.2, frostZ(x) + (i % 2 ? 7 : -7), 1.72, 1.26, 1.37, ice);
  }
  const bridge = finish(g, b, null, { transparent: true, opacity: 0.8, emissive: 0x123a58 });
  const limits = { value: new T.Vector2() };
  bridge.material.onBeforeCompile = (s) => {
    s.uniforms.limits = limits;
    s.vertexShader =
      'varying float longitude;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlongitude=position.x;');
    s.fragmentShader =
      'varying float longitude; uniform vec2 limits;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'diffuseColor.a*=smoothstep(limits.x,limits.x+19.,longitude)*(1.-smoothstep(limits.y-11.,limits.y,longitude));\n#include <opaque_fragment>',
      );
  };
  const drops = flecks(
    g,
    610,
    (i, t) => {
      const x = 1087 + ((i * 7.57 + t * 3.55) % 300);
      return [x, roadY(x) - 0.24 + sin(i * 3.45 + t) * 1.2, frostZ(x) + 8 * sin(i * 5.8)];
    },
    0.32,
    0xd7fbff,
    0.75,
  );
  return (p) => {
    const t = p.time;
    const lead = herdLead(p);
    limits.value.set(...frostLimits(p));
    bridge.visible = p.frost > 0;
    bridge.material.opacity = p.frost * 0.77;
    animals.forEach((walk, i) => walk(lead - i * 9.3, t, i * 4.4));
    drops(t);
  };
}
