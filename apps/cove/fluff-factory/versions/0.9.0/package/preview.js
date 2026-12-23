import * as T from './three.js';
import { makePattern } from './pattern.js';
import { makeSewn, disposeObject } from './sewn.js';
import { styleCloth } from './pile.js';

const initialYaw = -0.24;

export function previewFill(draft) {
  return draft.stuffing || 75;
}

export function createPreview(canvas) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 20);
  const key = new T.DirectionalLight(0xfff4ea, 2.03);
  key.position.set(-3, 5, 4);
  scene.add(key, new T.HemisphereLight(0xfff8ef, 0xe4baa4, 1.85));
  // The cloth shader compresses fibers at desk height. Keep the whole
  // preview above the desk and aim at the center of the pattern.
  const pose = new T.Object3D();
  pose.position.y = 2;
  camera.position.set(0, 3, 9);
  camera.lookAt(pose.position);
  let renderer,
    toy,
    drag,
    yaw = initialYaw;
  let timer,
    frame,
    pending,
    nextUpdate = 0;
  canvas.dataset.state = 'empty';

  function render() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!toy || !width || !height) return;
    if (!renderer) {
      try {
        renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch {
        // Devices with limited WebGL contexts can still sew on the main stage.
        clear();
        canvas.dataset.state = 'unavailable';
        return;
      }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    }
    const size = renderer.getSize(new T.Vector2());
    if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
    const { pattern, controls } = toy;
    const margin = controls.shag.value ? 0.53 : 0.32;
    const span = Math.max(pattern.width, 2 * pattern.depth * toy.parts[0].scale.z);
    const unit = Math.min(width / (span + margin), height / (pattern.height + margin));
    camera.right = width / (2 * unit);
    camera.left = -camera.right;
    camera.top = height / (2 * unit);
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    toy.turn.rotation.y = yaw;
    renderer.render(scene, camera);
  }
  new ResizeObserver(render).observe(canvas);
  canvas.addEventListener('webglcontextrestored', () => requestAnimationFrame(render));

  function cancel() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    pending = null;
  }
  function clear() {
    cancel();
    nextUpdate = 0;
    yaw = initialYaw;
    drag = null;
    if (toy) {
      scene.remove(toy.root);
      disposeObject(toy.root);
      toy = null;
    }
    if (renderer) {
      renderer.clear();
      renderer.dispose();
      renderer = null;
    }
    canvas.dataset.state = 'empty';
  }

  function refresh(getStrokes, draft, drawing) {
    const strokes = getStrokes();
    if (!strokes.length) return clear();
    let pattern;
    try {
      pattern = makePattern(strokes, { drawing });
    } catch {
      // An unfinished line can be too narrow for the coarse pressure grid.
      if (drawing) return;
      clear();
      canvas.dataset.state = 'invalid';
      return;
    }
    const previous = toy;
    toy = makeSewn(pattern, draft.features, { fibers: drawing ? 16000 : 64000 });
    styleCloth(toy.controls, draft);
    toy.pose(pose, yaw, previewFill(draft));
    if (previous) scene.remove(previous.root);
    scene.add(toy.root);
    canvas.dataset.state = 'ready';
    render();
    // Keep the shader programs referenced until the new mesh has drawn.
    if (previous) disposeObject(previous.root);
  }
  function update(getStrokes, draft, drawing) {
    if (canvas.dataset.state === 'unavailable') return;
    // Keep sampling the latest outline even if pointer events arrive
    // faster than the browser can draw. A pen lift bypasses the throttle.
    const queued = pending && drawing;
    pending = () => refresh(getStrokes, draft, drawing);
    if (queued) return;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    const queue = () => {
      frame = requestAnimationFrame(() => {
        nextUpdate = performance.now() + 95;
        pending();
        pending = null;
      });
    };
    const delay = nextUpdate - performance.now();
    if (drawing && delay > 0) timer = setTimeout(queue, delay);
    else queue();
  }

  canvas.onpointerdown = (e) => {
    if (!toy || drag || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, yaw };
  };
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    yaw = drag.yaw + ((e.clientX - drag.x) * Math.PI * 2) / canvas.clientWidth;
    render();
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        if (drag?.id === e.pointerId) drag = null;
      };
  canvas.ondblclick = () => {
    yaw = initialYaw;
    render();
  };
  return { update, clear };
}
