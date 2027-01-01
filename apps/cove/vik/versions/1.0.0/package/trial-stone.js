import * as T from './three.js';
import { cel } from './cel.js';
export const { sin, cos, PI } = Math;
export const tau = 2 * PI;
const geo = {
  slab: new T.BoxGeometry(),
  drum: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new T.CylinderGeometry(0.04, 0.52, 1, 8),
  orb: new T.SphereGeometry(0.5, 14, 10),
  rock: new T.DodecahedronGeometry(0.55),
  cut: new T.OctahedronGeometry(0.5),
  hoop: new T.TorusGeometry(0.48, 0.022, 6, 56),
  bell: new T.CylinderGeometry(0.32, 0.53, 1, 12),
};
function stoneMaterials() {
  return {
    solid: cel(new T.MeshLambertMaterial({ flatShading: true })),
    bright: new T.MeshBasicMaterial(),
  };
}
const standard = stoneMaterials();

// Open a soft-edged sightline through the foreground architecture. A single
// lintel can span the entire courtyard, so clip fragments, not whole instances.
// The floors, reflection camera and shadow pass retain the original silhouette.
export function monumentMaterials() {
  const palette = stoneMaterials();
  const eye = { value: new T.Vector3() };
  const sight = { value: new T.Vector4(0, 0, 0, 0) };
  for (const paint of [palette.solid, palette.bright]) {
    const compile = paint.onBeforeCompile;
    const key = paint.customProgramCacheKey();
    paint.customProgramCacheKey = () => key + '|shrine-view';
    paint.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.shrineEye = eye;
      shader.uniforms.shrineSight = sight;
      shader.vertexShader =
        'uniform vec3 shrineEye; varying vec4 shrineStone;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          #ifdef USE_INSTANCING
            vec4 blockPosition = instanceMatrix * vec4(transformed, 1.);
            vec3 toStone = (modelMatrix * blockPosition).xyz - cameraPosition;
            shrineStone = vec4(toStone, distance(cameraPosition, shrineEye) < .03 ? blockPosition.y : 0.);
          #else
            shrineStone = vec4(0.);
          #endif`,
        );
      shader.fragmentShader =
        'uniform vec4 shrineSight; varying vec4 shrineStone;\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          if (shrineStone.w > .17 && shrineSight.w > 0.) {
            float along = dot(shrineStone.xyz, shrineSight.xyz);
            if (along < shrineSight.w + .32) {
              float side = length(shrineStone.xyz - along * shrineSight.xyz);
              float radius = clamp(1.38 + .38 * along, 1.38, 3.6);
              float edge = max(side - radius, along - shrineSight.w + .12);
              float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005838))));
              if (grain >= smoothstep(0., .44, edge)) discard;
            }
          }`,
        );
    };
  }
  const axis = new T.Vector3();
  palette.update = (p) => {
    sight.value.w = 0;
    if (!p.camera || p.room) return;
    eye.value.copy(p.camera.position);
    axis.set(p.x, p.y + 1.24 + (p.mount || 0) * 0.64, p.z).sub(eye.value);
    const length = axis.length();
    if (length > 0.01) sight.value.set(axis.x / length, axis.y / length, axis.z / length, length);
  };
  return palette;
}
export function piece(parent, kind, x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0, lit = false) {
  const mesh = new T.Mesh(
    geo[kind],
    lit ? new T.MeshBasicMaterial({ color }) : cel(new T.MeshLambertMaterial({ color, flatShading: true })),
  );
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.rotation.set(rx, ry, rz, 'YXZ');
  mesh.layers.enable(1);
  mesh.receiveShadow = mesh.castShadow = !lit;
  parent.add(mesh);
  return mesh;
}
// Bake repeated inlays, beams and stones into a small number of batches.
export function masonry(parent, { solid, bright } = standard) {
  const sets = new Map(),
    t = new T.Object3D();
  function put(kind, x, y, z, w, h, d, pigment, rz = 0, ry = 0, rx = 0, lit = false) {
    const key = kind + Number(lit);
    if (!sets.has(key)) sets.set(key, { kind, lit, rows: [] });
    t.position.set(x, y, z);
    t.scale.set(w, h, d);
    t.rotation.set(rx, ry, rz, 'YXZ');
    t.updateMatrix();
    sets.get(key).rows.push([t.matrix.clone(), new T.Color(pigment)]);
  }
  function bar(x, y, z, ex, ey, ez, r, col, lit = false) {
    const a = ex - x,
      b = ey - y,
      c = ez - z,
      h = Math.hypot(a, b, c);
    if (h < 0.0001) return;
    put(
      'drum',
      x + a * 0.5,
      y + b * 0.5,
      z + c * 0.5,
      r,
      h,
      r,
      col,
      -Math.acos(b / h),
      Math.atan2(-c, a),
      0,
      lit,
    );
  }
  function end() {
    for (const { kind, lit, rows } of sets.values()) {
      const m = new T.InstancedMesh(geo[kind], lit ? bright : solid, rows.length);
      rows.forEach(([matrix, color], i) => {
        m.setMatrixAt(i, matrix);
        m.setColorAt(i, color);
      });
      m.layers.enable(1);
      m.castShadow = m.receiveShadow = !lit;
      parent.add(m);
    }
    sets.clear();
  }
  return { put, bar, end };
}
