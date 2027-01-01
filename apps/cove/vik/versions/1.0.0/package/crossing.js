import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { Scenery } from './scenery.js';
import { cloudLight } from './landscape.js';
import { fadeGroup } from './regions.js';
import { randomStream } from './valley.js';
import { bridge, deckHeight } from './hinterland.js';

const { abs, cos, sin, PI, atan2, hypot } = Math;
const sides = [-1, 1];
const grain = 5,
  upright = 6;
const tar = 0x58352c,
  oak = 0x97502f,
  amber = 0xd78346,
  bark = 0x713b27,
  hemp = 0xd29a56,
  linen = 0xffd18a;
const pitch = 0x332632,
  teal = 0x11676a,
  verdigris = 0x20aa9a,
  brass = 0xf4b342,
  copper = 0xbf6731;
const pole = new T.CylinderGeometry(1, 1, 1, 8, 1, true);
const ring = new T.CylinderGeometry(1, 1, 1, 8);
const tip = new T.ConeGeometry(1, 1, 6);
const jewel = new T.OctahedronGeometry();
const localLevel = (z) => deckHeight(z + bridge.z) - bridge.y;
const edge = bridge.width / 2 - 0.19;
const half = bridge.half;

function wire(rope, a, c, r, color) {
  const dx = c[0] - a[0],
    dy = c[1] - a[1],
    dz = c[2] - a[2];
  const length = hypot(dx, dy, dz);
  rope.at((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2, atan2(dx, dz), () => {
    const start = rope.uv.length;
    rope.add(pole, 0, 0, 0, r, length + 0.004, r, color, 0, 0, 0, atan2(hypot(dx, dz), dy));
    const uv = pole.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      rope.uv[start + 2 * i] = uv.getX(i);
      rope.uv[start + 2 * i + 1] = (uv.getY(i) * length) / (7 * r);
    }
  });
}

function bed(b) {
  const random = randomStream(7857);
  const timbers = [0xcb8752, 0xb57649, 0xcd9153, 0xe1a262, 0xc98852, 0xd3915d, 0xc88d62];
  const count = 210,
    d = (half * 2) / count;
  for (let i = 0; i < count; i++) {
    const z = -half + (i + 0.5) * d,
      y = localLevel(z),
      tilt = -atan2(localLevel(z + d / 2) - localLevel(z - d / 2), d);
    const plank = timbers[Math.floor(random() * timbers.length)];
    b.box(
      0.071 * (random() - 0.5),
      y - 0.073,
      z,
      bridge.width + 0.16 * random(),
      0.146,
      (d - 0.009 - 0.011 * random()) / cos(tilt),
      plank,
      grain,
      0,
      0,
      tilt,
    );
    for (const side of sides) {
      const x = side * (1.76 + random() * 0.047);
      b.add(jewel, x, y - 0.001, z, 0.035, 0.014, 0.035, pitch, 0, 0, 0.67, tilt);
    }
  }
}

