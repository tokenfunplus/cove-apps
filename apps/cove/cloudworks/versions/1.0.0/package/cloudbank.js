import { ease, altitude } from './passage.js';
const T = window.THREE;
const { cos, sin, sqrt, max, min } = Math;
const clamp = (n) => min(1, max(0, n));

// A short ray integral through a 3D field of density, sunlight transmittance
// and diffuse occlusion. The field stays fixed in world space during an orbit.
const vertexShader = `
 varying vec3 vLocal;
 varying vec3 vOrigin;
 void main(){
   vLocal=position+.5;
   vOrigin=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz+.5;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
const fragmentShader = `
 precision highp sampler3D;
 uniform sampler3D volume;
 uniform float opacity,clock,light,wind,seed,erosion;
 uniform int samples;
 varying vec3 vLocal;
 varying vec3 vOrigin;
 void main(){
   vec3 dir = normalize(vLocal-vOrigin);
   vec3 endT = max((1.-vLocal)/dir,-vLocal/dir);
   float dist = min(endT.x,min(endT.y,endT.z));
   float jitter = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float stride = dist / float(samples);
   vec3 p = vLocal + dir * (stride * jitter);
   vec4 cloud = vec4(0.);
   vec3 shift=vec3(sin(clock*.52+seed),cos(clock*.36+seed),cos(clock*.22+seed));
   for(int i=0;i<48;i++){
      if(i>=samples || cloud.a>.99)break;
      vec3 q=p+shift*vec3(.014,.019,.033);
      q.x += .022*sin(q.z*7.2+clock*.46+seed) + .018*wind*(q.y-.5);
      q.z += .018*cos(q.y*7.+seed+clock*.34);
      q.y += .021*sin(q.x*8.8+seed-clock*.71*wind);
      vec3 d=texture(volume,q).rgb;
      float density=max(0.,d.r-erosion);
      float alpha=1.-exp(-density*stride*31.);
      float scatter=clamp(d.g*.84+d.b*.21,0.,1.);
      vec3 shadow=mix(vec3(.215,.254,.368),vec3(.67,.72,.85),clamp(.82*q.y+.4*d.b,0.,1.));
      vec3 sun=mix(vec3(1.08,.735,.45),vec3(1.075,1.,.91),q.y);
      vec3 radiance=mix(shadow,sun,scatter);
      radiance+=vec3(.13,.082,.035)*d.g*(1.-d.r);
      radiance*=mix(vec3(1.),vec3(.64,.78,.99),light);
      cloud.rgb+=radiance*(1.-cloud.a)*alpha;
      cloud.a+=(1.-cloud.a)*alpha;
      p+=dir*stride;
   }
   if(cloud.a<.005)discard;
   gl_FragColor=vec4(cloud.rgb/cloud.a,cloud.a*opacity);
 }`;

export function clouds(scene, invalidate) {
  const group = new T.Group();
  scene.add(group);
  const common = {
    volume: { value: null },
    clock: { value: 0 },
    light: { value: 0 },
    wind: { value: 1 },
    samples: { value: 34 },
  };
  const box = new T.BoxGeometry();
  const fields = Array.from({ length: 5 }, (_, i) => {
    const material = new T.ShaderMaterial({
      uniforms: { ...common, opacity: { value: 0 }, seed: { value: i * 2.53 }, erosion: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader,
      fragmentShader,
    });
    const body = new T.Mesh(box, material);
    group.add(body);
    body.visible = false;
    body.renderOrder = 5;
    return body;
  });
  const image = new Image();
  // The installed frame has an opaque origin. Read the packaged atlas
  // through anonymous CORS so its pixels are available to the 3D texture.
  image.crossOrigin = 'anonymous';
  function fail() {
    group.userData.failed = true;
    invalidate();
  }
  image.onerror = fail;
  image.onload = () => {
    try {
      const atlas = document.createElement('canvas');
      const W = 192,
        H = 96,
        D = 120;
      atlas.width = W * 12;
      atlas.height = H * 10;
      const g = atlas.getContext('2d');
      g.drawImage(image, 0, 0);
      const raw = g.getImageData(0, 0, atlas.width, atlas.height).data;
      const rgba = new Uint8Array(raw.length);
      for (let z = 0; z < D; z++)
        for (let j = 0; j < H; j++) {
          const start = ((z % 12) + (Math.floor(z / 12) * H + j) * 12) * W * 4;
          rgba.set(raw.subarray(start, start + W * 4), (z * H + j) * W * 4);
        }
      const tex = new T.Data3DTexture(rgba, W, H, D);
      tex.format = T.RGBAFormat;
      tex.minFilter = tex.magFilter = T.LinearFilter;
      tex.unpackAlignment = 1;
      tex.needsUpdate = true;
      common.volume.value = tex;
      atlas.width = atlas.height = 1;
      group.userData.ready = true;
      invalidate();
    } catch {
      fail();
    }
  };
  image.src = 'assets/condensate.png';

  function place(i, x, y, z, sx, sy, sz, rotation, opacity, trim = 0) {
    const body = fields[i];
    body.visible = opacity > 0.002;
    body.position.set(x, y, z);
    body.scale.set(sx, sy, sz);
    body.rotation.y = rotation;
    body.material.uniforms.opacity.value = opacity;
    body.material.uniforms.erosion.value = trim;
  }
  return function draw(c, result, t, stage, base, flow, quality) {
    if (!group.userData.ready) return group.userData.failed ? 'fallback' : 'loading';
    for (const body of fields) body.visible = false;
    common.samples.value = quality;
    common.clock.value = t;
    common.wind.value = c.wind;
    common.light.value = [0, 0.79, 0.39, 0][c.habitat];
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      const cover = (i ? result.east : result.west).cloud * 0.01;
      const air = flow?.sides[i];
      const f = air ? max(air.cover, air.remnant) : cover * stage;
      if (f < 0.001) continue;
      const retreat = air && air.remnant > air.cover;
      const alpha = air ? (retreat ? flow.linger : ease(0, 0.92, air.cover / max(0.01, cover))) : stage;
      const center = sign * (2.26 + (retreat ? 0.26 * (1 - flow.linger) : 0));
      const size = 0.52 + 0.48 * sqrt(f);
      const width = 4.96 * size,
        height = (0.69 + 1.88 * f) * min(1, (6.27 - base) / 2.2);
      place(
        i,
        center + sin(t * 0.39 + i) * 0.105,
        base + 0.36 * height + 0.04 * cos(t * 0.53 + i),
        0.1,
        width,
        height,
        3.52 * size,
        i ? 0.045 : -0.21,
        alpha * clamp(f * 3.2),
        0.19 * (1 - f),
      );
    }
    if (flow) {
      const { lead: l, time } = flow;
      const side = flow.sides[flow.front];
      if (l.opacity > 0.002) {
        const size = (0.5 + l.build * 0.5) * (1 - l.dry * 0.39);
        const x = l.x + 0.44 * Math.exp(-0.39 * l.q * l.q);
        place(2, x, l.y, -0.28, 3.12 * size, 1.88 * size, 2.29 * size, -0.28, l.opacity, l.dry * 0.68);
        const q = l.q - 0.63;
        place(
          3,
          q * c.wind + 0.34 * Math.exp(-0.4 * q * q),
          altitude(c, q) - 0.22,
          0.495,
          2.17 * size,
          1.22 * size,
          1.39 * size,
          0.35,
          l.opacity * 0.92,
          l.dry * 0.83,
        );
      }
      const phase = (t * (0.121 + 0.007 * c.speed)) % 1;
      const q = -4.04 + phase * 4.89;
      const size = 0.59 + 0.84 * phase;
      const opacity = ease(2, 3, time) * side.shade * ease(0, 0.22, phase) * (1 - ease(0.49, 0.99, phase));
      place(
        4,
        q * c.wind,
        altitude(c, q) - 0.24,
        0.58,
        1.86 * size,
        0.96 * size,
        1.3 * size,
        0.19,
        opacity,
        0.19,
      );
    }
    return 'volume';
  };
}
