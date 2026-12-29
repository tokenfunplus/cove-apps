/* The two walkers face local -Z. Distances are in metres. */
window.makeTraveler = function makeTraveler() {
  const T = THREE
  const { sin, cos, pow, PI, sqrt, abs, acos, atan2, max, min, exp } = Math
  const tau = PI * 2
  const clamp = (t) => max(0, min(t, 1))
  const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
  const lerp = (a, b, t) => a + (b - a) * t
  const point = (x, y, z) => new T.Vector3(x, y, z)
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  const dye = []
  const shell = { shade: 1 },
    seam = { shade: 0.64 },
    lining = { shade: 0.38 }
  const skin = 0xda8959,
    hair = 0x49291f,
    leather = 0x64372b,
    boot = 0x433130
  const ochre = 0xba6432,
    straw = 0xf6d392,
    brass = 0xffb64c,
    cream = 0xffefc5
  const wool = 0x273d4e,
    moss = 0x276059,
    jade = 0x4f8a72
  const red = 0xf44125,
    brick = 0xab271c
  function joint(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    if (parent) parent.add(g)
    return g
  }

  // Batch every rigid part, including its trim, into one draw. Cross-sections
  // can taper, bend and shift to give the cloth and animals distinct contours.
  function sculpt(parent, build) {
    const positions = [],
      colors = [],
      patches = []
    let transform = new T.Matrix4()
    function at([x, y, z], rotate, draw) {
      const previous = transform
      const rotation = Array.isArray(rotate)
        ? new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotate))
        : rotate
      transform = previous.clone().multiply(rotation.setPosition(x, y, z))
      draw()
      transform = previous
    }
    function loft(color, rows, sides = 10, power = 1, deform, caps = true) {
      const begin = colors.length
      const c = new T.Color(color.shade ? 0xffbd46 : (color.wool ?? color))
      const curve = (n) => Math.sign(n) * pow(abs(n), power)
      function tri(a, b, d) {
        for (const v of [a, b, d]) {
          positions.push(v.x, v.y, v.z)
          colors.push(c.r, c.g, c.b)
        }
      }
      let bottom
      for (let j = 0; j < rows.length; j++) {
        const [y, w, d = w, x = 0, z = 0] = rows[j]
        const ring = []
        for (let i = 0; i < sides; i++) {
          const angle = ((i + 0.5) * tau) / sides
          const p = point(x + w * curve(cos(angle)), y, z + d * curve(sin(angle)))
          if (deform) deform(p, angle, j)
          ring.push(p.applyMatrix4(transform))
        }
        for (let i = 0; i < sides; i++) {
          const k = (i + 1) % sides
          if (bottom) {
            tri(bottom[i], ring[i], ring[k])
            tri(bottom[i], ring[k], bottom[k])
          } else if (caps && i >= 2) tri(ring[0], ring[i - 1], ring[i])
          if (caps && j === rows.length - 1 && i >= 2) tri(ring[0], ring[i], ring[i - 1])
        }
        bottom = ring
      }
      if (color.shade || color.wool)
        patches.push({ begin, end: colors.length, shade: color.shade, wool: color.wool })
    }
    function bead(color, x, y, z, w, h = w, d = w, sides = 6) {
      loft(
        color,
        [
          [y - h, w * 0.33, d * 0.33, x, z],
          [y - 0.44 * h, w * 0.93, d * 0.93, x, z],
          [y + 0.32 * h, w, d, x, z],
          [y + h, w * 0.36, d * 0.36, x, z],
        ],
        sides,
      )
    }
    function rod(color, a, b, r, end = r, sides = 6) {
      const dir = point(...b).sub(point(...a)),
        len = dir.length()
      const align = new T.Quaternion().setFromUnitVectors(point(0, 1, 0), dir.normalize())
      at(a, new T.Matrix4().makeRotationFromQuaternion(align), () =>
        loft(
          color,
          [
            [0, r],
            [len, end],
          ],
          sides,
        ),
      )
    }
    function box(color, x, y, z, w, h, d) {
      loft(
        color,
        [
          [y - h, w, d, x, z],
          [y + h, w, d, x, z],
        ],
        4,
        0.02,
      )
    }
    // Two-sided cutouts for stitching, leather appliques and points of fur.
    function patch(color, ...corners) {
      const c = new T.Color(color)
      const points = corners.map((v) => point(...v).applyMatrix4(transform))
      for (let i = 2; i < points.length; i++) {
        const a = points[0],
          b = points[i - 1],
          d = points[i]
        for (const v of [a, b, d, d, b, a]) {
          positions.push(v.x, v.y, v.z)
          colors.push(c.r, c.g, c.b)
        }
      }
    }
    build({ loft, bead, rod, at, box, patch })
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    // Pack static vertex attributes. Normalized 16-bit linear color retains
    // the darkest dye shades and allows recoloring without reallocating.
    geometry.setAttribute(
      'color',
      new T.Uint16BufferAttribute(
        colors.map((v) => Math.round(v * 65535)),
        3,
        true,
      ),
    )
    geometry.computeVertexNormals()
    const normals = geometry.attributes.normal.array
    geometry.setAttribute(
      'normal',
      new T.Int8BufferAttribute(
        normals.map((v) => Math.round(v * 127)),
        3,
        true,
      ),
    )
    const part = new T.Mesh(geometry, material)
    part.castShadow = part.receiveShadow = true
    parent.add(part)
    if (patches.length) dye.push({ patches, attribute: geometry.attributes.color })
    return part
  }

  const root = joint(),
    body = joint(root),
    head = joint(body, 0, 0.48, -0.01)
  sculpt(body, ({ loft, rod, box, bead, patch }) => {
    loft(lining, [
      [-0.093, 0.267, 0.18],
      [-0.046, 0.277, 0.19],
    ])
    loft(
      shell,
      [
        [-0.068, 0.293, 0.202],
        [-0.018, 0.298, 0.2],
        [0.142, 0.236, 0.16],
        [0.318, 0.262, 0.179],
        [0.399, 0.248, 0.147],
        [0.454, 0.138, 0.133],
      ],
      12,
      0.84,
    )
    loft(
      seam,
      [
        [-0.038, 0.299, 0.203],
        [-0.021, 0.299, 0.203],
      ],
      12,
      0.84,
    )
    box(seam, 0, 0.188, -0.17, 0.014, 0.19, 0.013)
    for (const y of [0.09, 0.215, 0.34]) bead(brass, 0, y, -0.185, 0.016, 0.016, 0.01)
    for (const sign of [-1, 1]) {
      const x = sign * 0.177
      patch(
        0x784632,
        [sign * 0.072, 0.111, -0.163],
        [sign * 0.185, 0.079, -0.133],
        [sign * 0.193, 0.049, -0.14],
        [sign * 0.072, 0.083, -0.176],
      )
      patch(
        0xf4c674,
        [sign * 0.075, 0.106, -0.166],
        [sign * 0.184, 0.075, -0.137],
        [sign * 0.185, 0.067, -0.14],
        [sign * 0.075, 0.098, -0.17],
      )
      rod(leather, [x, 0.389, 0.186], [x, 0.416, -0.04], 0.042, 0.041)
      rod(leather, [x, 0.425, -0.025], [x, 0.302, -0.141], 0.041, 0.033)
      rod(leather, [x, 0.31, -0.143], [sign * 0.198, 0.145, -0.112], 0.034, 0.026)
      box(ochre, x, 0.304, -0.171, 0.03, 0.034, 0.009)
      box(brass, x, 0.305, -0.183, 0.032, 0.009, 0.006)
      rod(leather, [sign * 0.19, 0.161, -0.108], [sign * 0.238, 0.113, 0.192], 0.03)
    }
    loft(
      { wool: brick },
      [
        [0.388, 0.169, 0.149],
        [0.416, 0.237, 0.193],
        [0.452, 0.23, 0.22],
      ],
      12,
    )
    loft(
      { wool: red },
      [
        [0.404, 0.179, 0.18],
        [0.447, 0.238, 0.237],
        [0.508, 0.231, 0.224],
        [0.53, 0.184, 0.204],
      ],
      14,
      1,
      (v, a) => {
        v.y += sin(a * 2) * 0.021
      },
    )
    loft(
      { wool: 0xff7950 },
      [
        [0.461, 0.241, 0.241],
        [0.474, 0.241, 0.24],
      ],
      14,
      1,
      (v, a) => {
        v.y += sin(a * 2) * 0.021
      },
    )
    bead({ wool: red }, -0.183, 0.449, 0.105, 0.106, 0.077, 0.095)
  })

  sculpt(head, ({ loft, bead, rod, at, patch }) => {
    // Locks beneath the brim and a spray of freckles for the occasional turn.
    loft(
      skin,
      [
        [0, 0.14, 0.17, 0, -0.034],
        [0.05, 0.214, 0.222, 0, -0.023],
        [0.169, 0.258, 0.244],
        [0.29, 0.243, 0.234],
        [0.339, 0.186, 0.166],
      ],
      14,
      0.88,
    )
    bead(hair, 0, 0.215, 0.088, 0.273, 0.211, 0.185, 12)
    for (let i = 0; i < 13; i++) {
      const a = (i * tau) / 13,
        front = cos(a) < -0.32
      const y = front ? 0.302 : 0.15 + 0.021 * sin(i * 7)
      bead(i % 3 ? hair : 0x603627, 0.208 * sin(a), y, 0.203 * cos(a), 0.074, 0.115, 0.077, 7)
    }
    for (const sign of [-1, 1]) {
      bead(skin, 0.251 * sign, 0.114, -0.055, 0.044, 0.06, 0.045)
      bead(0xb46242, 0.273 * sign, 0.114, -0.079, 0.021, 0.032, 0.032)
      // The brows follow the planes of the cheeks.
      patch(
        hair,
        [sign * 0.076, 0.191, -0.24],
        [sign * 0.111, 0.201, -0.233],
        [sign * 0.137, 0.192, -0.217],
        [sign * 0.113, 0.191, -0.234],
        [sign * 0.076, 0.181, -0.241],
      )
      bead(0x38201f, 0.107 * sign, 0.139, -0.234, 0.022, 0.034, 0.015, 8)
      bead(cream, 0.109 * sign, 0.151, -0.247, 0.007)
      bead(0xc96549, 0.152 * sign, 0.088, -0.215, 0.036, 0.013, 0.009)
      for (let j = 0; j < 3; j++)
        bead(0x8c4634, sign * (0.122 + j * 0.017), 0.099 + 0.009 * (j % 2), -0.223 + j * 0.008, 0.005)
      rod(leather, [0, 0.061, -0.253], [0.029 * sign, 0.068, -0.25], 0.004)
    }
    bead(0xcd7647, 0, 0.106, -0.26, 0.023, 0.017, 0.016)
    at([0, 0.287, 0], [0.013, 0, 0.061], () => {
      const wave = (p, a) => {
        p.y += 0.054 * cos(2 * a) + 0.011 * sin(3 * a)
      }
      loft(
        0x86512e,
        [
          [-0.016, 0.247, 0.23],
          [-0.042, 0.45, 0.424],
          [-0.021, 0.471, 0.446],
        ],
        20,
        1,
        wave,
      )
      loft(
        0xe5a350,
        [
          [-0.026, 0.477, 0.453],
          [0.002, 0.481, 0.456],
          [0.013, 0.444, 0.429],
          [0.032, 0.25, 0.247],
        ],
        20,
        1,
        wave,
      )
      loft(
        0xd99041,
        [
          [-0.023, 0.31, 0.288],
          [0.074, 0.299, 0.284],
          [0.18, 0.244, 0.233, 0, -0.021],
          [0.197, 0.194, 0.192, 0, -0.025],
          [0.181, 0.117, 0.135, 0, -0.025],
        ],
        16,
      )
      loft(
        leather,
        [
          [0.018, 0.313, 0.299],
          [0.086, 0.309, 0.291],
          [0.093, 0.299, 0.283],
        ],
        16,
      )
      loft(
        ochre,
        [
          [0.028, 0.314, 0.301],
          [0.039, 0.315, 0.302],
        ],
        16,
      )
      // Crossed stitches on a leather band and a fine bound brim.
      for (let i = 0; i < 16; i++) {
        const a = (tau * i) / 16
        at([0.307 * cos(a), 0.064, 0.29 * sin(a)], [0, Math.PI / 2 - a, 0], () => {
          patch(0xe5ad63, [-0.022, 0.006, 0], [0.016, 0.006, 0], [0.022, -0.005, 0], [-0.016, -0.005, 0])
        })
      }
      loft(
        0xfad68d,
        [
          [-0.011, 0.48, 0.456],
          [-0.001, 0.484, 0.459],
        ],
        20,
        1,
        wave,
        false,
      )
      // Speckled kingfisher feather and its little brass pin.
      at([0.244, 0.057, 0.181], [0.16, 0.22, -0.68], () => {
        loft(
          0x185c63,
          [
            [0, 0.005, 0.006],
            [0.134, 0.053, 0.016],
            [0.235, 0.047, 0.014, -0.01],
            [0.324, 0.002, 0.003, -0.047],
          ],
          6,
        )
        loft(
          0x78bead,
          [
            [0.112, 0.054, 0.018],
            [0.16, 0.057, 0.018, -0.003],
            [0.237, 0.046, 0.016, -0.011],
            [0.322, 0.004, 0.003, -0.046],
          ],
          6,
        )
        loft(
          cream,
          [
            [0.189, 0.052, 0.019, -0.006],
            [0.219, 0.05, 0.017, -0.009],
          ],
          6,
        )
        rod(straw, [0, 0, 0.018], [0, 0.226, 0.018], 0.006, 0.002)
        rod(straw, [0, 0.226, 0.018], [-0.041, 0.309, 0.007], 0.003, 0.001)
      })
      bead(brass, 0.236, 0.061, 0.194, 0.035)
      bead(moss, 0.242, 0.065, 0.218, 0.022)
    })
  })

  const pack = joint(body, 0, 0.175, 0.253)
  sculpt(pack, ({ loft, rod, bead, box, at, patch }) => {
    // Leather base, canvas flap, brass closures and a stitched mountain patch.
    loft(
      0x183f3c,
      [
        [-0.237, 0.185, 0.108],
        [-0.198, 0.25, 0.153],
        [0.14, 0.246, 0.144],
        [0.23, 0.202, 0.081],
      ],
      12,
      0.47,
    )
    loft(
      moss,
      [
        [-0.191, 0.246, 0.15],
        [-0.122, 0.258, 0.165],
        [0.08, 0.257, 0.166],
        [0.165, 0.238, 0.157],
      ],
      12,
      0.46,
    )
    loft(
      ochre,
      [
        [-0.238, 0.204, 0.123],
        [-0.208, 0.253, 0.152],
        [-0.164, 0.259, 0.165],
      ],
      12,
      0.5,
    )
    loft(
      leather,
      [
        [-0.182, 0.259, 0.165],
        [-0.158, 0.263, 0.167],
      ],
      12,
      0.5,
    )
    loft(
      0x163e36,
      [
        [-0.025, 0.17, 0.188],
        [0.008, 0.249, 0.202],
        [0.052, 0.26, 0.193],
      ],
      12,
      0.54,
    )
    loft(
      jade,
      [
        [-0.012, 0.187, 0.19],
        [0.027, 0.26, 0.204],
        [0.14, 0.269, 0.183],
        [0.211, 0.226, 0.134],
      ],
      12,
      0.54,
    )
    for (const sign of [-1, 1]) {
      const x = sign * 0.154
      box(leather, x, 0.073, 0.197, 0.029, 0.127, 0.016)
      box(ochre, x, 0.071, 0.209, 0.02, 0.122, 0.01)
      box(brass, x, 0.018, 0.22, 0.036, 0.031, 0.008)
      box(leather, x, 0.018, 0.229, 0.02, 0.017, 0.005)
      bead(brass, x, 0.015, 0.236, 0.006, 0.014, 0.005)
      box(leather, x, -0.126, 0.154, 0.022, 0.07, 0.013)
      for (const y of [0.078, 0.114]) box(0x733920, x, y, 0.22, 0.004, 0.007, 0.002)
      bead(brass, x, -0.079, 0.175, 0.009)
    }
    // A patch on the outer pocket.
    loft(
      0x223f35,
      [
        [-0.152, 0.086, 0.034, 0, 0.167],
        [-0.034, 0.107, 0.04, 0, 0.17],
      ],
      8,
      0.4,
    )
    loft(
      0x53806a,
      [
        [-0.136, 0.09, 0.042, 0, 0.169],
        [-0.042, 0.106, 0.047, 0, 0.169],
      ],
      8,
      0.4,
    )
    rod(cream, [0, 0.095, 0.205], [0, 0.095, 0.216], 0.069, 0.069, 6)
    rod(0x1f6559, [0, 0.095, 0.216], [0, 0.095, 0.22], 0.056, 0.056, 6)
    loft(
      cream,
      [
        [0.07, 0.041, 0.004, -0.008, 0.224],
        [0.124, 0.001, 0.003, 0.006, 0.224],
      ],
      5,
    )
    patch(0xc2dbad, [-0.004, 0.071, 0.23], [0.024, 0.106, 0.23], [0.042, 0.071, 0.23])
    patch(
      cream,
      [-0.093, -0.061, 0.219],
      [0.093, -0.061, 0.219],
      [0.091, -0.068, 0.219],
      [-0.091, -0.068, 0.219],
    )
    for (let j = -3; j <= 3; j++) box(straw, 0.024 * j, -0.126, 0.213, 0.007, 0.003, 0.002)
    bead(brass, -0.023, 0.115, 0.227, 0.01, 0.01, 0.004)
    // A side sleeve with the folded corners of a trail map visible.
    at([0.25, 0.076, -0.02], [0.16, 0.66, -0.14], () => {
      box(cream, 0, 0, 0, 0.058, 0.134, 0.023)
      patch(
        0x88bfa3,
        [-0.055, 0.13, 0.024],
        [-0.022, 0.116, 0.024],
        [0.054, 0.087, 0.024],
        [0.054, 0.061, 0.024],
        [-0.056, 0.102, 0.024],
      )
      box(0xb68945, -0.022, 0.068, 0.025, 0.003, 0.066, 0.002)
      box(0xb68945, 0.019, 0.068, 0.025, 0.003, 0.066, 0.002)
      box(moss, 0, -0.064, 0, 0.068, 0.078, 0.031)
      box(ochre, 0, -0.02, 0, 0.07, 0.017, 0.038)
    })
    // Blanket roll with exposed concentric folds.
    at([0, 0.235, 0.096], [0, 0, -1.535], () => {
      loft(
        straw,
        [
          [-0.344, 0.085],
          [-0.309, 0.11],
          [0, 0.103],
          [0.311, 0.111],
          [0.345, 0.084],
        ],
        14,
      )
      for (const sign of [-1, 1]) {
        const start = sign * 0.15
        for (const [offset, radius, color, width] of [
          [0.236, 0.11, 0xcd6745, 0.008],
          [0.274, 0.112, moss, 0.013],
          [0.304, 0.113, 0xcd6745, 0.005],
        ]) {
          const y = sign * offset
          loft(
            color,
            [
              [y - width, radius],
              [y + width, radius],
            ],
            14,
            1,
            undefined,
            false,
          )
        }
        loft(
          leather,
          [
            [start - 0.029, 0.116],
            [start + 0.029, 0.116],
          ],
          14,
        )
        loft(
          ochre,
          [
            [start - 0.018, 0.118],
            [start + 0.018, 0.118],
          ],
          14,
        )
        for (let k = 0; k < 4; k++) {
          const y = sign * (0.345 + 0.003 * k),
            r = 0.074 - 0.018 * k
          loft(
            k % 2 ? straw : 0xc28347,
            [
              [y - 0.002, r],
              [y + 0.002, r],
            ],
            10,
          )
        }
      }
    })
    // An enamel mug hanging from a leather loop.
    at([0.264, -0.052, 0.081], [0.14, 0.43, -0.29], () => {
      rod(leather, [0, 0.115, 0], [0, -0.01, 0], 0.014)
      loft(
        0x214c5c,
        [
          [-0.112, 0.065],
          [-0.098, 0.073],
          [0.01, 0.075],
        ],
        10,
      )
      loft(
        0xa6d8cd,
        [
          [-0.104, 0.068],
          [-0.094, 0.075],
          [-0.004, 0.076],
        ],
        10,
      )
      loft(
        cream,
        [
          [-0.012, 0.077],
          [0.005, 0.079],
        ],
        10,
      )
      rod(cream, [0.062, -0.01, 0], [0.107, -0.028, 0], 0.012)
      rod(cream, [0.107, -0.028, 0], [0.103, -0.08, 0], 0.012)
      rod(cream, [0.103, -0.08, 0], [0.064, -0.088, 0], 0.012)
    })
  })
  // The enamel pin sits between the straps, just above the flower beads.
  // Paint the same packaged paths as the journal without loading an SVG URL.
  let pin,
    pinned = -1
  function paintPin(ctx, n) {
    const svg = souvenir({ id: Math.floor(n / 6), chapter: Math.floor(n / 2) % 3, index: n % 2 })
    const art = new DOMParser().parseFromString(svg, 'text/html').querySelector('svg')
    function paint(el) {
      ctx.save()
      const m = el.transform?.baseVal.consolidate()?.matrix
      if (m) ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f)
      if (el.hasAttribute('stroke')) ctx.strokeStyle = el.getAttribute('stroke')
      if (el.hasAttribute('stroke-width')) ctx.lineWidth = Number(el.getAttribute('stroke-width'))
      if (el.hasAttribute('stroke-dasharray'))
        ctx.setLineDash(el.getAttribute('stroke-dasharray').split(' ').map(Number))
      if (el.localName === 'g' || el.localName === 'svg') {
        for (const part of el.children) paint(part)
      } else {
        const shape = new Path2D(el.getAttribute('d') || '')
        if (el.localName === 'circle')
          shape.arc(+el.getAttribute('cx'), +el.getAttribute('cy'), +el.getAttribute('r'), 0, tau)
        const fill = el.getAttribute('fill')
        if (fill && fill !== 'none') {
          ctx.fillStyle = fill
          ctx.fill(shape)
        }
        ctx.stroke(shape)
      }
      ctx.restore()
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    const rim = ctx.createLinearGradient(0, 0, 128, 128)
    rim.addColorStop(0, '#b26730')
    rim.addColorStop(0.32, '#fff2a5')
    rim.addColorStop(0.68, '#ffb539')
    rim.addColorStop(1, '#814322')
    ctx.fillStyle = rim
    ctx.fillRect(0, 0, 128, 128)
    ctx.setTransform(1.9, 0, 0, 1.9, 3.2, 3.2)
    ctx.lineJoin = ctx.lineCap = 'round'
    paint(art)
  }
  function wear(n) {
    if (n === pinned) return
    pinned = n
    if (pin) pin.visible = false
    if (!Number.isInteger(n) || n < 0 || n >= 24 || typeof souvenir !== 'function') return
    try {
      const canvas = pin?.material.map.image ?? document.createElement('canvas')
      if (!pin) canvas.width = canvas.height = 128
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      paintPin(ctx, n)
      if (!pin) {
        const map = new T.CanvasTexture(canvas)
        map.colorSpace = T.SRGBColorSpace
        const shape = new T.CylinderGeometry(0.118, 0.111, 0.042, 32).rotateX(PI / 2)
        const { position, normal, uv } = shape.attributes
        for (let i = 0; i < position.count; i++) {
          if (normal.getZ(i) > 0.99)
            uv.setXY(i, 0.5 + position.getX(i) / 0.236, 0.5 + position.getY(i) / 0.236)
          else uv.setXY(i, 0.88, 0.07)
        }
        pin = new T.Mesh(shape, new T.MeshLambertMaterial({ map }))
        pin.position.set(0, 0.076, 0.226)
        pin.rotation.x = -0.06
        pack.add(pin)
      }
      pin.material.map.needsUpdate = true
      pin.visible = true
    } catch {
      // Retain the stitched mountain on a host without canvas path support.
      if (pin) pin.visible = false
    }
  }
  const lamp = joint(pack, -0.267, 0.08, 0.136)
  sculpt(lamp, ({ rod, loft }) => {
    rod(ochre, [0, 0, 0], [0, -0.062, 0], 0.008)
    loft(
      brass,
      [
        [-0.078, 0.065],
        [-0.056, 0.062],
        [-0.03, 0.026],
      ],
      8,
    )
    loft(
      boot,
      [
        [-0.19, 0.066],
        [-0.17, 0.071],
        [-0.162, 0.061],
      ],
      8,
    )
    for (let j = 0; j < 4; j++) {
      const x = 0.056 * cos((j * PI) / 2 + 0.77),
        z = 0.056 * sin((j * PI) / 2 + 0.77)
      rod(ochre, [x, -0.069, z], [x, -0.177, z], 0.007)
    }
  })
  const glow = new T.Mesh(
    new T.CylinderGeometry(0.047, 0.053, 0.089, 8),
    new T.MeshBasicMaterial({ color: 0xffc261 }),
  )
  glow.position.y = -0.12
  lamp.add(glow)

  // Two cloth tails share a single mesh. Recompute their bend and twist, but
  // keep the vertices, weave stripes and index buffer between frames.
  const bands = 28,
    stride = bands + 1
  const ribbon = new T.BufferGeometry()
  const thread = new T.BufferAttribute(new Float32Array(stride * 12), 3)
  const triangles = [],
    weave = []
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i <= bands; i++) {
      const k = (side * stride + i) * 2
      if (i < bands) triangles.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
      const color = new T.Color(
        i === bands - 3 || i === bands - 6 ? straw : i === bands - 1 ? brick : side ? 0xcc331c : red,
      )
      weave.push(color.r, color.g, color.b, color.r, color.g, color.b)
    }
  }
  ribbon.setAttribute('position', thread)
  ribbon.setAttribute('color', new T.Float32BufferAttribute(weave, 3))
  ribbon.setIndex(triangles)
  const scarf = new T.Mesh(ribbon, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  scarf.frustumCulled = false
  scarf.castShadow = true
  body.add(scarf)
  function stream(time, motion, rest) {
    for (let side = 0; side < 2; side++) {
      const breeze = sin(time * 1.25 + 0.6 * side)
      const wind = motion + 0.15 * breeze
      const length = (side ? 0.55 : 0.87) - 0.12 * rest
      for (let i = 0; i <= bands; i++) {
        const t = i / bands,
          d = t * length
        const wave = 4.7 * time - 12 * d + side
        const reach = (1 - exp(-6 * d)) * 0.186
        const x = -0.2 - reach - d * (0.14 + 0.29 * wind + 0.06 * sin(wave)) - 0.07 * side * t
        const y = 0.459 - d * (0.745 - 0.52 * wind + 0.095 * sin(wave + 0.8) + side * 0.2) + rest * d * 0.33
        const z = 0.11 + reach * 0.7 + d * (0.45 + 0.28 * wind + 0.07 * cos(wave) + 0.18 * side)
        const twist = 0.43 * sin(wave + 0.4) + 0.45 - t * 0.79
        const w = (side ? 0.046 : 0.068) * (1 - t * 0.17)
        for (let k = 0; k < 2; k++) {
          const a = k ? w : -w
          thread.setXYZ(
            (side * stride + i) * 2 + k,
            x - a * sin(twist) - (i === bands && k ? 0.024 : 0),
            y + a * 0.92,
            z - a * cos(twist),
          )
        }
      }
    }
    thread.needsUpdate = true
    ribbon.computeVertexNormals()
  }

  const legs = [],
    arms = []
  for (const sign of [-1, 1]) {
    const thigh = joint(root),
      shin = joint(thigh, 0, -0.37, 0),
      foot = joint(shin, 0, -0.37, 0)
    legs.push({ sign, thigh, shin, foot })
    sculpt(thigh, ({ loft }) => {
      loft(wool, [
        [-0.405, 0.067],
        [-0.335, 0.104],
        [-0.147, 0.121],
        [-0.066, 0.131],
        [0.022, 0.105],
      ])
    })
    sculpt(shin, ({ loft, patch }) => {
      loft(wool, [
        [-0.168, 0.073],
        [-0.121, 0.093],
        [-0.032, 0.104],
        [0.017, 0.103],
        [0.081, 0.074],
      ])
      for (const side of [-1, 1]) {
        patch(
          0x3c5363,
          [0, 0.042, -0.093],
          [side * 0.061, 0.026, -0.085],
          [side * 0.06, -0.04, -0.084],
          [0, -0.065, -0.102],
        )
        patch(
          0x84938c,
          [0.027 * side, -0.052, -0.105],
          [0.043 * side, -0.044, -0.1],
          [0.043 * side, -0.04, -0.1],
          [0.027 * side, -0.048, -0.105],
        )
      }
      loft(0x41505a, [
        [-0.154, 0.096],
        [-0.109, 0.098],
        [-0.098, 0.086],
      ])
      loft(straw, [
        [-0.26, 0.064],
        [-0.16, 0.076],
        [-0.14, 0.074],
      ])
      loft(brick, [
        [-0.219, 0.074],
        [-0.193, 0.075],
      ])
    })
    sculpt(foot, ({ loft, rod, box, patch }) => {
      loft(
        boot,
        [
          [-0.088, 0.087, 0.143, 0, -0.041],
          [-0.078, 0.099, 0.156, 0, -0.046],
          [-0.048, 0.098, 0.157, 0, -0.046],
        ],
        10,
        0.53,
      )
      loft(
        leather,
        [
          [-0.049, 0.096, 0.154, 0, -0.046],
          [-0.018, 0.095, 0.156, 0, -0.044],
          [0.018, 0.094, 0.144, 0, -0.04],
          [0.05, 0.092, 0.109, 0, -0.005],
          [0.13, 0.09, 0.098],
        ],
        10,
        0.61,
      )
      loft(
        ochre,
        [
          [0.095, 0.09, 0.098],
          [0.11, 0.099, 0.104],
          [0.148, 0.097, 0.102],
        ],
        10,
        0.61,
      )
      box(ochre, 0, 0.031, 0.105, 0.024, 0.076, 0.007)
      // Laces follow the curve of the toe box.
      for (const side of [-1, 1]) {
        const x = 0.057 * side
        rod(straw, [x, 0.028, -0.166], [-x, 0.057, -0.116], 0.006, 0.006, 4)
        rod(straw, [x, 0.055, -0.116], [-x, 0.098, -0.105], 0.006, 0.006, 4)
        box(ochre, x, 0.087, -0.095, 0.012, 0.012, 0.007)
        patch(
          0xd08142,
          [0.093 * side, -0.042, 0.055],
          [0.094 * side, -0.042, -0.138],
          [0.094 * side, -0.031, -0.139],
          [0.094 * side, -0.031, 0.056],
        )
      }
      for (const z of [-0.134, -0.08, -0.026, 0.032, 0.081]) box(0x241e21, 0, -0.087, z, 0.074, 0.005, 0.013)
      box(brass, 0, 0.046, 0.115, 0.011, 0.011, 0.004)
    })
    const upper = joint(root),
      fore = joint(upper, 0, -0.274, 0)
    upper.rotation.order = 'ZXY'
    arms.push({ sign, upper, fore })
    sculpt(upper, ({ loft }) => {
      loft(shell, [
        [-0.318, 0.069],
        [-0.26, 0.099],
        [-0.185, 0.093],
        [-0.054, 0.104],
        [0.017, 0.095],
        [0.082, 0.047],
      ])
      loft(seam, [
        [-0.238, 0.096],
        [-0.219, 0.104],
        [-0.21, 0.097],
      ])
    })
    sculpt(fore, ({ loft, bead, patch }) => {
      loft(shell, [
        [-0.213, 0.081],
        [-0.14, 0.093],
        [-0.054, 0.097],
        [0.024, 0.092],
        [0.061, 0.046],
      ])
      loft(lining, [
        [-0.229, 0.082],
        [-0.193, 0.085],
      ])
      loft(seam, [
        [-0.217, 0.094],
        [-0.169, 0.098],
      ])
      loft(
        straw,
        [
          [-0.206, 0.097],
          [-0.196, 0.098],
        ],
        10,
      )
      bead(leather, 0, -0.257, 0.006, 0.073, 0.083, 0.076)
      for (let k = -1; k <= 1; k++) bead(0x945133, k * 0.034, -0.286, -0.032, 0.023, 0.04, 0.047, 5)
      patch(
        ochre,
        [-0.025, -0.233, 0.077],
        [0.025, -0.233, 0.077],
        [0.031, -0.268, 0.079],
        [0, -0.283, 0.08],
        [-0.031, -0.268, 0.079],
      )
      bead(ochre, -sign * 0.045, -0.243, -0.041, 0.034, 0.048, 0.043)
    })
  }

  const staff = joint(root)
  sculpt(staff, ({ loft, bead }) => {
    loft(
      0x83472a,
      [
        [-0.89, 0.021],
        [-0.65, 0.022, 0.023, -0.006, 0.005],
        [-0.41, 0.024, 0.025, 0.01, 0.016],
        [-0.114, 0.027, 0.028, 0.002, 0],
        [0.18, 0.024],
        [0.24, 0.028, 0.026, -0.009, 0.02],
      ],
      7,
    )
    loft(
      boot,
      [
        [-0.9, 0.018],
        [-0.877, 0.023],
        [-0.846, 0.023],
      ],
      7,
    )
    loft(
      brass,
      [
        [-0.857, 0.025],
        [-0.82, 0.025],
      ],
      7,
    )
    loft(
      ochre,
      [
        [-0.109, 0.029],
        [0.132, 0.03],
      ],
      7,
    )
    loft(
      brass,
      [
        [0.102, 0.031],
        [0.127, 0.032],
      ],
      8,
    )
    loft(
      brass,
      [
        [-0.112, 0.032],
        [-0.082, 0.031],
      ],
      8,
    )
    loft(
      leather,
      [
        [0.141, 0.031],
        [0.161, 0.031],
      ],
      7,
    )
    bead(brass, -0.011, 0.222, 0.01, 0.044, 0.055, 0.044)
    bead(0x248778, -0.012, 0.254, 0.014, 0.036, 0.035, 0.036)
  })

  const fox = joint(),
    chest = joint(fox),
    muzzle = joint(chest, 0, 0.09, -0.185)
  const fur = 0xd95d21,
    gold = 0xf18c32,
    soot = 0x362324
  sculpt(chest, ({ bead, loft, at, patch }) => {
    at([0, 0, 0], [PI / 2, 0, 0], () => {
      loft(fur, [
        [-0.241, 0.051, 0.059],
        [-0.157, 0.098, 0.112, 0, -0.024],
        [0.069, 0.088, 0.11],
        [0.138, 0.104, 0.114],
        [0.217, 0.076, 0.077],
        [0.23, 0.039, 0.03],
      ])
    })
    // A dark saddle and shorter highlights split the pelt at the shoulders.
    for (const side of [-1, 1]) {
      patch(
        0xb64920,
        [0, 0.135, -0.157],
        [side * 0.057, 0.116, -0.157],
        [side * 0.049, 0.093, 0.069],
        [0, 0.109, 0.069],
      )
      patch(gold, [side * 0.056, 0.116, -0.157], [side * 0.092, 0.059, -0.157], [side * 0.068, 0.066, -0.025])
      patch(
        0xffdfad,
        [side * 0.084, 0.032, -0.209],
        [side * 0.096, 0.018, -0.141],
        [side * 0.082, -0.05, -0.086],
        [side * 0.074, -0.071, -0.164],
      )
    }
    bead(cream, 0, 0.006, -0.188, 0.094, 0.13, 0.096, 9)
  })
  sculpt(muzzle, ({ bead, loft, at, patch }) => {
    loft(
      fur,
      [
        [-0.077, 0.068, 0.073, 0, -0.032],
        [-0.019, 0.128, 0.117],
        [0.065, 0.117, 0.111],
        [0.113, 0.082, 0.064],
        [0.125, 0.043, 0.047],
      ],
      10,
    )
    for (const sign of [-1, 1]) {
      at([sign * 0.073, 0.042, 0], [0, 0.116 * sign, -0.296 * sign], () => {
        loft(
          fur,
          [
            [0, 0.068, 0.051],
            [0.066, 0.061, 0.043],
            [0.17, 0.008, 0.008],
          ],
          6,
        )
        loft(
          soot,
          [
            [0.104, 0.04, 0.034],
            [0.178, 0.006, 0.006],
          ],
          6,
        )
        loft(
          0xcd7457,
          [
            [0.038, 0.039, 0.012, 0, -0.042],
            [0.138, 0.003, 0.005, 0, -0.018],
          ],
          5,
        )
      })
      loft(
        cream,
        [
          [-0.068, 0.039, 0.042, sign * 0.045, -0.054],
          [-0.024, 0.059, 0.061, sign * 0.063, -0.063],
          [0.007, 0.063, 0.066, sign * 0.066, -0.052],
          [0.017, 0.034, 0.049, sign * 0.082, -0.04],
        ],
        7,
      )
      patch(
        0xffb667,
        [sign * 0.044, 0.061, -0.101],
        [sign * 0.076, 0.077, -0.089],
        [sign * 0.085, 0.069, -0.083],
        [sign * 0.053, 0.055, -0.101],
      )
      patch(
        cream,
        [sign * 0.078, 0.009, -0.079],
        [sign * 0.149, 0.018, -0.021],
        [sign * 0.111, -0.02, -0.047],
      )
      patch(
        cream,
        [sign * 0.089, -0.01, -0.067],
        [sign * 0.146, -0.016, -0.009],
        [sign * 0.088, -0.054, -0.047],
      )
      patch(gold, [sign * 0.04, 0.102, 0.064], [sign * 0.067, 0.071, 0.107], [sign * 0.016, 0.047, 0.125])
      bead(soot, 0.064 * sign, 0.027, -0.094, 0.015, 0.021, 0.015, 7)
      bead(cream, 0.067 * sign, 0.036, -0.105, 0.006)
    }
    bead(cream, 0, -0.033, -0.103, 0.06, 0.048, 0.088)
    bead(gold, 0, -0.003, -0.111, 0.055, 0.042, 0.074)
    bead(soot, 0, -0.016, -0.181, 0.029, 0.021, 0.022)
    loft(
      0x225354,
      [
        [-0.079, 0.105, 0.089],
        [-0.05, 0.114, 0.1],
      ],
      10,
    )
    bead(brass, 0, -0.094, -0.105, 0.023, 0.028, 0.019)
    bead(0x88bbac, 0, -0.092, -0.122, 0.014)
    patch(0x8c5e49, [-0.019, -0.041, -0.19], [0, -0.048, -0.192], [0.019, -0.041, -0.19], [0, -0.054, -0.191])
  })
  const tail = joint(chest, 0, 0.029, 0.178)
  sculpt(tail, ({ at, loft, patch }) => {
    at([0, 0, 0], [PI / 2, 0, 0], () => {
      loft(
        fur,
        [
          [0, 0.038],
          [0.119, 0.064, 0.06, 0, 0.019],
          [0.244, 0.089, 0.089, 0, 0.037],
          [0.351, 0.088, 0.096, 0, 0.012],
          [0.402, 0.081, 0.088, 0, -0.011],
        ],
        9,
      )
      for (const side of [-1, 1]) {
        patch(0xf78737, [0, 0.119, -0.041], [side * 0.032, 0.243, -0.05], [side * 0.015, 0.334, -0.077])
        patch(
          0xb7471a,
          [side * 0.031, 0.244, -0.052],
          [side * 0.068, 0.244, -0.02],
          [side * 0.059, 0.315, -0.049],
        )
        patch(0xffbb5f, [0, 0.251, -0.055], [side * 0.039, 0.351, -0.076], [side * 0.015, 0.366, -0.092])
      }
      loft(
        cream,
        [
          [0.36, 0.084, 0.093, 0, 0.009],
          [0.4, 0.088, 0.088, 0, -0.008],
          [0.495, 0.048, 0.057, 0, -0.055],
          [0.547, 0.006, 0.008, 0, -0.076],
        ],
        9,
        1,
        (p, a, j) => {
          if (j === 0) p.y += 0.028 * cos(4 * a)
        },
      )
    })
  })
  const paws = []
  for (const sign of [-1, 1])
    for (const back of [false, true]) {
      const upper = joint(fox),
        lower = joint(upper, 0, -0.133, 0)
      paws.push({ sign, back, upper, lower })
      sculpt(upper, ({ loft }) => {
        loft(
          fur,
          [
            [-0.153, 0.031],
            [-0.119, 0.042],
            [-0.042, back ? 0.061 : 0.047],
            [0.031, 0.045],
          ],
          7,
        )
      })
      sculpt(lower, ({ loft, bead, patch }) => {
        loft(
          soot,
          [
            [-0.134, 0.026],
            [-0.082, 0.023],
            [-0.027, 0.033],
            [0.005, 0.032],
          ],
          6,
        )
        loft(
          fur,
          [
            [-0.054, 0.032],
            [-0.029, 0.035],
            [0.012, 0.032],
          ],
          6,
        )
        bead(soot, 0, -0.129, -0.017, 0.033, 0.026, 0.048, 7)
        for (const t of [-1, 0, 1]) bead(0x54332c, t * 0.017, -0.135, -0.05, 0.013, 0.015, 0.019, 4)
        patch(
          0x8e3e24,
          [sign * 0.029, -0.04, -0.012],
          [sign * 0.034, -0.022, 0.018],
          [sign * 0.021, -0.084, 0],
        )
      })
    }

  // Each pair of links has equal length. Target the ground during the
  // stance interval, so the contact point follows travel distance, not time.
  function solve(upper, lower, length, dy, dz, bend) {
    const flex = bend * acos(clamp(sqrt(dy * dy + dz * dz) / (2 * length)))
    upper.rotation.x = atan2(-dz, dy) + flex
    lower.rotation.x = -2 * flex
  }
  // Two bands per landscape. Reuse the existing mesh and its color buffer.
  // Restoring the original scarf also restores the original vertex colors.
  let lastTime, moving, sitting, color, lastWeave
  function dress(coat, id, stamps) {
    const key = stamps?.length ? id * 16 + stamps.length : 0
    if (lastWeave === key && coat === color) return
    color = coat
    const cloth = key ? Duets.weave(id, stamps) : null
    const tint = new T.Color(coat)
    const shadeColor = new T.Color()
    for (const { patches, attribute } of dye) {
      for (const { begin, end, shade, wool } of patches) {
        if (wool && lastWeave === key) continue
        if (wool && cloth)
          shadeColor.set(cloth.base).multiplyScalar(wool === brick ? 0.55 : wool === red ? 1 : 1.6)
        else if (wool) shadeColor.set(wool)
        else shadeColor.copy(tint).multiplyScalar(shade)
        for (let j = begin; j < end; j += 3) attribute.setXYZ(j / 3, shadeColor.r, shadeColor.g, shadeColor.b)
      }
      attribute.needsUpdate = true
    }
    if (lastWeave !== key) {
      const attr = ribbon.attributes.color
      if (!cloth) attr.array.set(weave)
      else
        for (let side = 0; side < 2; side++) {
          for (let j = 0; j <= bands; j++) {
            const at = (side * stride + j) * 2
            const band = (bands - j - 1) / 2
            shadeColor.set(Number.isInteger(band) ? cloth.yarn[band] : cloth.base)
            if (side) shadeColor.multiplyScalar(0.8)
            for (let edge = 0; edge < 2; edge++)
              attr.setXYZ(at + edge, shadeColor.r, shadeColor.g, shadeColor.b)
          }
        }
      attr.needsUpdate = true
      lastWeave = key
    }
  }
  function animate({
    time = 0,
    meters = 0,
    speed = 0,
    camp = false,
    night = 0,
    coat = '#ffbd46',
    pinWish = -1,
    scarfId = -1,
    stamps,
  }) {
    wear(pinWish)
    dress(coat, scarfId, stamps)
    // A static render (including reduced motion) must still reflect a change
    // from walking to camp immediately.
    const dt = lastTime == null || time <= lastTime ? 2 : time - lastTime
    lastTime = time
    const walking = speed > 0.001 && !camp
    moving = lerp(moving ?? +walking, +walking, 1 - exp(-dt * 9))
    sitting = lerp(sitting ?? +camp, +camp, 1 - exp(-dt * 5))
    const move = moving,
      sit = sitting,
      lean = clamp((speed - 1.4) * 0.8) * move
    const step = meters / 1.36,
      cycle = step * tau
    const roll = sin(cycle),
      swing = cos(cycle)
    const breath = 0.006 * sin(time * 2.35)
    const hip = lerp(0.764 + (0.008 - 0.029 * cos(cycle * 2 - 0.37) - 0.028) * move, 0.18, sit)
    const sway = -0.029 * move * roll
    body.position.set(sway, hip + breath, 0)
    body.rotation.set(
      -0.052 - 0.07 * move - 0.123 * lean + 0.035 * sit,
      0.11 * move * swing,
      0.043 * move * roll,
    )
    pack.rotation.x = 0.042 + move * 0.045 * sin(cycle * 2) + breath
    pack.rotation.z = -0.059 * move * roll
    lamp.rotation.set(0.25 * move * sin(cycle + 0.25), 0.24 * cos(time), -0.122 + 0.099 * roll * move)
    glow.material.color.setRGB(1, 0.43 + 0.33 * night + 0.05 * sin(time * 8), 0.088 + 0.15 * night)
    const look = pow(max(0, sin(time * 0.362 - 0.6)), 6)
    head.rotation.set(
      0.018 + move * 0.052 + 0.036 * sin(time * 1.08) - 0.158 * look,
      0.195 * sin(time * 0.783) + look * 0.94 - move * 0.08 * swing,
      0.04 * sin(time * 0.81) + 0.08 * look,
    )
    stream(time, move, sit)

    for (const { sign, thigh, shin, foot } of legs) {
      const q = (step + (sign > 0 ? 0 : 0.5)) % 1
      const airborne = clamp((q - 0.555) / 0.445)
      const height = sin(PI * airborne)
      const angle = 0.21 * (1 - ease(q / 0.096)) - 0.79 * ease((q - 0.405) / 0.17) + ease((q - 0.61) / 0.39)
      const reach = (q - 0.258 - ease(airborne)) * 1.36
      // Raise the anklebone by the exact lift of the shoe's pivot at the
      // heel or toe during its roll along the ground.
      const tilt = move * angle + sit * 0.46
      const y = move * 0.088 * height + 0.088 * (cos(tilt) - 1) + max(0.093 * sin(tilt), -0.185 * sin(tilt))
      const z = lerp(move * reach, -0.47 + 0.056 * sign, sit)
      thigh.position.set(sign * (0.114 + 0.056 * sit) + sway * 0.56, hip, 0)
      solve(thigh, shin, 0.37, hip - 0.088 - y, z, 1)
      foot.rotation.x = tilt - thigh.rotation.x - shin.rotation.x
    }

    for (const { sign, upper, fore } of arms) {
      const pole = sign === 1
      const phase = (step + 0.609) % 1,
        swingPhase = clamp((phase - 0.56) / 0.44)
      const x = sign * (0.309 + 0.033 * sit) + sway
      const shoulder = hip + 0.337 + breath
      const anchor = -0.044 - 0.037 * swing * sign * move
      upper.position.set(x, shoulder, anchor)
      let handX = x - 0.077 + 0.042 * sit
      let handY = shoulder - 0.52 + 0.043 * abs(swing) * move
      let handZ = -0.127 - move * 0.229 * swing
      if (pole) {
        const tipZ = -0.55 + 1.36 * (phase - ease(swingPhase))
        handZ = lerp(-0.228, -0.226 - 0.156 * cos(phase * tau), move)
        const delta = lerp(-0.085, tipZ - handZ, move)
        const lift = sin(swingPhase * PI) * 0.115 * move
        handY = sqrt(max(0, 0.81 - delta * delta)) + lift
        handZ = lerp(handZ, -0.238, sit)
        handY = lerp(handY, 0.369, sit)
        handX = 0.407
        staff.position.set(handX, handY, handZ)
        staff.rotation.x = lerp(-Math.asin(delta / 0.9), 1.167, sit)
      } else {
        handY = lerp(handY, 0.383, sit)
        handZ = lerp(handZ, -0.292, sit)
      }
      const dx = handX - x,
        dy = shoulder - handY
      upper.rotation.z = atan2(dx, dy)
      solve(upper, fore, 0.274, sqrt(dx * dx + dy * dy), handZ - anchor, -1)
    }

    // A two-beat trot changes to a sit, folding the hind legs under the rump.
    const trot = meters / 0.776,
      beat = trot * tau
    const height = 0.255 + move * (0.007 - 0.019 * cos(beat * 2)) - sit * 0.07
    chest.position.y = height + breath * 0.5
    chest.rotation.set(
      0.043 + 0.04 * move * sin(beat * 2) + 0.47 * sit,
      0.035 * sin(beat) * move,
      0.05 * move * cos(beat),
    )
    const glance = pow(max(0, cos(time * 0.71 - 1.95)), 4)
    muzzle.rotation.set(
      0.04 + sin(time * 2) * 0.081 + 0.19 * glance - 0.25 * sit,
      -0.21 * sin(time * 1.4) - 1.05 * glance - 0.41 * sit,
      0.12 * sin(time * 0.82) - 0.19 * glance,
    )
    tail.rotation.set(
      -0.15 - 0.086 * sin(beat) * move + 0.125 * cos(time * 1.9) - 0.51 * sit,
      -0.33 + 0.39 * sin(time * 3.2) + 0.106 * sin(beat) * move - 1.68 * sit,
      0.16 * cos(time * 1.33),
    )
    for (const { sign, back, upper, lower } of paws) {
      const q = (trot + (sign > 0 === back ? 0 : 0.5)) % 1
      const lift = clamp((q - 0.405) / 0.595)
      const sy = height + sit * (back ? -0.04 : 0.065)
      const sz = back ? 0.127 : -0.127
      upper.position.set(sign * (0.059 + 0.027 * sit), sy, sz)
      solve(
        upper,
        lower,
        0.133,
        sy - 0.025 - 0.075 * sin(PI * lift) * move,
        lerp((q - 0.208 - ease(lift)) * 0.776 * move, back ? -0.094 : -0.058, sit),
        back ? 1 : -1,
      )
    }
  }
  return { root, fox, animate, pack, glow }
}
