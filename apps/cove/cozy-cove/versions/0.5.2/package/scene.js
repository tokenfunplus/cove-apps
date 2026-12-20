import { workshop } from './keepsake.js';
import { littleLife } from './companion.js';
import { roomDecor } from './decor3d.js';
import { festivalStage } from './festival.js';
import { starBay } from './star-bay.js';
import * as T from './three.js';
import { keepsakes } from './company.js';
import { visitor } from './visitors.js';
import { visitorOf } from './almanac.js';
import { makePier } from './market3d.js';
import { weather, mooring } from './seasons.js';
import { world, nearest } from './world.js';
import { areas } from './journey.js';
import { group, batch, landscape, mailbox, beds, bedModel, ball, post, random } from './shore.js';
import { sea } from './sea.js';
import { farmer, cat } from './actors.js';
import { interior } from './interior.js';
import { cottage } from './cottage.js';
import { period, raining } from './island.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const V = (...args) => new T.Vector3(...args);
const lights = [
  [0xfff1d6, 2.04, 0xfffaf4, 1.66, [1, 1, 1]],
  [0xffe3bf, 2.25, 0xfff5ef, 1.49, [1.05, 0.98, 0.96]],
  [0xffa055, 2.27, 0xffc8ec, 1.36, [1.4, 0.78, 0.89]],
  [0xadcaff, 0.72, 0x8faafa, 0.87, [0.39, 0.48, 0.72]],
];

function indoors(scene) {
  const home = interior();
  const { root, lamp, decor } = home;
  scene.add(root);
  batch(root, [lamp, ...decor]);
  decor.forEach((d) => batch(d));
  const pivot = group(root, 0, 3.04, -2.28);
  post(pivot, 0xe4ae4e, 0, -0.26, 0, 0.027, 0.5);
  post(pivot, 0xc67932, 0, -0.64, 0, 0.565, 0.095).rotation.x = Math.PI / 2;
  batch(pivot);
  const surface = new T.Mesh(
    new T.CircleGeometry(0.251, 40),
    new T.MeshBasicMaterial({ color: 0xfff6db }),
  );
  surface.position.set(0, -0.64, 0.052);
  pivot.add(surface);
  const art = document.createElement('canvas');
  art.width = art.height = 192;
  const ctx = art.getContext('2d');
  const texture = new T.CanvasTexture(art);
  texture.colorSpace = T.SRGBColorSpace;
  surface.material.map = texture;
  function draw(img) {
    ctx.fillStyle = '#fff5da';
    ctx.fillRect(0, 0, 192, 192);
    if (img) ctx.drawImage(img, 0, 0, 192, 192);
    else {
      ctx.fillStyle = '#ffa514';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          r = i % 2 ? 42 : 83;
        ctx.lineTo(96 + Math.sin(a) * r, 98 - Math.cos(a) * r);
      }
      ctx.fill();
    }
    texture.needsUpdate = true;
  }
  draw();
  return { ...home, pivot, draw };
}

