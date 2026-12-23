import * as T from './three.js';

// All distances live in the same units as the toy. A single contact can therefore
// dent adjacent pieces of cloth without pulling on the other side of the toy.
const dent = `
uniform vec3 touch;
uniform vec3 push;
uniform vec3 shift;
uniform float pressure;
vec3 press(vec3 p) {
  vec3 d = p - touch;
  return p + (push * pressure + shift) * exp(-dot(d,d) * 6.4);
}
`;

export const coats = ['solid', 'dots', 'stripes', 'patches', 'fade'];

export function clothControls() {
  return {
    touch: { value: new T.Vector3() },
    shift: { value: new T.Vector3() },
    push: { value: new T.Vector3() },
    pressure: { value: 0 },
    airAt: { value: new T.Vector3() },
    airDir: { value: new T.Vector3() },
    airPower: { value: 0 },
    airTime: { value: 0 },
    shag: { value: 0 },
    tint: { value: new T.Color() },
    accent: { value: new T.Color() },
    coatIndex: { value: 0 },
  };
}

export function styleCloth(controls, { color, fluffy, print, accent = '#fff2de' }) {
  controls.shag.value = fluffy ? 1 : 0;
  controls.tint.value.set(color).convertLinearToSRGB();
  controls.accent.value.set(accent).convertLinearToSRGB();
  controls.coatIndex.value = Math.max(0, coats.indexOf(print));
}

export function followCloth(material, controls) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, controls);
    shader.vertexShader =
      dent +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 mvPosition = viewMatrix * vec4(press((modelMatrix * vec4(transformed,1.)).xyz), 1.);
      gl_Position = projectionMatrix * mvPosition;
    `
      );
  };
  return material;
}

const vertex =
  dent +
  `
uniform float shag;
#ifdef MINIATURE
  uniform float miniatureScale;
#endif
uniform vec3 tint;
uniform sampler2D nap;
uniform sampler2D washMap;
uniform bool washing;
uniform vec3 airAt;
uniform vec3 airDir;
uniform float airPower;
uniform float airTime;
attribute vec3 fabric; // blush, cavity light, pile length
#ifdef CUT_CLOTH
  uniform sampler2D trimMap;
  uniform int coatIndex;
  uniform vec3 accent;

  // Sample at each root before inflation, brushing and contact. Front and
  // back meet at z = 0, so the print continues across their common seam.
  float printMask(vec3 p, float height) {
    if (coatIndex == 1) {
      vec2 q = p.xy + p.z * vec2(.06, .04);
      q.y += .18;
      q.x += mod(floor(q.y / .48 + .5), 2.) * .28;
      vec2 dotCenter = mod(q + vec2(.28,.24), vec2(.56,.48)) - vec2(.28,.24);
      return 1. - smoothstep(.116, .144, length(dotCenter));
    }
    if (coatIndex == 2) {
      float stripe = p.y + .072 * sin(3.3 * p.x + 1.4 * p.z);
      return smoothstep(.08, .42, cos(11. * stripe));
    }
    if (coatIndex == 3) {
      vec3 q = p * vec3(4.1,4.6,3.7) + vec3(.5,1.5,-.1);
      q += .68 * sin(q.yzx + vec3(0.,2.,3.));
      float islands = dot(sin(q), vec3(1.,1.,.8))
                  + .37 * sin(2.51 * q.x - q.y + q.z)
                  + .23 * sin(1.92 * q.y + 1.44 * q.x - .75 * q.z);
      return smoothstep(.12, .36, islands);
    }
    // Both fabric panels store normalized model height in their vertical UV.
    return 1. - smoothstep(.12, .88, height + .055 * sin(2. * p.x + .7 * p.z));
  }
#endif
varying vec3 shade;
#ifdef HAIR
  attribute vec3 origin;
  attribute vec3 rootNormal;
  attribute vec2 rootUV;
  attribute vec3 variation;
