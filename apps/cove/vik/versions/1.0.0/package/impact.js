import { keeperSigns } from './keeper-signs.js';
import { tool } from './wild-scene.js';
import * as T from './three.js';
import { smooth, clamp } from './valley.js';
import { strikeRadius, frostRadius } from './combat.js';

const { PI, sin, cos, sqrt } = Math;
const turn = 2 * PI;
const gilded = 0xffc545,
  ivory = 0xfff8cd,
  ice = 0x80fffa,
  jade = 0x21e3d9,
  ember = 0xff5c29;

const flame = [ivory, ember, ember, gilded, ember];
const frost = [ivory, jade, ice, gilded, ice, jade];

// Echo the eight-point calendar in the pavement. The outer tick marks stay
// stationary so the advancing gold edge can be read even while rotating the camera.
function warning() {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { phase: { value: 0 }, frost: { value: false } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 point;
        void main(){
          point=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: `
        varying vec2 point;
        uniform float phase;
        uniform bool frost;
        float line(float d,float w,float aa){
          return 1.-smoothstep(w-aa, w+aa,abs(d));
        }
        void main(){
          float r=length(point);
          float aa=clamp(fwidth(r)*.7,.003,.035);
          float t=min(1.,phase);
          float pulse=.5+.5*cos((t*2.+t*t)*6.283185);
          float edge=line(r-.959,.031,aa);
          float arc=fract(atan(point.x,point.y+.00001)/6.283185+.5);
          float spokes=abs(fract(arc*8.+.5)-.5);
          float marks=abs(fract(arc*40.+.5)-.5);
          float ticks=line(marks,.111,aa*5.)*line(r-.872,.03,aa);
          float star=spokes*.79+abs(r-.75);
          float glyph=line(star-.113,.019,aa)+line(star,.043,aa);
          float inner=line(r-.79,.008,aa)*smoothstep(.17,.23,spokes);
          float base=(.31+.18*pulse+.20*t)*(.68+.32*r)+.21*smoothstep(.78,.96,r);
          float gold=1.-smoothstep(t-.003,t+.003,arc);
          float fill=max(0.,1.-abs(r-.93*t)*8.);
          float alpha=max(base+.22*fill,max(edge,max(inner,max(.83*ticks,glyph))));
          vec3 col=mix(vec3(.72,.001,.027),vec3(1.,.028,.003),.56*pulse+.44*r);
          vec3 hot=mix(vec3(1.,.29,.023),vec3(1.,.95,.57),gold);
          col=mix(col,hot,clamp(max(glyph,inner)+ticks+edge*gold+.17*fill,0.,1.));
          if(phase>1.){
            float shock=phase-1.;
            float rim=line(r-mix(.06,.93,1.-(1.-shock)*(1.-shock)),.09*(1.-shock),aa);
            col=mix(vec3(1.,.11,.022),vec3(1.,.84,.35),rim);
            alpha=(.62*alpha+rim)*(1.-shock);
          }
          if(frost){
            // Six arms and pairs of barbs grow from the guardian. The
            // unbroken outside ring marks the full reach before impact.
            float a=abs(fract(arc*6.+.5)-.5)*1.04719755;
            vec2 p=vec2(r*cos(a),r*sin(a));
            float barbs=abs(fract((p.x-p.y)*5.+.5)-.5);
            float branches=line(barbs,.052,aa*4.)*(1.-smoothstep(.09,.18,p.y));
            float veins=max(line(p.y,.012,aa),branches)*(1.-smoothstep(.71,.83,r));
            float wave=line(r-.96*t,.021,aa);
            float light=max(max(wave,veins),max(inner,ticks));
            float coverage=1.-smoothstep(.95*t-.08,.95*t+.06,r);
            col=mix(vec3(.095,.025,.31),vec3(.025,.34,.86),coverage);
            col=mix(col,vec3(.57,1.,1.),light*(.46+.54*coverage));
            col=mix(col,mix(vec3(.34,.88,1.),vec3(1.,.59,.052),t*t),edge);
            alpha=max(max(.38+.22*coverage+.16*pulse,edge),light);
            if(phase>1.){
              float release=phase-1.;
              col=mix(vec3(.02,.65,1.),vec3(.88,1.,1.),veins);
              alpha*=1.-release;
            }
          }
          alpha*=smoothstep(0.,.057,phase)*(1.-smoothstep(.99,1.,r));
          gl_FragColor=vec4(col,alpha);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  mesh.rotation.x = -PI / 2;
  mesh.renderOrder = 5;
  return mesh;
}

// A single instanced group for all glints, from the strike to the star shower.
function glints() {
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        varying vec2 xy;
        varying vec3 tint;
        void main(){
          vec4 view=modelViewMatrix*instanceMatrix[3];
          xy=position.xy;
          view.xy+=xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
          tint=instanceColor;
          gl_Position=projectionMatrix*view;
        }
      `,
      fragmentShader: `
        varying vec2 xy;
        varying vec3 tint;
        void main(){
          vec2 q=abs(xy);
          float r=length(q);
          float rays=max(0.,1.-r-14.*q.x*q.y);
          float glow=max(0.,1.-r);
          gl_FragColor=vec4(tint,rays*rays+.35*glow*glow);
          #include <colorspace_fragment>
        }
      `,
    }),
    256,
  );
  mesh.renderOrder = 9;
  return mesh;
}

