function District() {
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 80),
    scene = new T.Scene(),
    ray = new T.Raycaster(),
    V = (...v) => new T.Vector3(...v);
  let aspect = 1,
    street,
    mode = -1,
    motion = 0,
    lean = 0,
    zoom = 1,
    drag,
    shops = new Map(),
    blocks = [],
    rain,
    skyMaterial,
    walk = 0;
  const renderer = stage(camera, (w, h) => {
    aspect = camera.aspect = w / h;
  });
  const dom = renderer.domElement,
    ambient = new T.HemisphereLight(0xffedcf, 0x9a8993, 1),
    key = new T.DirectionalLight(0xffedd4, 1.3),
    rim = new T.DirectionalLight(0xfda97a, 0.9);
  key.position.set(4, 8, 6);
  rim.position.set(-6, 5, -6);
  scene.add(ambient, key, rim);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  key.castShadow = true;
  Object.assign(key.shadow.camera, { top: 7, bottom: -5, left: -8, right: 8, near: 0.1, far: 33 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.009;
  key.shadow.bias = -0.00035;
  const background = new T.Mesh(
    new T.PlaneGeometry(72, 38),
    (skyMaterial = new T.MeshBasicMaterial({ fog: false })),
  );
  background.position.set(-7, 3, -14);
  scene.add(background);
  const random = rng(23);
  function sky(day, rainy) {
    return new T.CanvasTexture(
      drawCanvas(1536, 880, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, 0, 620);
        const palette = seasons[mode];
        [0, 0.61, 0.9, 1].forEach((stop, i) => grad.addColorStop(stop, palette[i]));
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
        // Warm haze at dusk over the last row of roofs. A cool wash
        // separates the background blocks from the active street.
        const halo = g.createRadialGradient(780, 438, 7, 780, 438, 273);
        halo.addColorStop(
          0,
          day
            ? "#fffbc09e"
            : rainy
              ? "#99b2d453"
              : mode === 5
                ? "#c7677866"
                : mode === 4
                  ? "#f9bfc166"
                  : "#ffa75f98",
        );
        halo.addColorStop(1, "#ffa75f00");
        g.fillStyle = halo;
        g.fillRect(0, 0, w, h);
        if (!day && !rainy)
          for (let i = 0; i < 550; i++) {
            g.fillStyle = "rgba(255,253,225," + random() * 0.8 + ")";
            g.fillRect(random() * w, random() * 460, 1.25, 1.25);
          }
        for (let j = 0; j < 3; j++)
          for (let x = 0; x < w;) {
            let width = 19 + random() * 56,
              y = 420 + random() * 117 + j * 44;
            g.fillStyle = (day ? ["#c6c7c4", "#8e9ead", "#7d8390"] : ["#555172", "#333654", "#232c41"])[j];
            g.fillRect(x, y, width, h);
            g.fillRect(x + 6, y - 7, width * 0.46, 16);
            for (let i = 5; i < width - 5; i += 9)
              for (let r = y + 6; r < 690; r += 12) {
                g.fillStyle = day ? "#55566f47" : random() > 0.68 ? "#ffce8b91" : "#33375071";
                g.fillRect(x + i, r, 4, 7);
              }
            x += width + 1;
          }
        const band = g.createLinearGradient(0, 340, 0, 580);
        band.addColorStop(0, "#d5bcc100");
        band.addColorStop(1, day ? "#f3d58355" : "#49397044");
        g.fillStyle = band;
        g.fillRect(0, 340, w, 310);
      }),
    );
  }
  const drizzle = new T.BufferGeometry(),
    drops = [];
  for (let i = 0; i < 740; i++) {
    let x = random() * 21 - 11,
      z = random() * 10 - 4,
      y = random() * 9;
    drops.push(x, y, z, x - 0.036, y + 0.16, z);
  }
  drizzle.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
  rain = new T.LineSegments(
    drizzle,
    new T.LineBasicMaterial({ transparent: true, opacity: 0.31, color: 0xadcdf6, depthWrite: false }),
  );
  const snow = falling(true),
    leaves = falling(false);
  scene.add(rain, snow, leaves);
  function destroy(obj) {
    let maps = new Set();
    obj.traverse((o) => {
      for (let m of [].concat(o.material || []))
        for (let key of ["map", "bumpMap", "roughnessMap", "normalMap", "emissiveMap"])
          if (m[key]) maps.add(m[key]);
    });
    maps.forEach((t) => t.dispose());
    freeTree(obj);
  }
  function sync() {
    const isRain = state.weather === 1,
      day = state.weather === 2 || state.weather === 3;
    if (mode !== state.weather) {
      mode = state.weather;
      skyMaterial.map?.dispose();
      skyMaterial.map = sky(day, isRain);
      skyMaterial.map.colorSpace = T.SRGBColorSpace;
      skyMaterial.needsUpdate = true;
      const [, , , , skyTint, bounce, sunTint, intensity, rimTint, haze, density, x, y, z] = seasons[mode];
      ambient.intensity = bounce * (day ? 0.93 : 0.84);
      ambient.color.set(skyTint);
      ambient.groundColor.set(mode === 4 ? 0xb1cadd : day ? 0xc9a784 : 0x958094);
      key.color.set(sunTint);
      key.position.set(x, y, z);
      key.intensity = intensity * (day ? 1.02 : 0.91);
      rim.intensity = mode === 3 ? 1.36 : day ? 0.92 : 1.24;
      rim.color.set(rimTint);
      scene.fog = new T.FogExp2(haze, density);
      snow.visible = mode === 4;
      leaves.visible = mode === 3;
      if (street) destroy(street);
      street = Street.make(417, !day, isRain, mode);
      street.traverse((o) => {
        if (o.isMesh) o.receiveShadow = true;
      });
      scene.add(street);
      rain.visible = isRain;
    }
    let targets = new Set(),
      list = venues(),
      idx = Math.max(
        0,
        list.findIndex((v) => v.id === chosen),
      );
    blocks = [];
    for (let i = -3; i <= 3; i++) {
      let v = list[idx + i];
      if (list.length > 6) v = list[(idx + i + list.length) % list.length];
      if (!v) continue;
      let id = JSON.stringify([v.id, v.name, v.type, day]);
      targets.add(id);
      if (!shops.has(id)) {
        let obj = Shop.make(
          v.type,
          v.name,
          [...v.id].reduce((s, ch) => s + ch.charCodeAt(0) * 117, 0),
          !day,
        );
        obj.userData.shop = v.id;
        obj.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        scene.add(obj);
        shops.set(id, obj);
      }
      blocks.push({ i, obj: shops.get(id) });
    }
    for (const [k, obj] of shops)
      if (!targets.has(k)) {
        destroy(obj);
        shops.delete(k);
      }
    renderer.shadowMap.needsUpdate = true;
  }
  function focused(delta) {
    motion = clamp(motion + delta, -2.3, 2.3);
    if (reduced) motion = 0;
  }
  function frame(dt, now) {
    if (!street || opened()) return;
    if (!reduced && !opened()) walk += dt;
    if (!drag) motion *= Math.exp(-dt * 7);
    if (Math.abs(motion) < 0.001) motion = 0;
    for (const { obj, i } of blocks) obj.position.x = (i + motion) * 4.25;
    street.position.x = (motion - Math.round(motion)) * 4.25;
    if (motion) renderer.shadowMap.needsUpdate = true;
    Street.animate(street, walk);
    if (!reduced && !opened()) {
      if (snow.visible) snow.userData.advance(walk);
      if (leaves.visible) leaves.userData.advance(walk);
    }
    if (rain.visible && !reduced) {
      const a = drizzle.attributes.position;
      for (let i = 0; i < a.count; i += 2) {
        const y = (drops[i * 3 + 1] + 900 - ((walk * (3.6 + (i % 8) / 4)) % 9)) % 9;
        a.setY(i, y - 0.6);
        a.setY(i + 1, y - 0.47);
      }
      a.needsUpdate = true;
    }
    const d = Math.max(10.82, (strolling ? 7.35 : 8.65) / Math.max(0.34, aspect)) / zoom,
      phi = 0.169 + lean;
    camera.position.set(d * Math.sin(phi), 3.97 / zoom + 0.46, d * Math.cos(phi));
    camera.lookAt(0, 1.88, -0.24);
    renderer.render(scene, camera);
  }
  dom.onpointerdown = (e) => {
    if (!blocks.length || drag) return;
    drag = { x: e.clientX, y: e.clientY, base: motion, lean };
    dom.setPointerCapture(e.pointerId);
  };
  dom.onpointermove = (e) => {
    if (!drag || !dom.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 6) drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (drag.axis === "x") motion = drag.base + clamp(dx / (dom.clientWidth * 0.7), -1, 1);
    if (drag.axis === "y") lean = clamp(drag.lean + dy * 0.0028, -0.64, 0.44);
  };
  dom.onlostpointercapture = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.axis === "x" && Math.abs(motion) > 0.14) {
      turn(motion > 0 ? -1 : 1);
      return;
    }
    if (d.axis) return;
    ray.setFromCamera(point({ clientX: d.x, clientY: d.y }, dom), camera);
    let obj = ray.intersectObjects(
      blocks.map((b) => b.obj),
      true,
    )[0]?.object;
    while (obj && !obj.userData.shop) obj = obj.parent;
    if (obj) {
      const b = blocks.find((b) => b.obj === obj);
      if (b.i) turn(b.i);
      else details();
    }
  };
  tickLoop(frame, 30);
  return {
    dom,
    sync,
    focused,
    postcard(tight) {
      zoom = tight ? 1.22 : 1;
      lean = tight ? -0.15 : 0;
      motion = 0;
      frame(0);
    },
    closeup() {
      zoom = zoom === 1 ? 1.24 : 1;
      lean = 0;
    },
  };
}