#endif
void main() {
#ifdef HAIR
  vec3 start = origin;
  vec3 normalAtRoot = rootNormal;
  vec2 textile = rootUV;
  float h = position.y;
#else
  vec3 start = position;
  vec3 normalAtRoot = normal;
  vec2 textile = uv;
  float h = 0.;
#endif
  vec3 clothData = fabric;
#ifdef CUT_CLOTH
  // Trim only the front panel, in pattern coordinates before inflation.
  if (start.z > 0.) {
    float cut = texture2D(trimMap, start.xy / 4. + .5).r;
    clothData.b *= 1. - .976 * cut;
    clothData.g *= 1. - .22 * cut;
  }
#endif
  vec3 center = (modelMatrix * vec4(start, 1.)).xyz;
  vec3 d = center - touch;
  float depression = pressure * exp(-dot(d,d) * 6.4);
  vec3 base = press(center);
  vec3 n = normalize(normalMatrix * normalAtRoot);
  vec3 gradient = (mat3(viewMatrix) * d) * 12.8 * depression;
  n = normalize(n + gradient * dot(n, mat3(viewMatrix)*push));
  vec3 worldN = n * mat3(viewMatrix);
  vec4 stroke = texture2D(nap, textile);
  vec3 swept = (mat3(modelViewMatrix) * (stroke.xyz * 2. - 1.)) * stroke.w;
  vec3 wind = vec3(.06,-.4,.02);
  vec3 flow = mat3(modelViewMatrix) * wind + swept * 2.4;
  float wet = 0.;
  float clump = 0.;
  float suds = 0.;
  float froth = 0.;
  if (washing) {
    vec2 bath = texture2D(washMap, textile).rg;
    wet = bath.x;
    // Nearby damp fibers settle together under gravity. Vary them more
    // across the pile than along it to get long, irregular dark strands.
    vec2 tufts = sin(start.xz * 84. + start.y * vec2(8.,-10.) + 2. * sin(start.zx*18.));
    clump = dot(tufts, vec2(.5));
    vec3 heavy = vec3(.42 * tufts.x, -1.84 + .43 * clump, .42 * tufts.y);
    flow = mix(flow, mat3(viewMatrix) * heavy + swept * .45, wet);
    if (bath.y > 0.) {
      // Build the foam against the material coordinates so the tiny
      // mounds remain in place as the plush turns and flexes.
      vec3 grain = sin(start * 39. + 1.45 * sin(start.yzx * 21.));
      froth = .5 + dot(grain, vec3(.166));
      suds = smoothstep(.03,.86,bath.y + (froth - .5) * .35);
      base += worldN * (.012 + .047 * froth) * suds * clothData.b;
    }
  }
  float gust = 0.;
  if (airPower > 0.) {
    vec3 offset = center - airAt;
    gust = airPower * exp(-dot(offset,offset) * 3.6);
    vec3 flutter = sin(offset.yzx * 17. + vec3(20.,16.,12.) * airTime);
    flow += mat3(viewMatrix) * (airDir * 2.25 + offset * 4.6 + .72 * flutter) * gust;
  }
  flow -= n * dot(n,flow);
  vec3 tip = normalize(n + flow);
  vec3 point = (viewMatrix * vec4(base, 1.)).xyz;
  float loft = 1. - min(0.78, depression * 3. + stroke.w * .47);
  loft *= (1. - .66 * wet + .36 * suds) * (1. + .8 * gust);
  float speckle = 0.;
#ifdef HAIR
  float len = mix(.073,.188,shag) * clothData.b * (.43 + .86 * variation.x) * loft;
  #ifdef MINIATURE
    // The prize chute extends below the cabinet floor.
    len *= miniatureScale;
  #else
    len *= mix(.18,1.,smoothstep(.005,.105,base.y));
  #endif
  // Small bends in neighboring fibers stay coherent, loose tips catch rim light.
  vec3 curl = vec3(sin(start.y*39.+start.z*21.),cos(start.z*44.+start.x*33.),sin(start.x*30.+start.y*25.));
  vec3 wobble = mat3(modelViewMatrix) * (variation - .5 + curl * (.16 + shag * .28));
  wobble *= 1. - .55 * wet;
  vec3 dir = normalize(tip + wobble * (.74 + .58 * h));
  point += len * h * dir;
  vec2 side = normalize(vec2(dir.y+.001,-dir.x));
  point.xy += side * position.x * (.0044 + .004 * variation.z + .001 * shag);
  speckle = (variation.z-.5)*.115 + (variation.x-.5)*.066;
#endif
  gl_Position = projectionMatrix * vec4(point,1.);
  vec3 key = normalize(vec3(-.58,.8,.54));
  float light = dot(key,n)*.47 + .646;
  float rim = pow(1. - abs(n.z), 3.);
  float sheen = .15 * rim * (.7 + .3 * n.y);
  float brushed = dot(tip,key) - dot(n,key);
  float cavity = clothData.g * (1. - 1.14 * depression) * (1. - .072 * stroke.w);
  vec3 cloth = mix(tint, vec3(.995,.62,.62), fabric.r);
#ifdef CUT_CLOTH
  if (coatIndex != 0) cloth = mix(cloth, accent, printMask(start, textile.y));
#endif
  float depth = clamp(light + .23*brushed,0.,1.1);
  vec3 bounce = mix(vec3(.595,.45,.38),vec3(1.037,1.018,.996),depth);
  vec3 c = cloth * bounce;
  c *= mix(vec3(.45,.30,.23),vec3(1.),cavity);
  c *= 1. - .14 * (1.-h) * clothData.b + speckle;
  c += (sheen + .057*h + .018*max(0., n.y)) * vec3(1.,.975,.90) * cavity;
  if (wet > 0.) {
    vec3 halfway = normalize(key + vec3(0.,0.,1.));
    float glint = pow(max(0., dot(n, halfway)), 24.) * (.55 + .45 * clump);
    vec3 damp = c * vec3(.65,.72,.78) * (1. + .1 * clump);
    damp += vec3(.8,.93,1.) * (.17 * glint + .09 * rim);
    c = mix(c, damp, wet);
    vec3 foam = mix(vec3(.68,.81,.90), vec3(1.,.99,.96), clamp(depth + froth * .31,0.,1.));
    foam += vec3(.19 * (froth - .5) + .04 * h + .3 * speckle);
    c = mix(c, foam * (.84 + .16 * cavity), suds * .95);
  }
  #ifndef MINIATURE
    c *= mix(vec3(.64,.52,.43),vec3(1.),smoothstep(-.03,.11,base.y));
  #endif
  shade = c;
}`;

const fragment = `
varying vec3 shade;
#ifdef MINIATURE
  uniform bool printing;
