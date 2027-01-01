import * as T from './three.js';
import { group, clay, v } from './sculpt.js';
import { cover, den } from './wildlife.js';
const { sin, cos, PI, abs, hypot, min, max } = Math;
function dice(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Nested lava flows weather into fractured, slanting bands of columns.
// Secondary faces share the same fracture plane rather than repeating tiles.
export function skard(scene, height) {
  const root = group(scene),
    b = clay(root),
    r = dice(198);
  const day = [0x655f65, 0x555562, 0x4c5060, 0x4c4852, 0x716a66],
    night = [0x272938, 0x343449, 0x32313b, 0x373740];
  // Index the actual slanted columns once. Camera sweeps only check
  // the handful of nearby shafts, including those below the caldera rim.
  const cells = new Map();
  const key = (x, z) => x + z * 256;
  root.userData.obstructed = (x, z, y) => {
    const list = cells.get(key(Math.floor(x / 5), Math.floor(z / 5)));
    if (!list) return false;
    for (const c of list) {
      if (y > c.y + c.h + c.rad * 0.38) continue;
      const u = max(0, min(1, (y - c.y) / c.h));
      const dx = x - c.x - c.lean * u,
        dz = z - c.z - c.leanZ * u;
      if (dx * dx + dz * dz < (c.rad * (1.36 - 0.22 * u) + 0.21) ** 2) return true;
    }
    return false;
  };
  function column(x, z, rad, h, y, lean = 0, leanZ = 0, obsidian = false) {
    if (h > 1) {
      const c = { x, z, rad, h, y, lean, leanZ },
        r = rad * 1.4 + max(abs(lean), abs(leanZ)) + 0.23;
      for (let i = Math.floor((x - r) / 5); i <= Math.floor((x + r) / 5); i++)
        for (let j = Math.floor((z - r) / 5); j <= Math.floor((z + r) / 5); j++) {
          const cell = key(i, j);
          if (!cells.has(cell)) cells.set(cell, []);
          cells.get(cell).push(c);
        }
    }
    const n = 6 + Math.floor(3 * r()),
      a = r(),
      k = r() * 0.23;
    const ring = Array.from({ length: n }, (_, i) => {
      const s = (2 * PI * i) / n + a,
        q = rad * (1 + r() * 0.21);
      return [cos(s) * q, sin(s) * q, r() - 0.5];
    });
    const shades = obsidian ? night : day;
    const color = shades[Math.floor(r() * shades.length)];
    const rows = [
      [-0.16, 1.24],
      [0.24, 1.14],
      [0.63, 1],
      [0.94, 0.99],
      [1, 0.81],
    ];
    let old;
    for (const [u, scale] of rows) {
      const line = ring.map(([px, pz, j]) => [
        x + scale * px + lean * u,
        (u < 0 && hypot(x - 232, z + 1660) > 23 ? min(111, y + u * h) : y + u * h) +
          rad * (j * 0.27 + (px * k) / max(rad, 0.1)),
        z + scale * pz + leanZ * u,
      ]);
      if (old)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n;
          const value = (0.61 + 0.51 * u) * (0.88 + 0.19 * r());
          b.tri(old[j], line[j], line[k], color, value);
          b.tri(old[j], line[k], old[k], color, value * 0.94);
        }
      old = line;
    }
    const cap = obsidian ? 0x675456 : r() < 0.3 ? 0x84774d : 0x878382;
    for (let j = 0; j < n; j++)
      b.tri(old[j], old[(j + 1) % n], [x + lean, y + h + rad * 0.14, z + leanZ], cap);
  }
  for (const [x, z, radius, h] of cover) {
    const y = height(x, z) - 0.67;
    for (let i = 0; i < 16; i++) {
      const q = i / 16,
        dx = sin(23 * q) * radius * q,
        dz = cos(23 * q) * radius * q;
      column(
        x + dx,
        z + dz,
        radius * (0.31 + r() * 0.21),
        h * (1.16 - q * q * 0.7) * (0.78 + 0.36 * r()),
        y,
        -0.67,
        0.37,
        true,
      );
    }
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 79; i++) {
      const a = 0.93 + (i * (2 * PI - 1.86)) / 79,
        q = 1 + r() * 0.13;
      const x = 232 + cos(a) * (34 + j * 10) * q,
        z = -1660 + sin(a) * (30 + j * 7) * q;
      const hi = (0.48 + 0.6 * r()) * (8 + j * 6 + sin(a * 7) * 4 + cos(a * 13) * 5);
      const y = height(x, z);
      column(x, z, 1.8 + r() * 3.2, hi + 6, y - 6, -1 + r() * 4, 1 - r() * 3);
      for (let k = 0; k < 4; k++)
        column(x + r() * 4, z + r() * 4, 0.64 + r(), hi * (0.55 + r() * 0.61), y - 3, 1, 1);
    }
  for (let j = 0; j < 27; j++) {
    const x = 206 + 17 * r(),
      z = -1660 + 8 * (r() - 0.5);
    column(x, z, 1.4 + r() * 2.6, 2 + r() * 4, height(x, z) + 5.7, -2 + r(), 2 - r() * 4, true);
  }
  const charcoal = 0x352a27;
  for (let i = 0; i < 7; i++) {
    const x = 249 + i * 3,
      z = -1660 + (i % 2 === 0 ? -1 : 1) * (13 + r() * 5),
      y = height(x, z),
      s = r() * 0.9 + 0.67;
    b.tube(
      [
        [x, y - 1, z, 0.49 * s],
        [x + 0.3, y + s * 2.58, z, 0.24 * s],
        [x + 0.15, y + s * 4.4, z + 0.5, 0.133 * s],
        [x + 0.45, y + s * 5.1, z + 0.72, 0.034],
      ],
      charcoal,
    );
    for (let j = 0; j < 14; j++) {
      const a = j * 2.4,
        l = (0.78 + r()) * s,
        cy = y + 1.58 * s + j * 0.18 * s;
      const end = [x + 0.29 + cos(a) * l, cy + 0.27 * l, z + sin(a) * l];
      b.tube(
        [
          [x + 0.22, cy, z + 0.12, 0.129],
          [...end, 0.048],
          [end[0] + cos(a) * 0.42, end[1] + 0.44, end[2] + sin(a) * 0.42, 0.008],
        ],
        charcoal,
        charcoal,
        5,
        1,
      );
      if (j % 2 === 0)
        b.tube(
          [
            [...end, 0.061],
            [end[0] + 0.24, end[1] + r() * 0.54, end[2] - 0.57, 0],
          ],
          charcoal,
          charcoal,
          5,
          1,
        );
    }
  }
  for (let i = 0; i < 415; i++) {
    const a = r() * 2 * PI,
      rad = 4 + 22 * r(),
      x = 232 + rad * cos(a),
      z = -1660 + 0.79 * rad * sin(a),
      y = height(x, z);
    const u = r() * 0.46;
    column(x, z, u, 0.03 + u * 0.71, y - 0.14, 0.12, 0, true);
  }
  for (let i = 0; i < 52; i++) {
    const x = 215 + r() * 4 - 2,
      z = -1660 + r() * 4 - 2;
    b.oval(x, height(x, z) + 0.25, z, 0.58, 0.28, 0.34, i % 3 ? 0xae7030 : 0xffcd6f);
  }
  for (let i = 0; i < 23; i++) {
    const x = 243 + 1.75 * i,
      z = -1660 + sin(i * 17.51) * 4;
    const y = height(x, z);
    b.tube(
      [
        [x, y + 0.18, z - 0.62, 0],
        [x, y + 0.37, z, 0.26, 0.12],
        [x - 0.11, y + 0.22, z + 0.48, 0.02],
      ],
      i % 3 ? 0x284451 : 0xb59658,
    );
  }
  b.end();
  const count = 420,
    vertices = [],
    glow = [];
  for (let i = 0; i < count; i++) {
    vertices.push((r() - 0.5) * 54, r() * 18, (r() - 0.5) * 42);
    glow.push(1, 0.19 + 0.71 * r(), 0.05 + 0.38 * r());
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(glow, 3));
  const dust = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { clock: { value: 0 } },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float clock; varying vec3 c; void main(){vec3 p=position;
 p.y=mod(p.y+clock*(.51+color.g),18.);p.x+=sin(p.z+clock+color.g)*1.3;
 vec4 pos=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*pos;
 c=color*(1.-p.y/18.);gl_PointSize=clamp(105./-pos.z,1.,12.);}`,
      fragmentShader: `varying vec3 c;void main(){gl_FragColor=vec4(c,1.-smoothstep(.03,.5,length(gl_PointCoord-.5)));}`,
    }),
  );
  dust.position.set(232, 120, -1660);
  root.add(dust);
  root.userData.tick = (t) => (dust.material.uniforms.clock.value = t);
  return root;
}
export function furnace(scene) {
  const n = 156,
    geo = new T.BufferGeometry(),
    seeds = [];
  for (let i = 0; i < n; i++) seeds.push(i * 0.618, i * 2.399, i % 5);
  geo.setAttribute('position', new T.Float32BufferAttribute(seeds, 3));
  const fire = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 }, force: { value: 0 }, delta: { value: 0 }, end: { value: 0 } },
      vertexShader: `uniform float clock,force,delta,end; varying float u,rot,alpha;
 void main(){
 u=fract(position.x+clock*(1.42+position.z*.1));rot=position.y+clock*4.;
 float k=u*force; float radius=(.23+k*3.12)*(.69+position.z*.13);
 vec3 q=vec3(radius*sin(rot),radius*cos(rot)+delta*min(1.,2.2*k)+k*k*2.,-k*end);
 vec4 p=modelViewMatrix*vec4(q,1.);
 alpha=smoothstep(1.3,6.,-p.z)*(1.-u*u)*(.58+.28*force);
 gl_Position=projectionMatrix*p;
 gl_PointSize=min(243.,(245.+radius*1000.)/max(1.,-p.z));}`,
      fragmentShader: `varying float u,rot,alpha;
 void main(){vec2 p=gl_PointCoord-.5;float a=atan(p.y,p.x);float r=length(p);
 r*=1.+.15*sin(5.*a+rot)+.12*sin(9.*a-rot);
 float v=clamp(u+.83*r,0.,1.);vec3 c=mix(vec3(1.,.94,.55),vec3(1.,.34,.02),smoothstep(.12,.6,v));c=mix(c,vec3(.24,.08,.061),smoothstep(.57,1.,v));
 gl_FragColor=vec4(c,alpha*(1.-smoothstep(.02,.48,r)));}`,
    }),
  );
  fire.frustumCulled = false;
  scene.add(fire);
  const lamp = new T.PointLight(0xff5f1c, 0, 16);
  scene.add(lamp);
  return (d, t) => {
    fire.visible = !!(d.visible && (d.casting > 0 || d.flame));
    if (!fire.visible && d.visible && d.bellow > 0.03) {
      lamp.position.copy(d.mouth);
      lamp.intensity = d.bellow ** 2 * (86 + 13 * sin(t * 23));
      return;
    }
    if (!fire.visible) {
      lamp.intensity = 0;
      return;
    }
    const uni = fire.material.uniforms;
    fire.position.copy(d.mouth);
    lamp.position.copy(d.mouth);
    lamp.intensity = 69 + sin(t * 31) * 12 + (d.flame ? 190 : 0);
    fire.rotation.y = -d.yaw;
    uni.clock.value = t;
    uni.force.value = d.flame ? 1 : 0.034;
    uni.delta.value = d.floor + 0.47 - d.mouth.y;
    uni.end.value = 22;
  };
}
