// Each short stretch of road is a handful of meshes. Bake props once when a
// stretch enters view, with a separate near pass for grass and field flowers.
const Terrain = (() => {
  const T = THREE,
    { clamp, rand, region, span } = Journey
  const { sin, cos, abs, floor, PI } = Math
  const x = (s) => 3.5 * sin(0.089 * s - 1.21) + 5.5 * sin(0.041 * s + 0.35) + 0.72 * sin(0.161 * s - 0.4)
  const y = (s) => 0.5 * sin(0.085 * s + 1.9) + 0.82 * sin(0.051 * s - 0.25)
  const slope = (s) => (x(s + 1) - x(s - 1)) * 0.5
  const width = (s) => 1.62 + 0.12 * sin(0.67 * s) + 0.12 * cos(0.21 * s)
  const path = (z, lateral = 0) => [x(z) + lateral, y(z), -z]
  const C = new Map()
  function color(hex) {
    if (typeof hex !== 'string') return hex
    if (!C.has(hex)) C.set(hex, new T.Color(hex))
    return C.get(hex)
  }
  function tint(hex, n, out = new T.Color()) {
    return out.copy(color(hex)).multiplyScalar(n)
  }
  const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t))
  // Clover, grass, shadow, dirt, trunk, needles, leaves, flowers and stone.
  const colors = [
    ['a3bc4b', 'bad852', '799d44', 'edc389', '734830', '297566', '75a63b', '9d77f4', '868781'],
    ['669151', '9bb960', '507c54', 'c59b6a', '693e30', '145753', '337859', 'f4ece4', '6e8077'],
    ['97bd77', 'c0d995', '6eac8a', 'f8d597', '8c6445', '338482', '6dac76', 'fe8761', '929b9b'],
    ['dca43e', 'efbd45', 'b28a37', 'efbf7a', '6e3929', '577255', 'e05a25', 'fff3ce', 'a48068'],
    ['77ab77', '99c989', '568577', 'c9aa75', '5d4c38', '356c68', '7fa655', 'f4c17a', '54727a'],
    ['de8855', 'f1b35f', 'c36d49', 'f2b47a', '8b4729', '498675', '8ea64b', 'fc5342', 'ae492f'],
    ['e4eff3', 'fffaff', 'caddeb', 'b5c6cc', '754a35', '316175', '7eacaf', '7c9fe5', '667483'],
    ['858a64', 'a2ac71', '726872', 'e3b997', '75442f', '445c70', '7f6caa', 'ab72e1', '978b9e'],
    ['739a48', 'b7db69', '327447', 'ccb18b', '5c3029', '3e7650', '8abd49', 'f68171', '607071'],
    ['6eab70', 'bbde64', '378579', 'e8c491', '774833', '2c7062', '6abc62', 'ffac87', '657f82'],
    ['88bc6d', 'b5df6a', '639e59', 'efc497', '65383c', '237057', '69ad42', 'ff89ac', '97867a'],
    ['437f72', '75ba96', '34616e', 'c09595', '392d55', '214753', '449d89', 'd4a6ff', '514e6b'],
    ['b9b951', 'e8d15c', '81883a', 'ebb86c', '753c23', '447827', '75a63a', 'fff6ae', 'bc8d54'],
    ['dbb280', 'ffdb91', 'aa8464', 'f8d6a6', '5b4160', '2298b1', '4edac9', '91dfff', '84718a'],
  ].map((row) => row.map((c) => color('#' + c)))
  const prim = {}
  for (const [id, g] of Object.entries({
    rock: new T.DodecahedronGeometry(0.5),
    bud: new T.OctahedronGeometry(0.5),
    spire: new T.ConeGeometry(0.5, 1, 6, 1, true),
    bole: new T.CylinderGeometry(0.36, 0.5, 1, 5, 1, true),
    round: new T.IcosahedronGeometry(0.5, 1),
    cone: new T.CylinderGeometry(0.06, 0.5, 1, 8),
    stick: new T.CylinderGeometry(0.42, 0.5, 1, 6),
    cube: new T.BoxGeometry(),
    ball: new T.IcosahedronGeometry(0.5),
  })) {
    prim[id] = (g.index ? g.toNonIndexed() : g).attributes.position.array
  }
  const v = new T.Vector3(),
    matrix = new T.Matrix4(),
    rot = new T.Euler(),
    q = new T.Quaternion(),
    scale = new T.Vector3()
  class Batch {
    // The four working batches keep their scratch space between stretches.
    // Positions stay in double precision until they are relative to this chunk.
    constructor() {
      this.count = 0
      this.pts = new Float64Array(4096)
      this.rgb = new Uint8ClampedArray(4096)
    }
    reserve(n) {
      if (this.count + n <= this.pts.length) return
      const points = new Float64Array(this.pts.length * 2)
      const shades = new Uint8ClampedArray(points.length)
      points.set(this.pts)
      shades.set(this.rgb)
      this.pts = points
      this.rgb = shades
    }
    vert(a, c) {
      this.reserve(3)
      const i = this.count
      this.pts[i] = a[0]
      this.pts[i + 1] = a[1]
      this.pts[i + 2] = a[2]
      this.rgb[i] = 255 * c.r
      this.rgb[i + 1] = 255 * c.g
      this.rgb[i + 2] = 255 * c.b
      this.count += 3
    }
    tri(a, b, d, c) {
      this.vert(a, c)
      this.vert(b, c)
      this.vert(d, c)
    }
    quad(a, b, c, d, col) {
      this.tri(a, b, d, col)
      this.tri(b, c, d, col)
    }
    add(shape, c, X, Y, Z, w, h, d = w, yaw = 0, roll = 0, pitch = 0) {
      const a = prim[shape]
      c = color(c)
      matrix.compose(v.set(X, Y, Z), q.setFromEuler(rot.set(pitch, yaw, roll, 'YXZ')), scale.set(w, h, d))
      this.reserve(a.length)
      const e = matrix.elements,
        pts = this.pts,
        rgb = this.rgb
      for (let i = 0, j = this.count; i < a.length; i += 3, j += 3) {
        const l = a[i],
          h = a[i + 1],
          z = a[i + 2]
        pts[j] = X + e[0] * l + e[4] * h + e[8] * z
        pts[j + 1] = Y + e[1] * l + e[5] * h + e[9] * z
        pts[j + 2] = Z + e[2] * l + e[6] * h + e[10] * z
        rgb[j] = 255 * c.r
        rgb[j + 1] = 255 * c.g
        rgb[j + 2] = 255 * c.b
      }
      this.count += a.length
    }
    mesh(mat, cast = true, start = 0) {
      const n = this.count,
        pts = this.pts
      const positions = new Float32Array(n),
        normals = new Int8Array(n)
      // Flat shaded triangles need one normal per face. Pack the unit vectors
      // and colors into normalized bytes to halve the vertex upload size.
      for (let i = 0; i < n; i += 9) {
        const ax = pts[i + 3] - pts[i],
          ay = pts[i + 4] - pts[i + 1],
          az = pts[i + 5] - pts[i + 2]
        const bx = pts[i + 6] - pts[i],
          by = pts[i + 7] - pts[i + 1],
          bz = pts[i + 8] - pts[i + 2]
        const nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx
        const f = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
        const a = Math.round(nx * f),
          b = Math.round(ny * f),
          c = Math.round(nz * f)
        for (let j = i; j < i + 9; j += 3) {
          positions[j] = pts[j]
          positions[j + 1] = pts[j + 1]
          positions[j + 2] = pts[j + 2] + start
          normals[j] = a
          normals[j + 1] = b
          normals[j + 2] = c
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(positions, 3))
      g.setAttribute('normal', new T.BufferAttribute(normals, 3, true))
      g.setAttribute('color', new T.BufferAttribute(new Uint8Array(this.rgb.subarray(0, n)), 3, true))
      const m = new T.Mesh(g, mat)
      m.castShadow = cast
      m.receiveShadow = true
      m.position.z = -start
      return m
    }
  }
  const b = new Batch(),
    soil = new Batch(),
    grass = new Batch(),
    lights = new Batch()
  const main = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const grassMat = main.clone()
  const wind = { value: 0 }
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.x += .035*sin(position.z*1.07+position.x*.4+wind*1.7) + .02*sin(wind*2.5+position.x*1.9);`,
      )
  }
  const lampMat = new T.MeshBasicMaterial({ color: 0xffda7c })
  const waterMat = new T.MeshPhongMaterial({
    vertexColors: true,
    specular: 0xffedc4,
    shininess: 31,
  })
  // Two overlapping ripples turn the reflected light. Both waves span a
  // whole number of cycles per stretch, keeping their shared edges aligned.
  waterMat.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `
        #include <beginnormal_vertex>
        float crest = sin(position.y * .785398 + position.x * .74 + wind * 1.54);
        float swell = sin(position.y * .392699 - position.x * .89 - wind * .92);
        objectNormal.xy += vec2(crest, swell) * .048;
        vColor.rgb *= 1. + .036 * crest + .026 * swell;`,
      )
  }
  const swatch = new T.Color()
  const axes = [
    -134, -94, -68, -50, -36, -26, -19, -14, -10, -7.25, -5.3, -4, -3, -2.45, -2.04, -1.81, -1.54, -1.12,
    -0.58, 0, 0.58, 1.12, 1.54, 1.81, 2.04, 2.45, 3, 4, 5.3, 7.25, 10, 14, 19, 26, 36, 50, 68, 94, 134,
  ]
  // A cart can pull off the trail twice on each leg. The same reservation
  // applies to clumps, rocks, fences and the openings in the bridge rails.
  const cartDistance = (s) => abs(((((s + 44) % 150) + 150) % 150) - 75)
  const reserved = (s, d, pad = 0) => d > 0 && d < 6.8 + pad && cartDistance(s) < 4.6 + pad
  const waterRegion = (r) => r === 2 || r === 4 || r === 8 || r === 9
  const bridge = (s, r) => {
    const m = ((s % span) + span) % span
    return (
      r === 9 ||
      (r === 4 && ((m >= 62 && m < 111) || (m >= 210 && m < 248))) ||
      (r === 8 && m >= 138 && m < 167)
    )
  }
  function land(s, d, r) {
    const a = abs(d),
      m = y(s)
    if (a < 1.81) return m - 0.028 * a
    const side = d > 0 ? 1 : -1
    const hill =
      (0.05 + 0.12 * cos(0.094 * s + side + sin(d * 0.062)) + 0.1 * sin(0.032 * s - 0.9 * side)) *
      (r === 0 ? 0.59 : 1)
    let h = m - 0.05 + (a - 1.81) * hill + 0.16 * cos(s * 0.72 + d) * smooth((a - 1.81) * 0.45)
    h += smooth((a - 6) / 26) * (2.4 * sin(0.097 * d + 0.113 * s) + 1.8 * cos(0.25 * d - 0.041 * s))
    if (r === 10) {
      h = m - 0.06 + 0.17 * sin(0.12 * s + side) * smooth((a - 2) / 5)
      for (const step of [7, 11.2, 15.8, 21.4, 29.1, 39])
        h += smooth((a - step) / 2.3) * (1.32 + 0.33 * sin(0.08 * s + side))
    }
    if (r === 11 || r === 12 || r === 13)
      h = m - 0.05 + (h - m + 0.05) * (0.23 + 0.77 * smooth((a - 6) / 7))
    if (r === 9) h = -3.9
    if ((r === 2 && d > 2) || (r === 4 && a > 2)) {
      const edge = r === 2 ? 4.8 + 2 * cos(0.11 * s) : 3 + 1.1 * cos(0.25 * s + side)
      h += (Math.min(m - 1, -3.2) - h) * smooth((a - edge) / 4)
      if (r === 4 && a > 10) h += Math.max(0, 2.8 * cos(d * 0.27 - s * 0.21))
    }
    if (r === 8) {
      const edge = 3.4 + 1.26 * sin(s * 0.15)
      const gorge = smooth((a - edge) / 3.2)
      const wall = smooth((a - 12 - 2 * cos(0.1 * s + side)) / 9)
      const cliff = 7 + 4.1 * cos(s * 0.094 + side) + 3 * sin(0.14 * d)
      h += (wall * cliff - 3.6 - h) * gorge * (d > 0 ? 1 : smooth((a - 8) / 9))
    }
    return h
  }

  function stretch(state, k, detail, budget = false) {
    const start = k * 16
    let seed = state.seed + Math.imul(k, 10937) + (detail ? 99 : 0)
    const R = () => rand(++seed)
    b.count = soil.count = grass.count = lights.count = 0
    const group = new T.Group()
    const piece = (s) => region(state, Math.max(0, floor(s / span)))
    const r = piece(start + 8),
      p = colors[r]
    const sea = waterRegion(r) || waterRegion(piece(start - 14)) || waterRegion(piece(start + 30))
    // Blend the height field and ground palette across both sides of each
    // boundary. Props sample this very same grid so their feet stay planted.
    const rows = []
    for (let s = start; s <= start + 16; s++) {
      const first = piece(s - 14),
        last = piece(s + 14)
      const blend = first === last ? 0 : smooth(((s + 14) % span) / 28)
      const planks = bridge(s, piece(s)) || bridge(s - 1, piece(s - 1))
      const base = y(s),
        apron = smooth((7 - cartDistance(s)) / 2.5)
      const elevations = axes.map((d) => {
        let h = land(s, d, first)
        if (blend) h += (land(s, d, last) - h) * blend
        if (d > 1.62 && apron) h += (base - 0.05 - h) * apron * smooth((8.8 - d) / 2)
        if (planks) {
          if (abs(d) <= 1.81) h = base - 0.028 * abs(d)
          else if (abs(d) < 5.3 || (d > 0 && d <= 10 && apron)) h = -3.4
        }
        return h
      })
      rows.push({ base, elevations, first, last, blend, planks })
    }
    function site(s, d) {
      const a = floor(s),
        f = s - a
      let i = 1
      while (axes[i] < d) i++
      const lo = axes[i - 1],
        hi = axes[i],
        w = (d - lo) / (hi - lo)
      const row = (j) => rows[j - start].elevations[i - 1] * (1 - w) + rows[j - start].elevations[i] * w
      return [x(s) + d, f ? row(a) * (1 - f) + row(a + 1) * f : row(a), -s]
    }
    function stone(X, Y, Z, size) {
      b.add(
        size > 0.7 ? 'rock' : 'ball',
        tint(p[8], 0.72 + R() * 0.63),
        X,
        Y + size * 0.12,
        Z,
        size,
        size * (0.6 + R() * 0.7),
        size * (0.6 + R() * 0.49),
        R() * PI,
        R() * 0.5,
      )
      if (size > 0.9 && r === 6)
        b.add('ball', p[1], X, Y + size * 0.38, Z, size * 0.79, size * 0.32, size * 0.72)
    }
    // Distant silhouettes are single crowns. More tiers, forks and fruit
    // appear on the trees close enough to walk past.
    function pine(X, Y, Z, h, dist) {
      const lean = (R() - 0.5) * 0.1
      const far = dist > (budget ? 12 : 24),
        mid = dist > (budget ? 7 : 12)
      b.add('bole', p[4], X, Y + h * 0.23, Z, h * 0.068, h * 0.66, h * 0.07, 0, lean)
      const layers = far ? 1 : mid ? 2 : 3
      for (let j = 0; j < layers; j++) {
        const w = h * (0.47 - 0.094 * j),
          high =
            h * (0.87 - (0.33 * j) / (layers - 1 || 1)) * (layers === 1 ? 1 : layers === 2 ? 0.79 : 0.65)
        const py = Y + h * (0.205 + j * 0.19) + high * 0.5
        const yaw = R() * 0.7,
          dx = X - h * lean * j * 0.2
        const shade = tint(p[5], 0.71 + j * 0.247 + R() * 0.184)
        if (!mid && r !== 6) {
          const peak = [dx - high * lean * 0.49, py + high * 0.49, Z]
          const edge = (i) => {
            const a = yaw + i * PI * 0.2,
              d = i % 2 ? 0.31 : 0.534
            return [dx + w * d * cos(a), py - high * (i % 2 ? 0.384 : 0.52), Z + w * d * sin(a)]
          }
          for (let i = 0; i < 10; i++) b.tri(edge(i), peak, edge(i + 1), shade)
        } else b.add('spire', shade, dx, py, Z, w, high, w, yaw, lean)
        if (r === 6)
          b.add('spire', p[1], dx, py + high * 0.162, Z, w * 0.746, high * 0.71, w * 0.746, yaw, lean)
      }
      if (!mid && h > 3)
        for (let j = 0; j < 3; j++) {
          const f = j % 2 ? 1 : -1
          b.add(
            'bole',
            p[4],
            X + h * 0.04 * f,
            Y + h * (0.19 + 0.035 * j),
            Z,
            0.05,
            h * 0.14,
            0.05,
            0,
            -f * 0.96,
          )
        }
    }
    function leafy(X, Y, Z, h, dist) {
      const far = dist > (budget ? 11 : 18)
      const leaf = tint(r === 3 && R() < 0.5 ? '#f39c1e' : p[6], 0.65 + R() * 0.6)
      b.add('bole', p[4], X, Y + h * 0.24, Z, h * 0.106, h * 0.68, h * 0.1, 0.3, 0.08)
      for (let j = 0; j < (far ? 1 : 4); j++) {
        const a = j * 2.1,
          dx = j ? cos(a) * h * 0.2 : 0,
          dz = j ? sin(a) * h * 0.2 : 0
        const w = h * (j ? 0.48 : 0.73)
        if (j)
          b.add(
            'bole',
            p[4],
            X + dx * 0.45,
            Y + h * 0.46,
            Z + dz * 0.45,
            h * 0.055,
            h * 0.45,
            h * 0.055,
            -a,
            -0.65,
          )
        b.add(
          dist < 8 && !j ? 'rock' : 'ball',
          tint(leaf, 1.2 - 0.125 * j),
          X + dx,
          Y + h * (j ? 0.64 : 0.78),
          Z + dz,
          w,
          w * (0.86 + R() * 0.3),
          w,
          a,
        )
      }
      if (dist < 9 && !budget) {
        for (let i = 0; i < 3; i++) {
          const a = i * 2.094
          b.add(
            'bud',
            tint(leaf, 1.38 - i * 0.135),
            X + h * 0.21 * cos(a),
            Y + h * (0.946 - i * 0.031),
            Z + h * 0.235 * sin(a),
            h * 0.319,
            h * 0.26,
            h * 0.29,
            a,
            0.18,
          )
        }
      }
      if (dist < 10 && r === 3)
        for (let j = 0; j < 10; j++) {
          const a = j * 2.4
          b.add(
            'bud',
            '#ffc940',
            X + h * 0.325 * sin(a),
            Y + h * (0.54 + R() * 0.21),
            Z + h * 0.325 * cos(a),
            0.22,
            0.28,
          )
        }
    }
    function cactus(X, Y, Z, h) {
      b.add('bole', p[5], X, Y + h * 0.42, Z, h * 0.22, h * 1.1)
      b.add('ball', p[5], X, Y + h * 0.95, Z, h * 0.21, h * 0.21)
      for (const f of [-1, 1]) {
        b.add('cube', p[5], X + f * h * 0.16, Y + h * (0.42 + f * 0.11), Z, h * 0.29, h * 0.12, h * 0.12)
        b.add('bole', p[5], X + f * h * 0.27, Y + h * (0.56 + f * 0.11), Z, h * 0.14, h * 0.38)
      }
      b.add('ball', p[7], X + h * 0.26, Y + h * 0.88, Z, 0.22, 0.24)
    }
    // Revolved profiles share edges between bands. The top row of each
    // pair supplies its finish, with unlit glass on a separate batch.
    function turn(X, Y, Z, sides, profile) {
      let prev
      for (const [h, r, c, glow] of profile) {
        const row = []
        for (let j = 0; j < sides; j++) {
          const a = ((2 * j + 1) * PI) / sides
          row.push([X + sin(a) * r, Y + h, Z + cos(a) * r])
        }
        if (prev && c)
          for (let j = 0; j < sides; j++) {
            const next = (j + 1) % sides
            if (r === 0) b.tri(prev[j], prev[next], row[j], color(c))
            else (glow ? lights : b).quad(prev[j], prev[next], row[next], row[j], color(c))
          }
        prev = row
      }
    }
    // A stroke of painted trim on a wall, or a single pane of glass.
    function panel(c, X, Y, Z, w, h, yaw = 0, glow = false) {
      const dx = w * 0.5 * cos(yaw),
        dz = -w * 0.5 * sin(yaw),
        lo = Y - h * 0.5,
        hi = Y + h * 0.5
      ;(glow ? lights : b).quad(
        [X - dx, lo, Z - dz],
        [X + dx, lo, Z + dz],
        [X + dx, hi, Z + dz],
        [X - dx, hi, Z - dz],
        color(c),
      )
    }
    function cottage(X, Y, Z, mill) {
      const timber = '#6f3f2b',
        ink = '#412c2b',
        brass = '#e89937',
        lime = '#fff0cb'
      const roof = r === 6 ? '#eaf6ff' : r === 9 ? '#305764' : '#b84930'
      const face = r === 6 ? '#af6037' : r === 9 ? '#e4ad72' : '#ffe4ac'
      function windowAt(x, y, z, yaw) {
        const pane = (c, w, h, d, lit) => panel(c, x + sin(yaw) * d, y, z + cos(yaw) * d, w, h, yaw, lit)
        pane(ink, 0.78, 0.98, 0.018)
        pane(brass, 0.58, 0.76, 0.036, true)
        pane(timber, 0.62, 0.073, 0.049)
        pane(timber, 0.055, 0.82, 0.062)
      }
      if (mill) {
        turn(X, Y, Z, 8, [
          [-1.2, 2.07],
          [0.42, 2.07, '#9c7759'],
          [0.57, 1.9, timber],
          [3, 1.72, face],
          [3.08, 1.89, timber],
          [3.23, 1.87, '#994928'],
          [3.26, 1.71, timber],
          [5.04, 1.56, lime],
          [5.15, 1.89, timber],
          [5.33, 1.89, '#95452d'],
          [5.38, 2.39, ink],
          [5.54, 2.39, '#8a3829'],
          [5.93, 1.78, roof],
          [7.29, 0.28, '#d56335'],
          [7.4, 0, brass],
        ])
        for (const f of [-1, 1]) {
          for (const i of [1, 2]) {
            const a = (f * i * PI) / 4
            windowAt(X + 1.73 * sin(a), 1.71 + Y, Z + 1.73 * cos(a), a)
            panel(timber, X + 1.56 * sin(a), Y + 4.09, Z + 1.56 * cos(a), 0.42, 0.81, a)
            panel(brass, X + 1.58 * sin(a), Y + 4.09, Z + 1.58 * cos(a), 0.28, 0.58, a, true)
          }
        }
        b.add('bole', timber, X, Y + 7.57, Z, 0.083, 1.13)
        b.tri([X, Y + 8.13, Z], [X, Y + 7.66, Z], [X + 1.24, Y + 7.94, Z + 0.04], color('#e34b2b'))
      } else {
        const H = Y + 2.6
        // A sill, framed gable, bargeboards and a saddle roof with a ridge cap.
        b.add('cube', face, X, Y + 0.97, Z, 3.8, 3.26, 3.4)
        b.add('cube', timber, X, Y + 0.14, Z, 3.87, 0.24, 3.49)
        for (const f of [-1, 1]) {
          b.add('cube', roof, X + f * 1.08, H + 0.65, Z, 2.78, 0.24, 4.44, 0, -0.56 * f)
          b.add(
            'cube',
            r === 6 ? timber : '#713826',
            X + 1.07 * f,
            H + 0.52,
            Z + 2.196,
            2.8,
            0.154,
            0.156,
            0,
            -0.56 * f,
          )
          b.add('cube', timber, X + 2.08 * f, H - 0.129, Z, 0.13, 0.19, 4.4)
          b.tri(
            [X - 1.96, H, Z + 1.7 * f],
            [X + 1.96, H, Z + 1.7 * f],
            [X, H + 1.34, Z + 1.7 * f],
            color(face),
          )
          b.add('cube', timber, X, H, Z + 1.71 * f, 3.92, 0.157, 0.17)
          b.add('cube', timber, X + 1.815 * f, Y + 1.34, Z + 1.71, 0.143, 2.71, 0.17)
          panel(timber, X + 1.92 * f, Y + 2.27, Z, 3.4, 0.116, (f * PI) / 2)
          for (const a of [-0.82, 0.82]) windowAt(X + 1.91 * f, Y + 1.36, Z + a, (f * PI) / 2)
          windowAt(X + f * 1.14, Y + 1.36, Z + 1.7, 0)
          b.add('cube', timber, X + 1.14 * f, Y + 0.85, Z + 1.82, 0.97, 0.13, 0.33)
          b.add('cube', roof, X + 1.14 * f, Y + 1.94, Z + 1.83, 0.99, 0.115, 0.44, 0, 0, 0.16)
          if (r !== 6)
            for (const side of [-1, 1])
              panel(
                r === 9 ? '#3d7170' : '#558872',
                X + 1.14 * f + side * 0.5,
                Y + 1.38,
                Z + 1.745,
                0.21,
                0.92,
              )
        }
        b.add('cube', r === 6 ? roof : timber, X, H + 1.36, Z, 0.24, 0.23, 4.59)
        b.add('cube', timber, X + 1.28, H + 1, Z - 0.7, 0.53, 1.98, 0.59)
        b.add('cube', r === 6 ? roof : '#a76b52', X + 1.28, H + 2.04, Z - 0.7, 0.67, 0.18, 0.74)
        b.add('cube', ink, X, H + 0.47, Z + 1.736, 0.53, 0.53, 0.15, 0, 0.785)
        lights.add('cube', brass, X, H + 0.47, Z + 1.83, 0.355, 0.355, 0.065, 0, 0.785)
      }
      const entry = Z + (mill ? 1.82 : 1.71)
      b.add('cube', ink, X, Y + 0.91, entry, 0.98, 1.94, 0.155)
      panel(r === 6 ? '#356360' : '#a65734', X, Y + 0.88, entry + 0.085, 0.802, 1.7)
      for (const h of [0.29, 1.41]) panel(timber, X, Y + h, entry + 0.095, 0.77, 0.085)
      b.add('bud', brass, X + 0.26, Y + 0.96, entry + 0.118, 0.136, 0.142)
      b.add('cube', timber, X, Y + 1.99, entry + 0.18, 1.22, 0.144, 0.62, 0, 0, 0.19)
      b.add('cube', r === 9 ? '#a86b42' : '#a89983', X, Y + 0.058, entry + 0.26, 1.18, 0.147, 0.61)
      if (mill) {
        const parts = new Batch()
        parts.add('stick', timber, 0, 0, 0, 0.62, 0.98, 0.62, 0, 0, PI * 0.5)
        parts.add('ball', brass, 0, 0, 0.463, 0.38, 0.38, 0.19)
        for (let j = 0; j < 4; j++) {
          const a = j * PI * 0.5
          const local = (u, v, z) => [u * cos(a) - v * sin(a), u * sin(a) + v * cos(a), z]
          parts.add('cube', timber, ...local(0, 1.97, 0), 0.142, 4, 0.149, 0, a)
          parts.add('cube', timber, ...local(0.793, 2.37, -0.103), 0.074, 2.97, 0.082, 0, a)
          for (let t = 0; t < 6; t++) {
            const v = 0.93 + 0.48 * t,
              end = v + 0.48
            parts.quad(
              local(0, v, -0.099),
              local(0.8, v, -0.099),
              local(0.8, end, -0.099),
              local(0, end, -0.099),
              color(t === 5 ? '#d45b32' : t % 2 ? '#ffe8af' : '#fff7d6'),
            )
            parts.quad(
              local(0, v, -0.07),
              local(0.84, v, -0.07),
              local(0.84, v + 0.058, -0.07),
              local(0, v + 0.058, -0.07),
              color(timber),
            )
          }
        }
        const sails = parts.mesh(main)
        sails.position.set(X, Y + 4.43, Z + 2.19)
        group.userData.sails = sails
        group.add(sails)
      }
    }
    function lake() {
      // Keep the color and the cast shadow beneath the causeway continuous
      // even across two different shorelines.
      const geometry = new T.PlaneGeometry(274, 16, axes.length - 1, 8)
      const shade = new Uint8ClampedArray(geometry.attributes.position.count * 3)
      const hue = (r) => color(r === 9 ? '#23bdbb' : r === 8 ? '#318581' : r === 2 ? '#26b9c3' : '#528e90')
      for (let i = 0; i <= 8; i++) {
        const s = start + 16 - i * 2,
          { first, last, blend, planks } = rows[16 - i * 2]
        const tint = hue(waterRegion(first) ? first : last)
          .clone()
          .lerp(hue(waterRegion(last) ? last : first), blend)
        const center = x(s)
        for (let j = 0; j < axes.length; j++) {
          const d = axes[j],
            n = i * axes.length + j
          geometry.attributes.position.setX(n, center + d)
          const shadeOfDeck = planks ? 1 - 0.47 * smooth((4.4 - abs(d - 0.91)) / 2.82) : 1
          const light =
            shadeOfDeck * (0.98 + 0.06 * sin(s * 0.35 + d * 0.15) + 0.064 * cos(s * 0.15 - d * 0.37))
          shade[n * 3] = 255 * tint.r * light
          shade[n * 3 + 1] = 255 * tint.g * light
          shade[n * 3 + 2] = 255 * tint.b * light
        }
      }
      geometry.setAttribute('color', new T.BufferAttribute(new Uint8Array(shade.buffer), 3, true))
      const water = new T.Mesh(geometry, waterMat)
      water.rotation.x = -PI / 2
      water.position.set(0, -1.64, -start - 8)
      group.add(water)
      for (let j = 0; j < (budget ? 86 : 130); j++) {
        const s = start + R() * 16,
          X = x(s) + (r !== 2 && R() < 0.5 ? -1 : 1) * (2.6 + R() ** 1.5 * 42)
        const w = 0.28 + 1.85 * R(),
          d = 0.025 + 0.116 * R()
        soil.tri([X, -1.617, -s], [X + w, -1.617, -s], [X + 0.42 * w, -1.617, -s - d], color('#ade5da'))
      }
    }
    // A broken band of reflected color on the still water below an outcrop.
    function reflection(X, Z, w, h) {
      const n = budget ? 11 : 18
      for (let j = 0; j < n; j++) {
        const a = j / n,
          z = Z + a * h,
          d = w * (1.09 - 0.58 * a) * (0.7 + 0.31 * R()),
          l = X - d + 0.11 * sin(j) + 0.43 * R()
        const depth = (h / n) * (0.41 + 0.64 * R())
        const c = tint(r === 8 ? '#216967' : '#1b9094', 0.91 + 0.46 * a + 0.17 * R())
        soil.quad(
          [l, -1.631, z],
          [l + 2 * d, -1.631, z],
          [l + 2.04 * d, -1.631, z + depth],
          [l + 0.23, -1.631, z + depth],
          c,
        )
      }
    }
    function lamp(X, Y, Z, paper) {
      const metal = '#374042',
        gold = '#efa743'
      if (paper) {
        b.add('bole', '#804227', X, Y + 0.49, Z, 0.041, 0.57)
        turn(X, Y, Z, 8, [
          [-0.361, 0.146],
          [-0.296, 0.157, metal],
          [-0.252, 0.221, gold],
          [-0.139, 0.278, '#cf3821'],
          [-0.099, 0.289, gold, true],
          [0.117, 0.289, gold, true],
          [0.157, 0.279, gold],
          [0.264, 0.219, '#e34920'],
          [0.308, 0.155, gold],
          [0.361, 0.145, metal],
        ])
        b.add('spire', '#d53725', X, Y - 0.548, Z, 0.119, 0.362)
        b.add('bud', gold, X, Y - 0.415, Z, 0.104, 0.115)
      } else {
        turn(X, Y, Z, 6, [
          [-0.296, 0.068],
          [-0.214, 0.207, metal],
          [-0.174, 0.203, gold],
          [0.166, 0.177, gold, true],
          [0.192, 0.235, metal],
          [0.349, 0, metal],
        ])
        for (let j = 0; j < 6; j++) {
          const a = ((j * 2 + 1) * PI) / 6
          panel(metal, X + 0.201 * sin(a), Y, Z + 0.201 * cos(a), 0.033, 0.39, a)
        }
        b.add('bud', gold, X, Y - 0.321, Z, 0.078, 0.139)
      }
    }
    function lantern(s, f) {
      const d = f * (r === 8 ? 2.8 : 2.34)
      if (reserved(s, d, 1) || bridge(s, piece(s))) return
      const [X, Y, Z] = site(s, d)
      if (Y < y(s) - 0.76) return
      const h = r === 8 ? 2.68 : 2.22
      b.add('bole', p[4], X, Y + h * 0.49, Z, 0.125, h + 0.29)
      b.add('cube', p[4], X - f * 0.2, Y + h, Z, 0.95, 0.092, 0.1)
      b.add('cube', p[4], X - f * 0.43, Y + h - 0.22, Z, 0.042, 0.42, 0.05)
      b.add('cube', '#9d5431', X - f * 0.145, Y + h - 0.186, Z, 0.072, 0.48, 0.082, 0, -f * 0.78)
      b.add('bole', '#db973b', X, Y + h - 0.113, Z, 0.153, 0.11)
      b.add('spire', '#3e4943', X, Y + h + 0.232, Z, 0.23, 0.22)
      lamp(X - f * 0.43, Y + h - (r === 8 ? 0.64 : 0.47), Z, r === 8)
    }
    function gate(s) {
      const X = x(s),
        Y = y(s),
        Z = -s,
        shrine = r === 8
      if (r === 5) {
        for (const f of [-1, 1]) {
          for (let j = 0; j < 4; j++) {
            const w = 3.1 - j * 0.26
            b.add(
              'rock',
              tint(p[8], 1 + j * 0.14),
              X + f * (4.43 - j * 0.25),
              Y + 0.54 + j * 1.5,
              Z,
              w,
              3.34,
              w,
              0.47 * j,
            )
          }
          b.add('rock', tint(p[8], 1.64), X + f * 2.86, Y + 5.13, Z, 2.94, 1.67, 2.77, 0.28, -f * 0.39)
          b.add('rock', tint(p[8], 1.99), X + f * 3.64, Y + 4.62, Z, 3.27, 0.59, 3.06, 0.11, -f * 0.15)
          b.add('rock', tint(p[8], 1.39), X + f * 4.5, Y + 1.72, Z, 3.97, 0.68, 3.43, 0.35, f * 0.052)
          b.add('rock', tint(p[8], 1.68), X + f * 1.87, Y + 6.07, Z, 5.48, 2.07, 2.52, 0.08, -f * 0.21)
        }
        return
      }
      for (const f of [-1, 1]) {
        const a = X + f * 2.71
        b.add('cube', shrine ? '#839092' : p[4], a, Y + 1.86, Z, 0.38, 5.5, 0.41)
        b.add('cube', p[8], a, Y + 0.17, Z, 0.73, 0.93, 0.71)
        b.add('cube', shrine ? '#aeb6a7' : '#957257', a, Y + 0.56, Z, 0.847, 0.124, 0.809)
        b.add('cube', '#cb8732', a, Y + 0.88, Z, 0.42, 0.074, 0.45)
        panel(shrine ? '#66716d' : '#8b5839', a, Y + 2.13, Z + 0.21, 0.203, 2.36)
        b.add('bud', '#dda03f', a, Y + 3.61, Z + 0.219, 0.136, 0.19, 0.095)
        for (const h of [0.76, 3.99, 4.59])
          b.add('cube', shrine ? '#485454' : '#b9854d', a, Y + h, Z, 0.49, 0.14, 0.52)
        if (shrine) {
          b.add('cube', '#963a25', a + f * 0.5, Y + 4.98, Z, 1.78, 0.25, 0.71, 0, f * 0.17)
          b.add('cube', '#374b50', a + f * 0.5, Y + 5.17, Z, 1.96, 0.15, 0.94, 0, f * 0.17)
          b.add('cube', '#cc9346', a + f * 0.5, Y + 5.078, Z + 0.363, 1.81, 0.059, 0.082, 0, f * 0.17)
          b.add('cube', '#734237', a - 0.305 * f, Y + 4.56, Z, 0.15, 0.917, 0.28, 0, f * 0.805)
          lamp(a - 0.58 * f, Y + 3.43, Z, true)
        } else {
          b.add('cube', p[4], a - 0.42 * f, Y + 3.73, Z, 0.18, 1.36, 0.2, 0, f * 0.78)
          b.add('spire', p[5], a, Y + 4.86, Z, 0.69, 0.62)
        }
      }
      b.add('cube', shrine ? '#a54726' : p[4], X, Y + 4.12, Z, 6.7, 0.25, 0.38)
      b.add('cube', shrine ? '#ab4327' : '#b9753b', X, Y + 4.84, Z, 6.22, 0.25, 0.48)
      if (shrine) {
        b.add('cube', '#364849', X, Y + 5.06, Z, 5.99, 0.19, 0.97)
        b.add('cube', '#d09243', X, Y + 4.945, Z + 0.272, 5.47, 0.074, 0.11)
        b.add('cube', '#e8a445', X, Y + 4.5, Z, 0.986, 1.05, 0.41)
        b.add('cube', '#643a27', X, Y + 4.5, Z, 0.84, 0.94, 0.51)
        b.add('cube', '#e29d42', X, Y + 4.52, Z + 0.275, 0.32, 0.32, 0.058, 0, 0.785)
      } else {
        b.add('cube', '#52705b', X, Y + 4.965, Z, 6.59, 0.131, 0.64)
        b.add('cube', '#733c26', X, Y + 4.52, Z, 0.734, 0.734, 0.51, 0, PI * 0.25)
        b.add('cube', '#f4ad4d', X, Y + 4.52, Z + 0.266, 0.434, 0.434, 0.072, 0, PI * 0.25)
        for (let j = -4; j <= 4; j++) {
          const a = X + j * 0.474
          b.tri(
            [a - 0.22, Y + 4.05, Z + 0.13],
            [a + 0.22, Y + 4.05, Z + 0.13],
            [a + 0.04, Y + 3.72, Z + 0.22],
            color(['#d84f33', '#ffe48b', '#39a099'][Math.abs(j) % 3]),
          )
        }
      }
    }
    function beacon(s) {
      const X = x(s) + 19,
        Y = -0.37,
        Z = -s
      b.add('rock', p[8], X, Y - 1.22, Z, 11, 4.3, 9, 0.34, 0.12)
      turn(X, Y, Z, 10, [
        [-0.76, 1.94],
        [0.61, 1.94, '#59626b'],
        [0.78, 1.76, '#344451'],
        [2.15, 1.65, '#fff2da'],
        [3.77, 1.52, '#c74036'],
        [5.51, 1.39, '#fff2da'],
        [6.91, 1.27, '#c74036'],
        [7.64, 1.2, '#fff2da'],
        [8.02, 1.98, '#475369'],
        [8.32, 1.98, '#233748'],
        [8.38, 1.13, '#b78a41'],
        [9.92, 1.13, '#fff0a3', true],
        [10.01, 1.85, '#274253'],
        [10.16, 1.85, '#8c3729'],
        [11.26, 0.29, '#d2472c'],
        [11.38, 0, '#854834'],
      ])
      for (let j = 0; j < 10; j++) {
        const a = ((2 * j + 1) * PI) / 10
        b.add('bole', '#344350', X + 1.13 * sin(a), Y + 9.1, Z + 1.13 * cos(a), 0.118, 1.69)
        panel('#374753', X + 1.9 * sin(a), Y + 8.93, Z + 1.9 * cos(a), 1.26, 0.092, a)
        b.add('bole', '#5e5660', X + 1.92 * sin(a), Y + 8.66, Z + 1.92 * cos(a), 0.073, 0.68)
      }
      for (const a of [0, -PI * 0.4]) {
        panel('#344657', X + 1.46 * sin(a), Y + 4.55, Z + 1.46 * cos(a), 0.47, 0.8, a)
        panel('#ffefb9', X + 1.49 * sin(a), Y + 4.56, Z + 1.49 * cos(a), 0.28, 0.57, a, true)
        panel('#344657', X + 1.68 * sin(a), Y + 1.39, Z + 1.68 * cos(a), 0.81, 1.72, a)
      }
      b.add('bole', '#314255', X, Y + 11.39, Z, 0.136, 1.65)
      b.add('ball', '#ca9842', X, Y + 12.22, Z, 0.32, 0.32)
      b.tri([X, Y + 12.09, Z], [X, Y + 11.65, Z], [X - 1.57, Y + 11.77, Z + 0.18], color('#ed6237'))
    }
    function bamboo(X, Y, Z, h, lean) {
      const shade = tint('#69963d', 0.8 + R() * 0.55)
      const radius = 0.11 + R() * 0.107
      b.add(
        'bole',
        shade,
        X - h * 0.5 * sin(lean),
        Y + h * 0.5 * cos(lean),
        Z,
        radius,
        h + 0.34,
        radius,
        0,
        lean,
      )
      for (let j = 1; j < 10; j++) {
        const f = j * 0.1,
          a = X - h * f * sin(lean),
          v = Y + h * f * cos(lean)
        if (!budget || j % 2)
          b.add('bole', '#bbbe62', a, v, Z, radius * 1.09, 0.046, radius * 1.09, 0, lean)
        if (j < 3 || (budget && j % 2 === 0)) continue
        const side = j % 2 ? 1 : -1,
          len = 0.45 + R() * 0.72
        const tip = [a + side * len, v + 0.48, Z + 0.05]
        b.tri([a, v, Z], [a, v + 0.064, Z], tip, p[5])
        for (let l = 1; l <= 4; l++) {
          const d = side * len * l * 0.225
          const ly = v + l * 0.105
          b.tri(
            [a + d, ly, Z],
            [a + d + 0.11 * side, ly + 0.09, Z + 0.19],
            [a + d + 0.52 * side, ly + (l % 2 ? 0.4 : -0.19), Z + 0.08],
            tint(p[l % 2 ? 6 : 5], 0.78 + R() * 0.64),
          )
        }
      }
      b.add(
        'ball',
        tint(p[6], 0.82 + R() * 0.46),
        X - h * sin(lean),
        Y + h * cos(lean),
        Z,
        2.46,
        1.25,
        2.38,
        lean * 10,
      )
    }
    // Irregular rings keep the rock strata continuous from tide line to crown.
    function stack(s, d, h, w) {
      const X = x(s) + d,
        Y = -2.86,
        Z = -s,
        n = budget ? 6 : 8
      reflection(X, Z, w, w + 0.42 * h)
      let last
      const lean = (R() - 0.5) * w * 0.4
      for (const [f, rad, shade] of [
        [0, 1.19, 0.63],
        [0.28, 0.95, 0.86],
        [0.76, 0.69, 1.11],
        [0.93, 0.58, 1.2],
        [1, 0.39, 0.83],
      ]) {
        const row = []
        for (let j = 0; j < n; j++) {
          const theta = ((j + 0.19 * f) * 2 * PI) / n,
            a = rad * w * (0.86 + 0.27 * R())
          row.push([
            X + cos(theta) * a + lean * f,
            Y + h * (f + 0.067 * (R() - 0.5)),
            Z + sin(theta) * a * 0.81,
          ])
        }
        if (last)
          for (let j = 0; j < n; j++) {
            const i = (j + 1) % n
            b.quad(
              last[j],
              row[j],
              row[i],
              last[i],
              tint(f === 1 ? p[5] : p[8], shade * (0.81 + R() * 0.48)),
            )
          }
        last = row
      }
      for (let j = 1; j < n - 1; j++) b.tri(last[0], last[j], last[j + 1], p[6])
      for (let j = 0; j < (budget ? 2 : 4); j++)
        b.add(
          'ball',
          j % 2 ? p[6] : p[5],
          X + lean + (R() - 0.5) * w * 0.83,
          Y + h * 0.98,
          Z + (R() - 0.5) * w * 0.57,
          w * 0.72,
          1.14 + R() * 1.48,
          w * 0.58,
          j,
        )
      if (r === 9) b.add('rock', p[8], X + w * 0.37, Y + 0.49, Z + w * 0.63, w * 1.22, 3, w, 0.32)
    }
    function jetty(s, d) {
      const X = x(s) + d,
        Y = -0.51,
        Z = -s
      reflection(X, Z, 2.61, 6.54)
      for (const f of [-1, 1])
        for (const l of [-1, 1]) {
          b.add('bole', p[4], X + f * 2.12, Y - 1, Z + l * 2.23, 0.21, 2.48)
          b.add('cube', '#bf8651', X + f * 2.12, Y + 0.28, Z + l * 2.23, 0.33, 0.2, 0.32)
        }
      b.add('cube', p[4], X, Y - 0.11, Z, 5.14, 0.29, 5.27)
      b.add('cube', p[4], X + 1.99, Y + 1.24, Z + 2.21, 0.104, 2.56, 0.105)
      b.add('cube', p[4], X + 2.28, Y + 2.37, Z + 2.21, 1.01, 0.093, 0.096)
      lamp(X + 2.55, Y + 1.96, Z + 2.21, false)
      b.add('stick', '#a15c29', X - 1.5, Y + 0.39, Z + 2.21, 0.6, 0.86)
      for (const h of [0.15, 0.64]) b.add('stick', '#755038', X - 1.5, Y + h, Z + 2.21, 0.62, 0.085)
      cottage(X, Y, Z, false)
      for (let i = 0; i < 6; i++)
        b.add('cube', i % 2 ? '#c28549' : '#d39c54', X, Y - 0.05, Z + 2.71 + i * 0.3, 1.46, 0.12, 0.29)
      const a = X - 1.1,
        z = Z + 4.51
      b.add('ball', p[4], a, -1.56, z, 4.26, 0.58, 1.11, 0.29)
      b.add('ball', '#cd8641', a, -1.399, z, 4.36, 0.203, 1.17, 0.29)
      b.add('ball', '#663f27', a, -1.328, z, 3.62, 0.132, 0.86, 0.29)
      b.add('cube', '#6a5037', a + 0.71, -0.91, z - 0.19, 1.96, 0.077, 0.063, 0.29)
      b.tri([a, 1.576, z], [a, 1.251, z], [a - 0.77, 1.42, z + 0.18], color('#e84024'))
      b.add('bole', '#bf8555', a, -0.07, z, 0.082, 3.28)
      b.tri([a, -0.95, z], [a + 1.59, -0.95, z - 0.49], [a, 1.5, z], color('#f6ca7a'))
      b.tri([a - 0.07, -0.85, z], [a - 1.22, -0.85, z + 0.34], [a - 0.07, 0.87, z], color('#e86b39'))
    }
    // Set pieces use distance along the road, not the streaming tile number.
    // The leg seed mirrors the scene on return trips without moving the path.
    function bell(X, Y, Z, length) {
      b.add('cube', '#ac5242', X, Y - length / 2, Z, 0.035, length)
      Y -= length
      turn(X, Y, Z, 6, [
        [-0.21, 0.17],
        [-0.14, 0.13, '#ffe17a'],
        [0, 0.087, '#da8627'],
        [0.06, 0, '#ffbc4b'],
      ])
      lights.add('bud', '#fff6af', X, Y - 0.23, Z, 0.1, 0.15)
      b.add('cube', '#c63449', X, Y - 0.43, Z, 0.084, 0.34, 0.031, 0, -0.2)
    }
    function cherry(X, Y, Z, h, side, near) {
      const bark = p[4],
        t = h / 5
      const blossom = R() < 0.48 ? '#ff9eb6' : '#ffc3c8'
      b.add('bole', bark, X, Y + 0.21 * h, Z, 0.56 * t, h * 0.63, 0.53 * t, 0, -side * 0.11)
      for (let j = 0; j < (near ? 4 : 2); j++) {
        const f = j === 0 ? 1 : j === 1 ? -1 : j === 2 ? 0.48 : -0.34
        const dx = side * t * (0.15 - f * (near ? 1.97 : 1.24)),
          dz = j === 2 ? t * 1.28 : j === 3 ? -t * 1.18 : 0
        const H = h * (0.41 + 0.11 * R() - j * 0.026),
          root = Y + h * (0.33 + 0.045 * j)
        b.add(
          'bole',
          bark,
          X + dx / 2,
          root + H / 2,
          Z + dz / 2,
          0.31 * t,
          Math.hypot(H, dx, dz) + 0.26 * t,
          0.26 * t,
          Math.atan2(-dz, dx),
          -Math.atan2(Math.hypot(dx, dz), H),
        )
        const U = X + dx,
          V = root + H,
          W = Z + dz
        b.add(
          near ? 'rock' : 'ball',
          tint(blossom, 0.72 + 0.28 * R()),
          U,
          V,
          W,
          t * 3.52,
          t * 1.91,
          t * 3.11,
          R() * PI,
        )
        if (near) {
          b.add('ball', '#ffdbd6', U + 0.11 * t, V + 0.79 * t, W, 2.74 * t, 1.56 * t, 2.21 * t, R() * PI)
          for (let i = 0; i < 3; i++) {
            const a = R() * 2 * PI
            b.add(
              'ball',
              i === 0 ? '#f57ca4' : blossom,
              U + 1.32 * t * cos(a),
              V + (R() - 0.55) * t,
              W + 1.37 * t * sin(a),
              1.36 * t,
              1.03 * t,
              1.2 * t,
              a,
            )
          }
        }
      }
      if (near) bell(X - side * t * 1.43, Y + 3.65 * t, Z, 0.89)
    }
    function pavilion(X, Y, Z, style) {
      const red = style === 1 ? '#7b323b' : '#ad3933',
        jade = ['#137779', '#16625c', '#146f82'][style],
        trim = '#ffc15b'
      turn(X, Y, Z, 8, [
        [-1.3, 2.35],
        [0.28, 2.35, '#887565'],
        [0.37, 2.4, '#ffe3a8'],
        [0.49, 2.32, '#a65036'],
        [0.5, 0, '#be7451'],
      ])
      turn(X, Y, Z, 8, [
        [2.81, 2.16],
        [2.97, 2.24, red],
        [3.12, 3.1, '#552936'],
        [3.22, 3.12, trim],
        [3.3, 2.64, jade],
        [3.53, 1.74, '#279b8e'],
        [4.31, 0.65, jade],
        [4.45, 1.13, '#702e27'],
        [4.53, 1.13, trim],
        [5.1, 0.19, jade],
        [5.46, 0, trim],
      ])
      b.add('bud', trim, X, Y + 5.55, Z, 0.38, 0.62)
      for (let j = 0; j < 8; j++) {
        const a = ((2 * j + 1) * PI) / 8,
          u = sin(a),
          v = cos(a)
        const post = (c, r, h, w, l, d = w, tilt = 0) =>
          b.add('cube', c, X + r * u, Y + h, Z + r * v, w, l, d, a, 0, tilt)
        post(red, 2, 1.65, 0.22, 2.58)
        post(trim, 2, 0.75, 0.27, 0.12)
        post(trim, 2, 2.57, 0.32, 0.12)
        post(red, 2, 2.73, 0.45, 0.25)
        post('#48b6a3', 1.17, 3.95, 0.11, 0.16, 1.4, 0.61)
        post('#48b6a3', 2.43, 3.4, 0.15, 0.17, 1.54, 0.21)
        post(jade, 3.17, 3.34, 0.15, 0.16, 0.46, -0.48)
        bell(X + u * 2.91, Y + 3.16, Z + v * 2.91, 0.38)
        if (j % 2 === 0) {
          if (style === 1) lights.add('ball', trim, X + 1.8 * u, Y + 2.34, Z + 1.8 * v, 0.34, 0.52)
          continue
        }
        b.add(
          'cube',
          red,
          X + 1.84 * sin(a + PI / 8),
          Y + 1.08,
          Z + 1.84 * cos(a + PI / 8),
          1.57,
          0.12,
          0.13,
          a + PI / 8,
        )
      }
      turn(X, Y, Z, 8, [
        [0.45, 0.36],
        [1.06, 0.32, p[4]],
        [1.12, 1, p[4]],
        [1.18, 0.99, trim],
        [1.19, 0, '#eea461'],
      ])
      b.add('round', jade, X, Y + 1.42, Z, 0.51, 0.44)
      b.add('bud', trim, X, Y + 1.68, Z, 0.14, 0.17)
      for (const f of [-1, 1]) b.add('stick', '#fff0cd', X + f * 0.44, Y + 1.28, Z + 0.32, 0.18, 0.19)
    }
    // Clipped tea hedges follow both the contour and the road's bends.
    function gardens(side) {
      const hedgeColors = [null, p[5], p[6], p[1], p[6]]
      for (const d of [9.4, 13.5, 18.8, 25.6, 34]) {
        let last
        for (let s = start; s <= start + 16; s += 2) {
          const [X, Y, Z] = site(s, side * (d + 0.55 * sin(0.13 * s + side)))
          const r = d * 0.055 + 0.48,
            h = 0.9 + 0.13 * cos(s * 0.9 + d)
          const row = [
            [X - side * r, Y - 0.62, Z],
            [X - side * r, Y + h * 0.6, Z],
            [X - side * r * 0.58, Y + h, Z],
            [X + side * r * 0.58, Y + h, Z],
            [X + side * r, Y - 0.42, Z],
          ]
          if (last)
            for (let i = 1; i < 5; i++)
              b.quad(
                last[i - 1],
                last[i],
                row[i],
                row[i - 1],
                tint(hedgeColors[i], 0.78 + 0.22 * R(), swatch),
              )
          last = row
        }
      }
    }
    function mooncap(X, Y, Z, h, near) {
      const size = h * (0.41 + R() * 0.28),
        t = h * 0.68,
        pale = '#beeede'
      const cap = ['#7961cc', '#565ab9', '#913f9b', '#386da9', '#de5a82'][floor(5 * R())]
      const sides = near ? 10 : 6
      turn(X, Y, Z, sides, [
        [-0.23 * h, 0.17 * h],
        [0.22 * h, 0.083 * h, '#428497'],
        [t, 0.064 * h, pale],
        [t + 0.09 * h, size, '#f6c2db'],
        [t + 0.124 * h, size, '#f9e6c7'],
        [0.94 * h, size * 0.57, cap],
        [h, 0, tint(cap, 1.52)],
      ])
      if (!near) return
      for (let j = 0; j < 10; j++) {
        const a = ((j + 0.5) * PI) / 5,
          u = cos(a),
          v = sin(a)
        b.tri(
          [X, Y + t - 0.063 * h, Z],
          [X + u * size * 0.93, Y + t + 0.084 * h, Z + v * size * 0.93],
          [X, Y + t, Z],
          color('#f7edbe'),
        )
        const radius = (j % 2 ? 0.66 : 0.846) * size
        const height = h * (j % 2 ? 0.904 : 0.851)
        lights.add(
          'bud',
          pale,
          X + radius * u,
          Y + height,
          Z + radius * v,
          h * (j % 2 ? 0.124 : 0.081),
          h * 0.062,
        )
        if (h > 4.2 && j % 2 === 0) {
          const U = X + size * u * 0.64,
            V = Y + h * (0.55 + 0.049 * sin(j + X)),
            W = Z + size * v * 0.64
          panel('#b6f7d6', U, (Y + h * 0.76 + V) * 0.5, W, 0.026, Y + h * 0.76 - V)
          b.add('bud', '#5eb5ab', U, V + 0.095, W, 0.17, 0.24)
          lights.add('bud', pale, U, V, W, 0.21, 0.32)
        }
      }
      if (h < 3) return
      for (let j = 0; j < 3; j++) {
        const a = j * 1.8
        const U = X + 0.106 * h * cos(a),
          V = Y + h * (0.21 + 0.11 * j),
          W = Z + 0.106 * h * sin(a)
        b.add('ball', '#de776a', U, V, W, h * 0.22, h * 0.081)
        b.add('ball', '#ffdfad', U, V - 0.02 * h, W, h * 0.21, h * 0.058)
      }
    }
    function sporeLamp(X, Y, Z) {
      turn(X, Y, Z, 6, [
        [-0.22, 0.23],
        [0.25, 0.1, '#34797c'],
        [1.28, 0.043, p[5]],
        [1.47, 0.25, '#84ccc2'],
        [1.81, 0.16, '#fff8d1', true],
        [1.87, 0.41, '#ffc68c'],
        [2.14, 0, '#cd457a'],
      ])
      lights.add('bud', p[1], X, Y + 2.16, Z, 0.12, 0.23)
    }
    function sunflower(X, Y, Z, h, near) {
      const radius = h * (near ? 0.23 : 0.22),
        head = [X, Y + h, Z]
      const a = R() * 1.28 - 0.64,
        u = cos(a),
        v = sin(a)
      const point = (sx, sy, d) => [
        X + u * radius * sx + v * d,
        Y + h + radius * sy,
        Z - v * radius * sx + u * d,
      ]
      const leaf = near ? p[5] : p[6]
      b.tri([X - 0.05, Y - 0.18, Z], [X + 0.05, Y - 0.18, Z], head, leaf)
      if (near)
        for (const f of [-1, 1]) {
          const V = Y + h * (0.54 + 0.084 * f)
          b.quad(
            [X, V, Z],
            [X + f * 0.16, V + 0.19, Z],
            [X + f * 0.43, V + 0.26, Z + 0.08],
            [X + f * 0.27, V, Z + 0.11],
            f < 0 ? p[5] : p[6],
          )
        }
      const n = near ? 9 : 7
      const gold = color(R() < 0.53 ? '#ffce1a' : '#ffac0f')
      let prev = point(0.46, 0, 0)
      for (let i = 0; i < n; i++) {
        const rad = ((i + 1) * PI * 2) / n
        const next = point(cos(rad) * 0.46, sin(rad) * 0.46, 0)
        const mid = rad - PI / n
        if (near) {
          const tip1 = point(cos(mid - 0.13), sin(mid - 0.13), 0.021)
          const tip2 = point(cos(mid + 0.13), sin(mid + 0.13), 0.062)
          b.quad(prev, tip1, tip2, next, gold)
        } else b.tri(prev, next, point(cos(mid), sin(mid), 0.041), gold)
        b.tri(prev, next, head, p[4])
        prev = next
      }
    }
    function bunting(s) {
      const X = x(s),
        Y = y(s),
        Z = -s
      const hues = ['#dd4747', '#fff5ce', '#179c9f', '#ffac20', '#4183b3']
      for (const f of [-1, 1]) {
        b.add('bole', p[4], X + 3.1 * f, Y + 1.98, Z, 0.13, 5.52)
        b.add('bud', '#ffc251', X + 3.1 * f, Y + 4.79, Z, 0.26, 0.38)
        b.tri(
          [X + 3.1 * f, Y + 4.7, Z],
          [X + 3.1 * f, Y + 4.13, Z],
          [X + 4.16 * f, Y + 4.48, Z - 0.31],
          color(hues[f + 1]),
        )
      }
      const point = (i, drop) => [X + 3.1 * (i / 6 - 1), Y + 3.51 + 0.68 * (i / 6 - 1) ** 2 - drop, Z]
      for (let i = 0; i < 12; i++) {
        b.quad(point(i, 0), point(i + 1, 0), point(i + 1, 0.044), point(i, 0.044), p[4])
        b.tri(point(i + 0.08, 0.023), point(i + 0.92, 0.023), point(i + 0.5, 0.44), color(hues[i % 5]))
      }
    }
    function market(X, Y, Z, side) {
      const awning = R() < 0.5 ? '#cc4744' : '#178d91',
        linen = '#ffedb7',
        yaw = -side * 0.76
      const block = (c, a, h, d, w, l, depth, pitch = 0) =>
        b.add(
          'cube',
          c,
          X + a * cos(yaw) + d * sin(yaw),
          Y + h,
          Z - a * sin(yaw) + d * cos(yaw),
          w,
          l,
          depth,
          yaw,
          0,
          pitch,
        )
      for (const f of [-1, 1]) {
        for (const v of [-1, 1]) block('#764329', 1.54 * f, 1, 0.84 * v, 0.13, 3.42, 0.13)
        block('#89482c', 0, 2.53, 0.84 * f, 3.42, 0.17, 0.18)
        block('#b97738', 0, 0.28, 0.75 * f, 3.26, 1.27, 0.11)
      }
      block('#b46e36', 0, 0.88, 0, 3.56, 0.19, 1.86)
      for (let j = -4; j <= 4; j++) {
        const hue = j % 2 ? linen : awning
        for (const v of [-1, 1]) block(hue, 0.435 * j, 2.86, v * 0.67, 0.437, 0.09, 1.51, 0.46 * v)
        block(hue, 0.435 * j, 2.39, 1.34, 0.437, 0.35, 0.09)
      }
      for (let f = -1; f <= 1; f++) {
        block('#e4a766', f, 1.07, 0.39, 0.96, 0.29, 0.7)
        for (let j = 0; j < 7; j++) {
          const a = f + 0.25 * cos((j * PI) / 3),
            d = 0.4 + 0.17 * sin((j * PI) / 3)
          b.add(
            'ball',
            ['#ad3138', '#85bb32', '#ff9c0f'][f + 1],
            X + a * cos(yaw) + d * sin(yaw),
            Y + (j === 6 ? 1.47 : 1.28),
            Z - a * sin(yaw) + d * cos(yaw),
            0.34,
            0.32,
          )
        }
      }
      for (const f of [-1, 1])
        lights.add(
          'ball',
          linen,
          X + 1.42 * f * cos(yaw) + sin(yaw),
          Y + 2.11,
          Z - 1.42 * f * sin(yaw) + cos(yaw),
          0.28,
          0.42,
        )
    }
    function hay(X, Y, Z, d) {
      b.add('cube', '#e4a335', X, Y + 0.39, Z, d, d * 0.66, d * 0.64)
      for (const f of [-1, 1])
        b.add('cube', '#9e6436', X + f * d * 0.29, Y + 0.39, Z, 0.061, d * 0.68, d * 0.66)
    }
    function crystal(X, Y, Z, h, lean, radius, shade) {
      const crown = [X - h * sin(lean), Y + h * cos(lean), Z]
      const ring = (a, t) => {
        const u = cos(a) * radius
        return [
          X + u * cos(lean) - h * t * sin(lean),
          Y + u * sin(lean) + h * t * cos(lean),
          Z + sin(a) * radius,
        ]
      }
      let foot = ring(0, -0.22),
        shoulder = ring(0, 0.72)
      for (let i = 1; i <= 6; i++) {
        const A = ring((i * PI) / 3, -0.22),
          B = ring((i * PI) / 3, 0.72 + 0.067 * sin((i * PI) / 3))
        b.quad(foot, A, B, shoulder, tint(shade, i % 2 === 0 ? 0.95 : 0.68, swatch))
        b.tri(shoulder, B, crown, tint(shade, i % 2 === 0 ? 1.8 : 1.38, swatch))
        foot = A
        shoulder = B
      }
    }
    function geode(X, Y, Z, h) {
      b.add('rock', p[8], X, Y, Z, 1.44 * h, 0.86 * h, 1.23 * h, R() * PI)
      b.add('ball', '#504373', X, Y + 0.13 * h, Z, h, 0.69 * h)
      for (let j = -2; j <= 2; j++) {
        const a = j * 0.11
        crystal(
          X + a * h,
          Y + h * 0.21,
          Z + abs(a) * 0.71 * h,
          h * (1.04 - abs(a) * 2.1 + 0.14 * R()),
          -1.88 * a,
          0.138 * h,
          j % 2 ? p[5] : p[6],
        )
      }
    }
    function scope(X, Y, Z, side, scale, legs) {
      const yaw = -side * 0.99,
        pitch = 0.61,
        brass = '#e39c42',
        ink = '#263755'
      if (legs) {
        for (let i = 0; i < 3; i++) {
          const a = (2 * i * PI) / 3
          b.add('cube', p[4], X + cos(a) * 0.25, Y - 0.82, Z + sin(a) * 0.25, 0.091, 1.94, 0.091, -a, 0.31)
        }
        b.add('ball', brass, X, Y - 0.13, Z, 0.31, 0.29)
      }
      function tube(c, a, len, r) {
        const d = scale * a
        b.add(
          'stick',
          c,
          X + sin(yaw) * cos(pitch) * d,
          Y + sin(pitch) * d,
          Z + cos(yaw) * cos(pitch) * d,
          scale * r,
          len * scale,
          scale * r,
          yaw,
          0,
          PI / 2 - pitch,
        )
      }
      tube(ink, 0.16, 1.64, 0.36)
      tube(brass, -0.42, 0.15, 0.41)
      tube(brass, 0.31, 0.35, 0.39)
      tube(brass, 0.91, 0.21, 0.48)
      tube('#66dce8', 1.02, 0.029, 0.36)
    }
    function observatory(X, Y, Z, side, style) {
      const brass = '#f6b544',
        blue = '#2c4163',
        copper = style === 1 ? '#af5138' : '#cd7043'
      turn(X, Y, Z, 12, [
        [-1.74, 2.61],
        [0.36, 2.61, blue],
        [0.52, 2.57, brass],
        [0.55, 2.39, blue],
        [3.26, 2.39, '#ffe8bc'],
        [3.37, 2.69, blue],
        [3.51, 2.65, brass],
        [3.68, 2.65, blue],
        [3.77, 2.39, copper],
        [4.62, 2.22, copper],
        [5.39, 1.71, '#df8140'],
        [5.94, 0.98, '#f29b48'],
        [6.11, 0, brass],
      ])
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6,
          u = sin(a),
          v = cos(a)
        if (j === (side === 1 ? 11 : 1)) {
          b.add('cube', blue, X + u * 2.44, Y + 0.96, Z + v * 2.44, 1.11, 2.93, 0.34, a)
          panel(copper, X + u * 2.62, Y + 1.38, Z + v * 2.62, 0.9, 1.97, a)
          lights.add('bud', brass, X + u * 2.66, Y + 1.87, Z + v * 2.66, 0.47, 0.56)
          for (let i = 0; i < 3; i++)
            b.add(
              'cube',
              i === 2 ? brass : blue,
              X + u * (3.2 - 0.21 * i),
              Y + 0.15 * i - 0.13,
              Z + v * (3.2 - 0.21 * i),
              1.42,
              0.56,
              0.62,
              a,
            )
          continue
        }
        panel(blue, X + u * 2.334, Y + 2.03, Z + v * 2.334, 0.81, 1.84, a)
        panel(brass, X + u * 2.346, Y + 2.07, Z + v * 2.346, 0.59, 1.46, a, true)
        panel(blue, X + u * 2.368, Y + 2.1, Z + v * 2.368, 0.64, 0.086, a)
        panel(blue, X + u * 2.376, Y + 2.1, Z + v * 2.376, 0.086, 1.65, a)
        b.add('cube', brass, X + 2.268 * u, Y + 4.23, Z + 2.268 * v, 0.062, 1.02, 0.084, a, 0, -0.19)
      }
      b.add('cube', blue, X - 1.22 * side, Y + 4.74, Z + 0.81, 1.32, 2.37, 1.49, -side * 0.99, 0, -0.58)
      scope(X - 1.62 * side, Y + 4.93, Z + 1.06, side, 2.94, false)
      b.add('stick', brass, X, Y + 6.54, Z, 0.084, 1.16)
      lights.add('bud', brass, X, Y + 7.18, Z, 0.36, 0.7)
    }
    function ridgeGate(s) {
      const X = x(s),
        Y = y(s),
        Z = -s
      for (const f of [-1, 1]) {
        crystal(X + f * 3.77, Y - 0.47, Z, 5.32, f * 0.17, 0.68, p[5])
        crystal(X + f * 3.37, Y + 2.34, Z, 4.77, f * 0.83, 0.48, p[6])
        geode(...site(s, 3.28 * f), 1.45)
      }
      b.add('cube', '#cb9150', X, Y + 4.99, Z, 0.047, 1.26)
      lights.add('bud', p[1], X, Y + 4.19, Z, 0.34, 1.08)
      lights.add('bud', p[1], X, Y + 4.19, Z, 0.97, 0.24, 0.24)
    }
    function scenicRoutes() {
      const gates = [16, 64, 114, 162, 212, 264],
        stops = [41, 89, 139, 194, 238, 285]
      const leg = floor((start + 8) / span),
        mirror = rand(state.seed + leg * 41) < 0.5 ? 1 : -1
      const offset = start - leg * span
      const stop = stops.findIndex((m) => m >= offset - 6 && m < offset + 30)
      const side = mirror * (stop % 2 ? 1 : -1)
      for (const m of gates) {
        const s = leg * span + m
        if (s < start || s >= start + 16) continue
        if (r === 10) {
          for (const f of [-1, 1]) cherry(...site(s, f * 3.58), 5.2 + R() * 0.72, f, true)
        }
        if (r === 11)
          for (const f of [-1, 1]) {
            mooncap(...site(s, f * 4.44), 6.24 + R() * 2.31, true)
            sporeLamp(...site(s, f * 2.61))
          }
        if (r === 12) bunting(s)
        if (r === 13) ridgeGate(s)
      }
      if (stop >= 0) {
        const s = leg * span + stops[stop],
          style = (leg + stop) % 3
        if (s >= start && s < start + 16) {
          if (r === 10) pavilion(...site(s, side * 6.35), style)
          if (r === 11) {
            mooncap(...site(s, side * 5.33), 9.1, true)
            mooncap(...site(s, -side * 3.64), 3.71, true)
          }
          if (r === 12) market(...site(s, side * 4.94), side)
          if (r === 13) observatory(...site(s, side * 7.22), side, style)
        }
      }
      for (const f of [-1, 1]) {
        const free = (s, d) =>
          !reserved(s, f * d, 1.36) &&
          !bridge(s, piece(s)) &&
          !(
            f === side &&
            stop >= 0 &&
            s - leg * span - stops[stop] < 4.2 &&
            s - leg * span - stops[stop] > (r === 10 || r === 13 ? -13 : -4.2)
          ) &&
          !gates.some((m) => abs(s - leg * span - m) < 2.64)
        if (r === 10) gardens(f)
        for (let j = 0; j < (budget ? 5 : r === 10 ? 7 : 9); j++) {
          const s = start + R() * 16,
            d = j === 0 ? (r === 10 || r === 13 ? 15 : 12.36) : 18 + R() * 43
          const [X, Y, Z] = site(s, f * d)
          if (sea && Y < -1.62) continue
          if (r === 10) cherry(X, Y, Z, 5.2 + R() * 4.76, f, false)
          if (r === 11) mooncap(X, Y, Z, 7.1 + R() * 9, false)
          if (r === 12) leafy(X, Y - 0.5, Z, 3.77 + R() * 5, d)
          if (r === 13) {
            const h = 4.8 + R() * 8
            b.add(
              'rock',
              tint(p[8], 0.71 + R() * 0.58),
              X,
              Y + 0.21 * h,
              Z,
              h * 1.18,
              h,
              h * 0.95,
              R() * PI,
            )
            if (j % 3 === 0) crystal(X, Y + 0.45 * h, Z, h * 0.89, R() * 0.5 - 0.25, h * 0.21, p[6])
          }
        }
        if (r === 12) {
          for (let j = 0; j < (budget ? 3 : 5); j++)
            for (let n = 0; n < (j < 2 ? 12 : 9); n++) {
              const s = start + (16 * (n + R() * 0.7)) / (j < 2 ? 12 : 9),
                d = 2.74 + j * 1.63 + R() * 0.52
              if (d < 6.8 && !free(s, d)) continue
              const [X, Y, Z] = site(s, f * d)
              if (sea && Y < -1.62) continue
              sunflower(X, Y, Z, 1.09 + R() * 0.78, j < 2)
            }
        }
        for (let i = 0; i < 2; i++) {
          const s = start + 3 + i * 8 + R() * 2,
            d = 4.44 + R() * 2.46
          if (!free(s, d)) continue
          const [X, Y, Z] = site(s, f * d)
          if (sea && Y < -1.62) continue
          if (r === 10) cherry(X, Y, Z, 3.95 + R() * 2.05, f, i === 0)
          if (r === 11) {
            mooncap(X, Y, Z, 3.26 + R() * 4.42, true)
            if (i === 0) sporeLamp(...site(s, 2.56 * f))
          }
          if (r === 12 && i === 0) {
            hay(X, Y, Z, 1.68)
            hay(X + 1.68 * f, Y, Z, 1.64)
            hay(X + 0.76 * f, Y + 1.11, Z, 1.53)
          }
          if (r === 13) {
            geode(X, Y, Z, 1.3 + R() * 2.64)
            if (stop >= 0 && f !== side && i === 0) {
              const [U, V, W] = site(s, 2.76 * f)
              scope(U, V + 1.48, W, f, 1, true)
            }
          }
        }
        for (let i = 0; i < (budget ? 5 : 9); i++) {
          const s = start + R() * 16,
            d = 2.55 + R() ** 2 * 6
          if (reserved(s, d * f, 0.43) || bridge(s, piece(s))) continue
          const [X, Y, Z] = site(s, d * f)
          if (sea && Y < -1.62) continue
          if (
            (r === 10 || r === 12 || r === 13) &&
            f === side &&
            stop >= 0 &&
            abs(s - leg * span - stops[stop]) < 3.6 &&
            d > 3.44
          )
            continue
          if (r === 11 && i % 2 === 0) mooncap(X, Y, Z, 0.53 + R() * 0.82, false)
          else if (r === 13 && i % 3 === 0) geode(X, Y, Z, 0.32 + R() * 0.63)
          else {
            const size = 0.37 + R() * Math.min(1.78, d - 2)
            stone(X, Y, Z, r === 12 ? size * 0.45 : size)
            if (r === 10 || r === 11) b.add('ball', p[6], X, Y + 0.37 * size, Z, size, 0.53 * size)
          }
        }
      }
    }
    function deck(s, apron) {
      const right = apron ? 6.94 : 1.86
      const corner = (t, d) => [x(t) + d, y(t) - 0.006 - 0.023 * Math.min(2, abs(d)), -t]
      const base = (t, d) => [x(t) + d, y(t) - 0.231, -t]
      soil.quad(base(s, -1.85), base(s, 1.85), base(s + 1, 1.85), base(s + 1, -1.85), p[4])
      for (const d of [-1.84, right]) {
        soil.quad(corner(s, d), base(s, d), base(s + 1, d), corner(s + 1, d), p[4])
      }
      if (apron) {
        // Carry the planks across the pullout on an open timber frame.
        soil.quad(base(s, 1.63), base(s, right), base(s + 1, right), base(s + 1, 1.63), p[4])
        if (cartDistance(s) === 5 || cartDistance(s + 1) === 5) {
          const u = cartDistance(s) === 5 ? s : s + 1
          soil.quad(corner(u, 1.81), corner(u, right), base(u, right), base(u, 1.81), p[4])
        }
        if (s % 2 === 0) b.add('bole', p[4], x(s) + 6.68, y(s) - 2.1, -s, 0.21, 3.94)
      }
      for (let j = 0; j < 3; j++) {
        const a = s + j / 3,
          end = a + 0.321
        const plank = tint(r === 8 ? '#be7549' : '#d19862', 0.88 + R() * 0.27)
        const l = -1.86 - 0.038 * R(),
          h = right + 0.038 * R()
        for (const [u, v] of [
          [l, 0],
          [0, h],
        ]) {
          soil.quad(corner(a, u), corner(a, v), corner(end, v), corner(end, u), plank)
        }
      }
      for (const f of [-1, 1]) {
        if (f > 0 && apron) {
          if (cartDistance(s) === 5) b.add('stick', p[4], x(s) + 1.78, y(s) - 1.27, -s, 0.21, 4.12)
          continue
        }
        const d = f * 1.78
        if (s % 3 === 0 || (f === 1 && cartDistance(s) === 5)) {
          b.add('bole', p[4], x(s) + d, y(s) - 1.27, -s, 0.19, 4.12)
          if (budget) b.add('stick', '#c99258', x(s) + d, y(s) + 0.719, -s, 0.218, 0.15)
          else
            turn(x(s) + d, y(s), -s, 5, [
              [0.443, 0.097],
              [0.52, 0.097, '#dfb974'],
              [0.63, 0.094, '#6d3c26'],
              [0.649, 0.132, '#9b5a33'],
              [0.761, 0.132, '#c28648'],
              [0.811, 0.084, '#f3c07a'],
              [0.812, 0, '#d6a362'],
            ])
          if (s % 12 === 0) lights.add('ball', '#ffe798', x(s) + d, y(s) + 0.91, -s, 0.117, 0.24)
        }
        if (!budget) {
          const a = x(s) + d,
            h = y(s),
            u = x(s + 1) + d,
            v = y(s + 1)
          const center = s % 3 === 0 ? 0.29 : 0.245,
            end = s % 3 === 2 ? 0.29 : 0.245
          b.quad(
            [a, h + center, -s],
            [a, h + center + 0.029, -s],
            [u, v + end + 0.029, -s - 1],
            [u, v + end, -s - 1],
            color('#b38553'),
          )
        }
        const a = y(s) + 0.6,
          c = y(s + 1) + 0.6,
          u = x(s) + d,
          v = x(s + 1) + d
        b.add(
          'cube',
          p[4],
          (u + v) * 0.5,
          (a + c) * 0.5,
          -s - 0.5,
          0.078,
          0.076,
          Math.hypot(1, v - u, c - a) + 0.039,
          -Math.atan(v - u),
          0,
          Math.atan2(c - a, Math.hypot(1, v - u)),
        )
      }
    }
    if (!detail) {
      let prev
      for (let s = start; s <= start + 16; s++) {
        const { elevations, first, last, blend } = rows[s - start]
        const center = x(s),
          scale = clamp(width(s) / 1.62, 0.9, 1.1)
        const row = axes.map((d, i) => [center + d * (abs(d) < 2.04 ? scale : 1), elevations[i], -s])
        if (prev) {
          const onDeck = bridge(s - 1, piece(s - 1))
          const apron = onDeck && cartDistance(s - 0.5) < 5
          if (onDeck) deck(s - 1, apron)
          for (let i = 1; i < axes.length; i++) {
            const d = (axes[i - 1] + axes[i]) * 0.5,
              a = abs(d)
            const u = R(),
              idx = a <= 1.55 ? 3 : 0
            let col = colors[first][idx]
            if (blend) col = col.clone().lerp(colors[last][idx], blend)
            if (a < 1.81 && a > 1.53) col = col.clone().lerp(colors[first][3], u * 0.5 + 0.3)
            if (onDeck && a < 2.04) continue
            const shade =
              a < 1.54
                ? 0.955 + 0.079 * u
                : 0.89 +
                  0.12 * u +
                  0.08 * sin(0.55 * axes[i] + s * 0.37) +
                  0.095 * cos(s * 0.19 - 0.41 * axes[i])
            soil.tri(prev[i - 1], prev[i], row[i - 1], tint(col, shade, swatch))
            soil.tri(prev[i], row[i], row[i - 1], tint(col, shade + 0.046 * (R() - 0.5), swatch))
          }
        }
        prev = row
      }
      for (let s = start; s < start + 16; s++) {
        const m = ((s % span) + span) % span,
          id = piece(s)
        if (
          (id === 8 && [48, 102, 208, 257].includes(m)) ||
          ((id === 1 || id === 3 || id === 7 || id === 5) && [54, 218].includes(m))
        )
          gate(s)
        if (id === 2 && [74, 227].includes(m)) beacon(s)
        if (id === 9 && [62, 124, 209, 259].includes(m)) jetty(s, m % 2 ? 10 : -10)
      }
      const village =
        r < 10 &&
        (k === 1 || (k > 2 && k % 5 === 1)) &&
        r !== 8 &&
        r !== 9 &&
        r !== 4 &&
        !bridge(start + 7, r)
      const side = sea || cartDistance(start + 7) < 7 ? -1 : k === 1 ? 1 : R() < 0.5 ? -1 : 1
      if (village) {
        cottage(...site(start + 7, side * 9.6), r === 0 || r === 7)
        if (!sea && k !== 1) cottage(...site(start + 12, side * 13.2), false)
        for (let i = 0; i < 7; i++) {
          const s = start + i * 2,
            d = side * 2.95
          if (reserved(s, d, 2)) continue
          const [X, Y, Z] = site(s, d)
          b.add('bole', p[4], X, Y + 0.42, Z, 0.15, 1.21)
          if (i !== 4)
            for (const n of [0.39, 0.78]) {
              const [tx, ty] = site(s + 2, d)
              b.add(
                'cube',
                '#af7443',
                (X + tx) * 0.5,
                (ty + Y) * 0.5 + n,
                Z - 1,
                0.11,
                0.14,
                Math.hypot(tx - X, 2) + 0.1,
                -Math.atan2(tx - X, 2),
                0,
                Math.atan2(ty - Y, 2),
              )
            }
        }
      }
      if (r === 8) {
        lantern(start + 4, -1)
        lantern(start + 11, 1)
      } else if (r < 10 && k % 2 === 0) lantern(start + (k === 0 ? 6 : 11.2), k % 4 ? 1 : -1)
      if (r >= 10) scenicRoutes()
      else if (r === 8 || r === 9) {
        for (let i = 0; i < (budget ? 2 : 3); i++) {
          const f = i === 0 ? -1 : i === 1 ? 1 : k % 2 ? 1 : -1
          const d = (r === 8 ? 15.6 + R() * 6 : 22 + R() * 14) + (i === 2 ? 19 : 0)
          const s = start + R() * 16
          stack(s, f * d, (r === 9 ? 7 : 10) + R() * (i === 2 ? 26 : 15), 3.2 + R() * 4.6)
        }
        if (r === 8) {
          for (let i = 0; i < (budget ? 10 : 18); i++) {
            const s = start + 16 * R(),
              d = i % 3 ? -(3.2 + R() * 7) : 3.56 + R() * 3.2
            if (reserved(s, d, 2)) continue
            const [X, Y, Z] = site(s, d)
            if (Y > -1.62) bamboo(X, Y - 0.16, Z, 4 + R() * 6.54, (R() - 0.5) * 0.235)
          }
        }
      } else {
        const count = (r === 1 ? 67 : r === 5 ? 21 : r === 0 || r === 7 ? 26 : 44) * (budget ? 0.68 : 1)
        for (let i = 0; i < count; i++) {
          const s = start + 16 * R(),
            f = R() < 0.5 ? -1 : 1,
            a = 3.8 + R() ** 1.67 * 62
          if (
            reserved(s, f * a, 3) ||
            (sea && a > 4.2 && (f > 0 || r === 4)) ||
            (village && side === f && a < 16) ||
            (k >= 0 && k <= 2 && ((f === 1 && a < 16) || (s > 9 && a < 9) || a > 20)) ||
            bridge(s, piece(s))
          )
            continue
          const [X, Y, Z] = site(s, a * f),
            h = (2.1 + R() * 5) * (a > 16 ? 1.24 : 1) * (r === 0 ? 0.85 : 1)
          if (sea && Y < -1.6) continue
          if (r === 5) {
            if (a < 13) cactus(X, Y, Z, h * 0.44)
            else
              for (let j = 0; j < 3; j++)
                b.add(
                  'stick',
                  tint(p[8], 1 + 0.26 * j),
                  X,
                  Y + h * (0.2 + j * 0.42),
                  Z,
                  h * (1.52 - j * 0.39),
                  h * (1.1 - j * 0.26),
                )
          } else if (r === 3 || (r !== 6 && r !== 1 && R() < (r === 0 ? 0.36 : 0.55)))
            leafy(X, Y - 0.38, Z, h * 0.8, a)
          else pine(X, Y - 0.5, Z, h, a)
        }
      }
      for (let i = 0; r < 10 && i < (budget ? 20 : 33); i++) {
        const d = (2.27 + R() ** 2 * 15) * (R() < 0.5 ? -1 : 1),
          s = start + 16 * R()
        if (reserved(s, d, 2.5) || bridge(s, piece(s))) continue
        const [X, Y, Z] = site(s, d)
        if (Y < -1.55 && sea) continue
        if (i % 2 || r === 5 || r === 6) stone(X, Y, Z, abs(d) > 6 ? R() * 4 + 0.54 : R() * 0.88 + 0.1)
        else
          b.add(
            'ball',
            tint(p[2], 0.54 + R() * 0.7),
            X,
            Y + 0.14,
            Z,
            1.33,
            1.32 * R() + 0.47,
            1.16,
            R() * PI,
          )
      }
      if (sea) lake()
      group.add(soil.mesh(main, false, start))
      if (b.count) group.add(b.mesh(main, true, start))
      if (lights.count) group.add(lights.mesh(lampMat, false, start))
    } else {
      for (let i = 0; i < (budget ? 44 : 79); i++) {
        const d = R() ** 0.45 * 1.87 * (R() < 0.5 ? 1 : -1),
          s = start + R() * 16
        if (bridge(s, piece(s)) || reserved(s, d)) continue
        const [X, Y, Z] = site(s, d),
          size = 0.024 + R() * 0.096
        b.add(
          'bud',
          tint(r === 10 || r === 13 ? p[7] : p[3], R() < 0.35 ? 1.35 : r === 10 ? 0.94 : 0.58),
          X,
          Y + 0.002,
          Z,
          size * 1.37,
          size * 0.39,
          size,
          R() * 3,
        )
      }
      const count =
        (budget ? 462 : 792) * (r === 6 ? 0.14 : r === 5 ? 0.28 : r === 13 ? 0.18 : r >= 10 ? 0.67 : 1)
      for (let i = 0; i < count; i++) {
        const d = (1.76 + R() ** 1.67 * 6) * (R() < 0.5 ? 1 : -1),
          s = start + R() * 16
        if (reserved(s, d, 0.52) || bridge(s, piece(s))) continue
        const [X, Y, Z] = site(s, d)
        if (sea && Y < -1.62) continue
        const h = (0.11 + R() * 0.29) * (r === 4 ? 2 : 1),
          c = tint(i % 4 ? p[1] : p[2], 0.65 + R() * 0.66, swatch)
        for (let j = 0; j < 3; j++) {
          const dx = (j - 1) * 0.102
          grass.tri(
            [X + dx - 0.065, Y - 0.065, Z],
            [X + dx + 0.062, Y - 0.065, Z + 0.02],
            [X + dx * 1.56 + 0.06, Y + h * R() + 0.08, Z - 0.084],
            c,
          )
        }
        if (i % (budget ? 7 : 10) === 0) {
          const tall = r === 0 || r === 7 || r === 4
          const flower = i % 3 ? tint(p[7], 0.8 + R() * 0.4) : color(i % 2 ? '#fff7ce' : '#ffac22')
          for (let j = 0; j < 3; j++) {
            const a = X + (R() - 0.5) * 0.33,
              z = Z + R() * 0.44,
              top = Y + 0.22 + R() * 0.43
            grass.tri([a - 0.026, Y - 0.13, z], [a + 0.026, Y - 0.13, z], [a + 0.06, top, z], p[2])
            if (tall && i % 3) {
              for (let n = 0; n < (budget ? 2 : 3); n++)
                grass.add(
                  'bud',
                  tint(flower, 0.81 + n * 0.26, swatch),
                  a + 0.05 + n * 0.013,
                  top + n * 0.078,
                  z,
                  0.142 - 0.027 * n,
                  0.172,
                )
            } else grass.add('bud', flower, a + 0.05, top, z, 0.175, 0.131)
          }
        }
      }
      if (b.count) group.add(b.mesh(main, false, start))
      if (grass.count) group.add(grass.mesh(grassMat, false, start))
    }
    return group
  }
  return { stretch, x, y, path, slope, bridge, waterRegion, wind, Batch, main, colors, lampMat }
})()
