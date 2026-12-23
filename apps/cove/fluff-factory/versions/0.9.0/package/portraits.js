import * as T from './three.js';
import { makeBunny } from './bunny.js';
import { Motion } from './motion.js';
import { makePattern } from './pattern.js';
import { styleCloth } from './pile.js';
import { makeSewn, disposeObject } from './sewn.js';

// Fit the posed shell and every visible pin, including oversized accessories.
// Fibers use a shared ribbon geometry, so reserve their length separately.
export function fitPortrait(camera, root, fluffy) {
  root.updateMatrixWorld(true);
  const bounds = new T.Box3();
  const view = new T.Matrix4();
  const p = new T.Vector3();
  root.traverseVisible((obj) => {
    if (!obj.isMesh || obj.geometry.isInstancedBufferGeometry) return;
    view.multiplyMatrices(camera.matrixWorldInverse, obj.matrixWorld);
    const position = obj.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      bounds.expandByPoint(p.fromBufferAttribute(position, i).applyMatrix4(view));
    }
  });
  const { x, y } = bounds.getCenter(p);
  const span = bounds.getSize(p);
  const half = Math.max(span.x, span.y) / 2 + (fluffy ? 0.28 : 0.14);
  camera.left = x - half;
  camera.right = x + half;
  camera.bottom = y - half;
  camera.top = y + half;
  camera.updateProjectionMatrix();
}

// The litter shares one offscreen shell, texture and camera. The pose,
// grooming and fabric of the active toy remain untouched.
export function createPortraits(renderer, scene, settings, size) {
  const toy = settings.strokes
    ? makeSewn(makePattern(settings.strokes), [], { fibers: size < 600 ? 84000 : undefined })
    : makeBunny();
  toy.root.traverse((obj) => {
    if (obj.material?.isShaderMaterial) obj.material.defines.PORTRAIT = 1;
  });
  scene.add(toy.root);
  const pose = new Motion(toy.shape);
  // Clear the strip where fibers flatten against the tabletop.
  pose.position.y += 0.5;
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  camera.position.set(0, 3.1, 10);
  camera.lookAt(0, 2, 0);
  camera.updateMatrixWorld();

  // Supersampling keeps individual strands sharp at the transparent edge.
  const resolution = Math.ceil(size * (size < 600 ? 2 : 1.5));
  const target = new T.WebGLRenderTarget(resolution, resolution, { colorSpace: T.SRGBColorSpace });
  const scratch = document.createElement('canvas');
  scratch.width = scratch.height = resolution;
  const surface = scratch.getContext('2d');
  const image = surface.createImageData(resolution, resolution);
  const bytes = new Uint8Array(image.data.buffer);

  function draw(next) {
    styleCloth(toy.controls, next);
    toy.dress?.(next.features || []);
    toy.pose(pose, -0.14, next.stuffing);
    fitPortrait(camera, toy.root, next.fluffy);
    const original = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, resolution, resolution, bytes);
    } finally {
      renderer.setRenderTarget(original);
    }
    surface.putImageData(image, 0, 0);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    // WebGL readback starts at the bottom left.
    ctx.setTransform(1, 0, 0, -1, 0, size);
    ctx.drawImage(scratch, 0, 0, size, size);
    ctx.resetTransform();
    return canvas;
  }

  return {
    draw,
    dispose() {
      target.dispose();
      scene.remove(toy.root);
      disposeObject(toy.root);
      scratch.width = scratch.height = 0;
    },
  };
}
