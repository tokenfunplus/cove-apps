// The horizon travels with the camera. Three concentric ridges turn by different
// amounts as the trail advances, so the silhouettes drift past one another.
window.makeHorizon = function makeHorizon(scene) {
  const T = THREE,
    TAU = 2 * Math.PI
  const { sin, cos, abs, max, min } = Math
  let seed = 9283187
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const world = new T.Group()
  world.name = 'Beyond the trail'
  scene.add(world)
  const u = {
    uSky: { value: null },
    uMist: { value: null },
    uGroundMist: { value: null },
    uSun: { value: null },
    uMoon: { value: new T.Vector3(0.06, 0.183, -1).normalize() },
    uTime: { value: 0 },
    uDusk: { value: 0 },
    uNight: { value: 0 },
    uStorm: { value: 0 },
    uLand: { value: new T.Vector4() },
    uKarst: { value: 0 },
    uStarfall: { value: 0 },
    uMeteor: { value: new T.Vector4() },
    uFar: { value: new T.Color() },
    uMid: { value: new T.Color() },
    uNear: { value: new T.Color() },
  }
  const declarations = `
    uniform vec3 uSky, uMist, uGroundMist, uSun, uMoon, uFar, uMid, uNear;
    uniform float uDusk, uNight, uStorm, uTime;
    uniform vec4 uLand;
    uniform float uKarst, uStarfall;
    uniform vec4 uMeteor;
  `
  function add(geometry, vertexShader, fragmentShader, options = {}) {
    const material = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: declarations + vertexShader,
      fragmentShader: declarations + fragmentShader,
      ...options,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    world.add(mesh)
    return mesh
  }
  const paint = `
    varying vec3 vColor;
    void main(){
      gl_FragColor = vec4(vColor, 1.);
      #include <colorspace_fragment>
    }
  `
  const dome = add(
    new T.SphereGeometry(575, 26, 13),
    `
    varying vec3 vEye;
    void main(){
      vEye = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `,
    `
    varying vec3 vEye;
    void main(){
      vec3 dir = normalize(vEye);
      float h = max(0., dir.y);
      float glint = 1.0 - uStorm * .93;
      float sd = length(dir - uSun);
      float md = length(dir - uMoon);
      float rise = smoothstep(-.08, .06, uSun.y);
      float day = (1.0 - uNight) * glint * rise;
      vec3 horizon = mix(uMist, vec3(1.,.42,.17), .34 * uDusk * glint);
      vec3 band = mix(uSky, horizon, uDusk * .2);
      vec3 c = mix(horizon, band, 1. - exp(-h * (12. - uDusk * 4.)));
      c = mix(uGroundMist, c, smoothstep(-.012, .032, dir.y));
      c = mix(c, uSky * .58, smoothstep(.12, .9, h));
      c += vec3(1.,.79,.38) * (.18 * exp(-sd * 2.7) + .7 * exp(-sd * 10.)) * day;
      c = mix(c, vec3(1.,1.,.86), day * (1. - smoothstep(.035, .037, sd)));
      c += vec3(.22,.31,.52) * exp(-md * 17.) * uNight * glint;
      if (uNight > .015) {
        // The northern lights are strongest at Snowbell Pass. The arc runs
        // around the entire dome, including the view when looking back.
        float shimmer = smoothstep(.02,.34,uLand.x - .8);
        float a = dir.x * 3. + dir.z * 4. + .09 * uTime;
        float wave = h - .23 - .04 * sin(a) - .025 * sin(2.4 * a + .11 * uTime);
        float streak = .73 + .16 * sin(13. * a + 3. * h) + .11 * sin(37. * a);
        float glow = smoothstep(-.042,.0,wave) * exp(-11.7 * abs(wave)) * streak;
        vec3 aurora = mix(vec3(.0,.24,.135), vec3(.138,.03,.26),smoothstep(-.02,.119,wave));
        c += aurora * glow * uNight * shimmer * glint * (.8 + .2 * sin(.124 * uTime));
        if (uStarfall > .0) {
          // A river of starlight above the observatories. Its dust lanes
          // follow the same great circle as the extra points below.
          float lane = h - .202 - dir.x * .15;
          float warp = sin(17. * dir.x + 9. * dir.z + 23. * h);
          float clouds = .84 + .16 * sin(41. * dir.x - warp + h * 11.);
          float edge = abs(lane + .011 * warp);
          float core = exp(-edge * 32.) * (.39 + .61 * smoothstep(.0,.012, abs(lane - .008 * warp)));
          vec3 dust = vec3(.105,.044,.23) * exp(-edge * 14.) + vec3(.11,.19,.26) * core;
          c += dust * clouds * uStarfall * smoothstep(.01,.10,h);
          if (uMeteor.w > .0 && dir.z < .0) {
            vec2 p = dir.xy - uMeteor.xy;
            vec2 tail = vec2(.93 * uMeteor.z, .368);
            float d = clamp(dot(p,tail), .0,.17);
            float miss = length(p - d * tail);
            float flash = exp(-miss * 570.) * (1. - d / .17) + exp(-length(p) * 245.);
            c += vec3(.92,.89,.73) * flash * uMeteor.w;
          }
        }
      }
      float cut = length(dir - uMoon - vec3(.013,.008,.003));
      float crescent = (1. - smoothstep(.029, .0305, md)) * smoothstep(.024,.025,cut);
      c = mix(c, vec3(1.,.95,.76), crescent * uNight * glint);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }
  `,
    { side: T.BackSide },
  )
  // Draw distant layers last to avoid shading the sky under the terrain.
  dome.renderOrder = 8

  function attribute(geometry, name, values, n = 3) {
    geometry.setAttribute(name, new T.Float32BufferAttribute(values, n))
  }
  const stars = new T.BufferGeometry(),
    starPos = []
  for (let i = 0; i < 1200; i++) {
    const angle = random() * TAU,
      y = random() ** 1.4 * 0.91 + 0.075
    const r = 540 * Math.sqrt(1 - y * y)
    starPos.push(r * sin(angle), y * 540, r * cos(angle))
  }
  const ordinaryStars = starPos.length / 3
  const extraStars = 3000
  // Preserve all existing cloud and mountain silhouettes.
  const cloudSeed = seed
  for (let i = 0; i < extraStars; i++) {
    const angle = random() * TAU
    const y = 0.202 + 0.15 * sin(angle) + (random() + random() - 1) * 0.061
    const r = 540 * Math.sqrt(1 - y * y)
    starPos.push(r * sin(angle), 540 * y, r * cos(angle))
  }
  seed = cloudSeed
  attribute(stars, 'position', starPos)
  const lights = new T.Points(
    stars,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        declarations +
        `
      varying float vLight;
      void main(){
        vec3 dir = normalize(mat3(modelMatrix) * position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        float mag = fract(position.z * 16.149);
        gl_PointSize = 1. + mag * mag * 2.4;
        float occult = smoothstep(.031, .04, length(dir - uMoon));
        vLight = occult * uNight * (1. - uStorm) * (.36 + .34 * mag + .19 * sin(position.x + uTime * 1.4));
        if (gl_VertexID >= ${ordinaryStars}) {
          gl_PointSize *= .69;
          vLight *= uStarfall * .85;
        }
      }
    `,
      fragmentShader: `
      varying float vLight;
      void main(){
        float d = length(gl_PointCoord - .5);
        gl_FragColor = vec4(.93,.95,1.,vLight * (1. - smoothstep(.07,.5,d)));
      }
    `,
    }),
  )
  world.add(lights)

  // Flat-bottomed banks with a band of cool shade and sunlit shoulders.
  const cloudGeo = new T.BufferGeometry(),
    cloudPos = [],
    cloudTint = []
  const puff = new T.DodecahedronGeometry(1),
    unit = puff.attributes.position
  for (let n = 0; n < 27; n++) {
    const angle = (TAU * (n + 0.97 + random() * 0.48)) / 27
    const scale = 19 + random() * 40
    const level = n % 3 === 2 ? 0.24 + random() * 0.19 : 0.071 + random() * 0.116
    const puffs = 4 + Math.floor(random() * 5)
    const peak = random() * 0.8 - 0.4
    for (let j = 0; j < puffs; j++) {
      const offset = (j / (puffs - 1) - 0.5) * 2
      const rx = scale * (0.31 + random() * 0.47)
      const height = scale * (0.12 + (1 - min(1, abs(offset - peak))) * (0.62 + 0.75 * random()))
      const z = 470 - random() * 26
      for (let k = 0; k < unit.count; k++) {
        const x = offset * scale * 1.23 + unit.getX(k) * rx
        const y = unit.getY(k) * height * 0.72 + height * 0.26
        const r = z + unit.getZ(k) * rx
        cloudPos.push(
          x * cos(angle) + r * sin(angle),
          level * 458 + max(y, y * 0.065),
          x * sin(angle) - r * cos(angle),
        )
        cloudTint.push(min(1, max(0, y / scale)))
      }
    }
  }
  puff.dispose()
  attribute(cloudGeo, 'position', cloudPos)
  attribute(cloudGeo, 'tint', cloudTint, 1)
  cloudGeo.computeVertexNormals()
  const clouds = add(
    cloudGeo,
    `
    attribute float tint;
    varying vec3 vColor;
    void main(){
      vec3 n = mat3(modelMatrix) * normal;
      vec3 ray = normalize(mat3(modelMatrix) * position);
      float glow = pow(max(0.,dot(ray,uSun)), 8.);
      float diffuse = dot(n, uSun);
      float top = clamp(.28 + diffuse * .12 + n.y * .18 + tint * 1.12, .0, 1.);
      vec3 shade = mix(vec3(.48,.71,.89), vec3(.42,.29,.39), uDusk);
      vec3 light = mix(vec3(1.,.985,.86), vec3(1.,.57,.26), uDusk);
      shade = mix(shade, vec3(.028,.04,.105), uNight);
      light = mix(light, vec3(.10,.16,.27), uNight);
      vec3 c = mix(shade, light, top);
      c = mix(c, uMist, .12);
      c += vec3(.25,.16,.065) * glow * (1. - uNight);
      vColor = mix(c,uMist * (.48 + top * .26),uStorm * .94);
      vec3 p = position;
      p.y -= uStarfall * 187.;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    }
  `,
    paint,
    { side: T.DoubleSide },
  )
  clouds.renderOrder = 7

  // Height, snowline, mesa relief and foothill height. Colors are peak, ridge
  // and valley tints. A profile changes continuously at the edge of each region.
  const profiles = [
    [1, 0.122, 0, 1, 0x417eaa, 0x306c84, 0x276754],
    [0.88, 0.134, 0, 1.35, 0x607e9e, 0x3b666e, 0x315f5c],
    [0.4, 0.26, 0, 0.53, 0x458ab0, 0x13718b, 0x127577],
    [0.75, 0.149, 0, 0.96, 0x9c8799, 0xb47d60, 0x916747],
    [0.51, 0.32, 0, 0.67, 0x8684a4, 0x546e87, 0x486b74],
    [0.92, 0.35, 1, 1.07, 0xb77160, 0xbd6a46, 0x9a4934],
    [1.34, 0.062, 0, 1.38, 0x4575a1, 0x395e8a, 0x405778],
    [0.86, 0.14, 0, 0.93, 0x9188b4, 0x776194, 0x594d77],
    [1.14, 0.29, 0, 1.96, 0x688aa4, 0x3a727a, 0x295d51],
    [0.82, 0.32, 0, 1.18, 0x3c91af, 0x287684, 0x1f7368],
    [0.93, 0.122, 0, 1.27, 0xab92ad, 0x76858f, 0x486b61],
    [1.06, 0.32, 0, 1.74, 0x706399, 0x565087, 0x314970],
    [0.52, 0.24, 0, 0.71, 0x448eab, 0x4e8e81, 0x668b44],
    [0.84, 0.17, 0.6, 0.81, 0x9884b4, 0xac7787, 0x9d685d],
  ].map(([amp, snow, sand, hill, far, mid, near]) => [
    new T.Vector4(amp, snow, sand, hill),
    new T.Color(far),
    new T.Color(mid),
    new T.Color(near),
  ])

  const ridges = []
  for (let layer = 0; layer < 3; layer++) {
    const radius = [382, 282, 202][layer],
      count = [388, 302, 234][layer]
    const g = new T.BufferGeometry(),
      verts = [],
      tones = []
    const cuts = layer ? [0, 0.24, 0.56, 1] : [0, 0.16, 0.37, 0.65, 1]
    const cols = []
    for (let i = 0; i < count; i++) {
      const a = (TAU * (i + random() * 0.67)) / count
      const aim = a + layer * 0.93
      const folds =
        0.46 * abs(sin(aim * 5 + 0.32)) +
        0.28 * abs(sin(aim * 13 - 1.36)) +
        0.17 * abs(sin(aim * 28 + 1.1)) +
        0.09 * random()
      let peak = 0.019 + (0.95 - folds) * [0.238, 0.132, 0.075][layer]
      const theta = a > Math.PI ? a - TAU : a
      if (layer === 0 && abs(theta) < 0.91) {
        // A basin with an asymmetrical skyline framed by two high passes.
        peak =
          0.057 +
          max(
            0,
            0.092 - abs(theta + 0.66) * 0.41,
            0.139 - abs(theta + 0.32) * 0.56,
            0.088 - abs(theta + 0.178) * 0.6,
            0.059 - abs(theta - 0.09) * 0.56,
            0.126 - abs(theta - 0.34) * 0.59,
            0.084 - abs(theta - 0.52) * 0.45,
            0.147 - abs(theta - 0.816) * 0.54,
          ) +
          0.015 * sin(theta * 36.5) +
          0.024 * (random() - 0.5)
      }
      const bend = sin(a * 7 - layer) * 0.054 + sin(a * 22) * 0.021 + random() * 0.03
      const radial = 0.96 + 0.027 * sin(a * 31) + 0.03 * random()
      cols.push(
        cuts.map((f, j) => {
          const h = peak * (1 - f) - (j === cuts.length - 1 ? 0.029 : 0)
          const b = a + bend * f + f * 0.012 * (random() - 0.5)
          const r = radius * (radial - f * 0.23 + random() * 0.022)
          const y = h + (j ? 0.019 * (random() - 0.5) : 0)
          return [sin(b) * r, y * radius, -cos(b) * r, y, layer]
        }),
      )
    }
    function triangle(a, b, c) {
      const shade = random()
      for (const p of [a, b, c]) {
        verts.push(p[0], p[1], p[2])
        tones.push(p[3], shade, p[4])
      }
    }
    for (let i = 0; i < count; i++) {
      const a = cols[i],
        b = cols[(i + 1) % count]
      for (let j = 1; j < cuts.length; j++) {
        if (random() < 0.5) {
          triangle(a[j - 1], a[j], b[j])
          triangle(b[j], b[j - 1], a[j - 1])
        } else {
          triangle(a[j - 1], a[j], b[j - 1])
          triangle(b[j], b[j - 1], a[j])
        }
      }
    }
    attribute(g, 'position', verts)
    attribute(g, 'tone', tones)
    g.computeVertexNormals()
    const mesh = add(
      g,
      `
      varying vec3 vColor;
      varying float vElevation;
      attribute vec3 tone;
      void main(){
        float layer = tone.z;
        float far = step(layer, .5);
        float near = step(1.5, layer);
        float amp = mix(uLand.x, uLand.w, near);
        float rock = uLand.z * (1. - near * .65);
        float h = tone.x * amp;
        // The islands rise in steep, uneven columns above the haze.
        float crest = .5 + .31 * sin(position.x * .072 + position.z * .038)
          + .19 * cos(position.x * .047 - position.z * .082);
        h = mix(h, min(.135, h * (.66 + .87 * smoothstep(.34,.64,crest))), uKarst);
        float bluff = .032 * floor(tone.x * 26.) + .012 * h;
        h = mix(h, min(bluff,.148 - .031 * layer), rock);
        vec3 p = position;
        p.y = h * (382. - layer * 100. + near * 20.);
        vec3 n = mat3(modelMatrix) * normal;
        vec3 ray = normalize(mat3(modelMatrix) * p);
        vec3 s = normalize(uSun * vec3(1.,.47,.65) + vec3(.0,.22,.0));
        float light = dot(n, s);
        float glaze = clamp(.13 + .75 * light + .24 * (tone.y - .5),0.,1.);
        float rim = pow(max(0.,dot(ray,uSun)), 6.);
        float slope = mix(.16,.071,layer * .5);
        float fog = 1. - smoothstep(-.008, slope, h);
        vec3 ground = mix(mix(uMid, uNear, near), uFar, far);
        vec3 sunny = mix(vec3(.82,.91,.99),vec3(1.,.49,.24),uDusk);
        sunny = mix(sunny, vec3(.048,.086,.162), uNight);
        ground *= mix(vec3(1.),vec3(1.,.65,.70),uDusk);
        ground *= mix(vec3(1.),vec3(.11,.15,.26),uNight);
        vec3 rockColor = mix(ground * (.78 + .28 * tone.y), sunny, glaze * (.19 + rock * .16));
        float snow = smoothstep(uLand.y - .013, uLand.y + .012,
          h - (1. - n.y) * .039 + tone.y * .018);
        vec3 ice = mix(ground * 1.53, sunny * vec3(1.25,1.16,1.0), .19 + glaze * .88);
        vec3 c = mix(rockColor,ice,snow);
        c += vec3(.39,.175,.07) * (rim + .18 * uDusk) * (1. - uNight);
        float veil = clamp(fog * (.59 - layer * .18) + .025 + far * .09, 0.,1.);
        vec3 air = mix(uMist, uSky, .51 - .37 * uDusk);
        air = mix(air, uMist, smoothstep(.21,.33,uLand.z));
        c = mix(c, air, veil);
        vColor = mix(c, uMist, uStorm * .7);
        vElevation = ray.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }
    `,
      `
      varying vec3 vColor;
      varying float vElevation;
      void main(){
          gl_FragColor = vec4(mix(uGroundMist, vColor, smoothstep(-.012, .037, vElevation)), 1.);
        #include <colorspace_fragment>
      }
    `,
      { side: T.DoubleSide },
    )
    mesh.renderOrder = 6 - layer
    ridges.push(mesh)
  }
  // A loose flock with occasional wing beats, circling above the near ridge.
  const flock = new T.BufferGeometry(),
    wings = [],
    animation = []
  for (let bird = 0; bird < 7; bird++) {
    const side = bird % 2 ? -1 : 1,
      i = Math.ceil(bird / 2)
    const x = -i * 2.25 + random() * 0.98
    const z = i * side * 2.1 + random()
    const y = random() * 0.67 + 0.13 * i
    for (const dir of [-1, 1]) {
      for (const [a, b, c] of [
        [0.3, 0, 0],
        [-0.22, 0, 0],
        [0.12, 0.28, 0.47],
        [0.12, 0.28, 0.47],
        [-0.22, 0, 0],
        [-0.22, 0.15, 0.47],
        [0.12, 0.28, 0.47],
        [-0.22, 0.15, 0.47],
        [-0.25, 0.12, 1.02],
      ]) {
        wings.push(x + a, y + b, z + c * dir)
        animation.push(c, bird)
      }
    }
  }
  attribute(flock, 'position', wings)
  attribute(flock, 'wing', animation, 2)
  const birds = add(
    flock,
    `
    varying vec3 vColor;
    attribute vec2 wing;
    void main(){
      vec3 p = position;
      float t = uTime + wing.y * 3.8;
      p.y += sin(.6 * t) * .26 + wing.x * sin(7. * t) * (.22 + .23 * sin(t * .91));
      vColor = mix(uMist, vec3(.018,.032,.065), .95);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    }
  `,
    paint,
    { side: T.DoubleSide },
  )

  return function update({
    camera,
    time,
    meters,
    region,
    next,
    mix,
    night,
    dusk,
    storm,
    sun,
    fog,
    sky,
    still,
    economy,
  }) {
    world.position.copy(camera.position)
    u.uSky.value = sky
    u.uMist.value = fog
    u.uGroundMist.value = scene.fog.color
    u.uSun.value = sun
    u.uNight.value = night
    u.uDusk.value = dusk
    u.uStorm.value = storm
    u.uTime.value = time
    u.uKarst.value = (region === 9 ? 1 - mix : 0) + (next === 9 ? mix : 0)
    const ridge = (region === 13 ? 1 - mix : 0) + (next === 13 ? mix : 0)
    const clear = ridge * night * (1 - storm)
    u.uStarfall.value = clear
    const meteor = u.uMeteor.value
    meteor.w = 0
    if (clear > 0.05 && !still && !economy) {
      const t = (time + 0.77) / 14.7
      const pass = Math.floor(t)
      const f = (t - pass) * 9
      if (f < 1) {
        const side = pass % 2 ? -1 : 1
        meteor.set(
          0.29 * sin(pass * 4.7) + side * (0.13 - 0.41 * f),
          0.297 - 0.16 * f,
          side,
          clear * sin(Math.PI * f),
        )
      }
    }
    const a = profiles[region],
      b = profiles[next]
    u.uLand.value.copy(a[0]).lerp(b[0], mix)
    u.uFar.value.copy(a[1]).lerp(b[1], mix)
    u.uMid.value.copy(a[2]).lerp(b[2], mix)
    u.uNear.value.copy(a[3]).lerp(b[3], mix)
    ridges[0].rotation.y = meters * 0.00042
    ridges[1].rotation.y = meters * 0.00078
    ridges[2].rotation.y = meters * 0.00126
    clouds.rotation.y = -time * 0.002
    lights.visible = night > 0.015
    stars.setDrawRange(0, ordinaryStars + (clear > 0 ? (economy ? 850 : extraStars) : 0))
    lights.rotation.y = 0.07 * sin(time * 0.014)
    const angle = 0.016 + time * 0.067
    birds.rotation.y = -angle + 0.95
    birds.position.set(sin(angle) * 76, 12.5 + 2.2 * sin(time * 0.37), -cos(angle) * 76)
    birds.visible = night < 0.68 && storm < 0.87
  }
}
