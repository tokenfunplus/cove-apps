import { biome } from './scouting.js';
import { forestModels } from './forest-models.js';
import { makeFountain } from './fountain.js';
import { glow } from './objective-glow.js';
import { makeAshwing } from './ashwing.js';
import { makeBeacon } from './beacons.js';
import { makeColossus, empowerBrann } from './titan-model.js';
import { makeBeastHero } from './beast-heroes.js';
import * as T from './three.js';
import { regions, mapId, mapSeed } from './map.js';
import { shadowblade, bindShadowblade } from './nyx.js';

// Geometry is shared between copies. Each joint is one mesh regardless of
// how many shapes or colors were used to sculpt its equipment.
const prototypes = new Map();
const solids = new Map();
const material = new T.MeshLambertMaterial({ vertexColors: true });
const vec = (...p) => new T.Vector3(...p);
const up = vec(0, 1, 0);
const pi = Math.PI;
const ball = new T.IcosahedronGeometry(0.5);
const cluster = new T.IcosahedronGeometry(0.5, 1);
const boulder = new T.DodecahedronGeometry(0.5);
const gem = new T.OctahedronGeometry(0.5);
const cube = new T.BoxGeometry();
const both = [-1, 1];
export const tile = { metal: 0, slate: 1, brick: 2, timber: 3, leaves: 4, stone: 5, silk: 6, wool: 7 };

function seeded(value) {
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

// All models and scenery sample the same monochrome relief texture. Its values
// modulate linear vertex colors. The gain restores each material's midtones.
const breeze = { value: 0 };
// Reuse the canopy material when switching maps. These uniforms describe the
// same snow, wetland and autumn boundaries as terrain and the minimap.
let groveRegions = regions;
const groveClimate = { value: 0 };
const reachGroves = { value: mapId === 'reach' };
const biomes = { value: groveRegions.flatMap((zone) => zone.slice(0, 4)) };
function syncBiomes() {
  const climate = biome(mapId, mapSeed);
  groveClimate.value = climate === 'frost' ? 1 : climate === 'cinder' ? 2 : 0;
  if (groveRegions === regions) return;
  groveRegions = regions;
  reachGroves.value = mapId === 'reach' || mapId === 'wilds';
  biomes.value = regions.flatMap((zone) => zone.slice(0, 4));
}
// Keep a small clear patch around the workers behind the nearest boughs.
// Use the same camera transform as the scene so it stays aligned at any zoom.
const cutters = { value: Array.from({ length: 8 }, () => vec(0, 0, 0)) };
export function swayTrees(time, entities, cameraBounds) {
  syncBiomes();
  breeze.value = time;
  let n = 0;
  for (const e of entities) {
    if (e.team || e.kind !== 'worker' || e.order !== 'gather' || e.source !== 'wood') continue;
    if (
      Math.abs(e.x - cameraBounds.x) > cameraBounds.w / 2 + 1 ||
      Math.abs(e.z - cameraBounds.z) > cameraBounds.h / 2 + 3
    )
      continue;
    cutters.value[n++].set(e.x, 0.84, e.z);
    if (n === cutters.value.length) break;
  }
  while (n < cutters.value.length) cutters.value[n++].set(0, 0, 0);
}
const finishGain = [2.23, 2.88, 2.79, 2.62, 2.5, 2.38, 2.13, 2.23];
if (typeof document !== 'undefined') {
  const image = document.getElementById('finishes');
  if (image) {
    const atlas = new T.Texture(image);
    atlas.anisotropy = 4;
    if (image.complete && image.naturalWidth) atlas.needsUpdate = true;
    else
      image.addEventListener(
        'load',
        () => {
          atlas.needsUpdate = true;
        },
        { once: true },
      );
    material.map = atlas;
    // Project a finer layer of wear across the entire mesh. The grain is
    // locked to each moving part and has the same scale on a roof and a belt.
    material.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = breeze;
      shader.uniforms.groveClimate = groveClimate;
      syncBiomes();
      shader.uniforms.reachGroves = reachGroves;
      shader.uniforms.biomes = biomes;
      shader.uniforms.cutters = cutters;
      shader.vertexShader =
        'uniform float breeze; varying vec2 detail; varying vec3 leaf;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        #ifdef GROVE
        if (uv.x < .25 && uv.y < .5 && position.y > 1.15) {
          vec3 base = modelMatrix[3].xyz;
          float wind = breeze * 1.47 + dot(base.xz, vec2(.57,.23));
          float strength = smoothstep(1.15,3.5,position.y);
          transformed.x += strength * (.048 * sin(wind) + .021 * sin(wind*2.4 + position.z*3.));
          transformed.z += strength * .03 * cos(wind*1.23 + position.x*2.);
        }
        leaf = (modelMatrix * vec4(transformed, 1.)).xyz;
        #endif
        vec3 axis = abs(normal);
        detail = axis.y >= max(axis.x, axis.z) ? position.xz :
                          axis.x > axis.z ? position.zy : position.xy;`,
        );
      shader.fragmentShader =
        'varying vec2 detail; varying vec3 leaf; uniform vec3 cutters[8]; uniform vec4 biomes[6]; uniform bool reachGroves; uniform float groveClimate;\n' +
        shader.fragmentShader
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
        #ifdef GROVE
        if(vMapUv.x < .25 && vMapUv.y < .5) {
          float d = 1.;
          for(int i = 0; i < 8; i++) {
            if(cutters[i].y == 0.) break;
            vec3 delta = mat3(viewMatrix) * (leaf - cutters[i]);
            if(delta.z > 0.) d = min(d, length(delta.xy * vec2(1.,.83)));
          }
          float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          if(d < .52 + grain * .26) discard;
        }
        #endif
        vec2 motif = abs(fract(detail * 0.39) * 2.0 - 1.0);
        float wear = texture2D(map, vec2(.268,.034) + motif * vec2(.213,.43)).r;
        float scrape = texture2D(map, vec2(.02,.54) + motif.yx * vec2(.208,.412)).r;
        diffuseColor.rgb *= clamp(.92 + (wear - .43) * 1.04 + (scrape - .45) * .54, .41, 1.35);`,
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
        #ifdef GROVE
        if (vMapUv.x < .25 && vMapUv.y < .5 && leaf.y > 1.) {
          vec2 p = leaf.xz;
          vec2 polar = (p-biomes[0].xy)/biomes[0].zw;
          vec2 fen = (p-biomes[1].xy)/biomes[1].zw;
          vec2 copper = (p-biomes[2].xy)/biomes[2].zw;
          float edge = sin(1.7*p.x+p.y)*.11;
          float snow = 1.-smoothstep(.55,1.2,dot(polar,polar)+edge);
          float wet = 1.-smoothstep(.55,1.2,dot(fen,fen)+edge);
          float fall = max(1.-smoothstep(.55,1.2,dot(copper,copper)+edge), 1.-smoothstep(2.2,4.,distance(p,biomes[4].xy)+edge));
          if (reachGroves) {
            for (int i=3; i<6; i++) {
              vec2 patchPos = (p-biomes[i].xy)/biomes[i].zw;
              fall = max(fall,1.-smoothstep(.55,1.2,dot(patchPos,patchPos)+edge));
            }
          }
          if(groveClimate>.5){
            snow=groveClimate<1.5 ? .91 : 0.;
            fall=groveClimate>1.5 ? .81 + .18*sin(p.x*.17+p.y*.32) : 0.;
            wet=0.;
          }
          float leafLight = diffuseColor.g;
          diffuseColor.rgb = mix(diffuseColor.rgb,leafLight*vec3(3.6,.56+.48*smoothstep(1.,4.,leaf.y),.079),fall);
          diffuseColor.rgb = mix(diffuseColor.rgb,leafLight*vec3(.22,.83,.67),wet);
          diffuseColor.rgb = mix(diffuseColor.rgb,leafLight*mix(vec3(.53,1.,1.34),vec3(2.6,3.45,4.1),smoothstep(1.95,3.7,leaf.y)),snow);
        }
        #endif`,
          );
    };
  }
}
// The same leaf tile also paints moss and ivy on portable equipment.
// Keep the same atlas and light rig. Grazing highlights pick out the
// silhouette, with tighter highlights restricted to metal fittings.
const championFinish = material.clone();
championFinish.onBeforeCompile = (shader) => {
  material.onBeforeCompile(shader);
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    #ifdef USE_MAP
    float metal = (vMapUv.x<.25 && vMapUv.y>.5) ? 1. : 0.;
    vec3 edge = vec3(.74,.86,1.) * pow(1.-clamp(normal.z,0.,1.),3.) * (.115 + .047*metal);
    float glint = pow(max(0.,dot(normal,vec3(-.32,.63,.707))),23.) * metal;
    outgoingLight += edge + glint * (.102 + diffuseColor.rgb*.46);
    #endif
    #include <opaque_fragment>`,
  );
};
const canopy = material.clone();
canopy.defines = { ...canopy.defines, GROVE: 1 };
canopy.onBeforeCompile = material.onBeforeCompile;
export function getAtlas() {
  return material.map;
}

function column(n, taper) {
  const key = n + ':' + taper;
  if (!solids.has(key)) {
    const r = 0.5 / Math.cos(pi / n);
    solids.set(key, new T.CylinderGeometry(taper * r, r, 1, n).rotateY(pi / n));
  }
  return solids.get(key);
}

export class Sculpt {
  positions = [];
  colors = [];
  uvs = [];
  finishType = null;

  add(geometry, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const {
      index,
      attributes: { position, uv },
    } = geometry;
    const q = rx.isQuaternion ? rx : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz));
    const matrix = new T.Matrix4().compose(vec(x, y, z), q, vec(w, h, d));
    const c = new T.Color(color);
    const surface = this.finishType ?? finishes.get(color) ?? tile.metal;
    c.multiplyScalar(finishGain[surface]);
    const p = vec();
    for (let i = 0, n = index ? index.count : position.count; i < n; i++) {
      const k = index ? index.getX(i) : i;
      p.fromBufferAttribute(position, k);
      const u = uv.getX(k),
        v = uv.getY(k);
      this.uvs.push(
        ((surface % 4) + 0.07 + 0.86 * Math.min(1, u)) / 4,
        1 - (Math.floor(surface / 4) + 0.1 + 0.8 * (1 - v)) / 2,
      );
      const shade =
        geometry.attributes.shade?.getX(k) ?? 0.84 + p.y * (surface === tile.leaves ? 0.98 : 0.48);
      p.applyMatrix4(matrix);
      this.positions.push(p.x, p.y, p.z);
      this.colors.push(c.r * shade, c.g * shade, c.b * shade);
    }
  }

  box(...a) {
    this.add(cube, ...a);
  }
  rock(...a) {
    this.add(ball, ...a);
  }
  jewel(...a) {
    this.add(gem, ...a);
  }
  post(n, taper, ...a) {
    this.add(column(n, taper), ...a);
  }
  painted(type, geometry, ...args) {
    this.finishType = type;
    this.add(geometry, ...args);
    this.finishType = null;
  }

  beam(color, width, from, to, end = 1, sides = 4) {
    const v = vec(...to).sub(vec(...from));
    const h = v.length();
    const p = vec(...from).addScaledVector(v, 0.5);
    const q = new T.Quaternion().setFromUnitVectors(up, v.normalize());
    this.post(sides, end, color, p.x, p.y, p.z, width, h, width, q);
  }

  finish(x = 0, y = 0, z = 0) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2));
    geo.computeVertexNormals();
    if (this.skinRange) shadeSkin(geo, ...this.skinRange);
    geo.translate(-x, -y, -z);
    const mesh = new T.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

const ink = 0x211d21,
  gold = 0xc99957,
  brass = 0x93653b,
  light = 0xf2d594;
const ivory = 0xf5ebd5,
  wood = 0x98603b,
  bark = 0x5c3b29,
  plank = 0xd7a26a;
const steel = 0x9c9da2,
  frost = 0xdadede,
  silver = 0xf2f0e5;

const teams = [
  { cloth: 0x285a9d, trim: 0xacd3e8, shade: 0x182f4a, tile: 0x526a82 },
  { cloth: 0xc12c22, trim: 0xffc387, shade: 0x732b27, tile: 0xae4f3a },
];
const races = [
  { wall: 0xd8c6a6, shadow: 0x978576, skin: 0xe1a669, armor: 0xbfc2c7, accent: gold },
  { wall: 0xbc8a55, shadow: 0x73503b, skin: 0xf0c592, armor: 0x748c72, accent: 0xa5b54e },
  { wall: 0x836f63, shadow: 0x483a34, skin: 0x81994a, armor: 0x6e6c69, accent: 0xce4c26 },
  { wall: 0xb6d4e0, shadow: 0x547994, skin: 0x96c3d3, armor: 0xa6ddf6, accent: 0x55bbde, tile: 0x20688a },
  { wall: 0x514665, shadow: 0x282136, skin: 0xaba5c7, armor: 0x4a375f, accent: 0xcc74ff, tile: 0x481a67 },
];
const finishes = new Map([
  [wood, tile.timber],
  [plank, tile.timber],
  [bark, tile.timber],
  ...races.flatMap((p) => [
    [p.wall, tile.brick],
    [p.shadow, tile.brick],
  ]),
  ...teams.map((p) => [p.cloth, tile.silk]),
]);

function standard(m, p, x, y, z, s) {
  m.beam(bark, 0.074 * s, [x, y, z], [x - 0.035 * s, y + 1.3 * s, z], 0.71, 6);
  m.post(6, 0.2, 0x8e775b, x - 0.035 * s, y + 1.31 * s, z, 0.104 * s, 0.23 * s, 0.104 * s);
  const point = (u, v) => [
    x + s * (u - 0.025),
    y + s * (1.25 - v - u * 0.22),
    z + 0.124 * s * Math.sin(5 * u + v),
  ];
  for (let j = 0; j < 5; j++) {
    const a = j * 0.22,
      b = a + 0.22;
    const hem = (u) => 0.51 + 0.09 * Math.sin(u * 4.8);
    panel(m, tile.silk, p.cloth, point(a, 0), point(b, 0), point(b, hem(b)), point(a, hem(a)));
  }
  m.beam(ivory, 0.045 * s, point(0.17, 0.36), point(0.33, 0.12));
  m.beam(ivory, 0.045 * s, point(0.33, 0.12), point(0.46, 0.35));
}

// The four corners of a gable or hide panel need not be coplanar.
// Reuse the same scratch geometry. Sculpt copies each face into the batch.
const wallPanel = new T.PlaneGeometry(1, 1);
wallPanel.setIndex([0, 2, 1, 1, 2, 3, 0, 1, 2, 1, 3, 2]);
export function panel(m, surface, color, a, b, c, d) {
  const mid = (a[1] + b[1] + c[1] + d[1]) / 4;
  const height = Math.max(1, Math.max(a[1], b[1], c[1], d[1]) - Math.min(a[1], b[1], c[1], d[1]));
  [a, b, d, c].forEach(([x, y, z], i) => wallPanel.attributes.position.setXYZ(i, x, (y - mid) / height, z));
  m.painted(surface, wallPanel, color, 0, mid, 0, 1, height, 1);
}

const mortar = 0x837561,
  limestone = 0xb8a48a,
  ironwork = 0x474242;
function masonry(m, c, ...args) {
  m.painted(tile.brick, cube, c, ...args);
}

// A single overlapping course covers a small slice of the slate swatch.
const shingle = cube.clone();
for (let i = 0; i < shingle.attributes.uv.count; i++) {
  const uv = shingle.attributes.uv;
  uv.setXY(i, 0.06 + uv.getX(i) * 0.73, 0.18 + uv.getY(i) * 0.26);
}

// Place courses along a true ridge. Swapping the ridge axis allows a
// projecting porch to intersect a longer roof at right angles.
function gable(m, p, x, y, z, length, span, rise, cross = false) {
  const rnd = seeded(1 + Math.floor(147 * span));
  const half = span / 2;
  const at = (u, h, v) => (cross ? [x + v, y + h, z - u] : [x + u, y + h, z + v]);
  const pitch = Math.atan2(rise, half);
  const slope = Math.hypot(rise, half);
  const count = Math.max(3, Math.round(slope / 0.305));
  const forest = p.race === 1;
  const colors =
    p.race === 3
      ? [0x377ba1, 0x599cb5, 0x99c8dc, 0x215174]
      : p.race === 4
        ? [0x3b214f, 0x5f367a, 0x302333, 0x4f3c71]
        : forest
          ? [0x425e4b, 0x536952, 0x5c7649, 0x576b52]
          : [p.tile, p.tile, 0x465260, 0x687181];
  const q = new T.Quaternion().setFromAxisAngle(up, cross ? pi / 2 : 0);
  const angle = (r) => q.clone().multiply(new T.Quaternion().setFromAxisAngle(vec(1, 0, 0), r));
  for (const side of both) {
    // Recess the end wall under the bargeboards and ridge beam.
    const edge = side * (length * 0.5 - 0.17);
    panel(
      m,
      tile.timber,
      0x865d3f,
      at(edge, rise, -0.01),
      at(edge, rise, 0.01),
      at(edge, -0.06, half),
      at(edge, -0.06, -half),
    );
    m.beam(bark, 0.13, at(edge + side * 0.04, -0.04, -half), at(edge + side * 0.04, -0.04, half));
    m.beam(wood, 0.11, at(edge + side * 0.045, -0.09, 0), at(edge + side * 0.045, rise, 0));
    m.painted(
      tile.timber,
      cube,
      0x4a3329,
      ...at(0, rise * 0.5 - 0.052, side * half * 0.5),
      length,
      0.125,
      slope,
      angle(side * pitch),
    );
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      const band = length > 2.2 ? 3 : 2;
      let from = -length * 0.5;
      for (let k = 0; k < band; k++) {
        const to =
          k === band - 1 ? length * 0.5 : ((k + 1) * length) / band - length * 0.5 + (rnd() - 0.5) * 0.32;
        const h = rise * t + 0.034 + (0.5 - rnd()) * 0.035;
        const offset = side * (half * (1 - t) + rnd() * 0.042);
        const hue = colors[rnd() < 0.72 ? j % 2 : rnd() < 0.75 ? 2 : 3];
        m.painted(
          tile.slate,
          shingle,
          hue,
          ...at((from + to) * 0.5, h, offset),
          to - from + 0.006,
          0.085,
          slope / count + 0.074,
          angle(side * (pitch - 0.097 + rnd() * 0.055)),
        );
        from = to;
      }
    }
    m.beam(bark, 0.147, at(-length * 0.5, -0.047, side * half), at(length * 0.5, -0.047, side * half));
    for (const end of both) {
      const u = end * (length * 0.5 + 0.02);
      m.beam(wood, 0.12, at(u, -0.119, side * (half + 0.14)), at(u, rise + 0.17, -side * 0.12), 0.78);
      m.beam(
        bark,
        0.105,
        at(edge + end * 0.04, 0.02, side * half * 0.6),
        at(edge + end * 0.04, rise * 0.71, 0),
      );
    }
  }
  m.beam(
    bark,
    0.185,
    at(-length * 0.5 - 0.13, rise + 0.084, 0),
    at(length * 0.5 + 0.12, rise + 0.084, 0),
    0.9,
    6,
  );
  for (let j = 0; j < 3; j++) {
    const u = (j - 1) * length * 0.32;
    m.beam(ironwork, 0.206, at(u - 0.056, rise + 0.085, 0), at(u + 0.056, rise + 0.085, 0), 1, 6);
  }
}

function ivy(m, x, y, z, s, seed) {
  const rnd = seeded(seed);
  for (let i = 0; i < 10; i++) {
    const r = (0.39 - 0.028 * i) * s;
    m.painted(
      tile.leaves,
      ball,
      i % 2 ? 0x516233 : 0x819348,
      x + (rnd() - 0.5) * r,
      y - i * 0.087 * s,
      z + 0.057 * rnd(),
      r,
      r * 0.78,
      r * 0.58,
      -0.4,
      i,
      i * 0.8,
    );
  }
}

function lantern(m, x, y, z, s) {
  m.post(6, 0.98, ironwork, x, y, z, 0.246 * s, 0.42 * s, 0.246 * s);
  m.painted(tile.wool, column(6, 1), 0xffb254, x, y, z, 0.261 * s, 0.291 * s, 0.261 * s);
  m.post(6, 0.22, ironwork, x, y + 0.275 * s, z, 0.35 * s, 0.17 * s, 0.35 * s);
}

function shutter(m, x, y, z, w, h) {
  m.box(ink, x, y, z, w, h, 0.07);
  m.box(0xf9b263, x, y + 0.036, z + 0.02, w * 0.72, h * 0.63, 0.052);
  m.box(bark, x, y, z + 0.064, 0.047, h, 0.046);
  m.box(bark, x, y - h * 0.5, z + 0.034, w + 0.13, 0.08, 0.18);
}

// A recessed arch of individually fitted stone voussoirs. The doors sit
// behind the iron-bound jambs and the coarser outer foundation.
function gate(m, p, z, y, w, x = 0) {
  const r = w * 0.5,
    spring = y - r;
  m.box(0x2e1f1c, x, spring * 0.5, z, w, spring, 0.12);
  for (let i = -3; i <= 3; i++) {
    const u = (i * w) / 7.2;
    const h = spring + Math.sqrt(r * r - u * u);
    m.painted(
      tile.timber,
      cube,
      i % 2 ? 0x78452e : 0x895332,
      x + u,
      h * 0.51,
      z + 0.063,
      w * 0.139,
      h * 0.98,
      0.09,
    );
  }
  for (const a of both) {
    masonry(m, mortar, x + a * (r + 0.107), spring * 0.47, z, 0.28, spring, 0.38);
    for (let i = 0; i < 3; i++)
      masonry(
        m,
        i % 2 ? mortar : limestone,
        x + a * (r + 0.114),
        (spring * (i + 0.5)) / 3,
        z + 0.063,
        0.33 - i * 0.026,
        spring * 0.32,
        0.43 - i * 0.028,
      );
    for (const f of [0.37, 0.82])
      m.box(ironwork, x + a * r * 0.58, spring * f, z + 0.13, 0.81 * r, 0.08, 0.049);
    lantern(m, x + a * (r + 0.18), spring + 0.08, z + 0.27, 0.73);
  }
  for (let i = 0; i <= 8; i++) {
    const a = (pi * (i + 0.5)) / 9;
    const at = r + 0.098;
    m.painted(
      tile.stone,
      cube,
      i === 4 ? 0xd0bd99 : i % 3 === 0 ? mortar : limestone,
      x + Math.cos(a) * at,
      spring + Math.sin(a) * at,
      z + 0.075,
      i === 4 ? 0.37 : 0.278,
      at * 0.34,
      i === 4 ? 0.54 : 0.397,
      0,
      0,
      a,
    );
  }
  for (let i = 0; i < 3; i++)
    m.painted(
      tile.stone,
      cube,
      i === 1 ? mortar : limestone,
      x,
      0.026 + i * 0.089,
      z + 0.45 - i * 0.146,
      w + 0.32 + i * 0.049,
      0.143,
      0.304,
      0,
      i * 0.016,
    );
}

function chimney(m, x, y, z, s) {
  masonry(m, 0x765449, x, y - 0.52 * s, z, 0.46 * s, 1.06 * s, 0.5 * s);
  masonry(m, 0x423b36, x, y - 0.163 * s, z, 0.57 * s, 0.132 * s, 0.58 * s);
  masonry(m, 0x966349, x, y - 0.044 * s, z, 0.55 * s, 0.117 * s, 0.55 * s);
  m.box(0x261f21, x, y + 0.019 * s, z, 0.38 * s, 0.05 * s, 0.38 * s);
}

// Heraldry is concentrated on a single cloth panel rather than all roof edges.
function crest(m, p, x, y, z, s) {
  const top = y + 0.34 * s,
    bottom = y - 0.25 * s;
  panel(
    m,
    tile.silk,
    p.cloth,
    [x - 0.293 * s, top, z],
    [x + 0.29 * s, top, z],
    [x + 0.26 * s, bottom, z + 0.06],
    [x - 0.263 * s, bottom, z + 0.06],
  );
  panel(
    m,
    tile.silk,
    p.shade,
    [x - 0.263 * s, bottom, z + 0.06],
    [x + 0.26 * s, bottom, z + 0.06],
    [x + 0.02, bottom - 0.22 * s, z + 0.03],
    [x - 0.02, bottom - 0.22 * s, z + 0.03],
  );
  m.box(wood, x, top, z, 0.764 * s, 0.081 * s, 0.078 * s);
  for (const a of both)
    m.beam(0xe7ce9f, 0.067 * s, [x - 0.16 * s * a, y - 0.083 * s, z + 0.086], [x, y + 0.14 * s, z + 0.086]);
}

function turret(m, p, x, z, width, h, roofed) {
  const rnd = seeded(31829);
  m.painted(tile.brick, column(12, 0.91), limestone, x, h * 0.5, z, width, h, width);
  m.painted(tile.brick, column(10, 0.87), mortar, x, h * 0.128, z, width + 0.18, h * 0.26, width + 0.18);
  m.painted(tile.stone, column(10, 1.13), mortar, x, h - 0.19, z, width * 0.967, 0.32, width * 0.967);
  m.painted(tile.stone, column(10, 1), limestone, x, h, z, width * 1.14, 0.136, width * 1.14);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.2 * pi,
      dx = Math.sin(a),
      dz = Math.cos(a);
    const at = (r, y) => [x + r * dx, y, z + r * dz];
    m.painted(tile.stone, cube, mortar, ...at(width * 0.509, h - 0.32), 0.16, 0.37, 0.21, 0, a);
    if (i % 2 === 0) {
      m.box(ink, ...at(width * 0.483, h - 0.94), width * 0.126, 0.51, 0.067, 0, a);
      m.box(0xeaa865, ...at(width * 0.501, h - 0.93), width * 0.062, 0.256, 0.068, 0, a);
    }
    if (!roofed) {
      m.painted(
        tile.stone,
        cube,
        i % 2 ? 0xbbaa90 : limestone,
        ...at(width * 0.5, h + 0.2),
        width * 0.204,
        0.374 + rnd() * 0.105,
        width * 0.227,
        0,
        a,
        0.024 * rnd(),
      );
    }
  }
  if (!roofed) {
    m.post(12, 0.92, bark, x, h + 0.09, z, width * 0.78, 0.11, width * 0.78);
    return;
  }
  for (let i = 0; i < 5; i++) {
    const low = 1 - i * 0.19,
      upper = low - 0.19;
    m.painted(
      tile.slate,
      column(10, upper / (low + 0.06)),
      p.race === 1 ? 0x5c7756 : p.tile,
      x,
      h + width * (i + 0.5) * 0.192 + 0.11,
      z,
      width * (low + 0.06) * 1.19,
      width * 0.207,
      width * (low + 0.06) * 1.19,
    );
  }
  m.beam(ironwork, 0.19, [x, h + width, z], [x, h + width + 0.4, z], 0.19, 6);
}

function ashCitadel(m, p) {
  const random = seeded(593);
  const iron = 0x565453,
    bone = 0xf6e3bd,
    cord = 0xc6a474;
  const oxblood = 0x872e21,
    soot = 0x2c211d;
  const hides = [0xb02e1b, 0x962820, 0x912718, 0xad341d, 0x92271a];
  const bays = 10,
    step = (2 * pi) / bays;
  const spars = Array.from({ length: bays }, (_, i) => ({
    angle: step * (i - 0.5) + (random() - 0.5) * 0.05,
    r: 2.62 + random() * 0.19,
    y: i < 2 ? 1.97 : 1.49 + random() * 0.24,
  }));
  const point = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const flue = -0.27;
  function spar(i, t) {
    const { angle, r, y } = spars[i % bays];
    const loc = point(angle, 0.43 + (r - 0.43) * t, 3.43 + (y - 3.43) * t - 0.21 * Math.sin(t * pi));
    loc[2] += flue * (1 - t);
    return loc;
  }
  function onHide(i, u, t) {
    const left = spar(i, t),
      right = spar(i + 1, t);
    const sag = Math.sin(u * pi);
    const pt = left.map((x, j) => x + (right[j] - x) * u);
    pt[1] -= sag * (0.05 + (i ? 0.21 : 0.035) * t) + 0.038 * Math.sin((u * 5 + 0.1 * i) * pi) * sag;
    return pt;
  }
  const wrap = (color, width, a, b, f, h) => {
    const at = (t) => a.map((x, j) => x + (b[j] - x) * t);
    m.beam(color, width, at(f), at(f + h), 1, 7);
  };

  // A broken ring of fieldstone, sunk logs and earth. The gate faces +Z.
  m.painted(tile.stone, column(12, 0.86), 0x7a6753, 0, 0.18, 0, 5.24, 0.46, 5.24);
  m.painted(tile.timber, column(10, 0.87), 0x7d4e32, 0, 0.98, 0, 4.33, 1.8, 4.33);
  for (let j = 2; j < 27; j++) {
    const a = (j * 2 * pi) / 28;
    m.painted(
      tile.stone,
      boulder,
      j % 3 === 1 ? 0x887b65 : 0x6e6150,
      ...point(a, 2.43 + random() * 0.14, 0.158),
      0.61 + random() * 0.18,
      0.38 + random() * 0.3,
      0.53,
      random() * 0.26,
      a,
      random() * 0.29,
    );
  }
  for (let i = 0; i < bays; i++) {
    const { angle: a } = spars[i];
    const foot = point(a, 2.73, 0.07),
      eave = spar(i, 1.02);
    if (i) {
      m.beam(wood, 0.21, point(a, 2.53, 0.44), point(spars[(i + 1) % bays].angle, 2.53, 0.44), 1, 7);
      for (let j = 0; j < 4; j++) {
        const ang = a + ((j + 0.5) * step) / 4;
        m.beam(
          j % 2 ? 0x916242 : wood,
          0.32,
          point(ang, 2.34, 0.21),
          point(ang, 2.19, 1.48 + random() * 0.24),
          0.83,
          6,
        );
      }
    }
    const cols = 10,
      rows = 9;
    const patch = new T.PlaneGeometry(1, 1, cols, rows);
    const shades = [];
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= cols; col++) {
        const u = col / cols,
          t = row / rows;
        const xyz = onHide(i, u, t);
        if (row === rows) xyz[1] -= random() * 0.125;
        const wear = 0.82 + 0.33 * random();
        const shadow = row === 0 || row === rows ? 0.53 : 1;
        shades.push((0.43 + 0.6 * Math.sin(u * pi) ** 0.46) * wear * shadow);
        patch.attributes.position.setXYZ(row * (cols + 1) + col, ...xyz);
      }
    }
    // Shade the cloth at the seam, under the smoke hole and along the hem.
    patch.setAttribute('shade', new T.Float32BufferAttribute(shades, 1));
    m.painted(tile.silk, patch, hides[i % hides.length], 0, 0, 0, 1, 1, 1);
    patch.dispose();
    // A darker overlapped join traverses the stretched hide. The leather
    // ties follow the slope so they stay visible from the side of the hall.
    const seam = (u, offset) => {
      const t = 0.53 + 0.063 * Math.sin(i * 3.7 + u * 2) + offset;
      const pt = onHide(i, u, t);
      pt[1] += 0.039;
      return pt;
    };
    for (let j = 0; j < 8; j++) {
      const u = j / 8;
      m.beam(0x4b2019, 0.036, seam(u, 0), seam(u + 0.125, 0), 1);
      if (j % 2 || i % 3 === 1) m.beam(0xc58d64, 0.023, seam(u + 0.037, -0.028), seam(u + 0.08, 0.025), 1);
    }
    for (let j = 0; j < 4; j++) {
      m.beam(soot, 0.108, onHide(i, j / 4, 1), onHide(i, (j + 1) / 4, 1), 1, 5);
      m.beam(j % 2 ? 0xd29657 : cord, 0.036, onHide(i, j / 4, 0.956), onHide(i, (j + 1) / 4, 0.956), 1, 4);
      m.beam(wood, 0.121, spar(i, j / 4), spar(i, (j + 1) / 4), 0.96, 7);
      if (j < 2) wrap(bark, 0.14, spar(i, j / 4), spar(i, (j + 1) / 4), 0.47, 0.13);
    }
    const brace = point(a, 2.08, 2.32);
    m.beam(bark, 0.29, foot, brace, 0.58, 7);
    m.beam(wood, 0.226, foot, eave, 0.78, 8);
    wrap(iron, 0.286, foot, eave, 0.12, 0.2);
    for (const t of [0.34, 0.4, 0.86, 0.91]) wrap(cord, 0.251, foot, eave, t, 0.043);
    // Antler stays curve out from the spar ends, each with a leather boot.
    const heel = spar(i, i % 2 ? 0.52 : 0.67),
      throat = point(a, 2.58, eave[1] + 0.28),
      tip = point(a + 0.03, 3.03 + random() * 0.23, eave[1] + 0.41 + random() * 0.38);
    m.beam(iron, 0.36, heel, throat, 0.69, 7);
    wrap(oxblood, 0.374, heel, throat, 0.13, 0.37);
    wrap(brass, 0.336, heel, throat, 0.56, 0.09);
    m.beam(bone, 0.248, throat, tip, 0.03, 7);
    const ankle = point(a, 2.97, 0.34);
    m.beam(iron, 0.38, ankle, throat, 0.73, 7);
    wrap(wood, 0.374, ankle, throat, 0.08, 0.55);
    for (const t of [0.11, 0.18, 0.53]) wrap(0xc4a582, 0.39, ankle, throat, t, 0.04);
    m.painted(tile.stone, boulder, 0x6c655b, ...ankle, 0.63, 0.66, 0.59, 0.18, a);
    if (i % 2) {
      const brow = spar(i, 0.62);
      brow[1] += 0.15;
      m.painted(tile.metal, boulder, 0x949091, ...brow, 0.6, 0.38, 0.55, 0.41, a);
      const tip = spar(i, 0.38);
      tip[1] += 0.23;
      m.beam(bone, 0.205, brow, tip, 0.04, 7);
    }
    if (i % 2 === 0 && i > 1) {
      const outer = point(a + 0.09, 2.93, 0.08);
      m.beam(soot, 0.147, outer, point(a + 0.09, 2.97, 0.78), 0.5, 7);
      m.beam(cord, 0.042, throat, outer);
    }
  }

  // A shallow smoke vent with blackened stays and a bed of glowing coals.
  m.post(10, 0.86, soot, 0, 3.36, flue, 1.21, 0.18, 1.21);
  m.post(10, 1, iron, 0, 3.5, flue, 1.06, 0.18, 1.06);
  m.post(10, 1, ink, 0, 3.59, flue, 0.91, 0.048, 0.91);
  m.post(10, 1, 0xe86d20, 0, 3.625, flue, 0.7, 0.049, 0.7);
  for (let j = 0; j < 8; j++) {
    const a = (pi * j) / 4;
    m.beam(
      iron,
      0.105,
      [Math.sin(a) * 0.43, 3.49, flue + Math.cos(a) * 0.43],
      [Math.sin(a) * 0.51, 3.84, flue + Math.cos(a) * 0.51],
      0.71,
    );
    m.jewel(
      j % 2 ? 0xffbf38 : 0xf06b27,
      0.19 * Math.sin(a),
      3.68,
      flue + 0.19 * Math.cos(a),
      0.14,
      0.11 + random() * 0.3,
      0.19,
      0.2,
      a,
    );
  }

  // Deep porch, split oak steps and a pair of fluttering clan colors.
  m.box(soot, 0, 1.05, 2.17, 1.34, 1.61, 0.26);
  m.box(0x110e0b, 0, 1, 2.32, 1.16, 1.4, 0.03);
  for (const side of both) {
    m.box(0x692614, 0.422 * side, 0.91, 2.35, 0.12, 0.93, 0.04);
    m.box(0xbf461a, 0.38 * side, 0.93, 2.37, 0.047, 0.91, 0.041);
    m.post(7, 1.61, brass, 0.37 * side, 0.95, 2.42, 0.109, 0.119, 0.11);
    m.jewel(0xffab42, 0.37 * side, 1.095, 2.45, 0.129, 0.245, 0.135);
  }
  for (let i = 0; i < 4; i++) {
    m.box(
      i % 2 ? 0x88735c : wood,
      (random() - 0.5) * 0.12,
      0.069 + i * 0.113,
      3.03 - 0.246 * i,
      1.51 - 0.062 * i,
      0.147,
      0.317,
      0,
      (random() - 0.5) * 0.046,
    );
  }
  for (const side of both) {
    const base = [side * 0.8, 0.16, 2.78],
      crown = [side * 0.6, 2.03, 2.64];
    m.beam(wood, 0.255, base, crown, 0.8, 7);
    for (const t of [0.12, 0.77]) wrap(iron, 0.28, base, crown, t, 0.102);
    const knee = [side * 0.84, 1.26, 3.12];
    const brow = [side * 0.61, 2.02, 3.06];
    m.beam(0xd0b27c, 0.375, [side * 0.96, 0.21, 3.1], knee, 0.79, 8);
    m.beam(bone, 0.297, knee, brow, 0.7, 8);
    m.beam(ivory, 0.21, brow, [side * 0.08, 2.54, 2.75], 0.04, 8);
    wrap(bark, 0.331, knee, brow, 0.08, 0.24);
    wrap(plank, 0.336, knee, brow, 0.19, 0.053);
    m.post(7, 0.73, iron, side * 0.96, 0.34, 3.1, 0.59, 0.58, 0.59);
    const a = side * 0.65;
    m.box(p.cloth, ...point(a, 2.46, 1), 0.62, 1.14, 0.064, -0.097, a);
    m.jewel(p.trim, ...point(a, 2.516, 1.05), 0.31, 0.43, 0.064, 0, a);
    m.jewel(p.shade, ...point(a, 2.559, 1.02), 0.16, 0.29, 0.052, 0, a);
    m.beam(iron, 0.192, [side * 0.81, 1.85, 2.69], [0, 2.17, 2.71], 0.93);
    m.beam(bone, 0.155, [side * 0.38, 1.99, 2.8], [side * 0.265, 1.58, 2.85], 0.044, 6);
  }
  m.box(wood, 0, 1.86, 2.62, 1.92, 0.19, 0.3);
  m.jewel(iron, 0, 1.99, 2.79, 0.66, 0.86, 0.39);
  m.jewel(0xd68343, 0, 2.01, 2.92, 0.398, 0.56, 0.21);
  m.jewel(oxblood, 0, 1.98, 3.01, 0.18, 0.24, 0.069);
}

// Fluted silver watchposts and an ice crown for the north. The crypt uses
// tapered buttresses and a suspended keystone over the open central pit.
function sanctum(m, p) {
  const ice = p.race === 3;
  const metal = ice ? 0x80acc6 : 0x372f48;
  const edge = ice ? frost : 0xafa18c;
  const glow = ice ? glacier : violet;
  const slab = (w, y, h, c, t = 1, z = -0.23) => m.painted(tile.brick, column(8, t), c, 0, y, z, w, h, w);
  slab(4.78, 0.2, 0.42, p.shadow, 0.971, 0);
  slab(4.51, 0.467, 0.137, metal, 0.968, 0);
  slab(4.06, 0.702, 0.442, p.wall, 0.92);
  slab(3.58, 1.193, 0.828, p.wall, 0.842);
  slab(3.254, 1.639, 0.176, p.shadow);
  slab(3.252, 1.782, 0.135, metal);
  slab(2.907, 2.134, 0.692, p.shadow, 0.827);
  for (let j = 0; j < 8; j++) {
    const a = (pi * j) / 4,
      sn = Math.sin(a),
      cs = Math.cos(a);
    const at = (r, y) => [sn * r, y, cs * r - 0.23];
    m.beam(metal, 0.338, at(2.26, 0.23), at(1.17, 2.549), 0.47, 6);
    m.beam(edge, 0.081, at(2.361, 0.39), at(1.243, 2.567), 0.448, 5);
    m.box(ink, ...at(1.739, 1.227), 0.373, 0.69, 0.077, -0.32, a);
    m.box(glow, ...at(1.804, 1.217), 0.083, 0.516, 0.066, -0.32, a);
    m.jewel(edge, ...at(1.639, 1.748), 0.149, 0.27, 0.161, 0, a);
  }
  if (ice) {
    // Continuous joined courses give the central spire a broad frozen eave.
    for (let j = 0; j < 7; j++) {
      const d = 3.39 - j * 0.419;
      slab(d, 2.562 + 0.205 * j, 0.25, j % 2 ? 0x397d9b : 0x256189, (d - 0.53) / d);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4;
      m.beam(
        silver,
        0.107,
        [1.796 * Math.sin(a), 2.529, 1.796 * Math.cos(a) - 0.23],
        [0.226 * Math.sin(a), 3.902, 0.226 * Math.cos(a) - 0.23],
        0.411,
        5,
      );
      m.beam(
        glacier,
        0.142,
        [1.647 * Math.sin(a), 2.53, 1.647 * Math.cos(a) - 0.23],
        [1.708 * Math.sin(a), 2.024, 1.708 * Math.cos(a) - 0.23],
        0.028,
        5,
      );
    }
    slab(0.86, 3.976, 0.231, metal);
    for (let i = -2; i <= 2; i++)
      prismatic(m, 0.179 * i, 4.22, -0.31 + 0.116 * Math.abs(i), 2.497 - 0.431 * Math.abs(i), -0.415 * i);
  } else {
    slab(2.937, 2.551, 0.216, metal);
    slab(3.25, 2.743, 0.246, p.tile, 1.05);
    slab(2.84, 2.889, 0.129, ink);
    slab(2.13, 2.971, 0.071, 0x843bbe);
    slab(1.773, 3.002, 0.081, dusk);
    m.jewel(violet, 0, 4.176, -0.229, 1.098, 2.187, 1.116);
    m.jewel(0xf1b3ff, 0, 4.21, 0.163, 0.372, 1.085, 0.372);
    for (let i = 0; i < 6; i++) {
      const a = (pi * i) / 3;
      const at = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r - 0.23];
      m.beam(dusk, 0.463, at(1.563, 2.602), at(1.399, 3.524), 0.792, 6);
      m.beam(metal, 0.372, at(1.399, 3.524), at(0.95, 4.34), 0.528, 6);
      m.beam(ivory, 0.174, at(0.95, 4.34), at(0.681, 4.665), 0.066, 5);
      m.jewel(violet, ...at(1.533, 3.38), 0.174, 0.537, 0.146, 0, a);
    }
  }
  for (const a of both) {
    for (const rear of [true, false]) {
      const x = (rear ? 1.66 : 1.772) * a,
        z = rear ? -1.412 : 1.176;
      const h = rear ? (ice ? 3.52 : 3.22) : 1.972;
      m.post(8, 0.722, p.wall, x, h / 2, z, 1.283, h, 1.283);
      m.post(8, 1, metal, x, 0.47, z, 1.303, 0.228, 1.303);
      m.post(8, 1.227, p.shadow, x, h - 0.214, z, 1.041, 0.278, 1.041);
      m.post(8, 1, edge, x, h - 0.043, z, 1.282, 0.069, 1.282);
      for (let i = 0; i < 6; i++) {
        const b = (i * pi) / 3,
          dx = Math.sin(b),
          dz = Math.cos(b);
        m.box(ink, x + dx * 0.516, h - 0.672, z + dz * 0.516, 0.208, 0.542, 0.098, 0, b);
        m.box(glow, x + dx * 0.554, h - 0.68, z + dz * 0.554, 0.094, 0.393, 0.099, 0, b);
        if (ice) m.jewel(silver, x + dx * 0.595, h - 0.18, z + dz * 0.595, 0.119, 0.47, 0.111);
        else
          m.beam(
            edge,
            0.183,
            [x + dx * 0.526, h, z + dz * 0.526],
            [x + dx * 0.793, h + 0.713, z + dz * 0.793],
            0.029,
            5,
          );
      }
      if (ice) {
        for (let i = 0; i < 4; i++) {
          const r = 1.433 - i * 0.31;
          m.post(8, (r - 0.374) / r, i % 2 ? 0x4c9fbd : p.tile, x, h + 0.16 + i * 0.26, z, r, 0.352, r);
        }
        prismatic(m, x, h + 1.136, z, 1.067);
      } else {
        m.post(8, 0.37, p.tile, x, h + 0.487, z, 1.209, 1.072, 1.209);
        m.jewel(glow, x, h + 1.138, z, 0.33, 0.836, 0.33);
        deathMask(m, x, h - 0.288, z + 0.59, 0.828);
      }
      if (!rear) crest(m, p, x, 1.083, z + 0.644, 0.883);
    }
  }
  masonry(m, p.wall, 0, 1.169, 1.706, 2.075, 1.847, 0.861);
  gate(m, p, 2.156, 1.594, 1.353);
  if (ice) {
    for (let i = -3; i <= 3; i++)
      prismatic(m, i * 0.231, 2.153, 1.941, 1.44 - 0.19 * Math.abs(i), -i * 0.173);
    m.jewel(frost, 0, 1.998, 2.217, 0.74, 1.051, 0.481);
    m.jewel(glacier, 0, 2.066, 2.361, 0.559, 0.751, 0.427);
  } else {
    for (const a of both)
      m.beam(ivory, 0.245, [a * 0.404, 2.311, 2.164], [a * 0.997, 2.929, 2.109], 0.033, 7);
    deathMask(m, 0, 2.247, 2.224, 1.823);
  }
  standard(m, p, 1.207, 2.608, -0.194, 0.94);
}

function reliquary(m, p, kind) {
  const ice = p.race === 3;
  const tower = kind === 'tower',
    long = kind === 'barracks';
  const w = tower ? 0.704 : long ? 1.54 : kind === 'house' ? 0.807 : 1.069;
  const h = tower ? 3.084 : long ? 1.585 : kind === 'house' ? 1.101 : 1.311;
  const z = tower ? 0.528 : long ? 1.26 : kind === 'house' ? 0.918 : 1.163;
  for (const a of both) {
    const x = a * w;
    m.post(6, 0.677, p.shadow, x, h * 0.51, z, 0.623, h, 0.623);
    m.post(6, 1, ice ? frost : 0x817088, x, h, z, 0.563, 0.12, 0.553);
    if (ice) {
      for (let i = -1; i <= 1; i++)
        prismatic(m, x + i * 0.096, h + 0.219, z, 0.987 - 0.414 * Math.abs(i), -0.4 * i);
    } else {
      m.beam(dusk, 0.411, [x, h, z], [x + 0.21 * a, h + 0.815, z - 0.127], 0.063, 5);
      m.jewel(violet, x, h + 0.144, z + 0.127, 0.14, 0.354, 0.14);
      deathMask(m, x, h - 0.206, z + 0.221, 0.678);
    }
  }
  if (long) {
    if (ice)
      for (let i = -2; i <= 2; i++)
        prismatic(m, i * 0.223, 2.877, -0.125, 1.12 - 0.16 * Math.abs(i), -0.45 * i);
    else deathMask(m, -0.21, 2.273, z + 0.495, 0.976);
  }
}

function keep(m, p) {
  if (p.race >= 3) return sanctum(m, p);
  if (p.race === 2) return ashCitadel(m, p);
  const forest = p.race === 1;
  const rnd = seeded(635);
  // A fortified courtyard around a timber great hall and a single high tower.
  m.painted(tile.brick, column(8, 0.91), mortar, 0, 0.24, 0, 4.78, 0.5, 4.48);
  masonry(m, p.wall, -0.46, 1.27, -0.35, 2.83, 2.03, 2.88);
  masonry(m, p.shadow, -0.39, 0.48, -0.31, 3.13, 0.78, 3.11);
  m.box(bark, -0.46, 1.29, -0.34, 2.96, 0.19, 2.98);
  for (const u of [-1.84, -0.87, 0.06, 0.93]) {
    m.beam(bark, 0.165, [u, 0.17, 1.03], [u, 2.57, 1.04]);
    m.beam(bark, 0.17, [u, 0.21, -1.71], [u, 2.68, -1.71]);
  }
  gable(m, p, -0.44, 2.27, -0.36, 3.43, 3.22, forest ? 1.99 : 1.49, true);
  for (const dx of [-0.32, 0.02, 0.36]) shutter(m, dx - 0.44, 2.61, 1.232, 0.21, 0.56);
  // The portico is offset from the great hall and faces the approach.
  masonry(m, p.wall, -0.16, 0.87, 1.48, 2.09, 1.65, 1.22);
  gate(m, p, 2.09, 1.49, 1.18, -0.16);
  gable(m, p, -0.16, 1.85, 1.58, 1.45, 2.26, 0.66, true);
  crest(m, p, -0.16, 1.99, 2.263, 0.92);
  for (const sign of both) {
    const side = sign < 0 ? -1.66 : 1.56;
    masonry(m, limestone, side, 0.77, 1.27, 1.23, 1.3, 1.18);
    masonry(m, mortar, side, 1.38, 1.27, 1.41, 0.16, 1.27);
    for (let i = 0; i < 3; i++) {
      const x = side + (i - 1) * 0.466;
      masonry(m, i % 2 ? p.shadow : p.wall, x, 1.56, 1.77, 0.283, 0.26 + 0.1 * rnd(), 0.32, 0, rnd() * 0.12);
      m.painted(tile.stone, column(4, 0.68), mortar, x, 0.64, 1.89, 0.24, 1.33, 0.31);
    }
    for (let j = 0; j < 6; j++) {
      const z = 1.51 - j * 0.522;
      masonry(m, p.shadow, sign * 2.09, 0.68, z, 0.43, 1.23, 0.55);
      masonry(m, limestone, sign * 2.09, 1.31, z, 0.47, 0.18, 0.55);
      if (j % 2) masonry(m, limestone, sign * 2.09, 1.54, z, 0.393, 0.36, 0.34);
      m.beam(bark, 0.26, [sign * 2.35, 0.08, z], [sign * 2.04, 1.36, z], 0.61, 6);
    }
    ivy(m, side - 0.19, 1.42, 1.97, 0.88, 42 + sign);
  }
  if (forest) {
    // A covered gallery grows out of a splayed timber frame.
    for (let i = 0; i < 16; i++)
      frond(
        m,
        [-0.439, 4.463, -0.461],
        (i * 2 * pi) / 16,
        2.241,
        -0.927 + 0.316 * Math.cos(i * 2.643),
        0.629,
        i % 2 ? 0x268055 : 0x72a049,
      );
    for (const a of both) {
      const fork = [a * 1.306, 2.358, 1.536];
      m.beam(bark, 0.48, [a * 1.863, 0.164, 2.037], fork, 0.622, 6);
      m.beam(wood, 0.32, fork, [a * 0.581, 3.713, 1.066], 0.324, 6);
      for (let j = 0; j < 7; j++)
        frond(
          m,
          fork,
          j * 0.899,
          0.889,
          0.312 + 0.329 * Math.sin(j * 2.75),
          0.23,
          j % 2 ? 0x236a47 : 0x9ecc42,
        );
    }
    const cx = 1.49,
      cz = -0.52;
    for (let i = 0; i < 8; i++) {
      const s = Math.sin((i * pi) / 4),
        c = Math.cos((i * pi) / 4);
      const at = (r, y) => [cx + s * r, y, cz + c * r];
      m.beam(bark, 0.34, at(0.96, 0.29), at(0.51, 2.03), 0.76, 7);
      m.beam(wood, 0.24, at(0.51, 1.94), at(0.82, 3.17), 0.48, 7);
      m.beam(bark, 0.13, at(0.64, 2.54), at(0.53, 3.67), 0.82, 6);
    }
    m.post(8, 1.2, bark, cx, 2.87, cz, 1.34, 0.34, 1.34);
    m.post(8, 1, 0x352b23, cx, 3.32, cz, 1.09, 0.65, 1.08);
    for (let i = 0; i < 6; i++) {
      const d = 1.9 - i * 0.27;
      m.painted(
        tile.slate,
        column(10, (d - 0.4) / d),
        i % 2 ? 0x819146 : 0x4f7654,
        cx,
        3.72 + 0.224 * i,
        cz,
        d,
        0.297,
        d,
      );
    }
    // Roots serve as the western buttresses of the hall.
    for (let i = 0; i < 4; i++) {
      const side = -2.12 - 0.12 * Math.sin(i * 1.81);
      const z = 1.45 - i * 0.83;
      const fork = [side, 2.41 + rnd() * 0.33, z];
      m.beam(bark, 0.34, [side - 0.31, 0.09, z + 0.15], fork, 0.63, 8);
      m.beam(wood, 0.19, fork, [side + 0.86, 3.4, z - 0.09], 0.31, 7);
      for (let j = 0; j < 5; j++) {
        const x = side + rnd() * 0.6;
        const y = fork[1] + rnd() * 0.23 + (x - side) * 1.15;
        const dz = z + rnd() * 0.69;
        m.painted(tile.leaves, ball, j % 2 ? 0x355d3e : 0x507539, x, y, dz, 0.76, 0.45, 0.74, 0.23, j);
        for (let k = 0; k < 4; k++) {
          const a = k * 1.48 + i;
          m.painted(
            tile.leaves,
            ball,
            k % 2 ? 0x95b04a : 0x6e913f,
            x + 0.21 * Math.sin(a),
            y + rnd() * 0.28,
            dz + 0.24 * Math.cos(a),
            0.41,
            0.16,
            0.43,
            -0.33,
            a,
            k * 0.44,
          );
        }
      }
    }
    ivy(m, 1.68, 2.97, 0.285, 1.34, 817);
    standard(m, p, -0.49, 4.23, -0.49, 1.01);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39;
      const x = 1.42 + Math.sin(a) * 0.72,
        z = -0.61 + Math.cos(a) * 0.77;
      m.painted(
        tile.leaves,
        cluster,
        i % 3 ? 0x53803e : 0x839d47,
        x,
        2.63 + 0.28 * Math.cos(i),
        z,
        0.91,
        0.68,
        0.88,
        0.32,
        i,
      );
    }
  } else {
    turret(m, p, 1.45, -0.78, 1.86, 3.92, false);
    sunburst(m, -0.44, 3.27, 1.354, 1.12);
    standard(m, p, 1.37, 4.01, -0.87, 1.19);
    chimney(m, -1.54, 3.68, -1.31, 1.18);
    crest(m, p, 1.64, 3.01, 0.27, 1.09);
    ivy(m, 2.31, 3.7, -0.39, 1.42, 991);
  }
  for (let i = 0; i < 14; i++) {
    const x = (i % 2 ? 1 : -1) * (1.32 + rnd() * 0.93),
      z = 1.74 + rnd() * 0.29;
    m.painted(
      tile.stone,
      boulder,
      i % 2 ? mortar : limestone,
      x,
      0.083,
      z,
      0.24 + rnd() * 0.35,
      0.18 + rnd() * 0.29,
      0.22 + rnd() * 0.27,
      0,
      i,
    );
  }
}

function crate(m, x, z, s) {
  m.box(wood, x, s * 0.5, z, s, s, s);
  for (const a of both) {
    m.box(bark, x + a * s * 0.4, s * 0.5, z, 0.13 * s, s * 1.02, s * 1.03);
    m.beam(
      plank,
      0.09 * s,
      [x - a * s * 0.4, s * 0.11, z + s * 0.5],
      [x + a * s * 0.4, s * 0.89, z + s * 0.5],
    );
    m.beam(wood, 0.12 * s, [x - a * s * 0.4, s, z - s * 0.4], [x + a * s * 0.4, s, z + s * 0.4]);
  }
}

function arsenal(m, p) {
  // Bound spear shafts, a bowman's target, and a stack of spare shields.
  for (let i = 0; i < 5; i++) {
    const x = 1.81 + (i % 2) * 0.09,
      z = -0.97 + i * 0.26;
    const head = [x + 0.14 + i * 0.036, 1.91 + 0.29 * Math.sin(i * 4.47), z - 0.08];
    m.beam(wood, 0.059, [x, 0.06, z], head, 1, 6);
    m.jewel(i % 2 ? steel : frost, ...head, 0.145, 0.51, 0.134, 0, 0, -0.19);
  }
  m.box(bark, 1.88, 0.91, -0.46, 0.42, 0.14, 1.5);
  for (const s of both) m.post(6, 0.91, wood, 1.95, 0.47, -0.46 + s * 0.61, 0.19, 1.04, 0.19);
  for (let i = 0; i < 3; i++)
    m.post(
      12,
      1,
      [bark, 0xbeaf8e, 0x913824][i],
      -1.37,
      0.67,
      1.28 + i * 0.046,
      0.79 - i * 0.25,
      0.109,
      0.79 - i * 0.25,
      pi * 0.43,
      0,
      -0.13,
    );
  crate(m, 1.22, 1.32, 0.58);
  for (let i = 0; i < 2; i++) {
    const z = 0.72 - i * 0.235;
    m.post(10, 0.96, ironwork, 1.79, 0.51, z, 0.87, 0.147, 0.87, pi * 0.39);
    m.post(10, 0.97, p.cloth, 1.79, 0.53, z + 0.047, 0.74, 0.152, 0.74, pi * 0.39);
    m.rock(brass, 1.79, 0.58, z + 0.133, 0.23, 0.22, 0.19);
  }
}

function hideHall(m, p, large) {
  // The cloth is tensioned over two unequally tall end posts. Several
  // sagging panels and spliced stays form the full roof, including its back.
  const rnd = seeded(218);
  const length = large ? 3.55 : 2.23;
  const width = large ? 1.58 : 1.08;
  const peak = large ? 2.95 : 2.12;
  const skin = [0x9d3821, 0xa14027, 0x8a311c, 0xab4523, 0x9d341c];
  const sections = large ? 10 : 6;
  const point = (u, v, s) => [
    (u - 0.5) * length * (1 - 0.24 * v) + 0.09 * v,
    peak *
      (0.27 +
        v * 0.7 -
        0.094 * Math.sin(v * pi) +
        0.046 * v * Math.sin(u * 6.9) -
        0.14 * v * Math.sin(u * pi) +
        0.031 * (1 - v) * Math.cos(u * sections * pi)),
    -0.19 + s * width * (1 - v) * (1 - 0.084 * Math.sin(u * 9)) - 0.16 * v,
  ];
  const stake = (a, b, w, tip) => {
    m.beam(bark, w, a, b, 0.77, 7);
    const d = vec(...b)
      .sub(vec(...a))
      .normalize();
    const at = (f) => [b[0] + f * d.x, b[1] + f * d.y, b[2] + f * d.z];
    m.beam(ironwork, w * 0.91, at(-0.14), at(0.006), 0.91, 7);
    m.beam(tip, w * 0.78, b, at(0.34), 0.05, 7);
  };
  m.painted(tile.stone, column(8, 0.89), 0x574034, 0, 0.235, -0.17, length - 0.04, 0.47, width * 1.62);
  m.box(bark, 0, peak * 0.146, -0.19, length * 0.84, peak * 0.25, width * 1.49);
  for (const side of both) {
    for (let t = 0; t < sections; t++) {
      const a = t / sections,
        b = (t + 1) / sections;
      for (let j = 0; j < 4; j++) {
        const v = j / 4;
        const lo = point(a, v, side),
          hi = point(b, v, side);
        const nextA = point(a, v + 0.25, side),
          nextB = point(b, v + 0.25, side);
        const red = skin[(t + (j === 3 ? 2 : 0)) % skin.length];
        panel(m, tile.silk, red, nextA, nextB, hi, lo);
        if (t % 2 === 0) {
          m.beam(0x593423, 0.072, lo, nextA, 0.85, 6);
          m.beam(
            0xcc9158,
            0.025,
            [lo[0] + 0.029, lo[1] + 0.024, lo[2]],
            [nextA[0] + 0.03, nextA[1] + 0.025, nextA[2]],
          );
        }
        if (j === 0) m.beam(bark, 0.091, lo, hi, 0.92, 5);
      }
      if (t % 2 === 0 && t !== sections / 2) {
        const heel = point(a, 0, side);
        const end = [heel[0] * 1.09, 0.14, heel[2] + side * 0.29];
        m.beam(0xb18a62, 0.048, heel, end);
        m.beam(bark, 0.142, [end[0], 0, end[2]], [end[0] * 1.02, 0.46, end[2] + side * 0.055], 0.65, 6);
      }
    }
    const u = side === 1 ? 1 : 0;
    const low = point(u, 0, 1),
      back = point(u, 0, -1),
      high = point(u, 1, 1);
    for (let i = 0; i < 4; i++) {
      const f = i * 0.25;
      panel(
        m,
        tile.silk,
        0x672f23,
        point(u, f + 0.25, -1),
        point(u, f + 0.25, 1),
        point(u, f, 1),
        point(u, f, -1),
      );
    }
    stake([low[0] * 1.08, 0.04, low[2]], [high[0] + side * 0.06, high[1] + 0.06, high[2]], 0.192, 0xd7b489);
    stake([back[0] * 1.06, 0.04, back[2]], [high[0] - 0.08 * side, high[1] + 0.09, high[2]], 0.17, wood);
    for (let k = 0; k < 5; k++) {
      const x = side * (length * 0.44 + 0.12 * rnd()),
        z = -width + 0.41 * k;
      stake([x, 0.01, z], [x + side * 0.09, 0.67 + rnd() * 0.71, z - 0.036], 0.19, wood);
    }
  }
  for (let i = 0; i < sections; i++)
    m.beam(bark, 0.13, point(i / sections, 1, 1), point((i + 1) / sections, 1, 1), 0.98, 6);
  // The entrance lifts the hide into an overlapping triangular porch.
  const portal = width - 0.07;
  const half = large ? 0.73 : 0.49;
  const crown = [0.09, peak * 0.684, portal - 0.22];
  m.box(0x211813, 0, peak * 0.219, portal - 0.061, half * 1.74, peak * 0.42, 0.167);
  for (const sign of both) {
    const base = [sign * half * 1.16, 0.06, portal + 0.14],
      join = [sign * half * 0.79, peak * 0.417, portal + 0.09];
    stake(base, join, 0.198, ivory);
    m.beam(wood, 0.167, join, crown, 0.82, 6);
    const wing = point(0.5 + sign * 0.22, 0.24, 1);
    panel(m, tile.silk, p.cloth, point(0.5, 0.86, 1), crown, join, wing);
    panel(m, tile.silk, 0x63301e, crown, join, [join[0], peak * 0.356, portal], [0, peak * 0.436, portal]);
    m.beam(0xd3b981, 0.062, crown, [sign * half * 0.94, peak * 0.404, portal + 0.114]);
  }
  for (let j = 0; j < 3; j++)
    m.box(
      j % 2 ? bark : wood,
      0.02 * j,
      0.05 + j * 0.076,
      portal + 0.29 - 0.16 * j,
      half * 1.86,
      0.097,
      0.206,
      0,
      0.018 * j,
    );
  if (large) {
    standard(m, p, -length * 0.32, peak * 0.87, -0.43, 0.93);
    for (const side of both) {
      const point = [side * 0.84, 1.69, portal + 0.173];
      m.beam(ironwork, 0.152, [side * 0.49, 1.23, portal + 0.122], point, 0.84, 7);
      m.beam(0xd4c4a0, 0.135, point, [side * 0.88, 2.01, portal + 0.19], 0.09, 6);
    }
    arsenal(m, p);
  }
}

// Each leaf has a raised rib and a folded underside to catch the side light.
function frond(m, origin, angle, span, lift, width, color) {
  const sn = Math.sin(angle),
    cs = Math.cos(angle);
  const at = (r, w, h) => [
    origin[0] + span * r * sn + width * w * cs,
    origin[1] + h + lift * r,
    origin[2] + span * r * cs - width * w * sn,
  ];
  const tip = at(1, 0, 0),
    ridge = at(0.462, 0, width * 0.51);
  for (const s of both) {
    const edge = at(0.466, s, width * 0.107);
    panel(m, tile.leaves, color, origin, ridge, tip, edge);
  }
  m.beam(0xc0cb68, width * 0.106, origin, ridge, 0.51);
  m.beam(mint, width * 0.056, ridge, tip, 0.019);
}

function livingHall(m, p, kind) {
  const long = kind === 'barracks',
    house = kind === 'house',
    forge = kind === 'forge';
  const w = long ? 1.589 : house ? 0.836 : 1.132,
    d = long ? 1.221 : house ? 0.781 : 0.935;
  const h = long ? 1.407 : house ? 0.986 : 1.277;
  const at = (a, r, y) => [Math.sin(a) * r * w, y, Math.cos(a) * r * d - 0.12];
  m.post(10, 0.917, bark, 0, 0.176, -0.12, 2.167 * w, 0.39, 2.132 * d);
  m.post(10, 0.869, wood, 0, h * 0.583, -0.12, 1.971 * w, h * 0.983, d * 1.914);
  for (let j = 0; j < 10; j++) {
    const a = (pi * (j + 0.5)) / 5;
    const root = at(a + 0.093, 1.283, 0.01),
      bend = at(a, 0.953, h * 0.81);
    m.beam(bark, 0.303, root, bend, 0.57, 7);
    m.beam(wood, 0.187, bend, at(a - 0.137, 1.067, h * 1.233), 0.72, 7);
    if (j > 0 && j < 9) {
      m.jewel(0x301d14, ...at(a + 0.314, 0.957, h * 0.621), 0.267, 0.553, 0.117, 0, a + 0.314);
      m.jewel(0xa8ff82, ...at(a + 0.314, 0.976, h * 0.65), 0.145, 0.407, 0.129, 0, a + 0.314);
    }
  }
  for (let j = 0; j < 3; j++) {
    const scale = 1 - j * 0.271;
    const y = h * (1.05 + j * 0.228);
    m.painted(
      tile.leaves,
      column(10, 0.546),
      [0x184d3e, 0x1b6656, 0x3e8a54][j],
      0,
      y + 0.148,
      -0.12,
      2.37 * w * scale,
      0.364 * h,
      2.37 * d * scale,
    );
    for (let i = 0; i < 14; i++) {
      const a = (pi * (i + 0.5 * j)) / 7;
      const length = Math.hypot(w * Math.sin(a), d * Math.cos(a));
      frond(
        m,
        at(a, 0.157 * scale, y + h * 0.398),
        a,
        1.178 * scale * length,
        -h * (0.472 + 0.061 * (i % 2)),
        0.386 * length * scale,
        [0x27845f, 0x62953b, 0x8db43c][(i + j) % 3],
      );
    }
  }
  gate(m, p, d - 0.097, h * 0.89, 0.669 * h);
  for (const a of both) {
    const x = a * w * 0.836;
    const fork = [x * 1.071, 1.267 * h, -0.209],
      tip = [x * 0.937, h * 1.766, -0.329];
    m.beam(bark, 0.344, [x * 1.216, 0.202, -0.438], fork, 0.654, 7);
    m.beam(wood, 0.227, fork, tip, 0.421, 6);
    m.beam(gold, 0.108, tip, [x * 0.717, h * 1.982, -0.207], 0.037, 5);
    for (let j = 0; j < 7; j++)
      frond(m, tip, j * 0.899, 0.478, 0.228 + 0.179 * Math.sin(j * 2.75), 0.147, j % 2 ? 0x668932 : 0x9ecc42);
    if (!house) lantern(m, x * 1.063, h, -0.053, 0.75);
  }
  ivy(m, -0.532 * w, h * 1.165, d + 0.09, 0.65, 71);
  if (long) arsenal(m, p);
  if (forge) {
    m.post(7, 1.38, bark, 0.836, 0.61, d, 0.773, 1.231, 0.775);
    for (let j = 0; j < 6; j++)
      m.jewel(
        j % 2 ? 0xffbc4b : 0xd7511b,
        0.863 + 0.271 * Math.sin(j),
        1.271,
        d + 0.23 * Math.cos(j),
        0.312,
        0.964 - 0.373 * Math.cos(j),
        0.312,
      );
  }
  if (kind === 'outpost') for (const a of both) crate(m, a * 0.784, d, 0.631);
  if (!house) standard(m, p, 0, h * 1.824, -0.12, 0.679);
  else m.jewel(mint, 0, h * 1.914, -0.119, 0.31, 0.557, 0.35);
}

function crypt(m, p, kind) {
  const long = kind === 'barracks',
    house = kind === 'house',
    forge = kind === 'forge';
  const w = long ? 1.571 : house ? 0.827 : 1.096,
    d = long ? 1.199 : house ? 0.773 : 0.974;
  const h = long ? 1.469 : house ? 1.046 : 1.234;
  for (let j = 0; j < 3; j++) {
    const size = 2.26 - j * 0.105;
    m.post(8, 0.957, j % 2 ? p.wall : p.shadow, 0, 0.105 + j * 0.178, -0.09, size * w, 0.204, size * d);
  }
  m.post(8, 0.81, p.wall, 0, 0.933 * h, -0.09, w * 1.871, h * 1.201, d * 1.914);
  m.post(8, 1.147, dusk, 0, h * 1.188, -0.09, 1.909 * w, 0.258, d * 1.887);
  m.post(8, 1, violet, 0, h * 1.188 + 0.13, -0.09, 2.012 * w, 0.029, d * 2.025);
  m.post(8, 0.62, p.tile, 0, h * 1.371, -0.09, 2.106 * w, 0.317 * h, d * 2.093);
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4;
    const at = (r, y) => [w * r * Math.sin(a), h * y, d * r * Math.cos(a) - 0.09];
    m.box(ink, ...at(0.916, 0.822), 0.38, 0.725, 0.082, -0.169, a);
    m.jewel(violet, ...at(0.981, 0.852), 0.192, 0.583, 0.126, 0, a);
    const tip = at(0.451, 2.086 + (i % 2 ? 0.132 : -0.119));
    m.beam(dusk, 0.283, at(1.041, 1.215), at(0.751, 1.688), 0.695, 5);
    m.beam(0xae98c1, 0.164, at(0.751, 1.688), tip, 0.02, 5);
  }
  const color = forge ? ember : violet;
  m.jewel(color, 0, h * 1.968, -0.09, 0.741 * h, h * 0.906, 0.683 * h);
  m.jewel(forge ? sun : 0xffcbff, 0, h * 1.972, h * 0.203 - 0.09, 0.323 * h, 0.714 * h, 0.192 * h);
  m.post(6, 0.82, dusk, 0, h * 0.617, d - 0.09, w * 1.153, 1.11 * h, 0.661);
  gate(m, p, d + 0.198, h * 1.069, 0.687 * h);
  if (!long) deathMask(m, 0, h * 1.19, d + 0.216, 0.898);
  if (long) arsenal(m, p);
  if (kind === 'outpost') {
    for (const a of both) {
      crate(m, a * 0.666, d + 0.313, 0.578);
      m.beam(dusk, 0.307, [a * 0.851, 1.487, 0.289], [a * 0.711, 2.843, -0.391], 0.39, 5);
      m.beam(ivory, 0.134, [a * 0.711, 2.843, -0.391], [a * 0.398, 3.182, -0.281], 0.024, 5);
    }
  }
  crest(m, p, -w * 0.967, 0.969 * h, 0.281, 0.73);
}

function hall(m, p, kind) {
  const long = kind === 'barracks',
    small = kind === 'house',
    forge = kind === 'forge';
  if (p.race === 1) return livingHall(m, p, kind);
  if (p.race === 4) return crypt(m, p, kind);
  if (p.race === 2) {
    hideHall(m, p, long);
    if (forge) {
      for (const a of both) {
        chimney(m, a * 0.841, 2.836, -0.37, 1.429);
        m.jewel(ember, a * 0.847, 2.817, -0.37, 0.644, 0.462, 0.621);
      }
      m.post(8, 1.47, ink, 0.749, 0.386, 0.999, 0.674, 0.783, 0.681);
      m.rock(sun, 0.749, 0.86, 0.999, 0.837, 0.456, 0.853);
    }
    if (kind === 'outpost') {
      standard(m, p, -0.351, 1.869, -0.148, 0.838);
      for (const a of both) crate(m, 0.859 * a, 1.008, 0.723);
    }
    return;
  }
  const w = long ? 3.18 : small ? 1.76 : 2.26;
  const d = long ? 2.29 : small ? 1.5 : 1.94;
  const h = long ? 1.48 : small ? 1.03 : 1.22;
  const front = d * 0.5 - 0.15;
  masonry(m, mortar, 0, 0.22, -0.15, w + 0.27, 0.47, d + 0.26);
  masonry(m, p.wall, 0, h * 0.5 + 0.1, -0.15, w, h, d);
  for (const s of both) {
    m.box(bark, w * s * 0.5, 0.77 * h, -0.15, 0.13, 0.12, d + 0.21);
    for (const k of [-1, 0, 1]) {
      const z = k * d * 0.44 - 0.15;
      m.beam(bark, 0.16, [w * 0.5 * s, 0.16, z], [s * w * 0.5, h + 0.16, z], 1.08);
      m.beam(wood, 0.172, [s * (w * 0.5 + 0.24), 0.22, z + 0.13], [s * w * 0.51, h * 0.84, z], 0.75);
      masonry(m, mortar, (w * 0.5 + 0.158) * s, 0.238, z + 0.103, 0.36, 0.43, 0.367);
    }
    const x = w * 0.392 * s;
    m.beam(bark, 0.17, [s * (w * 0.47 + 0.19), 0.1, front + 0.256], [x, h + 0.07, front], 0.86, 5);
    if (!small) shutter(m, x, 0.59 * h, front + 0.086, 0.31, 0.47);
  }
  ivy(m, -w * 0.482, h, front + 0.12, 0.86, 81);
  if (p.race === 3) {
    const peak = long ? 2.677 : forge ? 2.02 : 2.105;
    for (const s of both) {
      const bend = [s * (w / 2 + 0.19), peak + 0.161, -0.15];
      const end = [s * (w / 2 + 0.329), peak + 0.501, -0.262];
      m.beam(steel, 0.221, [s * w * 0.249, peak, -0.15], bend, 0.896, 6);
      m.beam(silver, 0.188, bend, end, 0.514, 5);
      m.beam(glacier, 0.121, end, [s * (w / 2 + 0.251), peak + 0.675, -0.25], 0.021);
      for (let i = 0; i < 6; i++) {
        const x = s * (0.5 + i * 0.098) * w * 0.53;
        m.beam(
          frost,
          0.152,
          [x, h + 0.053, front + 0.172],
          [x, h - 0.38 - 0.178 * Math.cos(i * 2.419), front + 0.182],
          0.045,
          5,
        );
      }
    }
  }
  if (p.race === 0)
    sunburst(m, long ? -0.21 : 0, h + 0.212, front + (long ? 0.807 : 0.272), long ? 0.752 : 0.489);
  if (long) {
    gable(m, p, -0.012, h + 0.061, -0.15, w + 0.38, d + 0.39, 1.14);
    chimney(m, -1.12, 2.97, -0.42, 0.97);
    m.box(bark, -0.212, 1.01, front + 0.13, 1.64, 1.45, 0.63);
    gable(m, p, -0.21, 1.48, front + 0.075, 1.26, 1.78, 0.817, true);
    gate(m, p, front + 0.454, 1.17, 0.97, -0.21);
    crest(m, p, -0.21, 1.698, front + 0.636, 0.67);
    arsenal(m, p);
    // A wooden rack on the forward gable displays two crossed polearms.
    for (const a of both) {
      const head = [-0.21 - a * 0.46, 1.97, front + 0.73];
      m.beam(plank, 0.071, [-0.21 + a * 0.41, 1.41, front + 0.73], head, 0.86, 6);
      m.beam(steel, 0.154, head, [-0.21 - a * 0.7, 2.13, front + 0.73], 0.02, 5);
    }
    standard(m, p, 1.26, 2.663, -0.156, 0.84);
  } else {
    gable(m, p, 0, h + 0.075, -0.15, w + 0.38, d + 0.32, forge ? 0.68 : 0.96);
    gate(m, p, front, h * 0.9, w * 0.31);
    if (forge || small) chimney(m, -w * 0.339, h + 1.26, -0.49, forge ? 1.18 : 0.73);
    if (forge) {
      masonry(m, mortar, 0.795, 0.61, front + 0.13, 0.886, 1.22, 0.81);
      m.box(0x381f19, 0.79, 0.621, front + 0.56, 0.64, 0.84, 0.08);
      m.box(0xdd5b21, 0.79, 0.53, front + 0.591, 0.55, 0.51, 0.086);
      m.box(0xffc548, 0.79, 0.46, front + 0.619, 0.429, 0.28, 0.086);
      m.post(5, 0.61, bark, -1, 0.31, front + 0.31, 0.546, 0.71, 0.49);
      m.box(steel, -1, 0.74, front + 0.31, 0.87, 0.23, 0.424);
      m.beam(steel, 0.24, [-1.43, 0.74, front + 0.31], [-1.74, 0.778, front + 0.31], 0.06);
      masonry(m, ironwork, 0.79, 1.38, front, 0.74, 0.566, 0.72);
      chimney(m, 0.79, 2.53, front, 1.33);
    } else if (!small) {
      for (let i = -3; i < 4; i++)
        m.box(i % 2 ? p.cloth : 0xb49664, i * 0.329, h + 0.04, front + 0.326, 0.33, 0.088, 0.997, 0.263);
      for (const a of both) crate(m, a, front + 0.41, 0.585);
      standard(m, p, 0.266, h + 0.97, -0.15, 0.72);
    }
  }
}

function watch(m, p) {
  if (p.race === 1 || p.race === 2) {
    const woodkin = p.race === 1;
    for (let i = 0; i < 7; i++) {
      const a = (2 * i * pi) / 7;
      const at = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
      m.beam(bark, 0.334, at(0.879, 0.06), at(0.391, 1.572), 0.716, 7);
      m.beam(wood, 0.254, at(0.391, 1.472), at(0.717, 2.612), 0.928, 6);
      m.beam(woodkin ? bark : ironPlate, 0.217, at(0.693, 2.436), at(1.017, 3.144), 0.443, 5);
      m.beam(woodkin ? mint : ivory, 0.132, at(1.017, 3.144), at(1.113, 3.436), 0.023, 5);
      if (woodkin) {
        for (const k of both)
          frond(
            m,
            at(0.409, 2.381),
            a + k * 0.237,
            0.956,
            -0.272 + 0.126 * k,
            0.251,
            k < 0 ? 0x186e45 : 0x76a734,
          );
      }
    }
    for (const y of [1.165, 1.474, 2.47])
      m.post(8, 1, woodkin ? wood : ironPlate, 0, y, 0, y > 2 ? 1.616 : 1.144, 0.176, y > 2 ? 1.616 : 1.144);
    m.post(8, 1.375, woodkin ? 0x4c6537 : 0xa13516, 0, 2.665, 0, 1.367, 0.441, 1.367);
    if (woodkin) {
      for (let i = 0; i < 9; i++) {
        const a = (pi * i * 2) / 9;
        frond(
          m,
          [0, 2.765, 0],
          a,
          0.753,
          0.799 + 0.226 * Math.cos(i * 2.037),
          0.237,
          i % 2 ? 0x2d7543 : 0x8abe29,
        );
      }
      m.jewel(mint, 0, 3.406, 0, 0.551, 1.124, 0.551);
    } else {
      m.post(8, 1, ink, 0, 2.958, 0, 1.891, 0.162, 1.891);
      for (let i = 0; i < 9; i++)
        m.jewel(
          i % 2 ? sun : ember,
          0.456 * Math.sin(i),
          3.253,
          0.411 * Math.cos(i),
          0.499,
          1.237 + 0.271 * Math.cos(i * 2.1),
          0.52,
          0,
          0,
          0.258 * Math.sin(i),
        );
      m.rock(0xffdc67, 0, 3.274, 0, 1.044, 1.348, 1.041);
    }
    crest(m, p, 0, 2.576, 0.984, 0.938);
    return;
  }
  if (p.race === 4) {
    for (let i = 0; i < 3; i++)
      m.post(
        8,
        0.805,
        i % 2 ? p.wall : p.shadow,
        0,
        0.211 + i * 0.367,
        0,
        2.023 - i * 0.268,
        0.407,
        2.023 - i * 0.268,
      );
    m.post(6, 0.444, dusk, 0, 2.243, 0, 1.137, 2.411, 1.137);
    m.jewel(violet, 0, 3.581, 0, 0.713, 1.278, 0.713);
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3;
      m.beam(
        violet,
        0.074,
        [0.671 * Math.sin(a), 1.101, 0.671 * Math.cos(a)],
        [0.322 * Math.sin(a), 3.36, 0.322 * Math.cos(a)],
        0.41,
      );
    }
    deathMask(m, 0, 2.715, 0.376, 1.558);
    return;
  }
  turret(m, p, 0, 0, 1.74, 2.74, false);
  for (let k = 0; k < 5; k++) {
    const a = k * 1.257;
    m.beam(
      bark,
      0.22,
      [Math.sin(a) * 1.119, 0.075, Math.cos(a) * 1.119],
      [Math.sin(a) * 0.81, 2.1, Math.cos(a) * 0.81],
      0.62,
    );
  }
  crest(m, p, 0, 2.166, 0.975, 0.89);
  if (p.race === 3) {
    for (let i = -2; i <= 2; i++)
      prismatic(m, 0.152 * i, 3.166, -0.12, 1.946 - 0.316 * Math.abs(i), -0.452 * i);
    return;
  }
  sunburst(m, 0, 3.524, -0.339, 1.137);
  // A loaded ballista silhouettes the battlement.
  m.post(8, 0.68, bark, 0, 3.024, 0, 0.72, 0.61, 0.77);
  m.beam(wood, 0.236, [0, 3.53, -0.88], [0, 3.196, 1.02], 0.63);
  for (const a of both) {
    const tip = [1.056 * a, 3.19, 0.055];
    m.beam(ironwork, 0.117, [0, 3.24, 0.64], tip, 0.48);
    m.beam(0xb49871, 0.032, tip, [0, 3.55, -0.68]);
  }
  m.beam(plank, 0.06, [0, 3.58, -0.74], [0, 3.31, 1.06]);
  m.beam(steel, 0.207, [0, 3.31, 0.98], [0, 3.25, 1.39], 0.025);
}

function mine(m) {
  const rnd = seeded(482);
  // Tilt each broken bed of slate as one piece. Thin bands of ore share
  // vertices with the rock faces so they follow the fractures exactly.
  const faces = new Map();
  function facet(color, a, b, c) {
    if (!faces.has(color)) faces.set(color, { xyz: [], uv: [] });
    const { xyz, uv } = faces.get(color);
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    const side = Math.abs(normal.x) > Math.abs(normal.z);
    const roof = Math.abs(normal.y) > Math.max(Math.abs(normal.x), Math.abs(normal.z));
    for (const v of [a, b, c]) {
      xyz.push(v.x, (v.y - 1.25) / 2.8, v.z);
      uv.push(0.5 + (side && !roof ? v.z : v.x) * 0.23, roof ? 0.5 + v.z * 0.24 : (v.y + 0.12) / 2.9);
    }
  }
  function crag(x, z, rx, rz, height, lean, ore) {
    const n = 11;
    const tilt = x > 0 ? -0.18 : 0.14;
    const crown = vec(x + lean, height, z - 0.12);
    const ribs = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + rnd() * 0.58) * 2 * pi) / n;
      const dx = rx * Math.sin(a),
        dz = rz * Math.cos(a);
      const foot = vec(x + dx, -0.11, z + dz);
      const edge = vec(
        x + dx * (0.67 + 0.35 * rnd()),
        height * (0.2 + 0.17 * rnd()),
        z + dz * (0.7 + 0.32 * rnd()),
      );
      const radius = 0.22 + rnd() * 0.49;
      const top = vec(
        x + dx * radius + lean,
        height * (0.64 + rnd() * 0.19 + dx * tilt),
        z + dz * radius - 0.14,
      );
      const line = edge.clone().lerp(top, 0.34 + 0.18 * Math.sin(a * 3 + x) + 0.35 * rnd());
      const width = ore && (i < 4 || i > 6) ? (0.09 + 0.29 * rnd()) * (i % 3 === 0 ? 0.29 : 1) : 0;
      const seam = line.clone().lerp(top, width * 2.55);
      const rim = line.clone().lerp(seam, 0.74);
      rim.x += dx * width * 0.35;
      rim.z += dz * width * 0.35;
      const chip = line.clone().lerp(edge, 0.23);
      const glint = chip.clone().lerp(edge, width * 0.88);
      ribs.push([foot, edge, line, rim, seam, top, chip, glint]);
    }
    const rock = [0x524a49, 0x756c62, 0x938677, 0x665e59];
    for (let i = 0; i < n; i++) {
      const a = ribs[i],
        b = ribs[(i + 1) % n];
      const band = (j, k, color) => {
        if (!b[j].equals(b[k])) facet(color, a[j], b[j], b[k]);
        if (!a[j].equals(a[k])) facet(color, a[j], b[k], a[k]);
      };
      const base = rock[Math.floor(rnd() * rock.length)];
      band(0, 1, i % 2 ? 0x4d4442 : 0x615750);
      if (ore) {
        band(1, 7, base);
        band(7, 6, 0xffca48);
        band(6, 2, 0x4b3e35);
        band(2, 3, i % 2 ? 0xffcc1d : 0xfda312);
        band(3, 4, 0xffef91);
        band(4, 5, rock[(i + 1) % rock.length]);
      } else band(1, 5, base);
      const cap = i % 3 ? 0x97836b : 0xb6a88c;
      if (height > 2.4 && (i === 9 || i === 10)) {
        const vein = ribs[10][5];
        const outer = vein.clone().lerp(i === 9 ? a[5] : b[5], i === 9 ? 0.64 : 0.29);
        const tip = vein.clone().lerp(crown, 0.75).lerp(ribs[9][5], 0.19);
        const bend = vein
          .clone()
          .lerp(tip, 0.5)
          .add(vec(0.031, 0.06, 0.085));
        if (i === 9) {
          facet(cap, a[5], outer, crown);
          facet(cap, outer, tip, crown);
          facet(0xdc902c, outer, vein, bend);
          facet(0xffcd33, outer, bend, tip);
        } else {
          facet(cap, outer, b[5], crown);
          facet(cap, tip, outer, crown);
          facet(0xffed8a, vein, outer, bend);
          facet(0xffb31a, bend, outer, tip);
        }
      } else facet(cap, a[5], b[5], crown);
    }
  }
  crag(-0.34, -0.52, 1.19, 1.24, 2.7, -0.17, true);
  crag(0.78, -0.61, 1.17, 1.19, 1.85, 0.01, true);
  crag(-1.17, 0.44, 0.85, 0.85, 1.27, -0.27, true);
  crag(1.09, 0.57, 0.77, 0.93, 1.48, 0.33, false);
  crag(-0.11, 0.32, 1.34, 0.79, 2.08, 0.22, true);
  crag(-1.23, -0.62, 0.69, 0.65, 1.46, -0.18, false);
  crag(1.44, -0.22, 0.49, 0.9, 1.34, -0.1, true);
  for (const [color, { xyz, uv }] of faces) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    m.painted(tile.stone, geo, color, 0, 1.25, 0, 1, 2.8, 1);
  }

  // The headwall is recessed behind two timber sets and a short run of rail.
  m.box(0x110e13, 0, 0.65, 1.31, 1.35, 1.36, 0.35);
  m.box(0x352a26, 0, 0.017, 1.5, 1.37, 0.08, 1.36);
  for (let i = 0; i < 4; i++) m.box(bark, 0, 0.072, 1.57 + i * 0.22, 0.95, 0.095, 0.13, 0, rnd() * 0.08);
  for (const side of both) {
    m.box(0x9e9290, side * 0.29, 0.15, 1.72, 0.07, 0.09, 1.34);
    m.box(bark, side * 0.66, 0.65, 1.37, 0.22, 1.3, 0.67, 0, 0, side * 0.08);
    m.beam(wood, 0.21, [side * 0.77, 0, 1.79], [side * 0.66, 1.34, 1.79]);
    m.beam(plank, 0.12, [side * 0.69, 0.66, 1.81], [side * 0.31, 1.23, 1.81]);
    m.box(ink, side * 0.74, 0.27, 1.79, 0.25, 0.13, 0.25);
    m.beam(bark, 0.17, [side * 0.68, 1.24, 1.87], [side * 0.68, 1.43, 0.64]);
  }
  m.box(wood, 0, 1.3, 1.79, 2.01, 0.27, 0.27);
  for (let i = 0; i < 4; i++)
    m.painted(
      tile.timber,
      cube,
      i % 2 ? 0x926446 : 0x805437,
      0,
      1.42 + 0.056 * i,
      1.78 - 0.24 * i,
      2.08 + 0.16 * rnd(),
      0.12,
      0.25,
      0.22,
    );
  for (const side of both) {
    m.box(ink, side * 0.68, 1.36, 1.8, 0.15, 0.32, 0.31);
    m.box(brass, side * 0.68, 1.3, 1.97, 0.075, 0.075, 0.05);
    m.beam(bark, 0.104, [0.8 * side, 1.48, 1.91], [0.8 * side, 1.7, 0.93]);
    m.beam(ink, 0.058, [0.65 * side, 1.515, 1.91], [0.65 * side, 1.735, 0.93]);
    m.box(steel, 0.83 * side, 1.567, 1.75, 0.058, 0.052, 0.056);
  }
  m.beam(ink, 0.05, [-0.93, 1.29, 1.91], [-0.93, 1.04, 1.91]);
  m.box(ink, -0.93, 0.86, 1.91, 0.24, 0.38, 0.23);
  m.box(0xffbc29, -0.93, 0.87, 1.91, 0.25, 0.23, 0.25);
  m.box(light, -0.94, 0.88, 2.04, 0.14, 0.18, 0.02);

  m.beam(plank, 0.063, [1.26, 0.04, 1.96], [0.94, 1.14, 2.03]);
  m.beam(steel, 0.11, [0.97, 1.04, 2.03], [1.36, 1.09, 2.03], 0.23);
  m.beam(steel, 0.11, [0.97, 1.04, 2.03], [0.69, 0.87, 2.03], 0.2);

  // Broken scree and a few patches of low scrub soften the base.
  for (let i = 0; i < 31; i++) {
    const a = 0.64 + i * 0.166;
    const x = Math.sin(a) * 1.76,
      z = Math.cos(a) * 1.75;
    const size = 0.21 + rnd() * 0.54;
    m.painted(
      tile.stone,
      ball,
      i % 3 ? 0x736757 : 0x968572,
      x,
      size * 0.22,
      z,
      size,
      size * 0.7,
      size * 0.9,
      0.25,
      a,
    );
    if (i % 9 < 4) m.painted(tile.leaves, ball, 0x60723f, x, size * 0.59, z, size * 0.89, 0.4, size, 0, a);
  }
}

function grove(m, p) {
  const rnd = seeded(55189 + p.variant * 7412);
  const trees = [
    [-0.48, -0.44, 1],
    [0.64, 0.02, 0.79 + rnd() * 0.14],
    [-0.33, 0.68, 0.61 + rnd() * 0.15],
  ];
  const palettes = [
    [0x255b2d, 0x306c34, 0x38853a, 0x429646, 0x659d45],
    [0x16492d, 0x206334, 0x23763b, 0x338946, 0x53a54a],
    [0x224e25, 0x245927, 0x357535, 0x48823a, 0x74a347],
  ];
  // Batch the bark and foliage by paint. The fourth to sixth coordinates
  // carry the texture location and the amount of skylight at each vertex.
  const parts = new Map();
  const stem = 0xae834e;
  function triangle(color, a, b, c) {
    if (!parts.has(color)) parts.set(color, { xyz: [], uv: [], shade: [] });
    const { xyz, uv, shade } = parts.get(color);
    for (const v of [a, b, c]) {
      xyz.push(v[0], v[1], v[2]);
      uv.push(v[3], v[4]);
      shade.push(v[5]);
    }
  }

  // Each bough bends under its own weight. Narrow leaflets split off its raised spine.
  function spray(x, y, z, a, length, width, fall, color, crown) {
    const dx = Math.sin(a),
      dz = Math.cos(a);
    const twist = (rnd() - 0.5) * 0.57;
    const arc = (u, v, shade, extra = 0) => {
      const along = length * u,
        side = width * (v + u * u * twist);
      const h =
        length *
        (0.055 * Math.sin(u * pi) - fall * u * u - 0.095 * Math.abs(v) + extra + (crown ? 0.3 * (1 - u) : 0));
      if (crown) shade = 0.45 + shade * 0.68;
      return [
        x + dx * along + dz * side,
        y + h,
        z + dz * along - dx * side,
        Math.min(1, Math.abs(v) * 0.9),
        0.5 - 0.45 * Math.cos(u * 4 * pi),
        shade,
      ];
    };
    const spine = [];
    for (let i = 0; i <= 4; i++) spine.push(arc(i / 4, 0, 0.055 + 2.45 * (i / 4) ** 4));
    for (const sign of both) {
      let edge = arc(0, 0.11 * sign, 0.36);
      const face = sign === 1 ? (a, b, c) => triangle(color, a, b, c) : (a, b, c) => triangle(color, c, b, a);
      for (let i = 0; i < 4; i++) {
        const t = (i + 1) / 4;
        const reach = Math.sin(pi * (t * 0.735 + 0.128));
        const next = arc(t, sign * reach * (0.43 + rnd() * 0.29), 0.09 + 0.26 * rnd() + 0.27 * t * t);
        const tip = arc(
          t + 0.09 * rnd(),
          sign * reach * (0.84 + rnd() * 0.28),
          0.09 + 0.34 * rnd() + 1.92 * t * t * t,
          -0.09 * rnd(),
        );

        face(spine[i], spine[i + 1], tip);
        face(spine[i], tip, edge);
        face(spine[i + 1], tip, next);
        if (i >= 1) {
          const twig = arc(t - 0.18, sign * reach * 0.5, 0.32, 0.015);
          const out = arc(t + 0.1 * rnd(), sign * reach * 1.09, 0.53 + t * 1.67, 0.052 * rnd());
          const short = arc(t - 0.053, sign * reach * 0.53, 0.56, 0.04);
          face(twig, short, out);
        }
        edge = next;
      }
      // A dark, downward-facing backing also casts the canopy shadow.
      const lower = arc(0.64, 0.75 * sign, 0.36, -0.09);
      const inner = arc(0.01, 0, 0.35, -0.05),
        outer = arc(0.98, 0, 0.41, -0.07);
      if (sign === 1) triangle(0x102f21, inner, lower, outer);
      else triangle(0x102f21, outer, lower, inner);
    }
  }
  for (const [x, z, s] of trees) {
    const colors = palettes[Math.floor(rnd() * palettes.length)];
    const leanX = rnd() * 0.37 - 0.185,
      leanZ = rnd() * 0.25 - 0.125;
    const center = (t) => [x + s * (leanX * t + 0.057 * Math.sin(t * 5)), s * t, z + s * leanZ * t];

    let last;
    // Fluted buttresses merge into a twisting shaft and a thinner leader.
    for (const [h, r, flute, shade] of [
      [-0.06, 0.318, 0.26, 0.31],
      [0.31, 0.263, 0.14, 0.89],
      [0.9, 0.223, 0.099, 1],
      [1.36, 0.202, 0.11, 0.96],
      [1.78, 0.145, 0.08, 0.55],
      [2.7, 0.065, 0.1, 0.43],
      [3.21, 0.025, 0.1, 0.38],
    ]) {
      const [u, v, w] = center(h),
        ring = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i * pi) / 5 + Math.sin(h * 1.65) * 0.19;
        const radius = r * s * (1 + (i % 2 ? 1 : -1) * flute);
        ring.push([
          u + Math.sin(a) * radius,
          v,
          w + Math.cos(a) * radius,
          1 - Math.abs(i - 5) / 5,
          (h + 0.06) / 3.27,
          shade * (i % 2 ? 1 : 0.68),
        ]);
        if (i && last) {
          triangle(stem, last[i - 1], last[i], ring[i]);
          triangle(stem, last[i - 1], ring[i], ring[i - 1]);
        }
      }
      last = ring;
    }
    const phase = rnd() * 2 * pi;
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2 + phase + rnd() * 0.62,
        dx = Math.sin(a),
        dz = Math.cos(a);
      const foot = center(0.24 + rnd() * 0.18);
      const knee = [x + dx * 0.29 * s, 0.095 * s, z + dz * 0.29 * s];
      m.beam(bark, 0.128 * s, foot, knee, 0.78);
      m.beam(
        bark,
        0.108 * s,
        knee,
        [x + (dx * 0.49 + dz * 0.11) * s, -0.078, z + (dz * 0.49 - dx * 0.11) * s],
        0.3,
      );
      for (let j = 0; j < 5; j++) {
        const f = a + rnd() * 2.6 - 1.3;
        const r = s * (0.16 + 0.22 * rnd());
        const b = [x + 0.33 * dx * s, 0, z + 0.33 * dz * s];
        const h = 0.23 * s * rnd();
        const tip = [b[0] + Math.sin(f) * r, h, b[2] + Math.cos(f) * r, 0.5, 1, 1.32];
        const edge = [
          b[0] + Math.cos(f) * 0.095 * s,
          h * 0.56,
          b[2] - Math.sin(f) * 0.095 * s,
          0.96,
          0.4,
          0.76,
        ];
        triangle(colors[2], [...b, 0, 0, 0.43], tip, edge);
      }
      const limb = center(1.66);
      m.beam(
        bark,
        0.123 * s,
        center(1.26),
        [limb[0] + dx * 0.53 * s, limb[1] + 0.18 * s, limb[2] + dz * 0.53 * s],
        0.33,
      );
    }
    for (const [level, n, h, r] of [
      [0, 10, 1.7, 1.09],
      [1, 9, 2.32, 0.95],
      [2, 8, 2.69, 0.7],
      [3, 6, 3.08, 0.68],
      [4, 4, 3.29, 0.36],
    ]) {
      for (let i = 0; i < n; i++) {
        const a = phase + level * 2.4 + ((i + rnd() * 0.32) * 2 * pi) / n;
        const [u, v, w] = center(h + (level === 4 ? 0.18 : 0.245) * (rnd() - 0.5));
        const length = r * s * (0.74 + 0.415 * rnd());
        const color = colors[rnd() < 0.21 && level < 4 ? level + 1 : level];
        spray(u, v, w, a, length, length * (0.49 + 0.22 * rnd()), 0.07 + rnd() * 0.141, color, level === 4);
      }
    }
  }
  for (const [color, { xyz, uv, shade }] of parts) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('shade', new T.Float32BufferAttribute(shade, 1));
    m.painted(color === stem ? tile.timber : tile.leaves, geo, color, 0, 0, 0, 1, 1, 1);
  }
}

// The escort shares siege pathing, but the covered wagon has its own model
// and wheel pivots. Its colors follow the team irrespective of the hero.
function coveredWagon(team) {
  const key = 'grain-wagon/' + team;
  if (!prototypes.has(key)) {
    const wagon = new T.Group(),
      m = new Sculpt(),
      p = teams[team];
    m.box(bark, 0, 0.55, 0, 1.4, 0.34, 2.52);
    m.box(wood, 0, 0.763, 0, 1.53, 0.13, 2.61);
    for (const a of both) {
      m.box(plank, 0, 0.89, a * 1.23, 1.49, 0.23, 0.105);
      m.box(gold, 0, 1.015, a * 1.23, 1.5, 0.054, 0.138);
      m.box(p.cloth, 0.7 * a, 0.94, 0, 0.1, 0.29, 2.45);
      m.box(light, 0.7 * a, 1.1, 0, 0.14, 0.07, 2.51);
      for (const z of [-1.2, 0.38, 1.2]) {
        m.post(6, 0.87, wood, 0.69 * a, 0.93, z, 0.135, 0.61, 0.135);
        m.post(6, 0.51, gold, 0.69 * a, 1.23, z, 0.18, 0.106, 0.18);
      }
      // Folds of oiled canvas, lashed to three bent hoops.
      const arc = (i, z, r = 0.79) => [
        a * r * Math.sin((i * pi) / 10),
        1.13 + r * Math.cos((i * pi) / 10),
        z,
      ];
      const strips = [-1.22, -1.02, -0.87, 0.02, 0.17, 0.37];
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < strips.length - 1; j++) {
          const z = strips[j],
            next = strips[j + 1];
          panel(
            m,
            tile.silk,
            [p.cloth, light, ivory, light, p.cloth][j],
            arc(i, z),
            arc(i + 1, z),
            arc(i + 1, next),
            arc(i, next),
          );
        }
        for (const z of [-1.22, -0.425, 0.37])
          m.beam(z === -0.425 ? gold : brass, 0.073, arc(i, z, 0.804), arc(i + 1, z, 0.804), 1, 6);
      }
      // Open ends reveal sacks with knotted necks.
      for (const z of [-0.93, 0.15]) {
        const x = 0.32 * a;
        m.painted(tile.wool, boulder, 0xeac481, x, 1.102, z, 0.666, 0.673, 0.62);
        m.post(6, 1.42, plank, x, 1.451, z, 0.11, 0.136, 0.136);
        m.post(6, 1, bark, x, 1.4, z, 0.164, 0.06, 0.16);
      }
      m.beam(bark, 0.115, [a * 0.5, 0.63, 1], [a * 0.39, 0.38, 1.94]);
      m.beam(brass, 0.146, [a * 0.39, 0.38, 1.92], [a * 0.376, 0.366, 2.07]);
    }
    m.beam(wood, 0.096, [-0.4, 0.39, 1.92], [0.4, 0.39, 1.92]);
    m.post(8, 1.2, brass, 0, 0.935, 0.837, 0.73, 0.246, 0.65);
    m.post(8, 1, gold, 0, 1.073, 0.837, 0.885, 0.07, 0.78);
    const chassis = m.finish();
    wagon.add(chassis);

    // Each axle batches both wheels into a single draw.
    for (const b of both) {
      const wheels = new Sculpt(),
        z = b * 0.79;
      wheels.beam(ink, 0.14, [-0.94, 0.48, z], [0.94, 0.48, z], 1, 7);
      for (const a of both) {
        const at = (i) => [
          a * 0.85,
          0.48 + 0.421 * Math.cos((i * pi) / 6),
          z + 0.421 * Math.sin((i * pi) / 6),
        ];
        for (let i = 0; i < 12; i++) {
          wheels.beam(i % 2 ? wood : bark, 0.124, at(i), at(i + 1));
          if (i % 2 === 0) wheels.beam(plank, 0.072, [a * 0.85, 0.48, z], at(i));
        }
        wheels.post(8, 1, brass, a * 0.865, 0.48, z, 0.28, 0.226, 0.28, 0, 0, pi / 2);
        wheels.post(8, 1, light, a * 0.99, 0.48, z, 0.175, 0.065, 0.175, 0, 0, pi / 2);
      }
      wagon.add(wheels.finish(0, 0.48, z));
    }
    shadeRecesses(wagon);
    const crystal = new Sculpt();
    crystal.jewel(0xffb629, 0, 1.42, 0.82, 0.609, 1.27, 0.607, 0, 0.32);
    for (const a of both)
      crystal.jewel(0xff8e11, a * 0.29, 1.296, 0.915, 0.34, 0.776, 0.39, 0.11, 0, -a * 0.39);
    const cargo = crystal.finish();
    cargo.material = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0xb74c07 });
    chassis.add(cargo);
    const halo = new T.Sprite(glow(0xffab2b));
    halo.position.set(0, 1.71, 1.02);
    chassis.add(halo);
    prototypes.set(key, wagon);
  }
  const wagon = prototypes.get(key).clone();
  const [body, rear, front] = wagon.children;
  const halo = body.children[1];
  let lastX,
    lastZ,
    roll = 0;
  wagon.userData.animate = (time, moving, age, e) => {
    const death = time - (e?.deathTime ?? Infinity);
    const tilt = ease(death, 0.071, 0.43);
    const hit = pulse(time - (e?.hitTime ?? -Infinity), 0, 0.065, 0.096, 0.31);
    const x = e?.x ?? 0,
      z = e?.z ?? 0;
    if (moving && lastX != null && death < 0) roll += Math.min(1.7, Math.hypot(x - lastX, z - lastZ)) / 0.48;
    lastX = x;
    lastZ = z;
    rear.rotation.x = front.rotation.x = roll;
    front.rotation.z = 0.36 * tilt;
    body.rotation.x = (moving ? 0.032 * Math.cos(roll * 2) : 0) - 0.07 * hit;
    body.position.y = (moving ? 0.029 * Math.sin(roll * 3) : 0) - 0.258 * tilt;
    body.rotation.z = 0.06 * hit - 0.38 * tilt;
    halo.scale.setScalar((1 - tilt) * (2.03 + 0.19 * Math.cos(time * 4.2)));
  };
  return wagon;
}

function siege(m, p) {
  m.box(wood, 0, 0.57, 0, 1.23, 0.48, 1.91);
  for (const a of both) {
    for (const b of both) {
      const z = b * 0.58;
      m.post(10, 1, ink, a * 0.68, 0.45, z, 0.87, 0.27, 0.87, 0, 0, pi / 2);
      m.post(10, 1, plank, a * 0.78, 0.45, z, 0.69, 0.15, 0.69, 0, 0, pi / 2);
      m.post(8, 1, gold, a * 0.86, 0.45, z, 0.31, 0.13, 0.31, 0, 0, pi / 2);
      for (let i = 0; i < 6; i++) {
        const r = (i * pi) / 3;
        m.beam(
          bark,
          0.065,
          [a * 0.86, 0.45, z],
          [a * 0.86, 0.45 + 0.34 * Math.sin(r), z + 0.34 * Math.cos(r)],
        );
        m.rock(gold, a * 0.83, 0.45 + 0.39 * Math.sin(r), z + 0.39 * Math.cos(r), 0.12, 0.1, 0.1);
      }
    }
    m.box(p.cloth, a * 0.55, 0.82, -0.03, 0.24, 0.41, 1.84);
    m.box(gold, a * 0.55, 1.03, 0.07, 0.25, 0.08, 1.37);
  }
  if (p.race === 1) {
    m.beam(bark, 0.281, [0, 0.994, -1.084], [0, 1.081, 1.342], 0.735);
    for (const a of both) {
      const tip = [a * 1.313, 1.107, 0.114];
      m.beam(wood, 0.171, [0, 1.075, 0.671], tip, 0.438);
      m.beam(0xa4b69a, 0.041, tip, [0, 1.193, -0.879]);
      frond(m, [a * 0.284, 0.934, 0.426], a * 1.879, 0.862, 0.391, 0.238, 0x6ca442);
    }
    m.beam(ivory, 0.083, [0, 1.192, -0.988], [0, 1.191, 1.218]);
    m.jewel(mint, 0, 1.194, 1.239, 0.333, 0.668, 0.324, pi / 2);
    return;
  }
  if (p.race === 2) {
    m.post(9, 1.364, ink, 0, 1.157, 0.194, 0.813, 0.913, 0.827, 0.657);
    m.post(9, 1, 0x9f361b, 0, 1.461, 0.423, 1.186, 0.179, 1.186, 0.657);
    m.post(9, 1, ember, 0, 1.568, 0.495, 0.841, 0.065, 0.841, 0.657);
    for (const a of both) m.beam(ivory, 0.204, [a * 0.627, 0.834, 0.571], [a * 0.716, 1.142, 1.262], 0.045);
    return;
  }
  if (p.race >= 3) {
    const ice = p.race === 3;
    for (const a of both) {
      for (const b of both)
        m.beam(
          ice ? ironPlate : ivory,
          0.196,
          [a * 0.453, 0.67, b * 0.76],
          [a * 0.41, 1.388, 0.132],
          0.616,
          6,
        );
      if (ice) prismatic(m, a * 0.437, 1.269, 0.119, 0.758, -a * 0.349);
      else deathMask(m, a * 0.53, 1.138, 0.5, 0.776);
    }
    m.beam(ice ? steel : ivory, 0.156, [-0.591, 1.382, 0.134], [0.591, 1.382, 0.134]);
    m.beam(ice ? ironPlate : dusk, 0.237, [0, 1.067, -1.083], [0, 1.541, 0.699]);
    m.post(7, 1.35, ice ? steel : dusk, 0, 1.246, -0.773, 0.741, 0.179, 0.743);
    m.add(boulder, ice ? glacier : violet, 0, 1.482, -0.813, 0.752, 0.623, 0.774);
    return;
  }
  m.post(10, 0.72, ink, 0, 1.01, 0.22, 0.93, 1.95, 0.93, 1.4);
  for (const z of [-0.45, 0.34, 1.05]) {
    const w = 0.88 - z * 0.13;
    m.post(10, 1, z < 0 ? p.accent : brass, 0, 1.01 + z * 0.17, z, w, 0.23, w, 1.4);
  }
  m.post(10, 1, ink, 0, 1.17, 1.19, 0.46, 0.11, 0.46, 1.4);
  m.post(12, 1, 0x0d0d17, 0, 1.16, 1.25, 0.387, 0.03, 0.387, 1.4);
  m.jewel(p.trim, 0, 1.47, -0.15, 0.37, 0.16, 0.59);
  for (const a of both) m.beam(gold, 0.06, [a * 0.26, 1.25, -0.72], [a * 0.26, 1.41, 0.94]);
}

function horns(m, x, y, z, s) {
  for (const a of both) {
    const base = [x + a * 0.129 * s, y, z];
    const curl = [x + a * 0.295 * s, y + 0.055 * s, z - 0.13 * s];
    const tip = [x + a * 0.34 * s, y + 0.218 * s, z - 0.26 * s];
    m.beam(0x705044, 0.166 * s, base, curl, 0.56, 7);
    m.beam(0xcfb788, 0.099 * s, curl, tip, 0.29, 7);
    m.beam(ivory, 0.035 * s, tip, [x + a * 0.308 * s, y + 0.295 * s, z - 0.306 * s], 0);
  }
}

// The rings describe a continuous contour with a centerline, rather than rigid
// cylinders. Each ring gives height, lateral offset, depth and the two radii.
function contour(m, texture, color, rows, n = 10) {
  const positions = [],
    uv = [],
    faces = [];
  const bottom = rows[0][0],
    h = rows.at(-1)[0] - bottom;
  for (let j = 0; j < rows.length; j++) {
    const [y, x, z, rx, rz] = rows[j];
    for (let k = 0; k <= n; k++) {
      const a = (2 * pi * k) / n,
        i = j * (n + 1) + k;
      positions.push(x + Math.sin(a) * rx, (y - bottom) / h - 0.5, z + Math.cos(a) * rz);
      uv.push(k / n, (y - bottom) / h);
      if (j && k < n) faces.push(i - n - 1, i - n, i, i - n, i + 1, i);
      if (k > 0 && k < n - 1) {
        if (!j) faces.push(0, i + 1, i);
        if (j === rows.length - 1) faces.push(i - k, i, i + 1);
      }
    }
  }
  const form = new T.BufferGeometry();
  form.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  form.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  form.setIndex(faces);
  m.painted(texture, form, color, 0, bottom + h / 2, 0, 1, h, 1);
}

const hide = 0x55332b,
  bootLeather = 0x362620,
  ironPlate = 0x52616a;
const furColors = [0x3e2928, 0x765035, 0xa7875e, 0x926c45, 0x604035];
const band = 0x9a3023,
  seam = 0xc9a169;

function figureLeg(root, a, heavy, ash, scout, id) {
  const upper = new Sculpt(),
    lower = new Sculpt();
  const x = a * (ash ? 0.305 : scout ? 0.213 : 0.254);
  const hip = [a * 0.141, 0.823, -0.036],
    knee = [x, 0.475, 0.187];
  const heel = [x + a * 0.038, 0.127, -0.036];
  upper.beam(bootLeather, 0.283, hip, knee, 0.69, 8);
  upper.painted(
    tile.wool,
    cluster,
    ash ? 0x644635 : 0x393239,
    x * 0.765,
    0.665,
    0.077,
    ash ? 0.334 : 0.284,
    0.396,
    0.296,
    -0.34,
    0,
    -a * 0.35,
  );
  upper.beam(hide, 0.266, [x * 0.86, 0.588, 0.113], knee, 0.9, 8);
  lower.beam(bootLeather, 0.191, heel, knee, 1.21, 8);
  lower.painted(tile.wool, cluster, heavy ? ironPlate : hide, x, 0.319, 0.074, 0.225, 0.353, 0.247, 0.51);
  for (const t of [0.21, 0.62, 0.75]) {
    const center = knee.map((v, i) => v * t + heel[i] * (1 - t));
    lower.post(8, 1, t === 0.62 ? (heavy ? brass : seam) : bootLeather, ...center, 0.245, 0.053, 0.253, 0.58);
  }
  lower.painted(tile.metal, cluster, heavy ? ironPlate : hide, ...knee, 0.243, 0.233, 0.253, -0.41);
  lower.jewel(heavy ? steel : 0x916547, x, 0.472, knee[2] + 0.1, 0.164, 0.248, 0.084, 0.26, 0, a * 0.11);
  const boot = new Sculpt();
  const foot = heel[0] + a * 0.015;
  boot.post(8, 0.91, ink, foot, 0.041, heel[2] + 0.055, 0.214, 0.074, 0.39, 0, 0.33 * a);
  boot.painted(
    tile.wool,
    cluster,
    bootLeather,
    foot,
    0.101,
    heel[2] + 0.052,
    0.229,
    0.213,
    0.39,
    0.22,
    0.33 * a,
  );
  boot.painted(
    tile.metal,
    ball,
    heavy ? ironPlate : hide,
    foot + a * 0.052,
    0.098,
    heel[2] + 0.163,
    0.201,
    0.146,
    0.211,
    0.21,
    0.33 * a,
  );
  if (id === 12) {
    lower.beam(wood, 0.331, heel, knee, 1.17, 9);
    upper.beam(bark, 0.395, hip, knee, 0.878, 9);
    for (let j = -1; j <= 1; j++) {
      lower.beam(
        j ? 0x54873c : 0x8f6c4c,
        0.078,
        [x + 0.082 * j, 0.122, 0.12],
        [x + j * 0.12, 0.614, 0.296],
        0.477,
        5,
      );
      boot.beam(
        wood,
        0.143,
        [x, 0.172, 0.032],
        [foot + 0.194 * j, 0.058, 0.41 - 0.094 * Math.abs(j)],
        0.363,
        8,
      );
    }
    boot.add(cluster, bark, foot, 0.15, 0.066, 0.457, 0.323, 0.559);
    lower.add(cluster, 0x5a7738, x, 0.452, 0.189, 0.38, 0.264, 0.389);
  } else if (id === 0 || id === 10 || id === 8) {
    const trim = id === 8 ? glacier : light,
      metal = id === 10 ? 0xd7a860 : 0x829bb2;
    lower.add(cluster, metal, x, 0.453, 0.242, 0.284, 0.286, 0.24);
    lower.jewel(trim, x, 0.448, 0.367, 0.112, 0.178, 0.059);
    lower.jewel(0x2f83ab, x, 0.448, 0.385, 0.081, 0.122, 0.051);
    lower.post(10, 1, brass, x, 0.331, 0.091, 0.286, 0.061, 0.299, 0.52);
    for (let i = 0; i < 3; i++) {
      const k = 0.086 * i;
      boot.post(
        10,
        0.72,
        i === 1 ? trim : metal,
        foot + a * k * 0.3,
        0.116 - k * 0.2,
        0.05 + k,
        0.258 - k * 0.16,
        0.22 - k * 0.39,
        0.214,
        0.164,
        a * 0.34,
      );
    }
  }
  const thigh = upper.finish(...hip),
    shin = lower.finish(...knee);
  const shoe = boot.finish(...heel);
  shoe.position.sub(shin.position);
  shin.add(shoe);
  shin.position.sub(thigh.position);
  thigh.add(shin);
  root.add(thigh);
}

function mantle(m, p, large, dyed) {
  const s = large ? 1.17 : 0.86;
  const cut = [0.23, 0.07, 0.183, 0.115, 0.235, 0.081, 0.059, 0.149, 0.278];
  const colors = large
    ? [p.shade, dyed, dyed, p.cloth, dyed, dyed, p.shade, dyed, p.cloth]
    : [p.shade, p.cloth, dyed, p.cloth, p.shade, dyed, p.shade, p.cloth, p.shade];
  for (let i = 0; i < 9; i++) {
    const k = i - 4;
    const neck = [k * 0.078, 1.226, -0.164];
    const fold = [k * 0.104 * s - 0.092, 0.817, -0.445 + 0.013 * k * k];
    const hem = [k * 0.112 * s - 0.23, cut[i], -0.836 + 0.019 * k * k + 0.022 * k];
    m.beam(colors[i], 0.103, neck, fold, 1.39);
    m.beam(colors[i], 0.141, fold, hem, 1.16);
    m.jewel(colors[i], hem[0] - 0.03, hem[1] - 0.016, hem[2] - 0.042, 0.168, 0.289, 0.1, 0.48, 0, -0.29);
    if (Math.abs(k) === 4) {
      m.beam(large ? seam : hide, 0.034, neck, fold);
      m.beam(large ? seam : hide, 0.03, fold, hem);
    }
  }
  if (large) {
    m.jewel(brass, -0.129, 0.751, -0.561, 0.363, 0.602, 0.135, 0.591, 0, -0.15);
    m.jewel(p.trim, -0.129, 0.766, -0.604, 0.229, 0.416, 0.106, 0.591, 0, -0.15);
  }
}

// Layered shoulder shells cover one shoulder. The weapon side is kept open
// for the overhead swing. The lowest row of fur follows the deltoid.
function shoulder(m, p, a, ash, heavy, scout) {
  const size = (heavy ? 1 : scout ? 0.74 : 0.67) * (a < 0 ? 1 : 0.76);
  const x = a * 0.377,
    y = 1.157 - (a === 1 ? 0.045 : 0);
  if (ash || a < 0) {
    for (let i = 0; i < 11; i++) {
      const b = i * 0.54;
      const dx = Math.cos(b) * size,
        dz = Math.sin(b) * size;
      const root = [x + dx * 0.171, y + 0.058, dz * 0.175];
      const tip = [x + dx * 0.37 + a * 0.061, y - 0.181 + 0.053 * Math.cos(i * 4), dz * 0.395 - 0.068];
      m.beam(furColors[i % 5], 0.177 * size, root, tip, 0.026, 5);
    }
  }
  if (ash && a > 0) {
    m.painted(tile.silk, cluster, band, x, 1.177, 0, 0.369, 0.215, 0.363, 0.11, 0, -0.39);
    m.beam(0xcc9c62, 0.04, [x - 0.119, 1.292, -0.097], [x + 0.106, 1.133, 0.159]);
    return;
  }
  const face = ash ? 0x514640 : heavy ? p.armor : 0x6c4831;
  for (let j = 0; j < (heavy ? 2 : 1); j++) {
    const r = size * (1 - j * 0.219),
      h = y + j * 0.108;
    contour(
      m,
      tile.metal,
      j ? face : ironPlate,
      [
        [h - 0.089, x + a * 0.099, 0, 0.318 * r, 0.334 * r],
        [h - 0.041, x + a * 0.078, 0, 0.353 * r, 0.351 * r],
        [h + 0.074, x, -0.024, 0.242 * r, 0.285 * r],
        [h + 0.129, x - a * 0.042, -0.068, 0.149 * r, 0.184 * r],
      ],
      8,
    );
    m.post(8, 0.98, j ? brass : hide, x + a * 0.075, h - 0.042, 0, 0.682 * r, 0.043, 0.661 * r);
  }
  m.beam(
    p.cloth,
    0.159 * size,
    [x - a * 0.153, y + 0.187, -0.235 * size],
    [x + a * 0.103, y + 0.203, 0.165 * size],
    0.79,
  );
  if (heavy) {
    for (let i = -1; i <= 1; i++) {
      const z = i * 0.125;
      m.beam(
        ash ? 0xe0c597 : steel,
        0.112,
        [x + a * 0.069, y + 0.159, z],
        [x + a * (0.269 - 0.042 * i), y + 0.302 - 0.056 * i, z - 0.156],
        0,
        6,
      );
    }
    m.rock(p.trim, x, y + 0.241, 0.024, 0.112, 0.093, 0.137);
  }
}

function harness(m, p, ash, heavy, scout, worker, hero, tint) {
  const leather = ash ? 0x4a2e22 : hide;
  const skin = ash ? p.skin : scout ? 0x4a4638 : tint;
  const w = ash ? 1.146 : scout ? 0.884 : 1,
    bare = ash || worker;
  contour(m, bare ? tile.wool : heavy ? tile.metal : tile.silk, bare ? skin : heavy ? ironPlate : tint, [
    [0.527, 0, -0.03, 0.194, 0.152],
    [0.752, 0, -0.027, 0.196, 0.144],
    [0.918, 0, -0.029, 0.252 * w, 0.185],
    [1.077, 0, -0.009, 0.343 * w, 0.213],
    [1.18, 0, 0.012, 0.321 * w, 0.214],
    [1.331, 0, 0.079, 0.144, 0.107],
  ]);
  for (const a of both) {
    const skinColor = bare ? skin : heavy || hero ? p.armor : leather;
    m.painted(
      bare ? tile.wool : tile.metal,
      cluster,
      skinColor,
      a * 0.179 * w,
      1.077,
      0.143,
      0.368 * w,
      0.296,
      0.226,
      0.058,
      0.22 * a,
      a * 0.081,
    );
    m.painted(
      tile.wool,
      cluster,
      skin,
      a * 0.189 * w,
      1.111,
      -0.129,
      0.341 * w,
      0.433,
      0.266,
      -0.22,
      0.15 * a,
      -0.31 * a,
    );
    m.beam(skin, 0.245, [a * 0.329, 1.15, -0.017], [a * 0.074, 1.306, 0.029], 0.69, 8);
    m.beam(leather, 0.097, [a * 0.297, 1.222, 0.081], [a * 0.235, 1.104, 0.232]);
    m.beam(leather, 0.085, [a * 0.235, 1.104, 0.232], [a * 0.107, 0.706, 0.14]);
    m.beam(leather, 0.111, [a * 0.286, 1.236, 0.072], [-a * 0.161, 0.687, -0.229]);
    m.rock(brass, a * 0.231, 1.048, 0.255, 0.086, 0.081, 0.079);
    if (hero && [0, 10].includes(p.champion)) courtPlate(m, p, a);
    else if (hero && p.champion === 12) arboreal(m, p, a);
    else shoulder(m, p, a, ash, heavy, scout);
    if (!bare) {
      m.beam(brass, 0.047, [0, 0.908, 0.223], [a * 0.245, 1.086, 0.211]);
      m.beam(p.shade, 0.191, [0.159 * a, 0.571, 0.012], [0.351 * a, 0.218, -0.188], 0.97);
    }
  }
  if (ash) {
    for (let i = 0; i < 5; i++)
      m.painted(
        tile.wool,
        ball,
        skin,
        0.024,
        1.293,
        -0.055 - 0.056 * i,
        0.359 - i * 0.047,
        0.14 + 0.071 * Math.cos(i * 0.95),
        0.19,
        0.244,
      );
    m.beam(band, 0.104, [-0.232, 0.761, 0.15], [0.239, 1.15, 0.239]);
    m.beam(band, 0.108, [0.224, 1.172, -0.109], [-0.224, 0.769, -0.206]);
    m.beam(p.cloth, 0.135, [-0.316, 1.258, -0.061], [-0.107, 0.903, -0.279], 1.04, 6);
    m.beam(p.cloth, 0.136, [-0.107, 0.903, -0.279], [0.142, 0.581, -0.197], 0.91, 6);
    m.rock(seam, -0.125, 0.942, -0.342, 0.125, 0.141, 0.064);
    m.rock(p.trim, -0.125, 0.943, -0.368, 0.079, 0.081, 0.069);
    for (let i = 0; i < 6; i++)
      m.beam(
        ivory,
        0.055,
        [-0.271 + i * 0.076, 1.113 + 0.043 * Math.cos(i), 0.244],
        [-0.247 + i * 0.076, 0.951 + 0.065 * Math.cos(i), 0.27],
        0.018,
      );
  }
  contour(m, tile.wool, leather, [
    [0.386, 0, 0, 0.277, 0.222],
    [0.564, 0, 0, 0.248, 0.194],
    [0.697, 0, 0, 0.202, 0.159],
  ]);
  m.post(10, 0.96, ink, 0, 0.634, -0.011, 0.506, 0.117, 0.397);
  m.post(10, 1, leather, 0, 0.633, -0.011, 0.527, 0.083, 0.401);
  m.box(brass, -0.052, 0.633, 0.208, 0.121, 0.11, 0.049);
  m.box(ink, -0.052, 0.633, 0.23, 0.061, 0.066, 0.034);
  m.painted(tile.wool, cluster, leather, 0.248, 0.541, -0.029, 0.189, 0.253, 0.269);
  m.beam(tint, 0.166, [-0.067, 0.588, 0.169], [-0.076, 0.253, 0.268], 1.14);
  m.jewel(p.shade, -0.07, 0.251, 0.27, 0.228, 0.26, 0.185);
  if (!worker && !ash && !hero) mantle(m, p, false, tint);
  if (hero) {
    const id = p.champion;
    const edging = [2, 3, 8, 19].includes(id) ? silver : gold;
    if (id === 12) {
      for (let i = -4; i <= 4; i++) {
        const x = i * 0.088;
        m.beam(
          i % 2 ? bark : wood,
          0.143,
          [x * 0.63, 0.423, 0.213 - x * x * 0.23],
          [x, 1.24, 0.236 - x * x * 0.183],
          1.117,
          8,
        );
        m.beam(
          i % 2 ? 0x446930 : 0x6f9d48,
          0.083,
          [x, 0.728, 0.298],
          [x + 0.041, 0.412 + Math.sin(i * 3) * 0.081, 0.3],
          0.01,
        );
      }
      m.jewel(0xa2fc52, 0, 0.917, 0.331, 0.184, 0.264, 0.105);
    } else if (!ash) {
      for (const a of both) {
        m.beam(edging, 0.043, [a * 0.274, 1.128, 0.217], [0, 0.909, 0.251], 1, 7);
        m.beam(edging, 0.028, [a * 0.258, 1.061, 0.221], [0, 0.824, 0.211], 0.655, 6);
        for (let j = 0; j < 3; j++)
          m.jewel(
            id === 0 || id === 10 ? p.armor : tint,
            a * (0.097 + j * 0.067),
            0.574 + j * 0.018,
            0.215 - j * 0.023,
            0.131,
            0.564 - j * 0.064,
            0.121,
            0.237,
            0,
            a * 0.189,
          );
      }
      m.jewel(edging, 0, 0.912, 0.241, 0.152, 0.215, 0.104);
      m.jewel(id === 13 ? 0x82fa44 : id === 2 ? 0xdb71fa : 0x75cfff, 0, 0.912, 0.291, 0.081, 0.153, 0.076);
    }
  }
  if (worker) {
    m.beam(p.cloth, 0.114, [-0.336, 1.201, -0.082], [0.169, 0.672, -0.279], 1.44);
    m.beam(leather, 0.092, [0.246, 1.197, -0.104], [-0.185, 0.682, -0.269]);
    m.painted(tile.wool, cluster, 0x6c432b, -0.191, 0.679, -0.256, 0.324, 0.374, 0.312, 0.09, 0.28, -0.21);
    m.post(7, 0.92, plank, -0.099, 0.852, -0.272, 0.161, 0.674, 0.181, 0.196, 0.095, 1.32);
    for (const k of both)
      m.post(
        7,
        1,
        hide,
        -0.099 + k * 0.183,
        0.852 - k * 0.047,
        -0.272 - k * 0.017,
        0.176,
        0.064,
        0.197,
        0.196,
        0.095,
        1.32,
      );
  }
}

function figureArm(m, upper, p, a, ash, heavy, scout, worker) {
  const top = [0.38 * a, 1.153, 0];
  const elbow = [(ash ? 0.641 : 0.55) * a, 0.823, -0.047 + a * 0.058];
  const wrist = [0.508 * a, 0.779, 0.369];
  const skin = ash || worker ? p.skin : heavy ? ironPlate : hide;
  const muscle = ash ? 1.31 : worker ? 1.1 : 1;
  upper.beam(skin, 0.226 * muscle, top, elbow, 0.741, 8);
  upper.painted(
    tile.wool,
    cluster,
    skin,
    0.442 * a,
    1.081,
    -0.036,
    0.278 * muscle,
    0.354,
    0.308 * muscle,
    0.151,
    0,
    0.67 * a,
  );
  upper.painted(
    tile.wool,
    cluster,
    skin,
    0.501 * a,
    0.977,
    0.058,
    0.222 * muscle,
    0.344,
    0.233 * muscle,
    -0.137,
    0,
    0.487 * a,
  );
  upper.beam(
    ash ? band : p.cloth,
    0.259 * muscle,
    [a * 0.49, 1.019, 0.009],
    [a * 0.568, 0.924, 0.008],
    0.897,
    7,
  );
  m.beam(skin, 0.228 * muscle, elbow, wrist, 0.56, 7);
  m.painted(
    tile.wool,
    cluster,
    skin,
    0.559 * a,
    0.839,
    0.148,
    0.211 * muscle,
    0.243 * muscle,
    0.351,
    0.223,
    -a * 0.241,
  );
  for (let j = 0; j < 3; j++) {
    const z = 0.168 + j * 0.061;
    m.post(
      7,
      0.977,
      j === 1 ? (heavy ? ironPlate : hide) : brass,
      a * (0.542 - 0.006 * j),
      0.811 - j * 0.01,
      z,
      0.24 * muscle - 0.025 * j,
      0.068,
      0.25 * muscle - 0.021 * j,
      1.712,
      -a * 0.18,
    );
  }
  m.painted(tile.wool, cluster, heavy ? ironPlate : hide, ...wrist, 0.221 * muscle, 0.229 * muscle, 0.219);
  for (let i = -1; i < 3; i++)
    m.rock(
      ash ? p.skin : heavy ? steel : bootLeather,
      a * 0.527,
      0.743 + i * 0.054,
      0.436,
      0.166,
      0.066,
      0.116,
    );
  return { top, elbow, wrist };
}

function ashMask(m, p, worker, reaver) {
  const skin = p.skin;
  contour(m, tile.wool, skin, [
    [1.16, 0, 0.317, 0.118, 0.108],
    [1.236, 0, 0.347, 0.187, 0.144],
    [1.303, 0, 0.316, 0.186, 0.149],
    [1.409, 0, 0.263, 0.206, 0.168],
    [1.533, 0, 0.201, 0.192, 0.191],
    [1.648, 0, 0.149, 0.132, 0.121],
  ]);
  m.painted(tile.wool, cluster, skin, 0, 1.523, 0.109, 0.408, 0.358, 0.426, -0.38);
  m.painted(tile.wool, cluster, skin, 0, 1.289, 0.415, 0.329, 0.181, 0.211);
  m.jewel(0x45362c, 0, 1.32, 0.505, 0.288, 0.047, 0.033);
  m.jewel(skin, 0, 1.432, 0.424, 0.143, 0.225, 0.199, -0.162);
  for (const a of both) {
    m.beam(skin, 0.124, [a * 0.149, 1.429, 0.204], [a * 0.341, 1.519, -0.043], 0.08);
    m.rock(ink, a * 0.084, 1.467, 0.407, 0.161, 0.101, 0.106);
    m.jewel(0xffc453, a * 0.089, 1.464, 0.451, 0.102, 0.043, 0.049, 0, 0, 0.316 * a);
    m.painted(
      tile.wool,
      cluster,
      skin,
      a * 0.105,
      1.527,
      0.388,
      0.261,
      0.105,
      0.164,
      0.14,
      -a * 0.432,
      a * 0.336,
    );
    m.beam(0xb99b70, 0.072, [a * 0.12, 1.251, 0.459], [a * 0.153, 1.364, 0.525], 0.6, 6);
    m.beam(ivory, 0.049, [a * 0.153, 1.364, 0.525], [a * 0.146, 1.461, 0.517], 0, 6);
  }
  horns(m, 0, 1.541, 0.191, worker ? 0.818 : 1.032);
  m.beam(worker ? p.cloth : band, 0.138, [-0.181, 1.565, 0.173], [0.177, 1.609, 0.142], 0.84);
  for (let i = 0; i < 6; i++) {
    const x = 0.064 * Math.sin(2 * i);
    m.painted(
      tile.wool,
      cluster,
      i === 2 ? 0x9f4228 : 0x342421,
      x,
      1.633 + 0.045 * Math.cos(i),
      0.205 - i * 0.057,
      0.148,
      0.209,
      0.237,
      -0.462,
      0.067,
      i * 0.142,
    );
    m.jewel(
      reaver ? band : 0x482720,
      x,
      1.714 + 0.095 * Math.sin(i * 0.67),
      0.119 - i * 0.053,
      0.131,
      0.299 + (reaver ? 0.259 : 0),
      0.14,
      -0.849,
      i * 0.083,
    );
  }
  if (worker) {
    m.beam(p.cloth, 0.094, [0.027, 1.604, 0.075], [0.241, 1.415, -0.274], 0.7);
    m.beam(p.tile, 0.063, [0.033, 1.613, 0.049], [0.157, 1.469, -0.389], 0.021);
  }
}

const glacier = 0x67e4ff,
  aurora = 0x208fae,
  dusk = 0x241738,
  violet = 0xc974ff,
  ember = 0xff651e;

function prismatic(m, x, y, z, s, lean = 0) {
  const pitch = -0.18;
  m.post(5, 0.78, 0x2797c0, x, y, z, 0.24 * s, 0.61 * s, 0.24 * s, pitch, 0, lean);
  const h = 0.29 * s;
  m.jewel(
    glacier,
    x - h * Math.sin(lean),
    y + h * Math.cos(lean),
    z - 0.05 * s,
    0.274 * s,
    0.67 * s,
    0.266 * s,
    pitch,
    0,
    lean,
  );
  m.beam(
    frost,
    0.029 * s,
    [x + 0.047 * s, y - 0.12 * s, z + 0.1 * s],
    [x - 0.48 * s * Math.sin(lean), y + 0.48 * s * Math.cos(lean), z - 0.05 * s],
    0.06,
    4,
  );
}

function deathMask(m, x, y, z, s) {
  m.painted(tile.stone, boulder, 0xe0d4b9, x, y, z, 0.61 * s, 0.51 * s, 0.39 * s);
  m.box(0xc8b899, x, y - 0.185 * s, z + 0.066 * s, 0.329 * s, 0.181 * s, 0.183 * s);
  for (const sign of both) {
    m.jewel(
      ink,
      x + 0.123 * s * sign,
      y - 0.022 * s,
      z + 0.16 * s,
      0.216 * s,
      0.188 * s,
      0.123 * s,
      0,
      0,
      0.31 * sign,
    );
    m.jewel(violet, x + 0.129 * s * sign, y - 0.037 * s, z + 0.209 * s, 0.091 * s, 0.062 * s, 0.051 * s);
    m.beam(
      ink,
      0.031 * s,
      [x + 0.067 * s * sign, y - 0.184 * s, z + 0.17 * s],
      [x + 0.067 * s * sign, y - 0.28 * s, z + 0.17 * s],
      0.9,
      5,
    );
  }
  m.jewel(ink, x, y - 0.12 * s, z + 0.164 * s, 0.064 * s, 0.104 * s, 0.049 * s);
}

// Large crests and asymmetric equipment keep the silhouettes recognizable
// from directly behind, where the camera often sees the leading champion.
const sun = 0xffb62b,
  mint = 0x93da55;

function sunburst(m, x, y, z, s, hollow = false) {
  const radial = (a, r) => [x + Math.cos(a) * s * r, y + Math.sin(a) * s * r, z];
  for (let i = 0; i < 12; i++) {
    const angle = (i * pi) / 6;
    m.beam(gold, 0.09 * s, radial(angle, 0.37), radial(angle + pi / 6, 0.37));
    m.beam(i % 2 ? light : sun, s * 0.103, radial(angle, 0.37), radial(angle, i % 2 ? 0.51 : 0.63), 0.028);
  }
  if (!hollow) {
    m.rock(sun, x, y, z, s * 0.645, s * 0.655, s * 0.477);
    m.jewel(0xfffaab, x, y, z + 0.197 * s, s * 0.332, s * 0.486, s * 0.235);
  }
}

function championHead(m, id) {
  if (id === 6) {
    sunburst(m, 0, 1.618, -0.127, 1, true);
    m.painted(tile.wool, cluster, light, 0, 1.516, 0.063, 0.464, 0.465, 0.533);
    for (const a of both) {
      for (let j = 0; j < 4; j++) {
        const bend = [a * (0.202 - j * 0.021), 1.425, 0.201 - j * 0.129];
        m.beam(gold, 0.136, [a * 0.046, 1.637, 0.124], bend, 0.83);
        m.beam(j % 2 ? light : ivory, 0.114, bend, [a * 0.217, 0.973, 0.25 - j * 0.199], 0.085);
      }
      m.beam(gold, 0.086, [0, 1.487, 0.37], [a * 0.23, 1.604, 0.178]);
    }
    for (const s of both) {
      for (let i = 0; i < 4; i++)
        m.beam(
          i % 2 ? light : gold,
          0.049,
          [s * 0.133, 1.521 + i * 0.01, 0.323],
          [s * (0.23 + i * 0.031), 1.604 + i * 0.039, 0.237],
          0.06,
          6,
        );
    }
    m.jewel(gold, 0, 1.529, 0.38, 0.132, 0.161, 0.082);
    m.painted(tile.metal, cameo, 0xfff274, 0, 1.532, 0.413, 0.081, 0.086, 0.064);
    return;
  }
  if (id === 8) {
    m.post(10, 0.678, ironPlate, 0, 1.536, 0.121, 0.493, 0.256, 0.49);
    m.post(10, 1, silver, 0, 1.479, 0.121, 0.513, 0.039, 0.497);
    for (const a of both) {
      m.beam(steel, 0.058, [0, 1.421, 0.381], [a * 0.188, 1.492, 0.304], 1.13, 8);
      m.beam(silver, 0.021, [0, 1.411, 0.396], [a * 0.188, 1.473, 0.339], 0.74, 8);
    }
    for (const a of both) {
      m.beam(steel, 0.214, [a * 0.169, 1.52, 0.13], [a * 0.398, 1.607, 0.032], 0.724, 7);
      prismatic(m, a * 0.424, 1.659, 0.032, 0.774, -a * 0.317);
    }
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.051,
        end = [x * 0.856, 0.766 + 0.112 * Math.abs(j), 0.549];
      m.beam(j % 2 ? silver : 0xbad5e4, 0.115, [x, 1.239, 0.282], end, 0.158, 6);
      if (j % 2) m.post(6, 1, brass, x, 1.01 + 0.045 * Math.abs(j), 0.425, 0.109, 0.058, 0.105, -0.55);
    }
    prismatic(m, 0, 1.558, 0.327, 0.468);
    return;
  }
  if (id === 9) {
    m.painted(tile.silk, boulder, 0x311044, 0, 1.483, 0.062, 0.487, 0.507, 0.533);
    m.beam(dusk, 0.279, [0, 1.587, 0.026], [0, 1.695, -0.448], 0.055);
    m.jewel(0x291833, 0, 1.31, 0.348, 0.393, 0.427, 0.149);
    for (const a of both) {
      m.beam(0x9f8cae, 0.092, [0, 1.469, 0.36], [a * 0.251, 1.556, 0.216], 0.41);
      m.jewel(0xf592ff, a * 0.072, 1.397, 0.411, 0.128, 0.045, 0.059, 0, 0, a * 0.253);
      m.beam(violet, 0.031, [a * 0.119, 1.326, 0.382], [0, 1.207, 0.405], 0.37);
      for (let j = 0; j < 3; j++)
        m.beam(
          j === 1 ? violet : 0x612d80,
          0.105,
          [a * 0.182, 1.497, 0.162],
          [a * (0.255 + 0.061 * j), 1.859 - j * 0.096, -0.213],
          0.019,
        );
    }
    return;
  }
  if (id === 3) {
    m.painted(tile.wool, cluster, 0xb9e1f3, 0, 1.516, 0.046, 0.45, 0.46, 0.526);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.045;
      const base = [x, 1.59 - 0.01 * Math.abs(i), 0.068];
      const mid = [x * 1.29, 1.328, 0.023 - 0.22 * Math.cos(i * 0.417)];
      const end = [x * 1.31 - 0.128, 0.78 + 0.037 * Math.abs(i), -0.28 - 0.17 * Math.cos(i * 0.31)];
      m.beam(i % 2 ? frost : 0xa6cbdd, 0.146, base, mid, 0.94);
      m.beam(i % 2 ? 0xc6dff5 : 0x8cb5ce, 0.113, mid, end, 0.12);
    }
    for (const a of both) {
      m.beam(silver, 0.126, [0.06 * a, 1.647, 0.184], [0.184 * a, 1.457, 0.26], 0.85);
      m.beam(frost, 0.11, [0.184 * a, 1.469, 0.263], [0.22 * a, 0.941, 0.278], 0.24);
    }
    m.post(9, 0.926, 0x427ea4, 0, 1.564, 0.109, 0.489, 0.13, 0.453);
    for (let i = -2; i <= 2; i++)
      prismatic(
        m,
        i * 0.097,
        1.686 - 0.029 * Math.abs(i),
        0.188 - 0.051 * i * i,
        0.601 - 0.058 * Math.abs(i),
        -0.291 * i,
      );
    m.jewel(silver, 0, 1.539, 0.334, 0.172, 0.26, 0.068);
    m.jewel(glacier, 0, 1.505, 0.373, 0.104, 0.166, 0.066);
  } else if (id === 4) {
    m.painted(tile.wool, boulder, 0x142448, 0, 1.48, 0.069, 0.505, 0.479, 0.555, -0.25);
    m.jewel(0x172239, 0, 1.33, 0.314, 0.374, 0.372, 0.159);
    m.jewel(brass, 0, 1.367, 0.376, 0.146, 0.31, 0.116, -0.247);
    for (const a of both) {
      m.beam(gold, 0.062, [0, 1.446, 0.39], [a * 0.207, 1.534, 0.2], 1.21);
      m.jewel(0xffee79, a * 0.085, 1.407, 0.374, 0.149, 0.055, 0.069, 0, 0, 0.21 * a);
      for (let i = 0; i < 5; i++) {
        const from = [a * (0.091 + 0.03 * i), 1.507 - 0.037 * i, 0.142];
        const tip = [a * (0.182 + 0.085 * i), 1.975 - 0.143 * i, -0.457 - 0.022 * i];
        m.beam(i % 2 ? 0x254577 : 0x192c4c, 0.162, from, tip, 0.021, 5);
        m.beam(gold, 0.032, [from[0] + a * 0.053, from[1] + 0.021, from[2] + 0.022], tip, 0.3, 5);
      }
    }
  } else {
    m.post(8, 0.78, ink, 0, 1.56, 0.12, 0.467, 0.209, 0.47);
    m.post(8, 0.965, brass, 0, 1.467, 0.12, 0.479, 0.056, 0.481);
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.043;
      const mid = [x * 1.57, 1.805 - 0.008 * j * j, -0.14];
      m.beam(j % 2 ? ember : 0xcd3216, 0.178, [x, 1.612, 0.1], mid, 0.79);
      m.beam(j % 2 ? 0xff9638 : ember, 0.143, mid, [x * 1.92 + 0.16, 1.75 - 0.027 * j * j, -0.651], 0.02);
      m.beam(0xc33315, 0.137, [x, 1.504, -0.07], [x * 1.62, 1.09, -0.42], 0.07);
    }
    for (const a of both) {
      const bend = [a * 0.46, 1.655, -0.063];
      m.beam(0x33282a, 0.22, [0.172 * a, 1.521, 0.089], bend, 0.71, 7);
      m.beam(brass, 0.156, bend, [0.53 * a, 1.81, -0.14], 0.744, 7);
      m.beam(ink, 0.12, [0.53 * a, 1.81, -0.14], [0.48 * a, 2.032, -0.21], 0.01, 6);
      m.beam(ember, 0.127, [0.183 * a, 1.452, 0.194], [0.204 * a, 1.097, 0.235], 0.69, 7);
      m.jewel(gold, a * 0.19, 1.234, 0.292, 0.059, 0.107, 0.038);
    }
    m.jewel(ember, 0, 1.502, 0.368, 0.084, 0.134, 0.077);
  }
}

function volcanicAxe(m) {
  m.beam(0x362428, 0.131, [0.421, 0.332, 0.166], [0.722, 1.84, 0.925], 0.68, 8);
  const hub = [0.702, 1.409, 0.718];
  for (const a of both) {
    // Two curved edges, each bevelled to a bright copper cutting surface.
    const edge = (u, v, w) => [0.702 + a * u + 0.119 * v, 1.409 + v - 0.42 * w, 0.718 + 0.47 * v + w];
    m.beam(ironPlate, 0.226, hub, edge(0.32, 0, 0), 1.14, 6);
    for (const face of both) {
      const arc = (t) => [
        edge(0.312 + 0.149 * t * t, t * 0.487, face * 0.079),
        edge(0.536 - 0.014 * t * t, t * 0.526, face * 0.082),
        edge(0.667 - 0.125 * t * t, t * 0.546, face * 0.008),
      ];
      for (let i = -3; i < 3; i++) {
        const a = arc(i / 3),
          b = arc((i + 1) / 3);
        panel(m, tile.metal, 0x4e3137, a[0], b[0], b[1], a[1]);
        panel(m, tile.metal, ember, a[1], b[1], b[2], a[2]);
        m.beam(0xffad36, 0.041, a[2], b[2]);
      }
      m.beam(0xff7e21, 0.046, edge(0.14, 0, face * 0.114), edge(0.446, 0.042, face * 0.088));
    }
  }
  m.jewel(gold, ...hub, 0.45, 0.523, 0.53);
  m.jewel(ember, 0.702, 1.409, 0.917, 0.218, 0.318, 0.218);
  m.jewel(light, 0.702, 1.409, 1.018, 0.089, 0.135, 0.074);
}

function regalia(m, p, kind) {
  const worker = kind === 'worker',
    elite = kind === 'wraith' || kind === 'frostguard';
  if (p.race === 0) {
    if (worker) {
      m.post(7, 1.296, brass, 0, 1.572, 0.097, 0.459, 0.101, 0.467);
      m.jewel(sun, 0, 1.569, 0.367, 0.195, 0.183, 0.134);
    } else if (kind === 'guard') {
      for (const a of both) {
        m.beam(gold, 0.127, [a * 0.186, 1.453, 0.175], [a * 0.297, 1.873, -0.153], 0.027);
        m.beam(light, 0.129, [a * 0.314, 1.287, 0.113], [a * 0.712, 1.324, -0.093], 0.038);
      }
    }
  } else if (p.race === 1) {
    for (const a of both) {
      m.beam(p.skin, 0.106, [a * 0.161, 1.38, 0.178], [a * 0.423, 1.551, -0.073], 0.029);
      for (let i = 0; i < 3; i++)
        frond(
          m,
          [a * 0.118, 1.524, 0.128],
          a * (pi - 0.53 - i * 0.201),
          0.324 + i * 0.05,
          0.299 - 0.072 * i,
          0.119,
          i === 1 ? mint : 0x527f2c,
        );
      if (worker) continue;
      m.beam(bark, 0.152, [a * 0.301, 1.123, -0.194], [a * 0.536, 1.469, -0.269], 0.73);
      for (let j = 0; j < 3; j++)
        frond(
          m,
          [a * 0.416, 1.276, -0.199],
          a * (1.173 + j * 0.636),
          0.368,
          0.271 - j * 0.073,
          0.168,
          j === 1 ? 0x36894b : 0x719331,
        );
    }
    m.jewel(mint, 0, 1.372, 0.354, 0.115, 0.193, 0.069);
  } else if (p.race === 3) {
    for (const a of both) {
      m.painted(tile.wool, cluster, frost, a * 0.13, 1.506, 0.087, 0.203, 0.261, 0.39);
      m.beam(silver, 0.132, [a * 0.155, 1.48, 0.161], [a * 0.184, 1.108, 0.252], 0.38);
      m.beam(frost, 0.135, [a * 0.135, 1.551, 0.007], [a * 0.184, 1.125, -0.308], 0.24);
      if (!worker) prismatic(m, a * 0.421, 1.425, -0.021, elite ? 0.766 : 0.464, -a * 0.65);
    }
    m.post(8, 0.92, steel, 0, 1.516, 0.119, 0.461, 0.127, 0.473);
    prismatic(m, 0, 1.587, 0.269, elite ? 0.524 : 0.319);
    m.jewel(glacier, 0, 1.07, 0.24, 0.216, 0.31, 0.132);
  } else {
    if (!worker) deathMask(m, 0, 1.058, 0.223, elite ? 0.693 : 0.497);
    deathMask(m, 0, 1.356, 0.311, 0.596);
    for (const a of both) {
      m.beam(dusk, 0.148, [a * 0.164, 1.511, 0.069], [a * 0.29, 1.836, -0.188], 0.041);
      if (!worker) {
        const x = a * 0.465;
        m.beam(ironPlate, 0.182, [x, 1.262, 0], [a * 0.692, 1.53, -0.14], 0.092, 6);
        m.jewel(violet, x, 1.31, 0.149, 0.105, 0.13, 0.062);
        if (elite) m.beam(ivory, 0.147, [x, 1.286, -0.132], [a * 0.562, 1.93, -0.449], 0.04, 6);
      }
    }
  }
}

// Weld normals only across the facial surface. Preserve the hard ridges
// on armor, brows, locks and trim even in a close-up.
function shadeSkin(geometry, from, to) {
  const { position, normal } = geometry.attributes;
  const shared = new Map(),
    vectors = [];
  for (let i = from; i < to; i++) {
    const k = position.getX(i) + ',' + position.getY(i) + ',' + position.getZ(i);
    if (!shared.has(k)) shared.set(k, vec());
    const n = shared.get(k);
    n.x += normal.getX(i);
    n.y += normal.getY(i);
    n.z += normal.getZ(i);
    vectors.push(n);
  }
  shared.forEach((n) => n.normalize());
  vectors.forEach(({ x, y, z }, i) => normal.setXYZ(i + from, x, y, z));
}

// Each face is built in profile, with a tapered jaw, a low brow shelf
// and separate contours for the eyelids, nose and mouth.
const cameo = new T.SphereGeometry(0.5, 12, 8);

// The two gilded knights share plate construction, but the marshal's
// enclosed bevor and horsehair crest leave a different silhouette.
function royalHelm(m, commander, curve, face) {
  const shell = commander ? 0xe9b852 : 0x90a6be,
    rim = 0xf1b746,
    shadow = 0x182132;
  contour(
    m,
    tile.metal,
    shadow,
    [
      [1.235, 0, 0.157, 0.192, 0.197],
      [1.318, 0, 0.174, 0.213, 0.221],
      [1.473, 0, 0.165, 0.218, 0.232],
      [1.62, 0, 0.14, 0.144, 0.145],
    ],
    18,
  );
  contour(
    m,
    tile.metal,
    shell,
    [
      [1.425, 0, 0.16, 0.231, 0.264],
      [1.512, 0, 0.149, 0.225, 0.252],
      [1.582, 0, 0.134, 0.191, 0.226],
      [1.661, 0, 0.125, 0.117, 0.126],
      [1.692, 0, 0.12, 0.017, 0.024],
    ],
    20,
  );
  for (const a of both) {
    const rimLine = [
      [0, 1.438, 0.429],
      [a * 0.111, 1.467, 0.388],
      [a * 0.198, 1.492, 0.304],
      [a * 0.227, 1.448, 0.134],
      [a * 0.159, 1.427, -0.034],
    ];
    curve(rim, 0.043, rimLine, 0.84, 11);
    curve(
      light,
      0.012,
      rimLine.map(([x, y, z]) => [x, y + 0.024, z + 0.009]),
      0.72,
      11,
    );
    for (let i = 0; i < 3; i++) {
      const k = 0.048 * i;
      curve(
        i === 1 ? rim : brass,
        0.022,
        [
          [a * (0.104 + k), 1.494, 0.39 - k],
          [a * (0.111 + 0.5 * k), 1.597, 0.316 - k],
          [a * (0.031 + k * 0.5), 1.674, 0.158 - k],
        ],
        0.44,
      );
    }
    const slot = [
      [a * 0.013, 1.381, 0.421],
      [a * 0.085, 1.394, 0.397],
      [a * 0.17, 1.416, 0.347],
      [a * 0.214, 1.416, 0.241],
    ];
    curve(0x090e1e, 0.074, slot, 0.72, 9);
    curve(
      0x75dcff,
      0.021,
      [
        [a * 0.041, 1.379, 0.453],
        [a * 0.094, 1.397, 0.43],
        [a * 0.15, 1.412, 0.395],
      ],
      0.01,
      7,
    );
    curve(0xe2feff, 0.009, [
      [a * 0.067, 1.386, 0.451],
      [a * 0.093, 1.397, 0.44],
      [a * 0.128, 1.406, 0.42],
    ]);
    panel(
      m,
      tile.metal,
      shell,
      [a * 0.206, 1.413, 0.228],
      [a * 0.15, 1.355, 0.374],
      [a * 0.144, 1.199, 0.328],
      [a * 0.239, 1.292, 0.143],
    );
    curve(
      rim,
      0.021,
      [
        [a * 0.173, 1.359, 0.373],
        [a * 0.15, 1.223, 0.341],
        [a * 0.193, 1.233, 0.251],
      ],
      0.75,
    );
    m.post(12, 1, brass, a * 0.225, 1.399, 0.176, 0.151, 0.064, 0.151, 0, 0, pi / 2);
    m.jewel(0x32daff, a * 0.269, 1.399, 0.176, 0.068, 0.113, 0.084);
    if (commander) {
      panel(
        m,
        tile.metal,
        shell,
        [0, 1.327, 0.442],
        [a * 0.173, 1.357, 0.38],
        [a * 0.162, 1.206, 0.292],
        [0, 1.133, 0.364],
      );
      for (let i = 0; i < 4; i++)
        m.beam(
          shadow,
          0.018,
          [a * (0.024 + 0.035 * i), 1.322, 0.439 - i * 0.013],
          [a * (0.031 + 0.034 * i), 1.205 + i * 0.009, 0.411 - i * 0.019],
          0.68,
        );
      curve(
        light,
        0.021,
        [
          [0, 1.139, 0.369],
          [a * 0.139, 1.197, 0.322],
          [a * 0.2, 1.232, 0.222],
        ],
        0.54,
      );
    } else {
      // Feathered temple guards sweep past the ears.
      for (let i = 0; i < 5; i++) {
        const u = [a * 0.19, 1.421 - i * 0.017, 0.189],
          tip = [a * (0.354 + i * 0.039), 1.876 - i * 0.083, 0.126 - i * 0.04];
        const vane = [a * (0.257 + i * 0.027), 1.656 - i * 0.059, 0.201 - i * 0.014];
        panel(m, tile.metal, i % 2 ? 0xeeb853 : ivory, u, vane, tip, [
          a * (0.338 + i * 0.038),
          1.512 - i * 0.052,
          0.132 - i * 0.012,
        ]);
        curve(rim, 0.019, [u, vane, tip], 0.22);
        m.jewel(
          i % 2 ? light : silver,
          a * (0.297 + i * 0.036),
          1.627 - i * 0.054,
          0.145 - i * 0.02,
          0.083,
          0.412 - i * 0.043,
          0.061,
          0,
          0,
          -a * (0.297 + 0.206 * i),
        );
      }
      // Two interleaved beard plaits under a sweeping copper moustache.
      for (let strand = 0; strand < 3; strand++) {
        const braid = Array.from({ length: 19 }, (_, i) => {
          const t = i / 18,
            b = t * 12 + strand * 2.094;
          return [
            a * (0.14 + 0.029 * Math.cos(b) - 0.041 * t),
            1.273 - 0.385 * t,
            0.341 + 0.088 * t + 0.029 * Math.sin(b),
          ];
        });
        curve([0xa43d16, 0xe3702e, 0x852407][strand], 0.071, braid, 0.7, 19);
      }
      for (let j = 0; j < 3; j++)
        m.post(9, 1, j === 1 ? brass : light, a * 0.099, 0.897 + j * 0.022, 0.432, 0.123, 0.022, 0.12);
      curve(0xb74014, 0.089, [
        [a * 0.099, 0.907, 0.43],
        [a * 0.097, 0.849, 0.44],
        [a * 0.078, 0.795, 0.467],
      ]);
      for (let j = 0; j < 4; j++) {
        const d = j * 0.019;
        curve(
          j % 2 ? 0x9d310a : 0xc85016,
          0.069,
          [
            [a * d, 1.288, 0.358],
            [a * (0.022 + d), 1.182, 0.421 - d * 0.246],
            [a * (0.014 + d), 1.011, 0.468 - d * 0.593],
            [a * (d * 0.673), 0.854 + j * 0.036, 0.461 - d * 0.43],
          ],
          0.06,
          11,
        );
        curve(
          j === 1 ? 0xf78339 : 0xbf4613,
          0.052,
          [
            [0, 1.292 + d * 0.39, 0.431],
            [a * 0.075, 1.291 + d * 0.33, 0.462 - d],
            [a * 0.173, 1.226 + d * 0.25, 0.419 - d],
            [a * 0.226, 1.233 + d * 0.44, 0.378 - d],
          ],
          0.03,
          9,
        );
      }
      for (let j = 0; j < 5; j++)
        curve(
          j % 2 ? 0xb44b20 : 0x82270c,
          0.116,
          [
            [a * 0.177, 1.483, 0.095 - 0.031 * j],
            [a * 0.246, 1.286, 0.099 - 0.035 * j],
            [a * 0.278, 1.159, -0.055 - j * 0.039],
          ],
          0.163,
          8,
        );
    }
  }
  curve(
    rim,
    0.052,
    [
      [0, 1.32, 0.43],
      [0, 1.439, 0.451],
      [0, 1.595, 0.374],
      [0, 1.687, 0.161],
      [0, 1.575, -0.061],
    ],
    0.57,
    11,
  );
  m.jewel(rim, 0, 1.513, 0.416, 0.121, 0.175, 0.049);
  m.jewel(0x22c4ef, 0, 1.512, 0.438, 0.077, 0.128, 0.041);
  if (commander) {
    for (let i = 0; i < 11; i++) {
      const k = (i - 5) * 0.021;
      curve(
        i % 3 ? 0xa61716 : 0xf1421e,
        0.1,
        [
          [0, 1.62, 0.24],
          [k * 0.36, 1.888, 0.15],
          [k, 1.898, -0.06],
          [k * 0.5, 1.687, -0.268],
          [k, 1.317 + k, -0.484],
        ],
        0.16,
        13,
      );
    }
    m.post(10, 1.38, gold, 0, 1.699, 0.234, 0.144, 0.151, 0.14);
  } else {
    face(0xc7825b, 0, 1.321, 0.4, 0.116, 0.092, 0.124);
    m.jewel(shell, 0, 1.4, 0.441, 0.089, 0.183, 0.072);
  }
}

function tusked(m, id, skin, curve, face) {
  const rust = id === 7,
    shaman = id === 15;
  const hair = id === 5 ? 0xa02211 : 0x231e24;
  face(skin, 0, 1.411, 0.157, 0.477, 0.532, 0.483);
  face(skin, 0, 1.259, 0.273, 0.396, 0.277, 0.355);
  face(0x341e22, 0, 1.286, 0.434, 0.28, 0.031, 0.046);
  face(skin, 0, 1.34, 0.388, 0.175, 0.125, 0.183);
  for (const a of both) {
    face(0x371928, a * 0.042, 1.328, 0.462, 0.038, 0.024, 0.038);
    face(0x1e1313, a * 0.098, 1.414, 0.359, 0.159, 0.079, 0.063, 0, 0.361 * a, 0.227 * a);
    face(shaman ? 0x88feff : 0xffb432, a * 0.098, 1.41, 0.386, 0.099, 0.032, 0.028, 0, 0.38 * a, 0.29 * a);
    face(skin, a * 0.095, 1.463, 0.364, 0.218, 0.074, 0.112, 0, a * 0.427, 0.335 * a);
    curve(
      ivory,
      id === 14 ? 0.084 : 0.067,
      [
        [a * 0.091, 1.206, 0.385],
        [a * 0.136, 1.256, 0.459],
        [a * 0.151, id === 14 ? 1.406 : 1.363, 0.451],
      ],
      0.02,
      8,
    );
    curve(
      skin,
      0.129,
      [
        [a * 0.174, 1.354, 0.14],
        [a * 0.278, 1.38, 0.126],
        [a * 0.415, 1.547, 0.058],
      ],
      0.02,
      9,
    );
    m.jewel(brass, a * 0.27, 1.331, 0.151, 0.049, 0.116, 0.041);
    for (let i = 0; i < 3; i++)
      curve(
        hair,
        0.082,
        [
          [a * 0.17, 1.427, 0.087 - i * 0.049],
          [a * 0.226, 1.235, 0.116 - i * 0.048],
          [a * (0.195 + 0.042 * i), 1.035, 0.163 - i * 0.063],
        ],
        0.28,
        9,
      );
    if (rust || id === 5) {
      const h = rust ? 1.931 : 1.796;
      curve(
        rust ? 0x411c20 : 0x241d22,
        0.154,
        [
          [a * 0.136, 1.547, 0.11],
          [a * 0.352, 1.591, 0.106],
          [a * 0.46, 1.733, 0.148],
          [a * 0.462, h, 0.22],
        ],
        0.008,
        12,
      );
      m.beam(gold, 0.144, [a * 0.262, 1.564, 0.102], [a * 0.304, 1.573, 0.105], 0.96, 10);
      curve(
        rust ? 0xffbb23 : ivory,
        0.017,
        [
          [a * 0.146, 1.365, 0.332],
          [a * 0.174, 1.32, 0.352],
          [a * 0.163, 1.26, 0.349],
        ],
        0.03,
      );
    }
    if (shaman) {
      m.jewel(0xbcb4a1, a * 0.173, 1.785, 0.162, 0.19, 0.377, 0.14, 0, 0, -0.37 * a);
      m.jewel(0x4d3c3c, a * 0.174, 1.812, 0.212, 0.086, 0.182, 0.073, 0, 0, -0.37 * a);
      face(0x1e2131, a * 0.121, 1.697, 0.389, 0.092, 0.058, 0.053);
      face(0x55dbee, a * 0.12, 1.697, 0.416, 0.04, 0.039, 0.029);
      for (let i = 0; i < 6; i++)
        curve(
          i % 2 ? 0xc6bfae : ivory,
          0.133,
          [
            [0.167 * a, 1.659, 0.155 - i * 0.03],
            [0.273 * a, 1.431, 0.144 - i * 0.034],
            [a * (0.32 + 0.047 * i), 1.039 + i * 0.052, 0.196 - i * 0.051],
          ],
          0.037,
          9,
        );
      m.beam(ivory, 0.044, [a * 0.111, 1.564, 0.471], [a * 0.127, 1.461, 0.477], 0.022, 8);
    }
  }
  if (shaman) {
    face(0xd2c9ba, 0, 1.624, 0.152, 0.567, 0.404, 0.584);
    face(ivory, 0, 1.619, 0.408, 0.298, 0.198, 0.323);
    face(ink, 0, 1.654, 0.561, 0.164, 0.112, 0.089);
  } else {
    if (id === 5) {
      for (const a of both)
        for (let j = 0; j < 4; j++) {
          curve(
            j % 2 ? 0xb93715 : 0xe0601a,
            0.056,
            [
              [a * 0.213, 1.456, 0.169 - j * 0.054],
              [a * 0.226, 1.311, 0.197 - j * 0.045],
              [a * (0.287 + j * 0.021), 1.138, 0.221 - j * 0.063],
              [a * (0.344 + j * 0.031), 1.08, 0.146 - j * 0.063],
            ],
            0.08,
            10,
          );
        }
    }
    if (id === 5) m.post(14, 0.96, 0x57403a, 0, 1.541, 0.138, 0.483, 0.093, 0.508);
    for (let i = -4; i <= 4; i++) {
      const t = i * 0.05;
      curve(
        rust ? 0xff7f15 : id === 5 ? (i % 2 ? 0xdc4217 : 0xf98736) : hair,
        0.109,
        [
          [t * 0.24, 1.557, 0.232 + t],
          [t * 0.16, 1.731, 0.172 + t],
          [t * 0.13, 1.85, 0.018 + t],
          [t * 0.27, 1.884 - i * 0.042, -0.142 + t],
        ],
        0.091,
        8,
      );
    }
    if (rust)
      for (let i = -2; i <= 2; i++)
        curve(
          hair,
          0.068,
          [
            [i * 0.037, 1.219, 0.374],
            [i * 0.042, 1.159, 0.417],
            [i * 0.029, 0.905, 0.394],
          ],
          0.16,
        );
  }
}

function elder(m, curve, face) {
  for (const a of both) {
    for (let i = 0; i < 5; i++)
      curve(
        i % 2 ? 0x915129 : 0x6b3923,
        0.127,
        [
          [a * (0.031 + i * 0.044), 1.172, 0.203],
          [a * (0.068 + i * 0.04), 1.43, 0.194],
          [a * (0.123 + i * 0.046), 1.665, 0.076],
          [a * (0.132 + i * 0.059), 1.783 - i * 0.042, 0.013],
        ],
        0.41,
        7,
      );
    curve(
      wood,
      0.134,
      [
        [a * 0.144, 1.507, 0.158],
        [a * 0.339, 1.808, 0.085],
        [a * 0.654, 1.872, 0.011],
        [a * 0.829, 2.203, -0.023],
      ],
      0.049,
      11,
    );
    for (let i = 0; i < 3; i++) {
      const k = 0.132 * i;
      curve(
        plank,
        0.071,
        [
          [a * (0.329 + k), 1.763 + k * 0.4, 0.093],
          [a * (0.412 + k), 1.964 + 0.32 * k, 0.083],
          [a * (0.353 + k), 2.136 + 0.013 * i, 0.06],
        ],
        0.01,
        6,
      );
      face(i % 2 ? 0x86b849 : 0x468343, a * (0.434 + k), 1.853 + 0.47 * k, 0.065, 0.322, 0.157, 0.217);
      curve(
        i % 2 ? 0x738e34 : 0x56732f,
        0.066,
        [
          [a * (0.053 + i * 0.056), 1.301, 0.326],
          [a * (0.043 + i * 0.071), 1.145, 0.372],
          [a * (0.067 + i * 0.03), 0.845 + 0.064 * i, 0.396],
        ],
        0.095,
        8,
      );
    }
    face(0x0b2719, a * 0.106, 1.421, 0.277, 0.215, 0.093, 0.08, 0, 0, 0.37 * a);
    face(0x90ff5c, a * 0.105, 1.422, 0.321, 0.134, 0.051, 0.039, 0, 0, 0.37 * a);
    curve(plank, 0.067, [
      [a * 0.008, 1.449, 0.314],
      [a * 0.119, 1.487, 0.343],
      [a * 0.246, 1.568, 0.236],
    ]);
  }
  m.jewel(0x4affab, 0, 1.594, 0.284, 0.085, 0.19, 0.066);
}
function boneyard(m, curve, face) {
  const bone = 0xede5c9;
  face(ink, 0, 1.429, 0.084, 0.561, 0.669, 0.467);
  face(bone, 0, 1.436, 0.234, 0.385, 0.369, 0.308);
  face(0x301933, 0, 1.301, 0.302, 0.258, 0.209, 0.171);
  m.jewel(ink, 0, 1.339, 0.381, 0.046, 0.089, 0.043);
  for (const a of both) {
    face(0x1d1026, 0.092 * a, 1.414, 0.369, 0.137, 0.101, 0.093, 0, 0.47 * a, 0.35 * a);
    face(0x42f2f8, 0.092 * a, 1.414, 0.415, 0.084, 0.035, 0.022, 0, 0.42 * a, 0.35 * a);
    face(bone, 0.147 * a, 1.354, 0.328, 0.112, 0.087, 0.092);
    curve(
      bone,
      0.053,
      [
        [a * 0.152, 1.344, 0.321],
        [a * 0.115, 1.207, 0.33],
        [0, 1.18, 0.378],
      ],
      0.81,
    );
    for (let i = 0; i < 3; i++) {
      m.beam(
        bone,
        0.034,
        [a * (0.017 + 0.035 * i), 1.317, 0.389 - 0.013 * i],
        [a * (0.017 + 0.035 * i), 1.253, 0.399 - 0.013 * i],
        0.54,
      );
      m.beam(
        bone,
        0.026,
        [a * (0.017 + 0.035 * i), 1.199, 0.389 - 0.013 * i],
        [a * (0.017 + 0.035 * i), 1.239, 0.399 - 0.013 * i],
        0.29,
      );
    }
  }
  for (let k = 0; k < 10; k++) {
    const x = Math.sin((k * pi) / 5),
      z = Math.cos((k * pi) / 5),
      h = k % 2 ? 0.241 : 0.452;
    m.beam(
      ink,
      0.166,
      [x * 0.207, 1.488, 0.136 + z * 0.224],
      [x * 0.292, 1.52 + h, 0.157 + z * 0.247],
      0.08,
      6,
    );
    m.beam(
      gold,
      0.069,
      [x * 0.242, 1.535, 0.136 + z * 0.254],
      [x * 0.302, 1.53 + h, 0.157 + z * 0.26],
      0.019,
      6,
    );
  }
  m.post(10, 1.07, gold, 0, 1.524, 0.144, 0.531, 0.058, 0.511);
  m.jewel(0x81f7ff, 0, 1.643, 0.398, 0.098, 0.191, 0.061);
}
function sunHammer(m) {
  const end = [0.824, 1.489, 0.713];
  m.beam(0x412822, 0.109, [0.333, 0.402, 0.152], end, 0.94, 10);
  for (const t of [0.09, 0.36, 0.69, 0.87, 0.91]) {
    m.post(
      10,
      1,
      gold,
      0.333 + 0.491 * t,
      0.402 + 1.087 * t,
      0.152 + 0.561 * t,
      0.137,
      0.041,
      0.137,
      0.475,
      0,
      -0.408,
    );
  }
  m.jewel(light, 0.333, 0.402, 0.152, 0.173, 0.209, 0.174);
  const headStart = m.positions.length;
  for (const a of both) {
    for (const [k, w, h, c] of [
      [0.168, 0.382, 0.336, 0x33455c],
      [0.221, 0.418, 0.068, gold],
      [0.294, 0.404, 0.081, steel],
      [0.35, 0.465, 0.057, light],
      [0.41, 0.432, 0.073, 0x8397ac],
      [0.453, 0.342, 0.029, silver],
    ]) {
      m.post(8, 1, c, 0.824, 1.489 - 0.285 * k * a, 0.713 + k * a, w, h, w, 1.855);
    }
    for (const s of both)
      m.beam(
        gold,
        0.042,
        [0.824 + s * 0.141, 1.498, 0.704],
        [0.824 + s * 0.151, 1.497 - 0.285 * 0.332 * a, 0.703 + 0.332 * a],
        0.88,
        6,
      );
  }
  m.post(10, 1, brass, ...end, 0.468, 0.156, 0.478, 1.855);
  sunburst(m, 0.824, 1.438, 0.912, 0.382);
  m.jewel(0x67faff, 0.824, 1.431, 0.963, 0.121, 0.131, 0.079);
  for (let i = 0; i < 8; i++) {
    const t = i * pi * 0.25,
      dx = 0.142 * Math.sin(t),
      dy = 0.142 * Math.cos(t);
    m.jewel(
      i % 2 ? brass : light,
      0.824 + dx,
      1.359 + dy,
      1.188 + dy * 0.29,
      0.041,
      0.069,
      0.03,
      -0.282,
      0,
      -t,
    );
  }
  m.post(8, 1, 0x31495b, 0.824, 1.359, 1.188, 0.171, 0.038, 0.176, 1.854);
  m.jewel(0x78efff, 0.824, 1.358, 1.222, 0.136, 0.177, 0.055);
  // A square, engraved housing around the hammer socket. Keep the old
  // faceted striking faces at either end.
  m.box(0x3e5564, 0.824, 1.489, 0.713, 0.449, 0.448, 0.374, 0.279);
  for (const side of both) {
    const x = 0.824 + side * 0.229;
    m.jewel(light, x, 1.489, 0.713, 0.076, 0.48, 0.316, 0.279);
    m.jewel(0x174e7d, x + side * 0.017, 1.489, 0.713, 0.068, 0.341, 0.206, 0.279);
    m.jewel(0x88ecff, x + side * 0.042, 1.489, 0.713, 0.044, 0.192, 0.119, 0.279);
    m.box(gold, 0.824, 1.489 + side * 0.202, 0.713 + side * 0.058, 0.473, 0.033, 0.375, 0.279);
  }
  // Lay the head across the grip to present the striking face at three-quarter view.
  const a = -0.271;
  for (let i = headStart; i < m.positions.length; i += 3) {
    const x = m.positions[i] - 0.824,
      z = m.positions[i + 2] - 0.713;
    m.positions[i] = 0.824 + Math.cos(a) * x + Math.sin(a) * z;
    m.positions[i + 2] = 0.713 + Math.cos(a) * z - Math.sin(a) * x;
  }
}
function courtPlate(m, p, a) {
  const x = 0.416 * a;
  for (let i = 0; i < 3; i++) {
    const r = 0.32 - 0.037 * i,
      h = 1.035 + i * 0.102;
    contour(
      m,
      tile.metal,
      i === 2 ? p.armor : 0x637993,
      [
        [h, x + 0.056 * a, 0, r, r * 0.97],
        [h + 0.064, x + 0.046 * a, 0, r * 1.05, r],
        [h + 0.171, x, 0, r * 0.79, r * 0.77],
        [h + 0.217, x, 0, r * 0.41, r * 0.38],
      ],
      16,
    );
    m.post(16, 0.98, gold, x + 0.057 * a, h + 0.044, 0, r * 2.104, 0.041, r * 2.052);
  }
  sunburst(m, x + 0.037 * a, 1.201, 0.315, 0.413);
  for (let j = 0; j < 4; j++) {
    const t = j * 0.155;
    m.jewel(light, a * (0.321 + t * 0.494), 1.35 - t * 0.31, 0.223, 0.05, 0.144, 0.082, 0, 0, -0.864 * a);
  }
}
function arboreal(m, p, side) {
  for (let i = 0; i < 5; i++) {
    const b = i * 0.081;
    m.beam(
      i % 2 ? wood : bark,
      0.149,
      [side * (0.262 + b), 1.202, -0.031],
      [side * (0.299 + b), 1.39 + 0.33 * b, 0.021],
      0.23,
      6,
    );
    m.add(
      cluster,
      i % 2 ? 0x73983c : 0x497748,
      side * (0.322 + b),
      1.383 - 0.36 * b,
      -0.055,
      0.32,
      0.264,
      0.49,
    );
    m.beam(
      i % 2 ? 0x719438 : 0x4d7438,
      0.104,
      [side * (0.303 + b), 1.271, 0.206],
      [side * (0.411 + b), 1.08, 0.214],
      0.021,
      5,
    );
  }
}
function serpentCrown(m, curve, face) {
  face(0x174135, 0, 1.484, 0.124, 0.411, 0.346, 0.418);
  for (const a of both)
    for (let i = 0; i < 5; i++) {
      const k = i * 0.083,
        x = 0.174 + k * 0.81,
        y = 1.911 - 0.156 * i,
        z = 0.198 + 0.119 * Math.cos(i);
      curve(
        i % 2 ? 0x397c47 : 0x13614c,
        0.119,
        [
          [a * 0.043, 1.556, 0.089],
          [a * (0.149 + k * 0.471), 1.678 - 0.068 * i, 0.113],
          [a * (0.104 + k), y + 0.034, 0.126],
          [a * x, y, z],
        ],
        0.674,
        11,
      );
      face(0x61a946, a * x, y, z, 0.149, 0.097, 0.178);
      face(0xffe231, a * (x - 0.033), y + 0.021, z + 0.059, 0.023, 0.027, 0.016);
      curve(0xdd2131, 0.01, [
        [a * x, y - 0.017, z + 0.057],
        [a * x, y - 0.03, z + 0.135],
        [a * x, y - 0.019, z + 0.176],
      ]);
      m.jewel(
        gold,
        a * (0.029 + k * 0.413),
        1.496 + 0.137 * k,
        0.346 - 0.163 * k,
        0.077,
        0.162,
        0.097,
        0,
        0,
        -0.336 * a,
      );
    }
  m.jewel(0xadff64, 0, 1.494, 0.386, 0.08, 0.14, 0.061);
}

function heroFeatures(m, p) {
  const id = p.champion;
  const male = [2, 4, 8].includes(id);
  const skin = p.skin;
  const hair = [0x9f3e1e, 0xe2e8da, 0x18101b, 0xe2edff, 0x213999, 0xc62912, 0xffe8c5, 0x311a17, 0xf4f6ff][id];
  const strand = [0xd2602e, 0xb9c7cc, 0x31293d, 0xa4cbe8, 0x43a5ff, 0xff681b, 0xcca776, 0x46201a, 0x92b1bd][
    id
  ];
  const iris =
    id === 13
      ? 0xd4ff45
      : [0x70b4cd, 0x80b34b, 0xe773ff, 0x64ecff, 0xffbf39, 0xff9941, 0xe2ae56, 0xff6a18, 0x6ceaff][id];
  const dark = 0x22151b;
  const face = (...args) => m.painted(tile.wool, cameo, ...args);
  function curve(c, w, points, tip = 0.06, n = 6) {
    // Parallel-transported rings keep locks of hair continuous over bends.
    const spine = new T.CatmullRomCurve3(points.map((a) => vec(...a)));
    const path = spine.getPoints(n);
    const first = path[1].clone().sub(path[0]).normalize();
    let normal = Math.abs(first.z) < 0.9 ? vec(0, 0, 1) : vec(0, 1, 0);
    const vertices = [],
      tex = [],
      indices = [];
    const resolution = 6;
    for (let i = 0; i <= n; i++) {
      const tangent = path[Math.min(i + 1, n)]
        .clone()
        .sub(path[Math.max(0, i - 1)])
        .normalize();
      const binormal = tangent.clone().cross(normal).normalize();
      normal = binormal.clone().cross(tangent).normalize();
      const t = i / n;
      const radius = w * 0.5 * (1 + (tip - 1) * t * t);
      for (let j = 0; j <= resolution; j++) {
        const angle = (2 * pi * j) / resolution;
        const point = path[i]
          .clone()
          .addScaledVector(normal, radius * Math.cos(angle))
          .addScaledVector(binormal, radius * Math.sin(angle));
        vertices.push(point.x, point.y - 1.35, point.z);
        tex.push(0.41 + (0.16 * j) / resolution, 0.26 + t * 0.51);
        const k = i * (resolution + 1) + j;
        if (i && j) indices.push(k - resolution - 2, k - resolution - 1, k, k, k - 1, k - resolution - 2);
      }
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geom.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
    geom.setIndex(indices);
    m.painted(tile.silk, geom, c, 0, 1.35, 0, 1, 1, 1);
  }
  if (id === 0 || id === 10) return royalHelm(m, id === 10, curve, face);
  if ([5, 7, 14, 15].includes(id)) return tusked(m, id, skin, curve, face);
  if (id === 12) return elder(m, curve, face);
  if (id === 19) return boneyard(m, curve, face);
  if (id === 13) serpentCrown(m, curve, face);
  if ([1, 4, 13].includes(id))
    for (const a of both) {
      curve(
        skin,
        0.096,
        [
          [a * 0.133, 1.33, 0.224],
          [a * 0.263, 1.399, 0.21],
          [a * 0.464, 1.563, 0.119],
        ],
        0.012,
        9,
      );
      curve(
        id === 4 ? 0x333989 : 0xcb8473,
        0.031,
        [
          [a * 0.187, 1.337, 0.253],
          [a * 0.308, 1.424, 0.221],
          [a * 0.428, 1.521, 0.144],
        ],
        0.024,
      );
      m.jewel(gold, a * 0.281, 1.349, 0.202, 0.031, 0.116, 0.027);
      if (id !== 13)
        for (let i = 0; i < 5; i++)
          curve(
            i % 2 ? hair : strand,
            0.061,
            [
              [a * 0.174, 1.435, 0.195 - i * 0.048],
              [a * 0.211, 1.252, 0.218 - i * 0.058],
              [a * (0.273 + i * 0.009), 1.104, 0.295 - i * 0.061],
              [a * (0.199 + i * 0.032), 0.851 + i * 0.03, 0.302 - i * 0.077],
            ],
            0.045,
            12,
          );
    }
  const from = m.positions.length;
  contour(
    m,
    tile.wool,
    skin,
    [
      [1.187, 0, 0.217, male ? 0.086 : 0.047, 0.077],
      [1.211, 0, 0.201, male ? 0.121 : 0.078, 0.114],
      [1.256, 0, 0.196, male ? 0.149 : 0.123, 0.129],
      [1.314, 0, 0.182, male ? 0.172 : 0.146, 0.151],
      [1.352, 0, 0.177, male ? 0.182 : 0.159, 0.166],
      [1.389, 0, 0.161, male ? 0.177 : 0.155, 0.168],
      [1.418, 0, 0.167, male ? 0.181 : 0.164, 0.18],
      [1.46, 0, 0.159, male ? 0.181 : 0.164, 0.191],
      [1.54, 0, 0.12, 0.154, 0.167],
      [1.61, 0, 0.121, 0.111, 0.11],
    ],
    28,
  );
  m.skinRange = [from / 3, m.positions.length / 3];
  if (id !== 2) {
    // Narrow bridge and lips share the face's centerline.
    contour(
      m,
      tile.wool,
      skin,
      [
        [1.297, 0, 0.346, 0.017, 0.013],
        [1.305, 0, 0.352, 0.029, 0.026],
        [1.319, 0, 0.355, 0.028, 0.038],
        [1.342, 0, 0.344, 0.021, 0.029],
        [1.414, 0, 0.328, 0.019, 0.017],
      ],
      12,
    );
    if (!male) {
      face(male ? 0x733932 : 0xb65354, 0, 1.249, 0.328, 0.111, 0.024, 0.025);
      face(0x5c2425, 0, 1.259, 0.333, 0.111, 0.008, 0.021);
    }
    for (const a of both) {
      face(skin, a * 0.024, 1.315, 0.349, 0.038, 0.029, 0.042);
      face(0x673123, a * 0.023, 1.305, 0.359, 0.016, 0.008, 0.009);
      face(0x903b43, 0.021 * a, 1.266, 0.329, 0.063, 0.013, 0.021, 0, 0, -a * 0.098);
      // Deep sockets, raised outer corners and separate irises.
      if (id !== 4) {
        const cosmic = [3, 8, 13].includes(id);
        const slope = male ? 0.24 : 0.158;
        face(dark, a * 0.073, 1.383, 0.316, 0.095, 0.035, 0.041, 0, a * 0.285, slope * a);
        face(cosmic ? iris : ivory, a * 0.073, 1.38, 0.325, 0.076, 0.022, 0.033, 0, a * 0.285, a * slope);
        face(iris, a * 0.073, 1.38, 0.341, 0.029, 0.024, 0.011);
        if (!cosmic) face(ink, a * 0.073, 1.38, 0.345, 0.018, 0.02, 0.009);
        face(0xfffeee, a * 0.073 - 0.005, 1.386, 0.35, 0.008, 0.008, 0.007);
        curve(
          male ? (id === 8 ? 0x635557 : 0x5b2618) : 0x42221d,
          male ? 0.031 : 0.016,
          [
            [0.025 * a, 1.405, 0.352],
            [0.097 * a, 1.423, 0.325],
            [0.141 * a, 1.417, 0.28],
          ],
          0.26,
        );
        curve(
          dark,
          0.009,
          [
            [a * 0.025, 1.38, 0.348],
            [a * 0.071, 1.397, 0.333],
            [a * 0.126, 1.396, 0.294],
          ],
          0.35,
        );
      }
    }
  }
  // Compress skin UVs to the softer center of the cloth swatch, leaving
  // the full scale of wear for metal masks, hair and fabric.
  for (let i = (from / 3) * 2; i < m.uvs.length; i += 2) {
    m.uvs[i] = 0.875 + (m.uvs[i] - 0.875) * 0.06;
    m.uvs[i + 1] = 0.25 + (m.uvs[i + 1] - 0.25) * 0.06;
  }
  if (id === 4) {
    face(0x5b382b, 0, 1.252, 0.328, 0.108, 0.009, 0.017);
    for (const a of both) {
      curve(
        0x361e16,
        0.019,
        [
          [0.012 * a, 1.279, 0.359],
          [0.065 * a, 1.277, 0.344],
          [0.108 * a, 1.243, 0.299],
        ],
        0.23,
      );
      for (let j = 1; j < 5; j++) {
        const x = 0.023 * j;
        curve(hair, 0.019, [
          [a * x, 1.227, 0.315 - 0.4 * x],
          [a * x, 1.196, 0.307 - 0.44 * x],
          [a * x * 0.7, 1.16, 0.286 - 0.4 * x],
        ]);
      }
    }
  }
  if (id === 8) {
    for (let i = -4; i <= 4; i++) {
      const x = 0.034 * i;
      const t = Math.abs(i) / 4;

      curve(
        i % 3 === 1 ? strand : hair,
        0.094,
        [
          [x, 1.27 + 0.039 * t, 0.308 - 0.09 * t * t],
          [x * 1.05, 1.185 + 0.057 * t, 0.384 - 0.088 * t * t],
          [x * 0.93 + 0.018, 1.065 + 0.096 * t, 0.413 - 0.08 * t * t],
          [
            x * 0.83 + 0.022 * Math.sin(2 * i),
            (id === 8 ? 0.823 : 0.963) + 0.186 * t + 0.027 * Math.sin(i),
            0.437 - 0.095 * t * t,
          ],
        ],
        0.026,
        8,
      );
      curve(strand, 0.008, [
        [x, 1.228 + 0.059 * t, 0.398 - 0.093 * t * t],
        [x + 0.019, 1.123 + 0.073 * t, 0.446 - 0.083 * t * t],
        [x * 0.93, 1.006 + 0.101 * t, 0.447 - 0.086 * t * t],
      ]);
    }
    for (const a of both) {
      curve(
        hair,
        0.073,
        [
          [a * 0.009, 1.29, 0.367],
          [0.073 * a, 1.278, 0.366],
          [a * 0.149, 1.205, 0.333],
        ],
        0.25,
        8,
      );
      curve(strand, 0.011, [
        [a * 0.008, 1.298, 0.395],
        [0.067 * a, 1.288, 0.395],
        [a * 0.142, 1.226, 0.35],
      ]);
    }
  }
  if (id === 1 || id === 2 || id === 4) {
    const robe = id === 1 ? 0x126252 : id === 2 ? 0x48205c : 0x192c4c;
    const trim = id === 2 ? 0xd7a3ee : light;
    contour(
      m,
      tile.silk,
      robe,
      [
        [1.141, 0, -0.087, 0.301, 0.278],
        [1.416, 0, -0.036, 0.25, 0.299],
        [1.57, 0, 0.017, 0.234, 0.301],
        [1.671, 0, 0.011, 0.159, 0.253],
        [1.743, 0, -0.199, 0.061, 0.15],
        [1.758, 0, -0.318, 0.009, 0.015],
      ],
      15,
    );
    for (const a of both) {
      const lip = [
        [0, 1.548, 0.4],
        [a * 0.124, 1.529, 0.389],
        [a * 0.212, 1.449, 0.301],
        [a * 0.227, 1.284, 0.193],
        [a * 0.281, 1.173, 0.184],
      ];
      const back = [
        [0, 1.711, -0.011],
        [a * 0.134, 1.664, 0.024],
        [a * 0.236, 1.56, 0.031],
        [a * 0.253, 1.34, 0.008],
        [a * 0.32, 1.17, 0.007],
      ];
      for (let i = 0; i < 4; i++) panel(m, tile.silk, robe, lip[i], lip[i + 1], back[i + 1], back[i]);
      curve(robe, 0.078, lip, 0.694, 12);
      curve(
        trim,
        0.016,
        lip.map(([x, y, z]) => [x, y + 0.014, z + 0.038]),
        0.6,
        13,
      );
      for (let i = 0; i < 4; i++) {
        const k = i * 0.033;
        m.jewel(
          trim,
          a * (0.05 + k),
          1.601 - 0.5 * k,
          0.435 - k * 0.515,
          0.022,
          0.055,
          0.018,
          0,
          0,
          a * 0.68,
        );
      }
      if (id === 1) {
        for (let j = 0; j < 3; j++) {
          const d = j * 0.032;
          curve(
            j === 1 ? strand : hair,
            0.067,
            [
              [a * 0.046, 1.517, 0.341 - d],
              [a * 0.136, 1.457, 0.301 - d],
              [a * (0.151 + d), 1.296, 0.291 - d],
              [a * (0.178 + d), 1.173, 0.326 - d],
              [a * (0.147 + d), 0.986, 0.322 - d],
            ],
            0.08,
            13,
          );
          curve(
            0x603727,
            0.016,
            [
              [a * 0.045, 1.524, 0.355],
              [a * 0.13, 1.455, 0.326],
              [a * 0.131, 1.315, 0.338],
              [a * 0.178, 1.248, 0.375],
            ],
            0.06,
            11,
          );
        }
        m.beam(skin, 0.083, [a * 0.15, 1.362, 0.143], [a * 0.349, 1.517, 0.025], 0.043, 7);
      }
    }
    if (id === 1) return;
    const raven = id === 4;
    for (const a of both) {
      const edge = raven ? gold : 0x998ca1,
        shine = raven ? light : 0xdbbceb;
      const tip = [0, raven ? 1.301 : 1.165, 0.457],
        ridge = [0, 1.519, 0.413],
        temple = [a * 0.177, 1.456, 0.32],
        jaw = [a * 0.157, raven ? 1.366 : 1.297, 0.337];
      panel(m, tile.metal, edge, ridge, temple, jaw, tip);
      curve(shine, 0.018, [tip, [a * 0.059, raven ? 1.337 : 1.276, 0.414], jaw], 0.43);
      curve(
        ink,
        0.044,
        [
          [a * 0.026, 1.386, 0.421],
          [a * 0.086, 1.413, 0.385],
          [a * 0.158, 1.442, 0.348],
        ],
        0.64,
      );
      face(iris, a * 0.081, 1.413, 0.405, 0.132, 0.027, 0.018, 0, a * 0.56, a * 0.39);
      face(0xfdf7ff, a * 0.085, 1.413, 0.416, 0.083, 0.011, 0.012, 0, a * 0.56, a * 0.39);
      curve(
        shine,
        0.018,
        [
          [a * 0.018, 1.409, 0.428],
          [a * 0.078, 1.447, 0.387],
          [a * 0.177, 1.503, 0.323],
        ],
        0.29,
      );
      if (raven)
        for (let j = 0; j < 4; j++)
          m.beam(
            j % 2 ? light : gold,
            0.048,
            [a * 0.123, 1.428 - j * 0.015, 0.36],
            [a * (0.284 + 0.041 * j), 1.591 - j * 0.058, 0.215],
            0.03,
            6,
          );
      else
        for (let j = 0; j < 3; j++)
          curve(0x524660, 0.012, [
            [a * (0.028 + j * 0.024), 1.321 + j * 0.013, 0.431 - j * 0.014],
            [a * (0.038 + j * 0.029), 1.353 + j * 0.009, 0.42 - j * 0.019],
            [a * 0.158, 1.407 - j * 0.014, 0.348],
          ]);
      if (a > 0) m.beam(shine, 0.027, ridge, tip, 0.36, 7);
      if (!raven) {
        curve(shine, 0.012, [
          [a * 0.012, 1.413, 0.424],
          [a * 0.052, 1.485, 0.399],
          [a * 0.16, 1.496, 0.328],
        ]);
        curve(0x4e405a, 0.01, [
          [a * 0.017, 1.439, 0.418],
          [a * 0.06, 1.491, 0.392],
          [a * 0.137, 1.512, 0.34],
        ]);
      }
    }
    return;
  }
  if (id === 13) return;
  championHead(m, id);
  if (id === 8)
    for (const a of both) {
      curve(
        id === 8 ? silver : gold,
        0.024,
        [
          [a * 0.157, 1.468, 0.356],
          [a * 0.194, 1.432, 0.296],
          [a * 0.172, 1.251, 0.305],
        ],
        0.033,
        8,
      );
    }
  if (id === 3 || id === 6) {
    for (const a of both) {
      for (let i = 0; i < 3; i++) {
        const d = i * 0.034;
        curve(
          i === 2 ? strand : hair,
          0.055,
          [
            [a * 0.042, 1.541, 0.29 - d],
            [a * 0.151, 1.499, 0.297 - d],
            [a * (0.158 + d), 1.311, 0.265 - d],
            [a * (0.169 + d), 1.209, 0.31 - d],
            [a * (0.24 + d), 1.007, 0.356 - d],
          ],
          0.1,
          11,
        );
      }
      if (id === 3) {
        for (let j = 0; j < 8; j++) {
          const y = 1.239 - 0.046 * j,
            x = 0.181 + j * 0.017;
          face(j % 2 ? hair : strand, a * x, y, 0.306, 0.085, 0.091, 0.073, 0, 0, a * (j % 2 ? 0.6 : -0.6));
        }
      }
      m.jewel(gold, a * 0.177, 1.253, 0.334, 0.03, 0.061, 0.032);
      m.jewel(id === 3 ? glacier : light, a * 0.177, 1.194, 0.344, 0.043, 0.076, 0.043);
    }
  }
}

function portrait(m, p, hero, worker, archer, mage, knight, ward, ash, tint) {
  if (hero) return heroFeatures(m, p);
  if (ash) {
    ashMask(m, p, worker, !archer && !worker);
    return;
  }
  const beard = p.race === 3 ? frost : knight ? 0x9d3d20 : 0x6c4130;
  const open = knight || worker || archer;
  const base = mage && p.champion !== 3 && p.champion !== 6 ? ink : p.skin;
  contour(
    m,
    tile.wool,
    base,
    [
      [1.185, 0, 0.199, 0.108, 0.117],
      [1.287, 0, 0.192, 0.148, 0.16],
      [1.407, 0, 0.178, 0.165, 0.17],
      [1.545, 0, 0.134, 0.161, 0.146],
      [1.637, 0, 0.105, 0.088, 0.093],
    ],
    12,
  );
  for (const a of both) {
    m.beam(bark, 0.038, [a * 0.021, 1.401, 0.346], [a * 0.133, 1.43, 0.3], 1.22);
    m.rock(ink, a * 0.071, 1.38, 0.336, 0.072, 0.038, 0.039);
    m.jewel(
      p.champion === 3 ? glacier : mage ? 0xe986ff : light,
      a * 0.068,
      1.382,
      0.351,
      0.044,
      0.023,
      0.037,
    );
  }
  m.jewel(base, 0, 1.337, 0.35, 0.063, 0.11, 0.078, -0.21);
  if (p.champion >= 3) return championHead(m, p.champion);
  if (mage || archer) {
    const hood = mage ? tint : hero ? 0x1b685a : p.race >= 3 ? p.tile : p.shade;
    contour(m, tile.silk, hood, [
      [1.203, 0, 0.011, 0.282, 0.231],
      [1.427, 0, 0.024, 0.201, 0.235],
      [1.53, 0, 0.056, 0.199, 0.266],
      [1.636, 0, 0.054, 0.174, 0.232],
      [1.701, 0, -0.121, 0.073, 0.144],
      [1.76, 0, -0.238, 0.018, 0.029],
    ]);
    m.beam(hood, 0.185, [0, 1.547, 0.208], [0, 1.491, 0.338], 0.36);
    for (const a of both) {
      m.beam(hood, 0.137, [a * 0.15, 1.496, 0.224], [a * 0.183, 1.142, 0.152], 1.039, 7);
      m.beam(hero ? gold : seam, 0.029, [a * 0.147, 1.523, 0.275], [a * 0.191, 1.146, 0.207]);
      m.beam(hero ? gold : seam, 0.028, [a * 0.151, 1.529, 0.28], [0, 1.485, 0.373]);
      if (!mage) {
        m.painted(
          tile.wool,
          cluster,
          beard,
          a * 0.144,
          1.194,
          0.258,
          0.088,
          0.495,
          0.111,
          -0.123,
          0,
          0.097 * a,
        );
        m.beam(seam, 0.044, [a * 0.151, 1.533, 0.264], [a * 0.039, 1.683, -0.018], 0.33);
        m.painted(
          tile.wool,
          cluster,
          0x956b4d,
          a * 0.15,
          1.234,
          0.215,
          0.084,
          0.481,
          0.097,
          -0.19,
          0.02,
          -0.102 * a,
        );
      }
    }
    if (mage) {
      m.jewel(ironPlate, 0, 1.283, 0.355, 0.291, 0.331, 0.146);
      m.jewel(brass, 0, 1.347, 0.399, 0.085, 0.369, 0.068);
      m.jewel(0xf7a6fb, 0, 1.482, 0.405, 0.089, 0.127, 0.057);
    }
    return;
  }
  if (worker || knight) {
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.039,
        d = 0.401 - 0.011 * i * i;
      m.painted(
        tile.wool,
        cluster,
        i % 2 ? beard : knight ? 0xcc6233 : 0x956c49,
        x,
        1.18 + 0.011 * i * i,
        d - 0.069,
        0.088,
        (knight ? 0.461 : 0.301) - i * i * 0.016,
        0.124,
        -0.218,
        0.03,
        i * 0.078,
      );
      if (knight)
        m.painted(
          tile.wool,
          cluster,
          i % 2 ? beard : 0xb55626,
          x * 1.21,
          1.563 - 0.011 * i * i,
          0.036,
          0.138,
          0.266,
          0.453,
          -0.127,
          0,
          -i * 0.11,
        );
    }
    for (const a of both) {
      m.painted(tile.wool, cluster, beard, a * 0.067, 1.288, 0.346, 0.212, 0.081, 0.077, 0, 0, -0.467 * a);
      m.beam(0xc97936, 0.109, [a * 0.15, 1.449, 0.205], [a * 0.123, 1.161, 0.286], 0.71, 7);
      m.rock(brass, a * 0.115, 1.115, 0.348, 0.061, 0.072, 0.062);
    }
    if (knight) {
      m.post(11, 0.961, brass, 0, 1.483, 0.134, 0.406, 0.055, 0.444);
      m.jewel(p.trim, 0, 1.499, 0.36, 0.095, 0.163, 0.048);
      return;
    }
  }
  contour(
    m,
    tile.metal,
    worker ? 0x756760 : ironPlate,
    [
      [1.425, 0, 0.134, 0.219, 0.238],
      [1.528, 0, 0.119, 0.207, 0.214],
      [1.602, 0, 0.107, 0.144, 0.164],
      [1.659, 0, 0.068, 0.044, 0.098],
    ],
    12,
  );
  m.post(12, 0.88, worker ? hide : brass, 0, 1.45, 0.141, 0.456, 0.061, 0.487);
  if (!open) {
    m.post(10, 0.83, ink, 0, 1.357, 0.152, 0.373, 0.204, 0.367);
    m.beam(steel, 0.071, [0, 1.651, 0.034], [0, 1.331, 0.381], 0.54, 6);
    for (const a of both) {
      m.jewel(steel, a * 0.136, 1.352, 0.275, 0.117, 0.351, 0.155, -0.16, 0, 0.09 * a);
      m.jewel(light, a * 0.077, 1.391, 0.35, 0.13, 0.027, 0.021, 0, 0, a * 0.151);
    }
  }
  if (worker) {
    m.beam(p.cloth, 0.073, [-0.117, 1.513, 0.289], [0.106, 1.531, 0.292]);
    m.rock(brass, 0, 1.51, 0.332, 0.128, 0.126, 0.118);
    m.jewel(light, 0, 1.518, 0.388, 0.092, 0.095, 0.036);
  } else if (!ward) {
    for (let i = -1; i <= 1; i++) {
      const peak = [i * 0.051, 1.847 - i * i * 0.042, -0.183];
      m.beam(p.cloth, 0.104, [0.038 * i, 1.636, 0.074], peak, 0.75, 7);
      m.beam(p.tile, 0.081, peak, [i * 0.066 + 0.126, 1.59, -0.523], 0.016, 6);
    }
  }
}

function shield(m, p, ash) {
  const x = -0.534;
  contour(
    m,
    tile.metal,
    ash ? 0x563126 : ironPlate,
    [
      [0.284, x, 0.491, 0.049, 0.024],
      [0.468, x, 0.503, 0.212, 0.062],
      [0.826, x, 0.591, 0.294, 0.107],
      [1.008, x, 0.623, 0.311, 0.107],
      [1.104, x, 0.639, 0.204, 0.06],
      [1.181, x, 0.66, 0.042, 0.031],
    ],
    8,
  );
  for (const a of both) {
    const knee = [x + a * 0.203, 0.487, 0.509],
      corner = [x + a * 0.292, 0.993, 0.637];
    m.beam(ash ? steel : brass, 0.078, [x, 0.279, 0.492], knee, 0.81, 5);
    m.beam(ash ? steel : brass, 0.065, knee, corner, 0.86, 5);
    m.beam(ash ? ironPlate : brass, 0.083, corner, [x, 1.191, 0.653], 0.88, 6);
    m.beam(p.cloth, 0.149, [x + a * 0.139, 0.984, 0.695], [x + a * 0.028, 0.457, 0.577], 0.24);
    m.beam(ash ? ivory : seam, 0.063, [x + a * 0.191, 0.964, 0.712], [x, 0.771, 0.71], 0.61);
    if (ash) m.beam(ivory, 0.112, [x + a * 0.241, 0.975, 0.664], [x + a * 0.361, 1.142, 0.853], 0.01);
    for (let i = 0; i < 4; i++)
      m.rock(seam, x + a * (0.224 + 0.017 * i), 0.569 + i * 0.125, 0.584 + i * 0.039, 0.043, 0.059, 0.073);
  }
  m.jewel(brass, x, 0.802, 0.702, 0.244, 0.331, 0.092);
  m.jewel(p.trim, x, 0.805, 0.736, 0.152, 0.237, 0.068);
}

function blade(m, ash) {
  m.beam(hide, 0.086, [0.452, 0.525, 0.217], [0.59, 0.944, 0.527]);
  m.beam(brass, 0.109, [0.361, 0.935, 0.581], [0.828, 0.959, 0.363], 0.54);
  const main = [
    [0.93, 0.581, 0.532, 0.075, 0.038],
    [1.199, 0.687, 0.723, 0.114, 0.041],
    [1.564, 0.827, 1.029, 0.119, 0.046],
    [1.781, ash ? 0.987 : 0.905, 1.188, ash ? 0.153 : 0.069, 0.039],
    [1.981, ash ? 1.125 : 0.949, 1.342, 0.007, 0.009],
  ];
  contour(m, tile.metal, ash ? 0x787977 : frost, main, 6);
  const edge = ([y, x, z, r]) => [x - r * 0.817, y, z + 0.04];
  for (let i = 1; i < main.length; i++) m.beam(silver, 0.039, edge(main[i - 1]), edge(main[i]), 0.79);
  m.rock(ironPlate, 0.47, 0.487, 0.184, 0.147, 0.159, 0.152);
}

function pick(m, ash) {
  // The mattock heads sweep across the shaft. One end chips, the other digs.
  m.beam(wood, 0.094, [0.362, 0.469, 0.081], [0.808, 1.31, 0.728], 0.814, 7);
  m.beam(hide, 0.102, [0.392, 0.568, 0.139], [0.466, 0.699, 0.256], 0.89, 7);
  m.beam(ironPlate, 0.161, [0.806, 1.264, 0.715], [1.094, 1.273, 0.539], 1.12);
  m.beam(ironPlate, 0.123, [0.804, 1.27, 0.716], [0.538, 1.203, 0.906], 0.637, 6);
  m.beam(frost, 0.08, [0.538, 1.203, 0.906], [0.414, 1.076, 1.055], 0);
  m.beam(steel, 0.169, [1.064, 1.271, 0.563], [1.198, 1.163, 0.477], ash ? 1.39 : 0.49);
  m.beam(brass, 0.124, [0.737, 1.117, 0.588], [0.782, 1.217, 0.679], 0.98, 7);
}

// Held tools rotate about the grip independently from the forearm.
function workTools(hand, pivot, ash) {
  const pickaxe = new Sculpt(),
    axe = new Sculpt(),
    mallet = new Sculpt();
  pick(pickaxe, ash);
  axe.beam(wood, 0.096, [0.438, 0.54, 0.201], [0.671, 1.415, 0.827], 0.88, 7);
  axe.beam(ironPlate, 0.19, [0.611, 1.474, 0.647], [0.712, 1.242, 1.033], 1.56, 6);
  axe.beam(frost, 0.105, [0.652, 1.087, 0.919], [0.748, 1.338, 1.147], 0.61, 5);
  axe.beam(brass, 0.12, [0.589, 1.119, 0.612], [0.626, 1.235, 0.703], 1, 6);
  mallet.beam(wood, 0.103, [0.449, 0.599, 0.265], [0.613, 1.17, 0.637], 0.82, 7);
  mallet.beam(ironPlate, 0.192, [0.585, 1.316, 0.441], [0.641, 1.032, 0.811]);
  mallet.beam(steel, 0.217, [0.634, 1.068, 0.755], [0.651, 1.01, 0.846]);
  mallet.beam(brass, 0.211, [0.606, 1.194, 0.596], [0.619, 1.137, 0.669]);
  for (const tool of [pickaxe, axe, mallet]) {
    const mesh = tool.finish(...pivot.wrist);
    mesh.position.sub(vec(...pivot.elbow));
    mesh.visible = tool === pickaxe;
    hand.add(mesh);
  }
}

function carryPacks(frame) {
  const sack = new Sculpt(),
    timber = new Sculpt();
  contour(sack, tile.wool, 0xd3943b, [
    [-0.34, 0, 0, 0.22, 0.14],
    [-0.23, 0, -0.062, 0.37, 0.253],
    [0.07, -0.03, -0.062, 0.354, 0.24],
    [0.26, -0.07, 0, 0.18, 0.137],
    [0.345, -0.075, -0.031, 0.225, 0.182],
  ]);
  sack.post(10, 0.97, hide, -0.07, 0.254, 0, 0.418, 0.067, 0.315);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    sack.post(
      7,
      1,
      0xffd43b,
      -0.075 + Math.cos(a) * 0.12,
      0.347 + i * 0.007,
      Math.sin(a) * 0.091 - 0.031,
      0.137,
      0.059,
      0.139,
      0.2 * a,
    );
  }
  for (let i = 0; i < 3; i++) {
    const y = i === 2 ? 0.139 : -0.101,
      z = i === 2 ? -0.125 : i * 0.253 - 0.25;
    const l = 0.69 - 0.066 * i;
    timber.beam(i === 1 ? wood : 0x844525, 0.293, [-l, y, z], [l, y, z], 0.942, 9);
    for (const a of both) {
      timber.beam(plank, 0.235, [a * l, y, z], [a * (l + 0.016), y, z], 1, 9);
      timber.beam(wood, 0.1, [a * l, y, z], [a * (l + 0.018), y, z], 1, 9);
    }
  }
  for (const a of both) timber.post(9, 1, light, a * 0.309, -0.023, -0.125, 0.603, 0.084, 0.597, 0, 0, 1.571);
  const coins = sack.finish(),
    logs = timber.finish();
  coins.position.set(-0.041, 0.473, -0.382);
  logs.position.set(0, 0.533, -0.377);
  coins.visible = logs.visible = false;
  frame.add(coins, logs);
}

function bow(hand, torso, pivot, p, thorn, hero) {
  const m = new Sculpt();
  const tipColor = p.champion === 4 ? gold : thorn ? 0xa8da53 : hero ? 0xf0cd81 : seam;
  for (const a of both) {
    const joint = [-0.559 + a * 0.177, 0.827 + 0.498 * a, 0.929 - 0.029 * a];
    const tip = [-0.558 + a * 0.383, 0.815 + 0.861 * a, 0.574];
    m.beam(hide, 0.088, [-0.521, 0.826, 1.03], joint, 1.036, 6);
    m.beam(tipColor, 0.094, joint, tip, 0.224, 6);

    if (hero && p.champion === 1) {
      m.beam(0x356c3c, 0.125, joint, [tip[0] - 0.046, tip[1], tip[2] + 0.104], 0.022, 6);
      m.jewel(0x9ed848, ...joint, 0.142, 0.253, 0.17, 0, 0, -0.34);
      m.beam(light, 0.052, tip, [tip[0] + 0.079, tip[1] + 0.097 * a, tip[2] + 0.112], 0.017);
    }
    if (p.champion === 4) {
      m.beam(gold, 0.079, joint, [tip[0] - 0.23, 0.815 + 0.743 * a, 0.455], 0.06);
      m.jewel(0x75baff, ...joint, 0.196, 0.256, 0.205);
      m.beam(0xe2bb76, 0.071, tip, [tip[0] + 0.049, tip[1] + a * 0.19, 0.441], 0.011);
    }
    if (thorn) {
      m.jewel(0x5cc64a, -0.552 + a * 0.192, 0.825 + 0.616 * a, 0.881, 0.217, 0.489, 0.226, -0.27, 0, -0.438);
      torso.jewel(tipColor, a * 0.186, 1.57, 0.057, 0.117, 0.46, 0.18, -0.457, 0, -a * 0.762);
    }
    torso.beam(hide, 0.064, [0.024, 1.018, -0.32], [0.34 + a * 0.124, 1.636, -0.491]);
    torso.jewel(tipColor, 0.326 + a * 0.117, 1.589, -0.484, 0.084, 0.21, 0.097, -0.29, 0, -0.25);
  }
  torso.beam(wood, 0.191, [-0.154, 0.712, -0.326], [0.283, 1.42, -0.391], 1.53, 8);
  torso.beam(p.cloth, 0.305, [0.198, 1.289, -0.395], [0.259, 1.386, -0.395], 1.017, 8);
  const grip = [-0.521, 0.826, 1.03];
  const stave = m.finish(...grip);
  stave.position.copy(vec(...pivot.wrist)).sub(vec(...pivot.elbow));
  hand.add(stave);
  for (const a of both) {
    const line = new Sculpt();
    line.beam(ivory, 0.015, [0, 0, 0], [0, 1, 0]);
    const string = line.finish();
    string.position.set(-0.037 + a * 0.383, -0.011 + a * 0.861, -0.456);
    string.castShadow = false;
    stave.add(string);
  }
  const shaft = new Sculpt();
  shaft.beam(ivory, 0.036, [0, 0, 0], [0, 0, 1.14]);
  shaft.jewel(thorn ? tipColor : steel, 0, 0, 1.162, 0.112, 0.307, 0.124, pi / 2);
  const arrow = shaft.finish();
  arrow.visible = false;
  stave.add(arrow);
}
function sunMace(m, arm, p) {
  // A crown of rays around an open halo leaves the team color visible above.
  m.post(8, 0.6, p.cloth, 0, 1.69, 0, 0.62, 0.24, 0.62);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    const x = Math.sin(a),
      z = Math.cos(a);
    m.box(light, x * 0.45, 1.92, z * 0.45, 0.25, 0.063, 0.072, 0, a);
    if (i % 2 === 0) m.jewel(gold, x * 0.51, 1.93, z * 0.51, 0.13, 0.12, 0.33, 0, a);
  }
  for (const a of both) {
    m.jewel(silver, a * 0.49, 1.29, -0.15, 0.32, 0.67, 0.34, -0.46, 0, -a * 0.63);
    m.jewel(gold, a * 0.57, 1.13, -0.14, 0.23, 0.51, 0.25, -0.46, 0, -a * 0.89);
  }
  arm.beam(brass, 0.105, [0.43, 0.32, 0.25], [0.7, 1.54, 0.69]);
  arm.rock(light, 0.7, 1.52, 0.69, 0.48, 0.48, 0.48);
  for (const a of both) {
    arm.jewel(gold, 0.7, 1.52, 0.69, 0.27, 0.85, 0.21, 0, 0, a * 0.88);
    arm.jewel(gold, 0.7, 1.52, 0.69, 0.23, 0.81, 0.25, a * 0.88);
  }
  arm.jewel(silver, 0.7, 1.54, 0.69, 0.28, 0.86, 0.29);
}

function cleaver(arm, side) {
  const x = 0.66 * side;
  arm.beam(bark, 0.12, [0.43 * side, 0.42, 0.19], [x, 1.29, 0.78]);
  arm.rock(0xff6d13, x, 1.25, 0.75, 0.29, 0.31, 0.33);
  // Flared, bevelled axe blade tilted outwards to read at camera height.
  arm.post(4, 2.3, ink, x + 0.14 * side, 1.24, 0.87, 0.29, 0.43, 0.094, 0.46, -0.71 * side, -pi * 0.5 * side);
  arm.box(0xff792e, x + 0.285 * side, 1.23, 0.99, 0.107, 0.69, 0.244, 0.46, -0.71 * side);
  arm.box(ivory, x + 0.35 * side, 1.205, 1.05, 0.12, 0.75, 0.18, 0.46, -0.71 * side);
  arm.jewel(steel, x - 0.12 * side, 1.34, 0.64, 0.31, 0.24, 0.3);
}

function sunWings(frame) {
  for (const a of both) {
    const wing = new Sculpt();
    for (let j = 0; j < 8; j++) {
      const shoulder = [a * 0.199, 1.126, -0.226];
      const mid = [a * (0.654 - 0.038 * j), 1.57 - 0.089 * j, -0.481];
      const tip = [a * (1.04 - 0.029 * j), 1.962 - 0.179 * j, -0.82 - 0.061 * j];
      wing.beam(gold, 0.169, shoulder, mid, 0.91, 5);
      wing.beam(j % 2 ? light : ivory, 0.211, mid, tip, 0.017, 5);
      wing.beam(sun, 0.042, [mid[0], mid[1] + 0.04, mid[2] + 0.066], tip, 0.123);
    }
    frame.add(wing.finish(a * 0.199, 1.126, -0.226));
  }
}

function iceAxe(m) {
  m.beam(ironPlate, 0.135, [0.399, 0.327, 0.139], [0.785, 1.733, 0.93], 0.786, 7);
  m.jewel(steel, 0.712, 1.393, 0.72, 0.533, 0.795, 0.521, 0.447, 0, -0.185);
  prismatic(m, 0.782, 1.77, 0.941, 0.648, -0.17);
  for (const a of both) {
    const at = (r, t) => [0.71 + a * r + 0.121 * t, 1.397 + t * 0.413, 0.72 + 0.233 * t];
    for (let j = -3; j <= 3; j++) {
      const t = j / 3;
      const rx = 0.619 - 0.146 * t * t;
      m.beam(0x3c7293, 0.166, at(0.07, 0.39 * t), at(rx, t), 1.123);
      m.beam(glacier, 0.167, at(rx - 0.18, t), at(rx + 0.131, t * 1.374), 0.164);
    }
    m.jewel(glacier, 0.708 + a * 0.228, 1.429, 0.917, 0.143, 0.274, 0.109, 0.255, 0, -a * 0.206);
  }
}

function moonBlade(m) {
  m.beam(ink, 0.102, [0.433, 0.481, 0.157], [0.589, 0.947, 0.536], 0.854, 7);
  m.beam(steel, 0.124, [0.349, 0.953, 0.59], [0.822, 0.955, 0.389], 0.53);
  const at = (t, w) => [
    0.579 + 0.734 * t - 0.36 * t * t + w,
    0.947 + t * 1.025,
    0.524 + 0.846 * t - 0.21 * w,
  ];
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    const w = 0.14 * Math.sin(pi * (t * 0.72 + 0.28));
    m.beam(dusk, w * 1.38, at(t, 0), at(t + 0.125, 0), i === 7 ? 0.021 : 1);
    m.beam(violet, 0.061, at(t, -w * 0.694), at(t + 0.125, -w * 0.648), 0.91);
    if (i < 6) m.beam(0x995aca, 0.093, at(t, w * 0.121), at(t + 0.014, w * 1.82), 0.077);
  }
  m.jewel(violet, 0.555, 0.943, 0.591, 0.142, 0.283, 0.103);
}

// A folded fan of fabric hangs from the collar. The shared seams leave no
// gaps when the cape swings wide, even when viewed from behind the unit.
function heroCape(p, tint, trim) {
  const m = new Sculpt();
  const torn = [2, 5, 7, 14, 19].includes(p.champion);
  const cut = p.champion === 10 || p.champion === 6;
  const seamAt = (i) => {
    const u = (i - 6) / 6;
    const depth = i % 2 ? 0.061 : -0.031;
    const hem = 0.038 + (cut ? 0.048 : 0.15) * u * u + (torn && i % 2 ? 0.204 : 0);
    return [
      [u * 0.32, 1.22, -0.167 + depth * 0.4],
      [u * 0.472 - 0.026, 0.79, -0.437 + depth + 0.104 * u * u],
      [u * 0.648 - 0.123, hem, -0.751 + depth + 0.222 * u * u],
    ];
  };
  for (let i = 0; i < 12; i++) {
    const [a, b, c] = seamAt(i),
      [d, e, f] = seamAt(i + 1);
    const color = i === 0 || i === 11 ? p.cloth : i === 1 || i === 10 ? p.shade : tint;
    panel(m, tile.silk, color, a, b, e, d);
    panel(m, tile.silk, color, b, c, f, e);
    if (!torn) m.beam(trim, 0.019, c, f);
    if (i === 1 || i === 11) {
      m.beam(trim, 0.022, a, b);
      m.beam(trim, 0.022, b, c);
    }
  }
  const mesh = m.finish(0, 1.22, -0.167);
  mesh.name = 'drape';
  return mesh;
}

// The inlay and edge color repeat at the shoulder, hand and collar so the
// faction emblem can stay visible even when equipment covers the chest.
function heroRegalia(torso, face, main, off, p, tint) {
  const id = p.champion;
  const ice = [3, 8, 15].includes(id),
    sylvan = [1, 4, 13].includes(id);
  const cinder = [5, 7, 14].includes(id),
    dusk = id === 2 || id === 19;
  const trim = ice ? frost : dusk ? 0xd9bedd : cinder ? 0xc57940 : light;
  const core = ice
    ? glacier
    : cinder
      ? ember
      : id === 4 || id === 0 || id === 10 || id === 19
        ? 0x63eaff
        : dusk
          ? 0xe674ff
          : sylvan
            ? 0xc1ff4a
            : sun;
  if (id === 12) {
    for (const a of both) {
      for (let i = 0; i < 3; i++) {
        const x = a * (0.36 + i * 0.071);
        torso.beam(0x593621, 0.093, [x, 1.158, 0], [x + a * 0.17, 1.4 - i * 0.065, -0.133], 0.027);
        torso.jewel(
          0x92cd48,
          x + a * 0.124,
          1.334 - i * 0.055,
          -0.088,
          0.122,
          0.293,
          0.124,
          -0.51,
          0,
          -a * 0.8,
        );
      }
      face.jewel(0x9ddf4c, 0.204 * a, 1.408, 0.277, 0.044, 0.154, 0.033, 0.01, 0, -a * 0.47);
    }
    return;
  }
  for (const a of both) {
    const arm = a === 1 ? main : off;
    const x = (cinder || id === 15 ? 0.647 : 0.619) * a;
    arm.jewel(trim, x, 0.812, 0.293, 0.078, 0.144, 0.259, 0, -0.15 * a);
    arm.jewel(core, x + a * 0.026, 0.818, 0.294, 0.066, 0.089, 0.153, 0, -0.15 * a);
    for (let i = -1; i < 3; i++)
      arm.jewel(i === 1 ? trim : p.armor, 0.558 * a, 0.743 + i * 0.054, 0.475, 0.109, 0.06, 0.071);
    if (id === 0 || id === 10 || id === 8) {
      for (let i = 0; i < 3; i++) {
        torso.jewel(trim, a * (0.314 + i * 0.067), 1.222 - i * 0.029, 0.218, 0.048, 0.052, 0.044);
      }
      continue;
    }
    const base = [0.359 * a, 1.165, 0.196];
    if (sylvan || id === 6) {
      // Swept leaves, shorter on the string arm of the longbow.
      for (let i = 0; i < 3; i++) {
        const w = (id === 1 || id === 4) && a < 0 ? 0.76 : 1;
        const start = [a * (0.302 + i * 0.012), 1.226 - i * 0.051, 0.191 - i * 0.018];
        const end = [a * (0.62 + i * 0.051) * w, 1.492 - i * 0.13, -0.105];
        const mid = [a * (0.5 + i * 0.04) * w, 1.36 - i * 0.11, 0.162];
        torso.beam(i === 0 ? trim : p.armor, 0.06, start, mid, 2.1, 5);
        torso.beam(i === 0 ? trim : tint, 0.126, mid, end, 0.025, 5);
        torso.beam(trim, 0.019, start, end, 0.414);
      }
    } else if (cinder || id === 15) {
      for (let i = 0; i < 4; i++) {
        const root = [a * (0.341 + i * 0.064), 1.24 - i * 0.032, 0.133];
        torso.beam(
          id === 15 ? ivory : i % 2 ? 0x441a12 : 0x8c4b2b,
          0.132,
          root,
          [root[0] + a * (0.13 + 0.051 * i), root[1] + (id === 15 ? -0.275 : 0.202 - i * 0.036), 0.017],
          0.02,
          5,
        );
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const point = [a * (0.394 + i * 0.097), 1.274 - i * 0.058, 0.154];
        torso.beam(i === 2 ? trim : tint, 0.121, base, point, 1.153, 5);
        torso.beam(
          i === 2 ? trim : id === 3 ? 0x8fefff : 0x41205f,
          0.14,
          point,
          [a * (0.437 + i * 0.18), 1.586 - i * 0.144, -0.176],
          0.013,
          5,
        );
        torso.beam(trim, 0.041, point, [a * (0.57 + i * 0.076), 1.245 - i * 0.06, 0.164], 0.23);
      }
    }
    torso.beam(trim, 0.036, [a * 0.051, 1.017, 0.288], base);
    torso.jewel(trim, ...base, 0.152, 0.231, 0.112, 0, 0, -0.43 * a);
    torso.jewel(core, base[0], 1.172, 0.234, 0.084, 0.147, 0.076, 0, 0, -0.43 * a);
    if (id === 19) {
      face.beam(0x422550, 0.095, [a * 0.207, 1.467, 0.322], [a * 0.109, 1.209, 0.374], 0.56, 6);
      face.beam(trim, 0.047, [a * 0.186, 1.488, 0.381], [a * 0.009, 1.424, 0.428], 0.36);
      face.beam(0x251331, 0.049, [a * 0.127, 1.286, 0.381], [a * 0.038, 1.166, 0.411], 0.55);
      face.jewel(trim, a * 0.125, 1.251, 0.419, 0.042, 0.214, 0.041, 0, 0, -a * 0.347);
    }
  }
  if ([1, 2, 3, 4, 6, 19].includes(id)) {
    const y = id === 19 ? 1.578 : 1.537;
    const z = id === 19 ? 0.445 : id === 1 || id === 2 || id === 4 ? 0.401 : 0.354;
    face.jewel(trim, 0, y, z, 0.107, 0.154, 0.061);
    face.jewel(core, 0, y, z + 0.024, 0.068, 0.108, 0.049);
    for (const a of both) face.beam(trim, 0.031, [0, y, z], [a * 0.167, y + 0.063, 0.301], 0.51);
  }
  return heroCape(p, tint, trim);
}

function humanoid(root, p, kind, id) {
  const hero = kind === 'hero',
    worker = kind === 'worker';
  const knight = hero && [0, 5, 8, 10].includes(id),
    mage = (hero && [2, 3, 6, 7, 13, 15, 19].includes(id)) || kind === 'wraith',
    polar = kind === 'frostguard' || (hero && (id === 3 || id === 8));
  const javelin = kind === 'archer' && p.race === 2;
  const archer = (kind === 'archer' && !javelin) || kind === 'thorn' || (hero && (id === 1 || id === 4));
  const reaver = kind === 'reaver' || (hero && id === 14),
    ward = kind === 'warden',
    guard = kind === 'guard';
  const ash = hero ? [5, 7, 12, 14, 15].includes(id) : p.race === 2 || reaver;
  const heavy = knight || guard || ward || reaver || kind === 'frostguard';
  const tint =
    hero && id >= 10
      ? ({ 10: 0x952019, 12: 0x547838, 13: 0x1d6732, 14: 0xb7471a, 15: 0x87b8be, 19: 0x361746 }[id] ??
        p.cloth)
      : hero && id >= 3
        ? [aurora, 0x192d53, 0xa62816, ivory, 0xb32816, 0x217fa8, 0x452056][id - 3]
        : !hero && p.race >= 3
          ? p.tile
          : mage
            ? 0x653983
            : hero && archer
              ? 0x235948
              : p.cloth;
  const size = worker
    ? 0.879
    : hero
      ? 1.233
      : ward || reaver || kind === 'thorn' || kind === 'wraith' || kind === 'frostguard'
        ? 1.064
        : 1;
  const frame = new T.Group();
  const torso = new Sculpt(),
    weapon = new Sculpt(),
    offhand = new Sculpt();
  frame.userData = { ash, archer, mage, worker, reaver, champion: p.champion, javelin };
  const mass = ash ? 1.01 : knight ? 1 : archer ? 0.802 : 0.884;
  root.scale.set(mass * size, 1.04 * size, size * 0.949);
  if (hero) {
    if (id === 0) root.scale.set(1.327, 1.158, 1.245);
    if (id === 10) root.scale.set(1.19, 1.36, 1.185);
    if (id === 12) root.scale.set(1.45, 1.48, 1.45);
    if (id === 13) root.scale.set(1.02, 1.31, 1.078);
  }
  root.add(frame);
  const joints = [];
  for (const side of both) {
    figureLeg(root, side, heavy, ash, archer, hero ? id : null);
    const upper = new Sculpt();
    const pivots = figureArm(side === 1 ? weapon : offhand, upper, p, side, ash, heavy, archer, worker);
    joints.push({ ...pivots, upper });
  }
  harness(torso, p, ash, heavy, archer, worker, hero, tint);
  // Lift the gaze to keep the eyes clear of the visor in an overhead view.
  const head = hero ? new Sculpt() : torso;
  const neck = head.positions.length;
  portrait(head, p, hero, worker, archer, mage, knight, ward, ash, tint);
  if (!hero && p.race !== 2) regalia(head, p, kind);
  const cape = hero && heroRegalia(torso, head, weapon, offhand, p, tint);
  const tilt = hero ? (ash ? -0.31 : -0.217) : ash ? -0.419 : -0.357;
  for (let i = neck; i < head.positions.length; i += 3) {
    const y = head.positions[i + 1] - 1.386,
      z = head.positions[i + 2] - 0.141;
    head.positions[i + 1] = 1.413 + y * Math.cos(tilt) - z * Math.sin(tilt);
    head.positions[i + 2] = 0.172 + z * Math.cos(tilt) + y * Math.sin(tilt);
  }
  if (heavy && !reaver) {
    shield(offhand, p, ash);
    if (hero && [0, 10].includes(id)) sunburst(offhand, -0.534, 0.812, 0.772, 0.531);
    if (polar) {
      for (const a of both) prismatic(offhand, -0.534 + 0.123 * a, 0.864, 0.731, 0.52, a * 0.43);
    } else if (p.champion === 5) deathMask(offhand, -0.534, 0.825, 0.756, 0.69);
  }
  if (guard) {
    if (ash) cleaver(weapon, 1);
    else if (p.race === 4) moonBlade(weapon);
    else blade(weapon, false);
    if (p.race === 0) sunburst(offhand, -0.534, 0.821, 0.775, 0.47);
    if (p.race === 1) {
      for (let i = -1; i <= 1; i++)
        frond(
          offhand,
          [-0.534, 0.385, 0.587],
          i * 0.822,
          0.34,
          0.871 - 0.236 * Math.abs(i),
          0.132,
          i ? 0x527a2e : 0x8cba46,
        );
    }
    if (p.race === 3) {
      offhand.post(10, 1, 0x295b74, -0.534, 0.794, 0.757, 0.831, 0.107, 0.837, pi / 2);
      for (let j = 0; j < 8; j++) {
        const a = (j * pi) / 4;
        offhand.jewel(
          glacier,
          -0.534 + 0.296 * Math.sin(a),
          0.794 + 0.296 * Math.cos(a),
          0.816,
          0.082,
          0.194,
          0.066,
          0,
          0,
          -a,
        );
      }
      offhand.rock(silver, -0.534, 0.794, 0.829, 0.377, 0.378, 0.231);
    }
    if (p.race === 4) deathMask(offhand, -0.534, 0.812, 0.784, 0.871);
  } else if (javelin) {
    for (const a of both) {
      torso.beam(wood, 0.096, [0.102 * a, 0.433, -0.327], [0.533 * a, 1.937, -0.589]);
      torso.jewel(silver, 0.561 * a, 2.027, -0.598, 0.196, 0.435, 0.187, -0.186, 0, -0.26 * a);
    }
    const shaft = new Sculpt();
    shaft.beam(wood, 0.077, [0.274, 0.278, -0.303], [0.764, 1.351, 1.163], 0.763, 7);
    shaft.beam(ember, 0.121, [0.687, 1.189, 0.943], [0.764, 1.351, 1.163]);
    shaft.beam(steel, 0.179, [0.764, 1.351, 1.163], [0.869, 1.57, 1.471], 0.019, 5);
    weapon.thrown = shaft.finish(...joints[1].elbow);
  } else if (hero && id === 10) {
    weapon.beam(0x654231, 0.091, [0.409, 0.073, -0.15], [0.798, 1.82, 1.102], 1, 9);
    weapon.beam(gold, 0.232, [0.784, 1.748, 1.06], [0.815, 1.884, 1.148], 0.841, 9);
    weapon.beam(light, 0.193, [0.815, 1.884, 1.148], [0.945, 2.336, 1.474], 0, 6);
    for (const a of both)
      weapon.jewel(silver, 0.812 + a * 0.146, 1.986, 1.204, 0.119, 0.392, 0.116, 0.638, 0, -a * 0.293);
    weapon.jewel(0x98eafa, 0.812, 1.79, 1.177, 0.137, 0.173, 0.123);
    panel(
      weapon,
      tile.silk,
      0xd72c16,
      [0.729, 1.554, 0.922],
      [0.796, 1.807, 1.088],
      [1.137, 1.699, 0.62],
      [1.026, 1.274, 0.221],
    );
  } else if (hero && id === 12) {
    for (const a of both) {
      const fist = a > 0 ? weapon : offhand;
      fist.add(cluster, wood, a * 0.558, 0.818, 0.394, 0.455, 0.481, 0.393);
      for (let i = 0; i < 4; i++)
        fist.beam(
          i % 2 ? wood : bark,
          0.148,
          [a * (0.411 + i * 0.091), 0.879, 0.429],
          [a * (0.404 + i * 0.112), 0.574, 0.617],
          0.4,
          7,
        );
    }
  } else if (reaver) {
    cleaver(weapon, 1);
    cleaver(offhand, -1);
  } else if (ward) sunMace(torso, weapon, p);
  else if (p.champion === 5) volcanicAxe(weapon);
  else if (p.champion === 8) {
    iceAxe(weapon);
    for (const a of both)
      for (let i = 0; i < 3; i++)
        prismatic(
          torso,
          a * (0.322 + i * 0.107),
          1.417 - i * 0.04,
          -0.125,
          0.783 - i * 0.054,
          -a * (0.279 + i * 0.376),
        );
  } else if (kind === 'frostguard') {
    weapon.beam(steel, 0.123, [0.428, 0.311, 0.239], [0.749, 1.671, 0.88]);
    weapon.box(ironPlate, 0.74, 1.446, 0.753, 0.46, 0.42, 0.654, 0.39);
    for (const a of both) {
      weapon.box(glacier, 0.74, 1.446 - 0.14 * a, 0.753 + 0.289 * a, 0.49, 0.464, 0.117, 0.395);
      prismatic(weapon, 0.74 + 0.14 * a, 1.582, 0.753, 0.61, -0.35 * a);
    }
  } else if (knight) {
    sunHammer(weapon);
  } else if (mage) {
    if (hero) {
      const hem =
        id === 15
          ? 0x473d37
          : id === 19
            ? 0x160f24
            : id === 3
              ? 0x276ba6
              : id === 13
                ? 0x104f3a
                : id === 6
                  ? 0xb57a2a
                  : 0x301531;
      // The split at the front leaves room for the stride and the lead knee.
      for (let i = 4; i < 20; i++) {
        function fold(k, y, rx, rz) {
          const t = (k * pi) / 12,
            mul = k % 2 ? 0.959 : 1.04;
          return [Math.sin(t) * rx * mul, y, Math.cos(t) * rz * mul + 0.109 - 0.281 * (y + 0.205)];
        }
        const shape = (color, y, u, v, Y, U, V) =>
          panel(
            torso,
            tile.silk,
            color,
            fold(i, y, u, v),
            fold(i + 1, y, u, v),
            fold(i + 1, Y, U, V),
            fold(i, Y, U, V),
          );
        if (i === 4 || i === 19) {
          const k = i === 4 ? 4 : 20;
          torso.beam(gold, 0.025, fold(k, 0.48, 0.294, 0.313), fold(k, 0.148, 0.462, 0.471), 1, 5);
          torso.beam(gold, 0.025, fold(k, 0.148, 0.462, 0.471), fold(k, -0.212, 0.558, 0.542), 1, 5);
        }
        shape(i % 4 < 2 ? tint : hem, 0.48, 0.294, 0.313, 0.148, 0.462, 0.471);
        shape(i % 4 < 2 ? tint : hem, 0.148, 0.462, 0.471, -0.212, 0.558, 0.542);
        shape(id === 3 || id === 19 ? silver : gold, -0.196, 0.557, 0.549, -0.221, 0.561, 0.558);
      }
      panel(
        torso,
        tile.silk,
        tint,
        [-0.123, 0.547, 0.252],
        [0.123, 0.547, 0.252],
        [0.105, -0.104, 0.315],
        [-0.105, -0.104, 0.315],
      );
      torso.jewel(gold, 0, 0.023, 0.328, 0.128, 0.168, 0.044);
      torso.jewel(hem, 0, 0.023, 0.347, 0.072, 0.113, 0.027);
    } else
      for (let i = 0; i < 11; i++) {
        const a = (i * 2 * pi) / 11,
          x = Math.sin(a),
          z = Math.cos(a);
        torso.beam(
          i % 2 ? tint : id === 6 ? gold : id === 7 ? ink : 0x412758,
          0.157,
          [x * 0.212, 0.756, z * 0.209],
          [x * 0.417, 0.04, z * 0.401 - 0.24],
          1.67,
        );
        torso.jewel(brass, x * 0.434, 0.185, z * 0.43 - 0.143, 0.05, 0.24, 0.051);
      }
    weapon.beam(brass, 0.082, [0.35, 0.003, 0.216], [0.704, 1.673, 0.527], 0.828, 7);
    if (hero && [13, 15, 19, 2].includes(id)) {
      const aura = id === 13 ? 0x95ff29 : id === 2 ? 0xd476ff : 0x63f7ff;
      const frameColor = id === 13 ? 0x236849 : id === 15 ? ivory : 0x241b36;
      for (const a of both) {
        const b = [0.709 + a * 0.222, 1.781, 0.533];
        weapon.beam(frameColor, 0.142, [0.694, 1.46, 0.503], b, 0.65, 7);
        weapon.beam(frameColor, 0.097, b, [0.707 + a * 0.164, 2.132, 0.487], 0.071, 7);
        weapon.jewel(gold, ...b, 0.089, 0.141, 0.152);
        if (id === 13)
          for (let i = 0; i < 4; i++)
            torso.jewel(
              i % 2 ? 0x559439 : 0x82b630,
              a * (0.301 + i * 0.071),
              1.308 - i * 0.019,
              0.116,
              0.179,
              0.36,
              0.124,
              0,
              0,
              -a * (0.38 + i * 0.36),
            );
        if (id === 19) {
          for (let i = 0; i < 5; i++)
            torso.beam(
              ivory,
              0.067,
              [a * 0.197, 1.134 - i * 0.064, 0.186],
              [a * 0.041, 1.018 - i * 0.065, 0.29],
              0.27,
            );
          torso.jewel(0x151224, a * 0.472, 1.366, -0.148, 0.346, 0.85, 0.36, 0, 0, -a * 0.457);
        }
      }
      weapon.jewel(aura, 0.709, 1.82, 0.535, 0.292, 0.426, 0.281);
      if (id === 15 || id === 19) deathMask(weapon, 0.709, 1.648, 0.617, 0.633);
    } else if (p.champion === 6) {
      sunburst(weapon, 0.709, 1.777, 0.55, 0.714);
      sunburst(torso, 0, 1.085, 0.242, 0.448);
    } else if (p.champion === 7) {
      weapon.rock(ember, 0.709, 1.777, 0.55, 0.41, 0.468, 0.42);
      for (let j = -2; j <= 2; j++)
        weapon.jewel(
          j % 2 ? ember : sun,
          0.709 + j * 0.063,
          1.933,
          0.625,
          0.139,
          0.632 - 0.139 * Math.abs(j),
          0.183,
          0.212,
          0,
          -j * 0.186,
        );
      for (const a of both) {
        torso.beam(ink, 0.277, [a * 0.331, 1.151, 0.027], [a * 0.665, 1.656, -0.297], 0.074);
        torso.jewel(ember, a * 0.476, 1.331, 0.015, 0.137, 0.239, 0.123, 0, 0, -a * 0.472);
        weapon.beam(ink, 0.154, [0.709, 1.533, 0.517], [0.709 + a * 0.276, 1.964, 0.563], 0.017);
      }
    } else if (polar) {
      for (let k = -1; k <= 1; k++)
        prismatic(
          weapon,
          0.709 + 0.143 * k,
          1.778 - 0.067 * Math.abs(k),
          0.55,
          0.893 - 0.221 * Math.abs(k),
          -0.529 * k,
        );
      for (const a of both) prismatic(torso, 0.42 * a, 1.335, -0.075, 0.741, -0.68 * a);
    } else if (kind === 'wraith') {
      deathMask(weapon, 0.709, 1.721, 0.572, 0.898);
      for (const a of both)
        weapon.beam(
          ivory,
          0.147,
          [0.703 + 0.161 * a, 1.718, 0.569],
          [0.704 + 0.329 * a, 2.115, 0.451],
          0.016,
        );
    } else weapon.jewel(0xde8cea, 0.709, 1.777, 0.55, 0.339, 0.591, 0.344, 0.1, 0, -0.17);
    for (const a of both)
      weapon.beam(gold, 0.099, [0.666, 1.512, 0.501], [0.765 + a * 0.276, 1.872, 0.538], 0, 6);
    offhand.jewel(
      id === 13
        ? 0xbafc46
        : polar || id === 15 || id === 19
          ? glacier
          : p.champion === 6
            ? sun
            : p.champion === 7
              ? ember
              : 0xde8cea,
      -0.524,
      1.026,
      0.47,
      0.193,
      0.283,
      0.204,
    );
  }
  if (hero && id === 0) {
    for (const a of both) {
      torso.beam(0xb5712c, 0.038, [a * 0.255, 0.732, 0.144], [a * 0.237, 0.427, 0.269], 0.724, 8);
      for (let i = 0; i < 3; i++)
        torso.jewel(light, a * 0.231, 0.69 - i * 0.094, 0.206 + i * 0.024, 0.056, 0.078, 0.054);
    }
  }
  if (hero && [8, 5, 14].includes(id)) {
    // Leave the face unobstructed at rest, turning oversized blades outward.
    for (const [piece, side] of [[weapon, 1], ...(id === 14 ? [[offhand, -1]] : [])]) {
      for (let i = 0; i < piece.positions.length; i += 3) {
        const y = piece.positions[i + 1];
        const x = piece.positions[i] - side * 0.516;
        piece.positions[i] = side * 0.516 + 0.836 * x + side * (y - 0.79) * 0.143;
        piece.positions[i + 1] = 0.81 + (y - 0.81) * 0.883;
      }
    }
  }
  const mainArm = weapon.finish(...joints[1].elbow);
  if (javelin) {
    weapon.thrown.position.set(0, 0, 0);
    mainArm.add(weapon.thrown);
  }
  const freeArm = offhand.finish(...joints[0].elbow);
  if (worker) workTools(mainArm, joints[1], ash);
  if (archer) bow(freeArm, torso, joints[0], p, kind === 'thorn', hero);
  const arm = (joint, forearm) => {
    const upper = joint.upper.finish(...joint.top);
    forearm.position.sub(upper.position);
    upper.add(forearm);
    return upper;
  };
  frame.add(torso.finish(), arm(joints[1], mainArm), arm(joints[0], freeArm));
  if (p.champion === 6) sunWings(frame);
  if (hero) {
    const gaze = head.finish(0, 1.25, 0.13);
    gaze.name = 'gaze';
    frame.add(gaze);
    if (cape) frame.add(cape);
  }
  for (const child of frame.children) child.position.y -= 0.551;
  if (worker) carryPacks(frame);
  frame.position.y = 0.826;
  frame.rotation.x = ash ? 0.287 : 0.121;
}

// The forest guardians share the movement clocks of other creatures.
// Their own pivot points also anchor attack effects and thrown projectiles.
function spider(root) {
  const shell = new Sculpt(),
    head = new Sculpt(),
    abdomen = new Sculpt();
  const black = 0x1b141f,
    red = 0xb22412,
    orange = 0xfc4b17,
    yellow = 0xffc54a;
  shell.add(cluster, black, 0, 0.69, -0.05, 0.91, 0.65, 1.12);
  shell.add(cluster, red, 0, 0.76, 0.11, 0.86, 0.61, 0.91);
  abdomen.add(cluster, black, 0, 0.954, -0.55, 1.18, 1.04, 1.26);
  abdomen.add(cluster, red, 0, 1.08, -0.57, 1.14, 0.98, 1.21);
  abdomen.jewel(black, 0, 1.525, -0.54, 0.55, 0.169, 0.92, 0.17);
  abdomen.jewel(orange, 0, 1.581, -0.53, 0.26, 0.12, 0.66, 0.17);
  head.add(cluster, black, 0, 0.684, 0.51, 0.91, 0.63, 0.69);
  for (const s of both) {
    for (let j = 0; j < 3; j++) {
      const h = 1.38 - 0.095 * (j - 1) ** 2,
        z = -0.94 + 0.34 * j;
      const a = [s * 0.32, h, z],
        tip = [s * (0.71 - 0.08 * j), h + 0.31, z - 0.196];
      abdomen.beam(black, 0.28, a, tip, 0.023, 6);
      abdomen.beam(orange, 0.077, [s * 0.12, h + 0.117, z], [s * 0.44, h - 0.15, z + 0.11], 0.44, 5);
      head.jewel(
        red,
        s * (0.119 + j * 0.113),
        0.78 + 0.066 * j,
        0.841 - 0.078 * j,
        0.19 - 0.019 * j,
        0.196 - 0.018 * j,
        0.13,
        0.03,
      );
      head.jewel(
        yellow,
        s * (0.119 + j * 0.113),
        0.789 + 0.066 * j,
        0.876 - 0.078 * j,
        0.122 - 0.019 * j,
        0.14 - 0.019 * j,
        0.118,
      );
    }
    head.jewel(red, s * 0.249, 0.563, 0.75, 0.326, 0.372, 0.328);
    head.beam(ivory, 0.146, [s * 0.248, 0.576, 0.806], [s * 0.231, 0.462, 1.03], 0.73, 7);
    head.beam(ivory, 0.108, [s * 0.231, 0.462, 1.03], [s * 0.079, 0.308, 0.976], 0.025, 7);
    for (let j = 0; j < 4; j++) {
      const l = new Sculpt(),
        b = j - 1.5;
      const hip = [s * 0.33, 0.665, b * 0.211],
        knee = [s * (1.041 - 0.068 * b * b), 1.09 + 0.14 * Math.abs(b), b * 0.564],
        ankle = [s * (1.235 - 0.121 * b * b), 0.273, b * 0.79],
        tip = [s * (1.283 - 0.151 * b * b), 0.018, b * 0.846];
      l.beam(black, 0.176, hip, knee, 0.96, 7);
      l.beam(red, 0.184, knee, ankle, 0.41, 7);
      l.beam(black, 0.111, ankle, tip, 0.016, 6);
      l.rock(black, ...knee, 0.27, 0.31, 0.283);
      l.jewel(orange, ...knee, 0.193, 0.337, 0.173);
      l.beam(black, 0.106, knee, [knee[0] + s * 0.114, knee[1] + 0.227, knee[2]], 0.005, 5);
      for (let k = 1; k < 3; k++) {
        const spot = (t) => knee.map((u, i) => u + (ankle[i] - u) * t);
        l.beam(black, 0.204 - 0.031 * k, spot(k * 0.267), spot(k * 0.267 + 0.106), 0.91, 6);
      }
      part(root, 'foot' + s + ':' + j, l, ...hip);
    }
  }
  const main = part(root, 'torso', shell, 0, 0.69, -0.05);
  part(main, 'muzzle', head, 0, 0.684, 0.331);
  part(main, 'tail', abdomen, 0, 0.88, -0.483);
}

function boar(root) {
  const m = new Sculpt(),
    head = new Sculpt(),
    tail = new Sculpt();
  const mane = 0x38232a,
    hide = 0x895338,
    fur = 0xb37238,
    nose = 0x9b5240;
  m.painted(tile.wool, cluster, hide, 0, 0.762, -0.071, 1.17, 1.054, 1.79);
  m.painted(tile.wool, cluster, mane, 0, 0.883, 0.319, 1.217, 1.042, 1.106);
  m.painted(tile.wool, cluster, hide, 0, 0.72, -0.602, 1.04, 0.924, 0.963);
  for (let j = -4; j <= 4; j++) {
    const y = 1.387 - 0.019 * (j - 2) ** 2,
      z = 0.154 * j;
    m.jewel(j % 2 ? mane : 0x5f3426, 0, y, z, 0.367, 0.684, 0.375, -0.62 - j * 0.042);
    for (const s of both)
      m.jewel(j % 2 ? fur : hide, s * 0.245, y - 0.191, z, 0.248, 0.539, 0.341, -0.79, 0, -s * 0.414);
  }
  head.painted(tile.wool, cluster, hide, 0, 0.81, 0.794, 0.976, 0.888, 0.856);
  head.painted(tile.wool, cluster, mane, 0, 0.586, 1.012, 0.761, 0.455, 0.599);
  head.beam(hide, 0.591, [0, 0.772, 0.816], [0, 0.596, 1.378], 0.714, 8);
  head.post(8, 0.94, nose, 0, 0.631, 1.403, 0.511, 0.169, 0.38, 1.634);
  for (const s of both) {
    head.rock(ink, s * 0.097, 0.65, 1.491, 0.101, 0.14, 0.076);
    head.jewel(mane, s * 0.325, 1.14, 0.678, 0.457, 0.695, 0.315, -0.349, 0, -0.781 * s);
    head.jewel(nose, s * 0.342, 1.163, 0.747, 0.273, 0.476, 0.225, -0.332, 0, -0.786 * s);
    head.jewel(mane, s * 0.26, 0.919, 1.098, 0.307, 0.172, 0.175, 0, 0, s * 0.36);
    head.jewel(0xff8f37, s * 0.269, 0.911, 1.153, 0.169, 0.092, 0.129, 0, 0, s * 0.344);
    head.jewel(light, s * 0.269, 0.922, 1.196, 0.082, 0.08, 0.077);
    head.beam(fur, 0.109, [s * 0.118, 0.962, 1.112], [s * 0.419, 1.081, 0.93], 1.34, 7);
    const tusk = [
      [s * 0.229, 0.525, 1.15],
      [s * 0.414, 0.56, 1.282],
      [s * 0.56, 0.673, 1.315],
      [s * 0.605, 0.853, 1.268],
      [s * 0.563, 1.006, 1.194],
    ];
    const widths = [0.192, 0.169, 0.133, 0.084, 0.007];
    for (let i = 0; i < 4; i++)
      head.beam(i ? ivory : 0xd2ad75, widths[i], tusk[i], tusk[i + 1], widths[i + 1] / widths[i], 8);
    for (const b of both) {
      const leg = new Sculpt(),
        x = s * 0.346,
        z = b * 0.472;
      leg.painted(tile.wool, cluster, hide, x, 0.51, z, 0.419, 0.575, 0.437);
      leg.beam(mane, 0.224, [x, 0.433, z], [x, 0.109, z - 0.031], 0.827, 6);
      leg.post(7, 0.91, ink, x, 0.104, z, 0.267, 0.201, 0.331);
      for (const j of both) leg.rock(0x52403b, x + 0.073 * j, 0.073, z + 0.105, 0.128, 0.136, 0.201);
      part(root, 'leg' + s + ':' + b, leg, x, 0.568, z);
      m.jewel(fur, s * 0.516, 0.807, z - 0.099, 0.25, 0.627, 0.301, -0.821, 0, -s * 0.33);
    }
    for (let i = 0; i < 4; i++)
      m.jewel(
        i % 2 ? mane : hide,
        s * (0.589 - 0.009 * i),
        0.853,
        0.407 - i * 0.173,
        0.195,
        0.43,
        0.3,
        -0.54,
        0,
        s * 0.36,
      );
  }
  const curl = [
    [0, 0.879, -0.948],
    [0.093, 0.889, -1.145],
    [0.117, 1.049, -1.198],
    [-0.063, 1.127, -1.154],
    [-0.127, 1.017, -1.18],
    [0.006, 0.941, -1.205],
  ];
  for (let i = 0; i < curl.length - 1; i++) tail.beam(mane, 0.068 - i * 0.006, curl[i], curl[i + 1], 0.89, 6);
  const main = part(root, 'torso', m, 0, 0.821, 0);
  part(main, 'muzzle', head, 0, 0.763, 0.598);
  part(main, 'tail', tail, 0, 0.879, -0.948);
}

function titan(root) {
  const basalt = 0x392938,
    obsidian = 0x251926,
    core = 0xff4512,
    molten = 0xffc534;
  const m = new Sculpt(),
    flame = new Sculpt();
  root.scale.set(1.43, 1.43, 1.43);
  for (const s of both) {
    const foot = new Sculpt(),
      arm = new Sculpt();
    foot.painted(tile.stone, boulder, basalt, s * 0.307, 0.347, 0, 0.612, 0.747, 0.736);
    foot.painted(tile.metal, cluster, obsidian, s * 0.311, 0.19, 0.116, 0.677, 0.392, 0.917);
    foot.post(7, 0.867, brass, s * 0.311, 0.318, 0.005, 0.602, 0.121, 0.695);
    for (let j = -1; j < 2; j++)
      foot.jewel(core, s * 0.308 + 0.144 * j, 0.218, 0.428, 0.121, 0.278, 0.127, 0.49);
    root.add(foot.finish(s * 0.29, 0.54, 0));

    arm.painted(tile.stone, boulder, obsidian, s * 0.794, 1.04, 0.052, 0.688, 1.049, 0.875);
    arm.painted(tile.stone, boulder, basalt, s * 0.861, 1.38, 0.009, 0.939, 0.873, 0.94);
    arm.post(8, 0.93, brass, s * 0.827, 1.409, 0.027, 0.961, 0.104, 0.913);
    arm.post(8, 0.97, gold, s * 0.827, 1.338, 0.085, 0.894, 0.072, 0.881);
    arm.painted(tile.stone, boulder, basalt, s * 0.838, 0.706, 0.394, 0.786, 0.72, 0.808);
    arm.post(8, 0.81, brass, s * 0.818, 1.01, 0.27, 0.832, 0.218, 0.795, 0.305);
    for (let j = -1; j <= 1; j++) {
      arm.painted(
        tile.stone,
        boulder,
        obsidian,
        s * 0.84 + j * 0.179,
        0.625,
        0.654,
        0.211,
        0.441,
        0.254,
        0.288,
      );
      arm.jewel(core, s * 0.84 + j * 0.179, 0.768, 0.744, 0.132, 0.242, 0.168, 0.26);
      const a = j * 0.37 + 0.66;
      arm.jewel(
        j === 0 ? core : 0xbc2313,
        s * (0.971 + 0.226 * j),
        1.716 - j * 0.093,
        0.04,
        0.389,
        0.97,
        0.538,
        0.165,
        0,
        -a * s,
      );
      arm.jewel(
        molten,
        s * (0.975 + 0.231 * j),
        1.739 - j * 0.102,
        0.173,
        0.189,
        0.626,
        0.381,
        0.165,
        0,
        -a * s,
      );
    }
    arm.jewel(gold, s * 0.89, 1.424, 0.507, 0.404, 0.479, 0.159);
    arm.jewel(core, s * 0.89, 1.424, 0.572, 0.204, 0.269, 0.136);
    root.add(arm.finish(s * 0.72, 1.41, 0));
  }
  m.painted(tile.stone, boulder, basalt, 0, 1.103, 0, 1.64, 1.49, 1.21);
  m.painted(tile.stone, cluster, obsidian, 0, 0.881, 0, 1.46, 0.747, 1.241);
  m.post(9, 1.036, brass, 0, 0.689, 0, 1.218, 0.16, 1.091);
  for (const s of both) {
    for (let j = 0; j < 3; j++) {
      const y = 0.86 + j * 0.21;
      m.beam(brass, 0.204, [s * 0.166, y - 0.058, 0.56], [s * 0.609, y + 0.17, 0.411], 0.731, 6);
      m.beam(core, 0.067, [s * 0.202, y + 0.042, 0.58], [s * 0.648, y + 0.241, 0.359], 0.84, 5);
    }
    m.jewel(core, s * 0.38, 1.529, -0.442, 0.437, 1.325, 0.479, -0.472, 0, -s * 0.406);
  }
  m.jewel(brass, 0, 1.166, 0.597, 1.139, 1.246, 0.44);
  m.jewel(ink, 0, 1.166, 0.66, 0.984, 1.17, 0.42);
  flame.jewel(core, 0, 1.166, 0.741, 0.828, 1.04, 0.447);
  flame.jewel(molten, 0, 1.166, 0.814, 0.563, 0.769, 0.403);
  flame.jewel(0xfffab2, 0, 1.166, 0.941, 0.292, 0.501, 0.273);
  m.painted(tile.stone, boulder, obsidian, 0, 1.827, 0.21, 0.909, 0.879, 0.844);
  m.painted(tile.metal, cluster, brass, 0, 1.658, 0.438, 0.627, 0.393, 0.519);
  for (const s of both) {
    m.jewel(gold, s * 0.201, 1.724, 0.606, 0.197, 0.584, 0.187, 0.112, 0, s * 0.237);
    m.beam(brass, 0.173, [0, 1.991, 0.592], [s * 0.371, 2.087, 0.387], 0.791, 6);
    m.beam(0xffdf47, 0.081, [s * 0.067, 1.895, 0.643], [s * 0.341, 1.956, 0.487], 0.81, 6);
    m.jewel(0xffe568, s * 0.195, 1.906, 0.588, 0.271, 0.105, 0.14, 0, 0, 0.21 * s);
  }
  m.post(10, 1.05, gold, 0, 2.125, 0.135, 0.973, 0.176, 0.938);
  m.post(10, 0.98, brass, 0, 2.22, 0.135, 1.04, 0.091, 0.983);
  m.post(10, 1, obsidian, 0, 2.26, 0.135, 0.817, 0.06, 0.812);
  m.post(8, 1, core, 0, 2.281, 0.135, 0.626, 0.052, 0.623);
  m.jewel(molten, 0, 2.368, 0.135, 0.454, 0.726, 0.454);
  m.jewel(0xfff0a1, 0, 2.396, 0.218, 0.303, 0.527, 0.306);
  for (let i = 0; i < 9; i++) {
    const a = (i * 2 * pi) / 9,
      h = i === 0 ? 0.638 : i % 2 ? 0.443 : 0.537;
    const x = Math.sin(a),
      z = Math.cos(a),
      base = [x * 0.427, 2.185, 0.135 + z * 0.427];
    m.beam(gold, 0.203, base, [x * 0.629, 2.185 + h, 0.135 + z * 0.629], 0.056, 6);
    m.jewel(core, x * 0.462, 2.212, 0.135 + z * 0.462, 0.193, 0.378, 0.213);
  }
  m.jewel(molten, 0, 2.484, 0.739, 0.205, 0.389, 0.177);
  const body = m.finish(0, 1, 0);
  const crystal = flame.finish(0, 1.166, 0.741);
  crystal.position.sub(body.position);
  const radiance = material.clone();
  radiance.emissive.setHex(0xab3408);
  radiance.onBeforeCompile = material.onBeforeCompile;
  crystal.material = radiance;
  body.add(crystal);
  root.add(body);
}

function wolf(root) {
  const m = new Sculpt(),
    head = new Sculpt(),
    coat = 0x6d6480;
  m.painted(tile.wool, cluster, coat, 0, 0.57, 0, 0.78, 0.76, 1.36);
  m.painted(tile.wool, cluster, ink, 0, 0.71, 0.27, 0.83, 0.79, 0.75);
  head.painted(tile.wool, cluster, steel, 0, 0.78, 0.55, 0.65, 0.55, 0.62);
  head.beam(coat, 0.36, [0, 0.68, 0.57], [0, 0.65, 1.01], 0.58);
  head.box(ink, 0, 0.66, 1.02, 0.22, 0.14, 0.1);
  m.beam(coat, 0.28, [0, 0.61, -0.38], [0, 0.98, -1], 0.25, 5);
  m.jewel(silver, 0, 0.94, -1, 0.31, 0.64, 0.32, -1.07);
  for (let i = -3; i <= 3; i++) {
    const p = 0.23 * i;
    m.jewel(ink, p * 0.38, 1.013 - Math.abs(p) * 0.34, 0.21, 0.22, 0.71, 0.27, -0.87, 0, -p);
    m.jewel(coat, p * 0.49, 0.85 - Math.abs(p) * 0.31, -0.16, 0.26, 0.67, 0.32, -1.04, 0, -p);
    m.jewel(frost, p * 0.53, 0.81 - Math.abs(p) * 0.29, 0.29, 0.15, 0.5, 0.15, -0.85, 0, -p);
  }
  for (const a of both) {
    head.jewel(coat, a * 0.23, 1, 0.49, 0.27, 0.65, 0.36, 0, 0, -a * 0.31);
    head.jewel(bark, a * 0.232, 1.056, 0.57, 0.143, 0.464, 0.239, 0, 0, -a * 0.31);
    head.jewel(ink, a * 0.16, 0.79, 0.795, 0.21, 0.122, 0.19, 0, 0, 0.26 * a);
    head.jewel(0xff5b23, a * 0.16, 0.78, 0.853, 0.149, 0.079, 0.14, 0, 0, 0.26 * a);
    head.jewel(light, a * 0.165, 0.774, 0.886, 0.066, 0.052, 0.087, 0, 0, 0.26 * a);
    head.jewel(ivory, a * 0.21, 0.615, 0.74, 0.16, 0.48, 0.153, 0.5, 0, -0.26 * a);
    head.jewel(silver, a * 0.13, 0.55, 0.86, 0.07, 0.27, 0.077);
    head.jewel(0xeb885a, a * 0.27, 0.88, 0.28, 0.18, 0.63, 0.24, -0.72, 0, -a * 0.48);
    for (const b of both) {
      const legs = new Sculpt();
      legs.post(5, 1.59, ink, 0.202 * b, 0.29, a * b * 0.36, 0.163, 0.51, 0.162);
      legs.painted(tile.wool, cluster, coat, 0.212 * b, 0.388, a * b * 0.36, 0.227, 0.45, 0.285, -0.21);
      legs.rock(steel, 0.202 * b, 0.1, a * b * 0.36 + 0.04, 0.24, 0.2, 0.33);
      root.add(legs.finish(0.21 * b, 0.52, a * b * 0.36));
    }
  }
  const body = m.finish(0, 0.56, 0);
  const muzzle = head.finish(0, 0.68, 0.43);
  muzzle.position.sub(body.position);
  body.add(muzzle);
  root.add(body);
}

function golem(root) {
  const m = new Sculpt(),
    stone = 0x605e7a,
    magic = 0xf26afa;
  for (const a of both) {
    const foot = new Sculpt();
    foot.painted(tile.stone, boulder, stone, a * 0.29, 0.3, 0, 0.57, 0.7, 0.68);
    foot.painted(tile.stone, boulder, steel, a * 0.29, 0.14, 0.08, 0.55, 0.32, 0.81);
    root.add(foot.finish(a * 0.29, 0.54, 0));
    const arm = new Sculpt();
    arm.painted(tile.stone, boulder, stone, a * 0.72, 1, 0.13, 0.68, 1.08, 0.76);
    arm.painted(tile.stone, boulder, steel, a * 0.73, 1.41, 0, 0.79, 0.67, 0.81);
    arm.painted(tile.stone, boulder, ink, a * 0.73, 0.73, 0.31, 0.63, 0.62, 0.66);
    for (let i = -1; i <= 1; i++) {
      arm.painted(
        tile.stone,
        boulder,
        stone,
        a * 0.78 + i * 0.119,
        0.756,
        0.53,
        0.211,
        0.39,
        0.24,
        0.11,
        0.31,
      );
      arm.jewel(
        0xa14acc,
        a * (0.84 + i * 0.16),
        1.645,
        -0.11,
        0.31,
        0.66,
        0.32,
        -0.13,
        0,
        -a * (0.62 * i + 0.89),
      );
      arm.painted(tile.leaves, ball, 0x90a345, 0.765 * a, 1.61, i * 0.166, 0.58, 0.25, 0.33, 0, i);
    }
    arm.post(8, 1, brass, 0.72 * a, 0.95, 0.28, 0.706, 0.16, 0.65);
    arm.jewel(magic, a * 0.72, 1.78, 0.03, 0.43, 0.93, 0.5, 0, 0, -a * 0.38);
    root.add(arm.finish(a * 0.72, 1.41, 0));
  }
  m.painted(tile.stone, boulder, stone, 0, 1, 0, 1.45, 1.21, 1.18);
  m.painted(tile.stone, boulder, ink, 0, 1.62, 0.19, 1, 0.9, 0.92);
  m.painted(tile.stone, boulder, steel, 0, 1.96, 0.1, 1, 0.42, 0.86);
  m.jewel(gold, 0, 1.02, 0.51, 0.76, 0.98, 0.37);
  m.jewel(magic, 0, 0.99, 0.53, 0.56, 0.72, 0.36);
  for (const a of both) m.box(magic, a * 0.18, 1.67, 0.59, 0.24, 0.093, 0.115, 0, 0, a * 0.26);
  root.add(m.finish(0, 1, 0));
}

// Advanced branches are separate silhouettes. Keep additions grow out of the
// original foundations, preserving the paths and team colours at each tier.
const newHeights = {
  stag: 2.59,
  scarab: 1.54,
  manta: 1.99,
  wyvern: 2.76,
  spider: 1.72,
  boar: 1.7,
  titan: 4.1,
  ashwing: 6,
  stable: 3.2,
  basilica: 5.06,
  den: 3.06,
  skybough: 5,
  pit: 3.23,
  foundry: 5.13,
  runehall: 3.18,
  vault: 4.84,
  ossuary: 3.41,
  spire: 5.24,
  lancer: 2.92,
  seraphim: 3.76,
  lynx: 1.53,
  drake: 3.09,
  brute: 3.08,
  juggernaut: 2.55,
  oracle: 2.94,
  colossus: 3.67,
  weaver: 1.98,
  revenant: 3.36,
};
export function modelHeight(kind, race, tier = 1) {
  if (kind === 'keep' && tier > 1)
    return (tier >= 3 ? [6.98, 6.8, 6.46, 6.65, 7.18] : [6.08, 5.27, 3.88, 5.36, 5.57])[race];
  return newHeights[kind];
}

function leafCrown(m, pos, width, height, tint) {
  const [x, y, z] = pos;
  m.painted(tile.leaves, cluster, 0x245735, x, y - 0.1, z, width * 1.55, height * 1.8, width * 1.58);
  for (let i = 0; i < 11; i++) {
    const a = (2 * pi * i) / 11;
    frond(
      m,
      [x, y + 0.84 * height, z],
      a,
      width * (0.92 + 0.12 * Math.sin(i * 5)),
      height * (-1.45 + 0.32 * Math.cos(i * 4)),
      width * 0.34,
      i % 3 ? 0x468245 : tint,
    );
  }
  for (let i = 0; i < 7; i++) {
    const a = (2 * pi * i) / 7;
    m.painted(
      tile.leaves,
      boulder,
      i % 2 ? 0x739932 : tint,
      x + Math.sin(a) * width * 0.36,
      y + height * 0.76,
      z + Math.cos(a) * width * 0.36,
      width * 0.59,
      height * 0.64,
      width * 0.56,
      0,
      a,
      0.24,
    );
  }
}
function pinion(m, x, y, z, a, w, h, emerald = false) {
  const edge = [x + a * w * 0.55, y + h * 0.71, z - w * 0.19];
  m.beam(emerald ? 0x226b51 : gold, w * 0.19, [x, y, z], edge, 0.57, 6);
  m.beam(emerald ? mint : sun, w * 0.116, edge, [x + a * w * 0.91, y + h * 0.96, z - w * 0.22], 0.19);
  for (let i = 0; i < 7; i++) {
    const t = i / 6,
      b = [x + a * w * (0.1 + 0.44 * t), y + h * (0.11 + 0.58 * t), z - w * 0.19 * t];
    const tip = [x + a * w * (0.55 + 0.48 * t), y + h * (-0.36 + 1.47 * t), z - w * (0.3 + 0.12 * t)];
    m.beam(emerald ? 0x134856 : brass, w * 0.185, b, tip, 0.03, 5);
    b[2] += w * 0.042;
    tip[2] += w * 0.04;
    m.beam(emerald ? (i % 2 ? 0x52ddac : 0x7ec344) : i % 2 ? light : silver, w * 0.173, b, tip, 0.023, 6);
    m.beam(
      emerald ? 0x57a567 : gold,
      w * 0.14,
      b,
      b.map((v, j) => v * 0.53 + tip[j] * 0.47 + (j === 2 ? w * 0.076 : 0)),
      0.14,
      5,
    );
  }
}
function crescent(m, x, y, z, radius) {
  const at = (a) => [x + radius * Math.sin(a), y - radius * Math.cos(a), z];
  for (let i = -8; i < 8; i++) {
    const w = (t) => 0.075 + 0.27 * Math.cos((t * pi) / 16);
    m.beam(i % 2 ? light : ivory, radius * w(i), at(i * 0.315), at((i + 1) * 0.315), w(i + 1) / w(i), 7);
  }
  m.jewel(violet, x, y, z, radius * 0.82, radius * 1.37, radius * 0.81);
  m.jewel(0xfbefff, x, y, z + radius * 0.32, radius * 0.21, radius * 0.73, radius * 0.24);
}
function kiln(m, x, y, z, s) {
  const stack = (h, r, w, c, t = 1) => m.post(9, t, c, x, y + h * s, z, r * s, w * s, r * s);
  stack(0.91, 1.48, 1.88, 0x463335, 0.74);
  for (const h of [0.35, 0.94, 1.68]) stack(h, 1.61 - h * 0.22, 0.152, ironwork);
  stack(1.83, 1.24, 0.44, 0x912823, 1.15);
  stack(2.03, 1.49, 0.18, 0x393033);
  stack(2.125, 1.22, 0.044, 0xffbd31);
  for (let i = 0; i < 7; i++) {
    const a = (2 * pi * i) / 7;
    const at = (r, h) => [x + s * r * Math.sin(a), y + h * s, z + s * r * Math.cos(a)];
    m.beam(0x241e22, 0.26 * s, at(0.79, 0.41), at(0.65, 1.67), 0.87, 5);
    m.beam(ember, 0.092 * s, at(0.87, 0.52), at(0.72, 1.55), 0.72, 5);
    m.jewel(
      i % 2 ? ember : 0xffb425,
      ...at(0.39, 2.23),
      0.38 * s,
      (0.72 + 0.37 * Math.sin(i * 4)) * s,
      0.36 * s,
      0.27,
      a,
      0.34,
    );
  }
}
function crownKeep(m, p, tier) {
  const high = tier >= 3;
  if (p.race === 0) {
    for (const a of both) {
      turret(m, p, a * 2.13, 1.23, 1.11, high ? 3.12 : 2.39, true);
      sunburst(m, a * 2.13, high ? 2.94 : 2.22, 1.85, 0.67);
    }
    turret(m, p, -1.58, -1.33, 1.76, 4.38, true);
    if (high) {
      turret(m, p, 0.1, -1.53, 1.86, 5.24, true);
      sunburst(m, 0.1, 5.94, -0.45, 1.47);
      for (const a of both) pinion(m, 0.1 + a * 0.46, 5.74, -0.52, a, 1.83, 1.36);
    }
  } else if (p.race === 1) {
    for (const a of both) {
      const split = [a * 2.55, 3.19, 0.24],
        tip = [a * 2.29, 4.54, -0.1];
      for (const j of both) m.beam(bark, 0.62, [a * 2.24, 0.13, j * 1.72], split, 0.65, 8);
      m.beam(wood, 0.47, split, tip, 0.58, 6);
      leafCrown(m, tip, 1.42, 0.82, 0x86bf4c);
      for (const j of both) lantern(m, a * 2.45 + j * 0.42, 3.68, 1.03, 0.95);
    }
    if (high) {
      const top = [-0.39, 6.19, -0.82];
      m.beam(wood, 1.65, [-0.39, 3.55, -0.82], top, 0.48, 8);
      for (let i = 0; i < 7; i++) {
        const a = (i * pi * 2) / 7;
        const end = [1.52 * Math.cos(a) - 0.39, 5.39 + 0.47 * Math.cos(i * 5), 1.37 * Math.sin(a) - 0.82];
        m.beam(bark, 0.47, [-0.39, 4.45, -0.82], end, 0.42, 7);
        leafCrown(m, end, 1.1, 0.65, 0x9ac63a);
      }
      leafCrown(m, top, 1.95, 1.02, 0xbcda5e);
      crescent(m, -0.44, 5.07, 1.04, 0.7);
    }
  } else if (p.race === 2) {
    for (const a of both) {
      kiln(m, a * 1.87, 1.18, -1.17, high ? 1.41 : 1.12);
      const knee = [2.96 * a, 2.58, 0.7];
      m.beam(ironwork, 0.64, [2.31 * a, 1, 0.6], knee, 0.69, 7);
      m.beam(ivory, 0.43, knee, [2.47 * a, 4, 0.55], 0.02, 7);
    }
    if (high) {
      kiln(m, 0, 2.52, -0.3, 1.66);
      deathMask(m, 0, 3.72, 1.04, 2.42);
      for (const a of both) m.beam(ivory, 0.48, [a * 0.47, 3.73, 1.1], [a * 1.61, 5.01, 0.81], 0.025, 7);
    } else deathMask(m, 0, 3.18, 1.16, 1.67);
  } else if (p.race === 3) {
    for (const a of both) {
      for (let j = 0; j < 3; j++) {
        const scale = (high ? 4.28 : 2.9) - 0.71 * j;
        prismatic(m, a * (2.04 + 0.22 * j), 2.87 - 0.43 * j, -1.05 + 0.86 * j, scale, -a * (0.22 + j * 0.13));
      }
      m.beam(p.shadow, 0.82, [a * 2.19, 0, 0.64], [a * 1.91, 3.89, -1.03], 0.54, 6);
    }
    if (high) {
      prismatic(m, 0, 4.68, -0.23, 3.98);
      for (const a of both) prismatic(m, a * 0.76, 4.08, -0.32, 3.52, -a * 0.32);
      sunburst(m, 0, 4.35, 1.16, 1.58, true);
    }
  } else {
    for (const a of both) {
      const path = [
        [2.05 * a, 0, -0.7],
        [2.97 * a, 2.22, -1.24],
        [2.67 * a, 4.65, -1.24],
        [1.87 * a, 5.99, -1.24],
      ];
      for (let i = 0; i < 3; i++)
        m.beam(dusk, 1.15 - i * 0.33, path[i], path[i + 1], i === 2 ? 0.02 : 0.66, 6);
      deathMask(m, 2.63 * a, 3.08, -0.84, 1.36);
      m.jewel(violet, 2.71 * a, 4.62, -0.96, 0.33, 1.04, 0.26);
      if (high) {
        m.beam(dusk, 0.53, [a * 2.7, 3.39, -1.2], [a * 0.75, 6.22, -0.57], 0.48, 6);
        m.jewel(light, a * 2.11, 5.88, -1.06, 0.22, 0.76, 0.26);
      }
    }
    if (high) crescent(m, 0, 6.43, -0.49, 1.53);
  }
}

function stable(m, p) {
  masonry(m, mortar, 0, 0.12, -0.36, 3.38, 0.31, 2.36);
  m.box(bark, 0, 1, -1.13, 3.14, 1.87, 0.26);
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.02;
    m.box(ink, x, 0.98, -0.88, 0.89, 1.8, 0.21);
    m.box(wood, x, 0.57, 0.62, 0.97, 0.84, 0.18);
    m.beam(plank, 0.09, [x - 0.43, 0.26, 0.74], [x + 0.44, 0.84, 0.74]);
    for (const s of both) {
      m.box(bark, x + s * 0.48, 1, 0.55, 0.16, 2.05, 0.18);
      m.box(gold, x + s * 0.48, 1.49, 0.55, 0.19, 0.13, 0.21);
      m.beam(i === 0 ? steel : ivory, 0.12, [x + s * 0.13, 1.57, 0.21], [x + s * 0.21, 1.92, 0.26], 0.11, 5);
    }
    m.rock(i === 0 ? ivory : wood, x, 1.36, 0.18, 0.53, 0.79, 0.65);
    m.rock(i === 0 ? limestone : bark, x, 1.2, 0.54, 0.43, 0.56, 0.61, 0.3);
    m.box(ink, x, 1.19, 0.69, 0.49, 0.085, 0.31);
  }
  gable(m, p, 0, 1.91, -0.28, 3.54, 2.32, 1.09);
  for (const s of both) {
    for (const z of [0.91, 1.65]) m.box(wood, s * 1.48, 0.42, z, 0.14, 0.98, 0.14);
    for (const y of [0.38, 0.78]) m.box(plank, s * 1.48, y, 1.24, 0.15, 0.092, 0.99);
    standard(m, p, s * 1.52, 0.8, 1.54, 0.95);
  }
  for (let i = 0; i < 4; i++)
    m.painted(tile.wool, boulder, 0xcc9d46, -1.01 + 0.32 * i, 0.18, 1.03, 0.53, 0.41, 0.49);
  sunburst(m, 0, 1.94, 0.98, 0.82);
}

function basilica(m, p) {
  m.post(8, 0.96, p.shadow, 0, 0.19, 0, 4.11, 0.41, 3.91);
  m.post(8, 0.94, ivory, 0, 0.52, 0, 3.54, 0.61, 3.45);
  for (const s of both) {
    turret(m, p, s * 1.21, -0.21, 0.99, 2.93, true);
    pinion(m, 0.36 * s, 2.57, 0.25, s, 1.99, 1.26);
    masonry(m, p.wall, s * 0.93, 1.56, 0.99, 0.35, 2.21, 0.44);
    m.box(gold, s * 0.93, 2.49, 0.99, 0.46, 0.24, 0.51);
  }
  m.post(10, 1, p.wall, 0, 1.64, -0.52, 1.69, 2.81, 1.75);
  m.post(12, 0.71, gold, 0, 3.27, -0.52, 2.41, 0.64, 2.41);
  m.post(12, 0.33, light, 0, 3.77, -0.52, 1.75, 0.45, 1.75);
  gate(m, p, 1.29, 2.06, 1.11);
  sunburst(m, 0, 2.95, 0.94, 1.68);
  standard(m, p, 0, 3.81, -0.5, 0.88);
  for (let i = 0; i < 4; i++) masonry(m, ivory, 0, 0.15 + i * 0.14, 1.96 - 0.22 * i, 1.62, 0.26, 0.4);
}

function den(m, p) {
  m.painted(tile.stone, boulder, 0x534d3b, 0, 0.71, -0.21, 3.54, 2.42, 3.35);
  m.rock(0x151a15, 0, 0.67, 0.75, 2.07, 2.29, 1.44);
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 9;
    m.painted(
      tile.stone,
      boulder,
      0x8b8266,
      Math.cos(a) * 1.03,
      0.34 + Math.sin(a) * 1.32,
      1.03,
      0.63,
      0.72,
      0.62,
      0,
      j,
      a,
    );
  }
  for (const a of both) {
    for (let j = 0; j < 3; j++) {
      const end = [a * (1.05 - 0.35 * j), 1.91 + 0.13 * j, 0.21 - 0.19 * j];
      m.beam(bark, 0.38, [a * 1.52, 0.03, 1.01 - j], end, 0.64, 7);
      m.beam(wood, 0.31, end, [a * 1.69, 2.19, 0.47 - 0.38 * j], 0.22, 6);
      leafCrown(m, end, 0.86, 0.46, 0x9bc844);
    }
    m.jewel(mint, a * 0.26, 0.95, 1.444, 0.19, 0.091, 0.13, 0, 0, 0.31 * a);
    m.beam(ivory, 0.23, [a * 0.72, 1.65, 1.24], [a * 0.55, 0.89, 1.41], 0.04, 6);
  }
  standard(m, p, -0.86, 1.89, 0, 0.82);
}
function skybough(m, p) {
  m.painted(tile.timber, column(11, 0.41), bark, 0, 1.83, 0, 2.06, 3.72, 1.93);
  for (let i = 0; i < 9; i++) {
    const a = (i * 2 * pi) / 9;
    const at = (r, h) => [r * Math.sin(a), h, r * Math.cos(a)];
    m.beam(wood, 0.58, at(1.97, 0.04), at(0.47, 1.87), 0.49, 7);
    m.beam(bark, 0.45, at(0.5, 1.71), at(1.46, 3), 0.43, 6);
    leafCrown(m, at(1.43, 2.87 + 0.27 * Math.cos(i * 2.42)), 1.06, 0.53, 0x90bd4d);
    for (let j = 0; j < 3; j++)
      m.beam(
        j % 2 ? plank : wood,
        0.17,
        at(1.33 + j * 0.14, 3.15 + j * 0.25),
        [1.63 * Math.sin(a + 0.91), 3.46 + j * 0.22, 1.63 * Math.cos(a + 0.91)],
        0.66,
        6,
      );
    m.beam(bark, 0.176, at(1.38, 3.14), at(1.88, 4.14), 0.02, 6);
  }
  for (const a of both) {
    m.painted(tile.wool, cluster, 0x9cf1b2, a * 0.36, 3.94, 0, 0.75, 1.13, 0.75, 0, 0, -a * 0.35);
    m.beam(gold, 0.13, [a * 0.35, 3.79, 0.39], [a * 0.06, 4.11, 0.21], 0.21);
    lantern(m, a * 1.31, 2.37, 1.01, 0.81);
  }
  standard(m, p, -1.17, 3.33, -1.16, 1.17);
}

function pit(m, p) {
  m.post(12, 1.07, p.shadow, 0, 0.31, 0, 3.42, 0.67, 3.42);
  m.post(12, 1, 0x8b4726, 0, 0.65, 0, 3.34, 0.12, 3.36);
  for (let j = 0; j < 16; j++) {
    const a = (pi * j) / 8,
      at = (r, h) => [Math.sin(a) * r, h, Math.cos(a) * r];
    if (j === 0 || j === 1 || j === 15) continue;
    const y = 1.42 - 0.73 * Math.cos(a);
    m.box(j % 2 ? wood : bark, ...at(1.6, y * 0.5), 0.66, y, 0.25, 0, a);
    m.box(ironwork, ...at(1.61, y - 0.11), 0.67, 0.26, 0.39, 0, a);
    m.beam(ivory, 0.25, at(1.67, y), at(1.89, y + 0.56), 0.03, 6);
    m.jewel(ember, ...at(1.83, y - 0.09), 0.21, 0.21, 0.21);
  }
  for (const s of both) {
    m.beam(ironwork, 0.59, [s * 1.25, 0, 1.04], [s * 1.62, 2.03, 1.05], 0.8, 7);
    m.beam(gold, 0.44, [s * 1.62, 2.02, 1.05], [s * 1.36, 2.56, 1], 0.62, 7);
    m.beam(ivory, 0.28, [s * 1.36, 2.56, 1], [s * 0.72, 2.89, 1.01], 0.03, 6);
    m.beam(bark, 0.16, [s * 0.72, 0.64, -1.39], [-s * 0.78, 2.88, -1.45], 0.74, 6);
    m.rock(ironwork, s * 0.72, 2.82, -1.45, 0.72, 0.87, 0.48, -0.1, 0.12, -s * 0.55);
    m.beam(silver, 0.21, [s * 0.7, 2.83, -1.45], [s * 1.32, 2.63, -1.45], 0.19, 5);
  }
  deathMask(m, 0, 2.16, -1.19, 1.79);
  standard(m, p, -1.6, 1.4, -0.15, 0.94);
  for (let i = 0; i < 3; i++) masonry(m, mortar, 0, 0.11 + i * 0.21, 1.98 - 0.22 * i, 1.37, 0.23, 0.56);
}

function foundry(m, p) {
  m.post(12, 0.89, p.shadow, 0, 0.38, 0, 4.03, 0.78, 3.96);
  kiln(m, 0, 0.2, -0.43, 1.79);
  for (const s of both) {
    kiln(m, s * 1.36, 0.5, -0.77, 1.01);
    m.beam(ironwork, 0.61, [s * 1.48, 0.23, 0.74], [s * 0.75, 2.91, -0.26], 0.55, 6);
    m.beam(ivory, 0.41, [s * 1.48, 1, 0.84], [s * 2.05, 2.67, 0.75], 0.04, 6);
    m.box(ironwork, 0.69 * s, 0.87, 1.12, 0.23, 0.4, 1.98);
    for (let j = 0; j < 3; j++)
      m.box(j % 2 ? 0xffae16 : ember, s * 0.27, 0.85, 1.88 - j * 0.52, 0.58, 0.08, 0.53);
  }
  m.box(ink, 0, 1.48, 1.03, 1.34, 1.33, 0.38);
  for (let i = -2; i <= 2; i++) m.box(i % 2 ? ember : 0xffc42e, 0.22 * i, 1.37, 1.24, 0.128, 0.97, 0.11);
  deathMask(m, 0, 2.26, 1.01, 2.07);
  standard(m, p, 1.34, 2.68, -0.71, 0.78);
}

function runehall(m, p) {
  m.post(12, 0.89, p.shadow, 0, 0.16, 0, 3.65, 0.38, 3.65);
  m.post(12, 0.94, aurora, 0, 0.35, 0, 2.97, 0.18, 2.97);
  m.post(8, 0.98, p.tile, 0, 0.43, 0, 2.64, 0.03, 2.64);
  for (let i = 1; i < 8; i++) {
    const a = (i * pi) / 4,
      at = (r, h) => [Math.sin(a) * r, h, Math.cos(a) * r];
    const height = 2.29 - Math.cos(a) * 0.66;
    m.painted(tile.stone, column(6, 0.76), p.shadow, ...at(1.52, height * 0.5), 0.67, height, 0.65, 0.12, a);
    m.post(6, 0.71, p.wall, ...at(1.52 + 0.061 * height, height), 0.67, 0.27, 0.65, 0.12, a);
    m.beam(glacier, 0.092, at(1.147, 0.58), at(1.292, height - 0.3), 0.92, 5);
    for (const dir of both) {
      const start = at(1.22, height * 0.47);
      m.beam(glacier, 0.063, start, [
        start[0] + 0.21 * dir * Math.cos(a),
        height * 0.47 + 0.31,
        start[2] - 0.21 * dir * Math.sin(a),
      ]);
    }
  }
  prismatic(m, 0, 1.69, 0, 2.4);
  for (const s of both) prismatic(m, 0.73 * s, 0.87, 0.29, 1.69, -0.4 * s);
  standard(m, p, -1.19, 1.28, 1.14, 0.81);
}
function vault(m, p) {
  for (let i = 0; i < 4; i++)
    m.post(
      10,
      0.95,
      i % 2 ? p.wall : p.shadow,
      0,
      0.13 + i * 0.25,
      -0.13,
      4.12 - i * 0.28,
      0.27,
      3.98 - i * 0.28,
    );
  const at = (a, r) => [Math.sin(a) * r, 2.35 + Math.cos(a) * r, -0.27];
  m.painted(tile.silk, column(16, 1), 0x0d5179, 0, 2.35, -0.24, 2.89, 0.11, 2.89, pi / 2);
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8,
      b = a + pi / 8;
    m.beam(p.shadow, 0.56, at(a, 1.43), at(b, 1.43), 0.98, 8);
    m.beam(glacier, 0.11, at(a, 1.22), at(b, 1.22), 1, 5);
    m.jewel(
      i % 2 ? frost : glacier,
      ...at(a, 1.45).map((n, j) => (j === 2 ? 0.043 : n)),
      0.24,
      0.33,
      0.15,
      0,
      0,
      -a,
    );
    const rad = 0.65 + 0.18 * Math.sin(i * 2.36);
    m.beam(
      aurora,
      0.07,
      at(a, rad).map((n, j) => (j === 2 ? -0.14 : n)),
      at(b, 0.9).map((n, j) => (j === 2 ? -0.14 : n)),
      0.1,
    );
  }
  m.jewel(frost, 0, 2.33, -0.04, 0.71, 1.62, 0.38);
  for (const s of both) {
    for (let i = 0; i < 4; i++)
      prismatic(m, s * (1.14 + 0.19 * i), 1.11 + i * 0.27, 1.25 - 0.58 * i, 1.33 + i * 0.44, -s * 0.22);
    lantern(m, s * 0.73, 1.28, 1.08, 1.09);
  }
  standard(m, p, 0, 3.89, -0.3, 0.67);
}

function ossuary(m, p) {
  m.post(8, 0.92, p.shadow, 0, 0.31, 0, 3.54, 0.61, 3.39);
  m.post(8, 0.82, p.wall, 0, 1.13, -0.33, 2.26, 1.58, 1.92);
  m.post(8, 0.71, dusk, 0, 2.05, -0.33, 2.39, 0.44, 2.1);
  deathMask(m, 0, 1.67, 0.43, 3.71);
  m.jewel(violet, 0, 2.59, -0.33, 0.72, 1.54, 0.72);
  for (const a of both) {
    for (let i = 0; i < 5; i++) {
      const z = 1.07 - 0.57 * i;
      const elbow = [a * 1.65, 1.49 + i * 0.24, z];
      m.beam(0xc1a686, 0.36, [a * 1.24, 0.18, z], elbow, 0.81, 6);
      m.beam(ivory, 0.29, elbow, [a * (1.23 - 0.12 * i), 1.91 + 0.32 * i, z - 0.31], 0.05, 6);
      m.rock(light, elbow[0], elbow[1], z, 0.39, 0.51, 0.34);
    }
    lantern(m, a * 0.93, 0.88, 1.42, 1.07);
  }
  standard(m, p, -1.19, 2.33, -1.12, 0.76);
}

function spire(m, p) {
  m.post(9, 0.87, p.shadow, 0, 0.38, 0, 3.94, 0.78, 3.91);
  m.post(9, 0.91, p.wall, 0, 0.79, 0, 3.64, 0.23, 3.55);
  m.post(12, 1, 0x22112e, 0, 0.93, 0, 2.67, 0.11, 2.67);
  for (const side of both) {
    const low = [side * 0.79, 0.84, 0.19],
      mid = [side * 1.45, 2.13, -0.18],
      high = [side * 1.21, 3.44, -0.41];
    m.beam(p.wall, 0.92, low, mid, 0.81, 6);
    m.beam(dusk, 0.77, mid, high, 0.53, 6);
    m.beam(light, 0.44, high, [0.51 * side, 4.03, -0.56], 0.02, 6);
    deathMask(m, mid[0], mid[1], 0.14, 1.16);
    for (let i = 0; i < 3; i++) {
      const x = side * (1.07 + 0.23 * i);
      m.jewel(violet, x, 1.32 + 0.35 * i, 1.22 - 0.6 * i, 0.35, 0.92, 0.41, 0, 0, -0.29 * side);
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    m.jewel(
      i % 2 ? 0x8d4fda : 0xcd72ff,
      0.37 * Math.cos(a),
      1.98 + 0.73 * Math.sin(a),
      0.19,
      0.11,
      0.29,
      0.12,
      0,
      0,
      a,
    );
  }
  m.jewel(0x9d42da, 0, 2, 0.02, 1.46, 2.24, 1.16);
  m.jewel(0x140a24, 0, 2, 0.21, 1.28, 2.08, 1.08);
  crescent(m, 0, 4.39, -0.41, 1.01);
  standard(m, p, -1.21, 1.07, 1.44, 0.85);
}
const schools = { stable, basilica, den, skybough, pit, foundry, runehall, vault, ossuary, spire };

// Each moving part is a single batched mesh. Joints are authored in bind-pose
// coordinates so tips, strides and shoulders follow the same transforms.
function part(parent, name, m, x, y, z) {
  const piece = m.finish(x, y, z);
  piece.name = name;
  piece.position.sub(vec(...(parent.userData.pivot || [0, 0, 0])));
  piece.userData.pivot = [x, y, z];
  parent.add(piece);
  return piece;
}
function jewelBand(m, p, x, y, z, w) {
  m.post(8, 0.97, p.cloth, x, y, z, w, 0.17, w);
  m.post(8, 1, gold, x, y + 0.097, z, w * 1.027, 0.048, w * 1.027);
  m.jewel(p.trim, x, y, z + w * 0.54, 0.13, 0.22, 0.09);
}
function quadruped(root, p, kind) {
  const horse = kind === 'lancer',
    cat = kind === 'lynx';
  const y = horse ? 1.12 : cat ? 0.84 : 1.83;
  const hide = horse ? 0x68402b : cat ? 0x17463d : 0x1c806d;
  const mail = horse ? steel : cat ? 0x6aa74a : 0x32864d,
    eye = horse ? ink : mint;
  const m = new Sculpt();
  m.painted(tile.wool, cluster, hide, 0, y, 0, 0.97, 0.98, 2.16);
  m.painted(tile.wool, cluster, hide, 0, y, -0.61, 1.02, 0.98, 0.97);
  m.rock(mail, 0, y + 0.093, 0.5, 1.126, 1.01, 1.16);
  m.box(p.cloth, 0, y + 0.17, -0.16, 1.069, 0.72, 0.91);
  for (const a of both) {
    m.box(gold, a * 0.54, y - 0.133, -0.16, 0.067, 0.1, 0.951);
    m.jewel(p.trim, a * 0.54, y + 0.1, -0.16, 0.118, 0.394, 0.311);
    for (let i = 0; i < 4; i++)
      m.jewel(mail, a * 0.36, y + 0.45, -0.78 + i * 0.35, 0.38, 0.35, 0.52, -0.4, 0, -0.32 * a);
  }
  if (horse) {
    m.rock(ink, 0, y + 0.49, -0.16, 0.96, 0.28, 0.93);
    m.post(8, 0.79, p.cloth, 0, y + 0.75, -0.14, 0.74, 0.64, 0.64);
    m.post(8, 0.98, steel, 0, y + 1.19, -0.1, 0.54, 0.49, 0.47);
    m.rock(silver, 0, y + 1.39, -0.1, 0.62, 0.36, 0.56);
    m.box(ink, 0, y + 1.21, 0.138, 0.43, 0.1, 0.06);
    m.beam(p.cloth, 0.26, [0, y + 1.46, -0.11], [0, y + 1.73, -0.5], 0.55, 6);
    m.beam(p.trim, 0.15, [0, y + 1.73, -0.5], [0, y + 1.61, -0.87], 0.1, 6);
    for (const a of both) {
      m.beam(ironwork, 0.22, [a * 0.25, y + 0.59, -0.13], [a * 0.56, y + 0.22, 0.04]);
      m.beam(bootLeather, 0.19, [a * 0.56, y + 0.22, 0.04], [a * 0.56, y - 0.21, -0.21]);
      m.rock(gold, a * 0.37, y + 0.97, -0.09, 0.49, 0.42, 0.56);
    }
    m.rock(steel, -0.53, y + 0.76, 0.16, 0.64, 0.91, 0.31);
    m.jewel(p.cloth, -0.53, y + 0.76, 0.29, 0.55, 0.84, 0.12);
    m.beam(p.trim, 0.062, [-0.48, y + 0.7, 0.16], [0, y + 0.66, 1.05]);
  }
  const torso = part(root, 'torso', m, 0, y, 0);
  const neck = new Sculpt();
  const ny = y + (horse ? 0.68 : cat ? 0.12 : 0.33);
  neck.beam(hide, 0.72, [0, y + 0.06, 0.52], [0, ny, 1], 0.75, 8);
  neck.painted(tile.wool, cluster, hide, 0, ny, 1.02, 0.794, 0.689, 0.777);
  neck.rock(horse ? 0x44372e : hide, 0, ny - 0.16, 1.37, 0.537, 0.449, 0.667, 0.37);
  neck.rock(ink, 0, ny - 0.19, 1.61, 0.41, 0.21, 0.23);
  neck.jewel(horse ? gold : mint, 0, ny + 0.28, 1.17, 0.43, 0.27, 0.64, 0.59);
  for (const a of both) {
    neck.jewel(eye, a * 0.24, ny + 0.064, 1.322, 0.147, 0.083, 0.183, 0, 0, a * 0.27);
    neck.beam(hide, 0.219, [a * 0.21, ny + 0.19, 0.98], [a * 0.39, ny + 0.57, 0.81], 0.01, 6);
    if (horse) {
      neck.rock(steel, a * 0.27, ny + 0.12, 0.91, 0.28, 0.46, 0.62);
      neck.beam(gold, 0.09, [a * 0.29, ny - 0.12, 1.24], [a * 0.24, ny - 0.28, 1.4]);
    } else {
      neck.beam(ivory, 0.137, [a * 0.211, ny - 0.16, 1.51], [a * 0.163, ny - 0.56, 1.586], 0.043, 6);
      for (let j = 0; j < 4; j++)
        neck.beam(
          j % 2 ? mint : mail,
          0.203,
          [a * 0.24, ny + 0.07 - 0.089 * j, 0.924],
          [a * (0.59 + j * 0.044), ny + 0.49 - j * 0.251, 0.512],
          0.024,
          5,
        );
    }
  }
  if (!horse) neck.jewel(p.cloth, 0, ny + 0.28, 1.34, 0.23, 0.23, 0.21);
  part(torso, 'muzzle', neck, 0, y, 0.48);
  const tail = new Sculpt();
  const end = [0.49, y + (horse ? -0.71 : 0.23), horse ? -1.36 : -2.01];
  tail.beam(horse ? 0x322324 : hide, 0.26, [0, y + 0.11, -0.77], [0.21, y + 0.02, -1.2], 0.68, 7);
  tail.beam(horse ? 0x322324 : hide, 0.19, [0.21, y + 0.02, -1.2], end, horse ? 0.96 : 0.37, 7);
  if (!horse) tail.jewel(mint, ...end, 0.26, 0.16, 0.67, -0.26, -0.43);
  part(torso, 'tail', tail, 0, y + 0.1, -0.74);
  if (horse) {
    const lance = new Sculpt();
    lance.beam(steel, 0.236, [0.359, y + 0.91, -0.096], [0.68, y + 0.64, 0.27], 0.81, 7);
    lance.beam(plank, 0.113, [0.72, y + 0.52, -0.53], [0.72, y + 0.98, 2.19], 0.57, 6);
    lance.beam(gold, 0.36, [0.72, y + 0.715, 0.57], [0.72, y + 0.839, 1.404], 0.22, 7);
    lance.beam(silver, 0.24, [0.72, y + 0.98, 2.19], [0.72, y + 1.08, 2.85], 0.026, 6);
    panel(
      lance,
      tile.silk,
      p.cloth,
      [0.72, y + 0.96, 2.08],
      [0.72, y + 0.91, 1.79],
      [0.87, y + 0.64, 1.49],
      [0.96, y + 0.52, 1.78],
    );
    part(torso, 'weapon', lance, 0.36, y + 0.91, -0.096);
  }
  for (const a of both) {
    for (const b of both) {
      const leg = new Sculpt();
      const x = a * 0.33,
        z = b * 0.63,
        hip = horse ? 1.08 : cat ? 0.806 : 1.61,
        foot = horse || cat ? 0.112 : 0.89;
      const knee = [x, hip * 0.5 + foot * 0.5, z + (b === 1 ? 0.122 : -0.225)],
        paw = [x, foot, z];
      leg.beam(hide, 0.365, [x, hip, z], knee, 0.62, 7);
      leg.beam(hide, 0.238, knee, paw, 0.71, 7);
      leg.rock(mail, ...knee, 0.32, 0.36, 0.33);
      leg.rock(horse ? ink : hide, x, foot, z + 0.051, 0.297, 0.236, 0.382);
      if (!horse)
        for (let i = -1; i <= 1; i++)
          leg.beam(
            ivory,
            0.068,
            [x + i * 0.092, foot, z + 0.132],
            [x + i * 0.096, foot - 0.055, z + 0.287],
            0.02,
            5,
          );
      part(root, 'leg' + a + ':' + b, leg, x, hip, z);
    }
    if (!horse && !cat) {
      const wing = new Sculpt();
      pinion(wing, 0.367 * a, y + 0.21, 0.22, a, 2.33, 0.94, true);
      part(torso, 'wing' + a, wing, 0.367 * a, y + 0.21, 0.22);
    }
  }
}

function weaver(root, p) {
  const m = new Sculpt();
  m.rock(dusk, 0, 0.93, 0.31, 1.13, 0.88, 1.26);
  m.add(cluster, 0x361a50, 0, 1.21, -0.59, 1.53, 1.31, 1.56);
  m.jewel(p.cloth, 0, 1.85, -0.59, 0.79, 0.19, 0.98);
  for (const a of both) {
    for (let i = 0; i < 3; i++) {
      m.jewel(violet, 0.153 * a * (i + 1), 1.11 - 0.076 * i, 0.866 - 0.056 * i, 0.139, 0.18, 0.134);
      m.beam(violet, 0.075, [0.13 * a, 1.83, -0.91 + i * 0.36], [0.71 * a, 1.42, -0.73 + i * 0.36], 0.749, 5);
    }
    m.beam(ivory, 0.225, [a * 0.317, 0.92, 0.696], [a * 0.34, 0.77, 1.201], 0.62, 7);
    m.beam(ivory, 0.142, [a * 0.34, 0.77, 1.201], [a * 0.138, 0.56, 1.181], 0.023, 6);
    for (let j = 0; j < 4; j++) {
      const l = new Sculpt();
      const z = (j - 1.5) * 0.321;
      const base = [a * 0.39, 0.874, z],
        knee = [a * (1.19 - 0.14 * Math.abs(z)), 1.52, z * 2.15],
        end = [a * (1.42 - 0.528 * Math.abs(z)), 0.02, z * 3.01];
      l.beam(dusk, 0.201, base, knee, 0.836, 7);
      l.beam(0x3a2e58, 0.198, knee, end, 0.125, 7);
      l.jewel(violet, ...knee, 0.307, 0.379, 0.289);
      l.beam(
        ivory,
        0.061,
        knee,
        end.map((n, i) => n * 0.51 + 0.49 * knee[i]),
        0.16,
      );
      part(root, 'foot' + a + ':' + j, l, ...base);
    }
  }
  deathMask(m, 0, 1.77, -0.12, 0.87);
  part(root, 'torso', m, 0, 0.9, 0);
}
function ram(root, p) {
  const chassis = new Sculpt();
  chassis.box(bark, 0, 0.73, 0, 1.43, 0.62, 2.23);
  chassis.box(ironwork, 0, 0.98, 0, 1.53, 0.38, 2.36);
  chassis.post(8, 0.91, 0x45383a, 0, 1.35, -0.52, 1.04, 0.64, 1.01);
  for (let i = 0; i < 5; i++) {
    chassis.box(0x8a291d, 0, 1.24, -0.85 + i * 0.42, 1.47, 0.38, 0.38);
    chassis.box(ironwork, 0, 1.46, -0.85 + i * 0.42, 1.58, 0.13, 0.115);
  }
  for (const a of both) {
    chassis.post(7, 1.13, ironwork, a * 0.51, 1.7, -0.88, 0.32, 0.86, 0.32);
    chassis.post(7, 0.96, ember, a * 0.51, 2.14, -0.88, 0.37, 0.17, 0.37);
    chassis.jewel(sun, a * 0.51, 2.24, -0.88, 0.197, 0.421, 0.225);
    for (let i = 0; i < 4; i++) {
      const z = -0.78 + i * 0.51;
      chassis.beam(ivory, 0.194, [a * 0.68, 1.32, z], [a * 1.04, 1.81, z - 0.22], 0.038, 5);
    }
    for (const b of both) {
      const tyre = new Sculpt();
      const x = a * 0.842,
        z = b * 0.678;
      tyre.post(12, 1, ink, x, 0.528, z, 1.026, 0.41, 1.026, 0, 0, pi * 0.5);
      tyre.post(10, 1, 0x824c31, x + 0.231 * a, 0.528, z, 0.89, 0.12, 0.89, 0, 0, pi * 0.5);
      tyre.post(8, 1, steel, x + 0.302 * a, 0.528, z, 0.51, 0.11, 0.51, 0, 0, pi * 0.5);
      for (let i = 0; i < 9; i++) {
        const angle = (i * 2 * pi) / 9;
        tyre.box(
          ironwork,
          x,
          0.528 + 0.49 * Math.cos(angle),
          z + 0.49 * Math.sin(angle),
          0.48,
          0.111,
          0.262,
          angle,
        );
        tyre.jewel(
          gold,
          x + 0.324 * a,
          0.528 + 0.36 * Math.cos(angle),
          z + 0.36 * Math.sin(angle),
          0.085,
          0.096,
          0.084,
        );
      }
      part(root, 'wheel' + a + ':' + b, tyre, x, 0.528, z);
    }
  }
  standard(chassis, p, 0.1, 1.44, -0.69, 0.778);
  const torso = part(root, 'torso', chassis, 0, 0.89, 0);
  const charge = new Sculpt();
  charge.post(8, 0.95, ironwork, 0, 1.25, 0.838, 0.924, 1.84, 0.924, pi / 2);
  charge.post(8, 0.97, 0x892818, 0, 1.25, 1.54, 1.248, 0.46, 1.248, pi / 2);
  deathMask(charge, 0, 1.25, 1.88, 1.74);
  for (const a of both) {
    charge.beam(brass, 0.42, [0.376 * a, 1.29, 1.482], [0.943 * a, 1.542, 1.679], 0.81, 7);
    charge.beam(ivory, 0.326, [0.943 * a, 1.542, 1.679], [0.795 * a, 1.924, 2.419], 0.051, 7);
    charge.beam(steel, 0.289, [a * 0.71, 0.7, 1.111], [a * 0.678, 0.392, 1.954], 0.048, 6);
  }
  part(torso, 'weapon', charge, 0, 1.25, 0.34);
}

function astral(root, p, kind) {
  const ice = kind === 'oracle',
    angel = kind === 'seraphim',
    wraith = kind === 'revenant';
  const y = ice ? 0.05 : angel ? 0.92 : 0.59;
  const cloth = ice ? 0x1f5980 : angel ? ivory : dusk;
  const border = ice ? glacier : angel ? gold : violet;
  const mail = ice ? 0xb4d9ec : angel ? light : 0x41314d;
  const body = new Sculpt();
  contour(body, tile.silk, cloth, [
    [y, 0, -0.16, 0.66, 0.52],
    [y + 0.26, 0, -0.11, 0.57, 0.48],
    [y + 0.92, 0, 0, 0.27, 0.31],
    [y + 1.48, 0, 0.02, 0.47, 0.33],
    [y + 1.69, 0, 0, 0.295, 0.26],
  ]);
  jewelBand(body, p, 0, y + 0.98, 0, 0.713);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    const at = (r, h) => [r * Math.sin(a), h + y, (r - 0.08) * Math.cos(a) - 0.17 * (1 - h)];
    body.beam(i % 2 ? border : p.cloth, 0.156, at(0.34, 1.01), at(0.665, 0.054 - 0.076 * (i % 2)), 0.754, 5);
    if (wraith)
      body.jewel(
        i % 2 ? 0x633281 : violet,
        ...at(0.517, 0.03),
        0.177,
        0.799,
        0.183,
        0.41,
        0,
        0.2 * Math.sin(a),
      );
  }
  body.rock(mail, 0, y + 1.42, 0.047, 0.993, 0.671, 0.735);
  body.jewel(border, 0, y + 1.46, 0.39, 0.335, 0.551, 0.223);
  if (wraith) {
    body.rock(dusk, 0, y + 1.918, -0.08, 0.84, 0.83, 0.767);
    deathMask(body, 0, y + 1.932, 0.132, 1.147);
    horns(body, 0, y + 2.01, -0.048, 1.362);
  } else if (angel) {
    body.rock(silver, 0, y + 1.931, 0.018, 0.638, 0.746, 0.662);
    body.box(ink, 0, y + 1.942, 0.305, 0.457, 0.092, 0.136);
    body.beam(gold, 0.132, [0, y + 1.819, 0.36], [0, y + 2.369, 0.223], 0.363, 6);
    sunburst(body, 0, y + 2.214, -0.174, 1.091, true);
  } else {
    body.rock(0x436d8f, 0, y + 1.93, 0, 0.751, 0.762, 0.683);
    body.rock(0x162332, 0, y + 1.867, 0.173, 0.582, 0.541, 0.431);
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.088;
      body.beam(
        frost,
        0.14,
        [x, y + 1.86, 0.347],
        [x * 1.1, y + 1.243 + 0.127 * Math.abs(i), 0.477],
        0.075,
        6,
      );
    }
    prismatic(body, 0, y + 2.187, 0.116, 0.687);
    for (const side of both) body.jewel(glacier, 0.11 * side, y + 1.975, 0.374, 0.164, 0.102, 0.063);
  }
  for (const a of both) {
    body.rock(mail, 0.46 * a, y + 1.609, 0, 0.63, 0.433, 0.66);
    for (let i = 0; i < 3; i++) {
      const x = a * (0.439 + i * 0.133);
      if (ice) prismatic(body, x, y + 1.757, -0.101, 0.57 + i * 0.161, -a * 0.63);
      else
        body.beam(
          angel ? gold : ivory,
          0.144,
          [x, y + 1.652, -0.057],
          [x * 1.473, y + 1.937 + i * 0.105, -0.306],
          0.041,
          6,
        );
    }
  }
  const torso = part(root, 'torso', body, 0, y + 1, 0);
  for (const a of both) {
    if (angel) {
      const wing = new Sculpt();
      pinion(wing, a * 0.281, y + 1.518, -0.23, a, 1.79, 1.19);
      pinion(wing, a * 0.279, y + 0.935, -0.167, a, 1.141, 0.645);
      part(torso, 'wing' + a, wing, a * 0.28, y + 1.42, -0.21);
    }
    const arm = new Sculpt(),
      x = a * 0.733;
    arm.beam(p.cloth, 0.299, [a * 0.422, y + 1.499, 0], [a * 0.691, y + 1.091, 0.126], 0.95, 6);
    arm.beam(mail, 0.243, [a * 0.692, y + 1.108, 0.111], [x, y + 1.31, 0.491], 1, 6);
    arm.rock(ink, x, y + 1.331, 0.499, 0.269, 0.299, 0.239);
    if (a === 1) {
      arm.beam(angel ? gold : ink, 0.103, [x, y + 0.153, 0.5], [x, y + 2.47, 0.5], 0.78, 7);
      for (const h of [0.39, 1.09, 1.58, 2.021])
        arm.post(6, 0.919, border, x, y + h, 0.5, 0.176, 0.136, 0.175);
      if (wraith) {
        const arch = (t) => [x - 1.66 * t, y + 2.447 - 0.979 * t * t, 0.5 + 0.282 * t];
        for (let i = 0; i < 7; i++)
          arm.beam(i % 2 ? violet : 0xebc4ff, 0.287 - i * 0.035, arch(i / 7), arch((i + 1) / 7), 0.731, 5);
        arm.jewel(border, x, y + 2.39, 0.5, 0.391, 0.768, 0.332);
      } else if (angel) sunburst(arm, x, y + 2.314, 0.5, 0.835);
      else prismatic(arm, x, y + 2.176, 0.5, 1.152);
    } else {
      arm.jewel(border, x, y + 1.608, 0.58, 0.323, 0.403, 0.328);
    }
    part(torso, a === 1 ? 'weapon' : 'other', arm, a * 0.432, y + 1.465, 0);
  }
}

function giant(root, p, kind) {
  const ice = kind === 'colossus';
  const stone = ice ? 0x226085 : 0x5e251d;
  const metal = ice ? 0x98ddeb : ironwork;
  const accent = ice ? glacier : ember;
  const skin = ice ? 0x457fa1 : 0x8cab48;
  root.scale.setScalar(ice ? 1.12 : 0.991);
  const m = new Sculpt();
  m.rock(stone, 0, 1.319, -0.07, 1.28, 0.84, 0.825);
  m.rock(skin, 0, 1.829, 0.04, 1.756, 1.187, 1.21);
  m.rock(metal, 0, 2.151, -0.2, 1.964, 0.831, 0.977);
  m.rock(skin, 0, 2.342, 0.317, 0.936, 0.836, 0.731);
  m.rock(stone, 0, 2.139, 0.546, 0.65, 0.429, 0.492);
  if (!ice) horns(m, 0, 2.551, 0.316, 1.895);
  for (const a of both) {
    m.jewel(accent, a * 0.173, 2.397, 0.659, 0.173, 0.092, 0.121, 0, 0, 0.4 * a);
    m.beam(metal, 0.114, [a * 0.36, 2.546, 0.671], [0, 2.421, 0.731]);
    if (!ice) m.beam(ivory, 0.148, [a * 0.211, 2.064, 0.734], [a * 0.307, 2.397, 0.798], 0.02, 6);
    m.beam(ice ? metal : bootLeather, 0.182, [a * 0.641, 2.261, 0.326], [-a * 0.382, 1.385, 0.448], 0.89);
    m.rock(metal, a * 0.87, 2.113, -0.041, 0.88, 0.771, 0.94);
    for (let j = 0; j < 4; j++) {
      if (ice)
        prismatic(
          m,
          a * (0.576 + 0.166 * j),
          2.44 + 0.136 * Math.cos(j),
          -0.15,
          1.166,
          -a * (0.257 + 0.15 * j),
        );
      else
        m.beam(
          j % 2 ? ivory : steel,
          0.211,
          [a * 0.9, 2.311, -0.331 + j * 0.221],
          [a * (1.171 + 0.1 * j), 2.813 - 0.05 * j, -0.362 + j * 0.231],
          0.04,
          5,
        );
    }
  }
  jewelBand(m, p, 0, 1.163, 0, 1.266);
  if (ice) m.jewel(glacier, 0, 1.749, 0.628, 0.556, 0.693, 0.212);
  else deathMask(m, 0, 1.543, 0.563, 0.83);
  const torso = part(root, 'torso', m, 0, 1.373, 0);
  for (const a of both) {
    const legs = new Sculpt();
    const x = a * 0.466;
    legs.beam(stone, 0.453, [a * 0.326, 1.264, 0.024], [x, 0.164, -0.071], 1.124, 6);
    legs.rock(metal, x, 0.593, 0.071, 0.543, 0.672, 0.562);
    legs.rock(ice ? stone : bootLeather, x, 0.218, 0.142, 0.683, 0.533, 0.842);
    legs.jewel(accent, x, 0.61, 0.333, 0.168, 0.346, 0.116);
    part(root, 'leg' + a, legs, a * 0.346, 1.137, 0);
    const arm = new Sculpt();
    const hand = [a * 1.091, 1.113, 0.661];
    arm.beam(skin, 0.494, [a * 0.86, 2.058, -0.123], [a * 1.141, 1.38, 0.059], 0.844, 6);
    arm.beam(metal, 0.532, [a * 1.132, 1.419, 0.03], hand, 1.32, 7);
    arm.rock(stone, ...hand, 0.828, 0.761, 0.812);
    if (ice) {
      for (let i = -1; i <= 1; i++)
        arm.jewel(glacier, a * 1.087 + i * 0.19, 1.119, 0.983, 0.287, 0.56, 0.437);
      prismatic(arm, 1.278 * a, 1.477, 0.278, 0.846, -0.699 * a);
    } else {
      arm.beam(wood, 0.165, [a * 1.084, 0.737, 0.331], [a * 1.12, 1.784, 1.259], 0.996, 7);
      arm.beam(ironwork, 0.562, [a * 1.116, 1.378, 0.869], [a * 1.154, 1.939, 1.411], 1.292, 7);
      for (let j = 0; j < 6; j++) {
        const angle = (j * pi) / 3;
        arm.beam(
          j % 2 ? silver : gold,
          0.18,
          [a * 1.133, 1.679, 1.153],
          [
            a * 1.13 + 0.613 * Math.cos(angle),
            1.67 + 0.464 * Math.sin(angle),
            1.17 - 0.464 * Math.sin(angle),
          ],
          0.049,
        );
      }
    }
    part(torso, a === 1 ? 'weapon' : 'other', arm, a * 0.818, 2.011, -0.07);
  }
}
const creature = {
  ...forestModels({ Sculpt, part, panel, cluster, tile }),
  spider,
  boar,
  lancer: quadruped,
  lynx: quadruped,
  drake: quadruped,
  weaver,
  juggernaut: ram,
  seraphim: astral,
  oracle: astral,
  revenant: astral,
  brute: giant,
  colossus: giant,
};
function bindCreature(kind, root, rig) {
  const torso = rig.getObjectByName('torso'),
    arm = rig.getObjectByName('weapon');
  const mouth = rig.getObjectByName('muzzle'),
    tail = rig.getObjectByName('tail');
  const tip = arm || mouth || torso;
  const point = vec(
    ...{
      lancer: [0.72, 2.2, 2.85],
      weaver: [0.1, 0.9, 1.05],
      stag: [0, 1.42, 1.23],
      scarab: [0, 1.252, 1.326],
      manta: [0, 1.2, 0.76],
      wyvern: [0, 1.72, 1.68],
      spider: [0.079, 0.308, 0.976],
      boar: [0.563, 1.006, 1.194],
      lynx: [0, 0.94, 1.49],
      drake: [0, 2.2, 1.46],
      brute: [1.14, 1.918, 1.433],
      colossus: [1.087, 1.08, 1.011],
      juggernaut: [0, 1.26, 2.24],
      revenant: [-0.83, 2.12, 0.771],
      seraphim: [0.733, 3.257, 0.49],
      oracle: [0.733, 2.36, 0.49],
    }[kind],
  ).sub(vec(...tip.userData.pivot));
  root.userData.tip = (out) => tip.localToWorld(out.copy(point));
  const air =
    kind === 'manta' || kind === 'wyvern' || kind === 'drake' || kind === 'revenant' || kind === 'seraphim';
  const giant = kind === 'brute' || kind === 'colossus';
  const wheels = kind === 'juggernaut';
  const seed = rig.id % 9;
  const parts = [];
  rig.traverse((obj) => {
    if (!obj.name) return;
    const side = obj.name.includes('-1') ? -1 : 1;
    const limb = obj.name.match(/^leg(-?1):(-?1)$/);
    const foot = obj.name.match(/^foot(-?1):(\d)$/);
    parts.push({ obj, x: obj.position.x, y: obj.position.y, z: obj.position.z, side, limb, foot });
  });
  root.userData.animate = (t, moving, age = Infinity, e) => {
    const death = t - (e?.deathTime ?? Infinity),
      fall = ease(death, 0.02, 0.741);
    const impact =
      pulse(t - (e?.hitTime ?? -Infinity), 0, 0.047, 0.095, 0.302) * (0.65 + (e?.hitForce ?? 0.3) * 0.5);
    const draw = pulse(age, 0, 0.117, 0.13, 0.22),
      attack = pulse(age, 0.112, 0.225, 0.272, 0.536);
    const action = attack - 0.63 * draw,
      gait = moving ? 1 - fall : 0,
      beat = t * (kind === 'lynx' ? 13 : 9.7) + seed;
    const bob = air ? 0.139 * Math.sin(t * 3.4 + seed) : wheels ? 0 : 0.073 * gait * Math.sin(2 * beat);
    rig.position.y = bob * (1 - fall) - (air ? 0.67 : 0.07) * fall;
    rig.position.z = (wheels ? 0.11 : 0.312) * action - 0.154 * impact;
    rig.rotation.z = fall * (wheels ? 0.242 : 1.04);
    for (const { obj, x, y, z, side, limb, foot } of parts) {
      obj.position.set(x, y, z);
      obj.rotation.set(0, 0, 0);
      if (obj === torso) {
        obj.rotation.x = 0.144 * action - 0.211 * impact + 0.046 * Math.cos(beat) * gait - 0.35 * fall;
        obj.rotation.y = giant ? -0.241 * action : 0.041 * Math.sin(t * 2.167 + seed);
        obj.position.y += (air ? 0 : 0.028 * Math.sin(t * 2.77 + seed)) - 0.126 * draw - 0.141 * impact;
      } else if (limb) {
        const phase = beat + (limb[1] === limb[2] ? 0 : pi);
        obj.rotation.x = (air ? 0.198 : 0.569) * gait * Math.sin(phase) + 0.279 * action;
        obj.position.y += 0.153 * Math.max(0, Math.cos(phase)) * gait;
      } else if (foot) {
        const phase = beat + pi * (Number(foot[2]) + (foot[1] === '1' ? 0 : 1));
        obj.rotation.z = side * (0.195 * gait * Math.max(0, Math.cos(phase)) + 0.473 * fall);
        obj.rotation.y = side * (0.267 * gait * Math.sin(phase) - 0.114 * action);
      } else if (obj.name.startsWith('wheel')) obj.rotation.x = moving ? beat * 0.73 : 0;
      else if (obj.name.startsWith('carapace')) {
        const brace = e?.shellUntil > t ? Math.min(1, (e.shellUntil - t) * 8) : 0;
        obj.rotation.z = side * ((1 - brace) * (0.29 + 0.11 * Math.sin(beat * 0.32)) - 0.14 * brace);
        obj.position.y -= 0.08 * brace;
      } else if (obj.name.startsWith('wing'))
        obj.rotation.z = side * (0.337 * Math.sin(beat * 0.697) - 0.208 * action - 0.711 * fall);
      else if (obj === mouth) {
        // A boar dips its tusks before the upswing. The spider bites down.
        const thrust = kind === 'boar' ? 0.44 * draw - 0.45 * attack : 0.22 * action;
        obj.rotation.x = thrust + 0.09 * Math.sin(beat) * gait - 0.4 * fall;
        if (kind === 'spider') obj.position.z += 0.24 * action;
        if (kind === 'stag') obj.rotation.x += 0.43 * action;
        if (kind === 'wyvern' && e?.tremor) obj.rotation.x += 0.38 + 0.07 * Math.cos(beat);
      } else if (obj === tail && kind === 'spider') {
        obj.rotation.x = 0.104 * Math.sin(beat * 0.34) + 0.429 * draw - 0.315 * attack;
      } else if (obj === tail) obj.rotation.y = 0.33 * Math.sin(t * 3.76 + seed);
      else if (obj.name.startsWith('leg')) obj.rotation.x = 0.402 * gait * side * Math.sin(beat);
      else if (obj === arm || obj.name === 'other') {
        if (wheels) obj.position.z += 0.48 * action;
        else if (kind === 'lancer') obj.rotation.x = 0.256 * action - 0.184;
        else if (giant) obj.rotation.x = -0.92 * draw + 0.41 * attack;
        else obj.rotation.x = 0.68 * action;
        if (kind === 'revenant' && obj === arm) obj.rotation.y = -1.02 * action;
        if (giant) obj.rotation.z = (obj === arm ? 1 : -1) * 0.23 * draw;
      }
    }
  };
}

const buildings = {
  ...schools,
  keep,
  tower: watch,
  barracks: hall,
  house: hall,
  outpost: hall,
  forge: hall,
};
const staticModels = { ...buildings, mine, wood: grove, siege };

// Approximate skylight from five directions once in the model's rest pose.
// A low resolution depth grid picks out recesses and the undersides of
// layered armor without an extra render pass for each copy of a unit.
function shadeRecesses(root) {
  root.updateMatrixWorld();
  const meshes = [];
  const bounds = new T.Box3();
  root.traverse((part) => {
    if (!part.isMesh) return;
    const { position, color } = part.geometry.attributes;
    const world = position.clone().applyMatrix4(part.matrixWorld);
    bounds.union(new T.Box3().setFromBufferAttribute(world));
    meshes.push({ world: world.array, colors: color.array });
  });
  const size = 40;
  const depth = new Float32Array(size * size);
  const center = bounds.getCenter(vec());
  const scale = (size - 2) / bounds.getSize(vec()).length();
  for (const [dx, dz] of [
    [0, 0],
    [0.77, 0],
    [-0.77, 0],
    [0, 0.77],
    [0, -0.77],
  ]) {
    depth.fill(-Infinity);
    for (const { world } of meshes) {
      for (let i = 0; i < world.length; i += 3) {
        const x = world[i] - center.x,
          y = world[i + 1] - center.y,
          z = world[i + 2] - center.z;
        const u = Math.floor(size / 2 + (x - dx * y) * scale * 0.78);
        const v = Math.floor(size / 2 + (z - dz * y) * scale * 0.78);
        const index = u + size * v;
        depth[index] = Math.max(depth[index], y + dx * x + dz * z);
      }
    }
    for (const { world, colors } of meshes) {
      for (let i = 0; i < world.length; i += 3) {
        const x = world[i] - center.x,
          y = world[i + 1] - center.y,
          z = world[i + 2] - center.z;
        const u = Math.floor(size / 2 + (x - dx * y) * scale * 0.78);
        const v = Math.floor(size / 2 + (z - dz * y) * scale * 0.78);
        const d = depth[u + size * v] - (y + dx * x + dz * z);
        if (d * scale < 0.55) continue;
        const factor = 1 - 0.119 * Math.min(1, (d * scale - 0.55) * 0.76);
        colors[i] *= factor;
        colors[i + 1] *= factor;
        colors[i + 2] *= factor;
      }
    }
  }
}

function sculpt(kind, team, race, hero, variant, tier) {
  const p = { ...teams[team], ...races[race], race, variant };
  const root = new T.Group();
  // Champion identity is independent of army colors in legacy saves.
  if (kind === 'hero') {
    p.champion = hero;
    p.skin =
      [
        0xe5a576,
        0xf1c4ae,
        ink,
        0xe3d0e6,
        0x625189,
        0x668c38,
        0xcd8559,
        0xad4028,
        0x57a3cc,
        0x9880c6,
        0xd8ab82,
        null,
        0x774124,
        0x84ba63,
        0x589137,
        0x638e41,
        null,
        null,
        null,
        0xcfcbc1,
      ][hero] ?? p.skin;
    p.armor =
      [
        0x96abc1,
        0x749647,
        0x725688,
        0xd5eafa,
        0x254579,
        0x352731,
        light,
        0x47252b,
        0x6997b4,
        0x672792,
        0xeab655,
      ][hero] ?? p.armor;
  }
  if (staticModels[kind]) {
    const m = new Sculpt();
    staticModels[kind](m, p, kind);
    if (kind === 'keep' && tier > 1) crownKeep(m, p, tier);
    if (!schools[kind] && buildings[kind] && kind !== 'keep' && race >= 3) reliquary(m, p, kind);
    const model = m.finish();
    if (kind === 'wood') model.material = canopy;
    if (buildings[kind] || kind === 'mine') model.rotation.y = kind === 'mine' ? 0.47 : -0.32;
    if (kind === 'keep') model.scale.y = race === 2 ? 0.91 : 0.93;
    root.add(model);
  } else if (creature[kind]) creature[kind](root, p, kind);
  else if (kind === 'wolf') wolf(root);
  else if (kind === 'titan') titan(root);
  else if (kind === 'golem') golem(root);
  else if (kind === 'hero' && hero === 9) shadowblade(root, team, material.map);
  else humanoid(root, p, kind, hero);
  if (kind === 'hero' && hero !== 9)
    root.traverse((mesh) => {
      if (mesh.material === material) mesh.material = championFinish;
    });
  shadeRecesses(root);
  return root;
}

// The two bones have equal lengths in the sagittal plane. During stance
// the target ankle travels backwards at ground speed. The knee absorbs the
// pelvis rise and fall, and the boot keeps its own angle through toe-off.
const stepLength = 2.22;
const legReach = 2 * Math.hypot(0.348, 0.223);
const kneeRest = Math.atan2(0.223, 0.348);
function placeFoot(thigh, side, phase, stride, height, shift, plant = 0, step = 0) {
  const shin = thigh.children[0],
    shoe = shin.children[0];
  const swing = Math.max(0, (phase - 0.36) / 0.64) * pi;
  const lift = 0.245 * Math.sin(swing) ** 1.5 * (1 + 0.43 * Math.cos(swing)) * stride;
  const track =
    phase < 0.36
      ? (0.18 - phase) * stepLength
      : -0.18 * stepLength * Math.cos(swing) - 0.14 * Math.sin(2 * swing);
  const forward = track * stride - side * 0.228 * (1 - stride) - shift + plant;
  const down = height - 0.127 - lift - step;
  const bend = Math.acos(Math.min(1, Math.hypot(forward, down) / legReach)) - kneeRest;
  const roll = stride * Math.sin(swing) * (0.225 + 0.62 * Math.cos(swing));
  thigh.position.y = height;
  thigh.position.z = shift - 0.036;
  thigh.rotation.y = 0;
  thigh.rotation.x = -Math.atan2(forward, down) - bend;
  shin.rotation.x = 2 * bend;
  shoe.rotation.x = roll - thigh.rotation.x - shin.rotation.x;
}

function ease(t, start, end) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

// Draw hand solves towards the nock in shoulder space. Only transforms change,
// including the string halves, so archers still share their buffered geometry.
function bowMotion(right, left, hero) {
  const hand = right.children[0],
    forearm = left.children[0];
  const stave = forearm.children[0];
  const arrow = stave.children[2];
  const grip = vec(0.508, 0.779, 0.369).sub(hand.position).sub(right.position);
  grip.y -= 0.551;
  const a = hand.position.length(),
    b = grip.length();
  const axis = vec(),
    elbow = vec(),
    reach = vec(),
    q = new T.Quaternion();
  const rest = hand.position.clone().normalize(),
    wrist = grip.normalize();
  return (raise, draw, loose, age) => {
    stave.rotation.x = -0.29 + 0.429 * raise - 0.11 * loose;
    stave.rotation.z = (hero ? 0.162 : -0.473) * (1 - raise) - 0.079 * loose;
    stave.rotation.y = 0.178 - 0.853 * raise + (hero ? 0.698 * (1 - raise) : 0);
    const tension = ease(age, 0.074, 0.214) * (1 - ease(age, 0.254, 0.282));
    arrow.position.set(0.041, 0.069, -0.46 - 0.35 * tension);
    arrow.visible = age >= 0.079 && age < 0.269;
    for (const string of stave.children) {
      if (string === arrow) break;
      axis.subVectors(arrow.position, string.position);
      string.scale.y = axis.length();
      string.quaternion.setFromUnitVectors(up, axis.normalize());
    }
    if (draw <= 0) return;
    // The fingers keep travelling back as the string snaps forward.
    reach.copy(arrow.position);
    reach.z -= 0.43 * ease(age, 0.254, 0.282);
    reach.applyQuaternion(stave.quaternion).add(stave.position);
    reach.applyQuaternion(forearm.quaternion).add(forearm.position);
    reach.applyQuaternion(left.quaternion).add(left.position).sub(right.position);
    const length = Math.min(a + b - 0.001, Math.max(Math.abs(a - b) + 0.001, reach.length()));
    const along = (length * length + a * a - b * b) / (2 * length);
    axis.copy(reach).normalize();
    elbow.set(1, -0.25, -0.46);
    elbow.addScaledVector(axis, -axis.dot(elbow)).setLength(Math.sqrt(Math.max(0, a * a - along * along)));
    elbow.addScaledVector(axis, along);
    reach.setLength(length).sub(elbow).normalize();
    q.setFromUnitVectors(rest, elbow.normalize());
    right.quaternion.slerp(q, draw);
    reach.applyQuaternion(q.invert());
    hand.quaternion.slerp(q.setFromUnitVectors(wrist, reach), draw);
  };
}

// From the same rigid joint as the blade, never an estimated point on the
// attacker-target line. This also locates the bow grip and staff gem at release.
function weaponTip(kind, figure) {
  const body = figure.children[0];
  const { ash, archer, mage, worker, reaver } = body.userData;
  const right = body.children[1].children[0],
    left = body.children[2].children[0];
  if (archer) return (out) => left.children[0].getWorldPosition(out);
  if (worker) {
    const points = [vec(0.808, 1.31, 0.73), vec(0.73, 1.28, 1.1), vec(0.64, 1.16, 0.75)];
    for (const p of points) p.sub(vec(0.508, 0.779, 0.369));
    return (out) => {
      const i = right.children[1].visible ? 1 : right.children[2].visible ? 2 : 0;
      return right.children[i].localToWorld(out.copy(points[i]));
    };
  }
  const edge =
    body.userData.champion === 10
      ? vec(0.945, 2.336, 1.474)
      : body.userData.champion === 12
        ? vec(0.557, 0.774, 0.61)
        : mage
          ? vec(0.709, 1.777, 0.55)
          : body.userData.javelin
            ? vec(0.869, 1.57, 1.471)
            : ash && kind === 'guard'
              ? vec(1.01, 1.205, 1.05)
              : kind === 'hero' || kind === 'frostguard'
                ? vec(0.742, 1.39, 0.729)
                : kind === 'warden'
                  ? vec(0.7, 1.52, 0.69)
                  : reaver
                    ? vec(1.01, 1.205, 1.05)
                    : vec(ash ? 1.125 : 0.949, 1.981, 1.342);
  if (kind === 'hero' && body.userData.champion === 0) edge.set(0.688, 1.358, 1.204);
  const offset = (p, arm) =>
    p
      .sub(arm.position)
      .sub(arm.parent.position)
      .sub(vec(0, 0.551, 0));
  const second = reaver && offset(vec(-edge.x, edge.y, edge.z), left);
  offset(edge, right);
  return (out, offhand) =>
    offhand && second ? left.localToWorld(out.copy(second)) : right.localToWorld(out.copy(edge));
}

// The weapon, chest and legs have separate curves. A short pause on the
// contact frame reads clearly even when the battle is running at double speed.
function pulse(t, a, b, c, d) {
  return ease(t, a, b) * (1 - ease(t, c, d));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function humanoidMotion(kind, figure) {
  const [body, leftLeg, rightLeg] = figure.children;
  const { ash, worker, archer, mage, reaver } = body.userData;
  const [, right, left, sack, logs] = body.children;
  const fore = right.children[0],
    free = left.children[0];
  const hero = kind === 'hero';
  const id = body.userData.champion;
  const gaze = hero && body.getObjectByName('gaze');
  const drape = hero && body.getObjectByName('drape');
  const drawBow = archer ? bowMotion(right, left, kind === 'hero') : null;
  const seed = figure.id * 2.39;
  const lean = ash ? (worker ? 0.309 : 0.251) : worker ? 0.181 : archer ? 0.105 : 0.086;
  let last,
    x,
    z,
    phase = (figure.id * 0.618) % 1,
    stride = 0,
    load = 0;
  return (time, moving, age = Infinity, e, point = e) => {
    const dt = last === undefined ? 1 : Math.min(1, Math.max(0, time - last));
    const travel = moving && point && x !== undefined ? Math.hypot(point.x - x, point.z - z) : NaN;
    last = time;
    x = point?.x;
    z = point?.z;
    if (moving && dt && dt < 1) {
      const steps = Number.isFinite(travel) ? travel / (stepLength * figure.scale.z) : dt * 1.86;
      phase = (phase + steps) % 1;
    }
    stride += ((moving ? 1 : 0) - stride) * (1 - Math.exp(-dt * 17));
    const full = worker && e?.cargo > 0;
    load += ((full ? 1 : 0) - load) * (1 - Math.exp(-dt * 13));
    const building = worker && e?.order === 'build';
    const logging = worker && e?.source === 'wood' && e.order === 'gather';
    const mining = worker && e?.source === 'mine' && e.order === 'gather';
    const cast =
      e?.castTime != null && e.castTime >= (e.attackTime ?? 0) && time - e.castTime < 0.86
        ? e.castEffect
        : null;
    const heavy = kind === 'hero' && !mage && !archer && !reaver;
    const slam =
      cast === 'slam' || cast === 'quake' || cast === 'inferno' || cast === 'embers' || cast === 'cleave';
    const blessing =
      cast === 'shield' ||
      cast === 'heal' ||
      cast === 'forge' ||
      (cast && ['rime', 'harpoon', 'avalanche', 'veil', 'siphon', 'eclipse'].includes(cast));
    const highShot =
      cast === 'rain' || cast === 'volley' || cast === 'tempest' || cast === 'spark' || cast === 'snare';
    const off = cast === 'haste' || cast === 'spring' || cast === 'surge';
    const channel =
      cast === 'drain' ||
      cast === 'trap' ||
      cast === 'aegis' ||
      cast === 'blizzard' ||
      (cast && ['halo', 'seraph', 'caldera', 'bloodpact'].includes(cast));
    const impact = mining
      ? 0.33
      : logging
        ? 0.31
        : building
          ? 0.24
          : (mage || body.userData.javelin) && !cast
            ? 0.26
            : 0.23;
    const t = cast ? time - e.castTime : age < 0 ? Infinity : age;
    const overhand =
      (heavy && cast !== 'flame' && body.userData.champion !== 9) ||
      kind === 'warden' ||
      kind === 'frostguard' ||
      (kind === 'guard' && Math.sin((e?.attackTime || 0) * 2.7 + seed) < 0);
    const cock = pulse(t, 0, impact * 0.56, impact * 0.675, impact);
    const strike = pulse(
      t,
      impact * 0.64,
      impact + (worker ? 0.023 : 0),
      impact + 0.071,
      impact + (cast ? 0.56 : worker ? 0.475 : 0.42),
    );
    const snap = pulse(t, impact * 0.78, impact, impact + 0.056, impact + 0.17);
    const follow = worker ? 0 : pulse(t, impact + 0.05, impact + 0.134, impact + 0.15, impact + 0.367);
    const backhand = reaver ? pulse(t, 0.324, 0.44, 0.506, 0.72) : 0;
    const gather = cast ? pulse(t, 0, 0.18, 0.27, 0.78) : 0;
    const breath = Math.sin(time * 2.7 + seed);
    const cycle = (phase - 0.18) * pi * 2;
    const sway = Math.cos(cycle) * stride,
      swing = Math.sin(cycle - 0.24) * stride;
    const bounce = Math.cos(2 * cycle) * stride;
    const arrowTime = off ? Infinity : highShot ? t * (0.26 / 0.23) : t;
    const raise = pulse(arrowTime, 0, 0.176, 0.345, 0.659);
    const loose = pulse(arrowTime, 0.252, 0.29, 0.329, 0.47);
    const lunge = archer
      ? -0.18 * raise + 0.19 * loose
      : blessing || channel
        ? -0.31 * gather
        : (strike - 0.52 * cock + backhand * 0.74) * (building ? 0.66 : 1);
    const drive = worker ? 0 : slam ? 0.25 : heavy ? 0.125 : 0.077;
    const step = hero && !archer && !channel && !blessing ? (1 - stride) * (mage ? 0.44 : 1) : 0;
    const brace = step * pulse(t, 0.051, impact - 0.022, impact + 0.178, impact + 0.437);
    const toe =
      step *
      (pulse(t, 0.032, impact * 0.536, impact * 0.58, impact - 0.017) +
        0.75 * pulse(t, impact + 0.197, impact + 0.296, impact + 0.324, impact + 0.454));
    const sink = step * pulse(t, impact - 0.019, impact + 0.066, impact + 0.116, impact + 0.278);
    const shift = (0.095 + drive) * lunge + 0.065 * brace;
    const hips =
      0.823 -
      0.035 * stride -
      0.047 * bounce -
      (0.075 + drive * 0.6) * lunge -
      0.033 * load -
      (worker ? 0 : 0.06 * cock) -
      step * 0.054 * cock -
      0.053 * sink;
    placeFoot(leftLeg, -1, phase, stride, hips, shift, 0.179 * brace, 0.082 * toe);
    placeFoot(rightLeg, 1, (phase + 0.5) % 1, stride, hips, shift);
    body.position.set(-0.036 * sway - 0.081 * brace + 0.067 * toe, hips + 0.008 * breath, shift);
    body.rotation.set(
      lean + 0.099 * stride + 0.128 * load + 0.017 * breath + (mining ? 0.305 : 0.143) * lunge,
      (archer ? 0.24 : -0.086) - 0.163 * swing + 0.019 * breath,
      -0.051 * sway - 0.066 * lunge,
      'YXZ',
    );
    const pump = swing * (worker ? 0.48 - 0.164 * load : 0.334);
    const swingLag = Math.sin(cycle - 0.87) * stride;
    right.rotation.set(-0.21 + pump, 0.083, -0.084, 'YXZ');
    fore.rotation.set(-0.035 - 0.18 * swingLag, 0, 0);
    left.rotation.set(-0.236 - pump, -0.088, 0.071, 'YXZ');
    free.rotation.set(0.049 + 0.173 * swingLag, 0, 0);
    if (archer) {
      const aim = highShot ? (cast === 'rain' || cast === 'tempest' ? 0.63 : 0.29) * raise : 0;
      body.rotation.x -= 0.44 * aim;
      body.rotation.y += 0.24 * raise - 0.14 * loose;
      body.rotation.z += 0.085 * loose;
      left.rotation.set(-0.366 - 1.349 * raise - 0.196 * swing - aim, 0.021 + 0.116 * raise, 0.062, 'YXZ');
      free.rotation.x = 0.291 + 1.082 * raise + 0.43 * aim;
      right.rotation.x -= 0.399 * raise;
      right.rotation.y += 0.77 * loose;
      const draw = pulse(arrowTime, 0.008, 0.121, 0.287, 0.432);
      drawBow(raise, draw, loose, arrowTime);
      if (off) {
        // Raise an open hand and carry the bow off to the side for a blessing.
        right.rotation.x -= 1.5 * gather;
        right.rotation.z += 0.58 * strike;
        left.rotation.z -= 0.56 * strike;
        body.rotation.y -= 0.52 * strike;
      }
    } else if (body.userData.javelin) {
      body.rotation.y += 0.671 * cock - 0.651 * strike;
      right.rotation.x -= 1.512 * cock + 1.123 * strike;
      right.rotation.z += 0.363 * cock;
      fore.rotation.x += 1.482 * strike - 0.593 * cock;
      left.rotation.x += 0.61 * strike - 0.621 * cock;
      fore.children[0].visible = t < 0.261 || t > 0.789;
    } else if (worker) {
      const [pickaxe, axe, hammer] = fore.children;
      pickaxe.visible = !building && !logging;
      axe.visible = logging;
      hammer.visible = building;
      sack.visible = full && e.goods === 'gold';
      logs.visible = full && e.goods === 'wood';
      const pack = logs.visible ? logs : sack;
      pack.scale.setScalar(0.441 + 0.559 * load);
      pack.rotation.z = (logs.visible ? -0.407 : 0.143) + 0.069 * sway;
      pack.rotation.x = 0.05 * bounce - 0.107 * load;
      body.rotation.y += (logging ? 0.798 : 0.35) * cock - (logging ? 0.68 : 0.31) * strike;
      body.rotation.z += (logging ? 0.18 : 0.096) * cock;
      right.rotation.x += -(mining ? 1.12 : logging ? 0.59 : 0.77) * cock - 0.183 * strike + 0.094 * load;
      right.rotation.y += (logging ? 0.483 : 0.163) * cock - 0.202 * strike;
      right.rotation.z += (logging ? 0.79 : 0.34) * cock + 0.154 * strike;
      fore.rotation.x += -0.446 * cock + (mining ? 0.921 : logging ? 0.689 : 0.943) * strike;
      const tool = building ? hammer : logging ? axe : pickaxe;
      tool.rotation.set(
        -0.25 * cock + (logging ? 0.17 : 0.493) * snap,
        logging ? -0.59 * strike : 0,
        0.104 * cock,
      );
      left.rotation.x += 0.337 - 0.69 * cock + 0.251 * strike;
      free.rotation.x += 0.164 - 0.361 * cock;
      left.rotation.z -= 0.429 * strike;
    } else if (mage) {
      const spread = channel ? gather : 0;
      if (body.userData.champion === 6) {
        const fold = ease(time - (e?.deathTime ?? Infinity), 0, 0.49);
        const lift = 0.279 * breath + 0.185 * swing + 0.787 * gather;
        for (const a of both) {
          const wing = body.children[a === -1 ? 3 : 4];
          wing.rotation.y = a * (0.342 - lift * 0.68 + 0.548 * fold);
          wing.rotation.z = a * (lift * 0.466 - 0.214 - 0.746 * fold);
        }
      }
      body.rotation.y += 0.53 * cock - 0.41 * strike + 0.42 * spread;
      right.rotation.x -= 0.76 * cock + 0.48 * strike + 0.44 * gather;
      right.rotation.z += 0.77 * spread + 0.15 * cock;
      fore.rotation.x += (channel ? 0.47 : cast ? 1.49 : 1.2) * strike;
      left.rotation.x -= 0.87 * strike + 0.91 * gather;
      left.rotation.z -= 1.22 * spread;
      free.rotation.y += 0.78 * strike;
    } else if (blessing) {
      // Rally the shield arm under the hammer, then sweep it outward.
      right.rotation.x -= 1.33 * gather;
      fore.rotation.x += 0.61 * gather;
      left.rotation.x -= 1.0 * strike;
      left.rotation.z -= 0.71 * strike;
      body.rotation.y += 0.52 * cock - 0.54 * strike;
    } else {
      const cross = overhand ? 0 : 1;
      const finish = reaver ? 0.5 * follow : cast === 'flame' ? 1.98 * follow : follow;
      body.rotation.x += (slam ? 0.29 : 0.09) * strike - 0.083 * cock;
      body.rotation.y +=
        (0.36 + 0.27 * cross) * cock -
        (0.41 + 0.045 * cross) * strike -
        (0.23 + 0.34 * cross) * finish +
        0.99 * backhand;
      right.rotation.x -= (1.25 - 0.72 * cross) * cock + 0.51 * strike;
      right.rotation.y += (0.57 + 0.4 * cross) * cock - 0.15 * strike - 0.36 * finish;
      right.rotation.z += (0.13 + 0.46 * cross) * cock + 0.28 * cross * strike;
      fore.rotation.x +=
        -0.34 * cock + (reaver ? 0.92 : ash ? 1.03 : 1.16) * strike + 0.086 * snap + 0.12 * finish;
      left.rotation.x -= 0.36 * cock + (reaver ? 0.73 : -0.21) * strike;
      free.rotation.x += reaver ? -0.245 * strike + 0.97 * backhand : -0.32 * strike;
      left.rotation.y += 0.36 * backhand - 0.181 * strike;
    }
    if (!hero) return;
    // Wind the pelvis ahead of the hands. At contact the weight is already
    // on the lead foot, but the weapon and cloth have yet to settle.
    const drag = pulse(t, impact * 0.49, impact * 0.85, impact, impact + 0.08);
    const release = pulse(t, impact + 0.027, impact + 0.126, impact + 0.169, impact + 0.369);
    const returnStroke = pulse(t, impact + 0.21, impact + 0.376, impact + 0.423, impact + 0.53);
    const wind = cock - 0.53 * strike;
    const breathTurn = Math.sin(1.37 * time + seed);
    body.rotation.y += 0.035 * breathTurn - 0.146 * brace;
    if (archer) {
      // The string hand snaps past the ear on release. Do not touch the
      // bow arm until the arrow has separated from the draw-hand IK.
      body.rotation.z += 0.105 * loose - 0.07 * raise;
      right.rotation.y += 0.362 * loose;
      left.rotation.x -= 0.192 * release;
      free.rotation.x += 0.113 * returnStroke;
    } else if (mage) {
      const chant = channel || blessing;
      const flick = id === 13 || id === 2 || id === 19;
      body.rotation.x += chant ? -0.164 * gather : -0.127 * cock + 0.104 * snap;
      body.rotation.z += 0.117 * wind;
      right.rotation.z += (flick ? 0.41 : 0.143) * cock + 0.063 * breath;
      fore.rotation.y += 0.208 * drag - 0.346 * release;
      fore.rotation.x += chant ? -0.234 * strike : -0.206 * drag + 0.284 * snap - 0.182 * returnStroke;
      left.rotation.x += 0.184 * cock - 0.184 * release + 0.069 * breath;
      left.rotation.z -= 0.25 * wind;
      free.rotation.z += 0.216 * gather;
    } else if (!blessing) {
      if (id === 10 && !slam) {
        // Cedric draws the lance back along its line. The elbow extends
        // forward while the wrist turns the point down to chest height.
        body.rotation.y += 0.267 * cock + 0.262 * follow + 0.132 * strike;
        right.rotation.x = -0.21 + pump + 0.434 * cock - 0.857 * strike + 0.133 * release;
        right.rotation.y = 0.083 - 0.34 * cock - 0.1 * strike;
        fore.rotation.x = -0.035 - 0.18 * swingLag - 0.284 * cock + 1.449 * strike - 0.11 * release;
        left.rotation.z -= 0.369 * strike;
      } else if (id === 12) {
        // Lead with the wooden knuckles; the second fist balances the trunk.
        right.rotation.x += 1.053 * cock - 0.793 * strike + 0.22 * release;
        fore.rotation.x -= 0.85 * strike;
        left.rotation.x += 0.428 * strike - 0.424 * cock;
        body.rotation.y += 0.266 * wind;
      } else if (id === 9 || id === 14) {
        // A crossing cut. The second blade checks the first blade's momentum.
        body.rotation.y += 0.376 * wind - 0.219 * release;
        body.rotation.z += 0.19 * cock - 0.187 * follow;
        fore.rotation.x -= 0.167 * strike;
        right.rotation.z += 0.372 * drag - 0.431 * follow;
        fore.rotation.x += 0.171 * snap - 0.221 * returnStroke;
        left.rotation.x -= 0.52 * drag + 0.498 * release;
        left.rotation.z -= 0.774 * cock + 0.277 * strike;
        left.rotation.y += 0.665 * release;
        free.rotation.x += 0.687 * release;
      } else {
        const sweep = !slam && (id === 5 || id === 8);
        body.rotation.y += (sweep ? 0.44 : 0.161) * wind - (sweep ? 0.363 : 0.092) * follow;
        body.rotation.z += 0.16 * wind;
        right.rotation.z += sweep ? 0.622 * drag + 0.31 * strike : 0.127 * drag;
        right.rotation.y -= 0.216 * release;
        fore.rotation.x += -0.245 * drag + 0.174 * snap + 0.259 * release - 0.16 * returnStroke;
        left.rotation.z -= 0.427 * strike;
        left.rotation.x += 0.181 * follow;
      }
    }
    const death = time - (e?.deathTime ?? Infinity);
    const fall = ease(death, 0.133, 0.564);
    if (gaze) {
      const aim = Math.max(-0.545, Math.min(0.545, -0.57 * body.rotation.y));
      gaze.rotation.set(
        (id === 9 ? -0.329 : 0) + 0.019 * breath + 0.055 * cock - 0.123 * strike + 0.191 * fall,
        aim + 0.063 * breathTurn - 0.112 * brace,
        -0.354 * body.rotation.z - 0.076 * follow,
        'YXZ',
      );
    }
    if (drape) {
      drape.rotation.set(
        (id === 9 ? 0.128 : 0.025) +
          0.039 * breath +
          0.261 * stride +
          0.195 * drag +
          0.276 * release -
          0.551 * fall,
        0.063 * breathTurn - 0.193 * cock + 0.367 * strike - 0.113 * returnStroke,
        0.066 * Math.sin(time * 2.13 + seed) + 0.076 * swingLag + 0.119 * release,
      );
    }
    if (id === 9 && !moving && death < 0) {
      right.rotation.z += 0.09;
      left.rotation.x += 0.121;
      left.rotation.z += 0.05;
    }
  };
}

// Blend on top of the swing that was in progress at impact. Knees give way
// before the shoulders fall, then the hands and boots settle independently.
function collapse(figure, t, side) {
  const [body, leftLeg, rightLeg] = figure.children;
  const [, right, left] = body.children;
  const knee = ease(t, 0.065, 0.32);
  const fall = ease(t, 0.255, 0.565);
  const settle = ease(t, 0.56, 0.81);
  const bounce = pulse(t, 0.56, 0.63, 0.64, 0.76);
  const spread = pulse(t, 0, 0.161, 0.23, 0.505);
  const limbs = ease(t, 0.161, 0.565);
  const weight = knee * 0.44 + fall * 0.56;
  const height = mix(body.position.y, 0.55, knee) - 0.245 * fall + 0.05 * bounce;
  body.position.y = height;
  body.position.z = mix(body.position.z, -0.11 * knee - 0.25 * fall, knee);
  body.position.x *= 1 - knee;
  body.rotation.x = mix(body.rotation.x, -0.25, knee) - 1.253 * fall + 0.083 * bounce;
  body.rotation.y = mix(body.rotation.y, side * 0.29, weight);
  body.rotation.z = mix(body.rotation.z, side * 0.078, weight) + 0.22 * side * spread;
  right.rotation.z = mix(right.rotation.z + 0.68 * spread, -0.49, limbs);
  left.rotation.z = mix(left.rotation.z - 0.64 * spread, 0.16, limbs);
  right.rotation.x = mix(right.rotation.x, 0.13, limbs);
  left.rotation.x = mix(
    left.rotation.x,
    body.userData.archer ? 0.361 : body.userData.ash ? 0.417 : 0.555,
    limbs,
  );
  right.rotation.y = mix(right.rotation.y, 0.12, limbs);
  left.rotation.y = mix(left.rotation.y, -0.84, limbs);
  const fore = right.children[0],
    free = left.children[0];
  const drop = body.userData.mage ? -0.401 : body.userData.reaver ? -1.256 : -0.782;
  fore.rotation.set(
    mix(fore.rotation.x, drop - 0.11 * settle, limbs),
    fore.rotation.y * (1 - limbs),
    fore.rotation.z * (1 - limbs),
  );
  free.rotation.set(
    mix(free.rotation.x, -0.27, limbs),
    free.rotation.y * (1 - limbs),
    free.rotation.z * (1 - limbs),
  );
  if (body.userData.archer) {
    const bow = free.children[0];
    bow.children[2].visible = false;
    bow.rotation.x = mix(bow.rotation.x, -0.17, limbs);
    bow.rotation.z = mix(bow.rotation.z, 0.44, limbs);
  }
  for (const a of both) {
    const thigh = a < 0 ? leftLeg : rightLeg,
      shin = thigh.children[0],
      boot = shin.children[0];
    thigh.position.y = height;
    thigh.position.z = body.position.z - 0.036;
    thigh.rotation.x =
      mix(thigh.rotation.x, -1.29 + 0.122 * a * side, knee) + (0.33 - 0.104 * a * side) * fall;
    thigh.rotation.y = a * (0.182 * knee + 0.18 * fall);
    shin.rotation.x = mix(shin.rotation.x, 1.43, knee) - (2.32 + 0.032 * a * side) * fall;
    boot.rotation.x = mix(boot.rotation.x, 0.64, limbs) + a * 0.12 * settle;
  }
}

function wolfMotion(figure, time, moving, age, recoil, lateral, death, side) {
  const body = figure.children[4],
    head = body.children[0];
  const cycle = time * 12 + figure.id * 2.39;
  const rest = 1 - ease(death, 0, 0.27);
  const load = pulse(age, 0, 0.114, 0.13, 0.212) * rest;
  const pounce = pulse(age, 0.108, 0.224, 0.275, 0.54) * rest;
  const bite = pulse(age, 0.177, 0.23, 0.29, 0.422) * rest;
  const bound = pulse(age, 0.124, 0.203, 0.216, 0.345) * rest;
  const run = moving ? rest : 0;
  const arc = pulse(death, 0.022, 0.152, 0.18, 0.44);
  const roll = ease(death, 0.103, 0.44);
  const bounce = pulse(death, 0.44, 0.52, 0.52, 0.63);
  const lift = 0.074 * Math.abs(Math.sin(cycle)) * run + 0.186 * bound + 0.24 * arc + 0.065 * bounce;
  // Pivot the roll around the ribs so the fallen animal stays near its shadow.
  const angle = side * (1.837 * roll - 0.17 * bounce);
  figure.rotation.z = angle;
  figure.position.set(
    0.54 * Math.sin(angle) - 0.37 * side * roll,
    0.54 * (1 - Math.cos(angle)) - 0.06 * roll + lift,
    0.442 * pounce - 0.16 * load - 0.3 * roll,
  );
  body.position.y = 0.56 - 0.111 * load + 0.019 * Math.sin(time * 2.7 + figure.id) * rest;
  body.rotation.set(
    0.23 * load - 0.233 * bound + 0.187 * bite - 0.32 * recoil,
    -0.19 * load + 0.11 * bite + 0.09 * roll,
    0.23 * lateral,
  );
  head.rotation.set(
    -0.41 * load + 0.28 * bite + 0.642 * roll - 0.22 * recoil,
    -0.22 * load + 0.108 * bite,
    0.091 * side * roll,
  );
  for (let i = 0; i < 4; i++) {
    const leg = figure.children[i];
    const front = leg.position.z > 0 ? 1 : -1;
    const gait = (i < 2 ? 1 : -1) * Math.sin(cycle) * run;
    leg.rotation.x =
      0.64 * gait - front * (0.72 * pounce - 0.42 * load) + (front * 0.451 + 0.147 * side) * roll;
    leg.rotation.z = -0.147 * side * roll;
    leg.position.y = 0.52 + 0.016 * run - 0.06 * pounce - 0.036 * load;
  }
}

function stoneMotion(figure, time, moving, age, recoil, lateral, death, side) {
  const [leftFoot, left, rightFoot, right, body] = figure.children;
  const rest = 1 - ease(death, 0, 0.4);
  const gait = moving ? Math.sin(time * 8 + figure.id) * rest : 0;
  const lift = pulse(age, 0, 0.147, 0.149, 0.226) * rest;
  const hit = pulse(age, 0.144, 0.23, 0.341, 0.74) * rest;
  const fall = ease(death, 0.14, 0.63),
    bounce = pulse(death, 0.63, 0.71, 0.72, 0.86);
  body.rotation.set(
    -0.26 * lift + 0.33 * hit - 0.21 * recoil - 1.28 * fall,
    0.16 * lift - 0.12 * hit,
    0.18 * lateral + 0.22 * side * fall,
  );
  body.position.y =
    1 +
    0.095 * Math.abs(gait) +
    0.03 * Math.sin(time * 2.6) * rest -
    0.12 * hit -
    0.39 * fall +
    0.07 * bounce;
  body.position.z = -0.17 * lift + 0.24 * hit - 0.35 * fall;
  for (const a of both) {
    const foot = a < 0 ? leftFoot : rightFoot,
      arm = a < 0 ? left : right;
    const drop = ease(death, 0.11, 0.54 + a * 0.062);
    foot.rotation.x = a * 0.55 * gait - 0.29 * fall;
    foot.position.y = 0.54 + 0.109 * Math.max(0, a * gait);
    arm.position.set(
      a * (0.72 + 0.43 * drop - 0.22 * hit),
      1.41 + 0.07 * a * gait - 0.24 * hit - 1.046 * drop + 0.09 * bounce,
      0.22 * a * gait + 0.56 * hit + (0.12 + 0.47 * a * side) * drop,
    );
    arm.rotation.set(
      -2.04 * lift - 0.81 * hit + 0.34 * a * gait - 1.39 * drop,
      -0.39 * a * hit + 0.48 * a * drop,
      a * (0.32 * lift + 0.21 * lateral),
    );
  }
}

function motion(kind, figure) {
  const human = kind !== 'wolf' && kind !== 'golem' && kind !== 'siege';
  const animate = human && humanoidMotion(kind, figure);
  const gaze = kind === 'hero' && figure.getObjectByName('gaze');
  const drape = kind === 'hero' && figure.getObjectByName('drape');
  return (time, moving, age = Infinity, e, point) => {
    // Convert the incoming blow to the facing direction of the displayed model.
    const death = time - (e?.deathTime ?? Infinity);
    const hit = time - (e?.hitTime ?? e?.deathTime ?? -Infinity);
    const facing = death >= 0 ? (e.angle ?? 0) : figure.parent.rotation.y;
    const angle = (e?.hitAngle ?? facing) - facing;
    const side =
      Math.abs(Math.sin(angle)) > 0.2 ? Math.sign(Math.sin(angle)) : (e?.id ?? figure.id) % 2 ? -1 : 1;
    const force = 0.43 + 0.57 * (e?.hitForce ?? 0.5);
    const flinch = force * (pulse(hit, 0, 0.051, 0.082, 0.254) - 0.177 * pulse(hit, 0.18, 0.283, 0.3, 0.41));
    const recoil = Math.cos(angle) * flinch,
      lateral = Math.sin(angle) * flinch;
    if (human) {
      animate(time, moving && death < 0, age, e, point);
      const body = figure.children[0];
      const stagger = Math.abs(flinch);
      const stunned = e?.stun > time ? ease(hit, 0.1, 0.32) * ease(e.stun - time, 0, 0.21) : 0;
      body.position.z -= 0.14 * recoil;
      body.position.x -= 0.105 * lateral;
      body.rotation.x += 0.39 * stunned - 0.35 * recoil;
      body.rotation.z += 0.33 * lateral;
      body.rotation.y += 0.14 * flinch * side;
      body.children[1].rotation.z += 0.24 * stagger;
      body.children[2].rotation.x -= 0.32 * stagger;
      if (gaze) {
        // Neck and cape trail the impulse. Knees catch the impact later.
        const lag = force * pulse(hit, 0.067, 0.147, 0.164, 0.394);
        const bend = 0.093 * lag + 0.039 * stunned;
        body.position.y -= bend;
        body.rotation.x += 0.152 * lag;
        gaze.rotation.x += -0.203 * recoil + 0.237 * lag + 0.257 * stunned;
        gaze.rotation.y += side * (0.159 * flinch - 0.189 * lag);
        gaze.rotation.z += 0.205 * lateral;
        if (drape) drape.rotation.x += 0.256 * lag;
        if (bend > 0) {
          for (let i = 1; i <= 2; i++) {
            const leg = figure.children[i];
            leg.position.y -= bend;
            leg.rotation.x -= 2.08 * bend;
            leg.children[0].rotation.x += 4.16 * bend;
            leg.children[0].children[0].rotation.x -= 2.08 * bend;
          }
        }
      }
      if (death >= 0) collapse(figure, death, side);
    } else if (kind === 'wolf') wolfMotion(figure, time, moving, age, recoil, lateral, death, side);
    else if (kind === 'golem') stoneMotion(figure, time, moving, age, recoil, lateral, death, side);
    else {
      const cart = figure.children[0],
        fall = ease(death, 0.064, 0.4);
      cart.position.z = -0.32 * pulse(age, 0, 0.053, 0.09, 0.42) - 0.061 * recoil;
      cart.position.y = -0.25 * fall;
      cart.rotation.x = moving ? 0.04 * Math.cos(time * 11) : 0;
      cart.rotation.z = 0.085 * lateral + 0.38 * fall * side;
    }
  };
}

let nextGrove = 0;
// The caller owns the wrapper transform. Geometry and material stay shared
// when the unit leaves the battlefield or a new match starts.
export function makeModel(kind, team = 0, race = 0, hero = 0, tier = 1) {
  if (kind === 'ashwing') return makeAshwing(Sculpt, panel, tile);
  if (kind === 'beacon') return makeBeacon(Sculpt, panel, tile);
  if (kind === 'hero' && [11, 16, 17, 18, 20].includes(hero)) {
    const beast = makeBeastHero(hero, team, material.map);
    if (beast) return beast;
  }
  const variant = kind === 'wood' ? nextGrove++ % 5 : 0;
  const key = [kind, team, race, kind === 'hero' ? hero : 0, variant, kind === 'keep' ? tier : 1].join('/');
  if (!prototypes.has(key)) prototypes.set(key, sculpt(kind, team, race, hero, variant, tier));
  const root = new T.Group(),
    figure = prototypes.get(key).clone();
  if (kind === 'wood') figure.rotation.y = variant * 1.83;
  root.add(figure);
  if (creature[kind]) {
    bindCreature(kind, root, figure);
    return root;
  }
  if (kind === 'titan') {
    const attack = motion('golem', figure);
    const crystal = figure.children[4].children[0];
    const fist = figure.children[3];
    root.userData.animate = (time, moving, age = Infinity, e) => {
      attack(time, moving, age, e);
      const heat = pulse(age, 0, 0.141, 0.272, 0.66);
      crystal.scale.setScalar(1 + 0.052 * Math.sin(time * 4) + 0.18 * heat);
    };
    root.userData.tip = (out) => fist.localToWorld(out.set(0.12, -0.721, 0.726));
    return root;
  }
  if (!staticModels[kind] || kind === 'siege') root.userData.animate = motion(kind, figure);
  if (kind === 'hero' && hero === 9) bindShadowblade(root, figure.children[0]);
  else if (!staticModels[kind] && kind !== 'wolf' && kind !== 'golem')
    root.userData.tip = weaponTip(kind, figure);
  return root;
}

const ghostTint = new T.MeshLambertMaterial({
  color: 0x6d398a,
  emissive: 0x43195f,
  transparent: true,
  opacity: 0.58,
  depthWrite: false,
  vertexColors: true,
});
export function unitModel(unit, race, hero, tier = 1) {
  if (unit.kind === 'keep' && unit.fountain) return makeFountain(Sculpt, unit.team, race);
  if (unit.caravan) return coveredWagon(unit.team);
  if (unit.summon === 'elder') return makeModel('hero', unit.team, race, 12);
  if (unit.summon === 'spirit') {
    const ghost = makeModel(unit.kind, unit.team, race, hero, tier);
    ghost.traverse((child) => {
      if (child.isMesh) child.material = ghostTint;
    });
    return ghost;
  }
  if (unit.summon === 'shade') {
    const obj = makeModel('hero', unit.team, race, 9);
    obj.scale.setScalar(0.86);
    obj.traverse((child) => {
      if (child.isMesh) child.material = ghostTint;
    });
    return obj;
  }
  if (unit.summon === 'colossus') return makeColossus(Sculpt, unit.team);
  if (unit.form === 'titan') return empowerBrann(Sculpt, makeModel('hero', unit.team, race, 0));
  if (unit.summon === 'sapling' || unit.summon === 'wolf') {
    const tree = unit.summon === 'sapling';
    const obj = makeModel('hero', unit.team, race, tree ? 12 : 20);
    obj.scale.setScalar(tree ? 0.47 : 0.57);
    return obj;
  }
  return makeModel(unit.kind, unit.team, race, hero, tier);
}
