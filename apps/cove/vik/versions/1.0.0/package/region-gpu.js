import * as T from './three.js';

// Stage the actual geometries. Three uploads non-culled attributes before
// testing material visibility, so the normal scene pass needs no extra draws.
export function regionGPU(renderer, camera, scene) {
  const staging = new T.Group();
  const silent = new T.MeshBasicMaterial({ visible: false });
  const linked = new Set(), ready = new WeakSet();
  let target, bytes = 0;
  scene.add(staging);

  function reset() {
    staging.clear();
    bytes = 0;
  }

  function poll(limit) {
    for (const program of linked) {
      if (!program.program) {
        linked.delete(program);
        continue;
      }
      if (!program.isReady()) continue;
      program.getUniforms();
      ready.add(program);
      linked.delete(program);
      if (!--limit) break;
    }
  }

  // Depth shaders use linear output, just like the shadow render target.
  // Keep this tiny target separate from the live canvas and reflection.
  function offscreen(run) {
    target ??= new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
    const previous = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      run();
    } finally {
      renderer.setRenderTarget(previous);
    }
  }

  return {
    clear() {
      reset();
      poll(1);
    },
    cancel: reset,
    get full() {
      return bytes >= 3 * 1024 * 1024;
    },
    upload(geometry) {
      const mesh = new T.Mesh(geometry, silent);
      mesh.frustumCulled = false;
      staging.add(mesh);
      for (const a of Object.values(geometry.attributes)) bytes += a.array?.byteLength ?? 0;
    },
    compile(object) {
      for (const material of renderer.compile(object, camera, scene)) {
        const program = renderer.properties.get(material).currentProgram;
        if (program && !ready.has(program)) linked.add(program);
      }
    },
    compileDepth(mesh) {
      const surface = mesh.material;
      const depth = mesh.customDepthMaterial;
      const { side, map, alphaTest } = depth;
      const fog = scene.fog;
      try {
        // Mirror the PCF shadow pass without changing the live material.
        depth.side = surface.shadowSide ?? [T.BackSide, T.FrontSide, T.DoubleSide][surface.side];
        depth.map = surface.map;
        depth.alphaTest = surface.alphaTest;
        // The shadow pass has no scene fog, even in a misty valley.
        // Fog is part of the program key even for depth-only materials.
        scene.fog = null;
        mesh.material = depth;
        offscreen(() => this.compile(mesh));
      } finally {
        scene.fog = fog;
        mesh.material = surface;
        Object.assign(depth, { side, map, alphaTest });
      }
    },
    // The map pauses the world pass. Upload one bounded batch into the
    // same WebGL context without touching the canvas or the reflection.
    flushPreview() {
      if (staging.children.length) {
        try {
          offscreen(() => renderer.render(staging, camera));
        } finally {
          reset();
        }
      }
      poll(2);
    },
  };
}
