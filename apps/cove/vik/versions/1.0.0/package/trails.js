import { lakeOffset } from './wonders.js';
import * as T from './three.js';
import { cel } from './cel.js';
import { jetty, randomStream } from './valley.js';

// Make the named viewpoints recognizable even with the interface hidden.
function woodMaterial(atlas) {
  const mat = new T.MeshLambertMaterial({ map: atlas });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      float board=mod(floor(instanceMatrix[3].x*9.41+instanceMatrix[3].z*1.73),8.);
      float along=size.y>max(size.x,size.z)?position.y:size.x>size.z?position.x:position.z;
      float across=size.y>max(size.x,size.z)?position.x:size.x>size.z?position.y:position.x;
      vMapUv=vec2(.006+.482*(.5+along),.504+(board+.15+.73*(across+.5))/16.);
    `,
    );
  };
  return cel(mat);
}

// The posts and arrows are instanced with the pier. Give the pieces of
// one sign a common fade centre so its near edge cannot fill the lens
// during a turn, without fading planks, ropes or the other signs.
function fadeNearSigns(material) {
  const compile = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '|road-signs';
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.vertexShader =
      'attribute vec4 signCenter; varying float signCoverage;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        signCoverage = signCenter.w == 0. ? 1. : smoothstep(1.65, 3.1, distance(cameraPosition, signCenter.xyz));
      `);
    shader.fragmentShader =
      'varying float signCoverage;\n' +
      shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
        #include <clipping_planes_fragment>
        if (signCoverage < 1. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005838)))) >= signCoverage) discard;
      `);
  };
}

export function details(scene, height, colliders, woodAtlas) {
  const rng = randomStream(35);
  const parts = [],
    pegs = [],
    ropes = [],
    tips = [],
    metal = [],
    paint = [];
  let sign;
  const transform = new T.Object3D();
  function timber(x, y, z, w, h, d, r, color, group = parts) {
    transform.position.set(x, y, z);
    transform.rotation.y = r;
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    group.push([transform.matrix.clone(), new T.Color(color), sign]);
  }
  for (const offset of [0, lakeOffset]) {
    const { z, top, width } = jetty;
    const start = jetty.start + offset, end = jetty.end + offset;
    const step = (end - start) / 42;
    const cord = new T.MeshLambertMaterial({ color: 0xe0c69e });
    for (let i = 0; i < 42; i++) {
      timber(
        start + (i + 0.5) * step,
        top - 0.074,
        z,
        step - 0.012,
        0.146,
        width + rng() * 0.036,
        0,
        [0xcdb9a0, 0xe7d4bf, 0xc7b49e, 0xd6c2ad][Math.floor(rng() * 4)],
      );
      for (const side of [-1, 1])
        timber(
          start + (i + 0.5) * step,
          top + 0.0005,
          z + side * 0.962,
          0.034,
          0.01,
          0.034,
          0,
          0x59483a,
          metal,
        );
    }
    for (const side of [-1, 1]) {
      timber((start + end) / 2, top - 0.216, z + side * 0.96, end - start, 0.25, 0.18, 0, 0x754831);
      for (let i = 0; i < 5; i++) {
        const x = start + 0.17 + i * 2.63,
          b = z + side * 1.23;
        timber(x, -1.452, b, 0.211, 5.48, 0.211, 0, 0xa28669, pegs);
        timber(x, 1.295, b, 0.213, 0.025, 0.213, 0, 0xb3976b, metal);
        for (let j = 0; j < 4; j++)
          timber(x, 1.025 + j * 0.043, b, 0.246, 0.246, 0.246, 0, j % 2 ? 0xc89b64 : 0xe0bc89, ropes);
        if (i > 0) {
          const knots = [];
          for (let k = 0; k <= 8; k++) {
            const t = k / 8;
            knots.push(new T.Vector3(x - 2.63 * (1 - t), 1.085 - 0.19 * Math.sin(t * Math.PI), b));
          }
          const line = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(knots), 16, 0.024, 6), cord);
          line.castShadow = line.receiveShadow = true;
          line.layers.enable(1);
          scene.add(line);
        }
      }
    }
  }
  const rows = [
    [-14, -239],
    [148, -27],
    [-153, -25],
    [39, 90],
    [35, -183],
    [-69, -132],
  ];
  const stones = [];
  rows.forEach(([x, z]) => {
    const y = height(x, z);
    let base = y - 0.12;
    for (let i = 0; i < 7; i++) {
      const r = 1 - i * 0.114,
        h = 0.17 * r;
      transform.position.set(x + rng() * 0.09, base + h, z);
      transform.rotation.y = rng() * 6.28;
      transform.scale.set(0.64 * r, h, 0.45 * r);
      transform.updateMatrix();
      stones.push([
        transform.matrix.clone(),
        new T.Color(i === 5 ? 0xcf5036 : 0x777b78).multiplyScalar(0.7 + rng() * 0.6),
      ]);
      base += h * 1.67;
    }
    colliders.rock(x, z, 0.64, 1);
  });
  for (const [x, z, r] of [
    [2.1, -12.5, -0.22],
    [-36, -79, 0.23],
    [18, -67, -0.69],
    [-110, -103, -0.34],
    [35, 65, 2.44],
    [-8, -217, 0.05],
  ]) {
    const y = height(x, z);
    sign = [x, y + 1.26, z, 1];
    timber(x, y + 0.76, z, 0.117, 1.83, 0.115, r, 0x724723);
    timber(x, y + 1.66, z, 0.126, 0.05, 0.124, r, 0xc39364);
    for (const s of [1, -1]) {
      timber(
        x + 0.56 * s * Math.cos(r),
        y + 1.41 - 0.145 * s,
        z - 0.56 * s * Math.sin(r),
        0.13,
        0.205,
        0.142,
        r + (s < 0 ? Math.PI : 0),
        0xbe884b,
        tips,
      );
      timber(
        x + 0.081 * Math.sin(r),
        y + 1.41 - 0.145 * s,
        z + 0.081 * Math.cos(r),
        0.037,
        0.037,
        0.037,
        0,
        0x453727,
        metal,
      );
      timber(
        x + 0.22 * s * Math.cos(r),
        y + 1.41 - 0.145 * s,
        z - 0.22 * s * Math.sin(r),
        0.68,
        0.205,
        0.142,
        r,
        0xf0c490,
      );
      timber(
        x + 0.49 * s * Math.cos(r),
        y + 1.41 - 0.145 * s,
        z - 0.49 * s * Math.sin(r),
        0.085,
        0.206,
        0.145,
        r,
        0xebebcd,
        paint,
      );
      timber(
        x + 0.395 * s * Math.cos(r),
        y + 1.41 - 0.145 * s,
        z - 0.395 * s * Math.sin(r),
        0.098,
        0.206,
        0.145,
        r,
        0xb73326,
        paint,
      );
    }
    colliders.tree(x, z, 0.062);
  }
  const tip = new T.Shape();
  tip.moveTo(0, -0.5);
  tip.lineTo(1, 0);
  tip.lineTo(0, 0.5);
  tip.closePath();
  const arrowShape = new T.ExtrudeGeometry(tip, { depth: 1, bevelEnabled: false });
  arrowShape.translate(0, 0, -0.5);
  const wood = woodMaterial(woodAtlas),
    solid = cel(new T.MeshLambertMaterial());
  fadeNearSigns(wood);
  fadeNearSigns(solid);
  for (const [geo, items, material] of [
    [new T.BoxGeometry(), parts, wood],
    [new T.CylinderGeometry(0.46, 0.5, 1, 12), pegs, wood],
    [new T.CylinderGeometry(0.5, 0.5, 1, 12), metal, solid],
    [new T.TorusGeometry(0.439, 0.084, 6, 16).rotateX(Math.PI / 2), ropes, solid],
    [arrowShape, tips, solid],
    [new T.BoxGeometry(), paint, solid],
    [new T.DodecahedronGeometry(1), stones, solid],
  ]) {
    const mesh = new T.InstancedMesh(geo, material, items.length);
    const centers = new T.InstancedBufferAttribute(new Float32Array(items.length * 4), 4);
    geo.setAttribute('signCenter', centers);
    items.forEach(([m, color, center], i) => {
      if (center) centers.setXYZW(i, ...center);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color);
    });
    mesh.receiveShadow = mesh.castShadow = true;
    mesh.layers.enable(1);
    scene.add(mesh);
  }

  // Two small flocks ride the warmer currents above the lake and the farms.
  const wings = new T.BufferGeometry();
  const positions = [];
  for (const side of [-1, 1]) {
    positions.push(
      0,
      0,
      -0.12,
      0,
      0,
      0.17,
      side * 0.39,
      0.095,
      -0.01,
      side * 0.39,
      0.095,
      -0.01,
      0,
      0,
      0.17,
      side * 0.42,
      0.08,
      0.13,
      side * 0.42,
      0.08,
      0.13,
      side * 0.39,
      0.095,
      -0.01,
      side * 0.82,
      0.015,
      0.17,
    );
  }
  wings.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const birds = new T.InstancedMesh(
    wings,
    new T.MeshBasicMaterial({ color: 0xf5f6ff, side: T.DoubleSide }),
    15,
  );
  birds.frustumCulled = false;
  scene.add(birds);
  return (time) => {
    for (let i = 0; i < birds.count; i++) {
      const orbit = i < 8 ? 1 : -1;
      const phase = time * 0.134 * orbit + 1.22 + i * 0.123;
      const r = 30 + Math.cos(i * 45) * 10;
      transform.position.set(
        (i < 8 ? 86 : -66) + r * Math.cos(phase),
        (i < 8 ? 17 : 49) + Math.sin(time * 0.57 + i) * 1.6 + (i % 4),
        -84 + r * Math.sin(phase),
      );
      transform.rotation.set(
        0.1,
        Math.PI * 0.5 * (orbit + 1) - phase,
        0.21 * Math.sin(i + time * 1.8),
        'YXZ',
      );
      transform.scale.set(1, 1 + Math.sin(time * 9 + i) * 1.44, 1);
      transform.updateMatrix();
      birds.setMatrixAt(i, transform.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;
  };
}
