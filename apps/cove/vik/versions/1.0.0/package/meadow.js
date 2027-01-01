import {area} from './frontier.js';
import { bareShore } from './skerries.js';
import {coast} from './peninsula.js';
import { blades, BladeCell, bladeInputs, bladeTransform } from './blades.js';
import { waterline } from './hinterland.js';
import * as T from './three.js';
import { cel } from './cel.js';
import { randomStream, trailDistance, smooth } from './valley.js';
import { climate, glacier } from './highlands.js';
import { noise } from './landscape.js';

const { sin, cos, PI } = Math;

// Indexed, curved ribbons with an occluded root and a sunlit edge. The
// per-instance tint carries local growth, dry grass mix and thinning order.
function bouquet(kind, distant = false) {
  const rand = randomStream(7630 + kind),
    points = [],
    colors = [],
    indices = [];
  const anchors = [];
  let landing;
  function dot(x, y, z, col) {
    points.push(x, y, z);
    colors.push(...col);
    return points.length / 3 - 1;
  }
  function blade(x, z, h, a, w, bend, root, middle, tip, start = 0) {
    const u = w * cos(a),
      v = w * sin(a),
      dx = bend * sin(a),
      dz = -bend * cos(a);
    const n = dot(x - u, start, z - v, root);
    dot(x + u, start, z + v, root);
    dot(x + dx * 0.28 - u * 0.64, start + h * 0.57, z + dz * 0.28 - v * 0.64, middle);
    dot(x + dx * 0.28 + u * 0.64, start + h * 0.57, z + dz * 0.28 + v * 0.64, middle);
    dot(x + dx, start + h, z + dz, tip);
    indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3, n + 2, n + 3, n + 4);
  }
  if (kind === 4) {
    // Low-detail grass. Actual blossoms have their own matching silhouettes.
    for (let j = 0; j < 9; j++) {
      const x = (rand() - 0.5) * 0.73,
        z = (rand() - 0.5) * 0.54;
      const u = 0.082 * cos(j * 2.4),
        v = 0.082 * sin(j * 2.4);
      const h = 0.21 + rand() * 0.19;
      const n = dot(x - u, -0.091, z - v, [0.113, 0.33, 0.074]);
      dot(x + u, -0.091, z + v, [0.118, 0.373, 0.083]);
      dot(x + v * 0.82, h, z - u * 0.82, [0.472, 0.67, 0.11]);
      indices.push(n, n + 1, n + 2);
    }
  } else if (kind === 0) {
    for (let i = 0; i < 11; i++) {
      const h = 0.27 + 0.27 * rand(),
        a = rand() * 2 * PI,
        k = 0.76 + rand() * 0.31;
      blade(
        (rand() - 0.5) * 0.355,
        (rand() - 0.5) * 0.355,
        h,
        a,
        0.021 + rand() * 0.021,
        0.04 + rand() * 0.14,
        [0.044, 0.168, 0.032],
        [0.233 * k, 0.527 * k, 0.066],
        [0.57 * k, 0.806 * k, 0.17],
        -0.055,
      );
    }
  } else {
    const stem = [0.048, 0.17, 0.046],
      leaf = [0.18, 0.45, 0.087],
      gold = [1.21, 0.57, 0.036];
    for (let j = 0; j < (kind === 3 ? 5 : 3); j++) {
      const x = (rand() - 0.5) * 0.55,
        z = (rand() - 0.5) * 0.51,
        h = 0.43 + rand() * 0.19,
        a = j * 2.44;
      const start = points.length;
      const tilt = kind === 1 ? 0.36 + rand() * 0.56 : 0;
      const tip = kind === 1 ? h + 0.012 : h + 0.04;
      if (distant) {
        // Keep the original centre and face angle. A triangular stem and
        // two crossed flecks replace the individual petals at a distance.
        const n = dot(x - 0.014, 0, z, stem);
        dot(x + 0.014, 0, z, stem);
        dot(x, tip, z, leaf);
        indices.push(n, n + 1, n + 2);
        if (kind === 1) {
          dot(x - 0.072, tip, z, [1.08, 1.09, 1.17]);
          dot(x, tip - 0.072 * tilt, z + 0.072, [1.06, 1.08, 1.18]);
          dot(x + 0.072, tip, z, [1.15, 1.16, 1.22]);
          dot(x, tip + 0.072 * tilt, z - 0.072, [1.14, 1.14, 1.16]);
          indices.push(n + 3, n + 4, n + 5, n + 3, n + 5, n + 6);
          for (let k = 0; k < 9; k++) rand();
        } else {
          const w = kind === 2 ? 0.065 : 0.022;
          const tint = kind === 2 ? [0.368, 0.489, 1.32] : [0.94, 0.8, 0.394];
          for (let k = 0; k < 2; k++) {
            const base = kind === 2 ? [0.14, 0.153, 0.84] : leaf;
            const top = kind === 2 ? [0.58, 0.687, 1.46] : [1, 0.89, 0.5];
            const p = dot(x, tip - 0.116, z, base);
            dot(x - w * k, tip - 0.045, z - w * (1 - k), tint);
            dot(x + 0.83 * w * k, tip - 0.021, z + 0.83 * w * (1 - k), tint);
            dot(x, tip + 0.115, z, top);
            indices.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
          }
        }
      } else {
        blade(x, z, h, a, 0.012, 0, stem, leaf, leaf, -0.013);
        for (let k = 0; k < 3; k++)
          blade(
            x,
            z,
            h * 0.215,
            a + 2.25 * k,
            0.029,
            0.13,
            stem,
            leaf,
            [0.39, 0.69, 0.092],
            h * (0.16 + 0.12 * k),
          );
        if (kind === 3) {
          for (let k = 0; k < 3; k++)
            blade(
              x,
              z,
              0.114,
              a + 2.1 * k,
              0.012,
              0.026,
              [0.48, 0.45, 0.136],
              [0.86, 0.76, 0.335],
              [1, 0.89, 0.51],
              h - 0.042 + k * 0.028,
            );
        } else if (kind === 2) {
          for (let k = 0; k < 12; k++) {
            const t = k * 2.4,
              l = 0.067 - 0.0027 * k,
              b = h - 0.083 + k * 0.018;
            const base = dot(x, b - 0.03, z, [0.085, 0.07, 0.62]);
            for (const q of [-0.64, 0, 0.64])
              dot(x + cos(t + q) * l, b + (q === 0 ? 0.038 : 0), z + sin(t + q) * l, [
                0.34 + 0.026 * k,
                0.41 + 0.03 * k,
                1.46,
              ]);
            indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
          }
        } else {
          const petal = (t, r, l, col) =>
            dot(x + cos(t) * r, h + l - sin(t) * r * tilt, z + sin(t) * r, col);
          if (!landing) landing = new T.Vector3(x, h + 0.028, z);
          const center = dot(x, h, z, [0.85, 0.48, 0.037]);
          const heart = dot(x, h + 0.019, z, [1.6, 0.91, 0.019]);
          for (let k = 0; k < 9; k++) {
            const t = (k * PI * 2) / 9,
              radius = 0.054 + rand() * 0.017;
            const n = petal(t - 0.38, radius * 0.73, 0.009, [0.92, 0.98, 1.17]);
            petal(t - 0.18, radius, 0.022, [1.2, 1.24, 1.35]);
            petal(t + 0.18, radius, 0.022, [1.2, 1.24, 1.35]);
            petal(t + 0.38, radius * 0.73, 0.009, [0.94, 1, 1.19]);
            petal(t - 0.35, 0.021, 0.011, gold);
            petal(t + 0.35, 0.021, 0.011, gold);
            indices.push(center, n, n + 1, center, n + 1, n + 2, center, n + 2, n + 3, heart, n + 4, n + 5);
          }
        }
      }
      // Collapse petals around the centre of each individual blossom. The
      // root, height and motion stay fixed while fine detail recedes.
      for (let k = start; k < points.length; k += 3)
        anchors.push(x, points[k + 1] > h - 0.13 ? tip : points[k + 1], z);
    }
  }
  const g = new T.BufferGeometry();
  if (anchors.length) g.setAttribute('anchor', new T.Float32BufferAttribute(anchors, 3));
  g.userData.landing = landing;
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  return g;
}

