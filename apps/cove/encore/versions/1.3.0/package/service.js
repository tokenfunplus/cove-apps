// Tap an illustrated plate for its miniature. Menu artwork is independent of visit photos.
const textiles = ["Walnut", "Linen", "Terrazzo", "Jade", "Marble", "Gingham"];
const lighting = ["Window light", "Candlelight", "Clear noon", "Blue hour", "Golden hour", "Skylight"];
let roomRenderer,
  room,
  cloth = -1,
  diningLight = -1;
function tableSettings() {
  return (
    '<div class="placeSettings">' +
    textiles
      .map((name, i) =>
        btn(
          "cloth:" + i,
          '<img alt="" src="' + Tables.preview(i) + '"><span>' + esc(tr(name)) + "</span>",
          "",
          "cloth " + (i === cloth ? "chosen" : ""),
        ),
      )
      .join("") +
    "</div>" +
    '<div class="lightingRow">' +
    lighting
      .map((name, i) =>
        btn(
          "dining:" + i,
          esc(tr(name)),
          ["Sun", "Lamp", "Sunset", "Moon", "Sparkles", "CloudCheck"][i],
          i === diningLight ? "picked" : "",
        ),
      )
      .join("") +
    "</div>"
  );
}
function platedScene(k, container, pose) {
  const renderer =
    roomRenderer ||
    (roomRenderer = new T.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: "low-power",
    }));
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.035;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const camera = new T.PerspectiveCamera(35, 1, 0.05, 26),
    scene = new T.Scene();
  scene.background = new T.Color(0x4e3524);
  const key = new T.DirectionalLight(),
    rim = new T.DirectionalLight(),
    fill = new T.HemisphereLight(0xfff5df, 0xffcfaa, 1.5);
  const flameLight = new T.PointLight(0xffb366, 0.17, 2.9, 2);
  scene.add(key, rim, fill, flameLight);
  scene.environment = tableStudio();
  const rig = new T.Group();
  scene.add(rig);
  rig.add(key, rim);
  scene.environmentIntensity = 0.43;
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.15, far: 17 });
  key.shadow.normalBias = 0.003;
  key.shadow.bias = -0.00022;
  key.shadow.radius = 3;
  const kitchen = [
    "bistro",
    "seafood",
    "taco",
    "pizza",
    "noodle",
    "pasta",
    "dumpling",
    "lasagna",
    "tempura",
    "sushi",
    "nachos",
    "focaccia",
  ].includes(k)
    ? Feast
    : Pastry;
  const food = kitchen.make(k);
  food.traverse((o) => {
    if (o.isMesh && !o.material?.transparent) o.castShadow = o.receiveShadow = true;
  });
  scene.add(food);
  const stage = renderer.domElement;
  container.append(stage);
  let disposed = false,
    table,
    drag,
    azimuth = pose?.azimuth ?? 0,
    pitch = pose?.pitch ?? 0.75,
    topDown = !!pose?.topDown,
    magnify = !!pose?.magnify,
    last = 0,
    dirty = true,
    shutter;
  const upper = ["tea", "gelato", "cafe", "parfait", "sundae"].includes(k);
  function release(obj) {
    const maps = new Set();
    obj.traverse((o) => {
      for (const mat of [].concat(o.material || []))
        for (const t of Object.values(mat)) if (t?.isTexture) maps.add(t);
    });
    for (const map of maps) map.dispose();
    freeTree(obj);
  }
  const cameraButton = container.parentElement?.querySelector('[data-act="savePlate"]');
  let tableReady = false;
  function decorate() {
    if (table) release(table);
    tableReady = false;
    cameraButton?.setAttribute("aria-disabled", "true");
    table = Tables.make(
      cloth,
      (loaded, ok) => {
        if (disposed || loaded !== table || !container.isConnected) return;
        tableReady = ok;
        cameraButton?.setAttribute("aria-disabled", String(!ok));
        if (!ok) notify("Table texture unavailable. Choose a setting to retry.");
        dirty = true;
      },
      k,
    );
    scene.add(table);
    flameLight.position.copy(table.userData.flame.position);
    flameLight.position.y += 0.115;
    dirty = true;
    renderer.shadowMap.needsUpdate = true;
  }
  let keyPower = 1;
  function aim() {
    const angle = (azimuthShift * Math.PI) / 180;
    rig.rotation.y = angle;
    scene.environmentRotation.y = angle;
    key.intensity = (keyPower * brightness) / 100;
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }
  function light() {
    const [a, b, c, d, h, x, y, z] = [
      [0xffecd0, 2.38, 0xc0d8ff, 1.17, 1.76, -3.8, 4.3, 2.3],
      [0xffb369, 2.47, 0xff9050, 0.63, 0.84, 2.6, 2.1, 1.25],
      [0xfffcf5, 1.87, 0xffe3be, 1.11, 1.61, 1.4, 6, 3],
      [0xffcedb, 1.86, 0x76b2ff, 2.04, 1.18, -1.8, 3.2, 2.4],
      [0xffca85, 3.04, 0xff8a5a, 1.51, 1.21, 4.6, 2.1, 1.65],
      [0xe0f0ff, 1.76, 0xffe0c4, 1.08, 2.13, -2.4, 6, 2.25],
    ][diningLight];
    key.color.set(a);
    keyPower = b * 0.94;
    flameLight.intensity = diningLight === 1 ? 0.64 : diningLight === 3 ? 0.28 : 0.048;
    scene.environmentIntensity = [0.6, 0.24, 0.57, 0.4, 0.48, 0.73][diningLight];
    key.position.set(x, y, z);
    rim.color.set(c);
    rim.intensity = d;
    rim.position.set(1.75, 3, -3.5);
    fill.intensity = h * 0.81;
    fill.color.set(diningLight === 3 ? 0x9db8ff : 0xfff6ec);
    if (shutter) release(shutter);
    shutter = new T.Group();
    rig.add(shutter);
    if (diningLight === 0) {
      const mat = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      const geo = new T.BoxGeometry(0.065, 0.18, 7);
      for (const x of [-2.75, -2.21, -1.67, 0.92, 1.46]) {
        const beam = new T.Mesh(geo, mat);
        beam.position.set(x - 2.55, 3.1, 1.43);
        beam.rotation.y = 0.42;
        beam.castShadow = true;
        shutter.add(beam);
      }
    }
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
    aim();
  }
  const size = () => {
    const w = container.clientWidth,
      h = container.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const ro = new ResizeObserver(size);
  ro.observe(container);
  size();
  decorate();
  light();
  function indicate() {
    for (const [key, on] of [
      ["overhead", topDown],
      ["tighter", magnify],
    ]) {
      const el = container.parentElement.querySelector('[data-act="' + key + '"]');
      el?.setAttribute("aria-pressed", String(on));
    }
  }
  indicate();
  container.onpointerdown = (e) => {
    container.setPointerCapture(e.pointerId);
    if (topDown) {
      pitch = 1.55;
      topDown = false;
      indicate();
    }
    drag = [e.clientX, e.clientY, azimuth, pitch];
  };
  container.onpointermove = (e) => {
    if (!drag) return;
    azimuth = drag[2] - (e.clientX - drag[0]) * 0.015;
    pitch = clamp(drag[3] + (e.clientY - drag[1]) * 0.009, 0.45, 1.55);
    dirty = true;
  };
  container.onlostpointercapture = () => {
    drag = null;
    if (container.isConnected) syncPin();
  };
  function draw(now) {
    const a = topDown ? 1.566 : pitch,
      dist = (magnify ? 3.08 : 4.37) * Math.max(1, 0.99 / camera.aspect),
      y = upper ? 0.39 : 0.19;
    camera.position.set(
      dist * Math.cos(a) * Math.sin(azimuth),
      y + dist * Math.sin(a),
      dist * Math.cos(a) * Math.cos(azimuth),
    );
    camera.lookAt(0, y, 0);
    if (!reduced && diningLight === 1) {
      const flicker =
        0.946 + 0.05 * Math.sin(0.0047 * now) + 0.031 * Math.cos(0.009 * now) + 0.026 * Math.sin(0.013 * now);
      flameLight.intensity = 0.64 * flicker;
      table.userData.flame.scale.setScalar(0.67 * flicker);
    }
    kitchen.animate?.(food, reduced ? 0 : now * 0.001);
    renderer.render(scene, camera);
    last = now;
    dirty = false;
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    ro.disconnect();
    release(food);
    release(table);
    release(shutter);
    key.shadow.dispose();
    renderer.renderLists.dispose();
    if (room?.container === container) room = null;
  }
  const start = performance.now();
  function tick(t) {
    if (disposed) return;
    if (!container.isConnected) {
      dispose();
      return;
    }
    if (
      !document.hidden &&
      (dirty ||
        ((t - start < 1250 ||
          (!reduced && (["noodle", "tempura", "dumpling"].includes(k) || diningLight === 1))) &&
          t - last > 45))
    )
      draw(t);
    requestAnimationFrame(tick);
  }
  draw(start);
  requestAnimationFrame(tick);
  return {
    container,
    dispose,
    decorate,
    light,
    aim,
    pose() {
      return { azimuth, pitch, topDown, magnify };
    },
    overhead() {
      topDown = !topDown;
      indicate();
      dirty = true;
    },
    tighter() {
      magnify = !magnify;
      indicate();
      dirty = true;
    },
    save() {
      if (!tableReady || disposed) return;
      const ratio = renderer.getPixelRatio();
      try {
        renderer.setPixelRatio(
          Math.max(ratio, Math.min(4, 1560 / Math.max(container.clientWidth, container.clientHeight))),
        );
        draw(performance.now());
        return takePicture(stage);
      } finally {
        renderer.setPixelRatio(ratio);
        dirty = true;
      }
    },
  };
}
const tasteTags = ["Bright", "Smoky", "Spicy", "Sweet", "Savory", "Creamy", "Crisp", "Earthy"];
function palate() {
  return (
    '<div class="palate">' +
    eyebrow("Flavor notes · private") +
    row(tasteTags.map((x, i) => pick("taste:" + i, tr(x), form.tags?.includes(i))).join(""), "wrap") +
    "</div>"
  );
}
function tastingReport(list) {
  const totals = tasteTags
    .map((x, i) => ({ i, n: list.filter(({ d }) => d.tags?.includes(i)).length }))
    .filter((t) => t.n)
    .sort((a, b) => b.n - a.n);
  if (!totals.length) return "";
  return (
    '<div class="tastingReport">' +
    eyebrow("Taste profile") +
    totals
      .map(({ n, i }) =>
        btn(
          "flavor:" + i,
          "<b>" +
            tr(tasteTags[i]) +
            '</b><span class="grow"><i style="width:' +
            Math.round((100 * n) / list.length) +
            '%"></i></span>' +
            n,
          "",
          "flavorLine",
        ),
      )
      .join("") +
    "</div>"
  );
}
function tastingList(index) {
  const list = venues()
    .flatMap((v) => v.visits.map((d, i) => ({ v, d, i })))
    .filter(({ d }) => d.tags?.includes(index) && d.day.startsWith(ledgerMonth))
    .sort((a, b) => b.d.day.localeCompare(a.d.day));
  modal(
    tasteTags[index],
    eyebrow(ledgerMonth || "All visits") +
      '<div class="timeline">' +
      list
        .map(({ v, d, i }) =>
          btn(
            "flavorVisit:" + v.id + ":" + i + ":" + index,
            '<span class="grow"><strong>' +
              esc(d.dish || tr("Visit")) +
              '</strong><span class="sub">' +
              esc(v.name) +
              " · " +
              esc(d.day) +
              "</span></span>" +
              icon("ChevronRight"),
            "",
            "entry",
          ),
        )
        .join("") +
      "</div>" +
      btn("passport", "Back", "ArrowLeft"),
  );
}
