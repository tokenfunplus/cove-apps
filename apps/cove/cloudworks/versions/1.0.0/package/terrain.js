// A fixed seed keeps comparisons honest. Raising the ridge leaves the same
// coves, paths, orchards and houses in place.
const T = window.THREE;
export function sequence(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const { sin, cos, abs, exp, floor, max, min, pow } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
function hash(x, y) {
  let i = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  i = Math.imul(i ^ (i >>> 13), 1274126177);
  return ((i ^ (i >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const i = floor(x),
    j = floor(y),
    a = smooth(x - i),
    b = smooth(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}
export function elevation({ height, habitat: h }) {
  const peak = height / 175;
  return (x, z) => {
    const n = noise(2.2 * x, 2.2 * z),
      detail = noise(x * 6, z * 6) * 0.073 + noise(x * 16, z * 16) * 0.036;
    const edge = 1 - pow(abs(x) / 4.55, 4) - pow(abs(z + 0.28) / 2.77, 4) + (n - 0.5) * 0.46;
    let y = min(0.24, edge * 1.09 - 0.245) + detail + 0.13 * noise(x * 1.2, z * 1.5);
    if (h === 3) y -= 0.52 * exp(-((x + 2.8) ** 2 + (z - 1) ** 2) * 0.78);
    const w = noise(x * 1.59, z * 1.59) - 0.5;
    const u = x + 0.18 * w + 0.05 * sin(z * 4),
      v = z + 0.21 * (n - 0.5);
    // Crests are the intersection of tilted facets, split by drainage gullies.
    const cone = (px, pz, sharp, skew) => {
      const a = u - px,
        b = v - pz;
      return max(abs(a + skew * b) * 0.75 + 0.29 * abs(b), 0.42 * abs(a) + 0.98 * abs(b)) * sharp;
    };
    const main = h === 2 ? 0.77 : 0.36;
    let ridge = max(
      0,
      1 - cone(main, -1.27, 0.55, h === 3 ? 0.47 : -0.18),
      0.73 - cone(-0.49, -1.19, 0.53, 0.41),
      0.41 - cone(1.39, -0.91, 0.53, 0.29),
    );
    if (h === 2) ridge = max(ridge, 0.86 - cone(-1.2, -1.76, 0.63, 0.24));
    else if (h === 1) ridge = max(ridge, 0.64 - cone(-1.57, -1.92, 0.43, 0.24));
    else ridge = max(ridge, 0.5 - cone(-1.51, -1.96, 0.45, 0.35));
    if (h === 3) ridge = min(0.9, ridge * 1.27);
    const groove = abs(sin(((u - main) * 7.1) / (1.11 + abs(v + 1.24) * 0.96) + noise(x * 3, z * 1.6) * 1.6));
    const rocks = abs(noise(x * 6.3, z * 4.7) - 0.44) + 0.48 * abs(noise(x * 13, z * 8) - 0.5);
    ridge *=
      1.01 +
      0.14 * w +
      0.086 * (n - 0.5) +
      0.16 * (rocks - 0.3) -
      0.23 * groove * groove * min(1, abs(v + 1.24) * 1.82);
    let top = y + peak * ridge * min(1, max(0, edge * 2.4));
    if (h === 3 && x > 1 && z > 0 && x < 3.9 && z < 1.94)
      top = floor((top + 0.68 * max(0, 1 - Math.hypot(x - 2.3, z - 0.25) * 0.5)) * 7) / 7;
    return max(-0.72, top);
  };
}
function hills(group, c, y, material) {
  const nx = 224,
    nz = 160,
    stride = nx + 1,
    mesh = new T.PlaneGeometry(9.96, 7.16, nx, nz);
  mesh.rotateX(-Math.PI / 2);
  const ps = mesh.attributes.position,
    pixels = new Uint8Array(ps.count);
  for (let i = 0; i < ps.count; i++) {
    const a = y(ps.getX(i), ps.getZ(i));
    ps.setY(i, a);
    pixels[i] = Math.min(255, Math.max(0, (0.5 + a * 0.75) * 255));
  }
  const map = new T.DataTexture(pixels, stride, nz + 1, T.RedFormat);
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  group.userData.shore = map;
  const colors = new Float32Array(ps.count * 3);
  const col = new T.Color(),
    mixTo = new T.Color(),
    accent = new T.Color(),
    r = sequence(191);
  const winter = c.habitat === 2,
    sand = c.habitat === 3;
  const limit = (v) => min(1, max(0, v));
  for (let i = 0; i < ps.count; i++) {
    const x = ps.getX(i),
      z = ps.getZ(i),
      a = ps.getY(i);
    const adjacent = (k) => ps.getY(max(0, min(ps.count - 1, i + k)));
    const slope = Math.hypot(adjacent(1) - adjacent(-1), adjacent(stride) - adjacent(-stride)) * 11.2;
    const recess = (adjacent(3) + adjacent(-3) + adjacent(3 * stride) + adjacent(-3 * stride)) * 0.25 - a;
    const vein = noise(x * 6, z * 4.2);
    const grain = r(),
      mottle = 0.42 * noise(x * 2, z * 2) + 0.3 * grain + 0.28 * vein;
    const crag = limit((slope - 0.79) * 2.3 + (a - 1.25) * 0.51 + vein * 0.58);
    const ice = limit(
      5.6 * (a - (winter ? 0.25 : sand ? 4.8 : 2.03) - vein * 0.43 - (winter ? 0.07 : 0.139) * slope),
    );
    col
      .setHex(sand ? 0x327031 : winter ? 0x435969 : 0x254527)
      .lerp(mixTo.setHex(sand ? 0xbde04a : winter ? 0xa6c5df : 0xc2c743), mottle ** 1.6);
    col.lerp(mixTo.setHex(sand ? 0x887258 : 0x38404c).lerp(accent.setHex(0xcdb596), mottle ** 1.74), crag);
    if (a < 0.245)
      col.lerp(
        mixTo.setHex(sand ? 0xffd797 : 0x615044).lerp(accent.setHex(0xfad4a3), grain * 0.54),
        limit((0.245 - a) * 7),
      );
    col.lerp(mixTo.setHex(0xb2cfea).lerp(accent.setHex(0xfffaff), mottle), ice);
    col.multiplyScalar((1 - 0.55 * limit(recess * 5)) * (0.87 + 0.24 * grain));
    col.toArray(colors, i * 3);
  }
  mesh.setAttribute('color', new T.BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  const ground = new T.Mesh(mesh, material);
  ground.castShadow = ground.receiveShadow = true;
  group.add(ground);
}

import { buildVillage } from './village.js';
function village(group, c, y, material) {
  buildVillage(group, c, y, material, sequence);
}

export function makeLand(c, weather) {
  const g = new T.Group(),
    y = elevation(c);
  const shade = (shader) => {
    shader.uniforms.wet = weather;
    shader.vertexShader =
      'varying vec3 groundPoint;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #ifdef USE_INSTANCING
        groundPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        groundPoint=transformed;
      #endif
      groundPoint=(modelMatrix*vec4(groundPoint,1.)).xyz;
      #include <project_vertex>`,
      );
    shader.fragmentShader =
      'varying vec3 groundPoint; uniform vec2 wet;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float dim=mix(wet.x,wet.y,smoothstep(-1.,1.,groundPoint.x));
      float grit=fract(sin(dot(floor(groundPoint.xz*85.)+floor(groundPoint.y*73.),vec2(12.981,74.139)))*43455.17);
      outgoingLight*=.88+.23*grit;
      float haze = smoothstep(-.1,3.3,-groundPoint.z)*.17;
      outgoingLight=mix(outgoingLight,vec3(.38,.38,.52),haze);
      outgoingLight+=vec3(.082,.038,.004)*smoothstep(1.,3.8,-groundPoint.x)*(1.-dim);
      outgoingLight*=mix(vec3(1.),vec3(.5,.69,.98),dim*.84);
      #include <opaque_fragment>`,
      );
  };
  const grass = new T.MeshLambertMaterial({ vertexColors: true }),
    wood = new T.MeshLambertMaterial();
  grass.onBeforeCompile = wood.onBeforeCompile = shade;
  hills(g, c, y, grass);
  village(g, c, y, wood);
  return {
    g,
    y,
    release() {
      g.children.forEach((o) => (o.isInstancedMesh ? o.dispose() : o.geometry.dispose()));
      g.userData.shore.dispose();
      grass.dispose();
      wood.dispose();
    },
  };
}
