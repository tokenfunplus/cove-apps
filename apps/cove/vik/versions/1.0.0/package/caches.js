import { createSeal } from './seal-light.js';
import * as T from './three.js';
import { trialGrounds } from './trial-art.js';
import { fieldChests as chests, claimed, guidingLight } from './treasures.js';
import { createChest } from './treasure-model.js';

function glimmers(scene) {
  const sparks = new T.Group();
  const dot = new T.IcosahedronGeometry(0.034, 1);
  const core = new T.MeshBasicMaterial({ color: 0xfffea2 });
  const haze = new T.MeshBasicMaterial({
    color: 0x8afe70,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (let i = 0; i < 7; i++) {
    const mote = new T.Mesh(dot, core),
      glow = new T.Mesh(dot, haze);
    glow.scale.setScalar(2.85);
    mote.add(glow);
    sparks.add(mote);
  }
  scene.add(sparks);
  return sparks;
}

export function caches(scene, height) {
  const ruins=trialGrounds(scene,height);
  const models = new Map();
  let sparks;
  return (p, dt, time) => {
    ruins(p,time);
    for (const box of chests) {
      let model = models.get(box);
      const d = Math.hypot(box.x - p.x, box.z - p.z);
      if (d > 96) {
        if (model) {
          model.root.visible = false;
          if (model.seal) model.seal.root.visible = false;
        }
        continue;
      }
      if (!model) {
        model = createChest(box.id);
        model.root.position.set(box.x, height(box.x, box.z) - 0.055, box.z);
        model.root.rotation.y = box.yaw;
        scene.add(model.root);
        if (!box.mode && (box.puzzle || box.guard)) model.seal = createSeal(scene, box, height);
        models.set(box, model);
      }
      model.root.visible = true;
      const age = p.lastChest === box.id ? p.time - p.chestTime : claimed(p, box) ? 100 : -1;
      model.update(age, dt, time, d);
      model.seal?.update(p, dt, time, d);
    }
    const goal = guidingLight(p);
    if (!goal) {
      if (sparks) sparks.visible = false;
      return;
    }
    if (!sparks) sparks = glimmers(scene);
    sparks.visible = true;
    const dx = goal.x - p.x,
      dz = goal.z - p.z,
      r = Math.hypot(dx, dz);
    const floor = height(p.x, p.z);
    sparks.children.forEach((m, i) => {
      const life = (time * 0.51 + i * 0.143) % 1;
      const t = Math.min(1, 7 / r) * life;
      const side = Math.sin(life * 9 + time * 1.8 + 3 * i) * 0.36;
      const x = p.x + dx * t - (dz / r) * side,
        z = p.z + dz * t + (dx / r) * side;
      const y = floor + (height(x, z) - floor) * Math.min(1, life * 6);
      m.position.set(x, y + 1.2 + 0.37 * Math.sin(life * 7 + i) + 0.48 * Math.sin(Math.PI * life), z);
      m.scale.setScalar(Math.sin(life * Math.PI) * 1.32);
    });
  };
}