// Independent curves for the load cable, guard lines and deck stringers.
// Every fourth hanger has a keeper and a little pair of contrasting seizings.
function suspend(b, detail, rope, s, addLantern, flag) {
  const n = 28,
    d = (2 * half) / n,
    x = s * edge;
  const cable = (z) => localLevel(z) + 1.94 + 6.48 * (z / half) ** 2;
  for (let i = 0; i <= n; i++) {
    const z = -half + i * d,
      y = localLevel(z),
      top = cable(z);
    const strong = i % 4 === 0;
    if (i < n) {
      const next = localLevel(z + d);
      b.beam([x, y - 0.257, z], [x, next - 0.257, z + d], 0.29, 0.34, tar);
      b.beam([x * 0.51, y - 0.26, z], [x * 0.51, next - 0.26, z + d], 0.21, 0.24, oak);
      b.beam([x, y + 0.083, z], [x, next + 0.083, z + d], 0.17, 0.189, bark);
      wire(rope, [x, y + 1.22, z], [x, next + 1.22, z + d], 0.073, hemp);
      wire(rope, [x, y + 0.58, z], [x, next + 0.58, z + d], 0.034, hemp);
      wire(rope, [x, y + 0.59, z], [x, next + 0.14, z + d], 0.016, oak);
      wire(rope, [x, y + 0.14, z], [x, next + 0.59, z + d], 0.016, oak);
      wire(rope, [x, top, z], [x, cable(z + d), z + d], 0.135, 0x9b5e3b);
      wire(rope, [x, top + 0.123, z], [x, cable(z + d) + 0.123, z + d], 0.055, hemp);
    }
    const stick = strong ? 0.129 : 0.087;
    b.add(ring, x, y + 0.45, z, stick, 1.95, stick, bark, upright);
    b.add(ring, x, y + 1.412, z, stick + 0.008, 0.061, stick + 0.008, strong ? brass : oak);
    wire(rope, [x, y + 1.26, z], [x, top, z], 0.046, oak);
    for (const off of [-0.19, -0.128, 0.118, 0.186])
      detail.add(
        ring,
        x,
        y + 1.218 + off * 0.59,
        z,
        stick + 0.016,
        0.035,
        stick + 0.016,
        off < 0 ? hemp : linen,
      );
    for (const side of sides) {
      wire(
        rope,
        [x - s * (stick + 0.013), y + 1.103, z - 0.081 * side],
        [x - s * (stick + 0.013), y + 1.339, z + 0.081 * side],
        0.018,
        linen,
      );
    }
    for (const sign of sides)
      detail.add(ring, x, top, z + sign * 0.112, 0.189, 0.079, 0.189, strong ? brass : hemp, 0, 0, 0, PI / 2);
    if (i === 0 || i === n) continue;
    if (strong) {
      if (s > 0) b.box(0, y - 0.36, z, 5.78, 0.257, 0.26, oak, grain);
      b.beam([x, y + 1.14, z], [s * 2.81, y - 0.27, z], 0.151, 0.145, oak);
      b.add(ring, x, y + 0.82, z, 0.146, 0.25, 0.146, teal);
      b.add(ring, x, y + 0.914, z, 0.153, 0.042, 0.153, brass);
      if (i % 8 === 4) {
        b.beam([x, y + 1.28, z], [s * 3.02, y + 1.28, z], 0.097, 0.091, oak);
        wire(rope, [s * 2.91, y + 1.24, z], [s * 2.91, y + 1.09, z], 0.022, pitch);
        addLantern(s * 2.91, y + 0.775, z, 0.54);
      }
    } else if (i % 2 === 1) {
      flag(x + s * 0.066, y + 1.19, z, 0.36, 0.8, 0, true);
    }
  }
}

