import * as T from './three.js';
import { randomStream, smooth } from './valley.js';
import { cliff, grove } from './outcrop.js';

const { sin, cos, PI, abs, pow, max } = Math;
const stone = [0x56677c, 0x8691a1, 0x657188, 0x798496, 0x404d64];
const sides = [-1, 1];
// The stone plates and the bands of exposed glacier ice share object coordinates.
// A continuous seam runs through several rock faces without a UV seam.
function basalt(shared, glow, seed) {
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.heightField = shared.noiseMap;
    shader.uniforms.glow = glow;
    shader.uniforms.seed = { value: seed };
    shader.vertexShader =
      'varying vec3 bedrock;\n' +
      shader.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nbedrock=position;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth*=.54;\n#endif');
    shader.fragmentShader =
      `
 varying vec3 bedrock;uniform sampler2D heightField;uniform float glow,seed;
 float grainAt(vec2 q){return texture2D(heightField,q/256.).r;}
 float shear(vec2 v) {
 vec2 i=floor(v),f=fract(v);
 vec4 n=vec4(0.,127.1,311.7,438.8)+dot(i,vec2(127.1,311.7));
 n=fract(sin(n)*18467.167);
 return f.x>f.y?mix(n.x,n.y,f.x)+(n.w-n.y)*f.y:mix(n.x,n.z,f.y)+(n.w-n.z)*f.x;
 }
 ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 v=bedrock;
 vec2 p=vec2(v.x+v.z*.36,v.y+.19*v.z)+vec2(17.,11.)*seed;
 float broad=grainAt(p*.066), grain=grainAt(p*.38+.67*broad), sand=grainAt(p*2.7);
 float slab=shear(p*vec2(.032,.091)+.14*grain);
 float thin=grainAt(p*vec2(.091,.43)+broad);
 vec3 N=(vec4(normal,0.)*viewMatrix).xyz;
 float steep=clamp(N.y,0.,1.);
 float facing=clamp(dot(normal,normalize(vViewPosition)),.0,1.);
 float key=.4*N.x+.77*N.y+.49*N.z;
 float shade=.17+.35*smoothstep(-.25,.18,key)+.31*smoothstep(.16,.2,key)+.17*smoothstep(.41,.72,key);

 float drift=.39*steep+.22*grain+.23*broad+.13*thin+.12*slab+.0017*(v.y+66.);
 float snow=smoothstep(.577,.68,drift);
 float rime=smoothstep(.43,.68,drift+.055*sand);
 vec3 col=diffuseColor.rgb*(.51+.31*broad+.24*slab+.22*grain+.15*thin+.085*sand);
 col*=.77+.21*smoothstep(.02,.044,abs(slab-.43));
 col=mix(col,vec3(.174,.28,.387),rime*.43);
 col=mix(col,vec3(.76,.90,1.)*(.8+.21*grain+.12*sand),snow);
 col*=mix(vec3(.28,.34,.49),vec3(1.07,1.15,1.21),shade);
 col+=vec3(.26,.39,.52)*pow(1.-facing,3.8)*(.35+.65*shade);
 float fault=abs(shear(p*.021+.022*grain)-.525);
 float hairline=abs(shear(p*.038+.03*slab)-.49);
 float iceVein=smoothstep(.19,.73,broad*.8+grain*.34);
 float opening=.009+.008*iceVein;
 float d=min(fault,hairline*2.7+.008);
 float aa=min(.012,fwidth(d)*.55);
 float edge=1.-smoothstep(opening-aa,opening+aa,d);
 float frost=exp(-26.*d);
 float core=1.-smoothstep(.0,.006+aa,d);
 col*=1.-.51*(1.-smoothstep(.008,.032,d));
 vec3 glint=vec3(.059,.4,.64)*(.33*frost+.81*edge)+vec3(.41,.81,1.)*core;
 col+=glint*glow*iceVein*iceVein*(1.-snow*.83);
 outgoingLight=mix(col,outgoingLight,.135);
 #include <opaque_fragment>
 `,
      );
  };
  m.customProgramCacheKey = () => 'vik-glacier-slate';
  return m;
}
// A single folded cliff with different strata exposed on each face.
function crag(seed, rx, h, rz, slant, bottom, top) {
  const rng = randomStream(seed),
    pos = [],
    colors = [],
    idx = [],
    n = 44;
  const section = [
    [0, -1],
    [0.44, -0.94],
    [0.79, -0.74],
    [0.94, -0.56],
    [0.91, -0.49],
    [1, -0.45],
    [1, 0.13],
    [0.96, 0.19],
    [1, 0.23],
    [0.96, 0.69],
    [0.82, 0.87],
    [0.53, 0.96],
    [0, 1],
  ];
  const jag = Array.from({ length: n }, () => rng() - 0.5);
  for (let j = 0; j < section.length; j++) {
    const [r, y] = section[j];
    for (let k = 0; k < n; k++) {
      const a = (2 * PI * k) / n;
      const fold = 0.081 * sin(5 * a + seed) + 0.054 * cos(11 * a + seed * 0.4) + 0.068 * jag[k];
      const l = r * (1 + fold + 0.048 * sin(y * 5 + 2 * a)) * (bottom + (top - bottom) * (y + 1) * 0.5);
      const exp = (x) => Math.sign(x) * pow(abs(x), 0.77);
      const x = rx * (l * exp(cos(a)) + 0.119 * y + sin(y * 4) * 0.026);
      const z = rz * (l * exp(sin(a)) - 0.065 * y);
      const v = h * (y + r * (0.055 * cos(3 * a + 3 * y) + 0.071 * jag[k])) + slant * x;
      pos.push(x, v, z);
      const color = new T.Color(stone[seed % 5]).multiplyScalar(0.96 + fold + 0.081 * rng() + 0.14 * y);
      colors.push(color.r, color.g, color.b);
      if (j) {
        const a = j * n + k,
          b = j * n + ((k + 1) % n);
        idx.push(a - n, a, b, b, b - n, a - n);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const flat = g.toNonIndexed(),
    attr = flat.attributes.normal,
    soft = attr.array.slice();
  flat.computeVertexNormals();
  for (let i = 0; i < soft.length; i++) attr.array[i] = 0.62 * attr.array[i] + 0.38 * soft[i];
  flat.normalizeNormals();
  return flat;
}
export function rockGiant(group, trunk, part, shared) {
  const glow = { value: 0 },
    rng = randomStream(356);
  const body = new T.Group();
  trunk.add(body);
  function mass(parent, seed, x, y, z, w, h, d, tilt = 0, bot = 0.93, top = 1) {
    const geo = crag(seed, w, h, d, tilt, bot, top);
    // Keep all of the broken rim below the playable turf on either side.
    // The whole outcrop rolls a few degrees during a stride.
    if (parent === body) {
      const position = geo.attributes.position;
      for (let i = 0; i < position.count; i++) {
        const u = position.getX(i) + x,
          v = position.getY(i) + y,
          r = position.getZ(i) + z;
        const cap = smooth(56, 98, abs(u)) * (1 - smooth(83, 144, abs(r)));
        const shelf = -19 - 0.14 * abs(abs(u) - 135);
        if (v > shelf) position.setY(i, v - y - (v - shelf) * cap);
      }
      geo.computeVertexNormals();
    }
    const o = new T.Mesh(geo, basalt(shared, glow, seed));
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  mass(body, 62, 0, -103, 23, 184, 102, 131, 0.075, 0.77, 1);
  mass(body, 483, -9, -44, 21, 187, 66, 125, 0.089, 0.93, 1);
  mass(body, 634, -16, -151, 15, 127, 68, 98, 0.105, 0.68, 1);
  // One shear face projects over the valley. This is the same ledge
  // seen just above the snow line before the mountain starts to move.
  mass(body, 401, 3, -59, 109, 135, 52, 55, 0.099, 0.89, 1);
  const groveLine = [];
  part(body, (b) => {
    for (let i = -10; i <= 10; i++) {
      const x = i * 14.6,
        z = 140 - 0.00245 * x * x,
        y = -11 + 0.098 * x + sin(2 * i) * 4 - 32 * smooth(82, 137, abs(x));
      const h = 8 + rng() * 12;
      cliff(b, x, y, z, 18, h, 19, stone[(i + 10) % 5], 0.122, i * 0.31);
      cliff(b, x, y + h * 0.7, z, 16, h * 0.38, 18, i % 3 ? 0xc1d9e3 : 0x8cabae, 0.107, i * 0.21);
      if (i < -3 || i > 4) {
        for (let j = 0; j < 3; j++)
          groveLine.push([x + rng() * 15 - 7, y + h - 3, z - 5 + rng() * 7, 13 + 27 * rng()]);
      }
    }
  });
  grove(body, shared, groveLine);
  const down = new T.Vector3(0, -1, 0),
    tmp = new T.Vector3();
  const drifting = [];
  function scatter(parent, x, y, z, r, count) {
    for (let j = 0; j < count; j++) {
      const a = j * 2.409,
        h = 1.6 + 7.5 * rng(),
        k = r * (0.44 + rng() * 0.65);
      const o = part(parent, (b) =>
        cliff(b, 0, 0, 0, h, h * (0.47 + 0.99 * rng()), h * 0.92, stone[j % 5], rng(), j),
      );
      o.position.set(x + k * cos(a), y + (0.5 - rng()) * r, z + k * sin(a));
      drifting.push({ o, y: o.position.y, key: rng() * 7 });
    }
  }
  function link(mesh, a, b, unit) {
    mesh.position.lerpVectors(a, b, 0.5);
    const d = tmp.subVectors(b, a);
    mesh.scale.y = max(0.056, d.length() / unit);
    mesh.quaternion.setFromUnitVectors(down, d.normalize());
  }
  const limbs = sides.map((s, i) => {
    const hand = new T.Group();
    group.add(hand);
    // Unequal spans, fractured around a narrow elbow. Both escarpments
    // are planted before a foot can take the weight of the ridge.
    mass(hand, i ? 93 : 137, 0, 2, 0, i ? 67 : 73, i ? 74 : 65, 68, -s * 0.22, 1, 0.83);
    mass(hand, i ? 216 : 112, -s * 23, -18, 27, 48, 44, 46, s * 0.27, 1, 0.9);
    mass(hand, i ? 72 : 18, s * 27, 30, -7, 42, 42, 49, 0.13, 0.74, 1);
    const fore = mass(group, 94 + i, 0, 0, 0, 43, 58, 39, -s * 0.15, 0.88, 1);
    const upper = mass(group, 132 + i, 0, 0, 0, 59, 58, 57, -s * 0.21, 1, 0.88);
    const shin = mass(group, 401 + i, 0, 0, 0, 54, 79, 59, -s * 0.18, 1, 0.87);
    const foot = new T.Group();
    group.add(foot);
    mass(foot, 138 + i, 0, 24, 2, 65, 47, 77, 0.1 * s, 1, 0.81);
    mass(foot, 77 + i, s * 8, 18, 58, 42, 29, 38, 0.06 * s, 1, 0.85);
    part(foot, (b) => {
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        cliff(
          b,
          54 * cos(a),
          7,
          59 * sin(a),
          17 + rng() * 12,
          8 + rng() * 19,
          18 + rng() * 12,
          stone[j % 5],
          0.26 * cos(a),
          a,
        );
      }
    });
    scatter(hand, 0, 31, 7, 89, 13);
    scatter(body, s * 134, -163, 28, 57, 9);
    const shoulder = new T.Vector3(),
      knuckle = new T.Vector3(),
      elbow = new T.Vector3(),
      ankle = new T.Vector3(),
      hip = new T.Vector3();
    return (e) => {
      const a = e.arms[i],
        f = e.feet[i];
      const swing = e.roll;
      hand.position.copy(a);
      hand.rotation.set(
        -0.34 * (1 - a.lift) - 0.24 * s * swing,
        e.yaw + 0.26 * s + 0.13 * sin(e.age * 0.7),
        s * (0.32 - 0.26 * a.lift) + swing * 0.15,
        'YXZ',
      );
      foot.position.copy(f);
      foot.rotation.set(0.23 * f.swing, f.yaw + s * 0.109, 0, 'YXZ');
      shoulder.set(e.x + s * 153 * e.c + 8 * e.s, e.y - 73, e.z + 8 * e.c - s * 153 * e.s);
      knuckle.set(a.x, a.y + 22, a.z);
      elbow.lerpVectors(shoulder, knuckle, 0.48);
      const width = s * (45 + 12 * a.lift),
        back = 33 + 15 * a.lift;
      elbow.x += width * e.c - back * e.s;
      elbow.z -= width * e.s + back * e.c;
      elbow.y += 16;
      link(upper, shoulder, elbow, 98);
      link(fore, elbow, knuckle, 98);
      hip.set(e.x + s * 67 * e.c - 4 * e.s, e.y - 156, e.z - s * 67 * e.s - 4 * e.c);
      ankle.set(f.x, f.y + 14, f.z);
      link(shin, hip, ankle, 136);
      upper.rotateY(e.yaw);
      fore.rotateY(e.yaw);
      shin.rotateY(e.yaw);
    };
  });
  return (e) => {
    const wake = smooth(1.1, 3.86, e.age);
    const slouch = 1 - e.rise;
    body.position.set(0, -53 * (1 - wake), -17 * slouch);
    body.rotation.set(0.16 * slouch, 0, 0.048 * e.roll);
    glow.value = wake * (0.81 + 0.086 * sin(e.age * 1.42) + 0.85 * max(0, e.thud));
    limbs[0](e);
    limbs[1](e);
    for (const { o, y, key } of drifting) {
      o.position.y = y + sin(e.age * 1.14 + key) * 5;
      o.rotation.set(key + 0.36 * e.age, key - 0.14 * e.age, 0);
    }
  };
}
