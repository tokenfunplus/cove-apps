import * as T from './three.js';
import { cel } from './cel.js';
import { fir, groves, leafMaterial, pineTrunk, pineBark, treeDepth } from './trees.js';
import { randomStream, trailDistance, huts, centerZ } from './valley.js';

import { noise } from './landscape.js';
const { sin, hypot } = Math;

function batch(scene, g, m, instances, shadow = false) {
  const obj = new T.InstancedMesh(g, m, instances.length);
  const transform = new T.Object3D();
  instances.forEach(([x, y, z, r, sx, sy, sz, color], i) => {
    transform.position.set(x, y, z);
    transform.rotation.y = r;
    transform.scale.set(sx, sy, sz);
    transform.updateMatrix();
    obj.setMatrixAt(i, transform.matrix);
    if (color) obj.setColorAt(i, color);
  });
  obj.castShadow = obj.receiveShadow = shadow;
  scene.add(obj);
  return obj;
}
// Keep natural clusters together so each view and the small sun frustum
// reject whole hillsides without uploading transforms as the camera turns.
function districts(items, width) {
  const groups = new Map();
  for (const item of items) {
    const key = Math.floor(item[0] / width) + ',' + Math.floor(item[2] / width);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups.values();
}

export function blocked(x, z, pad = 0) {
  return huts.some(([a, b, , s]) => Math.abs(x - a) < (5.4 + pad) * s && Math.abs(z - b) < (4.4 + pad) * s);
}
export function forest(scene, height, colliders, shared) {
  const cover = shared.cover.value.image.data;
  const r = randomStream(343);
  const pine = [],
    trunks = [],
    stones = [],
    pebbles = [];
  function shade(x, z, w) {
    const u = (x + 400) * 1.28,
      v = (z + 470) * 1.28;
    const s = Math.max(1.5, w * 1.28);
    for (let j = Math.floor(v - s); j <= v + s; j++)
      for (let i = Math.floor(u - s); i <= u + s; i++) {
        const d = ((i - u) ** 2 + (j - v) ** 2) / (s * s);
        if (d < 1) cover[j * 1024 + i] *= 0.55 + 0.45 * d;
      }
  }
  groves(scene, height, colliders, shade, batch, blocked, trailDistance, clearView, shared);
  const rock = new T.IcosahedronGeometry(1, 2);
  const v = rock.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i),
      x = v.getX(i),
      z = v.getZ(i);
    const chip = 1 + 0.078 * sin(x * 7 + z * 3.1 - y * 4.2) + 0.038 * sin(z * 15 + y * 6);
    const face = Math.min(0.84 + 0.13 * x - 0.18 * z, Math.min(0.959 - 0.37 * z, 0.94 + 0.25 * z + 0.12 * x));
    v.setXYZ(
      i,
      Math.min(0.86, y * 0.17 + x * chip),
      Math.min(face, y * chip),
      Math.max(-0.86, z * chip + 0.14 * y),
    );
  }
  rock.computeVertexNormals();
  const normals = rock.attributes.normal;
  const n = new T.Vector3(),
    q = new T.Vector3();
  for (let i = 0; i < v.count; i++) {
    n.fromBufferAttribute(normals, i).lerp(q.fromBufferAttribute(v, i), 0.37).normalize();
    normals.setXYZ(i, n.x, n.y, n.z);
  }
  const makePine = (x, z, h) => {
    const y = height(x, z);
    if (y < 1.25 || blocked(x, z, 3) || trailDistance(x, z) < 2.9) return;
    const color = new T.Color().setRGB(0.48 + r() * 0.89, 0.57 + r() * 0.48, 0.56 + r() * 0.54);
    if (r() < 0.125) color.setRGB(2.1, 1.28, 0.58);
    const a = r() * 6.28;
    const w = h * (0.61 + r() * 0.5);
    if (x > 15 && x < 38 && z < 0 && Math.abs((x - 1.18) / (7.7 - z) - 0.68) < 0.09) return;
    if (Math.abs(hypot((x + 220) * 1.35, z + 60) - 23) < 10) return;
    colliders.timber?.plant(x, z, h);
    pine.push([x, y - 0.13, z, a, w, h, w, color]);
    shade(x + 0.07 * h, z - 0.07 * h, h * 0.23);
    if (hypot(x, z - centerZ) <= 360) colliders.tree(x, z, 0.014 * h + 0.035);
    trunks.push([x, y + h * 0.19 - 0.3, z, a, 0.015 * h, h * 0.43 + 0.5, 0.015 * h]);
  };
  const clumps = [
    [-40, -31, 10],
    [-57, -44, 20],
    [-87, -69, 34],
    [-90, -3, 36],
    [-56, -124, 22],
    [-32, -85, 7],
    [-25, -93, 3],
    [0, -87, 4],
    [35, -36, 3],
    [41, -38, 5],
    [157, -3, 44],
    [17, 58, 8],
    [31, 125, 30],
    [-69, 105, 35],
    [26, -186, 21],
    [-116, -95, 48],
    [-161, -3, 100],
  ];
  for (let i = 0; i < 188; i++) {
    const x = r() * 764 - 382,
      z = centerZ + r() * 760 - 380;
    if (hypot(x, z - centerZ) > 356 || (z > -133 && z < 52 && x > -108 && x < 152) || hypot(x, z) < 81)
      continue;
    clumps.push([x, z, 9 + Math.floor(r() * 47)]);
  }
  for (const [cx, cz, count] of clumps)
    for (let j = 0; j < count; j++) {
      const spread = Math.sqrt(count) * 2.66 + 1.2;
      const x = cx + (r() - r()) * spread,
        z = cz + (r() - r()) * spread;
      makePine(x, z, 4 + 8 * r());
    }
  // Cut a soft corridor between the lens and the projected body. The
  // capsule grows with the rider, including during mounting and dismounting.
  function clearView(material) {
    const compile = material.onBeforeCompile;
    const key = material.customProgramCacheKey();
    material.customProgramCacheKey = () => key + '|clear';
    material.onBeforeCompile = function (s, renderer) {
      compile.call(this, s, renderer);
      s.uniforms.feet = shared.feet;
      s.uniforms.rider = shared.rider;
      s.uniforms.mirroring = shared.mirroring;
      s.fragmentShader =
        'uniform vec3 feet; uniform float mirroring, rider;\n' +
        s.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
        #include <clipping_planes_fragment>
        if(mirroring<.5 && vViewPosition.z<17.){
          vec3 focus=-(viewMatrix*vec4(feet+vec3(0.,1.+.54*rider,0.),1.)).xyz;
          float depth=max(.12,focus.z);
          float t=clamp(vViewPosition.z/depth,0.,1.);
          vec2 gap=vViewPosition.xy-focus.xy*t;
          gap.y=max(abs(gap.y)-t*(.49+.34*rider),0.);
          float radius=max(.15*depth,.48+.66*rider)*t;
          // A physical buffer at the lens keeps a bough brushing the
          // camera from covering the viewport outside the body silhouette.
          radius+=.77*(1.-smoothstep(.65,2.45,vViewPosition.z));
          float soft=.30*max(.5,vViewPosition.z);
          float clear=(1.-smoothstep(radius,radius+soft,length(gap)))*
                      (1.-smoothstep(-.12,.23+.53*rider,vViewPosition.z-depth));
          float pattern=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
          if(pattern<clear)discard;
        }`,
        );
    };
    return material;
  }

  // The two spruce meshes share a screen-space threshold. Each pixel
  // belongs to exactly one model while the player crosses the blend band.
  // Taller trees keep their detailed branches for a few extra metres.
  const range = new T.Vector2(54, 1.65);
  const refresh = 3;
  function blendSpruce(material, detailed) {
    const compile = material.onBeforeCompile;
    const key = material.customProgramCacheKey();
    material.customProgramCacheKey = () => key + '|spruce';
    material.onBeforeCompile = function (s, renderer) {
      compile.call(this, s, renderer);
      s.uniforms.feet = shared.feet;
      s.uniforms.firRange = { value: range };
      s.vertexShader =
        'uniform vec3 feet; uniform vec2 firRange; flat varying float treeFade;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `
          #include <project_vertex>
          float limit=firRange.x+firRange.y*instanceMatrix[1].y;
          float span=distance(instanceMatrix[3].xz,feet.xz);
          treeFade=smoothstep(limit-16.,limit,span);
          if(treeFade${detailed ? '>=1.' : '<=0.'})gl_Position=vec4(0.,0.,2.,1.);
        `,
        );
      s.fragmentShader =
        'flat varying float treeFade;\n' +
        s.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
          #include <clipping_planes_fragment>
          if(treeFade>0. && treeFade<1.){
            float rank=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
            if(rank${detailed ? '<' : '>='}treeFade)discard;
          }
        `,
        );
    };
    return material;
  }
  const farMaterial = blendSpruce(leafMaterial('spruce', shared), false);
  const nearMaterial = blendSpruce(clearView(leafMaterial('needles', shared)), true);
  const crown = fir(false);
  const bark = clearView(pineBark(shared)),
    trunk = pineTrunk();
  const crowns = [];
  for (const trees of districts(pine, 112)) {
    const far = batch(scene, crown, farMaterial, trees);
    trees.forEach(([x, , z], i) => shared.woods?.bind(far, i, x, z));
    far.layers.enable(1);
    crowns.push(far);
  }
  for (const stems of districts(trunks, 112)) {
    const wood = batch(scene, trunk, bark, stems);
    stems.forEach(([x, , z], i) => shared.woods?.bind(wood, i, x, z));
  }
  // Reuse the precise transforms of the far crowns for the blended band.
  const near = new T.InstancedMesh(fir(true), nearMaterial, pine.length);
  near.instanceMatrix.setUsage(T.DynamicDrawUsage);
  near.instanceColor = new T.InstancedBufferAttribute(new Float32Array(pine.length * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  near.count = 0;
  near.castShadow = near.receiveShadow = true;
  near.frustumCulled = false;
  near.customDepthMaterial = blendSpruce(treeDepth(nearMaterial, shared, 'needles'), true);
  scene.add(near);
  near.layers.enable(1);
  let timberVersion;
  let prevX = Infinity,
    prevZ = Infinity;
  for (let i = 0; i < 2500; i++) {
    const x = (r() - 0.5) * 690,
      z = (r() - 0.5) * 690 + centerZ,
      y = height(x, z),
      k = trailDistance(x, z);
    if (y < -0.5 || k < 2.6 || blocked(x, z, 2)) continue;
    const s = 0.25 + r() ** 3 * 2.5;
    if ((hypot(x, z) < 34 && s > 0.6) || (x > 24 && x < 39 && Math.abs(z + 71) < 4)) continue;
    const width = s * (1 + r() * 0.47),
      rise = s * (0.48 + r() * 0.36);
    // Reserve the north-bank approach without disturbing later random draws.
    const spin = r() * 6.28;
    const color = new T.Color().setHSL(0.51 + r() * 0.18, 0.055 + r() * 0.11, 0.31 + r() * 0.21);
    if (hypot(x - 25.4, z + 76.4) < width + 1.24) continue;
    stones.push([x, y - 0.16 * s, z, spin, width, rise, s, color]);
    shade(x, z, s * 1.42);
    if (s > 0.6) colliders.rock(x, z, width * 0.85, rise * 0.77);
  }
  for (let i = 0; i < 11600; i++) {
    const x = (r() - 0.5) * 145,
      z = (r() - 0.5) * 160 - 38,
      d = trailDistance(x, z);
    if (d > 1.35 || (r() < 0.57 && d < 0.65)) continue;
    const h = 0.026 + r() ** 3 * 0.113;
    pebbles.push([
      x,
      height(x, z),
      z,
      r() * 6.28,
      h,
      0.39 * h,
      h * 0.71,
      new T.Color().setHSL(0.104, 0.23, 0.38 + r() * 0.42),
    ]);
  }
  for (const [x, z, w, h] of [
    [-2.91, -1, 0.81, 0.69],
    [-3.52, -0.79, 0.35, 0.31],
    [7.94, -1.52, 0.84, 0.65],
    [8.6, -1.37, 0.53, 0.33],
    [20, -54, 2.22, 1.56],
    [21.21, -53.27, 1.2, 0.91],
    [21, -54.87, 1.3, 0.78],
    [4.6, -0.2, 0.46, 0.24],
    [4.1, -0.9, 0.28, 0.17],
    [-4.8, -3, 0.32, 0.19],
    [8.1, -17, 0.52, 0.33],
    [8.6, -17.2, 0.33, 0.18],
  ]) {
    stones.push([x, height(x, z) - 0.07, z, x, w, h, 0.83 * w, new T.Color(0x777882)]);
    shade(x, z, w * 1.35);
    if (w > 0.65) colliders.rock(x, z, w * 0.74, h * 0.72);
  }
  const shore = randomStream(2823);
  for (let i = 0; i < 180; i++) {
    const a = shore() * Math.PI * 2;
    const x = 103 + 87 * Math.cos(a),
      z = -119 + 94 * Math.sin(a);
    if (height(x, z) > 1.05 || height(x, z) < -0.93 || (x < 41 && Math.abs(z + 71) < 5)) continue;
    const radius = 0.27 + shore() ** 2 * 1.26;
    for (let k = 0; k < 5; k++) {
      const px = x + (shore() - shore()) * 2.4,
        pz = z + (shore() - shore()) * 2.4;
      const size = radius * (k === 0 ? 1 : 0.16 + 0.43 * shore());
      const angle = shore() * 6.28;
      if (hypot(px - 25.4, pz + 76.4) < size + 1.24) continue;
      stones.push([
        px,
        height(px, pz) - size * 0.14,
        pz,
        angle,
        size,
        size * 0.73,
        size * 0.86,
        new T.Color(0x88969c),
      ]);
      if (size > 0.59) colliders.rock(px, pz, size * 0.76, size * 0.47);
      if (size > 0.32) shade(px, pz, size * 1.49);
    }
  }
  const stoneMat = new T.MeshLambertMaterial();
  stoneMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader =
      'varying vec3 stonePos,face;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n stonePos=(instanceMatrix*vec4(position,1.)).xyz; face=vec3(normal.y,position.y,normal.x);',
      );
    s.fragmentShader =
      noise +
      'varying vec3 stonePos,face;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 p=stonePos.xz+stonePos.y*vec2(.71,1.);
      float variation=fbm(p*4.);
      float mica=n(vec2(dot(p,vec2(2.,3.)),stonePos.y*16.+p.x*2.+variation*3.));
      vec3 color=diffuseColor.rgb*vec3(.98,1.05,1.14)*(.69+.41*variation+.23*mica);
      float vein=smoothstep(.68,.76,mica*.59+variation*.41);
      color+=vec3(.14,.107,.075)*vein;
      float moss=smoothstep(.88,1.21,variation+.52*face.x+.24*(n(p*18.)-.5));
      color=mix(color,vec3(.27,.43,.087)*(.51+variation),moss*smoothstep(.43,1.7,stonePos.y));
      diffuseColor.rgb=color*(.48+.64*smoothstep(-.14,.62,face.y))*(.67+.33*cloud(stonePos.xz));
    `,
      );
  };
  cel(stoneMat);
  for (const items of districts(stones, 92)) batch(scene, rock, stoneMat, items, true).layers.enable(1);
  batch(scene, new T.DodecahedronGeometry(1), new T.MeshLambertMaterial(), pebbles).receiveShadow = true;
  return (px, pz) => {
    const version = colliders.timber?.version;
    if (version === timberVersion && hypot(px - prevX, pz - prevZ) < refresh) return;
    timberVersion = version;
    prevX = px;
    prevZ = pz;
    let n = 0;
    for (const far of crowns) {
      const data = far.instanceMatrix.array;
      for (let i = 0; i < far.count; i++) {
        const k = i * 16,
          x = data[k + 12],
          z = data[k + 14],
          h = data[k + 5];
        if (data[k + 13] < -4000) continue;
        if ((px - x) ** 2 + (pz - z) ** 2 >= (range.x + range.y * h + refresh) ** 2) continue;
        near.instanceMatrix.copyAt(n, far.instanceMatrix, i);
        near.instanceColor.copyAt(n, far.instanceColor, i);
        n++;
      }
    }
    near.visible = n > 0;
    near.count = n;
    if (!n) return;
    for (const buffer of [near.instanceMatrix, near.instanceColor]) {
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, n * buffer.itemSize);
      buffer.needsUpdate = true;
    }
  };
}