function ornament(b, light, s, x, y, z, k) {
  b.box(x, y, z, k, k, 0.13, pitch, 0, PI / 4);
  b.box(x, y, z + s * 0.068, k * 0.88, k * 0.88, 0.05, brass, 0, PI / 4);
  b.box(x, y, z + s * 0.094, k * 0.71, k * 0.71, 0.04, teal, 0, PI / 4);
  light.lamps.push([x, y, z + s * 0.157, k]);
  light.add(jewel, x, y, z + s * 0.12, 0.29 * k, 0.432 * k, 0.162 * k, 0x5bffe2);
}
function portal(b, detail, light, rope, f, addLantern, flag) {
  const z = f * half;
  for (let i = 0; i < 6; i++) {
    const at = z + f * (i + 0.5) * 0.31;
    const y = 0.023 - 0.0036 * i;
    b.box(0, y - 0.109, at, 4.67, 0.217, 0.306, i % 2 ? 0xc8824b : oak, grain);
    for (const s of sides) {
      b.box(s * 1.871, y + 0.002, at, 0.176, 0.008, 0.292, i === 0 || i === 5 ? brass : teal);
      b.add(jewel, s * 1.871, y + 0.014, at, 0.034, 0.011, 0.034, pitch);
    }
  }
  for (const s of sides) {
    b.box(1.19 * s, 0.023, z + 0.278 * f, 1.4, 0.019, 0.108, teal);
    b.box(1.19 * s, 0.027, z + 0.269 * f, 1.16, 0.017, 0.037, brass);
    b.box(1.19 * s, 0.008, z + 1.48 * f, 1.4, 0.019, 0.108, teal);
    b.box(1.19 * s, 0.012, z + 1.48 * f, 1.16, 0.017, 0.037, brass);
  }
  const inset = z + 0.856 * f;
  b.box(0, 0.018, inset, 1.07, 0.013, 1.07, tar, 0, 0, 0.785, 0.0116 * f);
  b.box(0, 0.023, inset, 0.925, 0.011, 0.925, brass, 0, 0, 0.785, 0.0116 * f);
  b.box(0, 0.028, inset, 0.793, 0.011, 0.793, teal, 0, 0, 0.785, 0.0116 * f);
  b.box(0, 0.033, inset, 0.225, 0.011, 0.225, linen, 0, 0, 0.785, 0.0116 * f);
  b.box(0, 0.033, inset, 0.07, 0.011, 0.894, linen, 0, 0, 0, 0.0116 * f);
  b.box(0, 0.033, inset, 0.894, 0.011, 0.07, linen, 0, 0, 0, 0.0116 * f);
  b.box(0, 7.15, z, 8.16, 0.64, 0.72, bark, grain);
  b.box(0, 7.41, z, 8.24, 0.115, 0.79, amber, grain);
  b.box(0, 6.85, z, 7.72, 0.094, 0.81, brass);
  b.box(0, 6.712, z, 7.12, 0.19, 0.6, teal, grain);
  b.box(0, -0.312, z, 6.3, 0.47, 0.64, oak, grain);
  b.box(0, 8.431, z, 0.4, 2.48, 0.47, tar, upright);
  for (const s of sides) {
    const x = s * 2.81;
    b.beam([s * 0.18, 9.616, z], [s * 1.84, 7.39, z], 0.207, 0.167, teal);
    b.beam([s * 1.67, 8.62, z], [s * 0.241, 7.412, z], 0.241, 0.132, amber);
    b.add(jewel, s * 0.671, 10.287, z, 0.163, 0.381, 0.148, brass, 0, -s * 1.034);
    b.box(s * 1.18, 8.145, z, 0.213, 0.213, 0.275, brass, 0, 0.785);
    for (const a of sides) {
      b.box(1.141 * s, 7.173, z + 0.38 * a, 0.514, 0.114, 0.069, brass);
      b.box(2.09 * s, 7.173, z + 0.38 * a, 0.754, 0.114, 0.069, brass);
      for (let j = 0; j < 3; j++)
        b.box(s * (3.343 + j * 0.213), 7.139, z + 0.391 * a, 0.103, 0.34, 0.055, brass, 0, 0.376 * s);
    }
    b.box(x, 3.42, z, 0.728, 10.43, 0.79, oak, upright);
    b.box(x, -1.02, z, 1.32, 3.31, 1.42, 0x978577, 7);
    b.box(x, 0.55, z, 1.445, 0.263, 1.5, 0xddd0a8, 7);
    b.box(x, 8.62, z, 1, 0.172, 1.055, amber, grain);
    b.add(tip, x, 9.223, z, 0.689, 1.23, 0.689, teal);
    b.add(jewel, x, 9.937, z, 0.164, 0.47, 0.164, brass);
    for (const y of [0.784, 1.44, 5.97, 7.92, 8.399]) {
      b.box(x, y, z, 0.826, 0.24, 0.88, pitch);
      b.box(x, y + 0.075, z, 0.849, 0.044, 0.904, brass);
    }
    b.beam([x, 4.48, z], [s * 0.81, 6.82, z], 0.393, 0.421, bark);
    b.beam([x, 2.76, z], [s * 4.52, -0.66, z], 0.375, 0.389, tar);
    b.beam([s * 3.71, 7.54, z], [s * -0.64, 10.054, z], 0.49, 0.42, oak);
    b.beam([s * 3.91, 7.712, z], [s * -0.657, 10.354, z], 0.67, 0.158, teal);
    b.beam([s * 3.74, 7.013, z], [s * 4.53, 7.968, z], 0.543, 0.297, bark);
    b.add(jewel, s * 4.55, 7.99, z, 0.234, 0.42, 0.252, brass, 0, -s * 0.54);
    b.box(s * 4.07, 6.12, z, 2.41, 0.134, 0.14, tar, grain);
    b.add(jewel, s * 5.29, 6.12, z, 0.171, 0.153, 0.154, brass);
    flag(s * 4.219, 6.082, z, 1.56, 3.74, f, false);
    // Tie the two backstays into stone-set stakes beyond the abutment.
    const anchor = s * 4.81,
      end = z + f * 8.74;
    wire(rope, [edge * s, 8.415, z], [anchor, 0.77, end], 0.147, 0x9b5e3b);
    wire(rope, [edge * s, 8.568, z], [anchor, 0.897, end], 0.059, hemp);
    b.add(ring, anchor, -0.52, end, 0.72, 2.312, 0.72, 0x827261);
    b.add(ring, anchor, 0.65, end, 0.337, 1.31, 0.337, tar, upright);
    b.add(ring, anchor, 0.554, end, 0.737, 0.167, 0.737, 0xbda27e);
    b.add(ring, anchor, 0.674, end, 0.509, 0.093, 0.509, pitch);
    b.add(ring, anchor, 1.241, end, 0.352, 0.073, 0.352, teal);
    b.add(ring, anchor, 1.311, end, 0.347, 0.065, 0.347, brass);
    b.add(tip, anchor, 1.478, end, 0.404, 0.31, 0.404, tar);
    b.add(jewel, anchor, 1.637, end, 0.138, 0.197, 0.138, brass);
    for (let j = 0; j < 5; j++)
      b.add(ring, anchor, 0.816 + j * 0.086, end, 0.391, 0.079, 0.391, j % 2 ? oak : hemp);
    for (let j = 0; j < 6; j++)
      detail.box(x, 5.13 + j * 0.123, z + 0.031 * cos(j), 0.846, 0.099, 0.879, j % 2 ? hemp : linen);
    b.box(s * 2.63, 8.227, z, 1.397, 0.252, 0.445, bark, grain);
    for (const a of sides) {
      b.box(x, 3.34, z + 0.397 * a, 0.463, 3.56, 0.094, teal, upright);
      for (const dx of sides) {
        b.box(x + dx * 0.275, 3.41, z + 0.4 * a, 0.066, 3.63, 0.083, amber, upright);
        for (const dy of sides) {
          detail.box(
            x + dx * 0.112,
            3.13 + dy * 0.841,
            z + 0.462 * a,
            0.054,
            0.842,
            0.061,
            brass,
            0,
            dx * dy * 0.277,
          );
          detail.box(
            x + dx * 0.112,
            3.13 + dy * 1.225,
            z + 0.462 * a,
            0.051,
            0.6,
            0.055,
            brass,
            0,
            -dx * dy * 0.377,
          );
        }
      }
      ornament(b, light, a, x, 3.13, z + 0.47 * a, 0.541);
      ornament(b, light, a, s * 1.55, 7.162, z + 0.38 * a, 0.391);
    }
  }
  for (const a of sides) ornament(b, light, a, 0, 7.727, z + 0.47 * a, 1.2);
  wire(rope, [0, 6.7, z], [0, 6.358, z], 0.043, pitch);
  addLantern(0, 6.024, z, 0.89);
}

