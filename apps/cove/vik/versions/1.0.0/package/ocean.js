import * as T from './three.js';
import { whalePassage } from './whale.js';
import { islets, seaExtent } from './strand.js';
import { smooth, randomStream } from './valley.js';
import { seaSteps, sunkenHall } from './tidal-stone.js';
import { sundial } from './sundial.js';

function surf(scene, shared) {
  const surface = new T.PlaneGeometry(5500, 5500, 1, 1);
  surface.rotateX(-Math.PI / 2);
  const shader = new T.ShaderMaterial({
    uniforms: {
      clock: shared.clock,
      west: shared.west,
      noiseMap: shared.noiseMap,
      skim: shared.skim,
      sunRay: shared.sunRay,
      moonRay: shared.moonRay,
    },
    vertexShader: `
    varying vec3 at;
    void main(){at=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}`,
    fragmentShader: `
    uniform float clock;
    uniform vec4 west,skim; uniform vec3 sunRay,moonRay;
    uniform sampler2D noiseMap;
    varying vec3 at;
    float noise2(vec2 st){return texture2D(noiseMap,st/256.).x;}
    void main(){
      if(at.x> -739.)discard;
      vec3 d=at-cameraPosition;
      float dist=length(d);
      vec3 ray=normalize(d);
      float t=clock*(.78+west.y*.92);
      vec2 p=at.xz;
      float coast=-896.+35.*sin((p.y+144.)/72.)+18.*sin((p.y+144.)/29.)+6.*sin((p.y+144.)/9.);
      float shore=coast-p.x;
      ${islets.map(([, x, z, w, h]) => 'shore=min(shore,(length((p-vec2(' + x + '.,' + z + '.))/vec2(' + w + '.,' + h + '.))-1.)*' + h + '.);').join('\n')}
      float swell=noise2(p*vec2(.59,.114)-vec2(.76*t,.08*t));
      float small=noise2(p*vec2(1.67,.45)+vec2(1.035*t,.32*t));
      float wide=noise2(p*.107-vec2(t*.183,0.));
      float rip=noise2(p*vec2(4.15,1.25)-vec2(t*2.52,t*.34)+vec2(small*2.48,swell));
      float wave=.31*swell+.26*small+.21*wide+.22*rip;
      float thread=sin(p.x*4.84+t*3.81+small*14.+5.*swell+4.22*rip);
      float threads=smoothstep(.72,.98,thread)*(1.-smoothstep(20.,140.,dist));
      wave+=threads*.043;
      float grazing=pow(1.-clamp(-ray.y,0.,1.),4.);
      float deep=smoothstep(-1.,24.,shore+8.*(wide-.5));
      vec3 c=mix(vec3(.026,.651,.588),vec3(.011,.184,.341),deep);
      c*=.65+.6*wave;
      c=mix(c,vec3(.164,.547,.71),.54*grazing);
      float crest=smoothstep(.703-.083*west.y,.74-.09*west.y,wave);
      float sun=length(ray.xz-normalize(sunRay.xz));
      c+=vec3(.075,.14,.132)*(threads*.65+wave*.28);
      c+=vec3(.184,.266,.286)*smoothstep(.647,.77,wave)*(.44+.55*threads);
      float shine=exp(-sun*8.);
      vec3 copper=mix(vec3(.039,.028,.108),vec3(.42,.142,.106),grazing);
      copper+=vec3(.96,.263,.064)*shine*(.37+.97*smoothstep(.47,.82,wave));
      c=mix(c,copper,west.x);
      c=mix(c,vec3(.014,.074,.109)*(.57+wave)+vec3(.084,.119,.153)*grazing,west.y);
      float froth=(1.-smoothstep(.5,5.7,abs(shore)))*(.6+.4*wide);
      float lap=sin(shore*2.+t*2.46+4.*wave);
      c+=vec3(.84,.94,1.)*(crest*.46+froth*smoothstep(.18,.5,lap)*.57)*(.96-.47*west.y);
      c+=vec3(1.,.83,.51)*smoothstep(.717,.77,wave)*.38*(1.-west.y);
      c+=vec3(1.,.68,.21)*shine*smoothstep(.49,.66,wave)*west.x*1.67;
      c+=vec3(.691,.317,.124)*threads*west.x*(.024+.83*shine);
      c+=vec3(.108,.15,.19)*threads*west.y*(.27+.54*rip);
      vec2 delta=p-skim.xy, back=vec2(-sin(skim.w),cos(skim.w));
      float tail=dot(delta,back),span=abs(dot(delta,vec2(back.y,-back.x)));
      float wake=abs(span-.22*tail-.34+.46*(wave-.5)+.105*sin(3.8*tail+clock*7.));
      float crestLine=1.-smoothstep(.016,.15+.32*rip,wake);
      float bubbles=(1.-smoothstep(.05,.98,span))*smoothstep(.45,.74,wave);
      float foam=(crestLine*smoothstep(.25,.71,rip)+bubbles)*smoothstep(-1.3,.26,tail)*(1.-smoothstep(.86,9.,tail));
      c+=vec3(.54,.8,.85)*foam*skim.z;
      c=mix(c,mix(mix(vec3(.325,.69,.9),vec3(.94,.246,.084),west.x),vec3(.122,.194,.232),west.y),smoothstep(110.,1030.-625.*west.y,dist));
      float reef=length(at.xz-vec2(-1940.,-560.));
      float garden=length(at.xz-vec2(-2380.,-193.));
      float lagoon=1.-smoothstep(43.,172.,min(reef,garden)+wave*8.);
      vec3 shallows=mix(vec3(.016,.557,.665),vec3(.273,.981,.837),.43*wave+.39*rip+.18*shine);
      shallows+=vec3(.68,.96,1.)*smoothstep(.69,.96,wave+threads*.145)*.56;
      c=mix(c,shallows,lagoon*.89);
      float lunar=exp(-13.*length(ray.xz-normalize(moonRay.xz)));
      vec3 night=mix(vec3(.006,.024,.09),vec3(.03,.11,.166),wave+.21*lagoon);
      night+=vec3(.048,.089,.154)*grazing;
      night+=vec3(.38,.721,.97)*(lunar*(.11+smoothstep(.46,.75,wave))+.19*foam*skim.z+.32*crest+.19*froth);
      c=mix(c,night*(1.-.4*west.y),west.w);
      gl_FragColor=vec4(c+west.z*vec3(.14,.23,.31),1.);
      #include <colorspace_fragment>
    }`,
  });
  const sea = new T.Mesh(surface, shader);
  sea.frustumCulled = false;
  scene.add(sea);
  return sea;
}

