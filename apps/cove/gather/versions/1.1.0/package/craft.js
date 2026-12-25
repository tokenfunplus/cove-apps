"use strict";
// Each repeated shape is built once. Its instances share the same vertex data.
function placeSettingShapes(T) {
  const turned = (profile, segments = 16) =>
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      segments,
    );
  function curvedRail(z, rise) {
    const line = new T.CatmullRomCurve3(
      [-0.227, -0.145, 0, 0.145, 0.227].map(
        (x) => new T.Vector3(x, rise * (1 - (x * x) / 0.052), z * (1 - (x * x) / 0.052)),
      ),
    );
    return new T.TubeGeometry(line, 16, 0.022, 8, false);
  }
  const cushion = new T.BoxGeometry(1, 1, 1, 8, 4, 8),
    a = cushion.attributes.position;
  for (let j = 0; j < a.count; j++) {
    let x = a.getX(j),
      y = a.getY(j),
      z = a.getZ(j);
    const dx = Math.max(0, Math.abs(x) - 0.35),
      dz = Math.max(0, Math.abs(z) - 0.35),
      s = Math.min(1, 0.15 / Math.max(0.0001, Math.hypot(dx, dz)));
    a.setXYZ(
      j,
      x - Math.sign(x) * dx * (1 - s),
      y * (0.7 + 0.53 * (1 - 4 * x * x) * (1 - 4 * z * z)),
      z - Math.sign(z) * dz * (1 - s),
    );
  }
  cushion.computeVertexNormals();
  const arch = curvedRail(-0.044, 0.057);
  const rose = new T.BufferGeometry(),
    vertices = [],
    tones = [],
    indices = [];
  // Stagger cup-shaped petals from a furled heart to a gently rolled outer lip.
  for (let ring = 0; ring < 3; ring++)
    for (let n = 0; n < 5 + ring; n++) {
      const start = vertices.length / 3,
        az = (2 * Math.PI * n) / (5 + ring) + ring * 1.77;
      for (let u = 0; u <= 4; u++)
        for (let v = 0; v <= 3; v++) {
          const x = u / 2 - 1,
            h = v / 3,
            rad = 0.052 + 0.02 * ring + h * (0.1 + 0.11 * ring) + 0.075 * h * h * h;
          const angle = az + x * (0.48 + 0.15 * h) + 0.34 * h;
          const y =
            -0.3 +
            (0.69 - 0.066 * ring) * h -
            0.145 * x * x * h -
            0.061 * Math.pow(h, 4) +
            0.024 * Math.sin(4 * angle);
          vertices.push(Math.sin(angle) * rad, y, Math.cos(angle) * rad);
          const tint = 0.57 + 0.43 * h + 0.03 * ring;
          tones.push(tint, tint * (0.7 + 0.28 * h), tint * (0.59 + 0.39 * h));
          if (u < 4 && v < 3) {
            let k = start + u * 4 + v;
            indices.push(k, k + 4, k + 1, k + 4, k + 5, k + 1);
          }
        }
    }
  rose.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  rose.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
  rose.setIndex(indices);
  rose.computeVertexNormals();
  const shapes = {
    rose,
    cushion,
    arch,
    handle: turned(
      [
        [0, 0],
        [0.39, 0.02],
        [0.5, 0.07],
        [0.47, 0.19],
        [0.35, 0.35],
        [0.27, 0.47],
        [0.38, 0.49],
        [0.29, 0.53],
        [0.25, 0.91],
        [0.34, 1],
      ],
      12,
    ),
    fork: new T.SphereGeometry(0.5, 12, 6),
    tine: new T.CylinderGeometry(0.15, 0.5, 1, 6),
    blade: new T.SphereGeometry(0.5, 12, 6),
    flame: turned(
      [
        [0.01, 0],
        [0.3, 0.063],
        [0.48, 0.19],
        [0.47, 0.29],
        [0.4, 0.42],
        [0.22, 0.67],
        [0.01, 1],
      ],
      12,
    ),
    turned: turned(
      [
        [0.28, 0],
        [0.42, 0.025],
        [0.38, 0.07],
        [0.31, 0.11],
        [0.46, 0.34],
        [0.49, 0.45],
        [0.35, 0.48],
        [0.35, 0.51],
        [0.49, 0.55],
        [0.32, 0.63],
        [0.37, 0.87],
        [0.46, 0.89],
        [0.46, 0.96],
        [0.28, 1],
      ],
      10,
    ),
    flute: turned(
      [
        [0.01, 0],
        [0.3, 0.035],
        [0.47, 0.18],
        [0.5, 0.34],
        [0.45, 0.71],
        [0.39, 0.98],
        [0.37, 1],
        [0.355, 0.97],
        [0.419, 0.71],
        [0.46, 0.34],
        [0.39, 0.18],
        [0.01, 0.06],
      ],
      18,
    ),
    china: turned(
      [
        [0, 0],
        [0.32, 0],
        [0.49, 0.82],
        [0.5, 0.95],
        [0.465, 1],
        [0.33, 0.38],
        [0, 0.38],
      ],
      32,
    ),
    rim: new T.TorusGeometry(0.5, 0.006, 5, 32).rotateX(Math.PI / 2),
    vase: turned(
      [
        [0.2, 0],
        [0.31, 0.05],
        [0.23, 0.12],
        [0.21, 0.32],
        [0.45, 0.54],
        [0.5, 0.78],
        [0.46, 0.94],
        [0.51, 0.99],
        [0.39, 1],
      ],
      32,
    ),
  };
  return shapes;
}
function linenTexture(T) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 2) {
    ctx.fillStyle = "#c8b58a22";
    ctx.fillRect(i, 0, 1, 128);
    ctx.fillStyle = "#9d7e5915";
    ctx.fillRect(0, i, 128, 1);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}
