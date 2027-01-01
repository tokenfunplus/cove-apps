import * as T from './three.js';
import { randomStream, smooth } from './valley.js';
import { cliff, grove } from './outcrop.js';
const { PI, sin, cos, abs, max, pow } = Math;
const sides = [-1, 1],
  shade = 0x293339;
const schist = [0x596265, 0x706b61, 0x464f52, 0x778078, 0x596268, 0x62655c];
const turf = [0x66783a, 0x7d873d, 0x4e703f, 0x455f3e, 0x849c42];
const bed = new T.CylinderGeometry(1, 0.92, 1, 56);
function beard(b, rng, x, y, z, h, w, color, slope = 0) {
  const line = new T.CatmullRomCurve3(
    [
      [x, y, z],
      [x + slope * 0.57, y - h * 0.31, z + 2],
      [x + slope + 0.72, y - h * 0.8, z + 1.9 + rng() * 1.6],
      [x + slope, y - h, z + 2.7],
    ].map((v) => new T.Vector3(...v)),
  );
  const tube = new T.TubeGeometry(line, 7, 1, 5),
    p = tube.attributes.position;
  for (let j = 0; j <= 7; j++) {
    const q = line.getPointAt(j / 7),
      k = w * pow(1 - j / 7, 0.61);
    for (let i = 0; i <= 5; i++) {
      const v = 6 * j + i;
      p.setXYZ(v, q.x + k * (p.getX(v) - q.x), q.y + k * (p.getY(v) - q.y), q.z + k * (p.getZ(v) - q.z));
    }
  }
  tube.computeVertexNormals();
  b.add(tube, 0, 0, 0, 1, 1, 1, color);
}
// Cantilevered turf, kept flat within the traversable rim.
function shoulder(b, s, rng, large) {
  const r = large ? 31.1 : 20,
    scale = r / 31.1;
  b.at(s * (large ? 133 : 44), 0, 0, 0, () => {
    b.origin.scale(new T.Vector3(scale, scale, scale));
    cliff(b, 0, large ? -27 : -23, 0, 44, 22, 35, shade);
    b.add(bed, 0, -3.51, 0, 31.3, 6.98, 27.2, 0x779242);
    for (let j = 0; j < 43; j++) {
      const a = (2 * PI * j) / 43,
        x = cos(a) * 29,
        z = sin(a) * 25;
      const h = 7 + rng() * 13;
      cliff(b, x, -h - 3, z, 5 + rng() * 7, h, 8, schist[j % 6], 0.17 * cos(a), -a);
      cliff(b, x, large ? -5.4 : -4, z, 6 + rng() * 3, 3.8, 6, turf[j % 5], 0, -a);
      if (z > 0) beard(b, rng, x, -2, z + 4, 5 + 16 * rng(), 0.62 + rng(), turf[(j + 1) % 5]);
    }
  });
}
export function ridgeline(parent, part, shared, large) {
  const rng = randomStream(large ? 604 : 808),
    trees = [];
  part(parent, (b) => {
    for (const s of sides) shoulder(b, s, rng, large);
  });
  const center = new T.Group();
  parent.add(center);
  if (!large) center.scale.set(0.362, 0.442, 0.448);
  const spine = part(center, (b) => {
    cliff(b, 0, -96, -49, 142, large ? 87 : 57, large ? 182 : 128, shade, 0.046);
    cliff(b, -4, -62, -94, 118, 78, 113, schist[1], -0.02);
    cliff(b, -6, -36, -4, 141, 58, 98, schist[1], -0.05);
    for (let i = -8; i <= 8; i++) {
      const x = i * 13,
        y = -82 + abs(i) * 3.8,
        z = 63 - 0.0043 * x * x;
      const h = 51 + rng() * 32;
      cliff(b, x, y, z, 24, h, 27, schist[(i + 8) % 6], i * 0.028, rng());
      if (abs(i) > 3)
        for (let j = 0; j < 5; j++) {
          const l = 20 + rng() * 62;
          beard(b, rng, x - 8 + j * 4, y - 3, z + 19, l, 2.7 + 2 * rng(), turf[j], -i * 0.74);
        }
    }
    for (const s of sides) {
      for (let j = 0; j < 14; j++) {
        const h = 19 + 40 * rng(),
          x = s * (65 + 26 * rng()),
          z = 58 - j * 9;
        cliff(b, x, -31, z, 24, h, 19, schist[j % 6], -s * 0.25, rng());
        cliff(b, x, -33 + h, z, 23, 8, 21, turf[j % 5], -s * 0.18, rng());
        trees.push([x, -34 + h, z, 11 + rng() * 31]);
      }
      cliff(b, s * 117, -68, 0, 64, 60, 62, schist[1], -0.49 * s);
      cliff(b, s * 136, -63, 45, 48, 45, 39, schist[2], 0.18 * s);
      for (let i = 0; i < 16; i++) {
        const a = (PI * i) / 15,
          x = 131 * s + cos(a) * 42,
          z = 43 + sin(a) * 21,
          y = -36 + 11 * sin(i * 0.47);
        cliff(b, x, y, z, 18, 12, 19, turf[(i + 1) % 5], 0.16 * cos(i), i * 0.43);
        if (i % 2) trees.push([x, y + 6, z, 12 + 25 * rng()]);
        for (let k = 0; k < 5; k++)
          beard(b, rng, x + 6 * rng(), y, z + 12, 22 + 47 * rng(), 1.6 + 2 * rng(), turf[k]);
      }
    }
    for (const s of sides) {
      const x = s * (s > 0 ? 104 : 112),
        y = s > 0 ? -54 : -41;
      cliff(b, x, y, 68, 34, 15, 24, schist[1], -0.14 * s);
      cliff(b, x, y + 9, 65, 32, 7, 22, 0x72933d, 0.05 * s);
      cliff(b, x, y + 9, 76, 8, 1.15, 10, 0x96c4c8);
      for (let j = 0; j < 15; j++) {
        const dx = (j % 2 ? 1 : -1) * (11 + 9 * rng());
        beard(b, rng, x + dx, y + 8, 76 + 7 * rng(), 12 + 36 * rng(), 0.6 + 1.6 * rng(), turf[j % 5]);
      }
    }
    if (!large) {
      // A hanging geode breaks the high overhang into uneven ledges.
      // Its roof follows the same downward fault as the long waterfall.
      for (let j = -9; j <= 9; j++) {
        const x = j * 10,
          z = 103 - 0.0035 * x * x,
          y = -33 + x * 0.11 + 6 * sin(j * 0.75);
        cliff(b, x, y, z, 24, 14 + rng() * 19, 29, schist[(j + 10) % 6], 0.18, j * 0.29);
        cliff(b, x, y + 20, z, 23, 9, 29, turf[(j + 10) % 5], 0.1, j * 0.31);
        if (j % 2) trees.push([x, y + 23, z, 29 + rng() * 29]);
        for (let i = 0; i < 7; i++)
          beard(
            b,
            rng,
            x + rng() * 10 - 5,
            y + 19,
            z + 20,
            11 + rng() * 39,
            1.09 + rng() * 1.74,
            turf[i % 5],
          );
      }
      for (let i = -11; i <= 11; i++) {
        const x = i * 8.2,
          h = 21 + 35 * rng(),
          z = 82 - x * x * 0.003;
        cliff(b, x, -92, z, 16, h, 19, schist[(i + 11) % 6], i * 0.035, 0.14 * i);
      }
      for (let i = 0; i < 10; i++) {
        const x = 8 + 41 * cos(i * 2.31),
          z = -118 + 32 * sin(i * 2.31),
          h = 22 + 31 * rng();
        cliff(b, x, 11, z, 39, h, 45, schist[i % 6], 0.219, i);
        cliff(b, x, h + 4, z, 38, 13, 40, turf[i % 5], 0.16, i);
        trees.push([x, h + 10, z, 33 + 25 * rng()]);
      }
    }
    if (!large)
      for (let j = 0; j < 22; j++) {
        const a = j * 2.4,
          h = 31 + rng() * 46,
          x = cos(a) * 61,
          z = sin(a) * 58 - 14;
        cliff(b, x, -11, z, 37, h, 39, schist[j % 6], -0.24, a);
        cliff(b, x, h - 18, z, 28, 9, 33, turf[j % 5], 0.02, a);
        trees.push([x, h - 17, z, 17 + 25 * rng()]);
      }
  });
  meltwater(center, shared, large);
  // Pull the upper crags inward above the flat landing. This also
  // clears the camera on the inside edge of the walkable meadow.
  const pos = spine.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const near = 1 - smooth(large ? 35 : 58, large ? 57 : 84, abs(z));
    const limit = large ? 61 : 43;
    if (abs(x) > limit && y > -13 && near > 0) {
      const t = smooth(-13, -3, y) * near;
      pos.setX(
        i,
        x - (x - Math.sign(x) * (limit + 0.15 * (abs(x) - limit) + 1.31 * sin(z * 0.33 + y * 0.11))) * t,
      );
    }
  }
  spine.geometry.computeVertexNormals();
  spine.geometry.computeBoundingSphere();
  grove(
    center,
    shared,
    trees.filter(([x, y, z]) => abs(x) < (large ? 63 : 48) || z < (large ? -54 : -65) || y < -13),
  );
  if (!large) {
    const shard = part(center, (b) => {
      const crystal = new T.OctahedronGeometry(1);
      for (let i = -12; i <= 12; i++) {
        const x = i * 5.41,
          h = 11 + 27 * pow(1 - abs(i / 13), 3) + 15 * rng(),
          z = 111 - 0.003 * x * x + 6 * rng(),
          y = -38 + 0.148 * x;
        const tint = new T.Color([0x55c7b2, 0x198487, 0x549dbe, 0xa1ebd3][(i + 12) % 4]).multiplyScalar(1.42);
        b.add(
          crystal,
          x,
          y - h * 0.88,
          z,
          5 + 6 * rng(),
          h,
          6 + 5 * rng(),
          tint,
          0,
          0.074 * i,
          i * 0.68,
          -0.15,
        );
      }
    });
    shard.material = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x06555c });
  }
  return center;
}
export function buttress(b, s, kind) {
  const rng = randomStream(107 + s * 31 + kind * 174);
  // Each piece is authored along negative Y with a joint at each end.
  const w = kind === 0 ? 46 : kind === 1 ? 53 : 39;
  cliff(b, 0, 0, 0, w * 1.21, 106, w * 1.13, shade, -s * 0.06);
  for (let i = 0; i < 11; i++) {
    const a = (2 * PI * i) / 11,
      x = cos(a) * w * 0.78,
      z = sin(a) * w * 0.86;
    const h = 51 + rng() * 42;
    cliff(b, x, 7 + rng() * 17, z, 15 + 13 * rng(), h, 21 + rng() * 8, schist[i % 6], -0.09 * cos(a), -a);
    cliff(
      b,
      x * 1.09,
      51 + rng() * 14,
      z * 1.1,
      18 + rng() * 15,
      18 + rng() * 11,
      25,
      i % 3 ? schist[(i + 4) % 6] : turf[i % 5],
      -0.19 * cos(a),
      -a,
    );
    cliff(b, x * 0.87, -59 + rng() * 18, z, 22, 29 + rng() * 21, 26, schist[(i + 3) % 6], 0.12 * sin(a), -a);
    if (z > 0)
      for (let j = 0; j < 6; j++)
        beard(b, rng, x - 8 + j * 3, 58, z + 17, 17 + rng() * 58, 1.7 + 2.7 * rng(), turf[j % 5]);
  }
}
export function root(b, s) {
  const rng = randomStream(s + 1591);
  cliff(b, 0, 15, 7, 55, 39, 66, shade, -0.03);
  for (let j = 0; j < 33; j++) {
    const a = (PI * j) / 32,
      x = 51 * cos(a),
      z = 60 * sin(a) + 4;
    cliff(b, x, 32, z, 14, 9 + rng() * 14, 14, schist[(j + 2) % 6], -0.21 * cos(a), -a, 0.27 * sin(a));
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      x = 37 * cos(a),
      z = 9 + 45 * sin(a);
    cliff(
      b,
      x,
      6,
      z,
      22 + rng() * 13,
      18 + rng() * 21,
      25 + rng() * 14,
      schist[i % 6],
      -0.32 * cos(a),
      -a,
      0.28 * sin(a),
    );
  }
}

