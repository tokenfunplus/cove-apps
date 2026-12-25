import * as T from './three.js';
import { makeCabinet } from './crane-art.js';
import { makePrize } from './crane-toys.js';
import { CranePhysics } from './crane-physics.js';
import { fitPortrait } from './portraits.js';

function lit() {
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff4ea, 2.05);
  key.position.set(-3, 5, 4);
  scene.add(key, new T.HemisphereLight(0xfff8ef, 0xe4baa4, 1.85));
  return scene;
}
function texture(shadow) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const c = canvas.getContext('2d');
  if (shadow) {
    const ink = c.createRadialGradient(96, 96, 0, 96, 96, 96);
    ink.addColorStop(0, '#371209');
    ink.addColorStop(0.42, '#46130abc');
    ink.addColorStop(1, '#52190000');
    c.fillStyle = ink;
    c.fillRect(0, 0, 192, 192);
  } else {
    c.translate(96, 96);
    c.lineCap = 'round';
    for (const [color, width] of [
      ['#fff9e3', 17],
      ['#e84942', 8],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.arc(0, 0, 64, 0, 2 * Math.PI);
      c.stroke();
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.moveTo(0, 47);
        c.lineTo(0, 83);
        c.rotate(Math.PI / 2);
      }
      c.stroke();
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, width * 0.98, 0, 2 * Math.PI);
      c.fill();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Keep one GPU context for repeat visits, release the entire prize set on exit.
export function craneView(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 48);
  const scene = lit(),
    studio = lit();
  const cabinet = makeCabinet(scene);
  const shadow = texture(true),
    target = texture(false);
  const floor = new T.PlaneGeometry(1, 1);
  const cursor = new T.Mesh(
    floor,
    new T.MeshBasicMaterial({ map: target, transparent: true, depthTest: false, depthWrite: false })
  );
  cursor.rotation.x = -Math.PI / 2;
  cursor.renderOrder = 8;
  cursor.scale.setScalar(0.88);
  const guide = new T.Line(
    new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
    new T.LineDashedMaterial({
      color: 0xfffbdf,
      dashSize: 0.095,
      gapSize: 0.068,
      transparent: true,
      opacity: 0.94,
      depthTest: false,
      depthWrite: false,
    })
  );
  guide.renderOrder = 7;
  scene.add(cursor, guide);
  const models = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0,
    height = 0,
    unit = 1,
    game,
    angle = 0.73,
    elevation = angle;
  const pos = new T.Vector3(),
    ray = new T.Raycaster(),
    sphere = new T.Sphere();

  function miniature(data) {
    if (!models.has(data)) {
      const model = makePrize(data);
      const patch = new T.Mesh(
        floor,
        new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
      );
      patch.rotation.x = -Math.PI / 2;
      models.set(data, { ...model, data, patch });
    }
    return models.get(data);
  }
  function load(toys, event) {
    for (const { root, patch } of models.values()) scene.remove(root, patch);
    const prizes = toys.map(miniature);
    for (const { root, patch } of prizes) {
      scene.add(root, patch);
      root.visible = patch.visible = true;
    }
    game = new CranePhysics(prizes, event);
    game.angle = angle;
    return game;
  }
  // Reuse the already-built cloth and pins for the load tray and the win card.
  function portrait(toy) {
    const model = miniature(toy);
    if (model.image) return model.image;
    const { root } = model;
    const parent = root.parent,
      visible = root.visible;
    const headshot = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 25);
    headshot.position.set(0, 0.85, 9);
    headshot.lookAt(0, 0, 0);
    headshot.updateMatrixWorld();
    const target = new T.WebGLRenderTarget(420, 420, { colorSpace: T.SRGBColorSpace });
    const c = document.createElement('canvas');
    c.width = c.height = 420;
    const ctx = c.getContext('2d');
    const image = ctx.createImageData(420, 420);
    try {
      studio.add(root);
      root.visible = true;
      model.printing.value = true;
      model.pose({ p: new T.Vector3(), v: new T.Vector3(), q: new T.Quaternion() });
      root.updateMatrixWorld(true);
      fitPortrait(headshot, root, false);
      renderer.setRenderTarget(target);
      renderer.render(studio, headshot);
      renderer.readRenderTargetPixels(target, 0, 0, 420, 420, new Uint8Array(image.data.buffer));
      ctx.putImageData(image, 0, 0);
      const flip = c.cloneNode(false),
        out = flip.getContext('2d');
      out.translate(0, 420);
      out.scale(1, -1);
      out.drawImage(c, 0, 0);
      model.image = flip.toDataURL();
      return model.image;
    } finally {
      model.printing.value = false;
      root.visible = visible;
      root.removeFromParent();
      parent?.add(root);
      renderer.setRenderTarget(null);
      target.dispose();
    }
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(1350000 / (width * height))));
    renderer.setSize(width, height, false);
  }
  function render(dt) {
    if (!width || !height || !game) return;
    angle = T.MathUtils.lerp(angle, elevation, reduced.matches ? 1 : 1 - Math.exp(-dt * 10));
    if (Math.abs(angle - elevation) < 0.002) angle = elevation;
    game.angle = angle;
    const sin = Math.sin(angle),
      cos = Math.cos(angle);
    const span = 7.48 * cos + 6.05 * sin;
    unit = Math.min(width / 8.95, height / (span + 0.15));
    camera.left = -width / (2 * unit);
    camera.right = -camera.left;
    camera.top = height / (2 * unit);
    camera.bottom = -camera.top;
    camera.position.set(0, 2.95 + 15 * sin, 15 * cos);
    camera.lookAt(0, 2.95, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    cabinet.update(game);
    let surface = 0.035;
    for (const b of game.bodies) {
      const { root, patch, pose } = b.model;
      root.visible = patch.visible = !b.won;
      if (b.won) continue;
      pose(b);
      const clearance = Math.max(0, b.bottom);
      patch.visible = b.p.x > -1.7 || b.p.z < 0.5;
      patch.position.set(b.p.x, 0.022, b.p.z);
      patch.scale.set(2.45 + 0.13 * clearance, 2.24 + 0.13 * clearance, 1);
      patch.material.opacity = 0.54 / (1 + clearance * 2.1);
      for (const { at, r } of b.balls) {
        const span = r * r - (game.x - at.x) ** 2 - (game.z - at.z) ** 2;
        if (span >= 0) surface = Math.max(surface, at.y + Math.sqrt(span) + 0.065);
      }
    }
    const aiming = game.phase === 'aim' || game.phase === 'miss';
    guide.visible = cursor.visible = aiming;
    if (aiming) {
      guide.material.color.setHex(game.swinging ? 0xffac32 : 0xfffbdf);
      cursor.position.set(game.x, surface, game.z);
      const attr = guide.geometry.attributes.position;
      attr.setXYZ(0, game.x, game.y - 0.07, game.z);
      attr.setXYZ(1, game.x, surface, game.z);
      attr.needsUpdate = true;
      guide.frustumCulled = false;
      guide.computeLineDistances();
    }
    renderer.render(scene, camera);
  }
  function point(x, y) {
    const rect = canvas.getBoundingClientRect();
    const u = ((x - rect.left) / rect.width) * 2 - 1,
      v = 1 - ((y - rect.top) / rect.height) * 2;
    ray.setFromCamera({ x: u, y: v }, camera);
    let plane = 0.45,
      d = Infinity;
    for (const b of game.bodies) {
      if (b.won) continue;
      for (const { at, r } of b.balls) {
        if (
          ray.ray.intersectSphere(sphere.set(at, r + 0.035), pos) &&
          pos.distanceToSquared(camera.position) < d
        ) {
          plane = b.p.y;
          d = pos.distanceToSquared(camera.position);
        }
      }
    }
    const wx = (u * width) / (2 * unit),
      wz = ((plane - 2.95) * Math.cos(angle) - (v * height) / (2 * unit)) / Math.sin(angle);
    return { x: wx, z: wz };
  }
  return {
    load,
    resize,
    render,
    portrait,
    point,
    get moving() {
      return elevation !== angle;
    },
    get unit() {
      return unit;
    },
    get sin() {
      return Math.sin(angle);
    },
    look(top) {
      elevation = top ? 1.24 : 0.73;
      if (!game) angle = elevation;
    },
    clear() {
      for (const model of models.values()) {
        scene.remove(model.patch);
        model.patch.material.dispose();
        model.dispose();
      }
      models.clear();
      game = null;
      renderer.clear();
      renderer.renderLists.dispose();
    },
  };
}
