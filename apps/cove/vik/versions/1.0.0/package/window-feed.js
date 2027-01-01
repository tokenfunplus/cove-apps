import { stairs } from './cabin-stairs.js';
import * as T from './three.js';
import { casements, exteriorEye, plot } from './cabin-views.js';

const { min, max, sin, cos, floor, ceil, sqrt } = Math;
const up = new T.Vector3(0, 1, 0);

// All the windows are views from the same eye. Project the exterior once
// and sample it in screen space, even if two walls are in view together.
export function windowFeed(height) {
  const target = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace });
  const frame = new T.Matrix4(),
    frustum = new T.Frustum(),
    point = new T.Vector3();
  const rotation = new T.Quaternion(),
    origin = new T.Vector3(),
    size = new T.Vector2();
  let last, site, openings, altitude;

  function prepare(house) {
    last = house;
    site = plot(house);
    altitude = height(site.x, site.z);
    openings = casements(house).map((p) => {
      const corners = [];
      for (const h of [-0.5, 0.5])
        for (const v of [-0.5, 0.5]) {
          corners.push(new T.Vector3(p.x + h * p.w * cos(p.yaw), p.y + v * p.h, p.z - h * p.w * sin(p.yaw)));
        }
      return { corners, bounds: new T.Box3().setFromPoints(corners) };
    });
  }

  // Rasterize only the portion of the landscape exposed by the glass.
  // A pane crossing the near plane can span the entire view.
  function visible(camera, r) {
    let l = 1,
      b = 1,
      t = -1,
      right = -1;
    frame.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(frame);
    for (const { corners, bounds } of openings) {
      if (
        (bounds.min.y > stairs.height && r.y === 0) ||
        (bounds.max.y < stairs.height && r.y >= stairs.height)
      )
        continue;
      if (!frustum.intersectsBox(bounds)) continue;
      for (const c of corners) {
        point.copy(c).applyMatrix4(frame);
        if (point.z > 1 || point.z < -1) {
          target.scissor.set(0, 0, target.width, target.height);
          return true;
        }
        l = min(l, point.x);
        b = min(b, point.y);
        right = max(right, point.x);
        t = max(t, point.y);
      }
    }
    if (l >= right || b >= t) return false;
    const w = target.width,
      h = target.height;
    const x = max(0, floor(((l + 1) * w) / 2) - 2),
      y = max(0, floor(((b + 1) * h) / 2) - 2);
    target.scissor.set(
      x,
      y,
      min(w, ceil(((right + 1) * w) / 2) + 2) - x,
      min(h, ceil(((t + 1) * h) / 2) + 2) - y,
    );
    return true;
  }

  function render(renderer, camera, house, r, draw) {
    if (house !== last) prepare(house);
    renderer.getDrawingBufferSize(size);
    const scale = min(1, sqrt(1250000 / (size.x * size.y)));
    target.setSize(max(1, floor(size.x * scale)), max(1, floor(size.y * scale)));
    target.scissorTest = true;
    if (!visible(camera, r)) return;
    origin.copy(camera.position);
    rotation.copy(camera.quaternion);
    exteriorEye(camera.position, origin, site, altitude);
    camera.quaternion.setFromAxisAngle(up, site.yaw).multiply(rotation);
    camera.updateMatrixWorld();
    try {
      draw(target);
    } finally {
      renderer.setRenderTarget(null);
      camera.position.copy(origin);
      camera.quaternion.copy(rotation);
      camera.updateMatrixWorld();
    }
  }
  return { texture: target.texture, render };
}
