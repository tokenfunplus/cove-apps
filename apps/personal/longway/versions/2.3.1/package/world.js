function makeWorld(canvas) {
  const T = THREE,
    { sin, cos, PI, floor, abs } = Math
  const { x, y, slope } = Terrain,
    { rand, region, span, clamp } = Journey
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'low-power',
    alpha: false,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(51, 1, 0.07, 650)
  const hemi = new T.HemisphereLight(0xfff5ed, 0xffe2c7, 1.85)
  const key = new T.DirectionalLight(0xffeece, 2.05)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.3, far: 88 })
  key.shadow.normalBias = 0.033
  key.shadow.bias = -0.00028
  const traveler = makeTraveler(),
    horizon = makeHorizon(scene),
    visitors = makeVisitors(scene),
    caravan = makeCaravan(scene)
  const chunks = new Map(),
    sun = new T.Vector3()
  const fog = new T.Color(),
    sky = new T.Color()
  scene.fog = new T.Fog(0xffedcf, 25, 125)
  scene.add(hemi, key, key.target, traveler.root, traveler.fox)
  const paper = new T.Color('#fff3dc')
  function contact(size) {
    const mat = new T.MeshBasicMaterial({
      color: '#452818',
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
    const m = new T.Mesh(new T.CircleGeometry(size, 16), mat)
    m.rotation.x = -PI / 2
    m.scale.y = 0.61
    scene.add(m)
    return m
  }
  const personShadow = contact(0.43),
    foxShadow = contact(0.32)
  let economy = false,
    shadowAge = 0
  renderer.shadowMap.autoUpdate = false
  function stream(s) {
    const k = floor(s.meters / 16)
    const wanted = new Map()
    const tag = (i) => {
      const start = i * 16
      return (
        region(s, Math.max(0, floor((start - 20) / span))) * 10 +
        region(s, Math.max(0, floor((start + 36) / span)))
      )
    }
    for (let i = k - (economy ? 3 : 4); i <= k + (economy ? 5 : 7); i++) {
      wanted.set(i, [i, false])
      if (i >= k - 1 && i <= k + (economy ? 1 : 2)) wanted.set('n' + i, [i, true])
    }
    for (const [key, group] of chunks) {
      if (
        !wanted.has(key) ||
        group.userData.signature !== tag(wanted.get(key)[0]) ||
        group.userData.budget !== economy
      ) {
        scene.remove(group)
        group.traverse((a) => {
          if (a.geometry) a.geometry.dispose()
          if (a.userData.water) a.material.dispose()
        })
        chunks.delete(key)
      }
    }
    for (const [key, [i, near]] of wanted) {
      if (!chunks.has(key)) {
        const group = Terrain.stretch(s, i, near, economy)
        group.userData.signature = tag(i)
        group.userData.budget = economy
        scene.add(group)
        chunks.set(key, group)
      }
    }
  }
  // Little circles of lamplight follow the walker on cold nights.
  const fire = new T.Group(),
    pit = new Terrain.Batch()
  // Split logs, coals, a stitched wool mat and three enamel cups share one draw.
  for (let i = 0; i < 13; i++) {
    const angle = (i * 2 * PI) / 13,
      radius = 0.378 + rand(i) * 0.041
    pit.add(
      'rock',
      ['#786456', '#8a746b', '#b08b67', '#5d514c'][i % 4],
      radius * sin(angle),
      0.06,
      radius * cos(angle),
      0.18 + rand(i + 4) * 0.07,
      0.115 + rand(i + 6) * 0.098,
      0.2,
      angle,
    )
    pit.add(
      'ball',
      i % 2 ? '#cb4825' : '#fe7d20',
      0.17 * cos(angle),
      0.053,
      0.17 * sin(angle),
      0.132,
      0.09,
      0.126,
    )
  }
  for (const side of [-1, 1]) {
    const a = side * 0.85
    const h = side === 1 ? 0.16 : 0.095
    pit.add('stick', '#5d3020', 0, h, 0, 0.116, 0.713, 0.115, a, 0, PI / 2)
    for (const d of [-1, 1]) {
      pit.add(
        'stick',
        '#db9247',
        0.357 * d * sin(a),
        h,
        0.357 * d * cos(a),
        0.094,
        0.009,
        0.095,
        a,
        0,
        PI / 2,
      )
      pit.add(
        'stick',
        '#854628',
        0.363 * d * sin(a),
        h,
        0.363 * d * cos(a),
        0.049,
        0.007,
        0.053,
        a,
        0,
        PI / 2,
      )
    }
  }
  pit.add('cube', '#1d5349', -0.05, 0.01, 1.19, 0.96, 0.029, 0.76)
  for (const f of [-1, 1]) {
    for (const [j, c] of ['#f9c475', '#eee0b5', '#bd4022'].entries())
      pit.add('cube', c, -0.05, 0.027, 1.19 + f * (0.34 - 0.024 * j), 0.958, 0.007, 0.014)
    for (let i = 0; i < 18; i++)
      pit.add('cube', '#d6ba8c', i * 0.052 - 0.48, 0.018, 1.19 + f * 0.391, 0.023, 0.012, 0.052)
  }
  for (const [X, Z, C] of [
    [-0.55, 0.26, '#52899c'],
    [0.54, 0.29, '#b44928'],
    [0.32, 1, '#ffe7ad'],
  ]) {
    pit.add('stick', C, X, 0.103, Z, 0.119, 0.144, 0.119)
    pit.add('stick', '#fff3cc', X, 0.169, Z, 0.133, 0.022, 0.133)
    pit.add('stick', '#732f14', X, 0.182, Z, 0.098, 0.006, 0.098)
    for (const f of [-1, 1]) pit.add('cube', C, X + 0.066, 0.103 + f * 0.033, Z, 0.055, 0.018, 0.017)
    pit.add('cube', C, X + 0.091, 0.103, Z, 0.018, 0.083, 0.017)
  }
  fire.add(pit.mesh(Terrain.main))
  const bud = new T.Group(),
    petalMaterial = new T.MeshLambertMaterial()
  const flowerShape = new T.IcosahedronGeometry(1)
  const centerBud = new T.Mesh(flowerShape, new T.MeshBasicMaterial({ color: 0xffca3b }))
  centerBud.scale.setScalar(0.08)
  centerBud.position.z = 0.05
  bud.add(centerBud)
  for (let i = 0; i < 7; i++) {
    const petal = new T.Mesh(flowerShape, petalMaterial),
      a = (i * PI * 2) / 7
    petal.position.set(0.107 * cos(a), 0.107 * sin(a), 0)
    petal.scale.set(0.125, 0.073, 0.06)
    petal.rotation.z = a
    bud.add(petal)
  }
  const sprig = new Terrain.Batch()
  sprig.add('stick', '#718535', 0, 0, 0, 0.029, 0.91)
  for (let j = 0; j < 5; j++) {
    const a = 2.4 * j
    sprig.add(
      'ball',
      j % 2 ? '#95bf35' : '#4c9539',
      0.076 * sin(a),
      -0.24 + j * 0.107,
      0.076 * cos(a),
      0.11,
      0.26,
      0.069,
      a,
      0,
      0.95,
    )
  }
  const stem = sprig.mesh(Terrain.main)
  scene.add(bud, stem)
  const charms = new T.Group()
  traveler.pack.add(charms)
  const petalColors = [
    0xaf72f9, 0xcb99ee, 0xff929e, 0xffeeee, 0xb9fbda, 0xff683f, 0xe3faff, 0xb097ff, 0xff8cce, 0x92fff2,
  ]
  for (let i = 0; i < petalColors.length; i++) {
    const charm = new T.Mesh(flowerShape, new T.MeshLambertMaterial({ color: petalColors[i] }))
    charm.position.set((i - 4.5) * 0.042, -0.048 - 0.06 * sin((i / 9) * PI), 0.233)
    charm.scale.setScalar(0.026)
    charms.add(charm)
  }
  const budPosition = new T.Vector3(),
    cartPosition = new T.Vector3(),
    foxPosition = new T.Vector3()
  const prints = Array.from({ length: 7 }, () => contact(0.12))
  const butterflies = Array.from({ length: 4 }, (_, i) => {
    const wing = new T.BufferGeometry()
    const coords = [],
      colors = []
    const hue = [0xffaa28, 0xfff8dc, 0xff8b50, 0xffe666][i]
    const outline = [
      [0, -0.028],
      [0.095, -0.083],
      [0.12, -0.045],
      [0.094, 0.012],
      [0.079, 0.075],
      [0.029, 0.088],
      [0, 0.031],
    ]
    function tri(a, b, c, tint) {
      const tintRGB = new T.Color(tint)
      for (const [u, v] of [a, b, c]) {
        coords.push(u, 0, v)
        colors.push(tintRGB.r, tintRGB.g, tintRGB.b)
      }
    }
    for (let j = 0; j < outline.length - 1; j++) {
      const a = outline[j],
        b = outline[j + 1],
        u = a.map((n) => n * 0.79),
        v = b.map((n) => n * 0.79)
      tri([0, 0], u, v, j === 2 ? 0xfff2b3 : hue)
      tri(u, a, b, 0x683f29)
      tri(u, b, v, 0x412c24)
    }
    wing.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    wing.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
    const pair = new T.Group()
    for (let i = 0; i < 2; i++) {
      const mesh = new T.Mesh(wing, mat)
      mesh.scale.x = i ? 1 : -1
      pair.add(mesh)
    }
    scene.add(pair)
    return pair
  })
  const glow = new T.PointLight(0xffb652, 0, 3.8)
  scene.add(glow)
  const sparks = new T.InstancedMesh(new T.IcosahedronGeometry(1), new T.MeshBasicMaterial(), 32)
  const ember = new T.Object3D()
  for (let i = 0; i < 32; i++)
    sparks.setColorAt(i, new T.Color([0xff7024, 0xffac29, 0xffed8c, 0xffc736][i % 4]))
  sparks.frustumCulled = false
  fire.add(sparks)
  const lamplight = new T.PointLight(0xff9038, 2, 6)
  scene.add(lamplight)
  lamplight.position.y = 0.59
  scene.add(fire)
  const petals = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 460)
  petals.frustumCulled = false
  scene.add(petals)
  const drop = new T.Object3D()
  let height,
    width,
    lastChunk = null,
    lastTarget,
    detail = 1,
    touched = 0,
    angle = 0,
    tilt = 0,
    zoom = 1,
    drag = null,
    elapsed = 0,
    previousCamp = false
  let yaw = 0,
    alt = 0,
    distance = 1,
    weather = 0,
    night = 0,
    dusk = 0
  let lastTime = performance.now(),
    slow = 0,
    fast = 0
  function size() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio = width / height
    camera.aspect = ratio
    camera.fov = ratio < 0.85 ? Math.max(58, (2 * Math.atan(0.33 / ratio) * 180) / PI) : 51
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        economy ? 1.15 : 1.7,
        devicePixelRatio,
        Math.sqrt((economy ? 880000 : 1950000) / (width * height)),
      ) * detail,
    )
    renderer.setSize(width, height, false)
  }
  function center() {
    angle = 0
    tilt = 0
    zoom = 1
    touched = 0
  }
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, angle, tilt]
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    angle = drag[2] - ((e.clientX - drag[0]) * 5) / width
    tilt = clamp(drag[3] + ((e.clientY - drag[1]) * 2) / height, -0.21, 0.6)
    touched = elapsed
  }
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = null
    touched = elapsed
  }
  canvas.ondblclick = center
  canvas.onwheel = (e) => {
    zoom = clamp(zoom + e.deltaY * 0.001, 0.6, 1.35)
    touched = elapsed
    e.preventDefault()
  }
  const sunDir = new T.Vector3(),
    campTint = new T.Color('#ffaf73')
  const tone = new T.Color(),
    seeds = Float32Array.from({ length: 1380 }, (_, i) => rand(i + 5))
  function render(s, dt, speed, photo = false, force = false, throttled = false, speaker = -1) {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    if (economy !== !!s.budget) {
      economy = !!s.budget
      detail = 1
      slow = fast = 0
      force = true
      size()
    }
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) size()
    const now = performance.now()
    if (!throttled && !s.motion && dt > 0) {
      if (now - lastTime > 67 && now - lastTime < 400) {
        slow++
        fast = 0
      } else {
        slow = Math.max(0, slow - 1)
        fast++
      }
      if (slow > 65 && detail > 0.74) {
        detail *= 0.83
        slow = 0
        size()
      }
      if (fast > 500 && detail < 1) {
        detail = Math.min(1, detail / 0.83)
        fast = 0
        size()
      }
    }
    lastTime = now
    if (!s.motion) elapsed += dt
    const time = elapsed,
      m = s.meters,
      r = s.current,
      k = floor(m / 16),
      next = region(s, s.leg + 1)
    const mix = clamp(((m % span) - span + 56) / 56)
    const target = s.next
    if (lastChunk !== k || force || target !== lastTarget) {
      stream(s)
      lastTarget = target
      lastChunk = k
    }
    const px = x(m),
      py = y(m),
      pz = -m,
      run = Math.atan(slope(m))
    const smooth = force || !time ? 1 : 1 - Math.exp(-dt * 4)
    if (!photo && !drag && elapsed - touched > 5) center()
    shadowAge += dt
    if (
      force ||
      previousCamp !== s.camp ||
      (!throttled && !economy && (speed > 0 || !s.motion)) ||
      shadowAge >= (throttled ? 0.9 : economy ? 0.095 : 0.4)
    ) {
      renderer.shadowMap.needsUpdate = true
      shadowAge = 0
    }
    if (previousCamp !== s.camp) {
      center()
      previousCamp = s.camp
    }
    yaw += ((s.camp ? PI - 0.05 : 0) + angle - yaw) * smooth
    alt += (tilt - alt) * smooth
    distance += (zoom - distance) * smooth
    const ahead = Math.atan((x(m + 8) - x(m - 4)) / 12)
    const turn = yaw - ahead * (s.camp ? 0.58 : s.motion ? 0.3 : 0.83)
    const orbitEase = !drag && angle === 0 ? Math.max(0, sin((yaw * PI) / (PI - 0.05))) : 0
    const dist =
      (s.camp ? Math.max(4.9, 3.7 / Math.max(0.66, camera.aspect)) : 5.62) * distance - 1.25 * orbitEase
    const high = 1.02 + dist * ((s.camp ? 0.255 : 0.26) + alt)
    camera.position.set(px + sin(turn) * dist, py + high, pz + cos(turn) * dist)
    const merchant = Math.max(0, Math.round((m - 31) / 150)) * 150 + 31
    const peek =
      !photo && !s.motion
        ? clamp(1 - Math.abs(angle) * 2) *
          clamp((1 - camera.aspect) * 2) *
          clamp((9 - Math.abs(merchant - m - 6)) / 5) *
          0.7
        : 0
    camera.lookAt(px + (s.camp ? 0.04 : peek), py + (s.camp ? 0.88 : 1.48) + (distance - 1) * 0.43, pz)
    const phase = (m / 1160) * PI * 2 - 0.7
    const cycle = cos(phase)
    const dark = s.light === 'Night' ? 1 : s.light === 'Cycle' ? clamp((-cycle - 0.1) * 2.4) : 0
    const gold = s.light === 'Sunset' ? 1 : s.light === 'Cycle' ? clamp(1 - abs(cycle + 0.08) * 2.74) : 0
    const front = sin(m * 0.017 - 1.22 + s.leg * 0.84)
    const wet =
      s.weather === 'Clear'
        ? 0
        : s.weather === 'Showers'
          ? 1
          : s.weather === 'Cycle' && r !== 5
            ? clamp((front - 0.77) * 5)
            : 0
    night += (dark - night) * smooth
    dusk += (gold - dusk) * smooth
    weather += (wet - weather) * smooth
    const hue = (to, day, evening, dark, cloud) =>
      to
        .set(day)
        .lerp(tone.set(evening), dusk)
        .lerp(tone.set(dark), night)
        .lerp(tone.set(cloud), weather * 0.8 * (1 - night * 0.89))
    hue(fog, 0xffefd4, 0xffaf76, 0x3e4677, 0xbad0d7)
    hue(sky, 0x37abe2, 0x785790, 0x0e214d, 0x547c9b)
    scene.fog.color.copy(fog).lerp(tone.set(0x92bdb9), 0.61 * (1 - night) * (1 - dusk))
    scene.fog.far = (economy ? 78 : 103) - weather * (economy ? 28 : 42)
    scene.fog.near = 13 - weather * 7
    hue(hemi.color, 0xfff8ed, 0xffdfd7, 0xa1bbfb, 0xe1f3ff)
    hue(hemi.groundColor, 0xffdfc0, 0xfdb5a6, 0x907ab3, 0xb5c4d2)
    hemi.intensity = 1.92 - night * 0.75 - dusk * 0.49 - weather * 0.19
    key.color.copy(paper).lerp(campTint, dusk).lerp(tone.set(0xa2c9ff), night)
    key.intensity = (2.18 - night * 0.95) * (1 - 0.77 * weather)
    sun
      .set(-0.59, 0.85, -0.35)
      .lerp(sunDir.set(0.16, 0.18, -1), dusk)
      .normalize()
    key.position.set(px + sun.x * 34, py + Math.max(0.44, sun.y) * 34, pz - 5 + sun.z * 34)
    key.target.position.set(px, py, pz - 5)
    horizon({ camera, time, meters: m, region: r, next, mix, night, dusk, storm: weather, sun, fog, sky })
    visitors({ time, meters: m, region: r, night, camp: s.camp, seed: s.seed })
    const heads = caravan({ s, time, night, m, merchant, guests: s.guests, speaker, camera, speed })
    Terrain.wind.value = time
    for (const g of chunks.values()) if (g.userData.sails) g.userData.sails.rotation.z = time * 0.33
    const foxM = m + (s.camp ? -0.24 : 0.49 + 0.36 * sin(m * 0.54)),
      fx = s.camp ? px - 0.54 : x(foxM) - 0.86 + 0.104 * sin(m * 0.33),
      fy = y(foxM) - 0.02
    const rest = s.camp ? 0.61 : 0
    traveler.root.position.set(px, y(m - rest), pz + rest)
    traveler.fox.position.set(fx, fy, -foxM)
    traveler.root.rotation.y = s.camp ? 0 : -run
    traveler.fox.rotation.y = s.camp ? -0.55 : -Math.atan(slope(foxM))
    personShadow.position.set(px, y(m - rest) + 0.013, pz + rest)
    foxShadow.position.set(fx, fy + 0.018, -foxM)
    glow.position.set(px - 0.36, py + 0.95, pz + 0.43)
    const glass = Roadside.lamps[s.lamp][1]
    glow.color.set(glass)
    glow.intensity = night * (s.lamp ? 2.4 : 0.91)
    prints.forEach((p, i) => {
      const step = floor(m / 0.68) - i,
        pos = step * 0.68 - 0.1
      p.visible = pos > 0 && !s.camp
      p.position.set(x(pos) + 0.137 * (step % 2 ? 1 : -1), y(pos) + 0.011, -pos)
      p.scale.set(0.51, 1.28, 1)
      p.rotation.order = 'YXZ'
      p.rotation.y = -Math.atan(slope(pos))
      p.material.opacity = (1 - i / 7) * (r === 6 ? 0.35 : 0.16)
    })
    butterflies.forEach((a, i) => {
      const z = floor((m + 7 * i) / 25) * 25 + 16 - i * 7
      a.visible = night < 0.5 && weather < 0.5 && r !== 6 && r !== 5
      a.position.set(
        x(z) + (i % 2 ? 2 : -2) + sin(time + i) * 0.82,
        y(z) + 1 + cos(time * 1.28 + i) * 0.39,
        -z + cos(time * 0.65 + i),
      )
      a.scale.setScalar(clamp((z - m + 6) / 2) * clamp((16 - z + m) / 2))
      a.rotation.y = time * 0.61 + i
      a.children[0].rotation.z = 0.5 + 0.9 * sin(time * 21 + i)
      a.children[1].rotation.z = -a.children[0].rotation.z
    })
    traveler.animate({ time, meters: m, speed, camp: s.camp, night, coat: Journey.coats[s.coat][1] })
    if (s.lamp) traveler.glow.material.color.set(glass)
    fire.visible = s.camp
    if (s.camp) {
      fire.position.set(px + 0.04, y(m + 0.63) - 0.026, pz - 0.63)
      lamplight.position.copy(fire.position)
      lamplight.position.y += 0.59
      lamplight.intensity = 3.5 + sin(time * 16) * 0.38
      for (let i = 0; i < 32; i++) {
        const smoke = i >= 18
        const h = (time * (smoke ? 0.62 : 1.22 + seeds[i] * 0.49) + i * 0.38) % 1
        const w = smoke ? 0.017 * (1 - h) : 0.115 - 0.089 * h
        const angle = seeds[i + 61] * PI * 2
        const d = smoke ? 0.205 : 0.16 * (1 - h * 0.73)
        ember.scale.set(w, w * (smoke ? 1.35 : 1.6 + 0.72 * sin(i + time * 4)), w)
        ember.rotation.set(0.14 * cos(i + time * 4.2), angle, 0.34 * sin(i + time * 5.03))
        ember.position.set(
          d * sin(angle) + 0.059 * h * sin(i + time * 2),
          0.201 + (smoke ? 0.92 : 0.45) * h,
          d * cos(angle),
        )
        ember.updateMatrix()
        sparks.setMatrixAt(i, ember.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    } else {
      lamplight.intensity = (0.75 + 2.7 * night) * clamp((36 - Math.abs(merchant - m)) / 8)
      if (lamplight.intensity > 0)
        lamplight.position.set(x(merchant) + 2.7, y(merchant) + 1.92, -merchant + 0.8)
    }
    const snow = r === 6,
      rain = weather > 0.17 && !snow
    petals.count = snow ? 460 : rain ? floor(400 * weather) : 120
    if (economy) petals.count = Math.floor(petals.count * 0.55)
    petals.material.color.set(snow ? 0xffffff : rain ? 0xc7edff : night > 0.4 ? 0xffed81 : 0xfff4c0)
    for (let i = 0; i < petals.count; i++) {
      const a = seeds[i * 3 + 2],
        f = seeds[i * 3 + 0],
        c = seeds[i * 3 + 1],
        h = (c * 11 - time * (rain ? 8.2 : snow ? 0.72 : 0.143)) % 11
      const b = (rain ? 0.007 : snow ? 0.017 : 0.012) * (a + 0.58)
      drop.scale.set(b, rain ? 0.146 : b, b)
      drop.position.set(
        px + (a - 0.5) * 18 + (rain ? 0 : sin(time * 0.66 + i)),
        ((h + 11) % 11) - 1,
        pz + ((m + f * 20) % 20) - 15,
      )
      drop.rotation.z = rain ? -0.14 : 0.69
      drop.updateMatrix()
      petals.setMatrixAt(i, drop.matrix)
    }
    petals.instanceMatrix.needsUpdate = true
    const plant = Journey.bloom(s),
      aheadBy = plant.at - m
    bud.visible = stem.visible = plant.available && !s.camp && aheadBy < 14 && aheadBy > -0.9
    if (bud.visible) {
      const X = x(plant.at) + (plant.index % 2 ? -1 : 1) * 1.56,
        Y = y(plant.at)
      stem.position.set(X, Y + 0.37, -plant.at)
      bud.position.set(X, Y + 0.82, -plant.at)
      bud.lookAt(camera.position)
      bud.rotateZ(0.16 * sin(time * 1.7))
      bud.scale.setScalar(clamp((14 - aheadBy) / 3) * clamp(aheadBy + 0.9))
      petalMaterial.color.set(petalColors[r])
    }
    charms.children.forEach((p, i) => {
      p.visible = s.flowers[i] > 0
    })
    renderer.render(scene, camera)
    budPosition.copy(bud.position).project(camera)
    foxPosition.copy(traveler.fox.position)
    foxPosition.y += 0.28
    foxPosition.project(camera)
    const bloom =
      bud.visible && aheadBy < 10 && budPosition.z < 1
        ? { index: plant.index, x: budPosition.x, y: budPosition.y }
        : null
    let cart = null
    if (!s.camp && merchant - m < 24 && merchant - m > -5) {
      cartPosition.set(x(merchant) + 3.05, y(merchant) + 1.6, -merchant).project(camera)
      cartPosition.size = clamp(
        (height * 2.75) / Math.max(3, merchant - m + 5.6),
        44,
        Math.min(190, width * 0.28),
      )
      cart = cartPosition
    }
    return { night, dusk, weather, snow, bloom, heads, cart, fox: foxPosition }
  }
  return { render, center, stats: () => renderer.info.render }
}
