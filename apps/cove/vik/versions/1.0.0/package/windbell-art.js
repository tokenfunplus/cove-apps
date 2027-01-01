import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { waterline } from './hinterland.js';
import { bells, songs } from './windbells.js';
import { regions } from './frontier.js';

const { PI, sin, cos, max, exp } = Math;
const gold = 0xe8a04e,
  amber = 0xffdc86,
  copper = 0xb26036,
  patina = 0x19666c,
  pine = 0x59332f,
  coal = 0x242637;
const facets = new T.OctahedronGeometry(1);
const disc = new T.CylinderGeometry(1, 1, 1, 12);
const hoop = new T.TorusGeometry(1, 0.085, 6, 20);
const tones = { fire: 0xff5e24, water: 0x258bfb, ice: 0x90faff, spark: 0xffde45, wind: 0x53f59c };

function stand() {
  const b = new Batch();
  function stone(y, w, h, color) {
    b.add(disc, 0, y, 0, w, h, w * 0.78, color);
  }
  stone(-0.16, 0.58, 0.6, 0x475465);
  stone(0.155, 0.57, 0.08, 0x91a1a3);
  stone(0.23, 0.52, 0.07, coal);
  stone(0.27, 0.49, 0.035, gold);
  stone(0.32, 0.455, 0.08, 0x455063);
  stone(0.38, 0.415, 0.065, copper);
  stone(0.42, 0.38, 0.03, amber);
  stone(0.43, 0.31, 0.025, patina);
  // A hollow offering bowl sits below the moving clapper.
  const bowl = new T.LatheGeometry(
    [[0.11, 0.432], [0.21, 0.461], [0.275, 0.53], [0.29, 0.585],
     [0.264, 0.585], [0.242, 0.535], [0.172, 0.479], [0.005, 0.46]]
      .map(([r, y]) => new T.Vector2(r, y)),
    24,
  );
  b.add(bowl, 0, 0, 0, 1, 1, 1, copper);
  b.add(hoop, 0, 0.585, 0, 0.28, 0.28, 0.17, amber, 0, 0, 0, PI / 2);
  for (const side of [-1, 1]) {
    b.box(side * 0.395, 0.996, 0, 0.128, 1.59, 0.154, pine);
    b.box(side * 0.395, 1, 0, 0.146, 1.39, 0.093, 0x8e4d31);
    for (const y of [0.49, 1.61]) {
      b.box(side * 0.395, y, 0, 0.185, 0.216, 0.195, patina);
      for (const d of [-1, 1]) b.box(side * 0.395, y + 0.094 * d, 0, 0.203, 0.031, 0.219, gold);
    }
    b.beam([0, 2.194, 0], [side * 0.654, 1.776, 0], 0.667, 0.102, coal);
    for (let i = 0; i < 5; i++) {
      b.box(
        side * (0.588 - i * 0.123),
        1.856 + 0.078 * i,
        0,
        0.183,
        0.038,
        0.665,
        i % 2 ? patina : 0x23797c,
        0,
        -0.51 * side,
      );
    }
    b.beam([0, 2.233, 0.327], [side * 0.65, 1.818, 0.327], 0.058, 0.084, copper);
    b.beam([side * 0.59, 1.776, 0], [side * 0.745, 1.93, 0], 0.7, 0.046, gold);
    b.add(facets, side * 0.7, 1.927, 0, 0.07, 0.165, 0.074, gold, 0, -0.45 * side);
    for (const d of [-1, 1]) {
      b.beam([side * 0.57, 1.78, 0.35 * d], [0, 2.15, 0.35 * d], 0.051, 0.059, amber);
      b.beam([side * 0.16, 1.84, 0.14 * d], [0, 2, 0.14 * d], 0.046, 0.059, copper);
      b.beam([side * 0.395, 1.66, 0.14 * d], [side * 0.396, 0.54, 0.14 * d], 0.022, 0.021, gold);
    }
  }
  b.box(0, 1.773, 0, 1.176, 0.135, 0.262, pine);
  b.box(0, 1.817, 0, 1.19, 0.035, 0.285, gold);
  b.add(facets, 0, 1.961, 0, 0.247, 0.243, 0.143, coal);
  b.add(facets, 0, 1.96, 0, 0.16, 0.177, 0.179, gold);
  b.add(hoop, 0, 2.38, 0, 0.157, 0.157, 0.16, gold);
  b.add(facets, 0, 2.544, 0, 0.042, 0.091, 0.042, amber);
  return b.geometry();
}

