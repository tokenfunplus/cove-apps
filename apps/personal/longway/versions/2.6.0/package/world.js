// The pair follows the trail clock like the other crossings. Only wing beats
// use scene time, so a journal visit cannot make the birds leave without you.
function makeHerons(scene) {
  const { Batch, main, waterRegion, x, y } = Terrain
  const { span, rand, clamp } = Journey
  const { sin, cos, PI } = Math
  const flight = new THREE.Group()
  flight.name = 'Herons'
  scene.add(flight)
  const white = '#fff9e5',
    gray = '#bfcccf',
    blue = '#7593a3',
    ink = '#293d58',
    gold = '#e59624'
  // Folded neck, long bill and trailing legs. Geometry is shared by the pair.
  const b = new Batch()
  b.add('round', gray, 0, 0, 0.015, 0.245, 0.228, 0.56)
  b.add('ball', white, 0, -0.02, -0.149, 0.192, 0.193, 0.284)
  b.add('ball', blue, 0, 0.024, 0.224, 0.22, 0.124, 0.367)
  b.add('ball', white, 0, 0.084, -0.204, 0.12, 0.281, 0.107, 0, 0, 0.42)
  b.add('round', white, 0, 0.186, -0.29, 0.136, 0.135, 0.247)
  b.add('ball', ink, 0, 0.231, -0.255, 0.127, 0.051, 0.202)
  b.add('spire', gold, 0, 0.174, -0.491, 0.056, 0.295, 0.067, 0, 0, -PI / 2)
  for (const side of [-1, 1]) {
    b.add('ball', gold, 0.06 * side, 0.202, -0.321, 0.025, 0.035, 0.035)
    b.add('ball', ink, 0.071 * side, 0.202, -0.321, 0.014, 0.018, 0.018)
    b.add('spire', ink, 0.041 * side, 0.229, -0.084, 0.036, 0.269, 0.035, 0, 0, PI / 2 + 0.11)
    b.add('stick', ink, 0.041 * side, -0.066, 0.442, 0.017, 0.673, 0.017, 0, 0, PI / 2 + 0.106)
    b.add('ball', gold, 0.041 * side, -0.102, 0.789, 0.028, 0.027, 0.129)
  }
  const lead = b.mesh(main)
  for (const side of [-1, 1]) {
    const wing = new Batch()
    const p = (x, y, z) => [side * x, y, z]
    wing.quad(
      p(0, 0, -0.14),
      p(0.49, 0.09, -0.188),
      p(0.69, 0.014, 0.078),
      p(0, 0, 0.21),
      new THREE.Color(white),
    )
    wing.tri(p(0, 0, 0.21), p(0.69, 0.014, 0.078), p(0.5, -0.045, 0.239), new THREE.Color(gray))
    wing.tri(p(0.49, 0.09, -0.188), p(0.86, 0.036, -0.113), p(0.69, 0.014, 0.078), new THREE.Color(blue))
    for (let j = 0; j < 6; j++) {
      const t = j / 5
      const tip = 1.09 - 0.398 * t + 0.043 * sin(t * PI)
      wing.quad(
        p(0.847 - 0.381 * t, 0.05 - 0.087 * t, -0.124 + t * 0.212),
        p(tip, 0.039 - 0.158 * t, -0.014 + 0.284 * t),
        p(tip - 0.057, 0.038 - 0.157 * t, 0.04 + 0.289 * t),
        p(0.659 - 0.29 * t, 0.035 - 0.074 * t, 0.035 + 0.175 * t),
        new THREE.Color(j % 2 ? ink : '#475f76'),
      )
    }
    lead.add(wing.mesh(main))
  }
  flight.add(lead, lead.clone())
  flight.children[1].scale.setScalar(0.84)
  return (s, time, night, weather) => {
    const local = s.meters % span
    const mark = s.current === 8 ? 155 : local < 160 ? 84 : 270
    const delta = local - mark
    flight.visible =
      waterRegion(s.current) &&
      !s.motion &&
      !s.budget &&
      !s.camp &&
      night < 0.53 &&
      weather < 0.46 &&
      delta > -12 &&
      delta < 10
    if (!flight.visible) return
    const side = s.current === 2 || s.current === 8 || rand(s.seed + s.leg + mark) < 0.5 ? 1 : -1
    const crossing = s.meters - delta + 2
    for (let i = 0; i < 2; i++) {
      const bird = flight.children[i]
      const t = delta + 3 - 1.5 * i
      const lift = clamp((t + 6) / 6)
      const reach = lift * lift * (3 - 2 * lift)
      const beat = time * (8.1 - 0.43 * i) + 1.87 * i
      const flap = 0.14 + sin(beat) * (0.63 - 0.53 * clamp(t / 5))
      bird.position.set(
        x(crossing) - side * t * 1.63,
        -1.07 + (4.24 + y(crossing)) * reach + Math.max(0, t) * 0.57 + 0.29 * i - 0.056 * cos(beat),
        -crossing - t * 0.59 + i * (s.current === 2 ? -1.52 : 1.85),
      )
      bird.rotation.set(0.07 + 0.15 * sin(lift * PI), side * 1.225, side * 0.15 * cos(t * 0.53), 'YXZ')
      bird.children[0].rotation.z = -flap
      bird.children[1].rotation.z = flap
    }
  }
}

