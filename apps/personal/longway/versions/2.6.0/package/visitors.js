// Animal paths follow the road clock, so closing the app or opening a sheet
// cannot cause a crossing to be missed. Breathing and ear flicks use scene time.
window.makeVisitors = function makeVisitors(scene) {
  const T = THREE,
    { x, y, slope, Batch, main } = Terrain,
    { clamp, rand } = Journey
  const { sin, cos, abs, atan, PI, floor } = Math
  const tau = 2 * PI,
    pale = '#fff6dc',
    ink = '#29191f',
    blush = '#ed9c8a'
  const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t))
  function group(parent) {
    const g = new T.Group()
    parent.add(g)
    return g
  }
  const actors = group(scene)
  // Bake spots, trim and facial features into their moving part.
  function piece(parent, build, dx = 0, dy = 0, dz = 0) {
    const b = new Batch()
    const ball = (...v) => b.add('round', ...v)
    const small = (...v) => b.add('ball', ...v)
    const twig = (color, a, d, w) => {
      const u = d[0] - a[0],
        v = d[1] - a[1],
        z = d[2] - a[2]
      b.add(
        'stick',
        color,
        a[0] + u / 2,
        a[1] + v / 2,
        a[2] + z / 2,
        w,
        Math.hypot(u, v, z) + w * 0.43,
        w,
        Math.atan2(u, z),
        0,
        Math.atan2(Math.hypot(u, z), v),
      )
    }
    build(ball, small, twig)
    const m = b.mesh(main)
    m.position.set(dx, dy, dz)
    parent.add(m)
    return m
  }
  const contact = new T.InstancedMesh(
    new T.CircleGeometry(1, 12),
    new T.MeshBasicMaterial({ color: '#392514', transparent: true, opacity: 0.24, depthWrite: false }),
    4,
  )
  contact.frustumCulled = false
  actors.add(contact)
  const disk = new T.Object3D()
  disk.rotation.order = 'YXZ'
  function place(g, i, m, d, angle, length, width, lift = 0) {
    const ground = y(m) - 0.028 * abs(d)
    g.position.set(x(m) + d, ground + lift, -m)
    g.rotation.y = angle
    disk.position.set(g.position.x, ground + 0.014, -m)
    disk.rotation.set(-PI / 2, angle, 0)
    disk.scale.set(width, length, 1)
    disk.updateMatrix()
    contact.setMatrixAt(i, disk.matrix)
  }

  const meadow = group(actors)
  const rabbits = [
    ['#fff3d6', '#d78a51', 1],
    ['#ed9f5d', '#ad6237', 0.73],
    ['#aea49f', '#675656', 0.62],
  ].map(([fur, tip, size]) => {
    const g = group(meadow)
    g.scale.setScalar(size)
    const body = piece(g, (ball, small) => {
      ball(fur, 0, 0.193, -0.036, 0.326, 0.338, 0.426)
      ball(pale, 0, 0.214, 0.083, 0.25, 0.286, 0.247)
      for (const f of [-1, 1]) {
        ball(fur, 0.099 * f, 0.139, -0.117, 0.169, 0.246, 0.223)
        ball(fur, 0.114 * f, 0.041, -0.056, 0.11, 0.081, 0.228)
      }
      small(pale, 0, 0.207, -0.247, 0.136, 0.143, 0.134)
    })
    const paws = piece(
      body,
      (ball) => {
        for (const f of [-1, 1]) ball(pale, f * 0.068, -0.069, 0.013, 0.077, 0.18, 0.095)
      },
      0,
      0.157,
      0.123,
    )
    const head = piece(
      body,
      (ball, small, twig) => {
        ball(fur, 0, 0, 0, 0.338, 0.292, 0.303)
        for (const f of [-1, 1]) {
          ball(pale, f * 0.039, -0.053, 0.111, 0.111, 0.101, 0.105)
          ball(ink, f * 0.104, 0.016, 0.109, 0.042, 0.058, 0.043)
          small(pale, f * 0.102, 0.025, 0.129, 0.016, 0.016, 0.012)
          for (const side of [-1, 1])
            twig('#a47b60', [0.047 * f, -0.043, 0.154], [0.197 * f, -0.054 + side * 0.021, 0.166], 0.004)
          small(blush, f * 0.118, -0.018, 0.097, 0.038, 0.017, 0.019)
        }
        small('#843f3d', 0, -0.032, 0.166, 0.034, 0.023, 0.022)
      },
      0,
      0.347,
      0.102,
    )
    const ears = piece(
      head,
      (ball, small) => {
        for (const f of [-1, 1]) {
          ball(tip, f * 0.073, 0.136, -0.026, 0.095, 0.313, 0.069, 0, -0.174 * f, -0.12)
          ball(fur, f * 0.069, 0.104, -0.018, 0.098, 0.26, 0.071, 0, -0.174 * f, -0.12)
          ball(blush, f * 0.073, 0.133, 0.002, 0.054, 0.245, 0.043, 0, -0.174 * f, -0.12)
        }
      },
      0,
      0.086,
      -0.029,
    )
    return { g, paws, head, body, ears, size }
  })
  function warren(t, u, mark) {
    rabbits.forEach(({ g, paws, head, body, ears, size }, i) => {
      const run = clamp((u + 6.7 - i * 0.48) / 4.35) * 5
      const leap = clamp((u - 0.73 - i * 0.39) / 3.61) * 4
      const beat = (run + leap) % 1
      const hop = Math.max(0, sin(PI * clamp(beat * 1.26)))
      const cross = (floor(run) + ease(beat * 1.26) * (run < 5 ? 1 : 0)) / 5
      const leave = (floor(leap) + ease(beat * 1.26) * (leap > 0 ? 1 : 0)) / 4
      const m = mark + 2.55 - 0.62 * i + leave * 1.85
      const d = -1.14 + cross * (i === 1 ? 2.01 : 2.423) - 0.109 * leave
      const a = ease((u + 7.6 - i * 0.48) / 0.95),
        b = ease((u + 2.76 - i * 0.48) / 1.25)
      const yaw = 0.57 + a - 0.1 * i - b * 2.23 - ease((u - i * 0.39) / 1.34) * (2.43 + atan(slope(m)))
      place(g, i, m, d, yaw, 0.217 * size, 0.159 * size, 0.143 * hop * size)
      body.rotation.x = -0.126 * hop * cos(beat * PI)
      head.rotation.y = -0.19 - 0.11 * sin(1.95 * t + i * 2) - 0.41 * (a - b)
      head.rotation.x = 0.085 * sin(3.2 * t + i) - 0.172 * b + 0.042 * hop
      head.position.y = 0.347 + 0.008 * sin(3 * t + i)
      ears.rotation.x = -0.15 - 0.59 * hop + 0.3 * Math.pow(Math.max(0, cos(t * 2.6 + i)), 16)
      ears.rotation.z = 0.14 * sin(t * 2.36 + i)
      paws.rotation.x = -0.54 * hop
    })
  }

  const wood = group(actors)
  const hide = '#bf692e',
    brown = '#8b4426',
    velvet = '#5e392d'
  const back = piece(wood, (ball, small) => {
    ball(hide, 0, 0.78, 0, 0.412, 0.505, 0.932)
    ball('#e7aa6e', 0, 0.699, 0.07, 0.319, 0.389, 0.68)
    ball(hide, 0, 0.734, 0.283, 0.356, 0.446, 0.328)
    ball(pale, 0, 0.823, -0.435, 0.196, 0.216, 0.132)
    for (const f of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const z = j * 0.087 - 0.246
        small(pale, f * (0.203 - 0.49 * z * z), 0.816 + 0.059 * (j % 2), z, 0.036, 0.04, 0.046)
      }
  })
  const neck = piece(
    back,
    (ball, small) => {
      ball(hide, 0, 0.177, 0.064, 0.248, 0.517, 0.241, 0, 0, 0.31)
      ball(pale, 0, 0.207, 0.159, 0.157, 0.365, 0.103, 0, 0, 0.349)
    },
    0,
    0.847,
    0.277,
  )
  const face = piece(
    neck,
    (ball, small, twig) => {
      ball(hide, 0, 0, 0, 0.305, 0.344, 0.367)
      ball('#e6a968', 0, -0.06, 0.131, 0.238, 0.198, 0.282, 0, 0, 0.163)
      ball(pale, 0, -0.116, 0.186, 0.173, 0.123, 0.195)
      small(ink, 0, -0.059, 0.273, 0.113, 0.071, 0.066)
      for (const f of [-1, 1]) {
        ball(brown, 0.189 * f, 0.126, -0.041, 0.115, 0.302, 0.065, 0.03, -f * 0.932)
        ball('#ffcf94', 0.19 * f, 0.13, -0.027, 0.069, 0.221, 0.054, 0.03, -f * 0.932)
        ball(ink, 0.12 * f, 0.016, 0.088, 0.071, 0.083, 0.078)
        small(pale, 0.134 * f, 0.036, 0.119, 0.021, 0.023, 0.022)
        twig('#f4d09e', [0.078 * f, 0.073, 0.133], [0.129 * f, 0.079, 0.057], 0.019)
        for (let j = 0; j < 3; j++)
          small('#ffdca6', f * (0.032 + j * 0.023), 0.126 - j * 0.028, 0.121, 0.015, 0.02, 0.017)
        const base = [f * 0.101, 0.097, 0],
          fork = [f * 0.138, 0.315, -0.081]
        twig(velvet, base, fork, 0.049)
        twig(velvet, fork, [f * 0.295, 0.41, -0.15], 0.041)
        twig(velvet, [f * 0.113, 0.205, -0.041], [f * 0.068, 0.331, 0.025], 0.031)
        twig(velvet, [f * 0.216, 0.36, -0.115], [f * 0.236, 0.465, -0.096], 0.032)
        twig(velvet, [f * 0.29, 0.407, -0.145], [f * 0.31, 0.493, -0.17], 0.023)
      }
    },
    0,
    0.405,
    0.143,
  )
  const hooves = []
  for (const f of [-1, 1])
    for (const fore of [-1, 1]) {
      const knee = piece(
        back,
        (ball, small, twig) => {
          ball(hide, 0, -0.118, 0, 0.147, 0.349, 0.173)
          twig(brown, [0, -0.094, 0], [0, -0.345, 0], 0.086)
        },
        f * 0.107,
        0.708,
        fore * 0.267,
      )
      const shin = piece(
        knee,
        (ball, small, twig) => {
          twig('#c7874a', [0, 0, 0], [0, -0.304, 0], 0.057)
          small(velvet, 0, -0.315, 0.016, 0.077, 0.087, 0.111)
        },
        0,
        -0.342,
        0,
      )
      hooves.push({ knee, shin, f, fore })
    }
  function hart(t, u, mark) {
    const leave = ease((u + 0.38) / 1.78)
    const trot = clamp((u - 0.36) / 5) * 2.87
    const m = mark + 1.9 + trot,
      beat = (trot * tau) / 0.918
    const a = ease((u + 7.05) / 1.66)
    place(wood, 0, m, 1.145, -0.46 - leave * (2.68 + atan(slope(m))), 0.43, 0.196)
    neck.rotation.x = (1 - a) * (0.914 + 0.065 * sin(t * 4)) - 0.131 * a + 0.056 * sin(t * 1.92)
    face.rotation.x = (1 - a) * 0.45 - 0.062 * sin(t * 2.3)
    face.rotation.y = a * (0.21 + 0.252 * sin(t * 1.53) + 0.44 * leave)
    face.rotation.z = 0.064 * sin(t * 0.94)
    const walk = ease((u - 0.157) / 0.533) * (1 - ease((u - 5.12) / 0.51))
    for (const { knee, shin, f, fore } of hooves) {
      const phase = beat + PI * (f * fore > 0 ? 1 : 0),
        lift = Math.max(0, sin(phase))
      knee.rotation.x = walk * (0.352 * cos(phase) - 0.38 * fore * lift)
      shin.rotation.x = walk * 0.785 * lift * fore
    }
    back.position.y = 0.016 * walk * (cos(2 * beat) - 1) + 0.005 * sin(t * 2)
  }

  const water = group(actors)
  const ducks = [1, 0.61, 0.52, 0.57].map((size, i) => {
    const g = group(water),
      bill = '#ff9425',
      chest = i ? '#ffe36b' : '#a95026'
    g.scale.setScalar(size)
    const body = piece(g, (ball, small) => {
      ball(chest, 0, 0.202, 0.03, 0.318, 0.304, 0.485)
      ball(i ? '#ffd33a' : '#bbbdac', 0, 0.199, -0.086, 0.334, 0.272, 0.395)
      small(i ? '#ffca37' : '#3e524e', 0, 0.259, -0.24, 0.176, 0.101, 0.239, 0, 0, 0.384)
      for (const f of [-1, 1]) ball(i ? '#ffca3b' : '#45566c', f * 0.135, 0.205, -0.073, 0.105, 0.142, 0.295)
      for (const f of [-1, 1])
        for (let j = 0; j < 3; j++)
          small(
            i ? '#ffe977' : j === 1 ? '#7b9fbd' : '#eee2d1',
            f * 0.172,
            0.177 + 0.022 * j,
            -0.131,
            0.03,
            0.025,
            0.139 - j * 0.027,
            0,
            0,
            j * 0.121,
          )
      ball(pale, 0, 0.314, 0.135, 0.212, 0.064, 0.19)
    })
    const head = piece(
      body,
      (ball, small) => {
        ball(i ? '#ffde42' : '#186d5a', 0, 0, 0, 0.255, 0.254, 0.266)
        ball(bill, 0, -0.047, 0.15, 0.137, 0.06, 0.193)
        for (const f of [-1, 1]) {
          small(ink, f * 0.1, 0.003, 0.078, 0.036, 0.047, 0.032)
          small(pale, f * 0.11, 0.012, 0.087, 0.01, 0.013, 0.013)
        }
      },
      0,
      0.402,
      0.153,
    )
    const feet = piece(g, (ball, small, twig) => {
      for (const f of [-1, 1]) {
        twig(bill, [0.066 * f, 0.024, 0.014], [0.066 * f, 0.116, 0], 0.036)
        small(bill, 0.066 * f, 0.022, 0.034, 0.096, 0.041, 0.131)
      }
    })
    return { g, body, head, feet, size }
  })
  function procession(t, u, mark) {
    ducks.forEach(({ g, head, body, feet, size }, i) => {
      const join = clamp((u + 7.54 - 0.69 * i) / 5.19)
      const leave = clamp((u - 0.32 - i * 0.37) / 3.7)
      const m = mark + 2.83 - i * 0.51 + 1.63 * leave,
        a = ease((u + 8.4 - 0.69 * i) / 0.94)
      const b = ease((u + 2.97 - 0.69 * i) / 0.915)
      const yaw = 0.48 + 1.08 * a - 2.06 * b - ease((u + 0.36 - i * 0.37) / 0.905) * (2.59 + atan(slope(m)))
      const gait = sin(tau * (join * 8 + leave * 6))
      place(g, i, m, -1.218 + (i % 2 ? 2.102 : 2.496) * join, yaw, 0.229 * size, 0.139 * size)
      feet.rotation.y = 0.525 * gait
      body.rotation.z = 0.208 * gait
      body.position.y = 0.034 * abs(gait)
      head.rotation.y = 0.219 * sin(t * 2 + i) - 0.41 * b
      head.rotation.x = 0.131 * sin(t * 3.1 + i)
    })
  }

  // Particle cores and their soft falloff use one additive draw. Positions
  // are relative to the swarm, even after many thousands of kilometres.
  const spots = new T.BufferGeometry(),
    points = []
  for (let i = 0; i < 46; i++) points.push(rand(i * 11), rand(i * 23 + 1), rand(i * 5 + 12))
  spots.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const light = { value: 0 },
    clock = { value: 0 },
    height = { value: 1 }
  const sparks = new T.Points(
    spots,
    new T.ShaderMaterial({
      uniforms: { light, clock, height },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float light,clock,height;
      varying float glow;
      void main(){
        float p=position.x*6.283, beat=clock*(.68+position.y*.46)+p;
        vec3 pos=vec3((position.x-.5)*4.7+sin(beat)*.55,
          .43+1.44*position.y+.3*cos(beat*1.19), (position.z-.5)*4.1+.52*cos(beat));
        vec4 v=modelViewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*v;
        glow=light*(.14+.86*pow(.5+.5*cos(beat*2.3+position.z*11.),3.));
        gl_PointSize=clamp(height*.46/max(.7,-v.z),3.,118.);
      }`,
      fragmentShader: `
      varying float glow;
      void main(){
        float d=length(gl_PointCoord-.5);
        float dotLight=1.-smoothstep(.021,.06,d);
        float soft=1.-smoothstep(.0,.5,d);
        gl_FragColor=vec4(1.,.84,.31,glow*(dotLight+.42*soft*soft*soft));
      }`,
    }),
  )
  sparks.frustumCulled = false
  sparks.onBeforeRender = (renderer) => {
    height.value = renderer.domElement.height
  }
  scene.add(sparks)

  return function visitors({ time, meters, region, night, camp, seed }) {
    const k = Math.max(0, Math.round((meters - 40) / 100))
    const mark = 40 + 100 * k + (k ? rand(seed + k * 79) * 14 - 7 : 0)
    const u = meters - mark
    actors.visible = !camp && u >= -35 && u < 13
    if (actors.visible) {
      const kind =
        region === 2 || region === 4 || region === 9
          ? 2
          : region === 1 || region === 3 || region === 8
            ? 1
            : region === 5 || region === 6 || !k
              ? 0
              : k % 2
      meadow.visible = kind === 0
      wood.visible = kind === 1
      water.visible = kind === 2
      if (meadow.visible) warren(time, u, mark)
      if (wood.visible) hart(time, u, mark)
      if (water.visible) procession(time, u, mark)
      contact.count = [3, 1, 4][kind]
      contact.instanceMatrix.needsUpdate = true
    }
    const fade = camp ? 1 : ease((u + 16) / 7) * (1 - ease((u - 4) / 4))
    light.value = fade * ease((night - 0.32) / 0.5)
    sparks.visible = light.value > 0.01
    if (sparks.visible) {
      const m = camp ? meters : mark + 0.5
      sparks.position.set(x(m), y(m), -m)
      clock.value = time
    }
  }
}