function meadowMaterial(shared, flower, middle = false) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.customProgramCacheKey = () => (flower ? (middle ? 'flecks' : 'bloom') : middle ? 'brush' : 'blade');
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader =
      noise +
      (flower ? 'attribute vec3 anchor;' : bladeInputs) +
      'uniform sampler2D elementMap; uniform vec3 elementOrigin;\n' +
      'uniform vec3 feet; uniform sampler2D cover; uniform vec2 tracks; uniform float rider;\n' +
      s.vertexShader
        .replace(
          '#include <defaultnormal_vertex>',
          'vec3 transformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);',
        )
        .replace(
          '#include <begin_vertex>',
          `
        ${flower ? '' : bladeTransform}
        vec3 plant=instanceMatrix[3].xyz;
        float d=distance(plant,cameraPosition);
        vec3 transformed=position;
        ${
          flower
            ? `
        float seed=fract(dot(plant.xz,vec2(1.947,2.413)));
        float edge=d-3.4*seed;
        float detail=${middle ? 'smoothstep(13.3,18.7,edge)*(1.-smoothstep(34.,48.+seed*8.,d))' : '1.-smoothstep(15.5,21.4,edge)'};
        transformed=mix(anchor,position,detail);
        `
            : ''
        }
        float up=max(transformed.y,0.);
        vec2 at=plant.xz+(mat3(instanceMatrix)*transformed).xz;
        float wave=sin(dot(at,vec2(.72,.47))-clock*1.82)+.58*sin(at.y*1.15-at.x*.25-clock*1.16);
        float flutter=sin(dot(at,vec2(3.5,2.3))-clock*3.2);
        float push=gust*(.72+.28*sin(dot(at,vec2(.53,-.126))-clock*4.83));
        vec2 drift=vec2(.31+.138*wave+.041*flutter,-.097+.064*wave);
        drift+=vec2(.69,-.165)*push;
        vec2 delta=plant.xz-feet.xz;
        // Part the grass along the length of the horse. Let it lift behind
        // the hind legs as the trailing edge of the footprint moves on.
        float along=dot(delta,tracks);
        delta-=tracks*clamp(along,-1.55,.77)*rider;
        float tread=1.-smoothstep(.15,.68+.16*rider,length(delta)+abs(plant.y-feet.y)*.3);
        tread*=1.-.35*rider*smoothstep(.64,1.54,-along);
        drift+=delta*tread*2.6;
        vec4 field=vec4(0.);
        if(elementOrigin.z>0.){
          vec2 uvField=(plant.xz-elementOrigin.xy)*elementOrigin.z;
          if(max(abs(uvField.x-.5),abs(uvField.y-.5))<.499){
            field=texture2D(elementMap,uvField);
            drift+=(field.ba*255.-128.)*(1.65/127.);
          }
        }
        vec2 wind=(drift*up*(.56+up))*${flower ? '.48' : '1.'};
        // Express wind in local axes. All stems lean in the same world-space
        // direction regardless of their individual yaw.
        transformed.x+=dot(wind,normalize(instanceMatrix[0].xz));
        transformed.z+=dot(wind,normalize(instanceMatrix[2].xz));
        float grow=smoothstep(.68,1.91,d);
        ${
          flower
            ? ''
            : middle
              ? `float reach=mix(44.,59.,instanceColor.b);
          grow=smoothstep(14.,23.,d)*(1.-smoothstep(reach-17.,reach,d));`
              : `float reach=mix(29.,11.,smoothstep(.26,.98,instanceColor.b));
          grow*=1.-smoothstep(reach-6.,reach,d);`
        }
        transformed.xz*=min(1.,length(instanceMatrix[1].xyz)*2.6);
        transformed.y=transformed.y*grow*(1.-.53*tread-.05*wave-.225*push)-.17*(1.-grow);
        transformed.xz*=smoothstep(0.,.33,grow);
        transformed.y*=1.-.88*field.r-.18*field.g;
        float ao=texture2D(cover,(plant.xz+vec2(400.,470.))/800.).r;
        vec3 sunlight=mix(vec3(.245,.411,.835),vec3(1.18,1.04,.9),cloud(plant.xz));
        ${
          flower
            ? `vColor.rgb=color;
        if(color.b>1.1 && color.r>.8)vColor.rgb*=instanceColor;`
            : `vColor.rgb=color*vec3(instanceColor.r,instanceColor.g,1.);
        vColor.rgb*=vec3(1.+ .071*wave,.99+.041*wave,.95+.03*wave);
        vColor.rgb+=vec3(.19,.142,.044)*smoothstep(.63,.82,wave)*up;
        vColor.rgb*=.875+.15*smoothstep(-.89,-.6,wave)+push*.235;
        vColor.rgb=mix(vColor.rgb,vec3(.28,.5,.075),.43*smoothstep(10.,28.,d));`
        }
        ${flower ? '' : 'vColor.b+=.112*(1.-smoothstep(.38,.68,instanceColor.g))*up;'}
        vColor.rgb*=sunlight*mix(.49,1.,ao)*(1.-.32*tread);
        vColor.rgb=mix(vColor.rgb,vec3(.019,.22,.27),.63*field.g);
        vColor.rgb=mix(vColor.rgb,vec3(.056,.021,.016),field.r);
      `,
        );
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);',
    );
  };
  return cel(mat, 'field');
}