#endif
void main(){
  gl_FragColor = vec4(shade, 1.);
  #ifdef PORTRAIT
    // The offscreen sRGB attachment encodes linear values on write.
    gl_FragColor = sRGBTransferEOTF(gl_FragColor);
  #elif defined(MINIATURE)
    if(printing) gl_FragColor = sRGBTransferEOTF(gl_FragColor);
  #endif
}`;

function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

const resolution = 128;
const clamp = (v, low, high) => Math.min(Math.max(v, low), high);
const direction = new T.Vector3();

// The rinse removes the lather but leaves the fabric wet until blow-dried.
const water = [255, 0];
const treatments = { water, soap: [255, 255], rinse: water, dry: [0, 0] };

function pileMap(planar, data, format) {
  const map = new T.DataTexture(data, resolution, resolution, format);
  map.magFilter = map.minFilter = T.LinearFilter;
  if (!planar) map.wrapS = T.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

// Both the smooth backing and the fibers share a persistent nap map. The map
// stores signed local directions, independent of the current pose and camera.
class Nap {
  constructor(planar) {
    this.planar = planar;
    this.data = new Uint8Array(resolution * resolution * 4);
    this.texture = pileMap(planar, this.data, T.RGBAFormat);
    // Lazily allocate a separate, temporary two-channel map. Nothing is
    // allocated for the preview and portrait renderers or for dry play.
    this.washMap = { value: null };
    this.washing = { value: false };
  }

  // The rabbit wraps at the longitude seam. Sewn panels have separate
  // halves of a single map, so the brush cannot bleed to the other side.
  stamp(uv, radius, span, mark) {
    const cx = uv.x * resolution,
      cy = uv.y * resolution;
    const rx = this.planar
      ? radius[0] * span
      : Math.min(resolution / 2, (radius * span) / Math.max(0.24, Math.sin(uv.y * Math.PI)));
    const ry = (this.planar ? radius[1] : radius * 1.56) * span;
    for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(resolution, cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x < cx + rx; x++) {
        if (this.planar && (x < 0 || x >= resolution || x < resolution / 2 !== uv.x < 0.5)) continue;
        const f = 1 - ((x + 0.5 - cx) / rx) ** 2 - ((y + 0.5 - cy) / ry) ** 2;
        if (f > 0) mark(y * resolution + ((x + resolution) % resolution), f);
      }
    }
  }

  paint(uv, from, to, normal, radius) {
    direction.subVectors(to, from).projectOnPlane(normal);
    const strength = Math.min(1, direction.length() * 21);
    if (strength < 0.015) return;
    direction.normalize();
    this.stamp(uv, radius, 1, (pixel, f) => {
      const i = 4 * pixel;
      // Combing along the natural lay lifts and smooths a previous stroke.
      const weight = strength * f * f;
      if (direction.y < -0.72) {
        this.data[i + 3] = Math.round(this.data[i + 3] * (1 - weight));
        return;
      }
      const prev = this.data[i + 3] / 255;
      const a = weight / (weight + (1 - weight) * prev);
      for (let k = 0; k < 3; k++) {
        this.data[i + k] = Math.round(
          T.MathUtils.lerp(this.data[i + k], (direction.getComponent(k) + 1) * 127.5, a)
        );
      }
      this.data[i + 3] = Math.round((prev + weight * (1 - prev)) * 255);
    });
    this.texture.needsUpdate = true;
  }

  bathPixels() {
    this.washMap.value ??= pileMap(this.planar, new Uint8Array(resolution * resolution * 2), T.RGFormat);
    this.washMap.value.needsUpdate = true;
    this.washing.value = true;
    return this.washMap.value.image.data;
  }

  wash(uv, radius, tool) {
    if (tool === 'dry' && !this.washing.value) return;
    const [wet, soap] = treatments[tool];
    const data = this.bathPixels();
    this.stamp(uv, radius, tool === 'soap' ? 1.9 : 2.3, (pixel, f) => {
      const i = 2 * pixel;
      const weight = T.MathUtils.smoothstep(f, 0, 0.79);
      data[i] = Math.round(T.MathUtils.lerp(data[i], wet, weight));
      data[i + 1] = Math.round(T.MathUtils.lerp(data[i + 1], soap, weight));
    });
  }

  finishWash(tool) {
    if (tool === 'dry' && !this.washing.value) return;
    const [wet, soap] = treatments[tool];
    const data = this.bathPixels();
    if (wet === soap) data.fill(wet);
    else {
      for (let i = 0; i < data.length; i += 2) {
        data[i] = wet;
        data[i + 1] = soap;
      }
    }
    this.washing.value = wet > 0;
  }

  clear() {
    this.data.fill(0);
    this.texture.needsUpdate = true;
  }
}

function attribute(values, size) {
  return new T.Float32BufferAttribute(values, size);
}

export function plush(parent, controls, { shape, count, name, radius = 5.6, width = 64, height = 48 }) {
  const positions = [],
    normals = [],
    fabrics = [],
    uvs = [],
    index = [];

  const point = (u, v) => shape(2 * Math.PI * (u - 0.5), Math.PI * (v - 0.5));
  const pos = (u, v) => point(u, v).position;

  for (let y = 0; y <= height; y++) {
    for (let x = 0; x <= width; x++) {
      const u = x / width,
        v = y / height;
      const { position, pink = 0, light = 1, length = 1 } = point(u, v);
      positions.push(...position);
      fabrics.push(pink, light, length);
      uvs.push(u, v);
      const t = clamp(v, 0.001, 0.999);
      const du = pos(u + 0.0003, t).sub(pos(u - 0.0003, t));
      const dv = pos(u, t + 0.0003).sub(pos(u, t - 0.0003));
      const cross = du.cross(dv);
      normals.push(...cross.clone().normalize());
      if (x && y) {
        const i = y * (width + 1) + x;
        index.push(i - width - 2, i - width - 1, i, i, i - 1, i - width - 2);
      }
    }
  }
  const backing = new T.BufferGeometry();
  backing.setIndex(index);
  backing.setAttribute('position', attribute(positions, 3));
  backing.setAttribute('normal', attribute(normals, 3));
  backing.setAttribute('fabric', attribute(fabrics, 3));
  backing.setAttribute('uv', attribute(uvs, 2));
  return cover(parent, controls, backing, { name, count, radius });
}

// Both the hand-built rabbit and the sewn patterns are ordinary indexed
// meshes. Area-weighted sampling keeps pile density constant across seams.
export function cover(parent, controls, backing, { name, count, radius, trimMap }) {
  const random = randomStream((count || 4043) + name.length);
  const nap = new Nap(!!trimMap);
  const uniforms = { ...controls, nap: { value: nap.texture }, washMap: nap.washMap, washing: nap.washing };
  if (trimMap) uniforms.trimMap = { value: trimMap };
  const index = backing.index.array;
  const { position, normal, uv, fabric } = backing.attributes;
  const positions = position.array,
    normals = normal.array,
    uvs = uv.array,
    fabrics = fabric.array;
  const areas = new Float64Array(index.length / 3);
  const ab = new T.Vector3(),
    ac = new T.Vector3(),
    first = new T.Vector3();
  let area = 0;
  for (let i = 0; i < index.length; i += 3) {
    first.fromBufferAttribute(position, index[i]);
    ab.fromBufferAttribute(position, index[i + 1]).sub(first);
    ac.fromBufferAttribute(position, index[i + 2]).sub(first);
    area += ab.cross(ac).length() * 0.5;
    areas[i / 3] = area;
  }
  count ??= clamp(Math.round(area * 11500), 32000, 245000);
  const makeMaterial = (hair) =>
    new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      defines: { ...(hair ? { HAIR: 1 } : {}), ...(trimMap ? { CUT_CLOTH: 1 } : {}) },
      side: hair ? T.DoubleSide : T.FrontSide,
    });
  const mesh = new T.Mesh(backing, makeMaterial(false));
  mesh.name = name;
  mesh.userData.nap = nap;
  mesh.userData.radius = radius;
  parent.add(mesh);

  // Stratify by surface area, then interpolate attributes on the same triangles
  // as the backing. Each fiber is one tiny curved, camera-facing ribbon.
  const geometry = new T.InstancedBufferGeometry();
  geometry.setAttribute(
    'position',
    attribute([-1, 0, 0, 1, 0, 0, -0.61, 0.53, 0, 0.61, 0.53, 0, 0, 1, 0], 3)
  );
  geometry.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const fields = [
    ['origin', positions, 3],
    ['rootNormal', normals, 3],
    ['fabric', fabrics, 3],
    ['rootUV', uvs, 2],
  ];
  for (const [key, , size] of fields.concat([['variation', null, 3]])) {
    geometry.setAttribute(key, new T.InstancedBufferAttribute(new Float32Array(count * size), size));
  }
  let cell = 0;
  for (let i = 0; i < count; i++) {
    const target = ((i + random()) * area) / count;
    while (cell < areas.length - 1 && areas[cell] < target) cell++;
    const a = index[cell * 3],
      b = index[cell * 3 + 1],
      c = index[cell * 3 + 2];
    const r = Math.sqrt(random());
    const wa = 1 - r,
      wb = r * (1 - random()),
      wc = r - wb;
    for (const [key, source, size] of fields) {
      const dest = geometry.attributes[key].array;
      for (let j = 0; j < size; j++)
        dest[size * i + j] =
          source[size * a + j] * wa + source[size * b + j] * wb + source[size * c + j] * wc;
    }
    geometry.attributes.variation.setXYZ(i, random(), random(), random());
  }
  geometry.instanceCount = count;
  const fibers = new T.Mesh(geometry, makeMaterial(true));
  fibers.frustumCulled = false;
  fibers.raycast = () => {};
  mesh.add(fibers);
  return mesh;
}
