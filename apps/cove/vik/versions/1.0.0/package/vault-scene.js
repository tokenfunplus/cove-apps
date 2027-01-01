import { createKeeper } from './keepers.js';
import { temples, templeLight } from './temples.js';
import { mechanismArt } from './mechanism-art.js';
import { reward } from './sanctums.js';
import { artEffects } from './art-effects.js';
import * as T from './three.js';
import { createTraveler } from './traveler.js';
import { createImpacts } from './impact.js';
import { createFrostKing } from './frost-king.js';
import { createSentinel } from './sentinel.js';
import { createChest } from './treasure-model.js';
import { iceHalls } from './ice-halls.js';
import { chimes, refrain, reliquary, glyphs } from './vault.js';

const { PI, sin } = Math;
const ground = () => 0;
const still = { id: -1, age: -1, rate: 1, strength: 0, gust: 0 };
function medal(symbol, colour) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.scale(8, 8);
  const ring = (r, paint, lineWidth = 0) => {
    ctx.beginPath();
    ctx.arc(16, 16, r, 0, PI * 2);
    if (lineWidth) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = paint;
      ctx.stroke();
    } else {
      ctx.fillStyle = paint;
      ctx.fill();
    }
  };
  ring(15.7, '#0b182e');
  ring(14.7, '#ffd99f', 0.88);
  ring(13.1, colour, 0.28);
  ctx.fillStyle = colour;
  ctx.shadowBlur = 14;
  ctx.shadowColor = colour;
  ctx.fill(new Path2D(glyphs[symbol]));
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
// Hand-cut facets pick up the blue of the chamber on the shadow side.
function cutStone(color) {
  const rows = [
    [0, -0.81, 0],
    [0.34, -0.23, 0.05],
    [0.41, 0.18, 0.31],
    [0.29, 0.48, 0.42],
    [0, 0.83, 0.9],
  ];
  const data = [],
    colors = [];
  const base = new T.Color(color),
    light = new T.Color(0xfff9ef),
    deep = new T.Color(0x122559);
  const v = (i, j) => {
    const [r, y, a] = rows[i],
      t = (j * PI) / 3 + a;
    data.push(r * sin(t), y, r * Math.cos(t));
  };
  for (let row = 0; row < rows.length - 1; row++) {
    for (let j = 0; j < 6; j++) {
      const facet = (a, b, c, shine) => {
        const hue = base.clone().lerp(shine < 0 ? deep : light, Math.abs(shine));
        for (const [r, k] of [a, b, c]) {
          v(r, k);
          colors.push(hue.r, hue.g, hue.b);
        }
      };
      const a = [row, j],
        b = [row, j + 1],
        c = [row + 1, j],
        d = [row + 1, j + 1];
      const lum = 0.14 * row - 0.24 + 0.19 * sin(8 * j + row * 4);
      if (row > 0) facet(a, b, c, lum - 0.12);
      if (row < rows.length - 2) facet(c, b, d, lum + 0.22);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
function puzzle(scene) {
  const room = new T.Group();
  scene.add(room);
  const lit = (color) => new T.MeshBasicMaterial({ color });
  const basalt = new T.MeshStandardMaterial({ color: 0x293960, flatShading: true });
  const gold = new T.MeshStandardMaterial({ color: 0xf8a94c, flatShading: true, emissive: 0x472100 });
  function add(parent, geo, mat, y = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.y = y;
    parent.add(m);
    return m;
  }
  const maps = chimes.map((c) => medal(c.symbol, '#' + c.color.toString(16)));
  const stones = chimes.map(({ x, z, color }, i) => {
    const plinth = new T.Group();
    room.add(plinth);
    plinth.position.set(x, 0, z);
    const glaze = lit(color);
    function level(y, a, b, h, material) {
      const part = add(plinth, new T.CylinderGeometry(a, b, h, 8), material, y);
      part.castShadow = true;
      return part;
    }
    level(0.11, 0.67, 0.79, 0.24, basalt);
    level(0.24, 0.62, 0.68, 0.055, gold);
    level(0.51, 0.42, 0.57, 0.51, basalt);
    level(0.69, 0.45, 0.46, 0.052, glaze);
    level(0.8, 0.62, 0.44, 0.15, gold);
    level(0.94, 0.65, 0.62, 0.14, basalt);
    level(1.02, 0.5, 0.5, 0.022, glaze);
    const facets = new T.MeshStandardMaterial({
      vertexColors: true,
      emissive: color,
      emissiveIntensity: 0.22,
      flatShading: true,
      roughness: 0.25,
    });
    const gem = add(plinth, cutStone(color), facets);
    const hoop = add(plinth, new T.TorusGeometry(0.88, 0.022, 5, 40), gold, 1.99);
    for (let k = 0; k < 8; k++) {
      const spark = add(hoop, new T.OctahedronGeometry(0.055), k % 2 ? gold : glaze);
      spark.position.set(0.88 * sin((k * PI) / 4), 0.88 * Math.cos((k * PI) / 4), 0);
      spark.rotation.z = (-k * PI) / 4;
      spark.scale.y = 2.1;
    }
    const glow = add(
      plinth,
      new T.CircleGeometry(1.85, 48),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { tint: { value: new T.Color(color) } },
        vertexShader:
          'varying vec2 st;void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 st;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,.32*pow(max(0.,1.-2.*length(st)),2.));}',
      }),
      0.029,
    );
    glow.rotation.x = -PI / 2;
    const stamp = new T.Sprite(new T.SpriteMaterial({ map: maps[i], alphaTest: 0.08 }));
    stamp.scale.setScalar(0.78);
    plinth.add(stamp);
    const wave = add(
      plinth,
      new T.RingGeometry(0.95, 1, 48),
      new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false }),
      0.053,
    );
    wave.rotation.x = -PI / 2;
    return (p, t) => {
      const age = p.echo?.i === i ? p.time - p.echo.time : 2;
      const pulse = Math.max(0, 1 - age);
      wave.visible = age < 1;
      if (wave.visible) {
        wave.material.color.set(p.echo.good ? color : 0xf45942);
        wave.material.opacity = pulse;
        wave.scale.setScalar(0.81 + age * 3.3);
      }
      gem.position.y = 1.98 + 0.095 * sin(2 * t + i) + 0.34 * pulse;
      facets.emissiveIntensity = 0.18 + 0.06 * sin(t * 3 + i) + pulse * 1.8;
      stamp.position.y = gem.position.y + 1.22;
      gem.rotation.y = t * (0.61 + i * 0.22) + pulse * 3;
      hoop.rotation.y = 0.62 * sin(t + i) + pulse * PI;
      hoop.rotation.z = t * 0.18;
      glow.scale.setScalar(1 + 0.07 * sin(3 * t + i) + 0.65 * pulse);
    };
  });
  const marks = refrain.map((idx, i) => {
    const m = add(
      room,
      new T.PlaneGeometry(1.24, 1.24),
      new T.MeshBasicMaterial({ map: maps[idx], transparent: true, alphaTest: 0.14 }),
      5.85,
    );
    m.position.set((i - 1.5) * 1.34, 5.85, -18.18);
    return m;
  });
  return (p, t) => {
    room.visible = p.z > -28;
    if (!room.visible) return;
    for (const update of stones) update(p, t);
    for (const [i, mark] of marks.entries()) {
      mark.visible = !p.vault.solved;
      mark.material.color.setScalar(i < p.vault.step ? 2.9 : 1);
    }
  };
}

