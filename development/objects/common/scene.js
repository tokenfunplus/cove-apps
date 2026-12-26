const T = THREE,
  PI = Math.PI,
  TAU = 2 * PI,
  V = (...v) => new T.Vector3(...v),
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function random(seed = 31) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function mat(color, props) {
  return new T.MeshStandardMaterial({ color, ...props });
}
function mesh(parent, geo, material, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function tube(parent, points, r, material) {
  return mesh(
    parent,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((v) => V(...v))),
      Math.max(16, points.length * 3),
      r,
      12,
      false,
    ),
    material,
  );
}
function tex(c, repeat = false) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
function contact(parent, w, d, y, opacity = 0.45, x = 0, z = 0) {
  const texture = tex(
    drawCanvas(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#24190eff");
      g.addColorStop(0.44, "#24190e99");
      g.addColorStop(0.82, "#24190e14");
      g.addColorStop(1, "#24190e00");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  );
  let m = mesh(
    parent,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map: texture, transparent: true, opacity, depthWrite: false }),
    x,
    y,
    z,
  );
  m.rotation.x = -PI / 2;
  return m;
}
function clearGroup(g) {
  let geometries = new Set(),
    materials = new Set();
  g.traverse((m) => {
    if (m.geometry) geometries.add(m.geometry);
    if (m.material) for (let a of [].concat(m.material)) materials.add(a);
  });
  g.clear();
  geometries.forEach((g) => g.dispose());
  for (let m of materials) {
    for (let t of Object.values(m)) if (t?.isTexture && !t.userData.retain) t.dispose();
    m.dispose();
  }
}
function studio(container, options = {}) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 8000),
    root = group(scene),
    canvas = renderer.domElement;
  container.prepend(canvas);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const sky = tex(
    drawCanvas(1024, 512, (c, w, h) => {
      let g = c.createLinearGradient(0, 0, 0, h);
      ["#fffafa", "#cbc5bf", "#726959", "#f8eee5"].forEach((v, i) => g.addColorStop(i / 3, v));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let x of [32, 330, 590, 800]) {
        c.fillStyle = "#25282b";
        c.fillRect(x - 40, 150, 130, 185);
        c.fillStyle = "#fff";
        c.fillRect(x, 114, 40, 174);
        c.fillRect(x + 44, 114, 10, 174);
      }
    }),
  );
  sky.mapping = T.EquirectangularReflectionMapping;
  scene.environment = sky;
  scene.environmentIntensity = options.env ?? 0.67;
  const hemi = new T.HemisphereLight(0xfff9ed, 0xe0c7b9, options.hemi ?? 1.03);
  scene.add(hemi);
  function light(x, y, z, intensity, color) {
    let l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  let key = light(-4, 6, 5, options.key ?? 2.02, 0xfff8ef),
    rim = light(4, 4, -5, options.rim ?? 1.6, 0xf3f8ff);
  let view = {
    root,
    scene,
    camera,
    renderer,
    canvas,
    key,
    rim,
    hemi,
    yaw: options.yaw ?? 0.45,
    pitch: options.pitch ?? 0.28,
    zoom: 1,
    target: V(),
    w: 5,
    h: 5,
    paint,
    size,
  };
  function paint() {
    let ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight),
      h = Math.max(view.h, view.w / ratio) / 2 / view.zoom;
    view.beforePaint?.(2 * h);
    Object.assign(camera, { left: -ratio * h, right: ratio * h, top: h, bottom: -h });
    let { yaw: a, pitch: b } = view;
    camera.position
      .set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
      .multiplyScalar(3200)
      .add(view.target);
    camera.lookAt(view.target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    view.onPaint?.();
  }
  function size() {
    if (!container.clientWidth) return;
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    paint();
  }
  view.observer = new ResizeObserver(size);
  view.observer.observe(container);
  view.orbit = (fn) => {
    canvas.onpointerdown = (e) => {
      if (e.button || !e.isPrimary) return;
      let x = e.clientX,
        y = e.clientY,
        a = view.yaw,
        b = view.pitch;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      canvas.onpointermove = (m) => {
        view.yaw = a - (m.clientX - x) * 0.009;
        view.pitch = clamp(b + (m.clientY - y) * 0.008, 0.03, 1.52);
        paint();
      };
      canvas.onlostpointercapture = (ev) => {
        canvas.onpointermove = null;
        canvas.style.cursor = "grab";
        if (Math.hypot(ev.clientX - x, ev.clientY - y) < 5) fn?.(e);
      };
    };
    canvas.style.cursor = "grab";
  };
  return view;
}
function project(view, point) {
  let p = point.clone().project(view.camera);
  return [((p.x + 1) / 2) * view.canvas.clientWidth, ((1 - p.y) / 2) * view.canvas.clientHeight];
}
function tween(duration, fn) {
  return new Promise((done) => {
    let start = performance.now();
    function frame(t) {
      let k = reduced ? 1 : clamp((t - start) / duration, 0, 1);
      fn(k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  });
}
function box(g, material, x, y, z, w, h, d, r = 0, detail = 10) {
  let geo = new T.BoxGeometry(w, h, d, ...(r ? [detail, 10, 10] : [1, 1, 1]));
  if (r) {
    let p = geo.attributes.position,
      n = geo.attributes.normal;
    r = Math.min(r, w * 0.499, h * 0.499, d * 0.499);
    let bound = V(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < p.count; i++) {
      let v = V().fromBufferAttribute(p, i),
        b = v.clone().clamp(bound.clone().negate(), bound),
        a = v.sub(b).normalize();
      b.addScaledVector(a, r);
      p.setXYZ(i, b.x, b.y, b.z);
      n.setXYZ(i, a.x, a.y, a.z);
    }
  }
  return mesh(g, geo, material, x, y, z);
}
// Linear HDR softboxes create distinct specular bands without baking them into surface maps.
function softboxes(v, warm = false) {
  const w = 512,
    h = 256,
    f = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        b = y / h;
      let z = 0.035 + 0.35 * Math.max(0, (b - 0.4) * 1.75);
      for (let [cx, cy, dx, dy, power] of [
        [0.15, 0.59, 0.051, 0.1, 2],
        [0.176, 0.59, 0.009, 0.1, 3],
        [0.355, 0.62, 0.014, 0.128, 5],
        [0.592, 0.69, 0.09, 0.02, 3],
        [0.73, 0.62, 0.051, 0.102, 4],
        [0.791, 0.62, 0.006, 0.106, 3],
        [0.936, 0.55, 0.024, 0.067, 1.7],
        [0.36, 0.87, 0.45, 0.023, 1.6],
      ]) {
        let d = Math.max(Math.abs(u - cx) / dx, Math.abs(b - cy) / dy);
        if (d <= 1) z += power * (1 - 0.22 * d);
      }
      f.set([z * (warm ? 1.045 : 0.95), z, z * (warm ? 0.885 : 1.09), 1], (y * w + x) * 4);
    }
  const env = new T.DataTexture(f, w, h, T.RGBAFormat, T.FloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  v.scene.environment?.dispose();
  v.scene.environment = env;
}
function opticalZoom(v, reset = () => {}) {
  const c = v.canvas;
  c.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      v.zoom = clamp(v.zoom * Math.exp(-e.deltaY * 0.008), 0.68, 2.35);
      v.paint();
      reset();
    },
    { passive: false },
  );
  c.addEventListener("dblclick", () => {
    v.zoom = v.zoom > 1 ? 1 : 1.42;
    v.paint();
    reset();
  });
  c.tabIndex = 0;
  c.setAttribute("aria-label", "3D view. Arrow keys to orbit, plus and minus to zoom, zero to fit.");
  c.addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") v.yaw += e.key === "ArrowRight" ? 0.15 : -0.15;
      else v.pitch = clamp(v.pitch + (e.key === "ArrowUp" ? 0.1 : -0.1), 0, 1.52);
    } else if (["+", "=", "-", "0"].includes(e.key))
      v.zoom = e.key === "0" ? 1 : clamp(v.zoom * (e.key === "-" ? 0.9 : 1.1), 0.68, 2.35);
    else return;
    v.paint();
    reset();
  });
}
function shadows(v, radius, centerY = 0, bias = 0.1) {
  v.renderer.shadowMap.enabled = true;
  v.renderer.shadowMap.type = T.PCFSoftShadowMap;
  const key = v.key;
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.00018;
  key.shadow.normalBias = bias;
  key.position.normalize().multiplyScalar(radius * 4);
  key.target.position.y = centerY;
  v.scene.add(key.target);
  Object.assign(key.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: radius * 0.2,
    far: radius * 8,
  });
  key.shadow.camera.updateProjectionMatrix();
}