// Recycle seeded cells as the camera moves. Draw the same prefix of every
// cell at mid-range, where tall blades already hide most individual stalks.
export function grassland(scene, height, shared, blocked) {
  const mats = [
    meadowMaterial(shared, false),
    meadowMaterial(shared, true),
    meadowMaterial(shared, false, true),
    meadowMaterial(shared, true, true),
  ];
  const budget = [2120, 146, 72, 96],
    kinds = budget.map((_, i) => bouquet(i)),
    coarse = budget.map((_, i) => bouquet(i || 4, true));
  const cells = new Map(),
    pool = [],
    matrix = new T.Matrix4(),
    scale = new T.Vector3(),
    tint = new T.Color();
  const brushes = [];
  function plant(ix, iz, middle) {
    const side = middle ? 20 : 10;
    const batch =
      (middle ? brushes : pool).pop() ||
      budget.map((count, i) => {
        const capacity = middle ? (i ? 4 * count : 1540) : count;
        if (!i) return new BladeCell(capacity);
        const obj = new T.InstancedMesh((middle ? coarse : kinds)[i], mats[middle ? 3 : 1], capacity);
        obj.receiveShadow = true;
        scene.add(obj);
        return obj;
      });
    const flowers = [];
    const cx = (ix + 0.5) * side,
      cz = (iz + 0.5) * side;
    const outer = Math.hypot(cx, cz + 70) > 285;
    const band = outer ? climate(cx, cz) : 0;
    const heather = smooth(0.09, 0.66, band),
      autumn = smooth(0.13, 0.6, -band);
    const areaId=area(cx,cz);
    const bare = (areaId>=0 && !(areaId===1 && height(cx,cz)>97.35)) || outer && (height(cx, cz) > 206||coast(cx,cz)>.46);
    for (let i = 0; i < batch.length; i++) {
      const obj = batch[i],
        count = bare ? 0 : middle && !i ? 1540 : budget[i];
      obj.count = 0;
      let low = Infinity,
        high = -Infinity;
      // One 20m buffer combines four independently seeded 10m flower beds.
      // Near and distant draws consume the same stream after every rejection.
      const grouped = middle && i;
      for (let q = 0; q < (grouped ? 4 : 1); q++) {
        const bx = grouped ? ix * 2 + (q & 1) : ix,
          bz = grouped ? iz * 2 + (q >> 1) : iz;
        const rng = randomStream(
          (Math.imul(bx, 2946997) ^ Math.imul(bz + 1, 350999) ^ Math.imul(i, 9147389)) >>> 0,
        );
        const step = i ? 10 : side;
        for (let j = 0; j < count; j++) {
          const x = (bx + rng()) * step,
            z = (bz + rng()) * step;
          if (
            z < -1880 &&
            (Math.hypot(x - 391, z + 2094) < 8.65 || (Math.abs(x - 438) < 2.72 && Math.abs(z + 1930) < 38))
          )
            continue;
          const y = height(x, z);
          if (y < waterline(x, z) + 0.54 || y > 154 || (x < -990 && bareShore(x,z)) || blocked(x, z, -0.6)) continue;
          let density = 1;
          if (outer) {
            if (glacier(x, z) > 0.17) continue;
            const incline = Math.abs(height(x + 1, z) - y) + Math.abs(height(x, z + 1) - y);
            density = (1 - smooth(103, 154, y)) * (1 - smooth(0.69, 1.38, incline));
            if (density < 0.05 || rng() > density) continue;
          }
          const path = trailDistance(x, z);
          if (path < 0.64 + rng() * 0.37) continue;
          const patch =
            sin(0.84 * x + 0.31 * z) +
            sin(0.55 * z - 0.39 * x) +
            0.63 * cos(z * 1.91 + x) +
            0.58 * sin(3.1 * z - x * 2.1);
          const mass = sin(x * 0.25 - z * 0.48) + cos(z * 0.17 + x * 0.66);
          const clipped = 0.71 + 0.29 * smooth(4, 19, Math.hypot(x + 7, z + 13));
          const size =
            (0.59 + 0.41 * density) *
            (1 - 0.27 * heather - 0.13 * autumn) *
            (0.74 + rng() * 0.47) *
            (0.94 + 0.125 * patch) *
            smooth(0.62, 1.43, path) *
            clipped;
          if (i) {
            if (i === 1) {
              if (patch < 1.08 && rng() < 0.86) continue;
              tint.setHex(
                heather > 0.4
                  ? mass > 0.21
                    ? 0xf57595
                    : 0x995aad
                  : mass > 0.49 || patch > 2.12
                    ? 0xffba1e
                    : 0xfffff9,
              );
            } else {
              if (i === 2 ? patch > -0.69 || mass < -0.5 : mass < 0.56) continue;
              tint.setRGB(1, 1, 1);
            }
          } else {
            const l = 0.93 + 0.26 * smooth(-0.4, 0.07, mass) + 0.03 * patch + rng() * 0.067;
            tint.setRGB(
              l * (0.87 + 0.105 * patch + 1.22 * autumn + 0.66 * heather),
              (0.95 + (l - 1) * 0.51) * (1 - 0.25 * autumn - 0.48 * heather),
              middle ? rng() : j / count,
            );
          }
          matrix
            .makeRotationY(rng() * 6.28)
            .scale(scale.set(0.89 + 0.28 * rng(), size * (i === 2 ? 1.21 : 0.975), 1))
            .setPosition(x, y - 0.012, z);
          if (!middle && i === 1 && size > 0.74) {
            flowers.push({
              base: new T.Vector3(x, y - 0.012, z),
              point: kinds[1].userData.landing.clone().applyMatrix4(matrix),
              scale: size * 0.975,
              path,
            });
          }
          low = Math.min(low, y);
          high = Math.max(high, y);
          if (!i) obj.append(matrix, tint);
          else {
            obj.setMatrixAt(obj.count, matrix);
            obj.setColorAt(obj.count++, tint);
          }
        }
      }
      obj.userData.total = obj.count;
      if (i && obj.count) {
        for (const attribute of [obj.instanceMatrix, obj.instanceColor]) {
          attribute.clearUpdateRanges();
          attribute.addUpdateRange(0, obj.count * attribute.itemSize);
          attribute.needsUpdate = true;
        }
      }
      if (obj.count) {
        const radius = Math.hypot(side * 0.71, (high - low) * 0.5) + 1.65;
        obj.boundingSphere = new T.Sphere(
          new T.Vector3((ix + 0.5) * side, (high + low) * 0.5, (iz + 0.5) * side),
          radius,
        );
      }
    }
    if (!middle) batch[1].userData.flowers = flowers;
    return batch;
  }
  const outer = new Map();
  function ring(active, middle) {
    const side = middle ? 20 : 10;
    const radius = 3 * side;
    // Build the next row before the visible disc reaches it, even at
    // gallop speed or with the camera orbiting in the opposite direction.
    const ready = radius + side * 0.66;
    const staged = new Map();
    const unused = middle ? brushes : pool;
    function recycle(batch) {
      for (const obj of batch) obj.visible = false;
      unused.push(batch);
    }
    const boundary = (x, z, i, j) =>
      Math.hypot(
        Math.max(0, Math.abs(x - (i + 0.5) * side) - side / 2),
        Math.max(0, Math.abs(z - (j + 0.5) * side) - side / 2),
      );
    function add(i, j) {
      const key = i * 1000 + j;
      const batch = staged.get(key) || plant(i, j, middle);
      staged.delete(key);
      active.set(key, { i, j, batch });
    }
    function scroll(x, z) {
      const ix = Math.floor(x / side),
        iz = Math.floor(z / side);
      for (const [key, v] of active) {
        if (boundary(x, z, v.i, v.j) <= ready + 0.6) continue;
        active.delete(key);
        recycle(v.batch);
      }
      // Warm the next bed as it approaches instead of generating an entire
      // row of cells on the frame when a galloping rider crosses a grid line.
      let closest = ready,
        nextX,
        nextZ;
      for (let i = ix - 4; i <= ix + 4; i++)
        for (let j = iz - 4; j <= iz + 4; j++) {
          if (active.has(i * 1000 + j)) continue;
          const d = boundary(x, z, i, j);
          if (d < radius) add(i, j);
          else if (d < closest) {
            closest = d;
            nextX = i;
            nextZ = j;
          }
        }
      if (nextX !== undefined) add(nextX, nextZ);
      for (const { i, j, batch } of active.values()) {
        const d = boundary(x, z, i, j);
        batch[0].visible = d < side * 3 && batch[0].userData.total > 0;
        for (let k = 1; k < batch.length; k++)
          batch[k].visible = d < (middle ? 56 : 25) && batch[k].userData.total > 0;
        if (!middle) batch[0].count = Math.ceil(batch[0].userData.total * (1 - 0.61 * smooth(9, 28, d)));
      }
    }
    scroll.prepare = function* (x, z) {
      const ix = Math.floor(x / side), iz = Math.floor(z / side);
      for (let i = ix - 4; i <= ix + 4; i++)
        for (let j = iz - 4; j <= iz + 4; j++) {
          const key = i * 1000 + j;
          if (active.has(key) || staged.has(key) || boundary(x, z, i, j) > radius + 8) continue;
          const batch = plant(i, j, middle);
          for (const obj of batch) obj.visible = false;
          staged.set(key, batch);
          yield;
        }
    };
    scroll.clear = () => {
      for (const batch of staged.values()) recycle(batch);
      staged.clear();
      while (unused.length > 12) {
        for (const obj of unused.pop()) if (obj.isInstancedMesh) {
          obj.removeFromParent();
          obj.dispose();
        }
      }
    };
    return scroll;
  }
  const near = ring(cells, false),
    middle = ring(outer, true);
  const fine = blades(scene, kinds[0], mats[0], false);
  const broad = blades(scene, coarse[0], mats[2], true);
  const frustum = new T.Frustum(),
    projection = new T.Matrix4();
  const draw = (x, z, camera) => {
    near(x, z);
    middle(x, z);
    if (camera) {
      camera.updateMatrixWorld();
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(projection);
      fine(cells, camera, frustum, projection);
      broad(outer, camera, frustum, projection);
    }
    return cells;
  };
  draw.prepare = function* (x, z) {
    yield* near.prepare(x, z);
    yield* middle.prepare(x, z);
  };
  draw.clear = () => {
    near.clear();
    middle.clear();
  };
  return draw;
}