function lantern(b, light, x, y, z, k) {
  const r = 0.28 * k;
  b.add(tip, x, y + 0.344 * k, z, 1.54 * r, 0.342 * k, 1.54 * r, teal);
  b.add(ring, x, y + 0.221 * k, z, 1.38 * r, 0.057 * k, 1.38 * r, brass);
  b.add(ring, x, y - 0.266 * k, z, 1.16 * r, 0.095 * k, 1.16 * r, pitch);
  b.add(jewel, x, y - 0.416 * k, z, 0.125 * k, 0.251 * k, 0.125 * k, brass);
  light.lamps.push([x, y, z, k]);
  light.add(ring, x, y, z, r, 0.49 * k, r, 0x8affec);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    b.add(pole, x + r * cos(a), y, z + r * sin(a), k * 0.023, 0.491 * k, k * 0.023, pitch);
  }
}

// An orbit can pass behind the cables. Fade only the section between
// the camera and the rider, keeping the floor and shadows intact.
function sightline(material, shared) {
  const previous = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '|crossing';
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.walkerFeet = shared.feet;
    shader.uniforms.saddle = shared.rider;
    shader.uniforms.deck = { value: new T.Vector3(bridge.x, bridge.y, bridge.z) };
    shader.fragmentShader =
      'uniform vec3 walkerFeet,deck; uniform float saddle;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
      #include <clipping_planes_fragment>
      if(vViewPosition.z<13.){
        vec3 positionWS=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 gaze=-(viewMatrix*vec4(walkerFeet+vec3(0.,1.06+.51*saddle,0.),1.)).xyz;
        float z=vViewPosition.z;
        vec3 local=positionWS-deck;
        float u=clamp(local.z/${half.toFixed(2)},-1.,1.);
        bool rail=abs(local.x)>1.975 && local.x*(cameraPosition.x-deck.x)>0.;
        if(z<gaze.z-.24 && local.y>.18-4.5*(1.-u*u) && (rail || local.y>4.2)){
          float ratio=z/max(.15,gaze.z);
          vec2 delta=vViewPosition.xy-gaze.xy*ratio;
          delta.y=max(0.,abs(delta.y)-ratio*(.58+.31*saddle));
          float inner=max(.151*z,ratio*(.52+.61*saddle))+.93*(1.-smoothstep(.58,2.26,z));
          // A broadside orbit clears the whole foreground run of rope
          // instead of leaving two cut cable ends beside the traveler.
          inner+=1.52*z*smoothstep(.54,.84,abs(viewMatrix[0].z));
          float fade=1.-smoothstep(inner,inner+.26*z,length(delta));
          float pattern=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
          if(pattern<fade)discard;
        }
      }`,
      );
  };
}
export function crossing(scene, height, colliders, shared, atlas, regions) {
  const root = new T.Group();
  root.position.set(bridge.x, bridge.y, bridge.z);
  root.name = 'The crossing';
  scene.add(root);
  const b = new Scenery(),
    detail = new Scenery(),
    light = new Batch(),
    rope = new Batch(),
    flags = [];
  light.lamps = [];
  light.shade = (p, n) => 0.79 + 0.26 * n.y - 0.21 * n.x + 0.07 * n.z;
  const addLantern = (...a) => lantern(b, light, ...a);
  const flag = (...a) => flags.push(a);
  bed(b);
  for (const s of sides) {
    suspend(b, detail, rope, s, addLantern, flag);
    portal(b, detail, light, rope, s, addLantern, flag);
    // Use short overlapping boxes, so a side impact resolves across
    // the rail throughout the span, including the steep end sections.
    for (let j = 0; j < 7; j++) {
      const d = half / 7;
      colliders.box(bridge.x + s * edge, bridge.z + (2 * j - 6) * d, 0.129, d + 0.025, 0, 1.46, 'rail');
    }
    for (const face of sides) {
      colliders.box(bridge.x + s * 2.81, bridge.z + face * half, 0.694, 0.704, 0, 9.1, 'tower');
      colliders.box(bridge.x + s * 3.868, bridge.z + face * half, 0.584, 0.208, 0, 2, 'tower');
      colliders.box(bridge.x + s * 4.71, bridge.z + face * (half + 8.29), 0.792, 1.189, 0, 1.62, 'tower');
    }
  }
  const wood = cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas }));
  const binding = cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas }));
  for (const mat of [wood, binding]) {
    sightline(mat, shared);
    cloudLight(mat, shared);
  }
  const glass = light.mesh(new T.MeshBasicMaterial({ vertexColors: true }));
  glass.castShadow = false;
  const cables = rope.mesh(cel(new T.MeshLambertMaterial({ map: braid(), vertexColors: true })));
  root.add(glass, cables);
  const shimmer = glow(root, light.lamps);
  const sway = banners(root, flags);
  const materials = new Set();
  root.traverse((o) => {
    if (o.material?.isMeshLambertMaterial) materials.add(o.material);
  });
  for (const material of materials) sightline(material, shared);
  const { x, z } = bridge;
  const span = b.stream(regions, root, wood, { x, z, full: 670, fade: 160, extras: root });
  detail.stream(regions, root, binding, { x, z, full: 136, fade: 39 });
  fadeGroup(root, span);
  return (p, dt, time, gust = shared.gust?.value ?? 0) => {
    const distance = hypot(p.x - bridge.x, p.z - bridge.z);
    root.visible = span.value > 0;
    if (root.visible) {
      if (distance < 207 || Math.floor(time * 8) !== Math.floor((time - dt) * 8)) sway(time, gust);
      shimmer(time, distance);
    }
  };
}

// Original embroidered sun and antler motif. The binding stays straight
// across the batten while the two lower tips can move independently.
function cloth() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const c = canvas.getContext('2d');
  c.fillStyle = '#cb4330';
  c.fillRect(0, 0, 256, 512);
  c.fillStyle = '#8b2930';
  c.fillRect(19, 0, 218, 512);
  c.fillStyle = '#d4482d';
  c.fillRect(33, 0, 190, 512);
  c.fillStyle = '#ffc762';
  for (const x of [8, 25, 226, 243]) c.fillRect(x, 0, 5, 512);
  c.fillStyle = '#143e50';
  c.fillRect(0, 0, 256, 46);
  c.fillStyle = '#e2a44a';
  c.fillRect(0, 41, 256, 6);
  const cream = '#fff4be',
    gold = '#ffc44f',
    blue = '#155463';
  function line(ink, w, ...p) {
    c.beginPath();
    for (let j = 0; j < p.length; j += 2) c.lineTo(p[j], p[j + 1]);
    c.lineWidth = w;
    c.strokeStyle = ink;
    c.stroke();
  }
  function lozenge(x, y, r, h, ink) {
    c.beginPath();
    c.moveTo(x, y - h);
    c.lineTo(x + r, y);
    c.lineTo(x, y + h);
    c.lineTo(x - r, y);
    c.fillStyle = ink;
    c.fill();
  }
  for (let i = 0; i < 8; i++) lozenge(16 + 32 * i, 20, 12, 14, i % 2 ? cream : gold);
  for (const s of sides) {
    const x = (w) => 128 + s * w;
    line(gold, 9, x(22), 59, x(22), 118, x(55), 93, x(55), 139, x(81), 116);
    line(cream, 7, x(75), 95, x(75), 74, x(50), 98);
    line(cream, 8, x(1), 335, x(72), 274, x(46), 246, x(17), 276, x(66), 322, x(66), 386);
    line(gold, 7, x(1), 227, x(79), 315, x(79), 418);
    line(gold, 7, x(100), 174, x(62), 208, x(100), 249);
    lozenge(x(65), 410, 12, 29, cream);
    for (let k = 0; k < 8; k++) lozenge(x(116), 87 + 53 * k, 6, 11, cream);
  }
  lozenge(128, 196, 82, 104, cream);
  lozenge(128, 196, 71, 89, blue);
  lozenge(128, 196, 59, 74, gold);
  lozenge(128, 196, 47, 62, blue);
  lozenge(128, 196, 26, 51, cream);
  lozenge(128, 196, 47, 15, cream);
  lozenge(128, 196, 13, 23, '#45cbbe');
  for (let y = 0; y < 512; y += 4) {
    c.fillStyle = 'rgba(65,32,23,.13)';
    c.fillRect(0, y, 256, 1);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function banners(root, flags) {
  const geo = new T.BufferGeometry();
  const points = [],
    uv = [],
    indices = [];
  for (const [x, y, z, w, h, face, small] of flags) {
    const m = small ? 4 : 12,
      n = small ? 6 : 21;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const u = j / m,
          v = i / n,
          side = Math.sign(x);
        const cut = small ? abs(2 * u - 1) : 1 - abs(2 * u - 1);
        const fall = v - Math.max(0, v - 0.68) * 0.79 * cut;
        const a = points.length;
        points.push({
          x: x + (small ? 0 : w * (u - 0.5)),
          y: y - h * fall,
          z: z + (small ? w * (u - 0.5) : 0.04 * face),
          u,
          v: fall,
          side,
          small,
          angle: z * 0.24 + x * 0.76 + u * 2.27,
        });
        uv.push(u, 1 - fall);
        if (i < n && j < m) indices.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2);
      }
  }
  const pos = new T.BufferAttribute(new Float32Array(points.length * 3), 3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', pos);
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  const mat = cel(new T.MeshLambertMaterial({ map: cloth(), side: T.DoubleSide }), 'coat');
  const mesh = new T.Mesh(geo, mat);
  mesh.receiveShadow = mesh.castShadow = true;
  root.add(mesh);
  function update(t, gust) {
    for (let i = 0; i < points.length; i++) {
      const { x, y, z, u, v, side, small, angle } = points[i];
      const wave = t * (small ? 6.1 : 3.9) - v * 7.33 + angle;
      const curl = sin(wave) + 0.5 * sin(wave * 1.81 - u * 3.17);
      const drift = v * v * (0.36 + gust * 0.83 + 0.139 * curl);
      const flutter = v * (0.137 + 0.143 * gust) * curl + sin(u * 11.8 + v * 2) * 0.083 * Math.min(1, v * 5);
      if (small) {
        pos.setXYZ(
          i,
          x + side * (0.052 + (0.222 + 0.117 * side) * drift + 0.32 * flutter),
          y + 0.101 * drift,
          z - 0.19 * drift,
        );
      } else {
        // Let the wind fold the windward pennant against its timber post.
        const dx = side < 0 ? Math.min(0.69 * drift, 0.82 * (-3.24 - x)) : 0.69 * drift;
        pos.setXYZ(i, x + dx, y + 0.17 * drift * v + 0.041 * flutter, z - 0.421 * drift + flutter);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  update(0, 0);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius += 2;
  return update;
}

// Three-strand rope. Keep the pitch tied to diameter even on long backstays.
function braid() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(128, 128);
  const random = randomStream(2436);
  for (let i = 0; i < 128 * 128; i++) {
    const x = i % 128,
      y = Math.floor(i / 128);
    const u = ((x + y) * 3) / 128;
    const tooth = u - Math.floor(u);
    const fiber = sin((x - 2 * y) * 0.24543);
    const value = 124 + 114 * sin(PI * tooth) ** 0.38 + 12 * random() + 9 * fiber;
    image.data[4 * i] = value;
    image.data[4 * i + 1] = value * 0.974;
    image.data[4 * i + 2] = value * 0.941;
    image.data[4 * i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

// A single batch of camera-facing light halos, with no scene-wide point lights.
function glow(root, lamps) {
  const geometry = new T.BufferGeometry(),
    points = [],
    radius = [],
    uv = [],
    ix = [];
  for (const [x, y, z, size] of lamps) {
    const i = radius.length;
    for (const a of sides)
      for (const b of sides) {
        points.push(x, y, z);
        radius.push(size);
        uv.push(a, b);
      }
    ix.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute('radius', new T.Float32BufferAttribute(radius, 1));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(ix);
  const clock = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { clock },
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    vertexShader: `
     uniform float clock; attribute float radius;
     varying vec2 q;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       p.xy+=radius*(1.04+.067*sin(clock*2.2+position.x*2.56))*uv;
       p.z+=radius*.33;
       gl_Position=projectionMatrix*p;
       q=uv;
     }
   `,
    fragmentShader: `
     varying vec2 q;
     void main(){
       float r=dot(q,q);
       float star=max(.0,1.-abs(q.x*q.y)*90.)*.12*exp(-4.*r);
       float t=star+.404*exp(-6.*r);
       gl_FragColor=vec4(vec3(.072,.878,.768),t);
     }
   `,
  });
  const glow = new T.Mesh(geometry, material);
  root.add(glow);
  return (t, d) => {
    glow.visible = d < 154;
    clock.value = t;
  };
}