// Local origin at the hinge. The crown, skirt and clapper swing together.
function bronze() {
  const b = new Batch();
  const form = new T.LatheGeometry(
    [
      [0.02, -0.108],
      [0.116, -0.133],
      [0.185, -0.192],
      [0.211, -0.29],
      [0.238, -0.466],
      [0.276, -0.541],
      [0.32, -0.556],
      [0.337, -0.612],
      [0.303, -0.618],
      [0.278, -0.552],
      [0.2, -0.454],
      [0.152, -0.246],
      [0.002, -0.162],
    ].map(([x, y]) => new T.Vector2(x, y)),
    24,
  );
  b.add(form, 0, 0, 0, 1, 1, 1, 0xcf8642);
  b.add(hoop, 0, -0.078, 0, 0.113, 0.115, 0.169, amber);
  for (const [y, w, h, c] of [
    [-0.211, 0.204, 0.036, amber],
    [-0.46, 0.25, 0.1, patina],
    [-0.406, 0.257, 0.025, gold],
    [-0.518, 0.278, 0.021, amber],
    [-0.583, 0.338, 0.039, amber],
    [-0.619, 0.328, 0.016, copper],
    [-0.462, 0.029, 0.849, coal],
  ]) {
    b.add(disc, 0, y, 0, w, h, w, c);
  }
  for (let i = 0; i < 14; i++)
    b.at(0, 0, 0, (i * PI) / 7, () => {
      b.add(facets, 0, -0.459, 0.251, 0.031, 0.042, 0.023, amber);
      b.add(facets, 0, -0.295, 0.207, 0.026, 0.085, 0.025, copper);
    });
  b.add(facets, 0, -0.842, 0, 0.085, 0.13, 0.085, amber);
  return b.geometry();
}
// Enamel set into the two posts, readable from either side of the trail.
const carvings = {
  water: [[[0, 8], [-5, 0], [-5, -4], [-2, -7], [2, -7], [5, -4], [5, 0], [0, 8]]],
  fire: [[[-4, -6], [-6, -1], [-4, 4], [-2, 1], [1, 8], [6, -1], [4, -6], [1, -7], [1, -2], [-2, -7], [-4, -6]]],
  spark: [[[2, 8], [-5, -1], [0, -1], [-2, -8], [6, 2], [1, 2], [2, 8]]],
  ice: [[[0, -8], [0, 8]], [[-6, -4], [6, 4]], [[-6, 4], [6, -4]], [[-3, 6], [0, 4], [3, 6]], [[-3, -6], [0, -4], [3, -6]]],
  wind: [[[-6, 3], [1, 3], [3, 5], [1, 7], [-1, 6]], [[-4, 0], [6, 0]], [[-6, -3], [2, -3], [4, -5], [2, -7], [0, -6]]],
};
function insets(tune) {
  const b = new Batch();
  for (const yaw of [0, PI]) {
    b.at(0, 0, 0, yaw, () => {
      songs[tune][1].forEach((key, i) => {
        const x = i ? 0.395 : -0.395;
        b.box(x, 1.04, 0.136, 0.222, 0.328, 0.042, copper);
        b.box(x, 1.04, 0.16, 0.201, 0.297, 0.012, coal);
        for (const y of [0.81, 1.27]) b.add(facets, x, y, 0.15, 0.044, 0.059, 0.031, amber);
        for (const line of carvings[key]) {
          const points = line.map(([u, v]) => [x + u * 0.013, 1.04 + v * 0.015, 0.17]);
          for (let j = 1; j < points.length; j++) {
            b.beam(points[j - 1], points[j], 0.013, 0.024, tones[key]);
          }
        }
      });
    });
  }
  return b.geometry();
}

export function windbellArt(scene, height) {
  const paint = cel(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  const shine = new T.MeshBasicMaterial({ vertexColors: true });
  const body = stand(),
    shell = bronze(),
    badges = new Map();
  const lit = new T.MeshBasicMaterial({ color: 0xffec7c });
  const dormant = new T.MeshBasicMaterial({ color: 0x7ae2ef });
  const crystal = new Batch();
  crystal.add(facets, 0, 2.389, 0, 0.074, 0.125, 0.071, 0xffffff);
  crystal.add(facets, 0, 1.943, 0, 0.083, 0.106, 0.19, 0xffffff);
  crystal.add(disc, 0, 0.47, 0, 0.17, 0.018, 0.17, 0xffffff);
  const glass = crystal.geometry();
  const ripple = new T.RingGeometry(0.974, 1, 48).rotateX(-PI / 2);
  const wave = new T.MeshBasicMaterial({
    color: 0xffe692,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  const forms = bells.map(({ x, z, tune }, i) => {
    if (!badges.has(tune)) badges.set(tune, insets(tune));
    const base = new T.Mesh(body, paint);
    base.position.set(x, max(waterline(x, z), height(x, z)), z);
    base.rotation.y = i ? -regions[i - 1][3] : 0.3;
    base.castShadow = base.receiveShadow = true;
    const bell = new T.Mesh(shell, paint);
    bell.castShadow = true;
    bell.position.y = 1.65;
    const glow = new T.Mesh(glass, dormant);
    const echo = new T.Mesh(ripple, wave);
    base.add(bell, glow, echo, new T.Mesh(badges.get(tune), shine));
    base.visible = false;
    scene.add(base);
    return { base, bell, glow, echo };
  });
  return (p) => {
    const state = p.elements;
    for (let i = 0; i < forms.length; i++) {
      const { base, bell, glow, echo } = forms[i];
      const { x, y, z } = base.position;
      base.visible = (p.x - x) ** 2 + (p.z - z) ** 2 + (p.y - y) ** 2 < 144 ** 2;
      if (!base.visible) continue;
      const age = state?.lastBell === i ? p.time - state.bellTime : 99;
      const on = state?.rung.includes(i);
      glow.material = on ? lit : dormant;
      const strength = on && age >= 0 && age < 6 ? exp(-age * 0.84) : 0;
      bell.rotation.x = 0.034 * sin(p.time * 1.72 + i) + 0.77 * strength * sin(age * 9.7);
      bell.rotation.z = 0.052 * strength * cos(age * 8);
      echo.visible = on && age >= 0 && age < 3.3;
      if (echo.visible) {
        const part = (age / 0.825) % 1;
        echo.scale.setScalar(0.3 + 2.6 * part);
        echo.position.y = 0.75 + part * 1.4;
        wave.opacity = (1 - part) * (1 - age / 3.3);
      }
    }
  };
}