function monuments(scene, height, objects, shared) {
  const group = new T.Group();
  const rng = randomStream(4038);
  const materials = new Map();
  function model(shape, color, x, y, z, bright = false) {
    if (!materials.has(color))
      materials.set(
        color,
        bright ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ color, flatShading: true }),
      );
    const m = new T.Mesh(shape, materials.get(color));
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  function tower(x, z) {
    const base = height(x, z) - 0.63;
    const ring = (a, b, h, r, c) => model(new T.CylinderGeometry(b, a, h, 14), c, x, base + r + h * 0.5, z);
    ring(4.45, 4, 2.1, 0, 0x3b4852);
    for (let i = 0; i < 5; i++)
      ring(3.64 - i * 0.22, 3.42 - i * 0.22, 4.85, 2 + i * 4.85, i % 2 ? 0xa53525 : 0xfff0ce);
    ring(2.76, 3.61, 1, 26.19, 0x383344);
    ring(3.66, 3.66, 0.35, 27.1, 0x172a32);
    model(new T.CylinderGeometry(2.15, 2.15, 3.1, 12), 0xffd563, x, base + 28.87, z, true);
    for (let j = 0; j < 12; j++) {
      const a = (PI * j) / 6;
      model(
        new T.CylinderGeometry(0.093, 0.093, 3.45, 6),
        0x20333c,
        x + 2.21 * cos(a),
        base + 28.9,
        z + 2.21 * sin(a),
      );
      model(
        new T.CylinderGeometry(0.061, 0.061, 1.22, 5),
        0x20333c,
        x + 3.35 * cos(a),
        base + 28,
        z + 3.35 * sin(a),
      );
    }
    model(new T.TorusGeometry(3.36, 0.084, 5, 24), 0x20333c, x, base + 28.61, z).rotation.x = PI / 2;
    ring(2.98, 0.23, 3.27, 30.44, 0xac3527);
    ring(0.13, 0.06, 1.75, 33.6, 0xffce67);
    objects.box(x, z, 3.8, 3.8, 0, 34, 'house');
    return new T.Vector3(x, base + 28.97, z);
  }
  const { cos, sin, PI } = Math;
  const glow = tower(islets[0][1], islets[0][2]);
  const [, ax, az] = islets[1];
  // Basalt blocks form a navigable sea gate just off the windward shore.
  const archX = ax + 134;
  for (let j = 0; j <= 26; j++) {
    const a = (j * PI) / 26,
      x = archX + 2 * sin(a * 5),
      y = 24 * sin(a),
      z = az + 12 + 21 * cos(a);
    const m = model(
      new T.DodecahedronGeometry(4.8 + rng() * 1.9, 0),
      j % 3 === 0 ? 0x58636a : 0x394650,
      x,
      y,
      z,
    );
    m.rotation.set(rng(), a * 0.74, rng());
    m.scale.z = 0.86;
    if (y < 6) objects.rock(x, z, 4.6, 8);
  }
  const steps = [], hall = [];
  const [, sx, sz] = islets[2];
  for (let j = 0; j < 36; j++) {
    const a = j * 0.399,
      r = 10 + j * 0.93,
      x = sx + r * cos(a),
      z = sz + r * sin(a),
      h = 3 + 8 * rng() + j * 0.23;
    steps.push({ x, z, a, h: h - 1.8 });
    objects.rock(x, z, 2.42, h - 1.8);
  }
  const [, hx, hz] = islets[3];
  for (let j = 0; j < 7; j++)
    for (const side of [-1, 1]) {
      const z = hz + (j - 3) * 6.5,
        x = hx + side * 8,
        h = height(x, z),
        top = height(hx, hz) + 10;
      const size = (top - h) * (rng() < 0.32 ? 0.62 : 1);
      hall.push({ x, z, h, size, intact: size === top - h });
      objects.rock(x, z, 1.16, size);
    }
  seaSteps(group, shared, height, steps);
  sunkenHall(group, shared, height, hall);
  scene.add(group);
  return { group, glow };
}