// Twelve sewn gores, scalloped trim, burner, rigging and basket in one draw.
// Keep one mesh per colorway and share its geometry with the distant flight.
function makeBalloons(scene) {
  const { Batch, main, x, y } = Terrain
  const { sin, cos, PI } = Math
  const { clamp } = Journey
  const fleet = new THREE.Group()
  fleet.name = 'Sunwheel balloons'
  scene.add(fleet)
  const silk = main.clone()
  const distant = [
    [-26, 13, 59, 0.64],
    [4, 12, 67, 0.54],
    [29, 16, 64, 0.75],
  ]
  function build(colors) {
    const b = new Batch()
    const [a, stripe, band, gold, cream] = colors.map((c) => new THREE.Color(c))
    const rows = [
      [1.52, 0.49],
      [1.78, 0.57],
      [1.94, 0.62],
      [2.3, 0.95],
      [3.13, 1.81],
      [4, 2.42],
      [4.59, 2.62],
      [5.19, 2.67],
      [5.45, 2.64],
      [6.15, 2.42],
      [6.82, 2.02],
      [7.31, 1.42],
      [7.53, 0.77],
      [7.6, 0.38],
      [7.61, 0],
    ]
    const rings = rows.map(([h, r], i) =>
      Array.from({ length: 24 }, (_, j) => {
        const angle = (PI * j) / 12
        const radius = r * (j % 2 ? 1.016 : 0.973)
        const scallop = j % 2 ? (i === 5 ? 0.31 : i === 6 ? -0.19 : i === 11 ? -0.24 : 0) : 0
        return [sin(angle) * radius, h + scallop, cos(angle) * radius]
      }),
    )
    for (let j = 0; j < 24; j++) {
      const next = (j + 1) % 24
      const cloth = j % 4 < 2 ? a : stripe
      const shades = [
        band,
        gold,
        band,
        cloth,
        cloth,
        cream,
        band,
        gold,
        cloth,
        cloth,
        cloth,
        cream,
        band,
        gold,
      ]
      for (let i = 0; i < shades.length; i++) {
        const lower = rings[i],
          upper = rings[i + 1]
        b.quad(lower[j], lower[next], upper[next], upper[j], shades[i])
      }
    }
    b.add('cube', '#925233', 0, 0.29, 0, 0.91, 0.58, 0.91)
    b.add('cube', '#4c2e2a', 0, 0.08, 0, 0.95, 0.09, 0.95)
    b.add('cube', '#e9a656', 0, 0.38, 0, 0.92, 0.14, 0.92)
    b.add('cube', '#673129', 0, 0.56, 0, 1.02, 0.09, 1.02)
    b.add('stick', '#573637', 0, 1.14, 0, 0.32, 0.25)
    b.add('spire', '#ffbc48', 0, 1.48, 0, 0.26, 0.46)
    for (const d of [-1, 1]) {
      b.add('cube', '#514347', 0, 1.15, d * 0.1, 0.83, 0.043, 0.044)
      for (const q of [-1, 1]) {
        b.add('stick', '#412733', q * 0.41, 1.07, d * 0.41, 0.048, 1.13)
        b.add('ball', '#e7ad5a', q * 0.48, 0.3, d * 0.37, 0.22, 0.36, 0.21)
      }
    }
    return b.mesh(silk, false)
  }
  return (s, time, night, coverage) => {
    fleet.visible = coverage > 0
    if (!fleet.visible) return
    if (!fleet.children.length) {
      for (const palette of [
        [0xd4322d, 0xffb82a, 0x2f617b, 0xffc148, 0xfff5c9],
        [0x07958e, 0xffecad, 0x98344d, 0xffbe22, 0xffedcb],
        [0xec5793, 0x833e87, 0xcf3623, 0xffbd34, 0xffe7be],
        [0x34498a, 0x48b7cc, 0xb42a32, 0xffa83a, 0xffefb8],
      ])
        fleet.add(build(palette))
      for (const i of [2, 0, 1]) fleet.add(fleet.children[i].clone())
    }
    silk.emissive.setHex(0xff6331).multiplyScalar(night * 0.094)
    const m = s.meters
    // Nearby baskets rise as we approach and wait when the road clock stops.
    // The slot is determined by distance, so resuming a walk is seamless.
    for (let i = 0; i < fleet.children.length; i++) {
      const balloon = fleet.children[i]
      const far = i >= 4
      const first = 40 + i * 50
      const at = first + 200 * Math.ceil((m - 48 - first) / 200)
      const ahead = at - m
      balloon.visible = far ? !s.budget || i === 4 : ahead > -48 && ahead < (s.budget ? 72 : 95)
      if (!balloon.visible) continue
      const t = time * 0.21 + i * 1.07
      let X, Y, Z, scale
      if (far) {
        const d = distant[i - 4]
        X = d[0] + 2.8 * sin(t * 0.32)
        Y = d[1] + 1.3 * sin(t * 0.48)
        Z = d[2]
        scale = d[3]
      } else {
        const rise = clamp((39 - ahead) / 42)
        X = x(at) + (i % 2 ? -1 : 1) * (6.25 + 1.43 * i) + 0.74 * sin(t)
        Y = y(at) + 2.85 + 5.3 * rise * rise + 0.7 * sin(t * 0.79)
        Z = ahead
        scale = (0.91 + 0.12 * cos(i * 4)) * clamp((48 + ahead) / 14)
      }
      balloon.position.set(X, Y, -m - Z)
      balloon.scale.setScalar(scale * coverage)
      balloon.rotation.set(0.024 * sin(t), i + 0.21 * cos(t * 0.27), 0.04 * sin(t * 0.65))
    }
  }
}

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
    herons = makeHerons(scene),
    balloons = makeBalloons(scene),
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
  const view = new T.Frustum(),
    projection = new T.Matrix4()
  // A 16 m section may be 268 m wide. A bounding sphere usually includes
  // the camera even for sections entirely behind it. Test the thin boxes
  // against both the eye and light so shadows still reach the trail.
  function cull(time) {
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    if (renderer.shadowMap.needsUpdate) {
      key.updateMatrixWorld()
      key.target.updateMatrixWorld()
      key.shadow.updateMatrices(key)
    }
    const light = key.shadow.getFrustum()
    for (const group of chunks.values()) {
      if (group.userData.sails) group.userData.sails.rotation.z = time * 0.33
      for (const mesh of group.children) {
        const { bounds, caster } = mesh.userData
        if (!bounds) continue
        mesh.castShadow = caster && renderer.shadowMap.needsUpdate && light.intersectsBox(bounds)
        mesh.visible = mesh.castShadow || view.intersectsBox(bounds)
      }
    }
  }
  function stream(s) {
    const k = floor(s.meters / 16)
    const wanted = new Map()
    const tag = (i) => {
      const start = i * 16
      return (
        region(s, Math.max(0, floor((start - 20) / span))) * Journey.regions.length +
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
        })
        chunks.delete(key)
      }
    }
    for (const [key, [i, near]] of wanted) {
      if (!chunks.has(key)) {
        const group = Terrain.stretch(s, i, near, economy)
        for (const mesh of group.children) {
          if (mesh === group.userData.sails) continue
          mesh.updateMatrix()
          mesh.matrixAutoUpdate = false
          mesh.geometry.computeBoundingBox()
          mesh.userData.bounds = mesh.geometry.boundingBox
            .clone()
            .applyMatrix4(mesh.matrix)
            .expandByScalar(0.06)
          mesh.userData.caster = mesh.castShadow
        }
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
  const petal = new T.Object3D(),
    flower = new T.InstancedMesh(flowerShape, petalMaterial, 7)
  for (let i = 0; i < 7; i++) {
    const a = (i * PI * 2) / 7
    petal.position.set(0.107 * cos(a), 0.107 * sin(a), 0)
    petal.scale.set(0.125, 0.073, 0.06)
    petal.rotation.z = a
    petal.updateMatrix()
    flower.setMatrixAt(i, petal.matrix)
  }
  bud.add(flower)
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
  const petalColors = [
    0xaf72f9, 0xcb99ee, 0xff929e, 0xffeeee, 0xb9fbda, 0xff683f, 0xe3faff, 0xb097ff, 0xff8cce, 0x92fff2,
    0xffa3c0, 0x78ffde, 0xffbd24, 0xc29bff,
  ]
  const charms = new T.InstancedMesh(flowerShape, new T.MeshLambertMaterial(), petalColors.length)
  charms.name = 'Trail blossoms'
  traveler.pack.add(charms)
  let charmMask = -1
  function updateCharms(flowers) {
    let mask = 0
    for (let i = 0; i < petalColors.length; i++) if (flowers[i]) mask |= 1 << i
    if (mask === charmMask) return
    charmMask = mask
    charms.count = 0
    for (let i = 0; i < petalColors.length; i++) {
      if (!flowers[i]) continue
      const fraction = i / (petalColors.length - 1)
      petal.matrix.makeScale(0.023, 0.023, 0.023)
      petal.matrix.setPosition((fraction - 0.5) * 0.39, -0.048 - 0.06 * sin(fraction * PI), 0.233)
      charms.setMatrixAt(charms.count, petal.matrix)
      charms.setColorAt(charms.count++, tone.set(petalColors[i]))
    }
    charms.visible = charms.count > 0
    if (charms.visible) {
      charms.instanceMatrix.needsUpdate = charms.instanceColor.needsUpdate = true
      charms.computeBoundingSphere()
    }
  }
  const budPosition = new T.Vector3(),
    cartPosition = new T.Vector3(),
    foxPosition = new T.Vector3()
  // A trail of paw prints only needs new transforms when a foot lands.
  // Both tracks follow the stride and the same bends as their walkers.
  const prints = []
  function tracks(paws) {
    const count = paws ? 11 : 7
    const stride = paws ? 0.388 : 0.68
    const coords = []
    function pad(x, z, w, h) {
      for (let j = 0; j < 10; j++) {
        const a = (j * PI) / 5,
          b = ((j + 1) * PI) / 5
        coords.push(x, 0, z, x + w * cos(b), 0, z + h * sin(b), x + w * cos(a), 0, z + h * sin(a))
      }
    }
    if (paws) {
      pad(0, 0.023, 0.033, 0.03)
      for (let i = -1; i <= 1; i++) pad(i * 0.031, -0.033 + abs(i) * 0.012, 0.012, 0.016)
    } else {
      pad(0, 0.078, 0.055, 0.058)
      pad(0, -0.069, 0.065, 0.085)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    const shades = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    for (let i = 0; i < count; i++) shades.setXYZW(i, 1, 1, 1, 1 - i / count)
    g.setAttribute('color', shades)
    const mat = new T.MeshBasicMaterial({
      color: '#452818',
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    })
    const marks = new T.InstancedMesh(g, mat, count)
    marks.frustumCulled = false
    prints.push(marks)
    const pivot = new T.Object3D()
    let last = -1
    return (s) => {
      const step = floor(s.meters / stride)
      marks.visible = !s.camp && step > 0 && !(paws && economy)
      if (!marks.visible || step === last) return
      last = step
      mat.opacity = s.current === 6 ? 0.36 : paws ? 0.24 : 0.16
      marks.count = 0
      for (let i = step; i > Math.max(step - count, 0); i--) {
        const at = i * stride
        const pos = paws ? at + 0.49 + 0.36 * sin(at * 0.54) - 0.04 : at - 0.28
        if (Terrain.bridge(pos, region(s, floor(pos / span)))) continue
        const side = i % 2 ? 1 : -1
        const d = paws ? -0.86 + 0.104 * sin(at * 0.33) + 0.065 * side : 0.118 * side
        const dx = slope(pos)
        const tilt = Math.atan2(y(pos + 0.5) - y(pos - 0.5), Math.hypot(1, dx))
        pivot.position.set(x(pos) + d, y(pos) + 0.013 - 0.028 * abs(d), -pos)
        pivot.rotation.set(tilt, -Math.atan(dx), 0, 'YXZ')
        pivot.updateMatrix()
        marks.setMatrixAt(marks.count++, pivot.matrix)
      }
      marks.instanceMatrix.needsUpdate = true
    }
  }
  const bootPrints = tracks(false),
    pawPrints = tracks(true)
  scene.add(...prints)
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
  // Every seed stays on the GPU. The short, wrapped offsets keep rain and
  // snow anchored to the road, even after a journey of many kilometres.
  const seeds = Float32Array.from({ length: 460 * 3 }, (_, i) => rand(i + 5))
  const air = new T.InstancedBufferGeometry()
  air.setAttribute('position', new T.OctahedronGeometry(1).attributes.position)
  air.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 3))
  const drift = {
    phase: { value: 0 },
    fall: { value: 0 },
    road: { value: 0 },
    rain: { value: false },
    snow: { value: false },
    leaves: { value: 0 },
    blossom: { value: 0 },
    spores: { value: 0 },
    tint: { value: new T.Color() },
    leaf: { value: new T.Color() },
    accent: { value: new T.Color() },
  }
  const petals = new T.Mesh(
    air,
    new T.ShaderMaterial({
      uniforms: drift,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        attribute vec3 seed;
        uniform float road, fall, phase, leaves, blossom, spores;
        uniform bool snow, rain;
        uniform vec3 tint, leaf, accent;
        varying vec3 vColor;
        varying vec2 vHalo;
        void main() {
          float t = phase + seed.z * 148.;
          float b = (rain ? .007 : snow ? .017 : .012) * (seed.x + .58);
          vec3 p = position * vec3(b, rain ? .146 : b, b);
          vec3 anchor = vec3((seed.x - .5) * 18., mod(seed.y * 11. - fall, 11.) - 1.,
                             mod(road + seed.z * 20., 20.) - 15.);
          vColor = tint;
          vHalo = vec2(0.);
          if (rain) {
            p.x += .14 * p.y;
          } else {
            anchor.x += sin(t);
            if (spores > 0.) {
              float pulse = .72 + .28 * sin(t + seed.x * 71.);
              anchor.y = mod(seed.y * 55. + fall, 11.) * (6./11.) + .33 * sin(t);
              anchor.x += .46 * cos(2. * t);
              p = position * (.075 + .082 * seed.z) * pulse * spores;
              vHalo = position.xy;
              vColor = mix(leaf, accent, seed.y);
            } else if (leaves > .0 && seed.y < .42 + .28 * blossom) {
              float f = sin(2. * t);
              float a = 3. * t + .6 * f;
              anchor.x += 1.35 * f;
              anchor.y = mod(seed.y * 61. - fall * 3., 11.) - 1. + .28 * cos(t * 2.);
              anchor.z += .57 * cos(t);
              p = position * vec3(.054, .019, .114 - .041 * blossom) * (.76 + .52 * seed.z);
              p.y += abs(p.z) * .22;
              p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy;
              p.xz = mat2(cos(t), sin(t), -sin(t), cos(t)) * p.xz;
              p *= leaves;
              vColor = mix(leaf, accent, seed.x) * (.81 + .24 * position.y);
            }
          }
          vec4 eye = modelViewMatrix * vec4(anchor, 1.);
          eye.xyz += (spores > .0 ? p : mat3(modelViewMatrix) * p) * smoothstep(.55, 2.1, -eye.z);
          gl_Position = projectionMatrix * eye;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying vec2 vHalo;
        uniform float spores;
        void main() {
          gl_FragColor = vec4(vColor, 1.);
          if (spores > .0) {
            float radius = length(vHalo);
            float center = 1. - smoothstep(.07,.23,radius);
            gl_FragColor = vec4(vColor + .49 * center, center + .36 * (1. - smoothstep(.0,.71,radius)));
          }
          #include <colorspace_fragment>
        }
      `,
    }),
  )
  petals.frustumCulled = false
  scene.add(petals)
  let height,
    width,
    lastChunk = null,
    lastRegion,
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
  const tone = new T.Color()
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
    if (lastChunk !== k || force || target !== lastTarget || r !== lastRegion) {
      stream(s)
      lastRegion = r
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
    const weight = (id) => (r === id ? 1 - mix : 0) + (next === id ? mix : 0)
    const garden = weight(10),
      grove = weight(11),
      field = weight(12),
      ridge = weight(13)
    const daylight = (1 - night) * (1 - dusk) * (1 - weather)
    fog
      .lerp(tone.set(0xffbfd2), garden * 0.62 * daylight)
      .lerp(tone.set(0xb8abea), grove * 0.77 * (1 - weather) * (1 - night))
      .lerp(tone.set(0x483778), grove * 0.77 * (1 - weather) * night)
      .lerp(tone.set(0xffc799), ridge * 0.72 * daylight)
    sky
      .lerp(tone.set(0x8bc2eb), garden * 0.68 * daylight)
      .lerp(tone.set(0x6746b6), grove * 0.8 * daylight)
      .lerp(tone.set(0x130f34), ridge * night * (1 - weather))
    scene.fog.color.copy(fog).lerp(tone.set(0x92bdb9), 0.61 * (1 - night) * (1 - dusk))
    scene.fog.color.lerp(fog, 0.8 * (garden + grove + ridge))
    scene.fog.far = (economy ? 78 : 103) - weather * (economy ? 28 : 42)
    scene.fog.near = 13 - weather * 7
    hue(hemi.color, 0xfff8ed, 0xffdfd7, 0xa1bbfb, 0xe1f3ff)
    hue(hemi.groundColor, 0xffdfc0, 0xfdb5a6, 0x907ab3, 0xb5c4d2)
    hemi.groundColor.lerp(tone.set(0xb894fa), grove * 0.65)
    hemi.intensity = 1.92 - night * 0.75 - dusk * 0.49 - weather * 0.19
    key.color.copy(paper).lerp(campTint, dusk).lerp(tone.set(0xa2c9ff), night)
    key.intensity = (2.18 - night * 0.95) * (1 - 0.77 * weather)
    sun
      .set(-0.59, 0.85, -0.35)
      .lerp(sunDir.set(0.16, 0.18, -1), dusk)
      .normalize()
    key.position.set(px + sun.x * 34, py + Math.max(0.44, sun.y) * 34, pz - 5 + sun.z * 34)
    key.target.position.set(px, py, pz - 5)
    horizon({
      camera,
      time,
      meters: m,
      region: r,
      next,
      mix,
      night,
      dusk,
      storm: weather,
      sun,
      fog,
      sky,
      still: s.motion,
      economy,
    })
    balloons(s, time, night, field)
    visitors({ time, meters: m, region: r, night, camp: s.camp, seed: s.seed })
    herons(s, time, night, weather)
    const heads = caravan({ s, time, night, m, merchant, guests: s.guests, speaker, camera, speed })
    Terrain.wind.value = time
    cull(time)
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
    bootPrints(s)
    pawPrints(s)
    butterflies.forEach((a, i) => {
      const z = floor((m + 7 * i) / 25) * 25 + 16 - i * 7
      a.visible = night < 0.5 && weather < 0.5 && r !== 6 && r !== 5 && r !== 13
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
    traveler.animate({
      time,
      meters: m,
      speed,
      camp: s.camp,
      night,
      pinWish: s.pinWish,
      scarfId: s.scarfId,
      stamps: s.duets?.[s.scarfId]?.stamps,
      coat: Journey.coats[s.coat][1],
    })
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
    const floating = !s.motion && !rain && !snow
    const fireflies = (weight(4) + weight(8)) * night
    const spores = floating ? Math.max(0, grove + fireflies - garden) * clamp(1 - 6 * weather) : 0
    air.instanceCount = snow
      ? 460
      : rain
        ? floor(400 * weather)
        : floating && garden > 0
          ? 238
          : spores > 0
            ? 174
            : 120
    if (economy) air.instanceCount = floor(air.instanceCount * 0.55)
    petals.position.set(px, py, pz)
    drift.phase.value = (time * 0.66) % (2 * PI)
    drift.fall.value = (time * (rain ? 8.2 : snow ? 0.72 : 0.143)) % 11
    drift.road.value = m % 20
    drift.snow.value = snow
    drift.rain.value = rain
    drift.tint.value.set(snow ? 0xffffff : rain ? 0xc7edff : night > 0.4 ? 0xffed81 : 0xfff4c0)
    drift.leaves.value = 0
    drift.blossom.value = 0
    drift.spores.value = spores
    if (spores > 0) {
      const blue = grove / (grove + fireflies)
      drift.leaf.value.set(0xceff5e).lerp(tone.set(0x4bffd5), blue)
      drift.accent.value.set(0xffcf3f).lerp(tone.set(0xb1cfff), blue)
    } else if (garden > 0 && floating && !s.camp) {
      drift.leaves.value =
        Math.max(0, garden - grove - fireflies) * (1 - 0.47 * night) * clamp(1 - 6 * weather)
      drift.blossom.value = 1
      drift.leaf.value.set(0xff679a)
      drift.accent.value.set(0xfff0fd)
    } else if ((r === 3 || r === 7) && !s.motion && !s.camp && !economy && !rain) {
      drift.leaves.value = (r === 3 ? 1 : 0.68) * clamp(1 - 2 * night) * clamp(1 - 6 * weather)
      drift.leaf.value.set(r === 3 ? 0xd84816 : 0x9d73e9)
      drift.accent.value.set(r === 3 ? 0xffc234 : 0xffbde8)
    }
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
    updateCharms(s.flowers)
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