export function createScene(canvas, onTarget, onHover, onFrame) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'low-power',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-9, 9, 6, -6, 0.1, 100);
  const sun = new T.DirectionalLight();
  sun.position.set(-5, 10, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.1, far: 33 });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00032;
  sun.shadow.normalBias = 0.014;
  const sky = new T.HemisphereLight(0xfff6ee, 0xffdcbe, 1.75);
  scene.add(sky, sun, sun.target);
  const ocean = sea(scene);
  const outside = group(scene);
  const skies = weather(outside, landscape(outside));
  const ferry = mooring(outside);
  const neighbors = [0, 1, 2].map((i) => visitor(i));
  let guest,
    waveUntil = 0,
    strollStart = 0;
  for (const actor of neighbors) {
    outside.add(actor.root);
    actor.root.visible = false;
  }
  const market = group(scene);
  market.visible = false;
  let pier = null,
    onPier = false;
  const land = world(outside);
  const { spots, usable, route } = land;
  const focus = V(),
    follow = V();
  let atlas = false;
  const villageLight = new T.PointLight(0xffce5a, 0, 5);
  villageLight.position.set(20.25, 3.4, -9);
  outside.add(villageLight);
  const mail = mailbox(outside);
  const hut = cottage();
  hut.position.set(-2.42, 0, -1.4);
  outside.add(hut);
  batch(hut);
  const porch = new T.PointLight(0xffaf39, 0, 5);
  porch.position.set(-2.45, 1.45, 0.42);
  outside.add(porch);
  const home = indoors(scene);
  const doorLight = new T.PointLight(0xffce89, 0, 6);
  doorLight.position.set(0, 2.9, 1.3);
  home.root.add(doorLight);
  const furnishing = roomDecor(home);
  const player = farmer(),
    pip = cat();
  scene.add(player.root, pip.root);
  pip.root.scale.setScalar(1.21);
  const companion = littleLife(scene, outside, home.root, pip);
  let craft;
  let editing = false,
    show = -1,
    showTime = 0,
    festival,
    bay,
    previousRoom;
  const stage = group(scene);
  stage.visible = false;
  function stageLighting() {
    if (show >= 5) {
      player.root.visible = outside.visible = true;
      sky.intensity = Math.max(sky.intensity, 1.57);
      home.root.visible = pip.root.visible = ring.visible = rain.visible = false;
      companion.rest();
      return;
    }
    const night = show % 2 === 1 || show === 4;
    palette = night ? [0x98adff, 1.05, 0x96b2ff, 1.2, [0.28, 0.37, 0.72]] : lights[show === 0 ? 0 : 1];
    sun.color.set(palette[0]);
    sun.intensity = palette[1];
    sky.color.set(palette[2]);
    sky.intensity = palette[3];
    outside.visible =
      home.root.visible =
      rain.visible =
      player.root.visible =
      pip.root.visible =
      ring.visible =
        false;
    companion.rest();
  }
  function theater(index = -1) {
    show = index;
    showTime = t;
    stage.visible = index >= 0 && index < 5;
    craft?.hide();
    festival?.hide();
    bay?.hide();
    keys.clear();
    pointer = drag = null;
    path = [];
    setHover('');
    if (index < 0) {
      player.root.visible = true;
      outside.visible = !room;
      home.root.visible = room;
      sync(state);
    } else {
      if (index >= 5) {
        craft ??= workshop(outside, player);
        craft.show(index - 5);
      } else if (index === 4) {
        bay ??= starBay(stage);
        bay.show();
      } else {
        festival ??= festivalStage(stage);
        festival.show(index, !!state.voyage.away);
      }
      stageLighting();
    }
    resize();
  }
  // Shared outings frame the actual farm, including the current garden and weather.
  // Restore the player's position, camera and pet when the conversation closes.
  let props, outing;
  function meet(i) {
    if (outing) {
      for (const { root, position, yaw } of outing.before) {
        root.position.copy(position);
        root.rotation.y = yaw;
      }
      props.hide();
      outing = null;

      waveUntil = t + 1.2;
      resize();
    }
    if (i == null) return;
    const actors = [guest, player, pip];
    const before = actors.map(({ root }) => ({
      root,
      position: root.position.clone(),
      yaw: root.rotation.y,
    }));
    const poses = [
      [
        [1.06, 0.055, 2.18, 3.14],
        [2.38, 0.055, 2.18, 3.14],
        [0.04, 0.055, 1.78, 1.1],
      ],
      [
        [-1.77, 0.055, 2.25, 1.12],
        [-0.16, 0.055, 2.25, -1.14],
        [-0.88, 0.055, 1.68, 0],
      ],
      [
        [-0.54, 0.01, 4.51, 0.42],
        [0.54, 0.01, 4.51, -0.36],
        [-0.36, -0.023, 5.96, 0.86],
      ],
    ][i];
    poses.forEach(([x, y, z, a], k) => {
      actors[k].root.position.set(x, y, z);
      actors[k].root.rotation.y = a;
    });
    outing = {
      i,
      before,
      since: t,
      center: [V(1.54, 0.55, 1.98), V(-0.96, 0.56, 2.29), V(0, 0.57, 4.7)][i],
    };
    keys.clear();
    path = [];
    pointer = drag = null;
    setHover('');
    props ??= keepsakes(outside);
    props.show(i);
    resize();
  }
  const ring = new T.Mesh(
    new T.RingGeometry(0.32, 0.377, 36),
    new T.MeshBasicMaterial({ color: 0xffffd9, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  const models = new Map(),
    patches = [];
  const rnd = random(14);
  const smoke = Array.from({ length: 5 }, () => {
    const obj = new T.Mesh(
      new T.DodecahedronGeometry(1, 1),
      new T.MeshBasicMaterial({ color: 0xfff2df, transparent: true, depthWrite: false }),
    );
    outside.add(obj);
    return obj;
  });
  const rain = new T.InstancedMesh(
    new T.BoxGeometry(0.014, 0.255, 0.015),
    new T.MeshBasicMaterial({ color: 0xd6f7ff, transparent: true, opacity: 0.47 }),
    290,
  );
  const drops = Array.from({ length: rain.count }, () => [rnd() * 22 - 11, rnd() * 9, rnd() * 22 - 11]);
  const m = new T.Object3D();
  scene.add(rain);
  const rod = group(player.root, 0.1, 0.53, 0.23);
  post(rod, 0x936039, 0, 0.55, 0, 0.045, 1.25);
  post(rod, 0xffad4c, 0, 0.12, 0, 0.073, 0.28);
  batch(rod);
  rod.rotation.x = 1.02;
  const line = new T.Line(
    new T.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0)]),
    new T.LineBasicMaterial({ color: 0xfffbdd }),
  );
  const buoy = group(outside, 0, -0.68, 7.42);
  ball(buoy, 0xff5338, 0, 0, 0, 0.124, 0.142, 0.124);
  post(buoy, 0xffffff, 0, 0.094, 0, 0.17, 0.064);
  batch(buoy);
  outside.add(line);

  const wake = new T.Mesh(
    new T.RingGeometry(0.92, 1, 32),
    new T.MeshBasicMaterial({ color: 0xe7ffff, transparent: true, side: T.DoubleSide }),
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, -0.73, 7.42);
  outside.add(wake);
  const beacon = new T.PointLight(0xffad35, 0, 3.5);
  beacon.position.set(5.1, 1.53, -5.18);
  outside.add(beacon);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width,
    height,
    zoom = 1,
    yaw = 0.32,
    room,
    state,
    palette;
  let path = [],
    arrival,
    gesture = '',
    gestureEnd = 0,
    hook = false,
    t = 0,
    last = 0,
    charmTime = -12;
  let bite = false,
    petting = false;
  let pointer = null,
    drag = null,
    marked = '',
    frameId;
  const keys = new Set();
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio, 3, 3840 / width, Math.sqrt(8300000 / (width * height)));
    if (canvas.width !== Math.floor(width * density) || canvas.height !== Math.floor(height * density)) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
    }
    const ratio = width / height;
    const margin = height < 540 ? 96 : width < 560 ? 148 : 185;
    const expanded = room && state?.decor.sunroom,
      deck = room && state?.decor.deck;
    const stageHead = height <= 480 ? 46 : 63;
    const stageFoot = height <= 480 ? 92 : 142;
    const h =
      show >= 5
        ? Math.max(3.82 / ratio, (2.98 * height) / Math.max(145, height - stageFoot - stageHead - 24)) *
          (reduced.matches ? 1 : 1 + 0.25 * Math.exp(-4 * (t - showTime)))
        : show >= 0
          ? Math.max(
              (show === 4 ? 8.25 : 7.8) / ratio,
              (5.7 * height) / Math.max(180, height - stageFoot - stageHead),
            )
          : outing
            ? Math.max(4.6 / ratio, (3.65 * height) / Math.max(185, height - 166)) *
              (reduced.matches ? 1 : 1 + 0.18 * Math.exp(-5 * (t - outing.since)))
            : onPier
              ? Math.max(
                  14.8 / ratio,
                  (10.4 * height) / Math.max(240, height - (height <= 500 ? 135 : 184)),
                )
              : atlas
                ? Math.max((29 * height) / Math.max(230, height - 140), 52 / ratio)
                : hook
                  ? Math.max(6.55, 6.9 / ratio)
                  : Math.max(
                      ((room ? 7.83 + (deck ? 2.4 : 0) : 10.5) * height) /
                        Math.max(190, height - (editing ? (height < 540 ? 145 : 180) : margin)),
                      (room
                        ? 10.34 + (expanded ? 3.6 : 0) + (deck ? 0.66 : 0)
                        : width <= 520 && height >= 620
                          ? 13.25
                          : 15.6) / ratio,
                    ) / zoom;
    const center =
      show >= 5
        ? V(areas[state.trip.area].x, 0.76, areas[state.trip.area].z + 0.5)
        : show === 4
          ? V(0, -0.4, 0)
          : show >= 0
            ? V(0, 1.32, 0)
            : outing
              ? outing.center
              : onPier
                ? V(0, 0.35, 0)
                : atlas
                  ? V(0, 0, -5.3)
                  : hook
                    ? V(0, 0.04, 5.94)
                    : room
                      ? V(expanded ? 1.8 : 0, 1.16, deck ? 1.4 : 0.2)
                      : focus;
    const elevation =
      show >= 5
        ? 0.42
        : show === 4
          ? 0.84
          : show >= 0
            ? 0.38
            : editing
              ? 0.83
              : outing
                ? [0.77, 0.46, 0.51][outing.i]
                : onPier
                  ? 0.74
                  : atlas
                    ? 1.02
                    : room
                      ? 0.6
                      : 0.7;
    const turn =
      show >= 5
        ? 0.073
        : show === 4
          ? 0
          : show >= 0
            ? 0.16
            : outing
              ? [-3.08, 0.18, 0.28][outing.i]
              : onPier
                ? 0.26
                : atlas
                  ? 0
                  : hook
                    ? 0.57
                    : yaw;
    camera.position.set(Math.sin(turn) * 20, Math.tan(elevation) * 20, Math.cos(turn) * 20).add(center);
    camera.lookAt(center);
    sun.position.copy(center).add(V(-5, 10, 5));
    sun.target.position.copy(center);
    renderer.shadowMap.enabled = !atlas;
    // Keep special scenes centered between their controls.
    const lift =
      show >= 0
        ? (stageFoot - stageHead) / height / 2
        : editing
          ? Math.min(36 / height, 0.085)
          : outing
            ? Math.min(91 / height, 0.2)
            : onPier
              ? (height < 500 ? 12 : 30) / height
              : 0;
    Object.assign(camera, {
      left: (-h * ratio) / 2,
      right: (h * ratio) / 2,
      top: h * (0.5 - lift),
      bottom: -h * (0.5 + lift),
    });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function pan(dt) {
    const p = player.root.position;
    // Hold the frame near each island, then follow continuously across the bridges.
    const x = 17 * Math.sign(p.x) * T.MathUtils.smoothstep(Math.abs(p.x), 4.5, 12.5);
    const z = Math.abs(x) / 8.5;
    const y = T.MathUtils.lerp(z, -12, T.MathUtils.smoothstep(-p.z, 2, 8));
    follow.set(x, 0.17, y);
    const ratio = Math.max(0, Math.min(0.95, (zoom - 1) * 1.2));
    follow.x += (p.x - x) * ratio;
    follow.z += (p.z - y) * ratio;
    if (focus.distanceToSquared(follow) > 0.00001) {
      focus.lerp(follow, reduced.matches ? 1 : 1 - Math.exp(-dt * 12));
      resize();
    }
  }
  function teleport(id) {
    const { x, z } = areas[id];
    keys.clear();
    path = [];
    arrival = null;
    gesture = '';
    pointer = null;
    setHover('');
    player.root.position.copy(id === 'farm' ? V(-0.43, 0, 1.69) : V(x, 0.08, z + 0.38));
    player.root.rotation.y = 0.43;
    focus.set(x, 0.17, z);
    resize();
  }
  function sync(next) {
    const dawn = state && state.day !== next.day;
    const changed = state?.trip.area !== next.trip.area;
    state = next;
    if (changed && width) resize();
    skies.sync(state);
    ferry.sync(state, t);
    pip.root.visible = !onPier && !editing;
    companion.sync(state);
    const current = neighbors[visitorOf(state)];
    if (guest !== current) {
      if (guest) guest.root.visible = false;
      guest = current;
      guest.root.visible = true;
      guest.root.position.set(-3.93, 0.04, 2.23);
      guest.root.rotation.y = 0.62;
      strollStart = t;
      waveUntil = t + 1.8;
    }
    if (onPier) pier.sync(state);
    land.sync(state);
    villageLight.intensity = state.trip.stage >= 3 ? 4 : 0;
    if (room !== state.room || dawn) {
      room = state.room;
      home.root.visible = room;
      outside.visible = !room;
      yaw = 0.32;
      zoom = 1;
      path = [];
      arrival = null;
      gesture = '';
      keys.clear();
      pointer = null;
      setHover('');

      petting = false;
      player.root.position.copy(room ? V(-0.61, 0.07, 0.52) : V(-0.43, 0, 1.69));
      if (!room) teleport(state.trip.area);

      player.root.rotation.y = 0.43;
      companion.reset(state);
      resize();
    }
    if (room) {
      furnishing.sync(state);
      resize();
    }
    home.lamp.visible = state.lamp;
    home.decor.forEach((obj, i) => (obj.visible = i < next.owned));
    doorLight.intensity = state.lamp ? 2.2 : 0.48;
    palette = lights[period(state)];
    const wet = raining(state.day);
    rain.visible = !onPier && !room && wet;
    sun.color.set(palette[0]);
    sun.intensity = palette[1] * (wet ? 0.67 : 1);
    sky.color.set(palette[2]);
    sky.intensity = palette[3] + (room ? 0.19 : 0);
    porch.intensity = period(state) === 3 ? 4 : 0;
    beacon.intensity = period(state) >= 2 ? 2.3 : 0;
    if (show >= 0) stageLighting();
    state.plots.forEach((crop, i) => {
      const key = JSON.stringify(crop);
      if (patches[i]?.name === key) return;
      if (!models.has(key)) models.set(key, bedModel(crop));
      patches[i]?.removeFromParent();
      const patch = models.get(key).clone();
      patch.name = key;
      patch.position.set(beds[i][0], 0, beds[i][1]);
      outside.add(patch);
      patches[i] = patch;
    });
  }
  const ray = new T.Raycaster(),
    ground = new T.Plane(V(0, 1, 0), 0);
  function pick(x, y) {
    ray.setFromCamera({ x: (2 * x) / width - 1, y: 1 - (2 * y) / height }, camera);
    const pt = ray.ray.intersectPlane(ground, V());
    const hit = (obj) => ray.intersectObject(obj, true).length > 0;
    if (atlas) {
      const where = nearest(pt.x, pt.z),
        a = areas[where];
      return ((pt.x - a.x) / 7) ** 2 + ((pt.z - a.z) / 5.4) ** 2 <= 1 ? 'go:' + where : '';
    }
    if (!room && state.trip.area === 'farm' && hit(guest.root)) return 'life:visit';
    if (pip.root.visible && (hit(pip.root) || near('pet', x, y, 18))) return 'pet';
    if (!room && ferry.boat.visible && hit(ferry.boat)) return 'life:trips';
    if (room) {
      for (const [i, photo] of companion.pins) if (hit(photo)) return 'tide:story:' + i;
      if (near('star', x, y, 24)) return 'star';
      if (near('lamp', x, y, 27)) return 'lamp';
      if (near('rest', x, y, 40)) return 'rest';
      if (home.decor.some((o) => o.visible && hit(o))) return 'market';
      return '';
    }
    let nearestNode = null,
      minDistance = Infinity;
    for (const n of spots.values()) {
      if (Math.abs(pt.x - n.x) > 5 || Math.abs(pt.z - n.z) > 6) continue;
      const [hit] = ray.intersectObject(n.object.visible ? n.object : n.spent, true);
      const score = hit?.distance ?? (Math.hypot(pt.x - n.x, pt.z - n.z) < n.radius ? 500 : Infinity);
      if (score < minDistance) {
        minDistance = score;
        nearestNode = n;
      }
    }
    if (nearestNode) return nearestNode.id;
    const plantHit = ray.intersectObjects(patches, true)[0];
    const i = plantHit
      ? patches.indexOf(plantHit.object.parent)
      : beds.findIndex(([a, b]) => Math.abs(pt.x - a) < 0.633 && Math.abs(pt.z - b) < 0.68);
    if (i >= 0) return 'plot' + i;
    if (hit(mail)) return 'mail';
    if (hit(hut)) return 'room';
    if (Math.abs(pt.x) < 0.94 && pt.z > 3.5 && pt.z < 7.7) return 'fish';
    if (usable(pt.x, pt.z)) return { x: pt.x, z: pt.z };
    return '';
  }
  function anchor(key) {
    let v;
    if (key.startsWith('buoy:')) v = bay.point(Number(key.slice(5))).clone();
    else if (key.startsWith('decor:')) v = furnishing.anchor(Number(key.slice(6))).clone();
    else if (key === 'life:visit') v = guest.root.position.clone().add(V(0, 1.6, 0));
    else if (key === 'life:trips') v = V(-2.2, 1.2, 6.1);
    else if (key.startsWith('lot:')) {
      const i = Number(key.slice(4)),
        [x, z] = pier.pads[i];
      v = V(x, 0.13, z + (state.street.lots[i] ? 0.83 : 0));
    } else if (key.startsWith('go:')) {
      const { x, z } = areas[key.slice(3)];
      v = V(x, 0, z);
    } else if (spots.has(key)) {
      const n = spots.get(key);
      v = V(n.x, n.radius + 0.3, n.z);
    } else if (key.startsWith('plot')) {
      const [x, z] = beds[+key.at(-1)];
      v = V(x, 0.31, z);
    } else if (key === 'pet') v = pip.root.position.clone().add(V(0, 0.53, 0));
    else if (key === 'fish') v = V(0, 0.07, 5.32);
    else if (key === 'mail') v = V(-3.38, 1.13, 1.39);
    else if (key === 'room') v = V(-2.42, 1.03, 0.11);
    else if (key === 'star') v = V(0, 2.41, -2.19);
    else if (key === 'lamp') v = V(3.1, 1.63, -1.86);
    else if (key === 'rest') v = V(-2.55, 0.86, -0.68);
    else v = player.root.position.clone().add(V(0, 1.36, 0));
    v.project(camera);
    return [((v.x + 1) * width) / 2, ((1 - v.y) * height) / 2];
  }
  function near(key, x, y, size) {
    const [u, v] = anchor(key);
    return Math.hypot(x - u, y - v) < size;
  }
  function walk(x, z, face, fn) {
    keys.clear();
    path = room || reduced.matches ? [] : route(player.root.position, x, z);
    // Tapping the far row uses the path behind the raised beds.
    arrival = () => {
      if (face) player.root.rotation.y = Math.atan2(face[0] - x, face[1] - z);
      fn?.();
    };
    if (!path.length) {
      if (!room && !usable(x, z)) {
        arrival = null;
        fn?.();
        return;
      }
      player.root.position.set(x, room ? 0.07 : 0, z);
      const callback = arrival;
      arrival = null;
      callback();
    } else if (!fn) arrival = null;
  }
  function approach(target, fn) {
    if (target === 'life:visit') {
      const { x, z } = guest.root.position;
      waveUntil = t + 4;
      walk(x + 0.85, z + 0.29, [x, z], fn);
    } else if (spots.has(target)) {
      const n = spots.get(target);
      walk(...n.stand, [n.x, n.z], fn);
    } else if (target.startsWith('plot')) {
      const i = +target.at(-1),
        [x, z] = beds[i];
      walk(x, i < 3 ? -1.12 : 2.17, [x, z], fn);
    } else if (target === 'fish') walk(0, 5.91, [0, 7.4], fn);
    else if (target === 'pet') {
      const { x, z } = pip.root.position;
      petting = true;
      const side = x < 0.3 && !room ? 1 : -1;
      walk(x + 0.69 * side, z - 0.13, [x, z], () => {
        petting = false;

        fn();
      });
    } else fn();
  }
  function setHover(key) {
    if (key === marked) return;
    marked = key;
    canvas.style.cursor = key ? 'pointer' : 'grab';
    onHover(key);
  }
  const pos = (e) => {
    const b = canvas.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag || hook || show >= 0 || onPier || editing) return;
    canvas.setPointerCapture(e.pointerId);
    const [x, y] = pos(e);
    drag = { x, y, yaw, id: e.pointerId };
    pointer = null;
    setHover('');
  });
  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = pos(e);
    if (!drag) {
      if (e.pointerType === 'mouse') pointer = [x, y];
      return;
    }
    if (!atlas && drag.id === e.pointerId && Math.hypot(x - drag.x, y - drag.y) > 6) {
      drag.moved = true;
      yaw = clamp(drag.yaw + ((drag.x - x) / width) * 1.82, room ? 0.06 : -0.84, room ? 1.14 : 1.16);
      resize();
    }
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = null;
    setHover('');
  });
  canvas.addEventListener('pointercancel', () => {
    drag = null;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (canvas.parentElement.classList.contains('viewOnly')) {
      if (!drag.moved) document.getElementById('restoreHud').click();
      drag = null;
      return;
    }
    const hit = !drag.moved && pick(...pos(e));
    drag = null;
    if (hit && !hook && !arrival) {
      if (typeof hit === 'string') onTarget(hit);
      else walk(hit.x, hit.z);
    }
  });
  function adjust(amount) {
    if (atlas || editing || show >= 0 || onPier) return;
    if (!amount) {
      zoom = 1;
      yaw = 0.32;
    } else zoom = clamp(zoom + amount, 0.77, 1.57);
    resize();
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      adjust(-Math.sign(e.deltaY) * 0.09);
    },
    { passive: false },
  );
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const direction = {
    w: [0, -1],
    a: [-1, 0],
    s: [0, 1],
    d: [1, 0],
    arrowleft: [-1, 0],
    arrowright: [1, 0],
    arrowup: [0, -1],
    arrowdown: [0, 1],
  };
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (
      direction[key] &&
      !onPier &&
      !canvas.parentElement.matches('.viewOnly,.menuOpen,.toolsOpen') &&
      show < 0 &&
      !editing &&
      !e.defaultPrevented &&
      !document.querySelector('dialog[open]') &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !room &&
      !atlas &&
      !hook &&
      !arrival
    ) {
      e.preventDefault();
      keys.add(key);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => {
    keys.clear();
    drag = null;
  });
  function move(dt) {
    const pos = player.root.position;
    if (atlas) return false;
    const speed = state.trip.tools.includes('boots') ? 1.6 : 1;
    let walking = false;
    if (keys.size && !arrival && !hook && !room) {
      path = [];
      const v = V();
      for (const key of keys) {
        const [x, z] = direction[key];
        v.x += x;
        v.z += z;
      }
      v.applyAxisAngle(V(0, 1, 0), yaw)
        .normalize()
        .multiplyScalar(dt * 4.1 * speed);
      if (usable(pos.x + v.x, pos.z)) pos.x += v.x;
      if (usable(pos.x, pos.z + v.z)) pos.z += v.z;
      player.root.rotation.y = Math.atan2(v.x, v.z);
      walking = true;
    } else if (path.length) {
      let travel = dt * 6.6 * speed;
      while (travel > 0 && path.length) {
        const { x, z } = path[0],
          dx = x - pos.x,
          dz = z - pos.z;
        const len = Math.hypot(dx, dz);
        player.root.rotation.y = Math.atan2(dx, dz);
        if (len <= travel) {
          pos.x = x;
          pos.z = z;
          path.shift();
        } else {
          pos.x += (dx * travel) / len;
          pos.z += (dz * travel) / len;
        }
        travel -= len;
      }
      walking = true;
      if (!path.length) {
        const cb = arrival;
        arrival = null;
        cb?.();
      }
    }
    if (!room)
      pos.y =
        pos.z > 3.58 && Math.abs(pos.x) < 0.85 ? Math.max(-0.04, 0.07 - 0.04 * (pos.z - 3.58)) : 0.055;
    return walking;
  }
  function frame(now) {
    frameId = requestAnimationFrame(frame);
    if (!state || document.hidden || !width || now - last < (reduced.matches ? 125 : 31)) return;
    if (!outing && document.querySelector('dialog[open]') && now - last < 105) {
      keys.clear();
      return;
    }
    const dt = Math.min((now - last) * 0.001, 0.1);
    last = now;
    t += dt;
    if (show >= 0) {
      const elapsed = t - showTime;
      if (show >= 5) {
        if (!reduced.matches && elapsed < 1.9) resize();
        craft.animate(elapsed, reduced.matches);
        land.animate(reduced.matches ? 0 : t);
      } else if (show === 4) bay.animate(elapsed, reduced.matches);
      else festival.animate(elapsed, reduced.matches);
      ocean(reduced.matches ? 0 : t, palette[4], false);
      renderer.render(scene, camera);
      if (show === 4) onFrame(anchor);
      return;
    }
    if (room) furnishing.animate(reduced.matches ? 0 : t);
    if (onPier) {
      const time = reduced.matches ? 0 : t;
      pier.animate(time);
      ocean(time, palette[4], false);
      renderer.render(scene, camera);
      onFrame(anchor);
      return;
    }
    if (outing) {
      const elapsed = t - outing.since;
      if (elapsed < 1.4 && !reduced.matches) resize();
      props.animate(reduced.matches ? 1 : elapsed);
      guest.animate(reduced.matches ? 0 : t, false, false, true);
    }
    const moving = !outing && move(dt),
      ambient = reduced.matches ? 0 : t;
    player.animate(
      moving ? t : ambient,
      moving,
      outing ? (outing.i === 0 ? 'pour' : '') : hook ? 'fish' : !moving && t < gestureEnd ? gesture : '',
    );
    if (outing || editing) companion.rest();
    const [running, mood] =
      outing || editing
        ? [false, 'pet']
        : companion.animate(
            t,
            dt,
            state,
            reduced.matches,
            petting || marked === 'pet' || (gesture === 'pet' && t < gestureEnd),
          );
    pip.animate(ambient, running, t < gestureEnd && gesture === 'pet' ? 'pet' : mood);
    if (!outing && !room && !hook && !atlas) {
      pan(dt);
      const p = player.root.position;
      const region = nearest(p.x, p.z);
      if (region !== state.trip.area && !arrival) onTarget('enter:' + region);
    }
    if (!outing && !room && !atlas && state.trip.area === 'farm') {
      const greeting =
        t < waveUntil ||
        marked === 'life:visit' ||
        document.querySelector('dialog[open],#visitor:hover,#visitor:focus-visible');
      const cycle = (t - strollStart) % 18;
      const strolling = !reduced.matches && !greeting && cycle > 6 && cycle < 14;
      if (strolling) {
        const x = -3.93 + 0.93 * Math.sin((Math.PI * (cycle - 6)) / 8);
        guest.root.rotation.y = cycle < 10 ? 1.48 : -1.48;
        guest.root.position.x += clamp(x - guest.root.position.x, -dt * 0.65, dt * 0.65);
      } else guest.root.rotation.y = 0.62;
      guest.animate(ambient, strolling, !reduced.matches && (t < waveUntil || marked === 'life:visit'));
    }
    if (!room) {
      land.animate(ambient);
      skies.animate(ambient);
      ferry.animate(t, reduced.matches);
    }
    if (pointer) {
      const hit = pick(...pointer);
      pointer = null;
      setHover(typeof hit === 'string' ? hit : '');
    }
    ring.visible = marked.startsWith('plot');
    if (ring.visible) {
      const [x, z] = beds[+marked.at(-1)];
      ring.position.set(x, 0.212, z);
    }
    rod.visible = buoy.visible = line.visible = wake.visible = hook;
    if (hook) {
      buoy.position.y = -0.68 + (bite ? 0.095 : 0.041) * Math.cos(ambient * (bite ? 15 : 4));
      const cycle = (ambient * (bite ? 1.68 : 0.84)) % 1;
      wake.scale.setScalar(0.15 + cycle * (bite ? 0.58 : 0.29));
      wake.material.opacity = 0.86 * (1 - cycle);
      const tip = rod.localToWorld(V(0, 1.17, 0));
      const a = line.geometry.attributes.position;
      a.setXYZ(0, ...tip.toArray());
      a.setXYZ(1, ...buoy.position.toArray());
      a.needsUpdate = true;
    }
    const delta = t - charmTime;
    home.pivot.rotation.z = reduced.matches
      ? 0
      : 0.035 * Math.sin(t * 1.55) + 0.7 * Math.exp(-delta * 1.07) * Math.sin(delta * 8);
    ocean(ambient, palette[4], room);
    smoke.forEach((o, i) => {
      const k = (i * 0.2 + ambient * 0.207) % 1;
      o.position.set(-3.57 + 0.85 * k * k, 3.48 + k * 1.41, -1.72 + 0.105 * Math.sin(k * 8));
      o.scale.setScalar(0.085 + k * 0.21);
      o.material.opacity = 0.44 * (1 - k);
    });
    if (rain.visible) {
      drops.forEach(([x, y, z], i) => {
        m.position.set(x, ((y + ambient * 6) % 9) - 0.77, z);
        m.rotation.z = -0.18;
        m.updateMatrix();
        rain.setMatrixAt(i, m.matrix);
      });
      rain.position.set(focus.x, 0, focus.z);
      rain.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
    onFrame(anchor);
  }
  frameId = requestAnimationFrame(frame);
  return {
    sync,
    meet,
    theater,
    celebrate() {
      festival?.celebrate();
    },
    finishCraft() {
      craft?.finish();
    },
    chart(route) {
      bay?.chart(route);
    },
    editRoom(value) {
      editing = value;
      if (value) {
        previousRoom = { zoom, yaw };
        zoom = 1;
        yaw = 0.24;
      } else if (previousRoom) {
        ({ zoom, yaw } = previousRoom);
        previousRoom = null;
      }
      player.root.visible = pip.root.visible = !value;
      player.root.position.set(-0.61, 0.07, 0.52);
      companion.reset(state);
      keys.clear();
      drag = pointer = null;
      setHover('');
      resize();
    },
    anchor,
    approach,
    adjust,
    teleport,
    spots,
    pier(value) {
      if (value && !pier) pier = makePier(market);
      onPier = market.visible = value;
      companion.rest();
      keys.clear();
      path = [];
      drag = pointer = null;
      setHover('');
      outside.visible = !value && !room;
      home.root.visible = !value && room;
      player.root.visible = !value;
      ring.visible = false;
      sync(state);
      resize();
    },
    map(value) {
      atlas = value;
      keys.clear();
      path = [];
      pointer = null;
      setHover('');
      resize();
    },
    action(key) {
      if (key === 'play' || key === 'treat') companion.perform(key);
      if (key === 'chat') waveUntil = t + 2.6;
      gesture = key;
      gestureEnd = t + 1.15;
      if (key === 'star') charmTime = t;
    },
    bite() {
      bite = true;
    },
    fish(value) {
      hook = value;
      bite = false;
      if (!value) player.root.rotation.y = 0.42;
      resize();
    },
    charm: home.draw,
    stop() {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.dispose();
    },
  };
}