export function createInterior(id = 'rime') {
  const rime = id === 'rime',
    item = reward(id);
  const [bg, fog, density, sky, bounce, fill, sun, intensity] = templeLight[id] ?? [
    0x173353, 0x30608b, 0.023, 0xc5e9ff, 0x9687b9, 1.26, 0xd5f4ff, 2.05,
  ];
  const scene = new T.Scene();
  scene.background = new T.Color(bg);
  scene.fog = new T.FogExp2(fog, density);
  const key = new T.DirectionalLight(sun, intensity);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -15, right: 15, bottom: -15, top: 15, near: 0.25, far: 45 });
  key.shadow.normalBias = 0.023;
  key.shadow.bias = -0.00019;
  key.shadow.mapSize.set(1536, 1536);
  scene.add(new T.HemisphereLight(sky, bounce, fill), key, key.target);
  const halls = rime ? iceHalls(scene) : temples(scene, id);
  const sing = rime ? puzzle(scene) : mechanismArt(scene, id);
  const techniques = artEffects(scene, ground);
  const hero = createTraveler(ground);
  const impacts = createImpacts(scene, ground);
  const models = [];
  const chest = createChest(item);
  chest.root.position.set(reliquary.x, 0, reliquary.z);
  chest.root.scale.setScalar(1.48);
  scene.add(hero.root, chest.root);
  return (renderer, camera, p, dt, time, distance) => {
    halls(p, dt, time);
    sing(p, time);
    hero.root.visible = distance > 1.08;
    hero.root.position.set(p.x, p.y, p.z);
    hero.root.rotation.y = -p.yaw;
    hero.update(dt, p, 0);
    techniques(p);
    key.target.position.set(p.x, 0, p.z);
    key.position.set(p.x + 6, 15, p.z + 4);
    for (const [i, e] of p.combat.enemies.entries()) {
      const show = e.state !== 'dead' && (e.frost ? p.vault.guards : p.vault.solved);
      if (!show) {
        if (models[i]) models[i].root.visible = false;
        continue;
      }
      if (!models[i]) {
        models[i] = e.frost ? (rime ? createFrostKing() : createKeeper(id)) : createSentinel(false);
        scene.add(models[i].root);
      }
      const { root, update } = models[i];
      root.visible = true;
      root.position.set(e.x, e.y, e.z);
      root.rotation.y = -e.yaw;
      update(e, dt, time);
    }
    impacts(p, dt, time);
    chest.root.visible = p.vault.boss;
    if (chest.root.visible)
      chest.update(
        p.treasures.includes(item) ? p.time - p.torcTime : -1,
        dt,
        time,
        Math.hypot(p.x, p.z - reliquary.z),
      );
    renderer.render(scene, camera);
    return { weather: still, phase: hero.phase };
  };
}
