"use strict";
// Camera and floor coordinates use centimetres, including light distances.
function bayRender(T, canvas, layout, images) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: false,
  });
  if (!context)
    throw Error(
      "WebGL 2 is unavailable. Enable graphics acceleration and reopen Walk in. Plan and Model still work.",
    );
  const render = new T.WebGLRenderer({ canvas, context, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(65, 1, 1, 9200);
  const { w, d, win, window: span } = layout,
    diagonal = Math.hypot(w, d, 265);
  const angle = Math.PI / 180;
  const shell = buildBayShell(T, layout, scene, images),
    { bulbs, actions: furnitureActions = [] } = furnishBay(T, layout, scene);
  const walls = shell.walls;
  const finish = bayFinish(T, render, camera);
  scene.environment = bayEnvironment(T, layout);
  scene.background = new T.Color("#e6e0d4");
  render.toneMapping = T.ACESFilmicToneMapping;
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  render.shadowMap.autoUpdate = false;
  const sun = new T.DirectionalLight("#fff3da"),
    ambient = new T.HemisphereLight("#fffefb", "#e7c9a9");
  scene.add(sun, sun.target, ambient);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.normalBias = 0.33;
  sun.shadow.bias = -0.00012;
  const side = diagonal * 0.53 + 14;
  Object.assign(sun.shadow.camera, {
    near: 2,
    far: diagonal * 2.4,
    left: -side,
    right: side,
    bottom: -side,
    top: side,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.set(w / 2, 122, d / 2);
  const point = (x, y, z, reach) => {
    const l = new T.PointLight(0xffffff, 0, reach, 2);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  // Cache a single six-face shadow for nearby furniture. Other lights use
  // planar visibility through the doorways, independent of the camera.
  const practical = bulbs.map((b) => point(b.x, b.y, b.z, b.task ? 145 : 369));
  if (practical.length) {
    const lead = practical[0];
    lead.castShadow = true;
    lead.shadow.mapSize.setScalar(384);
    lead.shadow.normalBias = 0.34;
    lead.shadow.bias = -0.0015;
    lead.shadow.radius = 3;
    lead.shadow.intensity = 0.73;
    lead.shadow.camera.near = 18;
    lead.shadow.camera.updateProjectionMatrix();
  }
  const outside = point(-96, 172, win + span * 0.5, Math.max(610, span + 292));
  const interior = shell.fixtures.map(({ x, z }) => point(x, 243, z, 508));
  const radiance = bayLightField(
    T,
    layout,
    scene,
    [...practical, outside, ...interior],
    practical.length,
  );
  // Soften indirect contact at the feet and along the backs of furnishings.
  const mask = document.createElement("canvas");
  mask.width = mask.height = 128;
  const c = mask.getContext("2d");
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#fff");
  grad.addColorStop(0.58, "#ffffffa6");
  grad.addColorStop(1, "#ffffff00");
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 128);
  const ao = new T.CanvasTexture(mask);
  const feet = [];
  for (const item of layout.items) {
    if (item.type === "rug") continue;
    const small = ["plant", "lamp"].includes(item.type);
    const { w: a, d: b } = footprint(item);
    const mat = new T.MeshBasicMaterial({
      map: ao,
      transparent: true,
      color: 0x210f06,
      opacity: small ? 0.34 : item.type === "dining" ? 0.33 : 0.52,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new T.Mesh(
      new T.PlaneGeometry(a * 1.44 + 10, b * 1.46 + 11),
      mat,
    );
    mesh.rotation.x = -Math.PI / 2;
    const aboveRug = layout.items.some(
      (r) =>
        r.type === "rug" &&
        item.x + a > r.x &&
        item.x < r.x + footprint(r).w &&
        item.y + b > r.y &&
        item.y < r.y + footprint(r).d,
    );
    mesh.position.set(item.x + a / 2, aboveRug ? 1.4 : 0.2, item.y + b / 2);
    scene.add(mesh);
    if (["chair", "table", "sofa", "desk", "shelf"].includes(item.type)) {
      const tx =
        item.type === "table" ? 0.363 : item.type === "desk" ? 0.393 : 0.415;
      const tz =
        item.type === "table" ? 0.356 : item.type === "desk" ? 0.398 : 0.417;
      for (const dx of [-1, 1])
        for (const dz of [-1, 1]) {
          const x = item.x + a * (0.5 + dx * (item.r % 2 ? tz : tx));
          const z = item.y + b * (0.5 + dz * (item.r % 2 ? tx : tz));
          const onRug = layout.items.some(
            (r) =>
              r.type === "rug" &&
              x >= r.x &&
              x < r.x + footprint(r).w &&
              z >= r.y &&
              z < r.y + footprint(r).d,
          );
          feet.push(
            new T.Matrix4()
              .makeRotationX(-Math.PI / 2)
              .setPosition(x, onRug ? 1.43 : 0.14, z),
          );
        }
    }
  }
  if (feet.length) {
    const occlusion = new T.InstancedMesh(
      new T.PlaneGeometry(13, 13),
      new T.MeshBasicMaterial({
        map: ao,
        transparent: true,
        color: 0x170901,
        opacity: 0.64,
        depthWrite: false,
      }),
      feet.length,
    );
    feet.forEach((matrix, i) => occlusion.setMatrixAt(i, matrix));
    scene.add(occlusion);
  }
  const sunColor = new T.Color(),
    bulbColor = new T.Color();
  const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), range(t, 0, 1));
  let needsShadow = true,
    sunPower = 0;
  const actions = [...(shell.actions || []), ...furnitureActions];
  const fixtures = [...bulbs, ...shell.fixtures];
  const points = [...practical, ...interior];
  let environment = layout.environment || "bay";
  function setExterior(name, images) {
    environment = name;
    shell.glazing?.setExterior(name, images);
  }
  function light(settings, overrides = {}) {
    const {
      time,
      azimuth,
      fill,
      lamp,
      warmth,
      sun: direct,
      exposure,
      softness,
    } = settings;
    const altitude = Math.sin(((time - 360) / 765) * Math.PI);
    const day = range((altitude + 0.18) * 2.8, 0, 1);
    const overcast = environment === "rain" || environment === "snow";
    const sunset = 1 - range(altitude * 1.55, 0, 1);
    sunColor.copy(mix("#ffab63", "#fff4df", altitude * 1.65));
    const elev = angle * (7 + Math.max(0, altitude) * 41);
    const bearing = angle * azimuth;
    sun.position
      .set(
        -Math.cos(elev) * Math.cos(bearing),
        Math.sin(elev),
        Math.sin(bearing) * Math.cos(elev),
      )
      .multiplyScalar(diagonal * 1.1)
      .add(sun.target.position);
    sun.color.copy(sunColor);
    sunPower =
      (overcast ? 0.16 : 1) * direct * 0.045 * range(altitude * 7, 0, 1);
    sun.shadow.radius =
      (0.8 + (overcast ? 96 : softness) * 0.105) * Math.min(1, 620 / diagonal);
    ambient.color.copy(mix("#92aee4", "#e6f1ff", day));
    ambient.groundColor.copy(mix("#e1c3ab", "#ffdbb5", day));
    if (overcast) {
      ambient.color.lerp(new T.Color("#a9bfd7"), 0.37);
      ambient.groundColor.lerp(new T.Color("#dce6ee"), 0.33);
    }
    ambient.intensity = ((0.44 + day * (span ? 0.63 : 0.42)) * fill) / 100;
    outside.color.copy(mix("#91b8ff", "#e2edff", day));
    outside.intensity = span
      ? (Math.min(1, span / 110) * (15500 + day * 54000) * fill) / 100
      : 0;
    const sky = mix("#1f3674", "#fffaf2", day);
    sky.multiply(mix("#fffdfb", "#ffb690", sunset * day));
    shell.transmitted.copy(sky).multiplyScalar(1.06 + day * 1.15);
    shell.glazing?.light(day, sunset, bearing);
    radiance.bounce.value.setRGB(0, 0, 0);
    radiance.daylight.value = day;
    let total = 0;
    fixtures.forEach((b, i) => {
      const state = overrides[b.id],
        ceiling = i >= bulbs.length;
      const strength = state ? (state.on ? state.level : 0) : lamp;
      bulbColor.copy(
        mix("#ffac60", "#fff5e9", ((state?.kelvin ?? warmth) - 2200) / 3800),
      );
      b.material.emissive.copy(bulbColor);
      b.material.emissiveIntensity = strength * (ceiling ? 0.05 : 0.019);
      points[i].color.copy(bulbColor);
      points[i].intensity =
        strength *
        (ceiling
          ? (bulbs.length ? 203 : 267) *
            range((w * d) / (interior.length * 50000), 0.75, 1.6)
          : b.task
            ? 21
            : 138);
      radiance.bounce.value.add(bulbColor.multiplyScalar(strength));
      total += strength;
    });
    const count = Math.max(1, fixtures.length);
    scene.environmentIntensity =
      (0.32 * day * fill) / 100 + (total / count) * 0.00082;
    radiance.bounce.value.multiplyScalar(0.00245 / count);
    render.toneMappingExposure = exposure / 100;
    scene.background.copy(mix("#2b3841", "#e5dfd3", day));
    needsShadow = true;
  }
  const maxTexture = render.capabilities.maxTextureSize;
  scene.traverse((o) => {
    if (o.material?.map)
      o.material.map.anisotropy = Math.min(
        6,
        render.capabilities.getMaxAnisotropy(),
      );
  });
  let width = 0,
    height = 0,
    wallMask = "";
  function frame(view, quality = 1, size = null) {
    const { pos, yaw, pitch, orbit, spin, tilt, distance, eye, fov } = view;
    const cssW = size?.w || Math.max(canvas.clientWidth, 1),
      cssH = size?.h || Math.max(canvas.clientHeight, 1);
    const ratio = size
      ? 1
      : Math.min(
          (quality >= 1
            ? Math.max(1.22, devicePixelRatio)
            : Math.min(1.25, devicePixelRatio)) * quality,
          Math.sqrt((quality * 2800000) / (cssW * cssH)),
          maxTexture / Math.max(cssW, cssH),
        );
    const rw = Math.ceil(cssW * ratio),
      rh = Math.ceil(cssH * ratio);
    if (width !== rw || height !== rh) {
      render.setSize(rw, rh, false);
      width = rw;
      height = rh;
    }
    camera.aspect = cssW / cssH;
    camera.near = orbit ? 8 : 1;
    camera.fov = orbit ? 40 : range(fov + (1.45 - camera.aspect) * 13, 42, 98);
    camera.updateProjectionMatrix();
    if (orbit) {
      const half = Math.min(1, camera.aspect) * Math.tan(20 * angle);
      const radius = ((diagonal * 0.59) / half) * distance;
      camera.position.set(
        w / 2 + Math.cos(tilt) * Math.sin(spin) * radius,
        95 + Math.sin(tilt) * radius,
        d / 2 + Math.cos(tilt) * Math.cos(spin) * radius,
      );
      camera.lookAt(w / 2, 95, d / 2);
    } else {
      camera.position.set(pos.x, eye, pos.z);
      camera.rotation.set(pitch, -yaw, 0, "YXZ");
    }
    walls.ceiling.visible = !orbit;
    shell.partitions.scale.y = orbit ? 62 / 265 : 1;
    if (shell.hanging) shell.hanging.visible = !orbit;
    sun.intensity = sunPower * (orbit ? 0.55 : 1);
    walls.left.visible = !orbit || camera.position.x > 0;
    walls.right.visible = !orbit || camera.position.x < w;
    walls.back.visible = !orbit || camera.position.z > 0;
    walls.front.visible = !orbit || camera.position.z < d;
    const key = Object.values(walls)
      .map((o) => Number(o.visible))
      .join("");
    render.shadowMap.needsUpdate = needsShadow || wallMask !== key;
    needsShadow = false;
    wallMask = key;
    shell.glazing?.frame(render, scene, camera, !orbit && quality >= 1);
    if (finish && quality >= 1) finish.draw(scene, rw, rh, orbit);
    else render.render(scene, camera);
    return !!shell.glazing?.animated;
  }
  function dispose() {
    finish?.dispose();
    shell.glazing?.dispose();
    const resources = new Set([ao, scene.environment, radiance.map]);
    scene.traverse((o) => {
      if (o.geometry) resources.add(o.geometry);
      if (o.isInstancedMesh) resources.add(o);
      if (o.shadow) resources.add(o.shadow);
      for (const m of [o.material].flat().filter(Boolean)) {
        resources.add(m);
        for (const t of Object.values(m)) if (t?.isTexture) resources.add(t);
      }
    });
    resources.forEach((r) => r.dispose());
    render.dispose();
    render.forceContextLoss();
  }
  function invalidate() {
    needsShadow = true;
    shell.glazing?.invalidate();
  }
  const ray = new T.Raycaster(),
    targets = new Map();
  for (const action of actions)
    for (const mesh of action.targets) targets.set(mesh, action.id);
  function pick(x, y) {
    ray.setFromCamera({ x, y }, camera);
    const geometry = [];
    scene.traverseVisible((o) => {
      if (o.isMesh) geometry.push(o);
    });
    const hit = ray.intersectObjects(geometry, false)[0]?.object;
    return hit?.userData.baySwitch || targets.get(hit);
  }
  return {
    frame,
    light,
    dispose,
    setExterior,
    invalidate,
    actions,
    fixtures,
    pick,
  };
}

// All dividers reach the ceiling. Cache line of sight from each fixture to
// a 6 cm floor grid once, then reuse it for every height and time of day.
// Each RGBA tile holds visibility for four lights.
function bayLightField(T, room, scene, lights, windowIndex) {
  const cuts = room.partitions || [];
  const nx = cuts.length ? Math.ceil(room.w / 6) + 1 : 2;
  const nz = cuts.length ? Math.ceil(room.d / 6) + 1 : 2;
  const rows = Math.ceil(lights.length / 4);
  const pixels = new Uint8Array(nx * nz * rows * 4).fill(255);
  function blocked(x, z, u, v) {
    const rx = 1 / (u - x || 0.00001),
      rz = 1 / (v - z || 0.00001);
    for (const p of cuts) {
      const a = (p.x - x) * rx,
        b = (p.x + p.w - x) * rx;
      const c = (p.y - z) * rz,
        e = (p.y + p.d - z) * rz;
      if (
        Math.max(0, Math.min(a, b), Math.min(c, e)) <
        Math.min(1, Math.max(a, b), Math.max(c, e))
      )
        return true;
    }
    return false;
  }
  if (cuts.length)
    lights.forEach(({ position }, i) => {
      const channel = 4 * nx * nz * Math.floor(i / 4) + (i % 4);
      for (let iz = 0; iz < nz; iz++) {
        const z = (room.d * iz) / (nz - 1);
        for (let ix = 0; ix < nx; ix++) {
          const x = (room.w * ix) / (nx - 1);
          let value = 255;
          if (i === windowIndex) {
            // A wide aperture has a penumbra at either side of an opening.
            for (let j = 0; j < 5; j++)
              if (blocked(x, z, 0, room.win + (room.window * (j + 0.5)) / 5))
                value -= 49;
          } else if (blocked(x, z, position.x, position.z)) value = 3;
          pixels[(iz * nx + ix) * 4 + channel] = value;
        }
      }
    });
  const map = new T.DataTexture(pixels, nx, nz * rows);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const bounce = { value: new T.Color() },
    daylight = { value: 1 };
  const bounds = {
    value: new T.Vector4(
      (nx - 1) / (room.w * nx),
      (nz - 1) / (room.d * nz * rows),
      0.5 / nx,
      0.5 / (nz * rows),
    ),
  };
  const texture = { value: map };
  const lighting = T.ShaderChunk.lights_fragment_begin.replace(
    "getPointLightInfo( pointLight, geometryPosition, directLight );",
    `getPointLightInfo( pointLight, geometryPosition, directLight );
    directLight.color *= reach[UNROLLED_LOOP_INDEX / 4][UNROLLED_LOOP_INDEX % 4];
    #if UNROLLED_LOOP_INDEX > ${windowIndex}
      // Recessed downlights have a wide soft beam below the trim.
      directLight.color *= .13 + .87 * smoothstep(.05,.87, (directLight.direction * mat3(viewMatrix)).y);
    #elif UNROLLED_LOOP_INDEX < ${windowIndex}
      // Fabric diffuses the light, leaving a brighter cone at each open rim.
      directLight.color *= .49 + .89 * smoothstep(.45,.83, abs((directLight.direction * mat3(viewMatrix)).y));
    #endif`,
  );
  // Point lights are inserted in shadow-first order, as in Three r180.
  const visibility = Array.from(
    { length: rows },
    (_, i) =>
      `reach[${i}]=texture2D(bayGrid,bayUV+vec2(0.,${(i / rows).toFixed(4)}));`,
  ).join("\n");
  function apply(shader) {
    Object.assign(shader.uniforms, {
      bayGrid: texture,
      bayBounds: bounds,
      bayBounce: bounce,
      bayDaylight: daylight,
    });
    shader.fragmentShader =
      `
      uniform sampler2D bayGrid;
      uniform vec4 bayBounds;
      uniform vec3 bayBounce;
      uniform float bayDaylight;
    ` +
      shader.fragmentShader.replace(
        "#include <lights_fragment_begin>",
        `
      vec3 bp=cameraPosition - vViewPosition * mat3(viewMatrix);
      vec3 bn=normal * mat3(viewMatrix);
      vec2 bayUV=clamp((bp.xz+bn.xz*5.) * bayBounds.xy + bayBounds.zw,
                  bayBounds.zw, vec2(1.,${(1 / rows).toFixed(5)})-bayBounds.zw);
      vec4 reach[${rows}];
      ${visibility}
      ${lighting}
      // Vary reflected skylight across deep rooms and warm the lower
      // surfaces with the indirect return from the wood floor.
      float aperture=reach[${Math.floor(windowIndex / 4)}][${windowIndex % 4}];
      irradiance *= 1. - .29*bayDaylight*(1.-aperture);
      irradiance += bayBounce * (.59 + .41 * (1.-clamp(bp.y/265.,0.,1.)));
    `,
      );
  }
  scene.traverse(({ material }) => {
    if (material?.isMeshStandardMaterial) material.onBeforeCompile = apply;
  });
  return { map, bounce, daylight };
}

// A compact indoor radiance map. The bright rectangle on the left is the
// window, and a warmer lobe at floor level supplies the diffuse bounce.
function bayEnvironment(T, layout) {
  const w = 256,
    h = 128,
    data = new Uint16Array(w * h * 4);
  const half = T.DataUtils.toHalfFloat;
  const span = layout.window;
  for (let v = 0; v < h; v++) {
    const elev = ((v + 0.5) / h - 0.5) * Math.PI;
    for (let u = 0; u < w; u++) {
      const a = ((u + 0.5) / w - 0.5) * Math.PI * 2;
      const white = Math.max(0, Math.sin(elev)) * 0.38 + 0.22;
      const y = Math.sin(elev),
        x = Math.cos(a) * Math.cos(elev),
        z = Math.sin(a) * Math.cos(elev);
      const fromWindow =
        span &&
        x < -0.1 &&
        Math.abs(y / x + 0.08) < 169 / layout.w &&
        Math.abs(-z / x - (2 * layout.win + span - layout.d) / layout.w) <
          span / layout.w
          ? 4.1
          : 0;
      const bounce = Math.max(0, -y) * 0.53;
      const i = (u + v * w) * 4;
      data[i] = half(white + bounce + fromWindow);
      data[i + 1] = half(white * 0.96 + bounce * 0.59 + fromWindow * 0.976);
      data[i + 2] = half(white * 0.93 + bounce * 0.32 + fromWindow * 0.94);
      data[i + 3] = half(1);
    }
  }
  const map = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

// Fine mode uses the same physical camera and light rig as Fast. The depth
// pass shades creases and junctions without painting shadows onto textures.
function bayFinish(T, renderer, camera) {
  const gl = renderer.getContext();
  if (!gl.getExtension("EXT_color_buffer_float")) return null;
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1),
    samples: 0,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  const shade = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: false,
  });
  const glow = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: false,
  });
  const uniforms = {
    beauty: { value: target.texture },
    depthMap: { value: target.depthTexture },
    shadeMap: { value: shade.texture },
    glowMap: { value: glow.texture },
    pixel: { value: new T.Vector2() },
    extents: { value: new T.Vector2() },
    planes: { value: new T.Vector2(camera.near, camera.far) },
    lens: { value: 1 },
  };
  const vertexShader = `varying vec2 st;
    void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const screen = new T.PlaneGeometry(2, 2),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const shader = (fragmentShader) =>
    new T.Mesh(
      screen,
      new T.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
      }),
    );
  const occlusion = shader(`
    uniform sampler2D depthMap;
    uniform vec2 pixel,extents,planes;
    varying vec2 st;
    vec3 pointAt(vec2 p) {
      float d=texture2D(depthMap,p).r;
      float z=planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
      return vec3((p*2.-1.)*extents*z,-z);
    }
    void main(){
      vec3 p=pointAt(st);
      vec3 dx=dFdx(p), dy=dFdy(p);
      vec3 normal=normalize(cross(dx,dy));
      if(p.z<-planes.y*.97) {gl_FragColor=vec4(1.,planes.y,0.,1.);return;}
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float a=noise*6.2831853;
      vec2 dir=vec2(cos(a),sin(a));
      float reach=min(.18, 18./max(1.,-p.z));
      float amount=0.;
      for(int i=0;i<16;i++){
        float stepSize=(float(i)+.45+noise*.45)/16.;
        vec2 sampleUV=st+dir*(1.55*pixel+stepSize*stepSize*reach/extents);
        vec3 delta=pointAt(sampleUV)-p;
        float dist=length(delta);
        float orient=dot(normal,delta)/max(.01,dist);
        float bias=.064+.015*clamp(-p.z/100.,0.,5.);
        amount+=max(0.,orient-bias)*(1.-smoothstep(2.,38.,dist));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      gl_FragColor=vec4(clamp(1.-amount*.161,.28,1.),-p.z,0.,1.);
    }`);
  // Gather only the bright window and lamp highlights at reduced resolution.
  const halation = shader(`
    uniform sampler2D beauty;
    uniform vec2 pixel;
    varying vec2 st;
    void main(){
      vec3 halo=vec3(0.);
      for (int j=-2;j<=2;j++) for(int i=-2;i<=2;i++) {
        vec2 v=vec2(float(i),float(j));
        vec3 col=texture2D(beauty, st+pixel*5.*v).rgb;
        halo+=min(col,vec3(4.))*smoothstep(.85,2.,max(col.r,col.b))/(1.+dot(v,v));
      }
      gl_FragColor=vec4(halo*.115,1.);
    }`);
  const finish = shader(`
    uniform sampler2D beauty,shadeMap,glowMap;
    uniform vec2 pixel;
    uniform float lens;
    varying vec2 st;
    // Smooth slanted silhouettes with a short edge-aware filter. Avoid
    // blurring low-contrast linen grain or straight floorboard seams.
    float luma(vec3 c){ return sqrt(dot(c,vec3(.21,.72,.07))); }
    vec3 filtered(){
      vec3 current=texture2D(beauty,st).rgb;
      float tl=luma(texture2D(beauty,st+vec2(-.6,.6)*pixel).rgb);
      float tr=luma(texture2D(beauty,st+vec2(.6,.6)*pixel).rgb);
      float bl=luma(texture2D(beauty,st+vec2(-.6,-.6)*pixel).rgb);
      float br=luma(texture2D(beauty,st+vec2(.6,-.6)*pixel).rgb);
      float low=min(min(tl,tr),min(bl,br)),high=max(max(tl,tr),max(bl,br));
      if(high-low < max(.042,.17*high))return current;
      vec2 tangent=vec2(tl+tr-bl-br,tl+bl-tr-br);
      vec2 shift=pixel*tangent/max(.07,min(abs(tangent.x),abs(tangent.y))+.085);
      shift=clamp(shift,-pixel*2.2,pixel*2.2);
      vec3 pair=(texture2D(beauty,st+shift*.28).rgb+texture2D(beauty,st-shift*.28).rgb)*.5;
      return mix(current,pair,.81);
    }
    void main(){
      vec2 center=texture2D(shadeMap,st).rg;
      float occ=0.,total=0.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 p=vec2(float(x),float(y));
        vec2 n=texture2D(shadeMap,st+p*pixel*1.3).rg;
        float weight=(1.-smoothstep(.35,1.1+.012*center.g,abs(n.g-center.g)))/(1.+.26*dot(p,p));
        occ+=weight*n.r;total+=weight;
      }
      vec3 color=filtered();
      float vignette=1.-lens*.26*dot(st-.5,st-.5);
      color*=vec3(occ/max(.001,total))*vignette;
      if(lens>.5) {
        vec3 glow=texture2D(glowMap,st).rgb;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)
          glow+=texture2D(glowMap,st+vec2(float(i),float(j))*pixel*12.).rgb;
        color+=.009*glow;
      }
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);
  return {
    draw(scene, w, h, orbit) {
      target.setSize(w, h);
      shade.setSize(w, h);
      glow.setSize(Math.ceil(w / 7), Math.ceil(h / 7));
      uniforms.pixel.value.set(1 / w, 1 / h);
      uniforms.planes.value.set(camera.near, camera.far);
      uniforms.extents.value.set(
        1 / camera.projectionMatrix.elements[0],
        1 / camera.projectionMatrix.elements[5],
      );
      uniforms.lens.value = orbit ? 0 : 1;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(shade);
      renderer.render(occlusion, flat);
      if (!orbit) {
        renderer.setRenderTarget(glow);
        renderer.render(halation, flat);
      }
      renderer.setRenderTarget(null);
      renderer.render(finish, flat);
    },
    dispose() {
      target.dispose();
      shade.dispose();
      glow.dispose();
      halation.material.dispose();
      screen.dispose();
      occlusion.material.dispose();
      finish.material.dispose();
    },
  };
}
