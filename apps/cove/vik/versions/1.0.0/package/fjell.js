import { massif } from './tor.js';
import { rockGiant } from './fault.js';
import * as T from './three.js';
import { randomStream, smooth } from './valley.js';
import { ridgeline } from './fell-spirit.js';
import { crag } from './sleeper.js';
const { sin, cos, PI, pow } = Math;
const sides = [-1, 1];
function summit(seed, width, height, depth, bend) {
  const rng = randomStream(seed),
    p = [],
    c = [],
    index = [],
    cols = 81,
    rows = 36;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    for (let i = 0; i < cols; i++) {
      const a = (i / (cols - 1)) * PI * 2,
        mix = a + seed * 0.17 + 0.15 * sin(t * 4 + a * 2) + t * 0.31;
      const fold =
        0.14 * sin(mix * 7) + 0.071 * cos(mix * 13) + 0.059 * sin(mix * 26 + t * 1.1) + 0.034 * cos(mix * 36);
      const k = pow(1 - t, 0.72) * (1 + fold + 0.09 * cos(t * 6.8 + 2 * a) + 0.06 * (rng() - 0.5));
      const x = width * (k * cos(a) + t * t * bend + 0.07 * sin(7 * t)),
        z = k * depth * sin(a) - depth * 0.12 * t;
      const y = height * (t - 0.126 + (0.048 * sin(5 * a + t * 8) + 0.04 * (rng() - 0.5)) * sin(3.14159 * t));
      p.push(x, y, z);
      const snow = smooth(
        0.47,
        0.5,
        t + 0.85 * fold + 0.07 * sin(a * 11 + 8 * t) + 0.17 * cos(3 * mix) + 0.07 * rng(),
      );
      const tint = new T.Color(0x46556c).lerp(
        new T.Color(0x8698a3),
        0.38 + 0.25 * sin(3.2 * a) + 0.26 * sin(t * 33 + a * 3),
      );
      tint.lerp(new T.Color(0xebfaff), snow).multiplyScalar(0.9 + fold * 0.61 + 0.13 * rng());
      c.push(tint.r, tint.g, tint.b);
      const v = j * cols + i;
      if (i && j) index.push(v - cols - 1, v - 1, v, v - cols - 1, v, v - cols);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
export function createSleeper(scene, part, gardens, shared, clearView) {
  const group = new T.Group(),
    trunk = new T.Group(),
    snow = new T.Group();
  scene.add(group);
  group.add(trunk);
  trunk.add(snow);
  const alpine = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  // The crest and the distant slopes share the cool atmospheric perspective.
  alpine.onBeforeCompile = (s) => {
    s.uniforms.iceMap = shared.noiseMap;
    s.fragmentShader =
      `
 varying vec3 glacierPoint;
 uniform sampler2D iceMap;
 float iceGrain(vec2 uv){return texture2D(iceMap,uv/256.).r;}
 ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec2 sampleAt=glacierPoint.xy+glacierPoint.z*vec2(.52,.34);
 float iceA=iceGrain(sampleAt*vec2(.092,.036));
 float iceB=iceGrain(sampleAt*vec2(.28,.117)+.91*iceA);
 float grit=iceGrain(sampleAt*.83);
 vec3 faceN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
 float steep=1.-max(0.,(vec4(faceN,0.)*viewMatrix).y);
 float weight=iceA*.47+iceB*.38+grit*.24-.48*steep+.005*glacierPoint.y;
 float cover=smoothstep(.53,.66,weight);
 vec3 rock=mix(vec3(.065,.108,.159),vec3(.42,.52,.64),.21+.47*iceB+.22*grit);
 vec3 ice=mix(vec3(.43,.65,.79),vec3(1.,1.,1.),iceA*.56+iceB*.23+grit*.21);
 vec3 iceLight=outgoingLight/max(vec3(.06),diffuseColor.rgb);
 outgoingLight=mix(rock,ice,cover)*(.47+.49*iceLight);
 #include <opaque_fragment>
 `,
      );
    s.vertexShader =
      'varying vec3 glacierPoint;\n' +
      s.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nglacierPoint=position;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth*=.62;\n#endif');
  };
  function mountain(parent, x, y, z, w, h, d, lean, seed) {
    const o = new T.Mesh(summit(seed, w, h, d, lean), alpine);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  mountain(snow, 0, -28, -15, 187, 314, 165, -0.202, 83);
  mountain(snow, 39, -29, 33, 116, 277, 121, 0.34, 51);
  mountain(snow, -115, -37, 48, 125, 164, 119, -0.48, 21);
  mountain(snow, -63, -32, -48, 119, 262, 136, 0.27, 454);
  mountain(snow, 58, -18, -73, 113, 219, 109, 0.18, 643);
  const talus = sides.map((s) =>
    mountain(trunk, s * 125, -47, 31, 127, s === 1 ? 143 : 202, 130, 0.36 * s, 637 + s),
  );
  const rock = new T.Group();
  trunk.add(rock);
  ridgeline(rock, part, shared, true);
  const crown = massif(rock, true);
  const animate = rockGiant(group, trunk, part, shared);
  for (const s of sides) gardens.attach(rock, s, crag.reach, 0, 1.565);
  clearView(group);
  return (e) => {
    group.visible = !!e;
    if (!e) return;
    trunk.position.set(e.x, e.y, e.z);
    trunk.rotation.y = e.yaw;
    const shift = smooth(1.8, 5.48, e.age);
    rock.position.y = -64 * (1 - shift);
    snow.position.set(0, -7 * shift, -144 * shift);
    snow.rotation.x = -0.16 * shift;
    snow.scale.set(1 - 0.28 * shift, 1, 1 - 0.31 * shift);
    animate(e);
    crown(e.age, e.rise);
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        m = talus[i];
      m.position.set(s * (125 - 41 * shift), -39 - 18 * shift, 34 - 203 * shift);
      m.rotation.z = -s * shift * 0.38;
      m.rotation.x = -0.21 * shift;
      m.scale.setScalar(1 - 0.25 * shift);
    }
  };
}