// Tapered filaments share one buffer. Updating their centers also moves the glints.
const rays = 7,
  knots = 43;
function filaments() {
  const path = new T.BufferGeometry(),
    points = new T.BufferAttribute(new Float32Array(rays * knots * 6), 3);
  points.setUsage(T.DynamicDrawUsage);
  path.setAttribute('position', points);
  const colors = [],
    indices = [];
  for (let i = 0; i < rays * knots; i++) {
    const k = i % knots;
    const n = 2 * i;
    if (k) indices.push(n - 2, n - 1, n, n, n - 1, n + 1);
    const alpha = (1 - k / knots) * 0.74;
    const tint = Math.floor(i / knots) % 3 ? [0.05, 0.93, 0.81, alpha] : [1, 0.54, 0.12, alpha];
    colors.push(...tint, ...tint);
  }
  path.setIndex(indices);
  path.setAttribute('color', new T.Float32BufferAttribute(colors, 4));
  const material = new T.MeshBasicMaterial({
    vertexColors: true,
    blending: T.AdditiveBlending,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  });
  material.forceSinglePass = true;
  const mesh = new T.Mesh(path, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  return mesh;
}

function effects(scene, height) {
  const root = new T.Group();
  scene.add(root);
  const bands = [],
    flashes = glints();
  const facets = new T.OctahedronGeometry(1);
  const rgb = [];
  const normal = facets.attributes.normal;
  for (let i = 0; i < normal.count; i++) {
    const shade = 0.81 + 0.27 * normal.getY(i) + 0.17 * normal.getX(i);
    rgb.push(shade, shade, shade);
  }
  facets.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  const chips = new T.InstancedMesh(facets, new T.MeshBasicMaterial({ vertexColors: true }), 384);
  for (const mesh of [flashes, chips]) {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0, new T.Color());
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    root.add(mesh);
  }
  const mat = new T.Matrix4(),
    color = new T.Color(),
    vec = new T.Vector3();
  function place(mesh, x, y, z, tint) {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    mesh.setMatrixAt(mesh.count, mat.setPosition(x, y, z));
    mesh.setColorAt(mesh.count++, color.setHex(tint));
  }
  function shine(x, y, z, size, tint, aspect = 1) {
    mat.makeScale(size * aspect, size, 1);
    place(flashes, x, y, z, tint);
  }
  function shard(x, y, z, w, h, angle, tilt, tint) {
    mat
      .makeRotationY(angle)
      .multiply(slant.makeRotationX(tilt))
      .scale(vec.set(w, h, w * 0.78));
    place(chips, x, y, z, tint);
  }
  const slant = new T.Matrix4();
  let rings = 0;
  function seal(x, y, z, r, phase, frozen = false) {
    if (rings === bands.length) {
      bands.push(warning());
      root.add(bands[rings]);
    }
    const ring = bands[rings++];
    ring.visible = true;
    // Clear the raised bronze inlay on the level stone platform.
    ring.position.set(x, y + 0.165, z);
    ring.scale.setScalar(r);
    ring.material.uniforms.phase.value = phase;
    ring.material.uniforms.frost.value = frozen;
  }
  function iceBurst(e, t) {
    // The tall needles start at the inner rim, with smaller splinters
    // catching the light on both sides of each one.
    for (let i = 0; i < 44; i++) {
      const a = (i * turn) / 44;
      const seed = 0.5 + 0.5 * cos(i * 61);
      const u = clamp((t - 0.052 * seed) / 0.49);
      const r = frostRadius * (0.75 + 0.16 * seed);
      const x = e.x + sin(a) * r,
        z = e.z + cos(a) * r;
      const h = (0.74 + seed * 0.95) * smooth(0, 0.19, u) * (1 - smooth(0.31, 1, u));
      if (h <= 0) continue;
      shard(x, e.y + h * 0.28, z, 0.1 + 0.12 * h, h * 0.72, a, 0.27, i % 2 ? 0x54b8ff : 0x77eaff);
      shard(x, e.y + h * 0.19, z, 0.08 + 0.046 * h, h * 0.56, a + 0.53, 0.41, ice);
      shine(x, e.y + h * 0.86, z, h * 0.33, ice);
    }
  }
  function ward(e, t) {
    const growth = e.kind === 'sprout';
    const u = t / 0.48;
    for (let i = 0; i < 24; i++) {
      const a = (turn * i) / 24 + u * 1.84;
      const r = 0.64 + 0.24 * u;
      const x = e.x + sin(a) * r,
        z = e.z + cos(a) * r;
      const y = e.y + 0.21 + 1.66 * u + 0.16 * cos(a * 3);
      const size = sin(PI * u);
      shard(
        x,
        y,
        z,
        (growth ? 0.116 : 0.059) * size,
        0.29 * size,
        a,
        growth ? 0.65 : 0.16,
        i % 3 ? (growth ? 0x8dfd75 : ice) : gilded,
      );
      shine(x, y, z, 0.24 * size, ivory);
    }
  }
  function impact(e, t) {
    const slam = e.kind === 'slam',
      broken = e.kind === 'death',
      wake = e.kind === 'wake';
    const enemy = slam || e.kind === 'hurt' || wake;
    const n = broken ? 43 : slam ? 28 : wake ? 15 : 19;
    const y = e.y + (slam ? 0.18 : broken ? 0.78 : e.alpha ? 1.35 : 1.03);
    const reach = e.burst ? frostRadius : slam ? strikeRadius(e) : 0;
    if (e.burst) iceBurst(e, t);
    if (slam && t < 0.36) seal(e.x, e.y, e.z, reach, 1 + t / 0.36, e.burst);
    if (!wake && t < 0.4) {
      const size = (broken ? 1.36 : slam ? 1.08 : 0.87) * (1 - t / 0.4) ** 2;
      shine(e.x, y, e.z, size, enemy ? ember : ivory, 2.56);
      shine(e.x, y, e.z, size * 0.97, enemy ? gilded : ice, 0.52);
    }
    for (let i = 0; i < n; i++) {
      const a = 2.39996 * i + e.yaw;
      const seed = 0.5 + 0.5 * sin(421.7 * i + 9);
      const u = t / (lifetime[e.kind] * (0.62 + 0.38 * seed));
      if (u >= 1) continue;
      const fade = 1 - smooth(0.36, 1, u);
      const tint = enemy && !e.burst ? flame[i % flame.length] : frost[i % frost.length];
      const r = wake
        ? 0.52 + seed * 0.46
        : slam
          ? reach * (0.24 + 0.8 * sqrt(u))
          : (0.28 + 0.74 * seed) * (broken ? 3 : 1.92) * (1 - (1 - u) ** 3);
      const x = e.x + r * sin(a),
        z = e.z + r * cos(a);
      const up = wake ? 1.4 * u : sin(u * PI) * (0.22 + seed) * (broken ? 2.06 : slam ? 0.78 : 0.65);
      const h = y + up - u * u * (slam ? 0.24 : wake ? 0 : 0.83);
      const w = (broken ? 0.04 : 0.017) * (0.71 + seed) * fade;
      const stretch = broken ? 2.76 : 6.13 * (1 - u) + 0.81;
      shard(x, h, z, w, w * stretch, a, broken ? i + 7 * u : wake ? 0.07 : 0.64 + u * 1.62, tint);
      if (i % 3 === 0) shine(x, h, z, (broken ? 0.21 : 0.14) * fade, tint);
    }
  }
  function slip(e, t, p) {
    // A pair of helical wisps trace the path the boots actually traveled.
    for (let i = 0; i < 15; i++) {
      const u = t * 2.31 - i * 0.028;
      if (u <= 0 || u >= 1) continue;
      const size = sin(PI * u) * (1 - i / 16);
      for (let s = -1; s <= 1; s += 2) {
        const r = (0.39 + 0.29 * sin(PI * u)) * s;
        const x = e.x + (p.x - e.x) * u + r * cos(e.yaw);
        const y = e.y + (p.y - e.y) * u + 0.37 + s * 0.18 * cos(PI * u) + 0.28 * u;
        const z = e.z + (p.z - e.z) * u + r * sin(e.yaw);
        shard(x, y, z, 0.026 * size, 0.18 * size, -e.yaw, 1.5, i % 4 ? ice : ivory);
        if (i % 6 === 0) shine(x, y, z, 0.17 * size, ice);
      }
    }
  }
  let streams;
  function shower(e, t, p) {
    // Seven strands spiral up to the moving crystal and arc back to the traveler.
    if (!streams) {
      streams = filaments();
      root.add(streams);
    }
    streams.visible = true;
    const points = streams.geometry.attributes.position;
    const apex = e.y + 9.52;
    const flare = sin(PI * clamp((t - 0.5) / 1.75));
    shine(e.x, apex, e.z, flare * 2.73, ice, 2.37);
    shine(e.x, apex, e.z, flare * 3.51, ivory, 0.49);
    for (let i = 0; i < rays * knots; i++) {
      const lane = Math.floor(i / knots);
      const k = i % knots;
      const phase = (lane * turn) / rays;
      const u = clamp((t - 0.0215 * k - 0.074 * (lane % 3)) / 2.49);
      const climb = clamp(u / 0.43),
        arc = clamp((u - 0.43) / 0.57);
      const a = phase + turn * (climb + 0.67 * arc);
      const r = (1 - climb) * 6.44 + sin(PI * arc) * (1.49 + cos(phase)) + 0.61 * (1 - arc);
      const x = e.x + (p.x - e.x) * arc + sin(a) * r;
      const y =
        e.y +
        0.18 +
        climb * (apex - e.y) +
        (p.y + 1 - apex) * arc +
        sin(PI * arc) * (2.15 + sin(phase) * 1.69) +
        cos(a) * r * 0.12 * climb;
      const z = e.z + (p.z - e.z) * arc + cos(a) * r;
      const wave = smooth(0, 0.05, u) * (1 - smooth(0.94, 1, u));
      const w = 0.046 * wave * (1 - (0.82 * k) / knots);
      const tilt = sin(a) * w,
        radial = cos(a) * w;
      points.setXYZ(i * 2, x + tilt, y + w * 0.47, z + radial);
      points.setXYZ(i * 2 + 1, x - tilt, y - w * 0.47, z - radial);
      if (k % 3 || !wave) continue;
      const tint = lane % 3 === 0 ? gilded : i % 2 ? ice : ivory;
      const scale = smooth(0, 0.08, u) * (1 - smooth(0.91, 1, u)) * (0.81 + 0.29 * sin(13 * t + i));
      shard(x, y, z, 0.035 * scale, 0.144 * scale, a, arc * 0.66, tint);
      shine(x, y, z, (k === 0 ? 0.59 : 0.27) * scale, tint);
    }
    points.needsUpdate = true;
  }
  const bursts = [];
  const lifetime = {
    __proto__: null,
    hit: 0.41,
    death: 1.13,
    wake: 0.87,
    hurt: 0.41,
    slam: 0.57,
    dodge: 0.61,
    block: 0.48,
    sprout: 0.48,
    victory: 3.63,
  };
  const patterns = keeperSigns(root, shard, shine);
  // Outdoor arrows are drawn by wildScene. Indoor rooms only need the
  // travelers' own shots and reuse the same models across attempts.
  const bolts = [];
  const up = new T.Vector3(0, 1, 0),
    velocity = new T.Vector3();
  function missiles(p) {
    const shots = p.wild?.bolts;
    const count = p.inVault && shots ? shots.length : 0;
    for (let i = 0; i < count; i++) {
      const shot = shots[i];
      if (!bolts[i]) {
        const joint = new T.Group();
        root.add(joint);
        tool('arrow', joint);
        tool('spear', joint);
        joint.add(
          new T.Mesh(new T.IcosahedronGeometry(0.245, 1), new T.MeshBasicMaterial({ color: 0xff973f })),
        );
        bolts.push(joint);
      }
      const m = bolts[i];
      m.visible = true;
      m.position.set(shot.x, shot.y, shot.z);
      m.children[0].visible = !shot.hostile && shot.kind !== 'spear';
      m.children[1].visible = shot.kind === 'spear';
      m.children[2].visible = !!shot.hostile;
      m.quaternion.setFromUnitVectors(up, velocity.set(shot.vx, shot.vy, shot.vz).normalize());
    }
    for (let i = count; i < bolts.length; i++) bolts[i].visible = false;
    return count;
  }
  let active;
  return (p, dt) => {
    const c = p.combat;
    if (c !== active) {
      bursts.length = 0;
      active = c;
    }
    const projectiles = missiles(p);
    if (!c || (c.active === false && !bursts.length && !c.events.length && !projectiles)) {
      root.visible = false;
      return;
    }
    if (streams) streams.visible = false;
    rings = 0;
    flashes.count = chips.count = 0;
    const signs = patterns(c.enemies[2].beast ? null : c.enemies[2]);
    for (const m of c.enemies) {
      if (m.pattern) continue;
      if (p.inVault && c.active && m.hp && (m.guarding || m.cast > 0)) {
        // A raised scallop shield or a glowing seed signals the action
        // before the first melee hit or before the slinger fires.
        const shield = m.guarding,
          x = m.x + sin(m.yaw),
          z = m.z - cos(m.yaw),
          y = m.y + (shield ? 1 : 1.82);
        const r = shield ? 0.59 : 0.21 + 0.13 * sin(p.time * 15);
        for (let i = 0; i < 14; i++) {
          const a = (turn * i) / 14,
            side = sin(a) * r;
          const u = x + cos(m.yaw) * side,
            v = z + sin(m.yaw) * side;
          const h = y + cos(a) * r;
          shard(u, h, v, 0.053, 0.12, m.yaw, a, i % 2 ? gilded : shield ? ice : ember);
          if (i % 2 === 0) shine(u, h, v, 0.17, ivory);
        }
        shine(x, y, z, r * 1.43, shield ? ice : ember);
      }
      const cast = m.state === 'cast';
      if (!cast && m.state !== 'windup' && m.state !== 'pounce') continue;
      const phase = cast ? m.progress : m.state === 'windup' ? 0.74 * m.progress : 0.74 + 0.26 * m.progress;
      const r = cast ? frostRadius : strikeRadius(m);
      const floor = height(m.aimX, m.aimZ);
      seal(m.aimX, floor, m.aimZ, r, phase, cast);
      for (let i = 0; i < 16; i++) {
        const a = (i * turn) / 16;
        const x = m.aimX + sin(a) * r * 0.96,
          z = m.aimZ + cos(a) * r * 0.96;
        const u = (phase * 2 + i * 0.382) % 1;
        const strength = sin(PI * u) * smooth(0, 0.16, phase);
        const h = floor + 0.17 + u * (0.32 + 0.42 * phase);
        shard(
          x,
          h,
          z,
          0.022 * strength,
          0.104 * strength,
          a,
          -0.056,
          i % 3 ? (cast ? ice : ember) : gilded,
        );
        shine(x, h, z, 0.185 * strength, cast ? ice : ember);
      }
    }
    for (const e of c.events) {
      if (lifetime[e.kind] && !e.pattern)
        bursts.push({ ...e, yaw: (e.kind === 'dodge' ? c.dodgeYaw : e.yaw) ?? 0, age: 0 });
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const e = bursts[i];
      // Returning to the pasture mid-celebration must not stretch a trail across the map.
      if (Math.abs(e.x - p.x) > 55 || Math.abs(e.z - p.z) > 55) {
        bursts.splice(i, 1);
        continue;
      }
      if (e.kind === 'victory') shower(e, e.age, p);
      else if (e.kind === 'dodge') slip(e, e.age, p);
      else if (e.kind === 'block' || e.kind === 'sprout') ward(e, e.age);
      else impact(e, e.age);
      e.age += dt;
      if (e.age >= lifetime[e.kind]) bursts.splice(i, 1);
    }
    root.visible = projectiles > 0 || signs > 0 || rings > 0 || flashes.count > 0 || chips.count > 0;
    if (!root.visible) return;
    for (let i = rings; i < bands.length; i++) bands[i].visible = false;
    for (const mesh of [flashes, chips]) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  };
}

export function createImpacts(scene, height) {
  let update;
  return (p, dt) => {
    if (
      !update &&
      p.combat &&
      (p.combat.events.length ||
        (p.inVault && p.wild?.bolts?.length) ||
        (p.combat.active !== false &&
          p.combat.enemies.some((m) => m.state === 'windup' || m.state === 'pounce' || m.state === 'cast')))
    ) {
      update = effects(scene, height);
    }
    update?.(p, dt);
  };
}