export function ocean(scene, shared, height, objects, sun) {
  const sea = surf(scene, shared);
  const whales = whalePassage(scene, height);
  const daylight = sundial(scene, shared, sun);
  const { group, glow } = monuments(scene, height, objects, shared);
  const beacon = new T.Mesh(
    new T.SphereGeometry(2.47, 14, 8),
    new T.MeshBasicMaterial({ color: 0xfff1a6, transparent: true }),
  );
  beacon.position.copy(glow);
  group.add(beacon);
  // The lens catches the eye across the water. A soft halo carries the
  // sweep through sea mist, while headlands still occlude the light.
  const lens = document.createElement('canvas');
  lens.width = lens.height = 128;
  const ctx = lens.getContext('2d');
  const halo = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  halo.addColorStop(0, '#ffffec');
  halo.addColorStop(0.08, '#ffdd88ec');
  halo.addColorStop(0.27, '#ffac454a');
  halo.addColorStop(1, '#ff8c2200');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 128, 128);
  const flare = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(lens),
      fog: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  flare.position.copy(glow);
  group.add(flare);
  function update(p, dt, time) {
    p.bySea = (1 - smooth(-875, -719, p.x)) * seaExtent(p.x, p.z) > 0.08;
    daylight(p.climate);
    whales(p, time);
    sea.visible = p.x < 240;
    sea.position.set(Math.min(-742, p.x), 0, p.z);
    group.visible = p.x < -355 && Math.abs(p.z) < 1500;
    const pulse = Math.max(0, Math.cos(time * 1.43)) ** 12;
    const { x: twilight, y: cloud, w: night } = shared.west.value;
    const dark = Math.min(1, night + 0.66 * twilight + 0.58 * cloud);
    beacon.material.opacity = 0.22 + 0.74 * pulse + 0.54 * dark * (1 - pulse);
    flare.visible = dark > 0.004;
    if (flare.visible) {
      const range = Math.hypot(p.x - glow.x, p.z - glow.z);
      const reach = 1 - smooth(660, 1290, range);
      // Place the flare just outside the lantern glass, facing the player.
      const offset = 3.52 / Math.max(1, range);
      flare.position.set(glow.x + (p.x - glow.x) * offset, glow.y, glow.z + (p.z - glow.z) * offset);
      flare.scale.setScalar((26 + 17 * pulse) * smooth(8, 70, range));
      flare.material.opacity = dark * reach * (0.63 + 0.57 * pulse);
    }
  }
  return { update };
}
