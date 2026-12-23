import * as T from './three.js';
import { makeBunny } from './bunny.js';
import { makeSewn, disposeObject } from './sewn.js';
import { Motion } from './motion.js';
import { DropTest } from './slip.js';
import { drawDesk } from './desk.js';
import { drawMat } from './mat.js';
import { styleCloth } from './pile.js';
import { createPortraits, fitPortrait } from './portraits.js';
import { createLife } from './life.js';

function shadowTexture() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const g = tile.getContext('2d');
  const ink = g.createRadialGradient(64, 64, 3, 64, 64, 64);
  ink.addColorStop(0, '#25150d');
  ink.addColorStop(0.4, '#25150dae');
  ink.addColorStop(0.7, '#311a142e');
  ink.addColorStop(1, '#40271c00');
  g.fillStyle = ink;
  g.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(tile);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function litScene() {
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff4ea, 2.03);
  key.position.set(-3, 5, 4);
  scene.add(key, new T.HemisphereLight(0xfff8ef, 0xe4baa4, 1.85));
  return scene;
}

export function createStage(elements, onImpact = () => {}) {
  const { canvas, desk, mat, frame } = elements;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = litScene();
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
  let toy = makeBunny();
  let life = createLife(toy);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let live = false,
    idleFrame,
    animate = false,
    bathing = false;
  let motion = new Motion();
  scene.add(toy.root);
  const map = shadowTexture();
  const shadows = Array.from({ length: 4 }, () => {
    const patch = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
      })
    );
    patch.rotation.x = -Math.PI / 2;
    scene.add(patch);
    return patch;
  });
  const ray = new T.Raycaster();
  const ndc = new T.Vector2();
  const forward = new T.Vector3();
  const plane = new T.Plane();
  const world = new T.Vector3();
  const normal = new T.Vector3();
  const aim = new T.Vector3(0, 1.45, 0);
  const clamp = T.MathUtils.clamp;
  let yaw = -0.14,
    elevation = 0.237,
    zoom = 1,
    unit = 1,
    floorX = 0,
    floorY = 0;
  let width, height;
  let requested = 0,
    last = 0,
    force = 0,
    fill = 70,
    targetFill = 70;
  let stroke,
    pressed = null,
    touchdown = false,
    inspection;
  let retreat = 1;
  const goalOffset = new T.Vector3();
  const hitNormal = new T.Vector3();
  function followJump(dt) {
    // Keep both ears in frame when tossing. Anchor the view to the floor.
    // While held, let the pointer drive the grip without moving the table.
    const target = motion.grabbing ? 1 : 1 / (1 + Math.max(0, motion.height) * 0.27);
    if (retreat === target) return;
    retreat = T.MathUtils.lerp(retreat, target, 1 - Math.exp(-dt * 15));
    if (Math.abs(retreat - target) < 0.0005) retreat = target;
    const size = unit * retreat;
    camera.left = -floorX / size;
    camera.right = (width - floorX) / size;
    camera.top = floorY / size - 1.48;
    camera.bottom = (floorY - height) / size - 1.48;
    camera.updateProjectionMatrix();
    mat.style.transform = 'scale(' + retreat + ')';
  }
  let u = toy.controls;

  function schedule() {
    if (!requested && !document.hidden) requested = requestAnimationFrame(tick);
  }

  function positionView(redraw = true) {
    const box = frame.getBoundingClientRect();
    unit = Math.max(1, Math.min(box.width / 4.35, box.height / (bathing ? 4.64 : 4.3))) * zoom;
    floorX = box.x + box.width * 0.5;
    const center = box.y + box.height * 0.5;
    floorY = center + 1.48 * unit;
    aim.y = 1.48 / Math.cos(elevation);
    camera.position.set(0, aim.y + 12 * Math.sin(elevation), 12 * Math.cos(elevation));
    camera.lookAt(aim);
    camera.left = -floorX / unit;
    camera.right = (width - floorX) / unit;
    camera.top = center / unit;
    camera.bottom = (center - height) / unit;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    camera.getWorldDirection(forward);
    motion.setBounds(Math.min(0.88, Math.max(0.08, (box.width / unit) * 0.5 - 1.44)), motion.base + 1.13);
    mat.style.transformOrigin = floorX + 'px ' + floorY + 'px';
    if (redraw) drawMat(mat, floorX, floorY, unit);
    frame.style.setProperty('--unit', unit + 'px');
    if (bathing) document.getElementById('bathRoom').style.setProperty('--unit', unit + 'px');
    schedule();
  }

  function resize() {
    const changed = width !== canvas.clientWidth || height !== canvas.clientHeight;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    if (!changed) return positionView();
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(3300000 / (width * height))));
    renderer.setSize(width, height, false);
    drawDesk(desk);
    positionView();
  }

  function draw(now = performance.now(), still = false) {
    toy.pose(motion, yaw, fill);
    animate = life.apply(now, motion, live && !inspection && !still, reduced.matches);
    toy.root.updateMatrixWorld(true);
    if (pressed) u.touch.value.copy(pressed.local).applyMatrix4(pressed.part.matrixWorld);
    const air = Math.max(0, motion.height);
    const x = motion.position.x,
      z = motion.position.z;
    shadows.forEach((shadow, i) => {
      if (toy.shape) {
        const { width, feet } = toy.shape;
        const foot = i >= 2 ? feet[i - 2] : null;
        shadow.visible = i < 2 || !!foot;
        if (!shadow.visible) return;
        shadow.position.set(foot ? foot.x : 0, foot ? foot.y : 0, 0);
        toy.turn.localToWorld(shadow.position);
        const clearance = foot ? Math.max(0, shadow.position.y) : air;
        shadow.position.y = 0.003;
        shadow.rotation.set(-Math.PI * 0.5, yaw, 0, 'YXZ');
        const depth = toy.parts[0].scale.z;
        shadow.scale.set(
          foot ? foot.width : width * (i ? 1.56 : 1.12) + 0.34,
          (foot ? 1.16 : i ? 3.34 : 2.38) * depth + 0.68,
          1
        );
        shadow.material.opacity = (foot ? 0.8 : i ? 0.22 : 0.46) / (1 + clearance * (foot ? 16 : 4));
        return;
      }
      shadow.visible = true;
      shadow.rotation.set(-Math.PI * 0.5, 0, 0);
      if (i < 2) {
        shadow.position.set(x + (i ? 0.23 : 0), 0.003, z);
        shadow.scale.set(i ? 3.82 : 2.8, i ? 3.17 : 2.23, 1);
        shadow.material.opacity = (i ? 0.31 : 0.65) / (1 + air * 3);
      } else {
        shadow.position.set((i === 2 ? -1 : 1) * (0.535 + 0.075 * motion.puff), -1.55, 0.479);
        toy.turn.localToWorld(shadow.position);
        const clearance = Math.max(0, shadow.position.y);
        shadow.position.y = 0.008;
        shadow.scale.set(1.22, 1.45, 1);
        shadow.material.opacity = 0.77 / (1 + clearance * 14);
      }
    });
    if (bathing) for (const shadow of shadows) shadow.visible = false;
    if (still && bathing) fitPortrait(camera, toy.root, u.shag.value > 0);
    renderer.render(scene, camera);
  }
  function tick(now) {
    requested = 0;
    clearTimeout(idleFrame);
    if (document.hidden) return;
    const dt = now - last > 95 ? 1 / 60 : Math.min(0.052, (now - last) * 0.001);
    last = now;
    const moving = motion.step(dt, fill, yaw, inspection?.test);
    if (inspection && (inspection.test.finished || !moving)) {
      inspection.complete(inspection.test);
      inspection = null;
    }
    if (motion.height > 0.16) touchdown = true;
    if (touchdown && motion.height <= 0 && !motion.grabbing) {
      touchdown = false;
      onImpact();
    }
    followJump(dt);
    u.shift.value.lerp(goalOffset, 1 - Math.exp(-dt * (force ? 28 : 12)));
    if (u.shift.value.distanceToSquared(goalOffset) < 1e-6) u.shift.value.copy(goalOffset);
    u.pressure.value = T.MathUtils.lerp(u.pressure.value, force, 1 - Math.exp(-dt * (force ? 29 : 10)));
    fill = T.MathUtils.lerp(fill, targetFill, 1 - Math.exp(-dt * 16));
    if (Math.abs(fill - targetFill) < 0.04) fill = targetFill;
    if (Math.abs(u.pressure.value - force) < 0.0003) {
      u.pressure.value = force;
      if (!force) pressed = null;
    }
    if (u.airPower.value) {
      u.airTime.value = now * 0.001;
      u.airPower.value *= Math.exp(-dt * 5);
      if (u.airPower.value < 0.025) u.airPower.value = 0;
    }
    draw(now);
    if (
      animate ||
      u.airPower.value ||
      moving ||
      fill !== targetFill ||
      u.pressure.value !== force ||
      (!motion.grabbing && retreat !== 1) ||
      !u.shift.value.equals(goalOffset)
    )
      schedule();
    else if (live && !reduced.matches) idleFrame = setTimeout(schedule, 215);
  }
  function pick(x, y) {
    ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(toy.parts, false)[0];
  }
  function press(hit, strength) {
    pressed = { part: hit.object, local: hit.object.worldToLocal(hit.point.clone()) };
    hitNormal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
    u.push.value.copy(forward).multiplyScalar(0.48).addScaledVector(hitNormal, -0.57);
    u.shift.value.setScalar(0);
    const softness = 1 - (fill - 25) / 75;
    force = strength * (0.127 + 0.222 * softness);
    schedule();
  }
  function comb(hit, prev) {
    const part = hit.object;
    const local = part.worldToLocal(hit.point.clone());
    if (prev?.part === part) {
      normal.copy(hit.face.normal);
      part.userData.nap.paint(hit.uv, prev.local, local, normal, part.userData.radius);
    }
    stroke = { part, local };
    press(hit, 0.19);
  }

  function start(x, y, tool) {
    const hit = pick(x, y);
    if (!hit && tool === 'brush') return 'brush';
    if (tool === 'rotate' || !hit) return 'rotate';
    if (tool === 'lift' || (tool === 'poke' && hit.object.userData.ear !== undefined)) {
      motion.grab(hit.point, hit.object.userData.ear ?? -1, yaw);
      plane.setFromNormalAndCoplanarPoint(forward, hit.point);
      schedule();
      return 'lift';
    }
    if (tool === 'brush') comb(hit);
    else {
      press(hit, 1);
      pressed.x = x;
      pressed.y = y;
    }
    return tool;
  }

  function move(x, y, dx, dy, tool) {
    let contact = 0;
    if (tool === 'rotate') {
      yaw += dx * 0.012;
      elevation = clamp(elevation + dy * 0.003, 0.075, 0.52);
      if (dy) positionView(false);
    } else if (tool === 'lift') {
      ray.setFromCamera(ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      if (ray.ray.intersectPlane(plane, world)) motion.drag(world);
    } else if (tool === 'poke' && pressed) {
      const scale = unit * retreat;
      goalOffset
        .set((x - pressed.x) / scale, (pressed.y - y) / scale, 0)
        .clampLength(0, 0.28)
        .multiplyScalar(0.87)
        .applyQuaternion(camera.quaternion);
    } else {
      const steps = Math.min(10, Math.ceil(Math.hypot(dx, dy) / 7));
      for (let step = 1; step <= steps; step++) {
        const f = 1 - step / steps;
        const hit = pick(x - dx * f, y - dy * f);
        if (!hit) {
          force = 0;
          stroke = null;
          continue;
        }
        comb(hit, stroke);
        contact += 1 / steps;
      }
    }
    schedule();
    return contact;
  }
  function release() {
    // A quick tap can begin and end between consecutive animation frames.
    if (pressed && force > 0.09) u.pressure.value = Math.max(u.pressure.value, force * 0.88);
    motion.release();
    force = 0;
    goalOffset.setScalar(0);
    stroke = null;
    schedule();
  }

  function reset() {
    release();
    toy.resetNap();
    yaw = toy.shape ? -0.18 : -0.14;
    zoom = 1;
    elevation = toy.shape ? 0.145 : 0.237;
    touchdown = false;
    motion.reset();
    retreat = 1;
    mat.style.transform = '';
    positionView();
  }

  function mount(pattern, settings) {
    const previous = toy;
    toy = pattern ? makeSewn(pattern, settings.features) : makeBunny();
    life = createLife(toy);
    scene.remove(previous.root);
    disposeObject(previous.root);
    motion = new Motion(toy.shape);
    pressed = stroke = inspection = null;
    scene.add(toy.root);
    u = toy.controls;
    fill = settings.stuffing;
    style(settings);
    reset();
  }

  function orient(mode) {
    yaw = mode === 'face' ? 0 : mode === 'stuff' ? -0.31 : -0.18;
    elevation = mode === 'face' ? 0.065 : 0.155;
    positionView();
  }
  function pin(x, y) {
    const hit = pick(x, y);
    if (!hit || !toy.shape) return null;
    const p = hit.object.worldToLocal(hit.point.clone());
    return p.z > 0 && toy.pattern.surface(p.x, p.y) ? { x: p.x, y: p.y } : null;
  }

  function markers() {
    return toy.attachments.map((obj) => {
      if (!obj.visible) return null;
      const p = obj.getWorldPosition(new T.Vector3()).project(camera);
      return { x: (1 + p.x) * width * 0.5, y: (1 - p.y) * height * 0.5, unit };
    });
  }

  function style(settings) {
    targetFill = settings.stuffing;
    styleCloth(u, settings);
    schedule();
  }
  function scale(amount) {
    zoom = clamp(zoom * amount, 0.77, 1.72);
    positionView();
  }
  let priorView;
  function bath(open) {
    if (open === bathing) return;
    bathing = open;
    release();
    motion.reset();
    retreat = 1;
    touchdown = false;
    mat.style.transform = '';
    if (open) {
      priorView = { yaw, elevation, zoom };
      yaw = -0.09;
      elevation = 0.115;
      zoom = 1;
    } else {
      finishWash('dry');
      ({ yaw, elevation, zoom } = priorView);
    }
    positionView();
    draw();
  }
  function finishWash(tool) {
    for (const part of toy.parts) part.userData.nap.finishWash(tool);
    u.airPower.value = 0;
    schedule();
  }
  function wash(x, y, tool) {
    const hit = pick(x, y);
    if (!hit) {
      release();
      return false;
    }
    if (tool === 'brush') comb(hit, stroke);
    else {
      const { nap, radius } = hit.object.userData;
      nap.wash(hit.uv, radius, tool);
      if (tool === 'dry') {
        u.airAt.value.copy(hit.point);
        u.airDir.value.set(-0.79, -0.62, 0).applyQuaternion(camera.quaternion);
        u.airPower.value = reduced.matches ? 0.32 : 1;
      }
      press(hit, tool === 'soap' ? 0.48 : 0.1);
    }
    return true;
  }
  function snapshot(cutout = false) {
    const card = document.createElement('canvas');
    const size = 5.3 + Math.max(0, motion.height) * 1.8;
    card.width = card.height = cutout ? 896 : 1280;
    const g = card.getContext('2d');
    const original = [camera.left, camera.right, camera.top, camera.bottom];
    const pixelRatio = renderer.getPixelRatio();
    const background = document.createElement('canvas');
    // The photo has its own square framing even in a narrow side panel.
    background.style.cssText = 'position:fixed;left:-1800px;top:0;width:1280px;height:1280px';
    try {
      if (!cutout) {
        document.body.append(background);
        drawDesk(background);
        const cover = 1280 * 1.5;
        g.drawImage(background, (1280 - cover) / 2, (1280 - cover) / 2, cover, cover);
        const fabric = background.cloneNode(false);
        document.body.append(fabric);
        try {
          drawMat(fabric, 640, 640 + (1.48 * 1280) / size, 1280 / size);
          g.drawImage(fabric, 0, 0, 1280, 1280);
        } finally {
          fabric.remove();
        }
      }
      renderer.setPixelRatio(1);
      renderer.setSize(card.width, card.height, false);
      if (!cutout) {
        camera.left = camera.bottom = -size / 2;
        camera.right = camera.top = size / 2;
        camera.updateProjectionMatrix();
      }
      draw(performance.now(), true);
      g.drawImage(canvas, 0, 0);
    } finally {
      background.remove();
      [camera.left, camera.right, camera.top, camera.bottom] = original;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      draw();
    }
    return card;
  }

  new ResizeObserver(resize).observe(frame);
  document.addEventListener('visibilitychange', schedule);
  resize();
  return {
    bath,
    wash,
    finishWash,
    // Keep an accessible brush path on the widest fabric patch, even on a
    // skinny or off-centre drawing where the screen centre misses the toy.
    washPath(t) {
      const p = new T.Vector3();
      if (toy.shape) {
        const { anchor, radius, surface } = toy.pattern;
        p.x = anchor[0] + 0.55 * radius * Math.sin(t * 2);
        p.y = anchor[1] + 0.6 * radius * Math.cos(t);
        p.z = surface(p.x, p.y)?.z || 0;
        toy.parts[0].localToWorld(p);
      } else {
        p.set(0.5 * Math.sin(t * 2), 0.2 + 0.56 * Math.cos(t), 0.74);
        toy.turn.localToWorld(p);
      }
      p.project(camera);
      return [(1 + p.x) * width * 0.5, (1 - p.y) * height * 0.5];
    },
    get unit() {
      return unit;
    },
    get center() {
      return { x: floorX, y: floorY - 1.48 * unit };
    },
    live(enabled) {
      if (live === enabled) return;
      live = enabled;
      schedule();
    },
    react(kind, persona) {
      life.react(kind, persona, performance.now());
      schedule();
    },
    look(x, y) {
      if (!live || reduced.matches) return;
      life.look(
        clamp((x - floorX) / (unit * 1.6), -1, 1),
        clamp((floorY - unit * 1.9 - y) / (unit * 1.6), -1, 1)
      );
    },
    style,
    mount,
    orient,
    pin,
    markers,
    dress(items) {
      toy.dress(items);
      schedule();
    },
    start,
    move,
    release,
    reset,
    scale,
    snapshot,
    portraits(settings, size) {
      return createPortraits(renderer, litScene(), settings, size);
    },
    rotate(delta) {
      yaw += delta;
      schedule();
    },
    drop(complete) {
      // Use a consistent starting pose, preserving coat, color and comb marks.
      motion.reset();
      fill = targetFill;
      zoom = 1;
      positionView();
      inspection = { test: new DropTest(), complete };
      motion.drop();
      schedule();
    },
    cancelTest() {
      inspection = null;
    },
    hit: (x, y) => pick(x, y)?.object.name,
  };
}
