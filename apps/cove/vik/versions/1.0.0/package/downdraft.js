import * as T from './three.js';
const { sin, cos, PI, max, min } = Math;

// Save actual wing-tip samples in world space, so condensation is left
// behind in a bank. Time-stamped samples keep the length independent of fps.
function vortex(root, side) {
  const count = 48;
  const points = new Float32Array(count * 6),
    uv = [],
    indices = [];
  for (let i = 0; i < count; i++) {
    const j = i * 2;
    uv.push(0, 0, 1, 0);
    if (i) indices.push(j - 2, j, j + 1, j - 2, j + 1, j - 1);
  }
  const geom = new T.BufferGeometry();
  const pos = new T.BufferAttribute(points, 3),
    coords = new T.Float32BufferAttribute(uv, 2);
  geom.setAttribute('position', pos);
  geom.setAttribute('uv', coords);
  geom.setIndex(indices);
  const ribbon = new T.Mesh(
    geom,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { strength: { value: 0 } },
      vertexShader: `varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;uniform float strength;
    void main(){
      float u=st.y, w=abs(st.x*2.-1.);
      float mist=(1.-smoothstep(.05,.98,w))*.29+.31*(1.-smoothstep(.0,.27,w));
      gl_FragColor=vec4(mix(vec3(1.,.85,.63),vec3(.79,.92,1.),smoothstep(0.,.24,u)),
        strength*mist*pow(1.-u,1.7)*smoothstep(0.,.08,u));
    }`,
    }),
  );
  ribbon.frustumCulled = false;
  root.add(ribbon);
  const path = Array.from({ length: count }, () => ({ position: new T.Vector3(), time: -10 }));
  let first = 0,
    previous = -100;
  return (a, t) => {
    ribbon.visible = a.visible && a.air > 0.1 && !a.angry;
    if (!ribbon.visible) {
      previous = -100;
      return;
    }
    const tip = a.tips[side];
    if (previous > t || t - previous > 0.22 || path[first].position.distanceToSquared(tip) > 100) {
      for (const q of path) q.time = -100;
    } else if (t - previous < 0.012) return;
    previous = t;
    first = (first + count - 1) % count;
    path[first].position.copy(tip);
    path[first].time = t;
    let used = 0;
    for (let i = 0; i < count; i++) {
      const q = path[(first + i) % count],
        u = (t - q.time) / 1.02;
      if (u > 1) break;
      const spread = 0.105 + 0.68 * u,
        dx = cos(t * 3 + u * 5) * spread,
        dz = sin(t * 3 + u * 5) * spread;
      const { x, y, z } = q.position;
      const dy = 0.65 * spread;
      pos.setXYZ(i * 2, x - dx, y - dy - u * u, z - dz);
      pos.setXYZ(i * 2 + 1, x + dx, y + dy - u * u, z + dz);
      coords.setY(i * 2, u);
      coords.setY(i * 2 + 1, u);
      used = i + 1;
    }
    geom.setDrawRange(0, max(0, used - 1) * 6);
    pos.needsUpdate = coords.needsUpdate = true;
    ribbon.material.uniforms.strength.value = 0.64 * a.air;
  };
}
export function downdraft(scene, h) {
  const left = vortex(scene, 0),
    right = vortex(scene, 1);
  // Two overlapping fronts push a dusty shell through the grass. The
  // heavy chips fall first. Hot flecks rise on the slower return current.
  const geo = new T.BufferGeometry(),
    seeds = [];
  let seed = 1281;
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  for (let i = 0; i < 1152; i++) seeds.push(rand() * PI * 2, rand(), rand());
  geo.setAttribute('position', new T.Float32BufferAttribute(seeds, 3));
  const plume = new T.Points(
    geo,
    new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      uniforms: { phase: { value: 0 } },
      vertexShader: `uniform float phase;
    varying vec4 tint;
    void main(){
      float r=position.y, kind=position.z, a=position.x;
      float dt=phase-.42*r-.24*step(.67,kind);
      float ember=step(.67,kind);
      float u=clamp(dt/(1.95+1.09*r+ember),0.,1.);
      float span=2.+(1.-exp(-2.2*dt))*(10.+17.*r);
      vec3 p=vec3(sin(a)*span,.16,cos(a)*span*.8);
      p.y+=sin(3.14*u)*(.75+5.*kind+sin(a*6.)*.86)+u*u*4.;
      p.x+=u*u*8.;
      p.y+=ember*(u*10.+2.5*sin(u*9.+a));
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(mix(1260.*(.54+u),72.*kind,ember)/max(1.,-mv.z),1.,173.);
      float opacity=smoothstep(0.,.12,dt)*pow(1.-u,1.6)*smoothstep(1.,6.,-mv.z);
      tint=mix(vec4(.81,.69,.52,.195),vec4(1.,.59+.32*r,.23,1.),ember);
      tint.a*=opacity;
    }`,
      fragmentShader: `varying vec4 tint;
    void main(){vec2 p=gl_PointCoord*2.-1.;
      gl_FragColor=vec4(tint.rgb,tint.a*pow(max(0.,1.-dot(p,p)),2.));}`,
    }),
  );
  plume.frustumCulled = false;
  scene.add(plume);
  const stones = new T.InstancedMesh(
    new T.DodecahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: 0x514239, roughness: 0.94, flatShading: true }),
    64,
  );
  stones.frustumCulled = false;
  scene.add(stones);
  const obj = new T.Object3D();
  return (d, t) => {
    left(d, t);
    right(d, t);
    const launch = d.flightAge,
      landing = -d.timeLeft;
    const phase = landing > -0.14 ? landing + 0.14 : launch + 0.065;
    plume.visible = d.visible && !d.angry && phase > 0 && phase < 4.12;
    stones.visible = plume.visible && phase < 1.64;
    if (!plume.visible) return;
    const x = landing > -0.14 ? d.landingX : d.launchX;
    plume.position.set(x, h(x, -1660), -1660);
    plume.material.uniforms.phase.value = phase;
    if (!stones.visible) return;
    stones.position.copy(plume.position);
    for (let i = 0; i < stones.count; i++) {
      const a = seeds[3 * i],
        r = seeds[3 * i + 1],
        t = max(0, phase - 0.21 * r);
      const spread = 2.42 + (6.1 + 11.4 * r) * t,
        y = t * (4 + 9.4 * seeds[3 * i + 2] - 9.2 * t);
      const size = y > 0 ? 0.035 + 0.13 * r : 0;
      obj.position.set(cos(a) * spread, y, sin(a) * spread);
      obj.scale.set(size * 0.72, size * 0.48, size);
      obj.rotation.set(a + 7 * t, t * 9 * r, 4 * t + a);
      obj.updateMatrix();
      stones.setMatrixAt(i, obj.matrix);
    }
    stones.instanceMatrix.needsUpdate = true;
  };
}
