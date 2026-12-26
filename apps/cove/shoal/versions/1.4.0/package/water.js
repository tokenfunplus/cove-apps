const Pool = () => {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(36, 1, 0.1, 50);
  const { sin, cos, PI } = Math,
    V = (...a) => new T.Vector3(...a),
    r = rng(762),
    c = (v) => new T.Color(v);
  let aspect = 1,
    time = 0,
    focus = 0,
    targetY = 2.45,
    span = 5,
    width = 10,
    target = null,
    scaling = 1,
    offset = 0,
    feed = null,
    objects = new Map(),
    shoal = [],
    drag;
  const renderer = stage(cam, (w, h) => {
    if (quality < 1) renderer.setPixelRatio(Math.min(renderer.getPixelRatio(), 1.45));
    aspect = w / h;
    cam.aspect = aspect;
  });
  const glass = renderer.domElement;
  glass.addEventListener("webglcontextrestored", () => {
    lastStill = "";
    refreshContacts = true;
    lens.dirty();
  });
  scene.fog = new T.Fog(0x0b4554, 7.5, 17);
  const hemi = new T.HemisphereLight(0xe8fffd, 0x8a9980, 1.9),
    sun = new T.DirectionalLight(0xfff7d9, 2.4),
    rim = new T.DirectionalLight(0x7defff, 1.3);
  sun.position.set(-5, 10, 4);
  rim.position.set(3, 6, -5);
  scene.add(hemi, sun, rim);
  const U = {
    time: { value: 0 },
    axis: { value: 0.3 },
    deep: { value: c(0) },
    light: { value: c(0) },
    ray: { value: c(0) },
    sand: { value: c(0) },
    bright: { value: 1 },
  };
  const horizon = distantWater(U, () => {
    lastStill = "";
    refreshContacts = true;
  });
  const lens = Optics(renderer, scene, cam, sun, U);
  const setInterior = InteriorWater(scene, cam, U);
  const banks = DiveBanks(scene, height);
  const dive = DiveRig(
    cam,
    glass,
    objects,
    () => shoal,
    () => target,
    (old) => {
      const saved = { target, offset, targetY, focus };
      target = old?.target ?? null;
      offset = old?.offset ?? 0;
      targetY = old?.targetY ?? 2.45;
      focus = old?.focus ?? 0;
      lastStill = "";
      return saved;
    },
  );
  function plane(geo, fs, vs = "", extra = {}) {
    const mat = new T.ShaderMaterial({
      uniforms: U,
      vertexShader:
        `varying vec3 p;varying vec2 v;void main(){v=uv;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);` +
        vs +
        "}",
      fragmentShader:
        `varying vec3 p; varying vec2 v; uniform sampler2D land; uniform vec3 reach;uniform float depthMix; uniform float time,bright,airlight,axis;uniform vec3 deep,light,ray,sand;
  float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){` +
        fs +
        `
  #include <colorspace_fragment>
  }`,
      ...extra,
    });
    const o = new T.Mesh(geo, mat);
    scene.add(o);
    return o;
  }
  let clip = "gl_Position=vec4(position.xy,0.99997,1.);";
  const sky = plane(
    new T.PlaneGeometry(2, 2),
    `
  vec2 q=v*vec2(6,4);float m=noise(q+time*.035)*.35+noise(q*3.-time*.02)*.08;
  float f=exp(-length((v-vec2(axis,.94))*vec2(1.65,1.2))*2.);
  vec3 col=mix(deep,light,clamp((.5+m)*f+v.y*.25,0.,1.));
  float edge=smoothstep(0.,.5,abs(v.x-.5));col*=1.-.4*edge-.25*(1.-v.y);
  if(depthMix>.001){
   vec2 uv=(v-.5)*vec2(clamp(reach.x*.43,.30,.76),.91);
   vec2 bend=vec2(.0024*sin(9.*v.y+time*.54),.0014*cos(8.*v.x-time*.37));
   vec2 farUV=.5+uv*.89+reach.yz*.47+bend;
   vec2 nearUV=.5+uv+reach.yz+bend*1.7;
   float distantMask=texture2D(land,farUV).r;
   vec3 rock=texture2D(land,nearUV).rgb;
   float canopy=clamp(.42*distantMask+.81*rock.g,0.,1.);
   float filament=pow(noise(vec2(nearUV.x*46.+.46*time,nearUV.y*41.-time*.53)),5.);
   vec3 distant=col*(1.-.84*canopy)+rock.b*(.074+.22*filament)*light*(.45+.6*v.y);
   col=mix(col,distant,depthMix);
  }
  float wave=noise(vec2(v.x*21.,v.y*115.-time*1.9)+m*3.);
  col+=ray*.13*pow(wave,3.)*smoothstep(.8,1.,v.y);
  gl_FragColor=vec4(col,1.);`,
    clip,
  );
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  const veil = plane(
    new T.PlaneGeometry(2, 2),
    `
  float a=(v.x-axis)/(.6+1.-v.y)+sin(v.y*6.+time*.72)*.004;
  float k=noise(vec2(a*27.+time*.23,time*.28))*.56+noise(vec2(a*94.-time*.3,time*.20))*.24+noise(vec2(a*370.,time*.42))*.2;
  float f=exp(-abs(a)*3.8)*smoothstep(.02,1.,v.y);
  float l=f*max(0.,k-.29)*.78+.05*f;
  float mist=noise(vec2(v.x*5.8,v.y*4.+time*.08))*.45+.68;
  gl_FragColor=vec4(ray,l*mist*airlight);`,
    clip,
    { depthWrite: false, depthTest: false, transparent: true, blending: T.AdditiveBlending },
  );
  veil.frustumCulled = false;
  veil.renderOrder = 90;
  function height(x, z) {
    return (
      0.075 * sin(1.6 * x + z * 0.86) +
      0.04 * cos(3.2 * x - z * 0.61) +
      0.23 * Math.min(1, (x * x) / 14) -
      z * 0.102
    );
  }
  let floorGeo = new T.PlaneGeometry(40, 18, 220, 104).rotateX(-PI / 2),
    a = floorGeo.attributes.position;
  for (let i = 0; i < a.count; i++) a.setY(i, height(a.getX(i), a.getZ(i)));
  floorGeo.computeVertexNormals();
  const bed = new T.Mesh(floorGeo, new T.MeshStandardMaterial({ color: 0xd1b885, roughness: 0.82 }));
  // Fade the back bank over the actual sky before drawing the opaque inhabitants.
  // Custom blending keeps this in the depth-writing pass, behind the animals.
  bed.renderOrder = -90;
  Object.assign(bed.material, {
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    blendSrcAlpha: T.OneFactor,
    blendDstAlpha: T.OneMinusSrcAlphaFactor,
  });
  // Fine quartz grains and the longer bands left by a current.
  bed.material.onBeforeCompile = (sh) => {
    sh.uniforms.aoSheet = { value: contactMap };
    sh.uniforms.movingShade = { value: shadeMap };
    sh.fragmentShader =
      `uniform sampler2D aoSheet, movingShade;
    float grain(vec2 p){ vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float sandNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1)),f.x),f.y);}
    ` +
      sh.fragmentShader
        .replace(
          "#include <fog_fragment>",
          `#include <fog_fragment>
       gl_FragColor.a=inside>.5 ? 1.-smoothstep(3.0,6.75,length(cameraPosition.xz-glassPosition.xz)) : 1.-smoothstep(3.3,8.4,-glassPosition.z);
       `,
        )
        .replace(
          "#include <map_fragment>",
          `
      #include <map_fragment>
      vec2 gravel=glassPosition.xz;
      float clump=sandNoise(gravel*2.12);
      float ripple=pow(.5+.5*sin(11.*gravel.y+1.7*gravel.x+clump*2.6),4.);
      float grit=sandNoise(gravel*61.)*.57+sandNoise(gravel*24.)*.23+clump*.2;
      float local=1.-smoothstep(1.3,6.,abs(gravel.x))*.43;
      local*=1.-.80*smoothstep(.0,3.6,-gravel.y);
      if(inside>.5)local=mix(local,.6+.26*clump,smoothstep(1.8,4.9,length(gravel)));
      float shadow=texture2D(aoSheet,gravel/vec2(16.,8.)+.5).r;
      float shade=texture2D(movingShade,gravel/vec2(16.,8.)+.5).r;
      diffuseColor.rgb*=shade*mix(.13,1.,shadow)*local*(.72+grit*.50+ripple*.105)*vec3(1.06,.97,1.02);
    `,
        );
  };
  lens.lightSurface(bed, true);
  scene.add(bed);
  // Rounded substrate and soft contact shadows.
  const grit = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ roughness: 0.89 }),
    1700,
  );
  const temp = new T.Object3D();
  for (let i = 0; i < grit.count; i++) {
    let x = (r() - 0.5) * 14,
      z = r() * 5.8 - 2.7,
      s = 0.008 + 0.052 * r() ** 5;
    temp.position.set(x, height(x, z), z);
    temp.rotation.set(0, r() * 6, 0);
    temp.scale.set(s * 1.5, s * 0.76, s);
    temp.updateMatrix();
    grit.setMatrixAt(i, temp.matrix);
    grit.setColorAt(i, c(0xffffff).multiplyScalar(0.12 + r() * 0.64));
  }
  scene.add(grit);

  // Bake diffuse contact occlusion onto the curved substrate, including the
  // pebbles. This avoids a separate decal that intersects sloping ground.
  const contactCanvas = drawCanvas(768, 384);
  const contactMap = new T.CanvasTexture(contactCanvas);
  contactMap.flipY = false;
  const shadeCanvas = drawCanvas(512, 256),
    shadeMap = new T.CanvasTexture(shadeCanvas);
  shadeMap.flipY = false;
  shadeMap.generateMipmaps = false;
  shadeMap.minFilter = T.LinearFilter;
  let lastShade = -1;
  function shadeFish() {
    const ctx = shadeCanvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 512, 256);
    for (const f of shoal) {
      if (f.kind === "jelly") continue;
      const p = f.m.position,
        a = p.y - height(p.x, p.z);
      if (a > 3.25) continue;
      ctx.save();
      ctx.translate(
        256 + 32 * (p.x - (0.43 * a * sun.position.x) / sun.position.y),
        128 + 32 * (p.z - (0.4 * a * sun.position.z) / sun.position.y),
      );
      ctx.rotate(-f.angle);
      ctx.scale(32 * (0.65 * f.len + 0.19 * a), 32 * ((f.kind === "ray" ? 0.42 : 0.19) * f.len + 0.17 * a));
      ctx.globalAlpha = 0.51 * (1 - a / 3.25) ** 1.65;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "#0e2235");
      g.addColorStop(0.38, "#345060ab");
      g.addColorStop(1, "#69778200");
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    shadeMap.needsUpdate = true;
    lastShade = time;
  }
  let refreshContacts = true;
  function occlude() {
    const g = contactCanvas.getContext("2d");
    g.fillStyle = "white";
    g.fillRect(0, 0, 768, 384);
    g.save();
    g.translate(384, 192);
    g.scale(48, 48);
    for (const o of objects.values()) {
      const x = o.position.x,
        z = o.position.z,
        r = o.scale.x;
      g.save();
      g.translate(x, z);
      g.rotate(-o.rotation.y);
      const shape = {
        galleon: [1.37, 0.62],
        pillar: [0.72, 0.72],
        whip: [0.48, 0.48],
        lotusflower: [0.27, 0.27],
        sword: [0.4, 0.4],
        barrel: [0.82, 0.78],
      }[o.userData.piece];
      if (shape) g.scale(...shape);
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.96);
      grad.addColorStop(0, "#080804ed");
      grad.addColorStop(0.38, "#050606a2");
      grad.addColorStop(0.65, "#08080538");
      grad.addColorStop(1, "#05050800");
      g.fillStyle = grad;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
    }
    g.restore();
    contactMap.needsUpdate = true;
    refreshContacts = false;
  }
  const sparkle = new T.CanvasTexture(
    drawCanvas(64, 64, (g) => {
      let gr = g.createRadialGradient(31, 32, 5, 31, 32, 29);
      gr.addColorStop(0, "#aaeaff05");
      gr.addColorStop(0.64, "#96fffc15");
      gr.addColorStop(0.88, "#deffff8f");
      gr.addColorStop(1, "#17436500");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(21, 14, 8, 4, -0.45, 0, PI * 2);
      g.fill();
    }),
  );
  const bob = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: sparkle, transparent: true, depthWrite: false, opacity: 0.82 }),
    46,
  );
  bob.frustumCulled = false;
  scene.add(bob);
  let dustG = new T.BufferGeometry();
  dustG.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 1050 }, (_, i) =>
        i % 3 === 0 ? (r() - 0.5) * 17 : i % 3 === 1 ? r() * 7 : r() * 6 - 3,
      ),
      3,
    ),
  );
  const dust = new T.Points(
    dustG,
    new T.PointsMaterial({
      size: 0.013,
      transparent: true,
      opacity: 0.49,
      depthWrite: false,
      color: 0xcafeff,
    }),
  );
  scene.add(dust);
  const food = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.032, 1),
    new T.MeshPhongMaterial({ color: 0xffbf51 }),
    11,
  );
  food.visible = false;
  food.frustumCulled = false;
  scene.add(food);
  let groundcover,
    reef = new T.Group(),
    before = -1;
  const sparks = plankton();
  scene.add(sparks);
  let cycleStart = null,
    glassLight = 0,
    sandChoice = -1;
  const stops = [3, 6, 0, 0, 5, 1, 2, 2, 7, 3],
    glassTones = [0, 1, 2, 1, 2, 0, 1, 2, 0, 0, 2, 1],
    grainColor = c(0),
    left = c(0),
    right = c(0);
  function daylight(s) {
    let h = ((time - cycleStart) % 90) / 10,
      i = Math.floor(h),
      t = h - i;
    t = t * t * (3 - 2 * t);
    const a = lampSet[stops[i]],
      b = lampSet[stops[i + 1]];
    const blend = (x, k) => x.copy(left.set(a[k])).lerp(right.set(b[k]), t);
    const level = a[3] * (1 - t) + b[3] * t;
    blend(U.deep.value, 0);
    scene.fog.color.copy(U.deep.value);
    blend(U.light.value, 1);
    blend(sun.color, 2);
    blend(rim.color, 4);
    glassLight = glassTones[stops[i]] * (1 - t) + glassTones[stops[i + 1]] * t;
    const night = Math.max(0, glassLight - 1);
    hemi.groundColor.set(0x978860).lerp(left.set(0x102451), night);
    rim.intensity = 2.13 - 0.37 * night;
    grit.material.color.copy(grainColor).multiply(sun.color);
    hemi.color.copy(U.light.value).lerp(left.set(0xe4faff), 0.62);
    U.ray.value.copy(sun.color).multiplyScalar(level);
    U.bright.value = level;
    U.axis.value = 0.5 - 0.33 * Math.cos((h / 9) * 6.283);
    // Keep the moving light and its shadow aligned without rebuilding the
    // plant shadow map on every frame of a 90-second cycle.
    const x = Math.round((U.axis.value - 0.5) * 125) / 5;
    if (sun.position.x !== x || sun.position.y !== 10) {
      sun.position.set(x, 10, 4);
      lens.dirty();
    }
    hemi.intensity = 1.45 * level + 0.17;
    sun.intensity = (3.27 * level * (s.lamp ?? 100)) / 100;
    bed.material.color.copy(sun.color).lerp(left.set(0xffffff), 0.66);
  }
  function setMode(s) {
    horizon(s);
    U.depthMix.value = s.backdrop ? (s.parallax ?? 75) * 0.01 : 0;
    if (!s.cycle) cycleStart = null;
    else if (cycleStart === null) cycleStart = time;
    if (s.sand !== sandChoice) {
      sandChoice = s.sand;
      Strata.apply(bed.material, s.sand, () => {
        lastStill = "";
        refreshContacts = true;
      });
    }
    const tones = [
      ["#033538", "#3ad6c4", "#ceb788"],
      ["#2f1916", "#eda350", "#bc8054"],
      ["#122938", "#8acfda", "#c8c8ad"],
      ["#031c44", "#20d7ee", "#f6dfaf"],
      ["#172f1e", "#a9d984", "#e1bb83"],
      ["#011d29", "#59b598", "#958777"],
      ["#08354f", "#61f4fc", "#efd5c7"],
      ["#111f2c", "#3db8aa", "#d19472"],
      ["#0a4236", "#ade88c", "#c6ae79"],
      ["#092849", "#38dcdc", "#f6dcaa"],
      ["#181b41", "#2995d4", "#505265"],
      ["#261649", "#eeaacc", "#f295a7"],
      ["#042647", "#65ede4", "#ebdbbd"],
      ["#030825", "#244f91", "#4b4e63"],
      ["#053630", "#c6e8a2", "#eab37a"],
      ["#1b254e", "#fcd7ab", "#f9cca0"],
    ][s.theme];
    const [bg, top, tint, power] = s.light === 0 ? [tones[0], tones[1], "#fff6d4", 1] : lampSet[s.light];
    glassLight = glassTones[s.light];
    U.deep.value.set(bg);
    U.light.value.set(top);
    U.ray.value.set(tint).multiplyScalar(power);
    U.bright.value = power;
    grainColor.set(s.sand === 0 ? tones[2] : s.sand === 1 ? "#544c49" : s.sand === 3 ? "#efaaa7" : "#f8e6be");
    U.sand.value.copy(grainColor).multiply(c(tint));
    grit.material.color.copy(U.sand.value);
    scene.fog.color.set(bg);
    bed.material.color.copy(c(tint)).lerp(c(0xffffff), 0.66);
    U.energy.value = (s.refraction ?? 92) * 0.0135;
    U.airlight.value = (s.beams ?? 78) * 0.0067;
    U.scatter.value = (100 - (s.clarity ?? 72)) * 0.0024;
    sun.color.set(tint);
    sun.intensity = (3.27 * power * (s.lamp ?? 100)) / 100;
    hemi.intensity = 1.45 * power + 0.17;
    hemi.color.set(s.light === 0 ? 0xc8fffa : s.light === 1 ? 0xffd4be : 0x75b9fe);
    hemi.groundColor.set(s.light === 2 ? 0x102451 : 0x978860);
    rim.intensity = s.light === 2 ? 1.76 : 2.13;
    rim.color.set(lampSet[s.light][4]);
    const sx = [-5, 8, -5, -8, 1, 4, -6, 4, -2, 5, -3, -7][s.light];
    sun.position.set(sx, s.light === 1 || s.light === 3 ? 5 : 10, 4);
    U.axis.value = 0.5 + sx * 0.04;
    lens.dirty();
    if (before !== s.theme) {
      scaling = 1;
      offset = 0;
      feed = null;
      food.visible = false;
      before = s.theme;
      if (groundcover) freeTree(groundcover);
      groundcover = undergrowth(s.theme, height);
      lens.lightSurface(groundcover);
      scene.add(groundcover);
      freeTree(reef);
      reef = new T.Group();
      scene.add(reef);
      const random = rng(s.theme + 22);
      for (let i = 0; i < 33; i++) {
        const x = (i - 16) * 0.55,
          shape = [
            ["grass", "fern", "grass"],
            ["root", "red", "grass"],
            ["stone", "stone", "grass"],
            ["fan", "stone", "tube"],
            ["lotus", "grass", "red"],
            ["kelp", "stone", "kelp"],
            ["table", "fan", "tube"],
            ["red", "grass", "fern"],
            ["bamboo", "grass", "bamboo"],
            ["fan", "kelp", "stone"],
            ["lava", "fan", "tube"],
            ["red", "crystal", "fern"],
            ["fan", "stone", "kelp"],
            ["lava", "stone", "lava"],
            ["grass", "red", "sword"],
            ["fan", "stone", "root"],
          ][s.theme][i % 3];
        const m = Flora.make(shape, i + 76);
        m.scale.setScalar(
          (s.theme === 13 ? 0.39 : 1) *
            (1.7 + random() * 3.25) *
            (0.44 + 0.56 * Math.min(1, Math.abs(x + 0.2) / 3)),
        );
        m.position.set(x, 0.18, -4.7 + random());
        m.rotation.y = random() * 2;
        m.traverse((o) => {
          if (o.material) o.material.color.set("#598784");
        });
        reef.add(m);
      }
    }
  }
  const ring = new T.Mesh(
    new T.RingGeometry(0.96, 1, 64).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: 0xb4ffbf, transparent: true, depthTest: false, opacity: 0.9 }),
  );
  ring.renderOrder = 95;
  scene.add(ring);
  function locate(d) {
    let o = objects.get(d.id);
    if (!o) return;
    const x = (d.x * width) / 2,
      z = d.z * 2;
    o.position.set(x, height(x, z) - Math.min(0.15, d.size * 0.082), z);
    o.scale.setScalar(d.size);
    o.rotation.y = d.angle * 0.0174533;
    refreshContacts = true;
    lens.dirty();
  }
  function refract(group, stationary = false) {
    group.traverse((o) => {
      if (!o.material || o.material.isMeshBasicMaterial) return;
      lens.lightSurface(o);
      o.castShadow = stationary;
      if (!stationary && o.material.transparent) {
        o.material.depthWrite = true;
        o.material.alphaTest = 0.065;
      }
    });
  }
  let inventory = "";
  function follow(p) {
    if (target) {
      target = null;
      notify("Wide view");
      return;
    }
    let best = 0.14;
    for (let f of shoal) {
      const spot = f.m.position.clone().project(cam);
      const diff =
        Math.hypot((p.x - spot.x) * aspect, p.y - spot.y) + Math.max(0, 1.6 - f.m.position.z) * 0.008;
      if (diff < best && diff < 0.09 + f.len * 0.082) {
        best = diff;
        target = f;
      }
    }
    if (target) {
      feed = null;
      food.visible = false;
      notify(labels[target.kind] + " · Tap to release");
    }
  }
  function sync(s) {
    banks.clear();
    lastShade = -1;
    refreshContacts = true;
    lens.dirty();
    width = clamp((10 * s.size[0]) / (s.size[2] * 2.4), 6.2, 15);
    setMode(s);
    groundcover.visible = s.items.length > 0;
    for (let [id, o] of objects)
      if (!s.items.find((v) => v.id === id && v.seed === o.userData.seed)) {
        freeTree(o);
        objects.delete(id);
      }
    for (let d of s.items) {
      if (!objects.has(d.id)) {
        let model = Flora.make(d.kind, d.seed);
        refract(model, true);
        model.userData.seed = d.seed;
        model.userData.id = d.id;
        model.userData.piece = d.kind;
        scene.add(model);
        objects.set(d.id, model);
      }
      locate(d);
    }
    const key = JSON.stringify(s.fish);
    if (inventory !== key) {
      if (dive.active) dive.exit();
      inventory = key;
      target = null;
      shoal.forEach((f) => freeTree(f.m));
      shoal = [];
      const rand = rng(17435);
      for (let [kind, n] of Object.entries(s.fish)) {
        const size = fishLengths[kind];
        for (let i = 0; i < n; i++) {
          let m = Marine.make(kind, i + 7),
            len = size * (0.75 + rand() * 0.3),
            sign = rand() > 0.55 ? -1 : 1;
          refract(m);
          m.scale.setScalar(len);
          m.position.set((rand() - 0.5) * Math.min(width, 4.36), 1.73 + rand() * 2.23, rand() * 1.48 - 0.18);
          // Preserve the composed preset positions only for their original
          // occupants. Extra swimmers keep bounded, seeded positions at rest.
          if (kind === "ray") {
            if (i < 2) m.position.set((i % 2 ? 1 : -1) * 0.94, 1.35 + i * 0.31, 1.38 - i * 0.49);
            else m.position.y -= 0.72;
            m.rotation.x = 0.48;
          }
          if (kind === "regal" && i < 3)
            m.position.set((i - 1) * 1.24, 2.56 + 0.52 * cos(i * 2), 0.74 - i * 0.26);
          if (kind === "arowana" && !i) m.position.set(-0.4, 3.9, 0.6);
          if (kind === "lionfish" && i < 2) m.position.set((i % 2 ? 1 : -1) * 0.94, 1.88 + i * 0.93, 0.84);
          stageLife(m, kind, i);
          scene.add(m);
          shoal.push({
            kind,
            m,
            len,
            i,
            v: V(sign * 0.58, 0, 0),
            phase: rand() * 6,
            sign,
            angle: sign === 1 ? 0 : PI,
          });
        }
      }
    }
  }
  function drift(f, dt) {
    const p = f.m.position,
      v = f.v,
      s = f.phase,
      k = f.kind === "tetra" || f.kind === "zebra",
      lim = Math.min(width * 0.5, Math.max(2.18, span * 0.54) + focus * 1.3) - f.len * 0.38;
    const mid = clamp(offset * (1 - focus), -width / 2 + lim, width / 2 - lim);
    if (Math.abs(p.x - mid) > lim && f.sign * (p.x - mid) > 0) f.sign *= -1;
    let goal = V(
      f.sign * (k ? 0.85 : 0.51) * (0.86 + 0.22 * sin(time * 0.91 + s) + 0.12 * cos(time * 2.11 - s)),
      0.57 * (2.65 + 0.84 * sin(0.31 * time + s) + 0.35 * cos(time * 0.63 + s) - p.y),
      0.38 * (0.31 + 1.3 * sin(time * 0.39 + s) - p.z),
    );
    if (f.kind === "betta" || f.kind === "goldfish") goal.multiplyScalar(0.64);
    if (f.kind === "mandarin") {
      goal.y -= 0.61;
      goal.x *= 0.74;
      goal.z += 0.35;
    }
    if (f.kind === "ray") {
      goal.y = 1.3 * (0.96 + 0.25 * sin(s + time * 0.62) - p.y);
      goal.z = 1.12 * (1.28 + 0.21 * cos(time * 0.71 + s) - p.z);
      goal.x *= 0.86;
    }
    if (f.kind === "lionfish") {
      goal.multiplyScalar(0.6);
      goal.z += 0.2;
    }
    if (f.kind === "arowana") {
      goal.y = 1.1 * (3.86 + 0.2 * sin(time * 0.7) - p.y);
      goal.x *= 1.3;
    }
    if (f.kind === "guppy") goal.y += 0.43;
    driftLane(f, p, time, s, goal);
    if (target === f) {
      goal.z += 1.4 * (1.03 - p.z);
      goal.x = f.sign * 0.63;
    }
    if (feed && target !== f) {
      let d = feed.p.clone().sub(p);
      goal.lerp(d.multiplyScalar(1.26), 0.85);
    }
    for (let b of shoal) {
      if (b === f) continue;
      const d = b.m.position.clone().sub(p),
        n = d.length();
      if (b === target && Math.hypot(d.x, d.y) < 0.8 * (b.len + f.len)) {
        goal.x -= Math.sign(d.x) * 1.11;
        goal.z -= 0.4;
      }
      if (n < 0.64 * (b.len + f.len)) goal.addScaledVector(d, -1.4 / Math.max(0.05, n));
      else if (k && b.kind === f.kind && !feed && n < 2.8) {
        goal.addScaledVector(b.v, 0.23);
        goal.addScaledVector(d, 0.16);
      }
    }
    for (const o of objects.values()) {
      if (p.y > o.position.y + o.scale.x + f.len * 0.55) continue;
      const diff = p.clone().sub(o.position);
      diff.y = Math.max(0, diff.y - o.scale.x * 0.84);
      const radius = o.scale.x * 0.42 + f.len * 0.42;
      if (diff.length() < radius) {
        diff.y += 0.44;
        goal.addScaledVector(diff.normalize(), 2.3);
      }
    }
    if (Math.abs(p.x - mid) > lim) goal.x = -(p.x - mid) * 1.8;
    goal.clampLength(0, 1.54);
    if (f === dive.fish) dive.steer(f, goal, dt, lim);
    v.lerp(goal, 1 - Math.exp(-dt * 3.35));
    p.addScaledVector(v, dt);
    p.y = clamp(p.y, 0.71, 4.39);
    p.z = clamp(p.z, -1.52, 1.62);
    if (f.kind === "jelly" || f.kind === "seahorse") {
      const j = f.kind === "jelly";
      f.m.rotation.set(
        0.18 * sin(s + time * 0.57),
        j ? time * 0.19 + s : (f.i % 2 ? PI : 0) + 0.53 * sin(time * 0.68 + s),
        j ? 0.15 * cos(s + time * 0.63) : 0.095 * cos(s + time * 0.93),
        "YXZ",
      );
      Marine.animate(f.m, time, 0.76);
      return;
    }
    const diff = Math.atan2(-v.z, v.x) - f.angle;
    f.angle += Math.atan2(sin(diff), cos(diff)) * Math.min(1, dt * 5);
    f.m.rotation.set(0, f.angle, clamp(v.y * 0.42, -0.42, 0.42), "YXZ");
    f.m.rotation.x = clamp(-0.19 * Math.sin(diff) * v.length() + 0.046 * sin(time * 1.54 + s), -0.18, 0.18);
    if (f.kind === "ray") f.m.rotation.x = 0.28 + 0.29 * sin(time * 1.1 + s);
    Marine.animate(f.m, time, v.length() * 1.4);
  }
  function feedAt(p) {
    feed = { p: p.clone(), at: time };
    feed.p.y = Math.max(2, p.y);
    food.visible = true;
  }
  let lastStill = "",
    slowFrames = 0,
    quality = 1;
  function onFrame(dt) {
    if (!state || inspectorFish) return;
    // Retain the last frame while paused. Lighting, context restoration, layout
    // and editing invalidate the cached glass without restarting animation.
    if (paused && (!dive.active || dive.still) && !target && focus === 0 && !refreshContacts) {
      const key = [
        dive.active,
        dive.fish?.m.id,
        selected,
        scaling,
        zen,
        offset,
        state.clarity,
        state.backdrop,
        state.parallax,
        state.refraction,
        state.lamp,
        state.beams,
        state.light,
        state.sand,
        state.cycle,
        state.sparks,
        glass.width,
        glass.height,
      ].join("/");
      if (key === lastStill) return;
      lastStill = key;
    } else lastStill = "";
    // Sustained GPU pressure on a high-density phone warrants a lower internal
    // pixel ratio. The surrounding UI and text stay at device resolution.
    if (!paused && devicePixelRatio >= 2 && quality === 1 && glass.clientWidth < 800 && !opened()) {
      slowFrames = dt > 0.057 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
      if (slowFrames > 48) {
        quality = 0.74;
        renderer.setPixelRatio(Math.min(renderer.getPixelRatio(), 1.45));
      }
    }
    const inside = !!dive.fish;
    const delta = paused ? 0 : dt * (inside ? 0.78 : 1);
    time += delta;
    U.time.value = time;
    if (state.cycle) daylight(state);
    sparks.visible = !!state.sparks;
    sparks.material.uniforms.t.value = time;
    sparks.material.uniforms.gain.value = 0.32 + 1.32 * (1 - U.bright.value);
    if (!zen) target = null;
    focus += ((target ? 1 : 0) - focus) * (reduced ? 1 : 1 - Math.exp(-dt * 3.6));
    if (focus < 0.001 && !target) focus = 0;
    let d = clamp(9.8 / Math.min(1, aspect * 1.65), 8, 11.5) / (zen ? 1 + focus * 0.78 : scaling);
    if (dive.picking) {
      let left = Infinity,
        right = -Infinity;
      for (const f of shoal) {
        left = Math.min(left, f.m.position.x - f.len * 0.49);
        right = Math.max(right, f.m.position.x + f.len * 0.49);
      }
      offset = (left + right) * 0.5;
      d = clamp((right - left) / (0.615 * aspect) + 1.16, d, 17.8);
    } else if (inside) offset = 0;
    span = inside ? width : d * 0.65 * aspect;
    const fov = inside ? clamp(90 - 16 * (aspect - 0.55), 62, 94) : 36;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    if (target) offset += (target.m.position.x - offset) * (1 - Math.exp(-dt * 5.4));
    if (target) targetY = target.m.position.y;
    const aimY = 2.45 + (targetY - 2.55) * focus;
    U.reach.value.set(
      (aspect * d) / 9.8,
      clamp(offset * 0.018, -0.105, 0.105),
      clamp((aimY - 2.45) * 0.022, -0.04, 0.04),
    );
    if (!inside) {
      cam.position.set(offset, aimY + d * 0.145, d);
      cam.lookAt(offset, aimY, 0);
    }
    if (refreshContacts) occlude();
    for (const o of objects.values()) Flora.animate(o, time);
    ring.visible = !!objects.get(selected) && !zen;
    if (ring.visible) {
      let o = objects.get(selected);
      ring.position.copy(o.position);
      ring.position.y += 0.16;
      ring.scale.setScalar(Math.max(0.34, o.scale.x * 0.57));
    }
    if (feed) {
      let duration = time - feed.at;
      if (duration > 5) {
        food.visible = false;
        feed = null;
      } else {
        feed.p.y = Math.max(0.9, feed.p.y - delta * 0.44);
        for (let j = 0; j < 11; j++) {
          temp.position.copy(feed.p).add(V(sin(j * 4) * 0.27, cos(j) * 0.23, 0.35 * sin(j)));
          temp.scale.setScalar(Math.min(1, 5 - duration));
          temp.updateMatrix();
          food.setMatrixAt(j, temp.matrix);
        }
        food.instanceMatrix.needsUpdate = true;
      }
    }
    if (delta) for (let f of shoal) drift(f, delta);
    if (inside) dive.camera(dt);
    setInterior(inside);
    banks.show(inside, width, state.theme, objects, reef);
    sky.visible = veil.visible = dust.visible = !inside;
    if (time - lastShade >= 0.073) shadeFish();
    dust.position.set(0.25 * sin(time * 0.39), 0.42 * cos(time * 0.25), 0);
    bob.visible = state.air;
    if (bob.visible) {
      for (let j = 0; j < bob.count; j++) {
        const y = (time * (0.46 + 0.19 * sin(j)) + j * 2.678) % 6.4;
        temp.position.set(
          (j % 4 === 0 ? -0.38 : 0.34) * Math.min(width, span) +
            0.087 * cos(j * 12 + y * 2.4) +
            sin(j * 5) * 0.09 +
            offset,
          y,
          -0.18 + cos(j) * 0.42,
        );
        if (inside) temp.quaternion.copy(cam.quaternion);
        else temp.rotation.set(0, 0, 0);
        temp.scale.setScalar(0.027 + 0.077 * (0.5 + 0.5 * sin(j * 7)));
        temp.updateMatrix();
        bob.setMatrixAt(j, temp.matrix);
      }
      bob.instanceMatrix.needsUpdate = true;
    }
    scene.fog.near = inside ? 1.3 : d - 1.4;
    scene.fog.far = inside ? 8.4 : d + (state.backdrop ? 5.9 : 7.1);
    lens.draw(time, glassLight, d, focus, inside);
    if (dive.picking) dive.mark();
  }
  const raycaster = new T.Raycaster();
  const unproject = (e, z = 0) => {
    raycaster.setFromCamera(point(e, glass), cam);
    return raycaster.ray.intersectPlane(new T.Plane(V(0, 0, 1), -z), V());
  };
  glass.onpointerdown = (e) => {
    if (drag || busy || dragging !== null) return;
    if (dive.active) return dive.start(e);
    let p = unproject(e),
      o = raycaster.intersectObjects([...objects.values()], true)[0]?.object;
    while (o && !o.userData.id) o = o.parent;
    const id = zen ? null : o?.userData.id;
    drag = {
      id,
      uv: point(e, glass),
      x: e.clientX,
      y: e.clientY,
      p,
      offset,
      init: clone(state.items.find((d) => d.id === id) || null),
    };
    glass.setPointerCapture(e.pointerId);
  };
  glass.onpointermove = (e) => {
    if (dive.active) return dive.move(e);
    if (!drag || !glass.hasPointerCapture(e.pointerId)) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      target = null;
      if (drag.id && editable()) {
        dragging = e.pointerId;
        checkpoint();
        choose(drag.id);
      }
    }
    let item = state.items.find((o) => o.id === drag.id);
    if (item && editable() && dragging === e.pointerId) {
      item.x = clamp(
        drag.init.x + ((e.clientX - drag.x) * span * 2) / glass.clientWidth / width,
        -0.94,
        0.94,
      );
      item.z = clamp(drag.init.z + ((e.clientY - drag.y) * 5) / glass.clientHeight, -1, 1);
      locate(item);
    } else
      offset = clamp(
        drag.offset - ((e.clientX - drag.x) * span) / glass.clientWidth,
        -width * 0.45,
        width * 0.45,
      );
  };
  glass.onpointerup = glass.onpointercancel = dive.end;
  glass.onlostpointercapture = (e) => {
    if (dive.active) return dive.end(e);
    if (!drag) return;
    if (!drag.moved) {
      if (zen) {
        const was = target;
        follow(drag.uv);
        hud();
        if (!target && !was) feedAt(drag.p);
      } else if (drag.id) choose(drag.id);
      else if (selected) choose(null);
      else if (!paused) feedAt(drag.p);
    } else if (drag.id && draft !== undefined) changed();
    drag = null;
    dragging = null;
  };
  tickLoop(onFrame, 32);
  return {
    sync,
    setMode,
    locate,
    glass,
    dive,
    tracking: () => target?.kind,
    projectFish: () => shoal.map((f) => f.m.position.clone().project(cam)),
    center: () => (2 * offset) / width,
    view: (x) => (offset = x * width * 0.5),
    zoom: () => {
      scaling = scaling === 1 ? 1.48 : scaling > 1 ? 0.79 : 1;
      offset = 0;
      return scaling;
    },
    feed: () => feedAt(V(offset, 4, 0)),
  };
};
