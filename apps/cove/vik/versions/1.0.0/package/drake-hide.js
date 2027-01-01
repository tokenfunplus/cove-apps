import { grain as scaleGrain } from './drake-grain.js';
import * as T from './three.js';
const { sin, cos, abs, PI, max, min, exp } = Math;
const sat = (x) => max(0, min(1, x));
const bell = (x) => exp(-x * x);
const mix = (a, b, t) => a + (b - a) * t;
const ink = new T.Color(0x271817),
  gold = new T.Color(0xac7853);

// The smaller scales live in a coordinate system fixed to the skin, not
// the world. Filter the grooves at distance so a flying flank stays quiet.
function hide() {
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.6,
    metalness: 0.095,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 coat; varying vec3 localBone; varying vec3 markings;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nmarkings=coat;localBone=position;',
      );
    shader.fragmentShader =
      scaleGrain +
      'varying vec3 markings;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec2 tile=markings.xy;
      float strength=1.-smoothstep(.21,.65,max(fwidth(tile.x),fwidth(tile.y)));
      // Stagger the sockets, round the shoulders of each scale, and
      // cut the free edge in a shallow V. Continuous grain crosses rows.
      tile+=vec2(.19*sin(tile.y*.67)+.11*sin(tile.x*1.7),
                 .14*cos(tile.x*.84+tile.y*.69));
      float row=floor(tile.y);
      tile.x+=.5*mod(row,2.);
      vec2 id=floor(tile);
      vec2 q=fract(tile)-.5;
      float seed=fract(sin(dot(mod(id,128.),vec2(41.11,23.41)))*815.47);
      float edge=length(vec2(q.x*1.06,q.y+.61*q.x*q.x));
      float dome=1.-smoothstep(.067,.55,edge);
      float lip=smoothstep(.19,.34,q.y)*(1.-smoothstep(.01,.11,abs(.412-edge)));
      float grain=sin(tile.x*20.+sin(tile.y*3.)+seed*1.5);
      float tiny=(dome*(.54+.36*seed)+lip*.39-.28+grain*.093)*strength;
      vec3 hideDetail=erosion(localBone);
      float polish=markings.z;
      tiny=tiny*.54+hideDetail.x*.53;
      diffuseColor.rgb*=.40+.436*hideDetail.y;
      float band=sin(.71*tile.x+sin(tile.y*.31)+1.2*cos(tile.y*.81));
      diffuseColor.rgb*=1.+tiny*(1.-polish*.33)+.138*band*band;
      float fleck=smoothstep(.895,.985,seed)*smoothstep(.59,.982,band)*dome*strength;
      diffuseColor.rgb+=vec3(.063,.064,.032)*fleck;
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 rx=cross(sy,normal),ry=cross(normal,sx);
      float det=dot(sx,rx);
      float relief=tiny*.021*(1.-.56*polish);
      vec3 gradient=dFdx(relief)*rx+dFdy(relief)*ry;
      normal=normalize(normal-sign(det)*gradient/max(.000001,abs(det)));
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float glint=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
      float blue=step(diffuseColor.r,diffuseColor.b);
      vec3 reflection=mix(vec3(.34,.19,.086),vec3(.074,.22,.265),blue);
      outgoingLight+=reflection*pow(glint,2.7)*(.13+.37*polish);
      outgoingLight+=diffuseColor.rgb*vec3(.072,.11,.155);
      #include <opaque_fragment>
    `,
        );
  };
  return mat;
}
const leather = hide();
const palette = [0x602119, 0x76251a, 0x8d3827, 0x7a3022, 0x632721, 0x83311e, 0x532124].map(
  (c) => new T.Color(c),
);
const belly = [0x9b5f3b, 0x8c5435, 0x77432a, 0x8a5033].map((c) => new T.Color(c));

// Sample the same curved cross sections for the hide and the folded
// plates above it. The raised keels and their undercut rims have real
// silhouettes, even in the shadow pass.
export function carve(parent, rows, kind) {
  const trunk = kind === 'chest',
    neck = kind === 'neck',
    head = kind === 'skull',
    limb = kind === 'leg';
  const curve = new T.CatmullRomCurve3(rows.map((p) => new T.Vector3(...p)));
  const section = new T.CatmullRomCurve3(
    rows.map((p) => new T.Vector3(p[3], p[4] ?? p[3], 0)),
    false,
    'catmullrom',
    0.34,
  );
  const length = curve.getLength();
  const positions = [],
    colors = [],
    tex = [],
    index = [],
    flex = [];
  const ringCount = limb ? 11 : head ? 16 : neck ? 19 : 25;
  const span = trunk ? 19 : neck ? 16 : head ? 11 : 12;
  const bands = neck || trunk;
  const baseHue = bands ? 0x381e1b : head ? 0x713325 : 0x422421;
  const base = new T.Color(baseHue);
  const copper = new T.Color(0x442522);
  const cache = [];
  // Parameterise by arc length. Keep the dorsal ridge facing up on
  // the bend between the shoulders and the nape.
  for (let j = 0; j <= 384; j++) {
    const u = curve.getUtoTmapping(j / 384);
    const center = curve.getPoint(u),
      d = curve.getTangent(u);
    const r = section.getPoint(u);
    cache.push([center.x, center.y, center.z, r.x, r.y, limb ? 0 : d.z, limb ? 1 : -d.y]);
  }
  const at = (t, i) => cache[min(384, max(0, Math.round(t * 384)))][i];
  function vertex(f, angle, depth, tint, light, polish) {
    const j = sat(f) * 384,
      k = min(383, Math.floor(j)),
      w = j - k;
    const a = cache[k],
      b = cache[k + 1];
    const sn = sin(angle),
      cs = cos(angle);
    const rx = mix(a[3], b[3], w),
      ry = mix(a[4], b[4], w);
    const side = mix(a[5], b[5], w),
      back = mix(a[6], b[6], w);
    let bulge = 0,
      lift = 0,
      offset = 0,
      squeeze = 0;
    if (trunk) {
      const pec = bell((f - 0.232) * 5.9),
        fan = bell((abs(sn) - 0.78) * 3.65);
      const lat = bell((f - 0.35) * 5.6) * bell((cs - 0.17) * 2.9);
      // Broad paired pectorals, sternum and a narrower waist.
      bulge =
        0.43 * pec * fan * (cs < 0 ? 1 : 0.69) +
        0.15 * lat +
        0.075 * bell((f - 0.42) * 3) * cos(f * 57 + cs * 2.9) * sn * sn;
      lift = pec * fan * 0.35 + 0.07 * lat;
      offset = 0.17 * pec * fan;
      squeeze = 0.14 * lat;
    } else if (limb) {
      const haunch = bell((f - 0.295) * 5.8);
      bulge =
        haunch * (0.099 + 0.087 * cos(3 * angle + f * 3.4)) +
        0.053 * cos(5 * angle + f * 4) * bell((f - 0.64) * 6);
      lift = 0.185 * haunch;
      squeeze = -0.22 * haunch;
      offset = -0.14 * haunch;
    } else if (neck) {
      bulge = 0.105 * bell((abs(sn) - 0.7) * 7) * bell((f - 0.64) * 2.5);
      lift = 0.114 * bell((f - 0.49) * 4) * max(0, -cs);
    }
    const pad = depth + bulge;
    const x = mix(a[0], b[0], w) + sn * (rx + pad);
    const y = mix(a[1], b[1], w) + cs * (ry + pad) * side;
    const z = mix(a[2], b[2], w) + cs * (ry + pad) * back;
    positions.push(x, y, z);
    if (!head) flex.push(sn * lift, cs * lift * side + squeeze, cs * lift * back + offset);
    colors.push(tint.r * light, tint.g * light, tint.b * light);
    tex.push(
      (angle / PI) * (limb ? 15 : head ? 20 : neck ? 25 : 32),
      f * length * (head ? 8 : 5.6),
      polish,
    );
    return positions.length / 3 - 1;
  }
  function strip(prev, line) {
    if (!prev) return;
    for (let i = 1; i < line.length; i++)
      index.push(prev[i - 1], line[i - 1], prev[i], line[i - 1], line[i], prev[i]);
  }
  const n = limb ? 22 : 36;
  let prev;
  for (let j = 0; j <= ringCount * 2; j++) {
    const row = [];
    for (let i = 0; i <= n; i++) {
      const theta = PI * ((i * 2) / n - 1);
      row.push(
        vertex(
          j / (2 * ringCount),
          theta,
          0,
          bands && cos(theta) < -0.66 ? copper : base,
          0.9 + 0.15 * cos(theta),
          0,
        ),
      );
    }
    strip(prev, row);
    prev = row;
  }
  const limit = bands ? 2.33 : head ? 1.95 : PI;
  const step = (2 * limit) / span;
  // Each scale grows from a dark socket and extends over the row behind
  // it. The terminal bevel folds back into the hide.
  const shape = [
    [-0.41, 0.41, -0.12, 0.48],
    [-0.05, 0.95, 0.39, 0.76],
    [0.39, 1, 0.88, 1.03],
    [0.84, 0.825, 1.17, 1.12],
    [1.09, 0.32, 0.86, 1.23],
    [1.064, 0.29, -0.14, 0.42],
  ];
  for (let j = 1; j < ringCount - 1; j++) {
    const t = j / ringCount;
    if (limb && t > 0.8) continue;
    const offset = j % 2 ? 0.22 : -0.22;
    for (let k = 0; k < span; k++) {
      const theta = (k + offset + 0.5) * step - limit;
      if (head && abs(theta) > 1.13 && t > 0.29 && t < 0.78) continue;
      if (head && t < 0.15) continue;
      const seed = (j * 43 + k * 17 + ((k * j) % 9)) % 31;
      const flank = sat(1 - abs(abs(theta) - 1.33) * 2);
      const color = palette[seed % palette.length]
        .clone()
        .lerp(ink, limb ? 0.31 : head ? 0.09 : 0.08 * flank);
      const amplitude = (head ? 0.063 : limb ? 0.115 : neck ? 0.137 : 0.168) * min(1, at(t, 3) * 1.43);
      const width = step * (0.611 + 0.033 * sin(seed));
      const edgeHue = color.clone().lerp(new T.Color(0xc99864), 0.127 + 0.064 * cos(seed));
      let last;
      for (let l = 0; l < shape.length; l++) {
        const [dist, scale, raise, brightness] = shape[l],
          line = [];
        for (let m = -2; m <= 2; m++) {
          const u = m * 0.5;
          const f = (j + dist - 0.2 * abs(u) + 0.066 * sin(seed)) / ringCount;
          const angle = theta + u * width * scale;
          const edge = 1 - 0.8 * abs(u);
          const keel = amplitude * (raise * edge - 0.12 * u * u);
          const hue = l === 4 ? edgeHue : color;
          const light = brightness * (0.658 + 0.512 * edge + 0.12 * u + 0.012 * (seed % 7));
          line.push(vertex(f, angle, keel, hue, light, 0.91));
        }
        strip(last, line);
        last = line;
      }
    }
  }
  if (bands) {
    const count = neck ? 15 : 21;
    for (let j = 0; j < count; j++) {
      let last;
      const h = (neck ? 0.117 : 0.136) * min(1, at((j + 0.5) / count, 3));
      const arch = [
        [-0.31, -0.27, 0.44],
        [-0.09, 0.31, 0.64],
        [0.28, 0.95, 0.88],
        [0.68, 1.1, 1.15],
        [0.84, 0.89, 1.38],
        [0.81, -0.12, 0.4],
      ];
      for (let l = 0; l < arch.length; l++) {
        const [d, r, c] = arch[l],
          line = [];
        for (let i = -9; i <= 9; i++) {
          const u = i / 9;
          const taper = 1 - u * u;
          const a = PI + u * (0.995 + 0.021 * sin(j * 1.36));
          const t = (j + d + 0.52 * taper + 0.18 * bell(u * 6)) / count;
          const lip = r * h * (0.16 + 0.84 * taper) + 0.027 * taper - 0.036 * u ** 6;
          const tint = l === 4 ? gold : belly[(j + 2) % 4];
          line.push(vertex(t, a, lip, tint, c * (0.36 + 0.56 * taper + 0.127 * cos(7 * u)), 0.87));
        }
        strip(last, line);
        last = line;
      }
    }
  }
  const geo = new T.BufferGeometry();
  const attr = (values) => new T.Float32BufferAttribute(values, 3);
  geo.setAttribute('position', attr(positions));
  geo.setAttribute('color', attr(colors));
  geo.setAttribute('coat', attr(tex));
  geo.setIndex(index);
  geo.computeVertexNormals();
  if (!head) {
    const target = positions.map((v, i) => v + flex[i]);
    const base = geo.attributes.position;
    const normal = geo.attributes.normal.array.slice();
    geo.setAttribute('position', attr(target));
    geo.computeVertexNormals();
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = [attr(flex)];
    geo.morphAttributes.normal = [attr(geo.attributes.normal.array.map((v, i) => v - normal[i]))];
    geo.setAttribute('position', base);
    geo.setAttribute('normal', attr(normal));
  }
  const mesh = new T.Mesh(geo, leather);
  mesh.name = 'Drake ' + kind;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
