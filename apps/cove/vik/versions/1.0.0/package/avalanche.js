import * as T from './three.js';
import { randomStream, smooth } from './valley.js';
import { steps, breaks, crag } from './sleeper.js';

// One dynamic billboard batch for snow curtains, rockfall and the rolling
// dust fronts at the three scales of footsteps. The terrain writes depth.
export function avalanche(scene, height, shared) {
  const cap = 880,
    rng = randomStream(5432),
    geo = new T.InstancedBufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.instanceCount = 0;
  const xyz = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage);
  const look = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('target', xyz);
  geo.setAttribute('state', look);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { grain: shared.noiseMap },
    vertexShader: `
 attribute vec4 target,state;
 varying vec2 plane;
 varying vec4 phase;
 void main(){
 vec4 clip=modelViewMatrix*vec4(target.xyz,1.);
 plane=position.xy;
 phase=state;
 clip.xy+=plane*target.w*vec2(1.,state.w);
 gl_Position=projectionMatrix*clip;
 }`,
    fragmentShader: `
 varying vec2 plane;
 varying vec4 phase;
 uniform sampler2D grain;
 float h(vec2 v){return texture2D(grain,v/256.).r;}
 void main(){
 vec2 uv=plane*1.93+phase.z*76.;
 float n=h(uv)*.52+h(uv*2.32)*.31+h(uv*5.71)*.17;
 float r=length(plane)+.55*(n-.5);
 bool debris=phase.y>1.5;
 float a=debris?(1.-smoothstep(.55,.82,r)):(1.-smoothstep(.09,1.,r));
 vec3 color=mix(vec3(.68,.56,.42),vec3(.84,.905,.99),phase.y);
 if(debris)color=mix(vec3(.14,.16,.19),vec3(.45,.43,.38),n);
 gl_FragColor=vec4(color*(.86+n*.19+.08*plane.y),a*phase.x);
 }`,
  });
  const cloud = new T.Mesh(geo, material);
  cloud.frustumCulled = false;
  cloud.renderOrder = 3;
  scene.add(cloud);
  const params = Array.from({ length: 152 }, () => [rng(), rng(), rng(), rng()]);
  let count = 0,
    patch;
  function puff(x, y, z, r, alpha, ice, key, tall = 1) {
    if (alpha < 0.008 || count >= cap || r <= 0) return;
    xyz.setXYZW(count, x, y, z, r);
    look.setXYZW(count++, alpha, ice, key, tall);
  }
  function strike(f, age, size, ice = 0.1) {
    const length = 2.53 + 0.68 * size;
    if (age < 0 || age > length) return;
    for (let i = 0; i < 107; i++) {
      const [a, b, c, d] = params[i],
        t = age - c * 0.34;
      if (t < 0) continue;
      const u = t / length;
      const dust = i < 69,
        spread = dust ? 1 - Math.exp(-3.2 * u) : u * 3;
      const r = size * (10 + 7 * b + (10 + 18 * d) * spread);
      const x = f.x + Math.cos(a * 6.283) * r + u * u * 11 * size,
        z = f.z + Math.sin(a * 6.283) * r;
      if (dust) {
        const alpha = 0.48 * (1 - smooth(0.17, 0.94, u)) * smooth(0, 0.117, t);
        puff(
          x,
          f.y + size * (0.45 + (0.18 + 9 * b) * u),
          z,
          (1 + size * (2.9 + 3 * c)) * (0.56 + 1.82 * spread),
          alpha,
          ice,
          a,
          0.38 + 0.68 * d,
        );
      } else {
        const h = 2 + t * (8 + 14 * b) * Math.sqrt(size) - 8.35 * t * t;
        if (h > 0) puff(x, f.y + h, z, (0.22 + 0.82 * b) * size, 0.91, 2, c, 0.7 + 0.53 * c);
      }
    }
  }
  function glacier(e) {
    const t = e.age;
    if (t < 0.4 || t > 22) return;
    for (let j = 0; j < 152; j++) {
      const [a, b, c, d] = params[j];
      const s = j % 2 ? -1 : 1;
      const k = (t - 0.68 - b * 4.45) / (0.85 + 3.55 * d);
      if (k < 0 || k > 1) continue;
      const off = 1 - Math.pow(1 - k, 1.5);
      const x = e.x + s * (a * 101 + 26 + 84 * off);
      const y = e.y + 32 + 139 * c - (134 + 84 * c) * k * k;
      const z = e.z + 28 + 65 * b + off * 49;
      const alpha = 0.44 * smooth(0, 0.25, k) * (1 - smooth(0.68, 1, k));
      if (y > crag.base) puff(x, y, z, 5 + 15 * off, alpha, 1, d, 1.74);
    }
  }
  function shadow() {
    const geo = new T.PlaneGeometry(722, 903, 91, 111).rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 676,
        z = pos.getZ(i) - 3360;
      pos.setXYZ(i, x, height(x, z) + 0.59, z);
    }
    const a = { value: new T.Vector3() },
      b = { value: new T.Vector3() },
      c = { value: new T.Vector3() },
      d = { value: new T.Vector3() },
      step = { value: new T.Vector3() };
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { a, b, c, d, march: step },
      vertexShader: `varying vec2 pt;void main(){pt=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 pt;uniform vec3 a,b,c,d,march;
 float pad(vec3 f){return (1.-smoothstep(25.,79.,length((pt-f.xz)*vec2(1.,.77))))*(1.-smoothstep(132.,164.,f.y));}
 void main(){
 vec2 dx=pt-march.xz;
 float front=smoothstep(-109.,10.,dx.y)*(1.-smoothstep(251.,535.,dx.y));
 float cover=(1.-smoothstep(89.,224.,abs(dx.x+.064*dx.y)))*front;
 float shade=max(.52*max(max(pad(a),pad(b)),max(pad(c),pad(d))),.54*cover*march.y);
 gl_FragColor=vec4(.032,.088,.192,shade);
 }`,
    });

    const base = new T.Mesh(geo, mat);
    scene.add(base);
    return (e) => {
      base.visible = !!e;
      if (e) {
        a.value.copy(e.feet[0]);
        b.value.copy(e.feet[1]);
        c.value.copy(e.arms[0]);
        c.value.y -= 56;
        d.value.copy(e.arms[1]);
        d.value.y -= 56;
        step.value.set(e.x, e.rise, e.z);
      }
    };
  }
  return (p) => {
    count = 0;
    const g = p.giant,
      e = p.peak;
    if (g) {
      strike(g.feet[g.contact], g.footAge, g.contact > 1 ? 0.81 : 1.11);
      strike(g.feet[[1, 2, 0, 3][(g.footfall + 3) % 4]], g.footAge + 2.125, g.contact > 1 ? 1.11 : 0.81);
    }
    if (e) {
      if (!patch) patch = shadow();
      if (e.impact) strike(e.impact, e.age - e.impact.at, e.impact.size, 0.73);
      for (let i = 0; i < steps.length; i++)
        strike(breaks[i], e.age - steps[i], breaks[i].size, i < 4 ? 0.91 : 0.74);
      glacier(e);
    }
    if (patch) patch(e);
    geo.instanceCount = count;
    cloud.visible = !!count;
    if (count) {
      for (const a of [xyz, look]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, count * 4);
        a.needsUpdate = true;
      }
    }
  };
}
