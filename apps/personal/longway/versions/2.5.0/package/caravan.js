// Roadside shop and fireside company. All joints face local +Z.
window.makeCaravan = function makeCaravan(scene) {
  const { x, y, slope, Batch, main, lampMat } = Terrain
  const { sin, cos, PI, atan, atan2, hypot, max, min } = Math
  const sides = [-1, 1]
  const brass = '#eda13b',
    sun = '#ffe396',
    paper = '#fff3cd',
    ink = '#281921',
    boot = '#452c2c',
    oak = '#88432a',
    red = '#d73828',
    pool = '#18716f',
    plum = '#7f377a'
  // The same emblem and colours follow each visitor from the trail to camp.
  const dyes = [
    ['#ac603f', '#281d28', '#236084', '#159e97', '#ffb32d', '#283445'],
    ['#f7ae7e', '#7f3524', '#c13828', '#f49236', '#fff1cd', '#4d3940'],
    ['#ce7d50', '#faf1df', '#177770', '#215568', '#f47133', '#253d4e'],
    ['#cb7450', '#432031', '#229789', '#723576', '#ef9f31', '#4c2c4b'],
  ]
  const group = (parent) => {
    const root = new THREE.Group()
    parent.add(root)
    return root
  }

  // Each rigid part, down to the stitching and rivets, takes one draw.
  function sculpt(parent, build, dx = 0, dy = 0, dz = 0, mat = main) {
    const b = new Batch()
    const oval = (...args) => b.add('round', ...args)
    const gem = (...args) => b.add('ball', ...args)
    const box = (...args) => b.add('cube', ...args)
    const cut = (...args) => b.add('bud', ...args)
    // Small, shallow reliefs use an open back, hidden against the surface.
    function stamp(c, x, y, z, w, h, depth = 0.004, yaw = 0, roll = 0, n = 8) {
      const color = new THREE.Color(c)
      const front = [x + sin(yaw) * depth, y, z + cos(yaw) * depth]
      const point = (i) => {
        const a = (2 * PI * i) / n,
          u = 0.5 * w * cos(a),
          v = 0.5 * h * sin(a)
        const l = cos(roll) * u - sin(roll) * v
        return [x + cos(yaw) * l, y + sin(roll) * u + cos(roll) * v, z - sin(yaw) * l]
      }
      let last = point(0)
      for (let i = 1; i <= n; i++) {
        const p = point(i)
        b.tri(front, last, p, color)
        last = p
      }
    }
    function line(c, from, to, w) {
      const [a, h, d] = from
      const u = to[0] - a,
        v = to[1] - h,
        z = to[2] - d
      b.add(
        'stick',
        c,
        a + u / 2,
        h + v / 2,
        d + z / 2,
        w,
        hypot(u, v, z) + w * 0.16,
        w,
        atan2(u, z),
        0,
        atan2(hypot(u, z), v),
      )
    }
    function shell(c, rows, steps = 10) {
      const color = new THREE.Color(c)
      let prev
      for (const [h, w, d = w, a = 0, z = 0] of rows) {
        const ring = Array.from({ length: steps }, (_, j) => {
          const angle = ((j + 0.5) * PI * 2) / steps
          return [a + sin(angle) * w, h, z + cos(angle) * d]
        })
        if (prev)
          for (let j = 0; j < steps; j++) {
            const k = (j + 1) % steps
            b.quad(prev[j], prev[k], ring[k], ring[j], color)
          }
        else for (let j = 2; j < steps; j++) b.tri(ring[0], ring[j], ring[j - 1], color)
        prev = ring
      }
      for (let j = 2; j < steps; j++) b.tri(prev[0], prev[j - 1], prev[j], color)
    }
    build({ oval, gem, box, line, shell, b, cut, stamp })
    const mesh = b.mesh(mat, mat === main)
    // A warm top edge and cooler underside keep the facets legible under
    // the canopy and at dusk. Bake into the existing packed colours once.
    if (mat === main) {
      const { normal, color } = mesh.geometry.attributes
      const n = normal.array,
        c = color.array
      for (let i = 0; i < c.length; i += 3) {
        const f = 0.93 + (0.31 * n[i + 1] + 0.128 * n[i + 2] - 0.13 * n[i]) / 127
        c[i] = min(255, c[i] * f + 0.5)
        c[i + 1] = min(255, c[i + 1] * f + 0.5)
        c[i + 2] = min(255, c[i + 2] * (0.31 + 0.72 * f) + 0.5)
      }
    }
    parent.add(mesh)
    mesh.position.set(dx, dy, dz)
    return mesh
  }

  function face(chest, id) {
    const [skin, hair, , trim] = dyes[id]
    const head = sculpt(
      chest,
      ({ oval, gem, box, line, shell, cut, stamp }) => {
        shell(skin, [
          [-0.184, 0.079, 0.112, 0, 0.033],
          [-0.142, 0.17, 0.175, 0, 0.021],
          [-0.061, 0.214, 0.208, 0, 0.012],
          [0.095, 0.222, 0.223],
          [0.171, 0.168, 0.183],
          [0.205, 0.085, 0.095],
        ])
        oval(hair, 0, 0.05, -0.059, 0.479, 0.458, 0.419)
        for (const sign of sides) {
          gem(skin, sign * 0.209, -0.042, 0.001, 0.095, 0.124, 0.099)
          stamp('#af553f', sign * 0.233, -0.044, 0.029, 0.044, 0.061, 0.007, sign * 0.81)
          stamp(
            id === 0 ? '#c5604b' : '#ee775d',
            sign * 0.133,
            -0.064,
            0.18,
            0.077,
            0.036,
            0.007,
            sign * 0.623,
          )
          stamp('#ffb386', sign * 0.131, -0.059, 0.188, 0.026, 0.009, 0.002, sign * 0.623)
          stamp(
            hair,
            sign * 0.09,
            0.049,
            0.205,
            0.08,
            id === 2 ? 0.03 : 0.018,
            0.006,
            sign * 0.357,
            -sign * 0.129,
          )
          gem(hair, sign * 0.205, 0.043, 0.065, 0.055, 0.154, 0.092)
        }
        gem(id === 0 ? '#874437' : '#e38b60', 0, -0.051, 0.213, 0.055, 0.045, 0.044)
        stamp(id === 0 ? '#cf8860' : '#ffb687', -0.005, -0.044, 0.231, 0.021, 0.009, 0.002)

        if (id === 0) {
          // Ivo's curls, padded earcups and brass tuning dials.
          for (let i = 0; i < 11; i++) {
            const t = (i * PI * 2) / 11
            oval(
              i % 3 ? '#35232c' : '#492a2c',
              sin(t) * 0.167,
              0.165 + 0.024 * cos(5 * t),
              cos(t) * 0.149,
              0.186,
              0.202,
              0.196,
            )
          }
          oval(hair, 0, 0.203, 0, 0.391, 0.234, 0.415)
          for (const sign of sides) {
            line(boot, [sign * 0.234, 0.028, 0], [sign * 0.188, 0.245, 0], 0.051)
            line(brass, [sign * 0.19, 0.245, 0], [sign * 0.101, 0.304, 0], 0.033)
            oval('#163749', sign * 0.231, -0.019, 0.014, 0.105, 0.234, 0.227)
            oval(trim, sign * 0.27, -0.017, 0.017, 0.067, 0.202, 0.193)
            const side = (sign * PI) / 2
            stamp(brass, sign * 0.3, -0.016, 0.02, 0.141, 0.141, 0.013, side, 0, 12)
            stamp('#113941', sign * 0.311, -0.016, 0.02, 0.102, 0.102, 0.003, side, 0, 12)
            for (let j = -2; j <= 2; j++)
              box(
                sun,
                sign * 0.315,
                -0.016,
                0.02 + j * 0.016,
                0.006,
                0.023 + 0.044 * cos(1.69 * j) ** 2,
                0.007,
              )
            for (let j = 0; j < 7; j++) {
              const a = (j * 2 * PI) / 7
              cut(paper, sign * 0.306, -0.016 + 0.062 * sin(a), 0.02 + 0.062 * cos(a), 0.011, 0.015, 0.015)
            }
          }
          line(brass, [-0.104, 0.304, 0], [0.104, 0.304, 0], 0.033)
        } else if (id === 1) {
          // Nell's plaited loaf-coloured hair and wheat pin.
          for (const sign of sides) {
            oval(hair, sign * 0.127, 0.117, 0.156, 0.165, 0.164, 0.142, sign * 0.18, sign * 0.81)
            for (let i = 0; i < 4; i++) {
              oval(
                i % 2 ? '#953d25' : hair,
                sign * (0.2 + 0.022 * sin(i * 2)),
                0.016 - 0.081 * i,
                -0.094 + i * 0.035,
                0.116,
                0.147,
                0.122,
                0,
                sign * (i % 2 ? 0.56 : -0.56),
              )
            }
            gem(pool, sign * 0.214, -0.246, 0.019, 0.091, 0.051)
            for (const s of sides)
              cut('#55ceb8', sign * 0.216 + s * 0.035, -0.249, 0.048, 0.081, 0.053, 0.036, 0, s * 0.49)
            cut(brass, sign * 0.216, -0.247, 0.059, 0.041, 0.046, 0.037)
            gem(hair, sign * 0.217, -0.285, 0.021, 0.092, 0.078)
          }
          shell('#982827', [
            [0.097, 0.256, 0.248],
            [0.158, 0.26, 0.252],
            [0.17, 0.241, 0.243],
          ])
          oval('#dc3e29', 0.037, 0.207, -0.015, 0.611, 0.228, 0.552, 0, 0.093)
          for (let j = -10; j <= 10; j++) {
            const a = j * 0.141
            cut('#ffc26a', sin(a) * 0.254, 0.114, 0.247 * cos(a), 0.033, 0.017, 0.013, a, 0.39)
          }
          gem('#9e2526', 0.061, 0.317, -0.027, 0.077, 0.05, 0.077)
          line(sun, [-0.111, 0.114, 0.252], [-0.172, 0.241, 0.212], 0.012)
          for (let i = 0; i < 5; i++)
            gem(
              sun,
              -0.132 - i * 0.01 + 0.012 * (i % 2 ? 1 : -1),
              0.147 + i * 0.019,
              0.247 - 0.004 * i,
              0.03,
              0.046,
              0.026,
              0,
              i % 2 ? -0.4 : 0.9,
            )
          for (const sign of sides)
            for (let i = 0; i < 3; i++)
              cut(
                '#a44834',
                sign * (0.107 + i * 0.019),
                -0.073 + 0.012 * (i % 2),
                0.192 - 0.011 * i,
                0.011,
                0.012,
              )
        } else if (id === 2) {
          // Otto's wool hat, snowy whiskers, and wire spectacles.
          shell(hair, [
            [-0.255, 0.056, 0.074, 0, 0.126],
            [-0.17, 0.163, 0.147, 0, 0.092],
            [-0.128, 0.197, 0.147, 0, 0.062],
            [-0.055, 0.216, 0.146, 0, 0.027],
          ])
          for (const sign of sides) {
            oval(hair, sign * 0.071, -0.093, 0.218, 0.161, 0.068, 0.073, 0, -sign * 0.225)
            cut('#efd2af', sign * 0.133, -0.129, 0.187, 0.079, 0.105, 0.061, 0, -sign * 0.286)
            cut(paper, sign * 0.068, -0.197, 0.202, 0.084, 0.13, 0.046, 0, -sign * 0.385)
            stamp('#ffe2ad', sign * 0.123, 0.017, 0.225, 0.03, 0.009, 0.003, sign * 0.25, -0.73)
            for (let j = 0; j < 10; j++) {
              const p = (a) => [
                sign * 0.093 + 0.064 * sin(a),
                -0.012 + 0.062 * cos(a),
                0.226 - sign * 0.016 * sin(a),
              ]
              line(j < 2 || j === 9 ? '#d99853' : '#62342b', p((j * PI) / 5), p(((j + 1) * PI) / 5), 0.014)
            }
            line(boot, [sign * 0.155, -0.01, 0.21], [sign * 0.213, -0.011, 0.029], 0.016)
          }
          line('#62342b', [-0.03, -0.006, 0.227], [0.03, -0.006, 0.227], 0.012)
          shell('#123e54', [
            [0.087, 0.248, 0.245],
            [0.207, 0.248, 0.241],
            [0.282, 0.194, 0.199, -0.028, -0.04],
            [0.3, 0.114, 0.103, -0.075, -0.046],
          ])
          shell('#196f80', [
            [0.073, 0.262, 0.261],
            [0.158, 0.267, 0.258],
            [0.169, 0.24, 0.241],
          ])
          box(paper, 0.009, 0.12, 0.246, 0.088, 0.058, 0.014, 0, -0.047)
          for (let j = -12; j <= 12; j++)
            if (Math.abs(j) > 1) {
              const a = j * 0.117
              cut('#36919a', 0.262 * sin(a), 0.118, 0.256 * cos(a), 0.022, 0.064, 0.014, a, -0.17)
            }
          gem(red, 0.009, 0.122, 0.258, 0.032, 0.03, 0.01)
          gem('#ef6530', -0.106, 0.32, -0.063, 0.13, 0.119)
        } else {
          // Mora's knotted velvet headdress, pendant and feather.
          for (const sign of sides) {
            oval(hair, sign * 0.174, 0.022, 0.104, 0.105, 0.212, 0.124, 0, sign * 0.32)
            line(brass, [sign * 0.23, -0.041, 0.026], [sign * 0.24, -0.128, 0.049], 0.016)
            gem(brass, sign * 0.231, -0.047, 0.041, 0.041, 0.042, 0.029)
            cut(sun, sign * 0.24, -0.132, 0.05, 0.075, 0.104, 0.059)
            cut('#17cfaa', sign * 0.242, -0.135, 0.072, 0.043, 0.061, 0.03)
            gem(hair, sign * 0.149, 0.062, 0.156, 0.067, 0.119, 0.084, 0, -sign * 0.421)
            for (let j = 0; j < 4; j++) {
              const u = j * 0.17 + 0.304
              cut(
                j % 2 ? brass : sun,
                sign * 0.286 * sin(u),
                0.109 + 0.081 * u,
                0.012 + 0.267 * cos(u),
                0.052,
                0.033,
                0.036,
                sign * u,
                -sign * 0.294,
              )
            }
          }
          oval('#692964', 0, 0.206, -0.053, 0.559, 0.364, 0.545)
          oval(plum, -0.025, 0.182, 0.023, 0.56, 0.243, 0.505, 0, -0.274)
          oval('#aa4680', 0.06, 0.176, 0.049, 0.465, 0.174, 0.441, 0, 0.34)
          oval('#68265e', 0.106, 0.278, -0.156, 0.262, 0.244, 0.253)
          line(brass, [0.035, 0.157, 0.257], [0.133, 0.411, 0.159], 0.018)
          oval('#18b8a2', 0.118, 0.369, 0.181, 0.082, 0.211, 0.053, 0, -0.396, -0.36)
          cut('#91e6c6', 0.113, 0.365, 0.207, 0.014, 0.164, 0.014, 0, -0.396, -0.36)
          cut('#ee9c32', 0.08, 0.339, 0.202, 0.053, 0.149, 0.047, 0, 0.137, -0.42)
          gem(sun, 0.032, 0.153, 0.265, 0.113, 0.133, 0.067)
          gem('#12aa9b', 0.032, 0.152, 0.287, 0.074, 0.091, 0.048)
          cut('#c2fff1', 0.022, 0.169, 0.306, 0.034, 0.023, 0.016, 0, 0.32)
        }
      },
      0,
      0.662,
      0.005,
    )
    const eyes = sculpt(
      head,
      ({ gem, stamp, cut }) => {
        for (const sign of sides) {
          const x = sign * 0.089
          stamp(ink, x, 0.001, 0.205, 0.04, 0.059, 0.012, sign * 0.283)
          stamp('#95553b', x, -0.013, 0.214, 0.025, 0.015, 0.004, sign * 0.3)
          stamp('#231722', x, 0.003, 0.215, 0.026, 0.033, 0.004, sign * 0.3)
          gem('#ffffff', x - 0.006, 0.011, 0.219, 0.015, 0.015, 0.009)
          cut(sun, x + 0.006, -0.017, 0.218, 0.006, 0.007, 0.005)
          if (id === 1 || id === 3)
            stamp(ink, x + sign * 0.017, 0.019, 0.204, 0.027, 0.008, 0.004, sign * 0.387, sign * 0.464)
        }
      },
      0,
      -0.009,
      0,
    )
    const mouth = sculpt(
      head,
      ({ stamp }) => {
        stamp('#61242c', 0, 0, 0, 0.069, 0.036, 0.011)
        stamp('#e37d66', 0, -0.008, 0.008, 0.036, 0.013, 0.003)
        for (const s of sides) stamp('#61242c', s * 0.029, 0.013, 0.004, 0.043, 0.017, 0.006, 0, s * 0.66)
      },
      0,
      id === 2 ? -0.112 : -0.11,
      id === 2 ? 0.243 : 0.2,
    )
    return { head, eyes, mouth }
  }

  function keepsake(root, id) {
    return sculpt(root, ({ oval, gem, box, shell, line, b, cut, stamp }) => {
      if (id === 0) {
        box(oak, 0, 0.078, 0.025, 0.29, 0.177, 0.154, 0, 0.04)
        box(boot, 0, 0.147, 0.024, 0.299, 0.049, 0.165, 0, 0.04)
        for (const s of sides) box(brass, s * 0.087, 0.078, 0.026, 0.024, 0.18, 0.172)
        box(sun, 0, 0.122, 0.116, 0.044, 0.063, 0.016)
        cut(boot, 0, 0.118, 0.127, 0.017, 0.028, 0.009)
        for (let j = 0; j < 2; j++) {
          const p = j ? 0.04 : -0.025
          line(paper, [p, 0.117, -0.014], [p * 2, 0.34 + j * 0.057, -0.14], 0.079)
          line(red, [p * 1.67, 0.265, -0.089], [p * 1.75, 0.304, -0.106], 0.083)
        }
      } else if (id === 1) {
        shell('#b15e32', [
          [0.006, 0.119, 0.106],
          [0.164, 0.167, 0.144],
        ])
        for (const h of [0.064, 0.144])
          shell(brass, [
            [h, 0.132 + h * 0.32, 0.114 + h * 0.24],
            [h + 0.025, 0.138 + h * 0.32, 0.12 + h * 0.24],
          ])
        for (const s of sides) {
          oval('#e58a32', s * 0.064, 0.233, 0, 0.134, 0.337, 0.126, 0, -s * 0.36)
          for (let j = 0; j < 3; j++)
            stamp(sun, s * (0.065 + 0.02 * j), 0.239 + 0.053 * j, 0.058, 0.085, 0.019, 0.007, 0, s * 0.239)
          cut(red, s * 0.098, 0.132, 0.109, 0.074, 0.054, 0.044, 0, s * 0.332)
        }
        for (let j = -5; j <= 5; j++)
          cut('#ffbc4b', 0.154 * sin(0.29 * j), 0.105, 0.137 * cos(0.29 * j), 0.038, 0.035, 0.012, 0.29 * j)
      } else if (id === 2) {
        shell('#b63627', [
          [0.013, 0.14, 0.056],
          [0.09, 0.194, 0.086],
        ])
        box(paper, 0, 0.09, 0, 0.374, 0.025, 0.08)
        line(oak, [0.01, 0.079, 0], [0.01, 0.372, 0], 0.021)
        b.tri([0.026, 0.117, 0.007], [0.17, 0.117, 0.007], [0.026, 0.333, 0.007], new THREE.Color(paper))
        b.tri([-0.005, 0.117, 0.007], [-0.149, 0.117, 0.007], [-0.005, 0.276, 0.007], new THREE.Color(brass))
        b.tri([0.011, 0.375, 0], [0.011, 0.312, 0], [-0.085, 0.341, 0], new THREE.Color(red))
        for (let j = -2; j <= 2; j++) stamp(sun, j * 0.046, 0.057, 0.078, 0.025, 0.025, 0.006)
        cut(red, 0.068, 0.176, 0.009, 0.054, 0.074, 0.01, 0.0, 0.161)
      } else {
        shell(pool, [
          [0.013, 0.082],
          [0.06, 0.114],
          [0.16, 0.114],
          [0.21, 0.067],
          [0.254, 0.067],
        ])
        line(brass, [0, 0.239, 0], [0, 0.271, 0], 0.161)
        for (let j = -4; j <= 4; j++)
          cut(
            sun,
            0.11 * sin(j * 0.384),
            0.125,
            0.11 * cos(j * 0.384),
            0.036,
            j % 2 ? 0.044 : 0.068,
            0.011,
            j * 0.384,
          )
        gem(red, 0, 0.284, 0, 0.061, 0.04)
        line(brass, [0.074, 0.118, 0], [0.184, 0.192, 0], 0.083)
        line(brass, [0.184, 0.192, 0], [0.189, 0.229, 0], 0.049)
        line(oak, [-0.093, 0.159, 0], [-0.185, 0.185, 0], 0.026)
        line(oak, [-0.185, 0.186, 0], [-0.15, 0.087, 0], 0.03)
        line(oak, [-0.154, 0.087, 0], [-0.075, 0.102, 0], 0.026)
      }
    })
  }

  function person(parent, id, shop = false, walking = false) {
    const root = group(parent)
    const [skin, , cloth, trim, scarf, pants] = dyes[id]
    let item
    if (!shop && !walking) {
      sculpt(root, ({ oval, gem, box, line, cut }) => {
        oval(boot, 0, 0.083, -0.04, 0.683, 0.249, 0.544)
        oval(trim, 0, 0.164, -0.04, 0.667, 0.165, 0.566)
        oval(pants, 0, 0.242, 0.043, 0.473, 0.221, 0.394)
        for (const s of sides) {
          const knee = [s * 0.184, 0.326, 0.317]
          line(pants, [s * 0.116, 0.236, 0.055], knee, 0.219)
          oval(pants, ...knee, 0.189, 0.191, 0.192)
          line(pants, knee, [s * 0.147, 0.141, 0.413], 0.166)
          line(trim, [s * 0.159, 0.196, 0.394], [s * 0.148, 0.145, 0.416], 0.177)
          oval(boot, s * 0.148, 0.093, 0.478, 0.202, 0.179, 0.269)
          gem(oak, s * 0.148, 0.109, 0.536, 0.185, 0.135, 0.199)
          cut(brass, s * 0.231, 0.135, 0.442, 0.029, 0.048, 0.049)
          cut('#d48753', s * 0.152, 0.149, 0.577, 0.075, 0.021, 0.037)
          box('#302124', s * 0.148, 0.037, 0.476, 0.157, 0.045, 0.223, s * 0.076)
          for (let j = 0; j < 2; j++)
            box(
              '#edc58d',
              s * 0.148,
              0.178 - 0.006 * j,
              0.468 + 0.035 * j,
              0.093,
              0.011,
              0.018,
              j ? 0.249 : -0.249,
            )
        }
      })
      item = keepsake(root, id)
    }
    const chest = sculpt(
      root,
      ({ oval, box, shell, line, gem, cut, stamp }) => {
        shell(cloth, [
          [-0.049, 0.211, 0.177],
          [0.048, 0.221, 0.162],
          [0.285, 0.204, 0.148],
          [0.352, 0.23, 0.138],
          [0.423, 0.144, 0.128],
          [0.45, 0.106, 0.108],
        ])
        line(skin, [0, 0.405, 0], [0, 0.524, 0], 0.191)
        shell(trim, [
          [0.007, 0.222, 0.183],
          [0.07, 0.23, 0.176],
        ])
        if (id === 0) {
          line(boot, [0.177, 0.407, 0.061], [-0.18, 0.048, 0.127], 0.069)
          box(brass, -0.055, 0.173, 0.127, 0.076, 0.052, 0.023, 0, 0.798)
          box(oak, -0.128, 0.069, 0.136, 0.139, 0.137, 0.071, -0.31)
          box('#b56536', -0.128, 0.098, 0.158, 0.141, 0.056, 0.031, -0.31)
          gem(sun, -0.128, 0.084, 0.173, 0.032, 0.03)
        } else if (id === 1 || id === 2) {
          const apron = id === 1 ? paper : trim
          box(apron, 0, 0.161, 0.134, 0.228, 0.278, 0.047)
          box(id === 1 ? '#d18d54' : '#65392c', 0, 0.124, 0.162, 0.174, 0.111, 0.032)
          for (const s of sides) {
            line(apron, [s * 0.088, 0.262, 0.157], [s * 0.128, 0.407, 0.09], 0.046)
            gem(brass, s * 0.089, 0.278, 0.176, 0.039, 0.04)
            for (let j = 0; j < 4; j++) cut(paper, s * 0.071, 0.09 + j * 0.023, 0.18, 0.006, 0.014, 0.008)
          }
          if (id === 2) {
            line(brass, [0.028, 0.16, 0.167], [0.058, 0.26, 0.165], 0.024)
            line(red, [0.049, 0.164, 0.167], [0.083, 0.246, 0.157], 0.025)
          } else stamp(red, 0, 0.127, 0.184, 0.064, 0.054, 0.006, 0, 0, 6)
        } else {
          for (const s of sides) {
            line(trim, [0, 0.14, 0.16], [s * 0.176, 0.376, 0.096], 0.074)
            line(brass, [0, 0.16, 0.185], [s * 0.15, 0.357, 0.125], 0.014)
          }
          gem(sun, 0, 0.124, 0.166, 0.074, 0.079, 0.03)
          cut('#00af97', 0, 0.122, 0.183, 0.037, 0.057, 0.022)
          box(trim, -0.096, 0.086, 0.183, 0.076, 0.181, 0.03, 0, -0.188)
        }
        if (walking) harness({ box, cut, line, gem }, id)
        if (shop) {
          line(cloth, [-0.177, 0.348, 0], [-0.345, 0.303, 0.093], 0.176)
          oval(cloth, -0.345, 0.303, 0.093, 0.146, 0.146, 0.142)
        }
        oval(scarf, 0.004, 0.406, 0.009, 0.473, 0.119, 0.385)
        oval(id === 1 ? '#ffc35a' : scarf, -0.014, 0.439, 0.033, 0.41, 0.093, 0.361, 0, -0.087)
        line(scarf, [0.088, 0.398, 0.154], [0.152, 0.244, 0.144], 0.076)
        for (let j = 0; j < 3; j++)
          cut(
            [paper, sun, paper][j],
            0.124 + j * 0.008,
            0.31 - j * 0.021,
            0.18,
            0.076,
            0.016,
            0.014,
            0,
            0.375,
          )
        for (let j = -4; j < 4; j++)
          cut(
            id === 1 ? red : paper,
            0.222 * sin(j * 0.221),
            0.397,
            0.012 + 0.193 * cos(j * 0.221),
            0.029,
            0.013,
            0.008,
            j * 0.221,
          )
        gem(id === 1 ? red : paper, 0.088, 0.393, 0.182, 0.065, 0.051, 0.06)
      },
      0,
      shop ? 0.886 : 0.286,
      0,
    )
    const { head, eyes, mouth } = face(chest, id)
    const arms = walking
      ? sides.map((side) => walkingArm(chest, id, side))
      : sides.map((s) =>
          shop && s < 0
            ? sculpt(
                chest,
                ({ line, gem, cut }) => {
                  line(cloth, [0, 0, 0], [0, 0.197, 0.032], 0.144)
                  line(trim, [0, 0.17, 0.03], [0, 0.224, 0.034], 0.153)
                  line(brass, [0, 0.221, 0.035], [0, 0.248, 0.037], 0.141)
                  gem(skin, 0, 0.287, 0.044, 0.132, 0.131, 0.094)
                  for (let i = 0; i < 4; i++)
                    gem(
                      skin,
                      (i - 1.5) * 0.032,
                      0.333 + (i === 0 ? -0.009 : 0.005),
                      0.043,
                      0.043,
                      0.097 + 0.017 * sin(i),
                      0.056,
                      0,
                      (1.5 - i) * 0.093,
                    )
                  gem(skin, 0.059, 0.298, 0.062, 0.049, 0.094, 0.054, 0, -0.621)
                  cut(sun, 0.017, 0.228, 0.108, 0.036, 0.022, 0.019)
                  cut(pool, 0.023, 0.334, 0.067, 0.031, 0.016, 0.013)
                },
                -0.345,
                0.303,
                0.093,
              )
            : sculpt(
                chest,
                ({ line, oval, gem, cut }) => {
                  const elbow = [s * 0.066, -0.209, 0.073]
                  oval(cloth, 0, 0, 0, 0.148, 0.133, 0.17)
                  line(cloth, [0, 0, 0], elbow, 0.161)
                  oval(cloth, ...elbow, 0.131, 0.141, 0.154)
                  line(cloth, elbow, [s * 0.04, -0.236, 0.239], 0.145)
                  line(trim, [s * 0.045, -0.236, 0.201], [s * 0.034, -0.231, 0.26], 0.151)
                  line(id === 3 ? brass : scarf, [s * 0.035, -0.231, 0.26], [s * 0.032, -0.23, 0.282], 0.14)
                  gem(skin, s * 0.009, -0.223, 0.303, 0.125, 0.095, 0.129)
                  for (let j = 0; j < 3; j++)
                    gem(
                      skin,
                      -s * (0.026 - 0.031 * j),
                      -0.218,
                      0.343 - 0.008 * j,
                      0.047,
                      0.082,
                      0.087,
                      0,
                      0.12 * s,
                    )
                  gem(skin, -s * 0.028, -0.187, 0.306, 0.056, 0.06, 0.08)
                  cut(brass, s * 0.112, -0.229, 0.223, 0.02, 0.043, 0.041)
                },
                s * 0.194,
                0.332,
                0,
              ),
        )
    function blink(t) {
      eyes.scale.y = max(0.052, min(1, 37 * Math.abs((t % 3.79) - 2.755)))
    }
    if (walking) {
      mouth.scale.y = 0.58
      return { root, chest, head, arms, blink }
    }
    const top = [0.36, 0.354, 0.406, 0.497][id]
    let speech = 0,
      previous
    function animate(time, speaking, side = 0, look = 0) {
      const rate = previous === undefined || time <= previous ? 1 : 1 - Math.exp(-9 * (time - previous))
      previous = time
      speech += (+speaking - speech) * rate
      const t = time + id * 3.367,
        breath = sin(t * 2.45),
        nod = sin(t * 5.7),
        beat = sin(t * 3.45)
      chest.rotation.x = 0.024 + 0.016 * breath + speech * (0.041 + 0.024 * beat)
      chest.rotation.z = 0.019 * sin(t * 1.46) + speech * 0.042 * beat
      chest.position.y = (shop ? 0.886 : 0.286) + 0.005 * breath
      head.rotation.x = 0.048 + 0.026 * sin(t * 1.3) + speech * (0.068 * nod - 0.064)
      head.rotation.z = 0.048 * sin(t * 1.97) + speech * 0.067 * beat
      head.rotation.y = 0.071 * sin(t * 1.16) + look + (shop ? 0 : side * (0.02 + speech * 0.11))
      blink(t)
      mouth.scale.y = 0.58 + speech * (0.675 + 0.469 * sin(t * 16 + 0.82 * beat))
      for (let j = 0; j < 2; j++) {
        const hand = arms[j]
        const lift = speech * (0.702 + 0.234 * sin(t * 4.52 + 2.99 * j))
        const wave = shop && !j
        if (wave)
          hand.rotation.set(0.289 + 0.126 * beat, look * 0.43, 0.362 + 0.34 * nod + 0.163 * beat, 'ZXY')
        else
          hand.rotation.set(
            -0.049 - lift,
            -sides[j] * (0.216 + 0.021 * breath),
            sides[j] * (0.083 + 0.154 * lift),
            'ZXY',
          )
      }
      if (item) item.position.set(-side * 0.433, 0.004, 0.124)
    }
    return { root, animate, head, top }
  }

  // Turn each guest's belongings into a travelling pack. Its fittings
  // share the torso mesh, and each familiar prop moves on a single hinge.
  function harness({ box, cut, line, gem }, id) {
    const [, , cloth, trim, scarf] = dyes[id]
    // The oil lantern hangs on the outside, clear of the fox and staff.
    line(brass, [-0.138, 0.292, -0.251], [-0.209, 0.198, -0.294], 0.014)
    line(boot, [-0.214, 0.184, -0.289], [-0.214, 0.212, -0.289], 0.108)
    line(boot, [-0.214, 0.046, -0.289], [-0.214, 0.071, -0.289], 0.104)
    for (const dx of [-0.032, 0.032])
      line(brass, [dx - 0.214, 0.059, -0.329], [dx - 0.214, 0.186, -0.329], 0.009)
    const leather = ['#834623', '#a95824', '#904729', '#533354'][id]
    for (const f of sides) {
      line(leather, [f * 0.128, 0.402, 0.083], [f * 0.128, 0.416, -0.077], 0.046)
      line(leather, [f * 0.128, 0.416, -0.076], [f * 0.143, 0.246, -0.178], 0.048)
      line(leather, [f * 0.127, 0.414, 0.082], [f * 0.173, 0.177, 0.125], 0.042)
      line(brass, [f * 0.151, 0.286, 0.1], [f * 0.16, 0.255, 0.107], 0.048)
    }
    const w = id === 2 ? 0.35 : 0.296
    box(leather, 0, 0.176, -0.184, w, 0.26, 0.145)
    for (const sign of sides) {
      box(boot, sign * w * 0.46, 0.171, -0.245, 0.031, 0.234, 0.05)
      line(scarf, [sign * w * 0.464, 0.214, -0.255], [sign * w * 0.466, 0.233, -0.255], 0.032)
    }
    box(trim, 0, 0.132, -0.245, w - 0.024, 0.198, 0.053)
    box(boot, 0, 0.078, -0.256, w + 0.012, 0.038, 0.062)
    if (id === 0) {
      // A little flared listening trumpet peeks out beside the rolled maps.
      line(brass, [-0.132, 0.124, -0.236], [-0.188, 0.223, -0.251], 0.033)
      line(brass, [-0.188, 0.225, -0.251], [-0.184, 0.33, -0.264], 0.046)
      line(brass, [-0.184, 0.319, -0.264], [-0.177, 0.348, -0.275], 0.086)
      line(sun, [-0.177, 0.344, -0.272], [-0.173, 0.363, -0.281], 0.107)
      line(boot, [-0.173, 0.361, -0.28], [-0.169, 0.371, -0.284], 0.077)
    } else if (id === 2) {
      // Otto's toy boat sits on a padded ledge.
      box(oak, 0, 0.155, -0.316, 0.394, 0.042, 0.154)
      box(scarf, 0, 0.18, -0.312, 0.348, 0.038, 0.142)
      for (const f of sides) box(brass, f * 0.138, 0.19, -0.362, 0.024, 0.07, 0.044)
    } else if (id === 3) {
      for (const f of sides) {
        line(brass, [0, 0.105, -0.282], [f * 0.144, 0.28, -0.266], 0.016)
        gem(sun, f * 0.109, 0.079, -0.297, 0.041, 0.04, 0.035)
        line(cloth, [f * 0.11, 0.074, -0.296], [f * 0.113, 0.003, -0.301], 0.041)
      }
    }
    for (let j = -2; j <= 2; j++) cut(j % 2 ? scarf : sun, j * 0.048, 0.108, -0.274, 0.027, 0.034, 0.013)
  }

  function walkingArm(chest, id, side) {
    const [skin, , cloth, trim, scarf] = dyes[id]
    const arm = sculpt(
      chest,
      ({ oval, line, gem }) => {
        oval(cloth, 0, 0, 0, 0.153, 0.151, 0.167)
        line(cloth, [0, 0.007, 0], [0, -0.224, 0], 0.161)
        gem(cloth, 0, -0.22, 0, 0.15, 0.146, 0.148)
      },
      side * 0.2,
      0.329,
      0,
    )
    arm.forearm = sculpt(
      arm,
      ({ gem, cut, line }) => {
        line(cloth, [0, 0.021, 0], [0, -0.158, 0], 0.139)
        line(trim, [0, -0.136, 0], [0, -0.199, 0], 0.151)
        line(id === 3 ? brass : scarf, [0, -0.175, 0], [0, -0.195, 0], 0.155)
        cut(brass, side * 0.066, -0.159, 0, 0.022, 0.036, 0.042)
        gem(skin, 0, -0.235, 0, 0.112, 0.121, 0.115)
        for (let j = 0; j < 4; j++)
          gem(
            skin,
            side * 0.003,
            -0.275 - (j === 0 ? -0.009 : 0),
            0.042 - 0.029 * j,
            0.073,
            0.085 + 0.013 * sin(j),
            0.036,
          )
        gem(skin, side * -0.026, -0.229, 0.053, 0.062, 0.082, 0.046, 0, 0, -0.49)
      },
      0,
      -0.216,
      0,
    )
    return arm
  }

  function boots(root, id, side) {
    const [, , , trim, scarf, pants] = dyes[id]
    const thigh = sculpt(
      root,
      ({ line, gem }) => {
        line(pants, [0, 0.032, 0], [0, -0.327, 0], 0.2)
        gem(pants, 0, -0.329, 0, 0.17, 0.175, 0.18)
      },
      side * 0.099,
      0.68,
      0,
    )
    const shin = sculpt(
      thigh,
      ({ line, cut }) => {
        line(pants, [0, 0, 0], [0, -0.321, 0], 0.153)
        line(trim, [0, -0.143, 0], [0, -0.213, 0], 0.166)
        line(scarf, [0, -0.158, 0], [0, -0.173, 0], 0.174)
        line(boot, [0, -0.198, 0], [0, -0.345, 0], 0.146)
        line(oak, [0, -0.211, 0], [0, -0.249, 0], 0.176)
        cut(brass, 0.074 * side, -0.23, 0, 0.026, 0.045, 0.044)
      },
      0,
      -0.33,
      0,
    )
    const foot = sculpt(
      shin,
      ({ oval, gem, box }) => {
        oval(boot, 0, -0.008, 0.047, 0.177, 0.14, 0.284)
        gem(oak, 0, -0.018, 0.126, 0.182, 0.113, 0.168)
        box('#2d2025', 0, -0.064, 0.054, 0.156, 0.042, 0.26)
        box('#a7592c', 0, -0.043, 0.049, 0.167, 0.019, 0.252)
        box(oak, 0, 0.027, -0.067, 0.048, 0.069, 0.021)
        for (let i = 0; i < 3; i++)
          box(paper, 0, 0.063 - i * 0.016, 0.052 + i * 0.029, 0.092, 0.012, 0.018, i % 2 ? -0.147 : 0.147)
      },
      0,
      -0.33,
      0,
    )
    return { side, thigh, shin, foot }
  }

  const ease = (v) => ((v = Journey.clamp(v)), v * v * (3 - 2 * v))
  function makeWalker(id, material, lanternPaint) {
    const { root, chest, head, arms, blink } = person(scene, id, false, true)
    const item = keepsake(chest, id)
    item.position.set(0, [0.128, 0.143, 0.198, 0.15][id], [-0.325, -0.352, -0.321, -0.362][id])
    item.rotation.order = 'YXZ'
    item.rotation.y = PI
    item.scale.setScalar([0.91, 0.9, 0.86, 0.95][id])
    const legs = sides.map((f) => boots(root, id, f))
    root.traverse((node) => {
      if (node.material === main) node.material = material
    })
    const wick = sculpt(
      chest,
      ({ line }) => {
        line(brass, [0, -0.056, 0], [0, 0.064, 0], 0.084)
      },
      -0.214,
      0.126,
      -0.289,
      lanternPaint,
    )
    const ground = shadow(root, 0.315, 0.208)
    ground.material = shade.clone()
    let movement = 0,
      previous
    function travel(time, station, speed, wave, opacity, night) {
      const rate = previous === undefined || time <= previous ? 1 : 1 - Math.exp(-10 * (time - previous))
      previous = time
      movement += (Number(speed > 0) - movement) * rate
      const stride = [1.284, 1.25, 1.29, 1.278][id]
      const phase = station / stride + 0.17 * id
      const roll = sin(2 * PI * phase) * movement
      const step = cos(2 * PI * phase) * movement
      const t = time + id * 2.1
      const grade = 0.5 * (y(station + 1) - y(station - 1))
      const move = movement
      const brisk = Journey.clamp((speed - 1.4) / 1.4)
      let hip = 0.716 - move * (0.026 + 0.028 * cos(4 * PI * phase - 0.26))
      // Both ankles follow a planted interval and an eased return. Shoe roll
      // lifts the ankle by the distance between the centre and heel or toe.
      for (const leg of legs) {
        const p = (1 + phase + (leg.side > 0 ? 0 : 0.5)) % 1
        const swing = Journey.clamp((p - 0.548) / 0.452)
        const tilt =
          move *
          (-0.185 +
            0.185 * ease(p / 0.098) +
            0.683 * ease((p - 0.416) / 0.157) -
            0.868 * ease((p - 0.624) / 0.376))
        const reach = move * stride * (0.263 - p + ease(swing))
        const lift = move * (0.094 + 0.031 * brisk) * sin(PI * swing)
        leg.z = reach
        leg.y = lift + 0.085 * cos(tilt) + max(-0.076 * sin(tilt), 0.185 * sin(tilt)) + grade * reach
        leg.tilt = tilt - atan(grade)
        hip = min(hip, leg.y + Math.sqrt(max(0, 0.658 ** 2 - reach * reach)))
      }
      for (const leg of legs) {
        const v = hip - leg.y
        const flex = Math.acos(min(1, hypot(v, leg.z) / 0.66))
        leg.thigh.position.y = hip
        leg.thigh.rotation.x = atan2(-leg.z, v) - flex
        leg.shin.rotation.x = 2 * flex
        leg.foot.rotation.x = leg.tilt - leg.thigh.rotation.x - leg.shin.rotation.x
      }
      blink(time + id * 3.367)
      const breathe = sin(t * 2.24)
      const curious = Math.pow(max(0, sin(t * 0.583)), 9)
      const glance = max(wave, 0.86 * curious)
      chest.position.set(0.024 * roll, hip + 0.004 * breathe, 0)
      chest.rotation.set(0.044 + 0.087 * move + 0.078 * brisk, 0.125 * step + 0.46 * glance, -0.034 * roll)
      item.rotation.x = 0.041 * sin(t * 1.84) + 0.033 * step
      item.rotation.z = 0.048 * roll
      head.rotation.x = -0.063 - 0.046 * move + 0.028 * sin(t * 1.31) - 0.036 * glance
      head.rotation.y = 1.02 * glance + 0.134 * sin(t * 1.1) - 0.089 * step
      head.rotation.z = 0.042 * sin(t * 1.827) + 0.066 * glance
      for (let j = 0; j < 2; j++) {
        const side = sides[j]
        const greet = j ? wave * move : 0
        const swing = 0.13 + 0.48 * step * side - 0.058 * breathe
        arms[j].rotation.set(
          swing * (1 - greet) - 0.32 * greet,
          -0.088 * side + 0.24 * greet,
          side * 0.245 + greet * 1.42,
          'ZXY',
        )
        arms[j].forearm.rotation.set(
          -0.34 - 0.13 * sin(t * 2.71) * move - 0.34 * brisk,
          -0.21 * greet,
          greet * (1.34 + 0.391 * sin(time * 7.36)),
          'ZXY',
        )
      }
      const warmth = night * (0.94 + 0.06 * sin(time * 6.73))
      wick.material.color.setRGB(0.64 + 0.36 * warmth, 0.23 + 0.55 * warmth, 0.053 + 0.29 * warmth)
      ground.material.opacity = shade.opacity * opacity
    }
    return { root, chest, travel }
  }

  function wagon(parent) {
    const root = group(parent)
    const timber = '#643120',
      blue = '#103e4a',
      spice = '#ac5029',
      melon = '#ed5535'
    const brassBowl = '#d8872c'
    sculpt(root, ({ box, line, oval, gem, shell, b, stamp, cut }) => {
      // Painted carriage, brass-studded wheels and a fold-out counter.
      box(blue, 0, 0.579, 0, 2.402, 0.452, 1.117)
      for (const s of sides) {
        box(timber, 0, 0.399, s * 0.563, 2.467, 0.099, 0.092)
        box(oak, 0, 0.737, s * 0.563, 2.467, 0.092, 0.091)
        box(pool, s * 1.162, 0.967, 0, 0.109, 0.92, 1.128)
        box(spice, s * 1.162, 1.431, 0, 0.137, 0.063, 1.271)
        box(oak, s * 1.194, 0.596, 0, 0.072, 0.464, 1.189)
        line(timber, [s * 0.794, 0.379, -0.726], [s * 0.794, 0.379, 0.726], 0.135)
        for (const face of sides) {
          const x = s * 0.794,
            z = face * 0.682,
            h = 0.396
          const point = (i, r, d = 0) => [x + r * sin((i * PI) / 8), h + r * cos((i * PI) / 8), z + face * d]
          for (let i = 0; i < 16; i++) {
            if (!(i % 2)) line(spice, [x, h, z], point(i, 0.379), 0.071)
            line(timber, point(i, 0.363), point(i + 1, 0.363), 0.123)
            if (face > 0) {
              line(brassBowl, point(i, 0.363, 0.062), point(i + 1, 0.363, 0.062), 0.026)
              if (!(i % 2)) cut(sun, ...point(i, 0.362, 0.075), 0.042, 0.044, 0.03)
            }
          }
          line(oak, [x, h, z - face * 0.023], [x, h, z + face * 0.076], 0.232)
          gem(brass, x, h, z + face * 0.094, 0.139, 0.14, 0.057)
          const end = s * 1.153,
            post = face * 0.55
          box(timber, end, 1.467, post, 0.091, 1.917, 0.091)
          for (const height of [0.849, 1.382, 2.171]) box(brassBowl, end, height, post, 0.117, 0.055, 0.117)
          line(oak, [end, 2.018, post], [s * 0.895, 2.34, post], 0.066)
        }
      }
      box(blue, 0, 1.495, -0.567, 2.29, 1.536, 0.101)
      for (let j = -5; j <= 5; j++)
        box(j % 2 ? pool : '#1f7b76', j * 0.201, 1.487, -0.515, 0.194, 1.53, 0.025)
      // Rolled chart and a hanging string of copper charms in the back.
      box('#dfae70', 0.726, 1.569, -0.47, 0.454, 0.499, 0.025, 0, 0.064)
      box(paper, 0.726, 1.569, -0.45, 0.414, 0.459, 0.026, 0, 0.064)
      line(oak, [0.462, 1.815, -0.454], [0.946, 1.845, -0.454], 0.048)
      line(oak, [0.499, 1.292, -0.454], [0.984, 1.324, -0.454], 0.047)
      for (let i = 0; i < 7; i++)
        gem(red, 0.616 + i * 0.04, 1.46 + 0.026 * i + 0.043 * sin(i * 1.714), -0.431, 0.03, 0.03, 0.02)
      gem(pool, 0.82, 1.723, -0.433, 0.086, 0.089, 0.032)
      for (let i = 0; i < 6; i++) {
        const a = -0.893 + 0.019 * sin(i * 2.179)
        line(brass, [a, 1.891 - i * 0.106, -0.377], [a, 1.766 - i * 0.106, -0.376], 0.022)
        gem(i % 2 ? melon : brass, a, 1.806 - i * 0.106, -0.376, 0.106, 0.131, 0.073)
      }
      box(timber, 0, 1.974, -0.422, 2.257, 0.085, 0.264)
      for (const s of sides) {
        box(brassBowl, s * 1.061, 1.554, -0.456, 0.025, 0.746, 0.048)
        box(brassBowl, s * 0.433, 1.554, -0.456, 0.025, 0.746, 0.048)
        cut(brass, s * 0.432, 1.804, -0.417, 0.119, 0.19, 0.063)
        stamp(sun, s * 0.432, 1.804, -0.383, 0.045, 0.07, 0.012, 0, 0, 4)
      }
      // Hand-drawn ridges and a compass rose on the rolled map.
      for (let i = 0; i < 3; i++) {
        const u = 0.578 + i * 0.071,
          h = [1.69, 1.765, 1.716][i]
        b.tri(
          [u - 0.066, 1.644, -0.431],
          [u + 0.063, 1.644, -0.431],
          [u, h, -0.431],
          new THREE.Color(['#95b186', '#40756f', '#679d7f'][i]),
        )
        b.tri(
          [u - 0.019, h - 0.026, -0.427],
          [u + 0.014, h - 0.024, -0.427],
          [u, h, -0.427],
          new THREE.Color(paper),
        )
      }
      cut(pool, 0.861, 1.431, -0.424, 0.037, 0.138, 0.018)
      cut('#287d75', 0.861, 1.431, -0.424, 0.13, 0.037, 0.018)
      stamp(sun, 0.861, 1.431, -0.41, 0.036, 0.036)
      for (let j = 0; j < 10; j++) {
        const a = (j - 4.5) * 0.201
        const r = 0.062 + 0.019 * cos(j * 4.1)
        const h = 2.156 + 0.048 * sin(2.09 * j)
        shell(
          [spice, pool, brassBowl, '#578873'][j % 4],
          [
            [2.015, r, 0.068, a, -0.412],
            [h - 0.04, r * 0.991, 0.069, a, -0.412],
            [h, 0.035, 0.039, a, -0.412],
          ],
          7,
        )
        box(oak, a, h, -0.412, 0.073, 0.033, 0.086)
      }
      box(pool, 0, 0.771, 0.572, 2.243, 0.27, 0.062)
      box(timber, 0, 0.873, 0.619, 2.467, 0.067, 0.432)
      box(spice, 0, 0.929, 0.619, 2.497, 0.057, 0.459)
      box(brassBowl, 0, 0.917, 0.851, 2.499, 0.056, 0.014)
      box(plum, 0, 0.954, 0.649, 0.722, 0.042, 0.434)
      box(plum, 0, 0.654, 0.875, 0.722, 0.629, 0.032)
      for (const s of sides) {
        box(brass, s * 0.324, 0.649, 0.895, 0.023, 0.6, 0.012)
        box(sun, s * 0.265, 0.649, 0.895, 0.013, 0.6, 0.012)
      }
      box(brass, 0, 0.659, 0.891, 0.32, 0.32, 0.017, 0, PI / 4)
      box(plum, 0, 0.659, 0.904, 0.242, 0.242, 0.019, 0, PI / 4)
      for (let i = 0; i < 8; i++) {
        const t = (i * PI) / 4,
          u = i % 2 ? 0.067 : 0.088
        cut(
          i % 2 ? brass : sun,
          u * sin(t),
          0.659 + u * cos(t),
          0.926,
          0.064,
          i % 2 ? 0.091 : 0.149,
          0.025,
          0,
          -t,
        )
      }
      stamp(brass, 0, 0.659, 0.943, 0.091, 0.097)
      stamp('#17c1ab', 0, 0.659, 0.949, 0.065, 0.072)
      for (const s of sides) {
        for (let i = 0; i < 4; i++)
          cut(
            i % 2 ? brass : sun,
            s * (0.11 + 0.06 * (i % 2)),
            0.659 + (i < 2 ? 1 : -1) * 0.232,
            0.909,
            0.044,
            0.048,
            0.012,
          )
        for (let i = 0; i < 8; i++) cut(sun, s * 0.291, 0.392 + i * 0.074, 0.909, 0.037, 0.049, 0.012)
      }
      for (let j = -5; j <= 5; j++) gem(brass, j * 0.065, 0.335, 0.874, 0.053, 0.104, 0.058)
      // A tray of pears and tangerines opposite a rack of glass and pottery.
      box(timber, -0.753, 1.013, 0.608, 0.698, 0.099, 0.379)
      for (let row = 0; row < 2; row++) {
        for (let j = 0; j < 4; j++) {
          const a = -1 + j * 0.162 + 0.018 * row,
            z = 0.708 - row * 0.175
          const pear = (j + row) % 2
          const h = 1.128 + row * 0.038
          oval(pear ? '#bdd751' : '#ff8e1b', a, h, z, 0.177, pear ? 0.207 : 0.175, 0.171)
          if (!row) stamp(sun, a - 0.028, h + 0.038, z + 0.073, 0.037, 0.022, 0.007, -0.213, 0.441)
          gem('#428444', a + 0.026, h + 0.084, z, 0.086, 0.052, 0.065, 0, 0.362)
        }
      }
      box(spice, -0.75, 1.029, 0.808, 0.713, 0.119, 0.036)
      for (const s of sides) {
        box('#753823', -0.75 + s * 0.304, 1.026, 0.831, 0.074, 0.125, 0.024)
        stamp(sun, -0.75 + s * 0.304, 1.029, 0.846, 0.028, 0.03)
        cut('#ffbb52', -0.749 + s * 0.071, 1.03, 0.829, 0.12, 0.039, 0.017, 0, s * 0.283)
      }
      stamp('#ffcf68', -0.749, 1.03, 0.831, 0.081, 0.077)
      for (let i = 0; i < 4; i++) {
        const a = 0.482 + i * 0.177,
          z = 0.65 - 0.041 * (i % 2)
        const h = 1.146 + 0.108 * (i % 2) + 0.024 * i
        shell(
          [pool, red, '#2687a5', brassBowl][i],
          [
            [0.949, 0.065, 0.069, a, z],
            [h - 0.081, 0.098, 0.088, a, z],
            [h, 0.054, 0.051, a, z],
            [h + 0.061, 0.04, 0.04, a, z],
          ],
          8,
        )
        shell(
          paper,
          [
            [1.025, 0.099, 0.091, a, z],
            [1.079, 0.101, 0.095, a, z],
          ],
          8,
        )
        line(brass, [a, h + 0.048, z], [a, h + 0.084, z], 0.113)
        line(oak, [a, h + 0.083, z], [a, h + 0.112, z], 0.079)
        cut([pool, red, '#2687a5', brassBowl][i], a, 1.052, z + 0.091, 0.044, 0.042, 0.018)
        cut('#fff2ce', a - 0.034, h - 0.044, z + 0.069, 0.021, 0.053, 0.012, 0, -0.317, -0.52)
        cut(sun, a - 0.029, h + 0.064, z + 0.04, 0.017, 0.025, 0.013)
      }
      // A striped cup of tea and a little change left beside the counter.
      shell(
        '#4b9d92',
        [
          [0.975, 0.048, 0.048, -0.248, 0.643],
          [1.121, 0.075, 0.075, -0.248, 0.643],
        ],
        8,
      )
      line(paper, [-0.248, 1.093, 0.643], [-0.248, 1.107, 0.643], 0.164)
      line('#73372b', [-0.248, 1.113, 0.643], [-0.248, 1.125, 0.643], 0.133)
      for (let i = 0; i < 3; i++)
        line(
          i === 1 ? sun : brass,
          [-0.057 + 0.026 * i, 0.978 + 0.018 * i, 0.642],
          [-0.057 + 0.026 * i, 0.992 + 0.018 * i, 0.642],
          0.115,
        )

      // A stitched barrel roof. The scalloped hem shades the front of the stall.
      const arc = (z) => 2.654 - 0.534 * (z + 0.054) ** 2
      for (let j = 0; j < 11; j++) {
        const a = (j - 5.5) * 0.25,
          d = a + 0.25,
          c = new THREE.Color(j % 2 ? '#ffe6ad' : melon)
        for (let i = 0; i < 10; i++) {
          const near = -0.878 + i * 0.172,
            far = near + 0.172
          b.quad([a, arc(near), near], [a, arc(far), far], [d, arc(far), far], [d, arc(near), near], c)
        }
        for (let i = 0; i < 5; i++) {
          const near = a + i * 0.05,
            far = near + 0.05,
            z = 0.842
          const low = arc(z) - 0.098 - 0.079 * sin((i * PI) / 5),
            high = arc(z) - 0.098 - 0.079 * sin(((i + 1) * PI) / 5)
          b.quad([near, low, z], [far, high, z], [far, arc(z), z], [near, arc(z), z], c)
          b.quad(
            [near, low - 0.012, z + 0.005],
            [far, high - 0.012, z + 0.005],
            [far, high + 0.012, z + 0.005],
            [near, low + 0.012, z + 0.005],
            new THREE.Color(brass),
          )
        }
        if (!(j % 2)) {
          cut(sun, a + 0.125, 2.098, 0.856, 0.085, 0.089, 0.016)
          cut('#ffcf74', a + 0.125, 2.098, 0.856, 0.143, 0.047, 0.017)
        }
        if (j > 0)
          for (let k = 0; k < 4; k++) {
            const z = 0.747 - 0.101 * k
            cut(j % 2 ? '#db984e' : '#ffe3ad', a, 0.007 + arc(z), z, 0.055, 0.017, 0.057, 0, 0, 0.62)
          }
      }
      for (const s of sides) {
        const a = s * 1.374
        for (let i = 0; i < 10; i++) {
          const near = -0.878 + i * 0.172,
            far = near + 0.172
          line(brass, [a, arc(near), near], [a, arc(far), far], 0.043)
        }
        box(oak, 0, arc(0.844) - 0.046, s * 0.829, 2.716, 0.072, 0.069)
        // Two hanging lanterns, a finial, and a row of signal flags.
        const dx = s * 1.153
        line(boot, [dx, 2.175, 0.71], [dx, 1.947, 0.71], 0.023)
        for (const h of [1.618, 1.914]) line(timber, [dx, h, 0.71], [dx, h + 0.026, 0.71], 0.231)
        gem(brass, dx, 1.96, 0.71, 0.176, 0.083)
        for (const h of [1.653, 1.883]) line(brassBowl, [dx, h, 0.71], [dx, h + 0.009, 0.71], 0.244)
        cut('#99382b', dx, 1.768, 0.827, 0.082, 0.095, 0.03)
        cut(sun, dx, 1.768, 0.849, 0.042, 0.054, 0.023)
        cut(sun, dx, 1.578, 0.745, 0.049, 0.064, 0.026)
        gem(red, dx, 1.567, 0.71, 0.055, 0.134)
        for (let j = 0; j < 4; j++) {
          const px = dx + sin((j * PI) / 2 + 0.62) * 0.109,
            pz = 0.71 + cos((j * PI) / 2 + 0.62) * 0.107
          line(oak, [px, 1.622, pz], [px, 1.924, pz], 0.021)
        }
        box(oak, s * 1.315, 2.728, -0.141, 0.052, 0.398, 0.052)
        gem(brass, s * 1.315, 2.961, -0.141, 0.1, 0.146)
      }
      for (let j = 0; j < 11; j++) {
        const a = (j - 5) * 0.237,
          h = 2.825 + 0.058 * a * a
        line(timber, [a - 0.124, h - 0.021 * a, -0.139], [a + 0.124, h + 0.021 * a, -0.139], 0.021)
        b.tri(
          [a - 0.086, h, -0.134],
          [a + 0.014, h - 0.146, -0.091],
          [a + 0.086, h, -0.134],
          new THREE.Color([pool, brass, red][j % 3]),
        )
      }
      box(timber, 0.964, 2.704, -0.499, 0.049, 1.093, 0.053)
      gem(sun, 0.964, 3.25, -0.499, 0.105, 0.113)
    })
    sculpt(
      root,
      ({ oval }) => {
        for (const s of sides) oval('#ffed9a', s * 1.153, 1.777, 0.711, 0.234, 0.363, 0.232)
      },
      0,
      0,
      0,
      lampMat,
    )
    const pennant = sculpt(
      root,
      ({ b }) => {
        const c = new THREE.Color(pool),
          gold = new THREE.Color(sun)
        b.quad([0, 0, 0], [0, -0.33, 0], [0.353, -0.293, 0.049], [0.353, 0.02, 0.049], c)
        b.tri([0.353, 0.02, 0.049], [0.353, -0.154, 0.049], [0.602, 0.039, 0.012], c)
        b.tri([0.353, -0.133, 0.049], [0.353, -0.293, 0.049], [0.602, -0.27, 0.012], c)
        b.quad(
          [0.17, -0.029, 0.026],
          [0.066, -0.14, 0.013],
          [0.17, -0.238, 0.026],
          [0.273, -0.14, 0.041],
          gold,
        )
      },
      0.966,
      3.19,
      -0.5,
    )
    const mora = person(root, 3, true)
    mora.root.position.z = 0.053
    return { root, mora, pennant }
  }

  // The two models cover complementary pixels during a short handoff.
  // The pattern stays fixed on screen even if the journey is paused.
  function fadingMaterial(source, coverage) {
    const mat = source.clone()
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.coverage = coverage
      shader.fragmentShader =
        'uniform float coverage;\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
        if (abs(coverage) < 1.0) {
          float n = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837))));
          if (coverage < 0.0 ? n < 1.0 + coverage : n >= coverage) discard;
        }`,
        )
    }
    return mat
  }

  // From the trail only the silhouette, broad paintwork and lamps are legible.
  // Keep the same dimensions as the full carriage, with one mesh and no shadow pass.
  function roadsideSilhouette(parent, coverage) {
    const material = fadingMaterial(main, coverage)
    return sculpt(
      parent,
      ({ b, box, gem }) => {
        const timber = new THREE.Color('#643120')
        const panel = (color, a, y, z, w, h) =>
          b.quad(
            [a - w / 2, y - h / 2, z],
            [a + w / 2, y - h / 2, z],
            [a + w / 2, y + h / 2, z],
            [a - w / 2, y + h / 2, z],
            new THREE.Color(color),
          )
        box('#103e4a', 0, 0.612, 0, 2.411, 0.505, 1.142)
        box(pool, 0, 1.504, -0.565, 2.303, 1.536, 0.1)
        panel('#e7c288', 0.726, 1.561, -0.45, 0.45, 0.499)
        box('#a9522c', 0, 0.916, 0.615, 2.5, 0.093, 0.46)
        panel(plum, 0, 0.65, 0.879, 0.724, 0.644)
        b.quad(
          [0, 0.441, 0.89],
          [0.216, 0.659, 0.89],
          [0, 0.877, 0.89],
          [-0.216, 0.659, 0.89],
          new THREE.Color(brass),
        )
        const glow = new THREE.Color('#ffda7c').multiplyScalar(4.1)
        for (const s of sides) {
          const a = s * 1.153
          box(pool, a, 0.975, 0, 0.12, 0.92, 1.13)
          box(timber, a, 1.45, 0.55, 0.093, 1.8, 0.09)
          panel(timber, a, 1.46, -0.55, 0.091, 1.79)
          panel(brass, s * 0.318, 0.646, 0.897, 0.034, 0.617)
          panel(timber, a, 1.855, 0.717, 0.058, 0.53)
          panel(timber, a, 1.778, 0.727, 0.235, 0.37)
          panel(glow, a, 1.778, 0.739, 0.197, 0.305)
          panel(timber, s * 1.315, 2.722, -0.141, 0.058, 0.475)
          const wheel = (i, r, z) => [s * 0.794 + r * sin((i * PI) / 6), 0.396 + r * cos((i * PI) / 6), z]
          for (let j = 0; j < 12; j++) {
            b.quad(
              wheel(j, 0.302, 0.7),
              wheel(j + 1, 0.302, 0.7),
              wheel(j + 1, 0.42, 0.7),
              wheel(j, 0.42, 0.7),
              timber,
            )
            if (!(j % 2))
              b.tri(
                wheel(0, 0, 0.705),
                wheel(j - 0.23, 0.354, 0.705),
                wheel(j + 0.23, 0.354, 0.705),
                new THREE.Color(oak),
              )
            b.tri(wheel(0, 0, -0.702), wheel(j, 0.419, -0.702), wheel(j + 1, 0.419, -0.702), timber)
          }
          panel(brass, s * 0.794, 0.396, 0.724, 0.128, 0.128)
        }
        // Mora, her tray of fruit and a row of bottles.
        gem('#cb7450', 0, 1.55, 0.114, 0.482, 0.416, 0.412)
        gem(plum, 0, 1.764, 0.098, 0.63, 0.395, 0.596)
        box('#229789', 0, 1.169, 0.061, 0.44, 0.44, 0.343)
        panel('#229789', -0.245, 1.194, 0.12, 0.281, 0.136)
        panel('#229789', -0.347, 1.289, 0.127, 0.132, 0.246)
        panel('#cb7450', -0.347, 1.471, 0.134, 0.117, 0.134)
        panel(brass, 0, 1.308, 0.288, 0.484, 0.094)
        panel(oak, -0.75, 1.026, 0.808, 0.708, 0.124)
        for (let j = 0; j < 4; j++) {
          panel(j % 2 ? '#bdd751' : '#ff8e1b', -1 + j * 0.162, 1.153, 0.721, 0.153, 0.191)
          const h = 0.248 + 0.106 * (j % 2) + 0.017 * j
          panel([pool, red, '#2687a5', brass][j], 0.482 + j * 0.177, 0.954 + h / 2, 0.655, 0.15, h)
          panel(paper, 0.482 + j * 0.177, 1.064, 0.667, 0.152, 0.067)
        }
        const arc = (z) => 2.654 - 0.534 * (z + 0.054) ** 2
        for (let j = 0; j < 11; j++) {
          const a = (j - 5.5) * 0.25,
            d = a + 0.25,
            c = new THREE.Color(j % 2 ? '#ffe6ad' : '#ed5535')
          for (let i = 0; i < 4; i++) {
            const v = -0.878 + 0.43 * i,
              w = v + 0.43
            b.quad([a, arc(v), v], [a, arc(w), w], [d, arc(w), w], [d, arc(v), v], c)
          }
          panel(c, a + 0.125, 2.169, 0.844, 0.25, 0.116)
          b.tri([a, 2.112, 0.844], [a + 0.125, 2.042, 0.844], [d, 2.112, 0.844], c)
          const f = (j - 5) * 0.237,
            h = 2.825 + 0.058 * f * f
          const left = h - 0.014 * f,
            right = h + 0.014 * f
          b.quad(
            [f - 0.12, left, -0.139],
            [f + 0.12, right, -0.139],
            [f + 0.12, right + 0.023, -0.139],
            [f - 0.12, left + 0.023, -0.139],
            timber,
          )
          b.tri(
            [f - 0.086, h, -0.134],
            [f + 0.014, h - 0.146, -0.091],
            [f + 0.086, h, -0.134],
            new THREE.Color([pool, brass, red][j % 3]),
          )
        }
        panel(timber, 0.964, 2.937, -0.499, 0.052, 0.658)
        panel(pool, 1.151, 3.026, -0.481, 0.379, 0.323)
        for (const s of sides)
          b.tri(
            [1.339, 3.026, -0.481],
            [1.339, 3.026 + s * 0.162, -0.481],
            [1.566, 3.026 + s * 0.189, -0.481],
            new THREE.Color(pool),
          )
        panel(sun, 1.136, 3.059, -0.47, 0.143, 0.135)
      },
      0,
      0,
      0,
      material,
    )
  }

  // Cache each seated visitor and walker on their first appearance.
  const inn = group(scene),
    visitors = [],
    heads = [new THREE.Vector3(), new THREE.Vector3()]
  const empty = []
  const shade = new THREE.MeshBasicMaterial({
    color: '#391c15',
    transparent: true,
    opacity: 0.245,
    depthWrite: false,
  })
  const disc = new THREE.CircleGeometry(1, 14)
  function shadow(parent, w, d) {
    const mesh = new THREE.Mesh(disc, shade)
    mesh.rotation.x = -PI / 2
    mesh.position.y = 0.015
    mesh.scale.set(w, d, 1)
    parent.add(mesh)
    return mesh
  }
  // The road and camp are mutually exclusive. Hide the off-duty rig before
  // changing characters, even if a single frame crossed a stop while away.
  const walkers = []
  const friendMark = new THREE.Vector3()
  const travelCoverage = { value: 1 }
  let companion, companionPaint, companionLamp
  function accompany(company, m, time, speed, camera, night, reduced) {
    if (companion) companion.root.visible = false
    empty.friend = null
    if (!company || !(m >= company.start && m < company.end)) return
    const id = company.id
    if (!walkers[id]) {
      if (!companionPaint) companionPaint = fadingMaterial(main, travelCoverage)
      if (!companionLamp) companionLamp = fadingMaterial(lampMat, travelCoverage)
      walkers[id] = makeWalker(id, companionPaint, companionLamp)
    }
    companion = walkers[id]
    const passed = m - company.start,
      left = company.end - m
    const joining = 1 - ease(passed / 4.2)
    const leaving = 1 - ease(left / 6.8)
    const hello = 1 - ease((passed - 1.4) / 1.45)
    const farewell = ease((10 - left) / 2.05) * ease((left - 4.1) / 2.8)
    const wave = max(hello, farewell)
    // Step out less far when the player has zoomed in on a narrow screen.
    const distance = hypot(camera.position.x - x(m), camera.position.z + m)
    const close = Journey.clamp((5.62 - distance) / 2.24) * Journey.clamp((0.95 - camera.aspect) * 2)
    const ahead =
      0.74 +
      0.135 * sin(0.29 * m + id) -
      (1.13 - 0.55 * close) * joining +
      (reduced ? 0.84 : 2.8 - 1.2 * close) * leaving
    const station = m + ahead
    const side =
      0.982 +
      0.04 * sin(0.38 * m + id * 1.33) +
      0.139 * joining +
      0.15 * leaving * (1 - close) -
      close * (0.05 + 0.19 * joining)
    const yaw = atan(slope(station))
    companion.root.position.set(x(station) + side, y(station) - 0.028 * side, -station)
    companion.root.rotation.y = PI - yaw
    companion.root.visible = true
    travelCoverage.value = ease(left / 2.65) * (company.reunion != null ? ease(passed / 0.78) : 1)
    companion.travel(time, station, speed, wave, travelCoverage.value, night)
    if (travelCoverage.value > 0.4) {
      camera.updateMatrixWorld()
      empty.friend = companion.chest.localToWorld(friendMark.set(0, 0.38, 0)).project(camera)
    }
    return id
  }

  const farCoverage = { value: 1 },
    nearCoverage = { value: 1 }
  let shop, silhouette, store
  return function update({ s, time, m, merchant, guests, speaker, camera, speed = 0, night = 0 }) {
    const partner = accompany(s.camp ? null : s.company, m, time, speed, camera, night, s.motion)
    const gap = merchant - m
    const open = !s.camp && Number.isFinite(merchant) && gap < 66 && gap > -8
    if (shop) shop.visible = open
    if (open) {
      if (!shop) shop = group(scene)
      shop.position.set(x(merchant) + 3.05, y(merchant) - 0.04, -merchant)
      shop.rotation.y = -0.485 - 0.82 * atan(slope(merchant))
      const near = Journey.clamp((39 - gap) / 5)
      if (silhouette) silhouette.visible = near < 1
      if (near < 1) {
        if (!silhouette) silhouette = roadsideSilhouette(shop, farCoverage)
        farCoverage.value = near > 0 ? near - 1 : min(1, (66 - gap) / 6)
      }
      if (store) store.root.visible = near > 0
      if (near > 0) {
        if (!store) {
          store = wagon(shop)
          const paint = fadingMaterial(main, nearCoverage),
            lamps = fadingMaterial(lampMat, nearCoverage)
          store.root.traverse((node) => {
            if (node.material === main) node.material = paint
            if (node.material === lampMat) node.material = lamps
          })
          store.shadow = shadow(store.root, 1.476, 0.927)
          store.shadow.material = shade.clone()
        }
        store.shadow.material.opacity = shade.opacity * near
        nearCoverage.value = near
        const { mora, pennant } = store
        const look = atan2(x(m) - shop.position.x, max(0, gap)) - shop.rotation.y
        mora.root.visible = partner !== 3
        if (mora.root.visible) mora.animate(time, false, 0, max(-0.494, min(0.348, look)))
        pennant.rotation.y = 0.083 + 0.152 * sin(time * 4.18)
        pennant.rotation.z = 0.06 * sin(time * 3.88)
      }
    }
    inn.visible = !!s.camp && guests?.length === 2
    if (!inn.visible) return empty
    inn.position.set(x(m), y(m) - 0.018, -m)
    for (const v of visitors) if (v) v.root.visible = false
    camera.updateMatrixWorld()
    for (let i = 0; i < 2; i++) {
      const id = guests[i],
        side = i ? -1 : 1
      let v = visitors[id]
      if (!v) {
        visitors[id] = v = person(inn, id)
        shadow(v.root, 0.437, 0.443)
      }
      v.root.visible = true
      v.root.position.set(side * 1.08, 0, -0.098)
      v.root.rotation.y = PI + side * 0.751
      v.animate(time, speaker === id, side)
      v.head.localToWorld(heads[i].set(0, v.top, 0)).project(camera)
    }
    return heads
  }
}
