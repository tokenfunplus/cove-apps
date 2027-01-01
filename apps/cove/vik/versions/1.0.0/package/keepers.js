import * as T from './three.js';
import { tailor } from './traveler.js';
import { addInk } from './traveler-paint.js';
import { millBear } from './mill-bear.js';
import { abbeyCrab } from './abbey-crab.js';
import { silkQueen } from './silk-queen.js';

const { PI, sin, cos, max, min, exp } = Math;
const clamp = (t) => max(0, min(1, t));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const keepers = {
  falls: [millBear, 0x28d8ff, 0xff8137],
  lake: [abbeyCrab, 0x72eaff, 0xf453ad],
  wood: [silkQueen, 0xd4ff64, 0xff8c41],
};

// Keep outlines, cel bands and self-shadowing consistent with the traveler.
// The extra paint channel marks living runes, which change hue at half life.
function lacquer(mesh, one, two) {
  const mat = mesh.material,
    old = mat.onBeforeCompile;
  const action = new T.Vector4(),
    accent = new T.Color(),
    start = new T.Color(one),
    end = new T.Color(two);
  mat.customProgramCacheKey = () => 'vik:keeper';
  mat.onBeforeCompile = (s, r) => {
    old.call(mat, s, r);
    s.uniforms.accent = { value: accent };
    s.uniforms.motion = { value: action };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 accent;uniform vec4 motion;')
      .replace(
        '#include <opaque_fragment>',
        `
    if(vBrush.w>5.5){
      float streak=smoothstep(.68,.98,sin(vBrush.y*12.+vBrush.x*4.-motion.w*4.));
      outgoingLight=(.82+.41*streak+1.38*motion.y)*accent*(.52+.91*pigment.g)
           + vec3(.6,.7,.8)*rim+pigment*.11;
    }else{
      outgoingLight+=.42*accent*(.51*rim+motion.y*(.085+facingEdge*.57));
      outgoingLight+=vec3(.025,.033,.057)*under;
    }
    float stone=dot(outgoingLight,vec3(.23,.64,.13));
    outgoingLight=mix(stone*vec3(.48,.62,.69),outgoingLight,.27+.73*motion.x);
    outgoingLight=mix(outgoingLight,vec3(1.8,1.5,1.18),motion.z*.77);
    #include <opaque_fragment>
   `,
      );
  };
  return (pose, phase, flash) => {
    accent.copy(start).lerp(end, phase);
    action.set(pose.awake, pose.light, flash, pose.time);
  };
}
function motes(root, base, hot, wood) {
  const tint = new T.Color(base),
    flare = new T.Color(hot);
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const sparks = new T.InstancedMesh(new T.OctahedronGeometry(1), mat, 42);
  sparks.frustumCulled = false;
  root.add(sparks);
  const obj = new T.Object3D();
  return ({ time: t, light, awake, cast, storm, decay }) => {
    sparks.visible = awake > 0.01 && decay < 1;
    if (!sparks.visible) return;
    mat.color.copy(tint).lerp(flare, storm);
    mat.opacity = (0.55 + 0.43 * light) * awake;
    for (let i = 0; i < sparks.count; i++) {
      const f = (i * 0.618 + t * (0.24 + 0.074 * sin(i * 57))) % 1;
      const a = i * 4.247 + t * (0.67 + 0.19 * cos(i * 2.18)),
        r = (1.26 + 0.85 * sin(i * 91) ** 2) * (1 - 0.3 * cast) + decay * 1.25;
      const size = sin(f * PI) * (0.023 + 0.019 * light + 0.011 * storm) * (1 - decay);
      obj.position.set(r * cos(a), 0.18 + 3.27 * f + cast * 0.67 + decay * 2.1, r * sin(a));
      obj.rotation.set(t + i, a, 0.27 * sin(i * 8 + t * 3));
      obj.scale.set(size, size * (wood ? 1.4 : 2.6), size * (wood ? 0.34 : 1));
      obj.updateMatrix();
      sparks.setMatrixAt(i, obj.matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  };
}

export function createKeeper(id, model = keepers[id]) {
  const [sculpt, cold, hot] = model;
  const k = tailor(),
    rig = k.bone(null);
  const animate = sculpt(k, rig);
  const root = new T.Group(),
    skin = k.finish(),
    tint = lacquer(skin, cold, hot);
  skin.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 5.4);
  root.add(skin);
  addInk(root, skin);
  const drift = model[3] ? null : motes(root, cold, hot, id === 'wood');
  let gait = 0,
    pace = 0,
    phase = 0,
    castNext = false;
  function update(e, dt, time) {
    const { state: s, progress: t = 0, speed = 0, flash = 0 } = e;
    root.visible = s !== 'dead' && !(s === 'fall' && t >= 1);
    if (!root.visible) return;
    if (s === 'cast') castNext = true;
    else if (s !== 'pounce' && s !== 'recover') castNext = false;
    const awake = s === 'sleep' ? 0 : s === 'wake' ? ease(t) : 1;
    const death = s === 'fall' ? ease(t * 1.65) : 0;
    const decay = s === 'fall' ? ease((t - 0.34) / 0.66) : 0;
    const live = awake * (1 - death);
    if (awake < 1) phase = 0;
    else if (s !== 'fall') phase = clamp(phase + (e.phase === 2 ? 2.18 : -2.18) * dt);
    const storm = ease(phase),
      surge = sin(phase * PI);
    const moving = s === 'stalk' || s === 'return';
    pace += ((moving ? clamp(speed * 0.7) : 0) - pace) * (1 - exp(-21 * dt));
    if (s === 'sleep') pace = 0;
    if (moving) gait = (gait + dt * speed * (id === 'lake' ? 0.98 : 0.49)) % 1;
    const cast = s === 'cast' ? ease(t / 0.61) * (1 - ease((t - 0.84) / 0.16)) : 0;
    const slam =
      s === 'cast'
        ? ease((t - 0.84) / 0.16)
        : s === 'pounce'
          ? ease((t - 0.74) / 0.26)
          : s === 'recover'
            ? 1 - ease(t * 1.76)
            : 0;
    const prep = s === 'windup' ? ease(t) : s === 'pounce' && !castNext ? 1 - ease(t * 3.6) : 0;
    const leap = s === 'pounce' ? sin(PI * t) : 0;
    const recoil = s === 'stagger' ? sin(PI * t) : flash * (1 - flash) * 1.63;
    const roar = s === 'wake' ? sin(t * PI) * ease(t * 2.3) : 0;
    const light = max(prep, leap, cast, slam * 0.79, roar, surge);
    const pose = {
      time,
      awake,
      guarding: e.guarding,
      live,
      sleep: 1 - awake,
      death,
      decay,
      storm,
      surge,
      roar,
      slam,
      leap,
      prep,
      cast,
      light,
      recoil,
      breath: sin(time * 2.65) * live,
      gait: gait * PI * 2,
      pace,
      rush: castNext && s === 'pounce' ? leap : 0,
    };
    rig.position.y = -decay * 4;
    rig.scale.setScalar(id === 'wood' ? 0.934 : 0.938);
    rig.rotation.z = death * (id === 'lake' ? 0.39 : -0.62);
    animate(pose, dt);
    tint(pose, storm, flash);
    drift?.(pose);
  }
  return { root, update };
}