function studioGlass(T) {
  // A fresnel edge and two narrow reflections simulate the rims of clear glasses.
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec3 n; varying vec3 eye;
   void main(){
     vec4 view=modelViewMatrix*instanceMatrix*vec4(position,1.);
     n=normalize(normalMatrix*mat3(instanceMatrix)*normal);
     eye=normalize(-view.xyz);
     gl_Position=projectionMatrix*view;
   }`,
    fragmentShader: `varying vec3 n; varying vec3 eye;
   void main(){
     vec3 N=normalize(n);
     float rim=pow(1.-abs(dot(N,normalize(eye))),2.);
     vec3 r=reflect(-normalize(eye),N);
     float gleam=pow(max(0.,1.-abs(r.x-.54)),50.)+pow(max(0.,1.-abs(r.x+.38)),36.);
     gl_FragColor=vec4(mix(vec3(.68,.87,.93),vec3(1.,.99,.96),gleam),.07+.48*rim+.51*gleam);
   }`,
  });
}

// Beyond the plan perimeter, a shallow grove gives the seated camera a horizon.
// The detached miniature hides it at the wider planning distances.
function venueHorizon(T, width, depth, dusk, theme) {
  const world = new T.Group();
  world.visible = false;
  let seed = 342;
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const ground = new T.Mesh(
    new T.PlaneGeometry(width + 96, depth + 96),
    new T.MeshStandardMaterial({
      color: theme === 2 ? 0xd2c9ba : theme === 1 ? 0x6099a6 : 0x66784c,
      roughness: 1,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.45;
  world.add(ground);
  const matrices = [],
    lights = [];
  const tmp = new T.Object3D();
  for (let i = 0; i < 140; i++) {
    let a = (i / 140) * Math.PI * 2;
    const r =
      Math.min((width / 2 + 5) / Math.abs(Math.cos(a)), (depth / 2 + 5) / Math.abs(Math.sin(a))) +
      rand() * 7;
    const x = r * Math.cos(a),
      z = r * Math.sin(a),
      height = 1.1 + rand() * 5;
    if (theme === 1 && z > 0) continue;
    if (theme === 2) {
      tmp.rotation.set(0, -a, 0);
      tmp.position.set(x, 2.5, z);
      tmp.scale.set(2, 6, 3);
      matrices.push([tmp.matrix.clone().compose(tmp.position, tmp.quaternion, tmp.scale), 0xb8a687]);
    } else
      for (let j = 0; j < 19; j++) {
        const spread = 1.3 - (0.53 * j) / 19;
        tmp.position.set(x + rand() * 2, height * (j / 19), z + rand() * 2);
        tmp.scale.set((0.48 + rand()) * spread, (0.42 + rand()) * spread, (1 + rand()) * spread);
        tmp.rotation.set(rand() * 2, rand() * 2, rand() * 2);
        tmp.updateMatrix();
        matrices.push([
          tmp.matrix.clone(),
          [0x2b5846, 0x345237, 0x41683d, 0x557944, 0x72915a, 0x8f995c][
            Math.min(5, Math.floor((j + rand() * 4) / 4))
          ],
        ]);
      }
    if (dusk) lights.push(new T.Vector3(x * 0.9, 0.8 + rand() * 1.35, z * 0.9));
  }
  const grove = new T.InstancedMesh(
    theme === 2 ? new T.BoxGeometry() : new T.IcosahedronGeometry(0.63, 1),
    new T.MeshStandardMaterial({ roughness: 0.99 }),
    matrices.length,
  );
  matrices.forEach(([matrix, color], i) => {
    grove.setMatrixAt(i, matrix);
    grove.setColorAt(i, new T.Color(color));
  });
  world.add(grove);
  if (theme !== 2) {
    // Angular clusters along the lit outer edges break up the larger canopies.
    const tufts = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.53, 0),
      new T.MeshLambertMaterial({ flatShading: true }),
      matrices.length * 7,
    );
    const tint = new T.Color();
    const center = new T.Vector3();
    let n = 0;
    for (const [m, col] of matrices) {
      for (let j = 0; j < 7; j++) {
        const az = 2.4 * j + rand(),
          up = rand() * 0.85;
        center
          .set(Math.cos(az), up * 1.65, Math.sin(az))
          .setLength(0.563)
          .applyMatrix4(m);
        tmp.position.copy(center);
        const d = 0.14 + rand() * 0.29;
        tmp.scale.set(d * 0.9, d * 0.67, d * 1.38);
        tmp.rotation.set(0.7 - rand() * 1.4, -az, rand() * 0.6);
        tmp.updateMatrix();
        tufts.setMatrixAt(n, tmp.matrix);
        tint.set(col).multiplyScalar(0.75 + rand() * 1.3);
        tufts.setColorAt(n++, tint);
      }
    }
    world.add(tufts);
  }
  if (dusk) {
    const stars = [];
    const distance = Math.max(width, depth) * 1.28 + 20;
    for (let j = 0; j < 1450; j++) {
      const a = 6.283 * rand(),
        slope = 0.045 + rand() * 0.85;
      stars.push(new T.Vector3(Math.cos(a) * distance, slope * distance, Math.sin(a) * distance));
    }
    world.add(
      new T.Points(
        new T.BufferGeometry().setFromPoints(stars),
        new T.PointsMaterial({
          color: 0xfff6df,
          transparent: true,
          opacity: 0.54,
          depthWrite: false,
          fog: false,
          size: 1.3,
          sizeAttenuation: false,
        }),
      ),
    );
  }
  if (lights.length) {
    const glow = document.createElement("canvas");
    glow.width = glow.height = 32;
    const c = glow.getContext("2d"),
      g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "#fffdeb");
    g.addColorStop(0.24, "#ffdaab");
    g.addColorStop(1, "#f6b34b00");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    world.add(
      new T.Points(
        new T.BufferGeometry().setFromPoints(lights),
        new T.PointsMaterial({
          map: new T.CanvasTexture(glow),
          transparent: true,
          size: 0.22,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
  }
  return world;
}
