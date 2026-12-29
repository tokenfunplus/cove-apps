import { clouds as makeVolumes } from './cloudbank.js';
import { ridge } from './ridge.js';
import { ease } from './passage.js';
import { makeLand, sequence } from './terrain.js';
import { add, cabinet, halo } from './case.js';

const T = window.THREE;
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(n, a));
const { cos, sin, PI, exp } = Math;
const unit = (t) => t - Math.floor(t);
const V = T.Vector3;
const sides = ['west', 'east'];

export function makeWorld(canvas, invalidate) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(18, 1, 0.12, 110);
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const compact = (navigator.hardwareConcurrency || 8) <= 4 || renderer.capabilities.maxTextureSize < 8192;
  const time = { value: 0 },
    wet = { value: new T.Vector2() },
    frame = cabinet(scene, { time, wet });
  const lamp = new T.DirectionalLight(0xffdaa0, 3.76);
  lamp.position.set(-7, 5.5, -1.72);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  Object.assign(lamp.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 23 });
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.016;
  const fill = new T.DirectionalLight(0xfff1db, 0.73);
  fill.position.set(2, 5, 6);
  const skyLight = new T.HemisphereLight(0xfffaff, 0x9ec2f9, 1.21);
  scene.add(lamp, skyLight, fill);
  const dots = halo(),
    tex = new T.TextureLoader();
  const maps = [0, 1, 2, 3].map((i) => {
    const t = tex.load('assets/puffs' + i + '.webp', invalidate);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  });
  function sprite(map, color, order) {
    const s = new T.Sprite(new T.SpriteMaterial({ map, color, depthWrite: false }));
    s.renderOrder = order;
    scene.add(s);
    return s;
  }
  const volumes = makeVolumes(scene, invalidate);
  const drawRidge = ridge(scene, maps, sprite, dots);
  const clouds = [0, 1].map((i) => [0, 1, 2, 3].map((j) => sprite(maps[j], 0xffffff, 4 + j)));
  const mist = [0, 1].map((i) => Array.from({ length: 9 }, () => sprite(dots, 0xe4f6ff, 8)));
  // When the screen stays dry, the show goes on.
  const film = tex.load('assets/pip1.webp', invalidate);
  film.colorSpace = T.SRGBColorSpace;
  const screen = add(
    scene,
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ color: 0xffefaf }),
    -2.78,
    1,
    1.059,
    1.015,
    0.568,
    1,
  );
  const actor = add(
    scene,
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: film, transparent: true, depthWrite: false }),
    -2.78,
    1,
    1.07,
    0.46,
    0.49,
    1,
  );
  actor.renderOrder = 2;
  const lantern = add(
    scene,
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: dots,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      color: 0xffb83e,
    }),
    -2.67,
    2,
    1.02,
    1.68,
    1.68,
    1,
  );
  const r = sequence(3127);
  const points = Array.from({ length: 450 }, () => [r(), r(), r(), r()]);
  const rain = [0, 1].map(() => {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(points.length * 6), 3));
    let lines = new T.LineSegments(
      geo,
      new T.LineBasicMaterial({ color: 0xc5eeff, transparent: true, opacity: 0.62, depthWrite: false }),
    );
    lines.renderOrder = 7;
    lines.frustumCulled = false;
    let flakes = new T.Points(
      geo,
      new T.PointsMaterial({
        map: dots,
        size: 0.157,
        color: 0xffffff,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      }),
    );
    flakes.frustumCulled = false;
    flakes.renderOrder = 8;
    scene.add(lines, flakes);
    return { lines, flakes, geo };
  });
  const arrows = [];
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 5; i++) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(new Float32Array(22 * 3), 3));
      const line = new T.Line(
        geo,
        new T.LineBasicMaterial({ transparent: true, color: 0xffffec, opacity: 0.85, depthWrite: false }),
      );
      line.frustumCulled = false;
      line.renderOrder = 12;
      scene.add(line);
      arrows.push(line);
    }
  }
  const trail = new T.Line(
    new T.BufferGeometry(),
    new T.LineDashedMaterial({
      color: 0xffe2a2,
      transparent: true,
      opacity: 0.9,
      dashSize: 0.115,
      gapSize: 0.095,
      depthTest: false,
    }),
  );
  trail.renderOrder = 25;
  scene.add(trail);
  const bead = new T.SphereGeometry(1, 32, 22);
  const vertices = bead.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i),
      r = 1 - 0.34 * y - 0.14 * Math.max(0, y);
    vertices.setXYZ(i, vertices.getX(i) * r, y + 0.32 * Math.pow(Math.max(0, y), 4), vertices.getZ(i) * r);
  }
  bead.computeVertexNormals();
  const drop = add(
    scene,
    bead,
    new T.MeshPhongMaterial({
      color: 0x49d9ff,
      specular: 0xffffff,
      shininess: 30,
      depthTest: false,
      transparent: true,
    }),
    0,
    0,
    0,
    0.142,
    0.185,
    0.142,
  );
  const aura = sprite(dots, 0x69eeff, 24);
  aura.scale.setScalar(1.09);
  drop.renderOrder = 26;
  const shine = sprite(dots, 0xffffff, 27);
  shine.scale.setScalar(0.152);
  shine.material.depthTest = false;
  let yaw = 0.264,
    pitch = 0.276,
    zoom = 1,
    prev = '',
    land,
    oldPath,
    offset,
    drag = false;
  function home() {
    yaw = 0.264;
    pitch = 0.276;
    zoom = 1;
    invalidate();
  }
  function rotate(dx, dy) {
    yaw -= dx;
    pitch = clamp(pitch + dy, 0.04, 1.18);
    invalidate();
  }
  function scale(delta) {
    zoom = clamp(zoom + delta, 0.69, 2.26);
    invalidate();
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || canvas.closest('[data-mode=drop]')) return;
    canvas.setPointerCapture(e.pointerId);
    drag = true;
    offset = [e.clientX, e.clientY];
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    rotate((e.clientX - offset[0]) * 0.008, (e.clientY - offset[1]) * 0.006);
    offset = [e.clientX, e.clientY];
  });
  canvas.addEventListener('lostpointercapture', () => (drag = false));
  canvas.addEventListener('dblclick', () => {
    if (!canvas.closest('[data-mode=drop]')) home();
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (document.activeElement !== canvas || canvas.closest('[data-mode=drop]') || e.ctrlKey || e.metaKey)
        return;
      e.preventDefault();
      scale(clamp(-e.deltaY * 0.0026, -0.18, 0.18));
    },
    { passive: false },
  );
  canvas.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key.startsWith('Arrow')) {
      rotate(
        key === 'ArrowRight' ? 0.16 : key === 'ArrowLeft' ? -0.16 : 0,
        key === 'ArrowUp' ? 0.09 : key === 'ArrowDown' ? -0.09 : 0,
      );
    } else if (key === 'Home') home();
    else if (key === '+' || key === '=') scale(0.1);
    else if (key === '-') scale(-0.1);
    else return;
    e.preventDefault();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  });
  const tracker = new T.Vector3();
  function project(x, y, z) {
    tracker.set(x, y, z).project(cam);
    return [(tracker.x + 1) * 50, (1 - tracker.y) * 50];
  }
  let pose, transition;
  function render({ c, result, t, progress, ride, site, recorded, flow, smooth }) {
    time.value = t;
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(devicePixelRatio, 3, Math.sqrt((compact ? 540000 : 3200000) / (w * h)));
    if (w < 1 || h < 1) return;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d))
      renderer.setSize(Math.round(w * d), Math.round(h * d), false);
    const id = c.habitat + '-' + c.height;
    if (id !== prev) {
      if (land) {
        scene.remove(land.g);
        land.release();
      }
      land = makeLand(c, wet);
      prev = id;
      scene.add(land.g);
      renderer.shadowMap.needsUpdate = true;
    }
    const on = clamp((progress - 0.14) * 3.4),
      fall = clamp((progress - 0.38) * 3);
    const bot = 3.36 + (c.height - 100) * 0.00121 - (flow ? 0.19 : 0);
    if (flow) wet.value.set(flow.sides[0].shade, flow.sides[1].shade);
    else wet.value.set(result.west.cloud * 0.01 * on, result.east.cloud * 0.01 * on);
    const visual = volumes(c, result, t, on, bot, flow, compact ? 16 : w < 480 || drag ? 22 : 34);
    if (canvas.dataset.cloud !== visual) canvas.dataset.cloud = visual;
    drawRidge(c, site ? null : flow, t, w < 480, visual === 'volume');
    if (land.g.userData.wind) land.g.userData.wind.rotation.y = c.wind === 1 ? 0 : Math.PI;
    lamp.intensity = [3.76, 1.84, 2.94, 3.25][c.habitat];
    lamp.color.setHex([0xffdaa0, 0xffbd81, 0xffce9c, 0xffeed0][c.habitat]);
    skyLight.color.setHex([0xf1f6ff, 0x91c2ff, 0xb7d3ff, 0xd4fdff][c.habitat]);
    frame(t, c, land.g.userData.shore);
    actor.visible = screen.visible =
      c.habitat === 0 && !(result.west.rain || result.west.snow) && (!flow || flow.sides[0].remnant < 0.44);
    if (screen.visible) {
      screen.position.y = land.y(-2.78, 1) + 0.43;
      screen.material.color.setHex(recorded ? 0xffe5a8 : 0xffedc9);
      actor.position.y = screen.position.y + 0.023 * cos(t * 4);
      actor.position.x = -2.78 + 0.22 * cos(t * 1.53);
    }
    lantern.visible = c.habitat === 1;
    lantern.position.y = land.y(-2.67, 0.71) + 1.68;
    lantern.material.opacity = 0.7 + 0.3 * cos(t * 2.4);
    const wind = c.wind;
    for (let i = 0; i < 2; i++) {
      const state = result[sides[i]],
        sign = i ? 1 : -1,
        cover = state.cloud * 0.01,
        side = flow?.sides[i],
        rainFall = side?.fall ?? fall,
        remnant = side?.remnant ?? 0;
      for (let j = 0; j < 4; j++) {
        const cloud = clouds[i][j],
          f = side ? Math.max(side.cover, remnant) : cover * on;
        cloud.visible = f > 0.001 && visual !== 'volume';
        if (!cloud.visible) continue;
        const drift = side
          ? remnant > side.cover
            ? 0.69 * (1 - flow.linger)
            : -0.32 * (1 - ease(0.85, 2.7, flow.time))
          : 0;
        const x = sign * ([2.05, 2.61, 1.84, 3.54][j] + drift) + 0.22 * sin(t * 0.38 + j);
        const width = [3.58, 4.24, 4.65, 2.48][j] * (0.41 + 0.59 * Math.sqrt(f));
        const height = [2.41, 2.07, 1.65, 1.37][j] * (0.35 + 0.65 * f);
        cloud.position.set(
          x,
          bot + height * 0.39 + 0.093 * cos(t * 0.46 + j) + [0.12, 0.09, -0.08, -0.09][j],
          [-1.21, 0.06, 1.13, 0.99][j],
        );
        cloud.scale.set(width, height, 1);
        const density = side
          ? remnant > side.cover
            ? flow.linger * clamp(remnant * 4)
            : clamp(cover * 2.75) * ease(0, 1, side.cover / Math.max(0.01, cover))
          : clamp(f * 2.75);
        cloud.material.opacity = density * (j === 3 ? 0.88 : 0.99);
      }
      mist[i].forEach((m, j) => {
        m.visible = state.fog > 0;
        m.position.set(
          sign * (2.42 + 1.31 * cos(j * 4 + t * 0.19)),
          0.64 + 0.24 * sin(j * 7 + t * 0.3),
          1.36 * sin(j * 2) + 1,
        );
        m.scale.set(5.9, 1.24 + state.fog * 0.013, 1);
        m.material.opacity = 0.81 * state.fog * 0.01 * on;
      });
      const { geo, lines, flakes } = rain[i],
        snow = state.snow > 0;
      lines.visible = state.rain > 0 && rainFall > 0;
      flakes.visible = snow && rainFall > 0;
      if (!lines.visible && !flakes.visible) continue;
      const n = Math.floor((90 + Math.min(360, (state.rain + state.snow) * (side ? 112 : 78))) * rainFall);
      lines.material.opacity = site ? 0.54 : side ? 0.76 : 0.62;
      const buf = geo.attributes.position;
      const depth = side?.depth ?? 1;
      const mobile = side && i === flow.front ? 1 - ease(1.06, 1.85, flow.time) : 0;
      const cloudBase = mobile ? bot + (flow.lead.y - 0.58 - bot) * mobile : bot;
      const origin = mobile ? Math.abs(flow.lead.x) * mobile + 2.61 * (1 - mobile) : 2.61;
      let count = 0;
      for (let k = 0; k < n; k++) {
        const [a, b, p, s] = points[k];
        const f = unit(p + t * (0.73 + 0.28 * s) * (snow ? 0.25 : 1));
        if (side && f > depth * (0.75 + 0.25 * s) + 0.25 * depth * depth) continue;
        const x =
          sign * (origin + (a - 0.5) * (2.72 - 1.3 * mobile)) +
          wind * (f - 0.5) * c.speed * 0.054 +
          (snow ? 0.13 * sin(t + k) : 0);
        const y = cloudBase + 0.18 - f * (cloudBase - 0.17),
          z = b * 3.14 - 1.03;
        buf.setXYZ(2 * count, x, y, z);
        buf.setXYZ(
          2 * count + 1,
          x + wind * 0.0027 * c.speed,
          y - (snow ? 0.018 : (side ? 0.195 : 0.14) + s * 0.17),
          z,
        );
        count++;
      }
      geo.setDrawRange(0, count * 2);
      buf.needsUpdate = true;
    }
    for (let i = 0; i < arrows.length; i++) {
      const a = arrows[i],
        j = i % 3;
      a.visible = ride === null && !flow && !site;
      if (!a.visible) continue;
      let f = unit(i * 0.2 + t * (0.077 + c.speed * 0.018) + j * 0.055);
      const pos = a.geometry.attributes.position;
      const x = (f - 0.5) * 9.26;
      const y = (q) =>
        1.18 + j * 0.371 + (0.55 + c.height / 202) * exp(-((q - 0.15) ** 2) * 0.266) + 0.09 * sin(q * 2 + j);
      a.material.opacity =
        clamp(Math.min(f, 1 - f) * 8) * (0.85 - 0.13 * j) * (Math.floor(i / 3) % 2 ? 0.84 : 1);
      const z = 2.46 - j * 0.59;
      for (let k = 0; k < 19; k++) {
        let q = x + (k - 18) * 0.048;
        pos.setXYZ(k, q * wind, y(q), z);
      }
      for (let k = 19; k <= 21; k++) {
        let q = x - (k === 20 ? 0 : 0.106);
        pos.setXYZ(k, q * wind, y(q) + (k - 20) * 0.091, z);
      }
      pos.needsUpdate = true;
    }
    const close = ride !== null;
    drop.visible = aura.visible = trail.visible = shine.visible = close;
    const center = new V(0, 2.22, 0);
    let phi = Math.max(0.05, pitch - 0.03),
      rot = yaw,
      magnify = zoom;
    if (flow && !site) {
      // A near-frontal first view keeps both slopes legible. User rotation
      // and zoom still operate around this view.
      rot -= 0.037;
      phi = Math.max(0.04, phi - 0.065);
    }
    if (site && !close) {
      center.set(site === 'west' ? -2.6 : 2.6, 1.05, 0.72);
      magnify = zoom * 2.65;
    }
    if (close) {
      const front = wind === 1 ? result.west : result.east;
      const wetDay = front.rain + front.snow > 0;
      const waypoints = [
        [-4.18, 0.07, 2.29],
        [-4.04, 1.36, 1.99],
        [-3.63, 2.13, 1.71],
        [-2.96, bot - 0.14, 1.45],
        [-2.51, bot + 0.45, 1],
        ...(wetDay
          ? [
              [-2.43, bot * 0.6, 1.12],
              [-2.54, 0.61, 1.56],
              [-2.63, 0.41, 1.93],
              [-2.76, 0.06, 2.61],
            ]
          : [
              [-0.16, Math.max(bot + 0.47, c.height / 160 + 0.68), 0.91],
              [2, 3.24, 1.32],
              [3.41, 2.43, 1.42],
              [4.64, 2.03, 1.11],
            ]),
      ].map(([x, y, z]) => new V(x * wind, y, z));
      const code = [wind, bot, wetDay].join();
      if (oldPath?.code !== code) {
        const path = new T.CatmullRomCurve3(waypoints);
        trail.geometry.dispose();
        trail.geometry = new T.BufferGeometry().setFromPoints(path.getPoints(96));
        trail.computeLineDistances();
        oldPath = { path, code };
      }
      let v = oldPath.path.getPoint(clamp(ride));
      drop.position.copy(v);
      aura.position.copy(v);
      shine.position.copy(v).add(new V(-0.05, 0.076, 0.12));
      center.lerp(v, 0.77);
      rot = 0.054 + 0.23 * cos(ride * 5);
      phi = 0.147 + sin(PI * ride) * 0.17;
      magnify = 2.13;
    }
    cam.aspect = w / h;
    // Fit the actual corners in perspective. The rim and pedestal remain
    // inside the viewport even across the long diagonal of an orbit.
    const tangent = Math.tan((PI * cam.fov) / 360);
    let fit = 0;
    for (const x of [-5.27, 5.27])
      for (const y of [-1.48, 6.42])
        for (const z of [-3.86, 3.92]) {
          const ground = x * sin(rot) + z * cos(rot);
          const a = x * cos(rot) - z * sin(rot);
          const b = (y - 2.22) * cos(phi) - ground * sin(phi);
          const along = (y - 2.22) * sin(phi) + ground * cos(phi);
          fit = Math.max(fit, along + Math.max(Math.abs(a) / cam.aspect, Math.abs(b)) / tangent);
        }
    let reach = (site || close ? Math.max(4.91, 6.48 / cam.aspect) / tangent + 2.42 : fit * 1.029) / magnify;
    const shot = close ? 'ride' : site || 'wide';
    if (smooth && pose && pose.shot !== shot) transition = { ...pose, since: t };
    if (!smooth || drag || t - transition?.since > 0.54) transition = null;
    if (transition) {
      const f = 1 - ease(0, 0.54, t - transition.since);
      center.lerp(transition.center, f);
      phi += (transition.phi - phi) * f;
      rot += Math.atan2(sin(transition.rot - rot), cos(transition.rot - rot)) * f;
      reach += (transition.reach - reach) * f;
    }
    pose = { center, rot, phi, reach, shot };
    cam.position
      .set(sin(rot) * cos(phi), sin(phi), cos(rot) * cos(phi))
      .multiplyScalar(reach)
      .add(center);
    cam.lookAt(center);
    cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    return { west: project(-2.64, 0.98, 1.88), east: project(2.69, 1.03, 1.88) };
  }
  return { render, scale, home, rotate };
}