// Thin sheets of meltwater break into ribbons and evaporate into spindrift.
// The lip moves with the shoulder while the spray is carried downwind.
function meltwater(parent, shared, large) {
  const geometry = new T.PlaneGeometry(1, 1, 9, 27);
  const sheet = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { time: shared.clock, noiseField: shared.noiseMap, wind: shared.gust },
    vertexShader: `
 varying vec2 v;uniform float time,wind;
 void main(){
 v=uv;
 float y=1.-uv.y;
 vec3 q=position;
 q.x=position.x*(.71+.54*y)+y*y*(.54+.55*wind+.09*sin(time*2.4+y*11.));
 q.y=-y*y;
 q.z=24.*y+2.*y*sin(uv.x*16.+y*4.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }`,
    fragmentShader: `
 varying vec2 v; uniform sampler2D noiseField; uniform float time;
 void main(){
 float y=1.-v.y;
 vec2 coords=vec2(22.*v.x,21.*y-8.6*time);
 float plume=texture2D(noiseField,coords*vec2(.58,.34)/256.).r;
 float stream=texture2D(noiseField,(coords+plume*1.45)/256.).r;
 float mist=texture2D(noiseField,(coords*vec2(.22,.76)+3.16*stream)/256.).r;
 float edge=smoothstep(.0,.24,min(v.x,v.y*3.2)*2.*(1.-v.x));
 float alpha=(.31+.42*plume+.26*smoothstep(.53,.61,stream))*edge;
 alpha*=1.-smoothstep(.43,.95,y+.45*(.65-mist));
 vec3 c=mix(vec3(.43,.73,.79),vec3(.96,.99,1.),.32*stream+.46*smoothstep(.45,.58,plume)+.1*mist);
 gl_FragColor=vec4(c,alpha);
 }`,
  });
  for (const [x, y, z, w, h] of [
    [-112, -34, 81, 14, 224],
    [-123, -35, 80, 4, 173],
    [102, -47, 86, 5, 165],
    [108, -48, 86, 2, 132],
  ]) {
    const fall = new T.Mesh(geometry, sheet);
    fall.position.set(x, y, z);
    fall.scale.set(w, large ? h : h * 0.81, 1);
    fall.frustumCulled = false;
    parent.add(fall);
  }
}
