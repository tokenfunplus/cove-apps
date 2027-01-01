import * as T from './three.js';
import { glacier } from './highlands.js';
import { clamp, jetty, randomStream, trailDistance } from './valley.js';

// Kicks of pale dust on the track, torn blades in the meadow. Particles
// detach from the horse at touchdown and finish their arc in world space.
export function hoofbeats(scene, ground) {
  const count = 64,
    rand = randomStream(4902);
  const geometry = new T.BufferGeometry();
  const point = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const life = new T.BufferAttribute(new Float32Array(count * 4), 4);
  geometry.setAttribute('position', point);
  geometry.setAttribute('motion', life);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { pixels: { value: 1 } },
    vertexShader: `
      attribute vec4 motion;
      uniform float pixels;
      varying vec4 v;
      void main(){
        v=motion;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(motion.y*pixels/max(.1,-eye.z),1.,120.);
      }`,
    fragmentShader: `
      varying vec4 v;
      void main(){
        vec2 st=gl_PointCoord*2.-1.;
        float c=cos(v.z), s=sin(v.z);
        vec2 p=mat2(c,s,-s,c)*st;
        bool dust=v.w<0.;
        p.x*=dust?1.11:4.6;
        float shape=length(p);
        float alpha=dust?.19*(1.-smoothstep(.14,1.,shape)):.84*(1.-smoothstep(.67,.93,shape));
        vec3 col=dust?vec3(.96,.71,.41):mix(vec3(.23,.52,.045),vec3(.95,.94,.24),v.w);
        if(v.w>1.){
          vec2 rays=sqrt(abs(st));
          float star=1.-smoothstep(.72,1.06,rays.x+rays.y);
          float halo=1.-smoothstep(.04,1.,length(st));
          col=v.w>2.5?mix(vec3(1.,.08,.008),vec3(1.,.84,.15),star):mix(vec3(.24,.54,1.),vec3(.84,1.,1.),star);
          alpha=star+.44*halo*halo;
        }
        gl_FragColor=vec4(col,alpha*(1.-v.x*v.x));
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Points(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  // The same contact drives the footfall audio and its surface effect.
  const live = [];
  return (h, beat, time, wind, pixels) => {
    const magic = h.kind === 'unicorn';
    const sparks = h.kind === 'sleipnir' && h.rush > 0.28;
    if (beat && h.grounded && h.speed > 4 && (magic || (h.y < 155 && glacier(h.x, h.z) < 0.3))) {
      const a = Math.sin(h.yaw),
        b = Math.cos(h.yaw);
      const side = beat.left ? -1 : 1;
      const offset = beat.front ? 0.53 : -0.62;
      const x = h.x + a * offset + b * 0.178 * side,
        z = h.z - b * offset + a * 0.178 * side;
      const dust = trailDistance(x, z) < 1.08;
      const wood = x >= jetty.start && x <= jetty.end && Math.abs(z - jetty.z) <= jetty.width * 0.5;
      const y = ground(x, z);
      if (magic || sparks) {
        for (let i = 0; i < 4 && live.length < count; i++) {
          const lateral = side * (0.25 + rand());
          live.push({
            x,
            y: y + 0.09,
            z,
            vx: b * lateral - a * 0.56,
            vz: a * lateral + b * 0.56,
            vy: 0.52 + 1.8 * rand(),
            t: time,
            ttl: 0.42 + 0.36 * rand(),
            color: sparks ? 3 : 2,
            radius: 0.082 + 0.16 * rand(),
            spin: 0,
          });
        }
      } else if (!wood && y > 0)
        for (let i = 0; i < (dust ? 3 : 5) && live.length < count; i++) {
          const speed = 0.23 + 0.94 * rand(),
            lateral = side * 0.36 + rand() - 0.5;
          live.push({
            x,
            y: y + 0.06,
            z,
            vx: -a * speed + b * lateral,
            vz: b * speed + a * lateral,
            vy: dust ? 0.56 * rand() : 1.6 + 2.1 * rand(),
            t: time,
            ttl: dust ? 0.31 + 0.24 * rand() : 0.35 + 0.24 * rand(),
            color: dust ? -1 : rand(),
            radius: dust ? 0.26 + 0.34 * rand() : 0.031 + 0.06 * rand(),
            spin: rand() * 6,
          });
        }
    }
    for (let i = live.length - 1; i >= 0; i--) if (time - live[i].t >= live[i].ttl) live.splice(i, 1);
    mesh.visible = live.length > 0;
    if (!mesh.visible) return;
    material.uniforms.pixels.value = pixels;
    for (let i = 0; i < live.length; i++) {
      const f = live[i],
        age = time - f.t,
        dust = f.color < 0,
        t = clamp(age / f.ttl);
      const y = f.y + age * (f.vy - (dust ? 0 : f.color > 1 ? 0.41 : 5.4) * age);
      point.setXYZ(i, f.x + age * (f.vx + wind * 0.87), y, f.z + age * f.vz);
      life.setXYZW(i, t, f.radius * (dust ? 0.34 + t : 1), f.spin + 11 * age, f.color);
    }
    geometry.setDrawRange(0, live.length);
    point.needsUpdate = life.needsUpdate = true;
  };
}
