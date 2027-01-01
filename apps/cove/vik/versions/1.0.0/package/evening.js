import * as T from './three.js';
import { huts, smooth, randomStream } from './valley.js';
import { waterline } from './hinterland.js';

// One mesh for all chalet windows. The glass sits between the panes and
// their existing wooden muntins. The porch lantern stays on until sunrise.
function candlelight(scene, height) {
  const vertices = [],
    uv = [],
    schedule = [],
    indices = [],
    r = randomStream(4302);
  for (const [i, [x, z, yaw, s]] of huts.entries()) {
    const y = height(x, z);
    function wall(a, b, angle) {
      const wx = x + s * (a * Math.cos(yaw) + b * Math.sin(yaw));
      const wz = z + s * (-a * Math.sin(yaw) + b * Math.cos(yaw));
      const cs = Math.cos(yaw + angle),
        sn = Math.sin(yaw + angle);
      return (u, v, d, w = 0.88, h = 0.93, porch = false) => {
        const start = 18.35 + r() * 0.7,
          stop = 21.04 + r() * 1.17;
        const glow = porch || (v < 2 && u < 0 && i % 2 === 0);
        for (const halo of [false, true]) {
          const base = vertices.length / 3;
          const depth = d + (halo ? 0.15 : 0);
          for (const [du, dv] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            const off = u + du * (halo ? 1.48 : w / 2);
            vertices.push(
              wx + s * (cs * off + sn * depth),
              y + s * (v + dv * (halo ? 1.48 : h / 2)),
              wz + s * (-sn * off + cs * depth),
            );
            uv.push(du, dv);
            schedule.push(start, stop, porch ? 1 : glow ? 0.61 : 0, Number(halo));
          }
          indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
      };
    }
    for (const side of [-1, 1]) {
      const back = side < 0;
      const pane = wall(0, side * 3.541, back ? Math.PI : 0);
      for (const u of back ? [-3.43, -0.2, 3.34] : [-3.33, 0.157, 3.229]) pane(u, 3.377, 0.197);
      for (const u of [-3.034, 3.224]) pane(u, 1.278, 0.124);
      pane(0, 5.245, 0.274, 0.72, 0.824);
      const door = back ? -0.52 : i % 3 === 2 ? -1.11 : 0.84;
      pane(door + (back ? 1.135 : 1.278) / 2 + 0.43, 1.56, 0.544, 0.178, 0.274, true);
      const flank = wall(side * 5.016, 0, (side * Math.PI) / 2);
      for (const u of [-1.816, 1.736]) {
        flank(u, 3.242, 0.178);
        flank(u, 1.196, 0.166);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('schedule', new T.Float32BufferAttribute(schedule, 4));
  g.setIndex(indices);
  const uniforms = { hour: { value: 0 }, time: { value: 0 }, light: { value: 0 } };
  const glass = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
     attribute vec4 schedule;
     uniform float hour,time,light;
     varying vec2 point;
     varying float halo,intensity;
     void main(){
       vec4 view=modelViewMatrix*vec4(position,1.);
       float evening=smoothstep(schedule.x-.16,schedule.x+.07,hour);
       float late=mix(1.,schedule.z,smoothstep(schedule.y,schedule.y+.16,hour));
       float early=mix(schedule.z,1.,smoothstep(5.,5.8,hour));
       intensity=(hour<12.?early:evening*late)*light*(1.-smoothstep(116.,266.,-view.z));
       intensity*=.975+.025*sin(time*4.+schedule.x*31.);
       halo=schedule.w;point=uv;
       gl_Position=projectionMatrix*view;
     }
   `,
      fragmentShader: `
     varying vec2 point;
     varying float halo,intensity;
     void main(){
       float r=dot(point,point);
       float a=halo>.5?.27*pow(max(0.,1.-r),3.):.87-.18*r-.14*point.y;
       gl_FragColor=vec4(1.,.64+.125*(1.-r),.26,intensity*a);
     }
   `,
    }),
  );
  scene.add(glass);
  return (p, time) => {
    const c = p.climate;
    glass.visible = c.night > 0.002 && Math.abs(p.x) < 420 && Math.abs(p.z) < 400;
    uniforms.hour.value = c.hour;
    uniforms.time.value = time;
    uniforms.light.value = smooth(0.002, 0.39, c.night);
  };
}

// Keep each swarm anchored in world space as the player travels. Only
// sample the ground again when a new outer row of cells comes into range.
export function evening(scene, height) {
  const houses = candlelight(scene, height);
  const cells = 11,
    spacing = 3.15;
  const g = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(cells * cells * 3), 3);
  g.setAttribute('position', pos);
  const uniforms = { time: { value: 0 }, center: { value: new T.Vector2() }, light: { value: 0 } };
  const flies = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float time,light;
      uniform vec2 center;
      varying float pulse;
      void main(){
        float phase=dot(position.xz,vec2(7.14,3.8));
        float t=time*(.74+.28*sin(phase))+phase;
        vec3 v=position+vec3(.48*sin(t),.23*cos(t*1.19),.58*sin(t*.87));
        vec4 view=modelViewMatrix*vec4(v,1.);
        float dist=length(center-v.xz);
        pulse=light*smoothstep(.0,.94,sin(t*1.7))*(1.-smoothstep(9.,14.,dist))*smoothstep(.8,2.3,-view.z);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp(155./max(1.,-view.z),4.,30.);
      }
   `,
      fragmentShader: `
      varying float pulse;
      void main(){
        vec2 q=2.*gl_PointCoord-1.;
        float r=dot(q,q);
        float a=exp(-55.*r)+.29*exp(-4.8*r);
        gl_FragColor=vec4(.91,1.,.39,pulse*a);
      }
   `,
    }),
  );
  flies.frustumCulled = false;
  scene.add(flies);
  let gx, gz;
  return (p, time) => {
    houses(p, time);
    const c = p.climate;
    const light =
      smooth(0.06, 0.72, c.night) * (1 - c.cold) * (1 - smooth(0.01, 0.28, c.precip)) * (1 - c.wind * 0.78);
    flies.visible = light > 0.002 && !p.island && p.y < 149;
    if (!flies.visible) return;
    uniforms.light.value = light;
    uniforms.time.value = time;
    uniforms.center.value.set(p.x, p.z);
    const x = Math.round(p.x / spacing),
      z = Math.round(p.z / spacing);
    if (x === gx && z === gz) return;
    gx = x;
    gz = z;
    const half = (cells - 1) / 2;
    let slot = 0;
    for (let i = x - half; i <= x + half; i++)
      for (let j = z - half; j <= z + half; j++) {
        const r = randomStream(Math.imul(i, 147121) ^ Math.imul(j, 912647) ^ 16429);
        const a = (i + r() - 0.5) * spacing,
          b = (j + r() - 0.5) * spacing;
        const y = height(a, b);
        pos.setXYZ(slot++, a, y > waterline(a, b) + 0.1 ? y + 0.51 + r() * 0.97 : -1000, b);
      }
    pos.needsUpdate = true;
  };
}
