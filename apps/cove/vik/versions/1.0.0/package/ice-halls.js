import * as T from './three.js';
import { Batch } from './village.js';
import { randomStream } from './valley.js';

const { sin, cos, PI, abs, min, max } = Math;
const sides = [-1, 1];
const ink = 0x14223a,
  basalt = 0x2c445c,
  bevel = 0x627591,
  slate = 0x425878,
  snow = 0xcef4ff;
const brass = 0xa8703f,
  gold = 0xf8ca70,
  silver = 0xa6c7ce,
  darkGold = 0x6b4536;
const frost = 0x91ffff,
  blue = 0x35badb,
  ivory = 0xfff5c5,
  flame = 0xffae38;
const rock = new T.IcosahedronGeometry(1, 0);
const shard = new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0).toNonIndexed();
shard.computeVertexNormals();
const pillar = new T.CylinderGeometry(1, 1, 1, 8).rotateY(PI / 8).toNonIndexed();
pillar.computeVertexNormals();
const plinth = new T.CylinderGeometry(0.74, 1, 1, 8).toNonIndexed();
plinth.computeVertexNormals();
const jewel = new T.OctahedronGeometry(1);
const round = new T.CylinderGeometry(1, 1, 1, 48).rotateX(PI / 2);
const wallPaint = [0x30506f, 0x26405c, 0x316485, 0x395a7b, 0x253b57, 0x59839c];
const lowerIce = [0x58bee7, 0x2183b9, 0x3570a8, 0x8ad9f2, 0x287d9c];

function line(b, points, z, width, thick, c) {
  for (let i = 1; i < points.length; i++) {
    const [a, y] = points[i - 1],
      [x, v] = points[i];
    b.beam([a, y, z], [x, v, z], thick, width, c);
  }
}
function diamond(b, x, y, z, w, h, width, color) {
  line(
    b,
    [
      [x - w, y],
      [x, y + h],
      [x + w, y],
      [x, y - h],
      [x - w, y],
    ],
    z,
    width,
    width,
    color,
  );
}
function ring(b, x, y, z, r, width, color, n = 32, angle = 0) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = angle + (2 * PI * i) / n;
    pts.push([x + r * sin(a), y + r * cos(a)]);
  }
  line(b, pts, z, width, width, color);
}

// Frost fissures and wisps of trapped air sit below the floor inlay.
// The roughness mask is painted once, shared by all three rooms.
function cracks(r) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#587899';
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1800; i++) {
    const x = r() * 1024,
      y = r() * 1024,
      l = 4 + r() ** 3 * 257;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + l * 0.6, y - l * 0.19);
    ctx.lineTo(x + l * 0.83, y - l * 0.29);
    ctx.lineTo(x + l, y - l * 0.27);
    ctx.lineTo(x + l * 0.27, y + l * (r() - 0.46) * 0.33);
    ctx.fillStyle = r() < 0.52 ? '#cbfaff13' : '#071e4416';
    ctx.fill();
  }
  function vein(x, y, a, l, w) {
    for (let i = 0; i < 7; i++) {
      a += (r() - 0.5) * 1.46;
      const u = x + l * cos(a),
        v = y + l * sin(a);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(u, v);
      ctx.lineWidth = w * 4;
      ctx.strokeStyle = '#8ffbff16';
      ctx.stroke();
      ctx.lineWidth = w;
      ctx.strokeStyle = '#b8f6ff62';
      ctx.stroke();
      if (w > 0.31 && r() < 0.32) vein(x, y, a + (r() - 0.5) * 2.9, l * 0.39, w * 0.43);
      x = u;
      y = v;
      l *= 0.91;
      w *= 0.92;
    }
  }
  for (let i = 0; i < 160; i++)
    vein(r() * 1024, r() * 1024, r() * PI * 2, r() ** 3 * 75 + 5, r() ** 3 * 1.9 + 0.27);
  for (let i = 0; i < 12000; i++) {
    ctx.fillStyle = r() > 0.5 ? '#e1f9ff38' : '#0c2e5129';
    ctx.fillRect(r() * 1024, r() * 1024, r() * 3, r() * 1.74);
  }
  const map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
  map.repeat.set(3.5, 9);
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function frozenFloor(scene, r) {
  const mat = new T.MeshLambertMaterial({ map: cracks(r) });
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 iceFloor;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\niceFloor=(modelMatrix*vec4(position,1.)).xyz;',
      );
    s.fragmentShader =
      'varying vec3 iceFloor;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 p=iceFloor.xz;
      float edge=abs(p.x);
      float w=p.y>-21.?9.:(p.y>-48.?11.:15.);
      vec2 q=vec2(edge-w,p.y);
      float d=p.y>-21.?abs(p.y+8.):(p.y>-48.?abs(p.y+34.5):abs(p.y+67.5));
      float bank=1.-smoothstep(.0,3.4,-q.x+.5*sin(p.y*2.4)+1.75*(diffuseColor.g-.3));
      float glint=sin(p.y*11.+diffuseColor.b*105.)*.07;
      float nearest=p.y>-21.?min(abs(p.y+2.28),abs(p.y+12.62)):
        (p.y>-48.?min(abs(p.y+29.04),abs(p.y+38.91)):min(abs(p.y+56.61),min(abs(p.y+67.17),abs(p.y+77.07))));
      float warm=length(vec2(q.x,nearest));
      float door=min(abs(p.y+19.),min(abs(p.y+45.),abs(p.y+84.)));
      warm=min(warm,length(vec2(edge-5.14,door)));
      float grazing=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
      float streak=sin(atan(p.x,p.y+68.)*8.);
      vec3 light=vec3(.72,.96,1.03);
      float torch=1.-smoothstep(0.,4.5,warm);
      vec3 ocean=vec3(.11,.54,.73);
      outgoingLight*=light*(.78+.19*streak);
      outgoingLight+=ocean*(grazing*.35+.09+.075*glint);
      outgoingLight+=vec3(.3,.61,.8)*bank*(.25+diffuseColor.g*1.8);
      outgoingLight+=ocean*(.42-smoothstep(0.,5.4,abs(q.x))*.42)*(.53+.41*cos(p.y*1.19));
      outgoingLight+=vec3(.23,.40,.45)*grazing*max(0.,1.-edge*.34)*(.57+glint);
      outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.,.79,.56)+vec3(.94,.32,.067),torch*torch*.97);
      #include <opaque_fragment>
    `,
      );
  };
  const floor = new T.Mesh(new T.PlaneGeometry(38, 99).rotateX(-PI / 2), mat);
  floor.position.z = -40;
  floor.receiveShadow = true;
  scene.add(floor);
}

function inlay(b, z, r, detail) {
  const path = (a, c, w, color, y = 0.009) =>
    b.beam([a[0], y, z + a[1]], [c[0], y, z + c[1]], w, 0.003, color);
  const pt = (a, d) => [sin(a) * d, cos(a) * d];
  for (const [d, width, color] of [
    [r + 0.29, 0.034, 0x8ebcca],
    [r, 0.16, 0x254263],
    [r - 0.11, 0.04, 0xc4ab78],
    [r - 0.44, 0.034, 0x6bafc9],
    [r - 0.5, 0.04, 0x244870],
    [r * 0.36, 0.043, 0x4394ad],
  ]) {
    for (let i = 0; i < 64; i++) {
      path(pt((i * PI) / 32, d), pt(((i + 1) * PI) / 32, d), width, color);
    }
  }
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16;
    path(pt(a - 0.049, r - 0.245), pt(a, r - 0.15), 0.033, silver, 0.013);
    path(pt(a + 0.049, r - 0.245), pt(a, r - 0.15), 0.033, silver, 0.013);
    if (i % 4) continue;
    const extension = detail ? 1.27 : 0.65;
    for (const s of sides) {
      const knot = pt(a + s * 0.055, r + 0.12);
      path(knot, pt(a, r + extension), 0.075, 0x2a526f, 0.012);
      path(knot, pt(a, r - 0.84), 0.07, 0x346287, 0.012);
      path(pt(a, r - 0.86), pt(a + s * 0.2, r * 0.34), 0.04, 0x8abacd, 0.013);
    }
    path(pt(a, r - 0.43), pt(a, r + extension * 0.61), 0.075, 0x8be3ef, 0.018);
    if (detail) {
      const side = pt(a + 0.33, r * 0.47);
      path(side, pt(a, r * 0.12), 0.061, 0x366280, 0.014);
      path(side, pt(a + 0.78, r * 0.12), 0.05, 0x90bacc, 0.014);
    }
  }
}

function makeHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [t, a] of [
    [0, 1],
    [0.08, 0.7],
    [0.24, 0.31],
    [0.55, 0.087],
    [1, 0],
  ])
    grad.addColorStop(t, 'rgba(255,255,255,' + a + ')');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  return new T.CanvasTexture(c);
}

function garnish(room, x, y, z, r, kind) {
  // Used for luminous crystals and torchlight. Plates also tint the
  // ground at the same world positions without per-lantern lights.
  const fire = kind === flame;
  const m = new T.SpriteMaterial({
    map: room.tex,
    depthWrite: false,
    color: kind,
    transparent: true,
    opacity: fire ? 0.81 : 0.49,
    blending: T.AdditiveBlending,
  });
  const s = new T.Sprite(m);
  s.scale.set(r, r, 1);
  s.position.set(x, y, z);
  room.group.add(s);
  if (fire) room.flares.push(s);
  if (y > 4) return;
  const pool = new T.Mesh(
    new T.PlaneGeometry(r * 2.8, r * 2.7).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      map: room.tex,
      color: kind,
      depthWrite: false,
      transparent: true,
      opacity: fire ? 0.68 : 0.37,
      blending: T.AdditiveBlending,
    }),
  );
  pool.position.set(x, 0.022, z);
  room.group.add(pool);
}

function brazier(room, x, z, s = 1) {
  const { b, l } = room;
  for (const [y, w, d, c] of [
    [0.18, 0.66, 0.36, ink],
    [0.43, 0.54, 0.15, bevel],
    [0.56, 0.45, 0.12, darkGold],
    [1.13, 0.36, 1.04, basalt],
    [1.64, 0.43, 0.15, brass],
    [1.78, 0.5, 0.16, ink],
    [1.95, 0.63, 0.23, darkGold],
    [2.08, 0.68, 0.11, gold],
  ]) {
    b.add(pillar, x, y * s, z, w * s, d * s, w * s, c);
  }
  l.add(pillar, x, 2.15 * s, z, 0.57 * s, 0.08 * s, 0.57 * s, flame);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    b.add(
      shard,
      x + sin(a) * 0.58 * s,
      1.97 * s,
      z + cos(a) * 0.58 * s,
      0.122 * s,
      0.45 * s,
      0.122 * s,
      brass,
    );
  }
  const fire = new T.Mesh(room.fireGeo, room.fireMat);
  fire.position.set(x, 2.13 * s, z);
  fire.scale.setScalar(s);
  fire.userData.scale = s;
  room.fires.push(fire);
  room.group.add(fire);
  const side = abs(x) > 6 ? Math.sign(x) : 0;
  garnish(room, x - 0.29 * side, 2.49 * s, z + 0.48, 4.9 * s, flame);
}

// Generate each wall along its own local x axis, facing +z into the room.
// The frontmost rocks have their feet outside the collision rectangle.
function wall(room, x, z, angle, width) {
  const { b, l, r } = room;
  const first = b.positions.length;
  const j0 = l.positions.length;
  const count = Math.ceil(width / 2.1);
  b.at(x, 0, z, angle, () => {
    b.box(0, 10, -3.8, width + 3, 22, 1.5, ink);
    for (let i = 0; i < count; i++) {
      const px = width * ((i + 0.5) / count - 0.5);
      const w = width / count;
      const h = 5 + r() * 9;
      const shade = () => wallPaint[Math.floor(r() * wallPaint.length)];
      b.add(
        pillar,
        px,
        h * 0.5 - 1,
        -2.24,
        w * (0.78 + r() * 0.58),
        h + 2,
        1.2 + r() * 0.77,
        shade(),
        0,
        (r() - 0.5) * 0.22,
        r() * 0.27,
      );
      b.add(
        rock,
        px,
        2 + r(),
        -1.68,
        w * (0.6 + r() * 0.52),
        2 + r() * 3,
        1 + r() * 0.63,
        shade(),
        0,
        (r() - 0.5) * 0.97,
        r() * 0.32,
      );
      b.add(
        rock,
        px,
        10 + r() * 3,
        -1.5,
        w * 1.63,
        6 + r() * 4,
        2 + r(),
        shade(),
        0,
        (r() - 0.5) * 1.12,
        0.045,
      );
      b.add(rock, px, 14 + r() * 3, -2.52, 5, 7, 4.46, shade());
      for (let j = 0; j < 4; j++) {
        const q = px + (r() - 0.5) * 3;
        const y = 7 + r() * 5,
          a = 0.14 + r() * 0.34;
        b.add(
          shard,
          q,
          y,
          -0.13 - r() * 0.5,
          a,
          1.18 + r() * 4,
          a,
          lowerIce[i % 5],
          0,
          PI + (r() - 0.5) * 0.15,
          r() * 6,
        );
      }
      for (let j = 0; j < 9; j++) {
        const q = px + (r() - 0.5) * w,
          m = r() * 0.58;
        b.add(
          rock,
          q,
          0,
          r() * 0.9 - 0.64,
          m * 1.6,
          m * 0.68,
          m * 1.1,
          j % 3 ? shade() : snow,
          0,
          r(),
          r(),
          r(),
        );
      }
    }
  });
  l.at(x, 0, z, angle, () => {
    for (let i = 0; i < count; i++) {
      const px = width * ((i + 0.5) / count - 0.5),
        h = 4 + r() * 12;
      const a = r() - 0.5;
      l.add(shard, px, -0.17, -0.99 - r(), 0.48 + r(), h, 0.78, lowerIce[i % 5], 0, a * 0.22, r() * 0.69);
      l.add(
        shard,
        px + 0.18,
        h * 0.28,
        -0.83 - r(),
        0.08 + 0.13 * r(),
        h * 0.59,
        0.25,
        0x86ebf5,
        0,
        a * 0.3,
      );
      for (let j = 0; j < 3; j++) {
        const s = 0.068 + r() * 0.19;
        l.add(
          shard,
          px + (r() - 0.5) * 2,
          6 + r() * 4,
          -0.2 + r() * 0.48,
          s,
          1 + r() * 3,
          s,
          j === 0 ? 0xa5f7fe : 0x5789b4,
          0,
          PI + (r() - 0.5) * 0.14,
        );
      }
    }
  });
  // Cut basalt along the two jambs instead of letting the hidden rear
  // portions of a random boulder poke through the corridor.
  const lateral = abs(sin(angle)) > 0.5;
  for (const [coords, offset] of [
    [b.positions, first],
    [l.positions, j0],
  ]) {
    for (let i = offset; i < coords.length; i += 3) {
      const sign = x < 0 ? -1 : 1;
      const lift = coords[i + 1] > 5 ? 1.5 : coords[i + 1] < 0.4 ? 0.34 : 0;
      if (!lateral) {
        coords[i] = sign * max(3.31, abs(coords[i]));
        coords[i + 2] = angle === 0 ? min(coords[i + 2], z + lift) : max(coords[i + 2], z - lift);
      } else coords[i] = sign * max(3.32, abs(x) - lift, sign * coords[i]);
    }
  }
}
function cluster(room, x, z, s, lean) {
  const { r, b, l } = room;
  for (let i = 0; i < 10; i++) {
    const h = i ? (0.38 + r() ** 3 * 2.8) * s : 3.35 * s;
    const dx = (r() - 0.5) * 1.41,
      dz = (r() - 0.5) * 1.75;
    const w = min(0.62 * s, h * 0.24);
    const a = i ? dx * 0.81 : lean * 0.28;
    l.add(shard, x + dx, -0.11, z + dz, w, h, w * 0.79, lowerIce[i % 5], 0, a, r(), dz * 0.23);
    l.add(
      shard,
      x + dx * 0.98,
      -0.06,
      z + dz + 0.093,
      w * 0.41,
      h * 1.04,
      w * 0.77,
      0x8dfaff,
      0,
      a + 0.03,
      r(),
      dz * 0.23,
    );
    b.add(rock, x + dx * 1.5, 0.08, z + dz * 1.33, 0.67, 0.4, 0.76, i % 3 ? bevel : snow, 0, r(), r());
  }
  garnish(room, abs(x) < 9 ? x : x - lean * 1.35, 0.93 * s, z + 0.62, 5.39 * s, 0x3deaff);
}

function column(room, x, z, h, angle) {
  const { b, l } = room;
  for (const [y, w, d, c] of [
    [0.32, 1.09, 0.64, basalt],
    [0.71, 1.18, 0.14, bevel],
    [0.87, 0.96, 0.22, ink],
    [1.05, 0.99, 0.17, brass],
    [h / 2 + 0.07, 0.85, h - 2.1, slate],
    [1.35, 0.94, 0.18, ink],
    [h - 1.26, 0.95, 0.2, ink],
    [h - 0.93, 1.06, 0.34, bevel],
    [h - 0.61, 1.13, 0.21, brass],
    [h - 0.26, 1.23, 0.58, slate],
  ]) {
    b.add(pillar, x, y, z, w, d, w, c);
  }
  for (let i = 0; i < 8; i++) {
    const yaw = angle + (i * PI) / 4;
    b.at(x, 0, z, yaw, () => {
      b.box(0, h * 0.5, 0.79, 0.51, h - 3, 0.044, basalt);
      b.box(0.255, h * 0.5, 0.81, 0.041, h - 3, 0.046, bevel);
      for (const s of sides) {
        const k = s === 1 ? h - 1.51 : 1.51;
        line(
          b,
          [
            [-0.26, k],
            [0, k - s * 0.39],
            [0.26, k],
          ],
          0.82,
          0.067,
          0.059,
          brass,
        );
        line(
          b,
          [
            [-0.26, k - s * 0.21],
            [0, k - s * 0.6],
            [0.26, k - s * 0.21],
          ],
          0.82,
          0.039,
          0.053,
          gold,
        );
      }
    });
    if (i === 0 || i % 2 === 0) {
      l.at(x, 0, z, yaw, () => {
        diamond(l, 0, h * 0.5, 0.823, 0.24, 0.72, 0.048, blue);
        l.box(0, h * 0.5, 0.826, 0.035, h - 5.5, 0.047, 0x79cadd);
        l.add(jewel, 0, h * 0.5, 0.853, 0.115, 0.256, 0.092, frost);
      });
    }
  }
  b.add(rock, x, h + 2, z, 2.4, 3.39, 2.62, basalt);
}

function banner(room, x, z, top, angle) {
  const { b, l } = room;
  const h = 4.4;
  b.at(x, top, z, angle, () => {
    b.box(0, 0.07, 0, 2, 0.13, 0.15, brass);
    for (const s of sides) b.add(jewel, s, 0.07, 0, 0.16, 0.17, 0.17, gold);
    b.box(0, -h / 2, 0.021, 1.52, h, 0.096, 0x14346a);
    b.box(0, -h, 0.025, 1.067, 1.067, 0.084, 0x14346a, 0, PI / 4);
    for (const s of sides) {
      b.box(s * 0.63, -h * 0.5, 0.09, 0.09, h, 0.042, brass);
      b.box(s * 0.52, -h * 0.5, 0.09, 0.016, h, 0.042, gold);
      b.box(s * 0.73, -h * 0.52, 0.075, 0.067, h * 0.96, 0.057, 0x473852);
    }
  });
  l.at(x, top, z, angle, () => {
    line(
      l,
      [
        [-0.65, -h],
        [0, -h - 0.62],
        [0.65, -h],
      ],
      0.11,
      0.067,
      0.036,
      gold,
    );
    diamond(l, 0, -h * 0.45, 0.11, 0.38, 0.74, 0.07, 0xebac52);
    diamond(l, 0, -h * 0.45, 0.105, 0.14, 0.48, 0.04, 0x79d3de);
    for (const s of sides)
      line(
        l,
        [
          [s * 0.18, -0.35],
          [0, -0.77],
          [0, -1.5],
        ],
        0.108,
        0.05,
        0.032,
        gold,
      );
    for (let i = 0; i < 3; i++) diamond(l, 0, -3.11 - 0.41 * i, 0.106, 0.096, 0.172, 0.036, gold);
  });
}

function wheel(b, l, z, y, size, pale) {
  const rays = pale ? 12 : 8;
  const light = pale ? frost : gold;
  const layer = (d, w, c) => b.add(round, 0, y, z + w, d * size, d * size, 0.094, c);
  layer(1.135, 0.0, ink);
  layer(1.09, 0.055, brass);
  layer(1.032, 0.12, slate);
  layer(0.87, 0.19, ink);
  ring(b, 0, y, z + 0.239, 0.991 * size, 0.056, brass, 48);
  ring(l, 0, y, z + 0.247, 0.897 * size, 0.04, light, 48);
  ring(b, 0, y, z + 0.247, 0.799 * size, 0.049, bevel, 48);
  ring(l, 0, y, z + 0.26, 0.386 * size, 0.048, blue, 48);
  const step = (2 * PI) / rays;
  for (let i = 0; i < rays; i++) {
    const a = i * step,
      radius = size * (i % 2 ? 0.57 : 0.834);
    const pt = (angle, d) => [sin(angle) * d * size, y + cos(angle) * d * size];
    const end = [sin(a) * radius, y + cos(a) * radius];
    for (const s of sides) {
      const pts = [pt(a + s * step * 0.5, 0.15), pt(a + s * step * 0.215, 0.398), end];
      line(b, pts, z + 0.28, 0.118, 0.086, brass);
      line(l, pts, z + 0.33, 0.037, 0.05, light);
    }
    const [x, h] = pt(a, 0.947);
    l.box(x, h, z + 0.26, 0.064 * size, 0.064 * size, 0.053, light, 0, PI / 4 - a);
  }
  b.add(round, 0, y, z + 0.317, 0.29 * size, 0.29 * size, 0.15, darkGold);
  b.add(round, 0, y, z + 0.402, 0.25 * size, 0.25 * size, 0.068, brass);
  l.add(jewel, 0, y, z + 0.46, 0.14 * size, 0.255 * size, 0.21 * size, pale ? frost : 0xffcc5a);
}

function door(room, z, key) {
  const { b, l, night, glow, group } = room;
  const end = key === 'guards';
  for (const s of sides) {
    column(room, s * 4.12, z - 0.57, 9.2, 0);
    b.box(4.45 * s, 4.6, z - 1, 2.8, 9.2, 1.6, basalt);
    b.box(3.18 * s, 3.1, z - 0.22, 0.4, 6.4, 0.52, slate);
    b.box(3.28 * s, 3.1, z + 0.075, 0.081, 6.4, 0.18, brass);
    line(
      l,
      [
        [s * 3.01, 0.08],
        [s * 3.01, 6.21],
        [s * 2.54, 6.95],
        [s * 0.028, 8.12],
      ],
      z + 0.011,
      0.047,
      0.066,
      blue,
    );
    for (let i = 0; i < 5; i++) diamond(b, s * 3.34, 1.1 + i * 1.02, z + 0.176, 0.13, 0.32, 0.065, brass);
    line(
      b,
      [
        [s * 5.55, 6.12],
        [s * 2.9, 6.75],
        [0, 8.12],
      ],
      z - 0.166,
      0.88,
      0.95,
      ink,
    );
    line(
      b,
      [
        [s * 5.7, 6.44],
        [s * 2.9, 7.03],
        [0, 8.38],
      ],
      z + 0.149,
      0.19,
      0.47,
      gold,
    );
    line(
      b,
      [
        [s * 5.6, 8.71],
        [s * 4.6, 8.12],
        [s * 2.9, 8.1],
        [0, 9.52],
      ],
      z - 0.11,
      0.68,
      0.94,
      bevel,
    );
    line(
      b,
      [
        [s * 5.6, 8.96],
        [s * 4.7, 8.41],
        [s * 2.91, 8.36],
        [0, 9.82],
      ],
      z + 0.41,
      0.115,
      0.115,
      gold,
    );
    b.add(jewel, s * 5.35, 9.1, z + 0.22, 0.22, 0.56, 0.21, gold);
    banner(room, s * 5.9, z + 0.13, 6.92, 0);
    brazier(room, 5.15 * s, z + 0.29, 0.98);
  }
  b.box(0, 10.14, z - 0.69, 7.17, 4.8, 1, basalt);
  b.box(0, 7.87, z - 0.7, 6.7, 1.7, 0.97, slate);
  for (let i = -3; i <= 3; i++) b.add(rock, i * 1.57, 13.76 + room.r() * 2, z - 0.7, 3.57, 5.91, 4, basalt);
  wheel(b, l, z + 0.41, 7.76, 0.974, true);
  const body = new Batch(),
    lit = new Batch();
  body.box(0, 3.6, -0.35, 6.22, 7.39, 0.54, ink);
  for (let i = -3; i <= 3; i++) {
    body.box(i * 0.858, 3.6, -0.055, 0.826, 7.29, 0.118, i % 2 ? basalt : slate);
    body.box(i * 0.858, 3.5, 0.041, 0.7, 6.8, 0.085, basalt);
    for (const s of sides) body.box(i * 0.858 + s * 0.314, 3.55, 0.104, 0.048, 6.67, 0.07, bevel);
  }
  for (const s of sides) {
    for (const q of sides) {
      const points = [
        [s * 0.12, 3.05 + q * 2.91],
        [s * 1.18, 3.05 + q * 1.87],
        [s * 2.78, 3.05 + q * 2.52],
        [s * 2.78, 3.05 + q * 1.42],
        [s * 2.05, 3.05 + q * 1.11],
        [s * 2.82, 3.05 + q * 0.1],
      ];
      line(body, points, 0.134, 0.279, 0.133, ink);
      line(body, points, 0.215, 0.122, 0.083, brass);
      line(lit, points, 0.261, 0.038, 0.031, end ? frost : gold);
      diamond(body, s * 2.24, 3.05 + q * 2.91, 0.145, 0.42, 0.43, 0.077, gold);
    }
  }
  wheel(body, lit, 0.22, 3.05, 1.94, end);
  const moving = new T.Group();
  const slab = body.mesh(night);
  slab.castShadow = false;
  moving.add(slab, lit.mesh(glow));
  moving.position.z = z;
  group.add(moving);
  let t;
  return (p, dt) => {
    const open = p.vault?.[key] ? 1 : 0;
    if (t === undefined || !open) t = open;
    t = min(1, t + (open * dt) / 1.06);
    moving.position.y = -7.58 * (t * t * (3 - 2 * t));
    moving.visible = t < 1;
  };
}

function effigy(room, x, z, yaw) {
  const { b, l } = room;
  b.at(x, 0, z, yaw, () => {
    for (let i = 0; i < 3; i++)
      b.box(0, 0.4 + i * 0.72, 0, 4.7 - i * 0.33, 0.76, 4.35 - i * 0.26, i === 1 ? bevel : basalt);
    b.add(plinth, 0, 5.05, 0, 2.25, 6.33, 1.41, basalt);
    for (const s of sides) {
      b.add(rock, s * 1.43, 8.06, 0.23, 1.49, 1.49, 1.48, bevel);
      b.add(rock, s * 1.64, 6.88, 0.71, 1.15, 1.6, 0.91, slate);
      b.add(rock, s * 1.02, 6.76, 1.57, 1.37, 0.77, 0.83, basalt);
      b.add(rock, s * 0.58, 6.53, 1.91, 0.62, 0.47, 0.71, bevel);
      line(
        b,
        [
          [s * 1.3, 6.42],
          [s * 1.84, 2.36],
        ],
        0.83,
        0.47,
        0.52,
        slate,
      );
      line(
        b,
        [
          [s * 1.32, 6.34],
          [s * 1.86, 2.47],
        ],
        1.106,
        0.06,
        0.076,
        gold,
      );
      line(
        b,
        [
          [s * 0.62, 9.64],
          [s * 1.57, 10.13],
          [s * 2.18, 11.63],
        ],
        0.119,
        0.45,
        0.64,
        bevel,
      );
      line(
        b,
        [
          [s * 0.97, 9.85],
          [s * 1.69, 10.24],
          [s * 2.16, 11.67],
        ],
        0.43,
        0.09,
        0.09,
        gold,
      );
      b.add(shard, s * 2.17, 11.43, 0.12, 0.29, 1.18, 0.29, gold, 0, -s * 0.19);
    }
    b.add(pillar, 0, 9.41, 0.14, 1.15, 1.88, 1.02, slate);
    b.add(shard, 0, 10.27, 0.14, 1.25, 1.37, 1.12, basalt);
    b.add(pillar, 0, 9.39, 0.14, 1.19, 0.42, 1.04, ink);
    b.add(pillar, 0, 9.71, 0.14, 1.24, 0.12, 1.13, brass);
    b.add(jewel, 0, 9.27, 1.21, 0.38, 1.42, 0.24, brass);
    b.add(jewel, 0, 4.27, 2.09, 0.58, 2.98, 0.29, silver);
    b.box(0, 6.79, 2.11, 0.24, 2.1, 0.24, darkGold);
    line(
      b,
      [
        [-1.45, 6.29],
        [-0.58, 5.84],
        [0.58, 5.84],
        [1.45, 6.29],
      ],
      2.14,
      0.245,
      0.3,
      brass,
    );
  });
  l.at(x, 0, z, yaw, () => {
    for (const s of sides) l.box(0.59 * s, 9.36, 1.17, 0.48, 0.113, 0.18, frost, 0, 0.2 * s);
    l.add(jewel, 0, 7.89, 2.14, 0.24, 0.45, 0.25, frost);
    l.box(0, 4.35, 2.41, 0.071, 2.46, 0.053, blue);
  });
}
function throne(room) {
  const { b, l, r } = room;
  b.box(0, 12, -86, 38, 27, 2, ink);
  for (const s of sides) {
    effigy(room, s * 8.82, -84.91, -s * 0.22);
    cluster(room, 12.48 * s, -85.1, 2.4, s);
    cluster(room, 5.72 * s, -84.59, 0.89, s);
    brazier(room, s * 5.02, -84.34, 1.54);
    column(room, s * 13.99, -84.81, 15.3, 0);
    for (let i = 0; i < 8; i++) {
      const x = s * (i * 1.4 + 0.7);
      b.add(pillar, x, 5, -85.41, 0.97, 12 + r() * 14, 0.91, wallPaint[i % 5]);
      l.add(shard, x, 4.84, -84.6, 0.76, 5 + r() * 13, 0.73, lowerIce[i % 5], 0, s * -0.15);
    }
  }
  wheel(b, l, -83.56, 9.2, 5.2, true);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    l.add(jewel, 6.15 * sin(a), 9.2 + 6.15 * cos(a), -83.31, 0.24, 1.45, 0.22, frost, 0, -a);
  }
  for (let j = 0; j < 3; j++) ring(b, 0, 9.2, -83.57 - j * 0.14, 6.25 + j * 0.54, 0.19, brass, 48);
  garnish(room, 0, 9.2, -82.37, 18, 0x9affff);
  l.add(jewel, 0, 4.5, -83, 0.67, 3.77, 0.67, blue);
  l.add(jewel, 0, 4.5, -82.92, 0.45, 3.58, 0.79, frost);
  b.add(plinth, 0, 0.61, -84.44, 3.5, 1.41, 1.13, basalt);
}

function dust(scene, tex, r) {
  const geometry = new T.BufferGeometry();
  const coords = [];
  for (let i = 0; i < 1200; i++) coords.push((r() - 0.5) * 30, r() * 13, -84 + r() * 88);
  geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  const material = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, glow: { value: tex } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying float intensity;
      void main(){
        vec3 p=position;
        float phase=p.z*19.+p.x*1.3;
        p.y=mod(p.y-.17*clock,13.);
        p.x+=.61*sin(phase+clock*.68);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((82.+36.*sin(phase))/(-v.z),1.,24.);
        intensity=(.55+.36*sin(phase+clock*1.54))*smoothstep(.23,2.,-v.z)*(1.-smoothstep(12.,37.,-v.z));
      }
    `,
    fragmentShader: `
      varying float intensity;
      uniform sampler2D glow;
      void main(){
        gl_FragColor=vec4(.66,.98,1.,texture2D(glow,gl_PointCoord).a*intensity);
      }
    `,
  });
  scene.add(new T.Points(geometry, material));
  return (time) => {
    material.uniforms.clock.value = time;
  };
}

function hall(scene, base, mode, width, start, end) {
  const b = new Batch(),
    l = new Batch();
  const { r, night, glow } = base;
  const group = new T.Group();
  const room = { ...base, b, l, group, flares: [], fires: [] };
  scene.add(group);
  b.shade = (v, n) =>
    max(0.34, min(1.37, 0.59 + 0.46 * (1 - v.y / 19) + 0.16 * n.y + 0.17 * sin(v.x * 1.01 + v.z * 0.61)));
  l.shade = (v, n, uv) => max(0.18, min(1.32, 0.69 + 0.43 * uv + 0.38 * n.x - 0.02 * max(0, v.y - 6)));
  const mid = (start + end) * 0.5;
  const length = start - end;
  const boss = mode === 2;
  b.box(0, 17, mid, width * 2 + 10, 2, length + 3, ink);
  for (let i = 0; i < 88; i++) {
    const x = (r() - 0.5) * (2 * width + 4);
    b.add(
      rock,
      x,
      16,
      mid + (r() - 0.5) * length,
      1.4 + r() * 4,
      1 + r() * 4,
      1.8 + r() * 3,
      wallPaint[i % 5],
    );
  }
  for (const s of sides) {
    wall(room, width * s, mid, (-s * PI) / 2, length);
    if (!boss) wall(room, s * (width + 3.3) * 0.5, end, 0, width - 3.3);
    wall(room, s * (width + 3.3) * 0.5, start, PI, width - 3.3);
    for (const f of boss ? [0.17, 0.49, 0.79] : [0.24, 0.71]) {
      const z = start - length * f;
      const x = s * (width + 1.04);
      column(room, x, z, boss ? 13.7 : 10.6, (-s * PI) / 2);
      banner(room, x - s * 1.13, z, 7.6, (-s * PI) / 2);
      brazier(room, x - s * 0.94, z, boss ? 1.29 : 0.99);
      cluster(room, x, z + 2.65, boss ? 1.56 : 1.17, s);
      cluster(room, x, z - 2.23, 0.77, s);
    }
    if (!mode) cluster(room, s * 7.6, end - 0.82, 1.18, s);
    if (!boss) {
      wall(room, s * 3.93, end - 2.9, (-s * PI) / 2, 6);
      b.box(s * 3.82, 2.97, end - 2.94, 0.89, 6, 6.1, slate);
      b.box(s * 3.24, 1, end - 2.94, 0.39, 2, 6.1, ink);
      l.box(s * 3.011, 2.04, end - 2.94, 0.051, 0.063, 6, blue);
      l.box(s * 3.011, 0.21, end - 2.94, 0.054, 0.052, 6, blue);
      for (let i = 1; i < 5; i++) {
        b.box(s * 3.24, 3, end - 1.5 * i, 0.42, 6, 0.34, basalt);
        l.box(s * 3, 2.48, end - 1.5 * i, 0.1, 0.82, 0.075, frost);
      }
    }
  }
  if (!boss) b.box(0, 10.2, end - 2.95, 8, 7, 6, ink);
  if (!mode) {
    for (const s of sides) {
      column(room, s * 4.56, start + 0.56, 8.5, PI);
      wall(room, s * 3.86, 7, (-s * PI) / 2, 8.9);
      cluster(room, s * 3.67, 5, 0.87, s);
      l.box(s * 3.01, 3.2, start + 0.025, 0.086, 6.4, 0.088, frost);
    }
    b.box(0, 9.8, 7, 8, 6.61, 9, basalt);
    l.box(0, 5, 11.22, 8, 11, 0.5, 0xd4ffff);
    for (let j = 0; j < 10; j++) {
      const side = j % 2 ? -1 : 1;
      const px = side * (0.24 + r() * 3.34);
      const mountain = new T.ConeGeometry(1, 1, 6, 5).translate(0, 0.5, 0).toNonIndexed();
      const offset = l.colors.length;
      const h = 2.2 + r() * 1.5 + abs(px) * 0.78;
      const tint = j < 4 ? 0xb9e2f3 : 0x80abc9;
      l.add(mountain, px, -0.1, 10.84 - j * 0.22, 2.46, h, 1.08, tint, 0, side * 0.12);
      const cap = new T.Color(0xf6fdff);
      for (let i = 0; i < mountain.attributes.position.count; i++) {
        const vert = mountain.attributes.position;
        const y = vert.getY(i) + Math.sin(vert.getX(i) * 7.94) * 0.12;
        if (y > 0.65) cap.toArray(l.colors, offset + i * 3);
      }
    }
    for (const s of sides) {
      for (let i = 0; i < 9; i++) {
        const x = s * (0.71 + r() * 2.62),
          z = 7.71 + r() * 0.72;
        const h = 0.48 + r() * 1.1;
        const tint = z < 8 ? 0x427594 : 0x6e9db9;
        for (let tier = 0; tier < 3; tier++) {
          const w = (0.27 - 0.05 * tier) * h;
          l.add(shard, x, tier * h * 0.22, z, w, h * 0.65, w, tint);
        }
      }
      for (let i = 0; i < 11; i++) {
        const x = s * (0.03 + r() * 3.2);
        l.add(shard, x, 6.72, 4.12, 0.14, 0.45 + r() * 0.86, 0.15, 0x78beda, 0, PI);
      }
    }
    b.box(0, -0.5, 7, 8, 0.99, 9, bevel);
    inlay(l, start, 2.25, false);
    garnish(room, 0, 3.25, 7.82, 16, 0xa4ffff);
  }
  const movement = boss ? null : door(room, end, mode ? 'guards' : 'solved');
  if (boss) throne(room);
  inlay(l, boss ? -68 : mode ? mid : -10.4, boss ? 10.15 : mode ? 7.1 : 5.79, boss);
  const stone = b.mesh(night);
  stone.castShadow = false;
  const emissive = l.mesh(glow);
  emissive.castShadow = emissive.receiveShadow = false;
  group.add(stone, emissive);
  return (p, dt, time) => {
    if (movement) movement(p, dt);
    group.visible =
      p.z >= end - 24 &&
      p.z <= start + 47 &&
      (mode === 0 || p.vault?.solved || p.z < -18) &&
      (mode !== 2 || p.vault?.guards || p.z < -44);
    if (!group.visible) return;
    room.fires.forEach((f, i) => {
      const t = time * 7.54 + i * 3.19;
      f.rotation.z = sin(t * 1.71) * 0.137;
      f.rotation.y = time + i;
      f.scale.y = f.userData.scale * (1 + 0.144 * sin(t * 1.84) + 0.179 * sin(t));
      room.flares[i].material.opacity = 0.81 + 0.085 * sin(t) + 0.078 * sin(t * 1.76);
    });
  };
}

export function iceHalls(scene) {
  const r = randomStream(6769),
    tex = makeHalo();
  const night = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const glow = new T.MeshBasicMaterial({
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetUnits: -2,
    polygonOffsetFactor: -1,
  });
  night.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 slab;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nslab=(modelMatrix*vec4(position,1.)).xyz;',
      );
    s.fragmentShader =
      'varying vec3 slab;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 v=slab;
      float x=abs(v.x);
      float w=v.z>-21.?9.:(v.z>-48.?11.:15.);
      float wall=abs(x-w);
      float along=v.z>-21.?min(abs(v.z+2.28),abs(v.z+12.62)):
        (v.z>-48.?min(abs(v.z+29.04),abs(v.z+38.91)):min(abs(v.z+56.61),min(abs(v.z+67.17),abs(v.z+77.07))));
      float door=min(abs(v.z+19.),min(abs(v.z+45.),abs(v.z+84.)));
      vec2 lamp=vec2(min(length(vec2(wall,along)),length(vec2(x-5.14,door))),v.y-2.65);
      float heat=1.-smoothstep(.09,4.2,length(lamp));
      float band=fract(v.y*1.4+v.x*.31+v.z*.58+.32*sin(v.x*2.+v.z*1.3)+.15*sin(v.y*5.42-v.z*2.85));
      float cleft=1.-smoothstep(.012,.06+fwidth(band)*.37,band);
      float edge=smoothstep(.75,1.,band);
      float fade=1.-smoothstep(11.,25.,-vViewPosition.z);
      float backlit=.5+.5*sin(v.z*2.63+sin(v.x*.83+v.y*.32));
      float pool=1.-smoothstep(0.,4.8,abs(v.y-1.6));
      outgoingLight*=1.-.22*cleft*fade+.057*edge*fade;
      outgoingLight+=vec3(.023,.145,.205)*pool*backlit*backlit;
      outgoingLight+=vec3(1.,.38,.066)*heat*heat*.65;
      outgoingLight+=vec3(.10,.29,.43)*smoothstep(4.,16.,v.y)*(.34+.66*backlit);
      #include <opaque_fragment>
    `,
      );
  };
  const flameBatch = new Batch();
  for (let i = 0; i < 7; i++) {
    const a = (i * PI) / 3;
    const h = i ? 0.48 + r() * 0.39 : 1.21;
    flameBatch.add(
      shard,
      i ? 0.24 * cos(a) : 0,
      0,
      i ? 0.24 * sin(a) : 0,
      0.19,
      h,
      0.24,
      i % 2 ? flame : ivory,
      0,
      r() * 0.47 - 0.26,
      a,
    );
  }
  const base = {
    r,
    night,
    glow,
    tex,
    fireGeo: flameBatch.geometry(),
    fireMat: new T.MeshBasicMaterial({ vertexColors: true }),
  };
  frozenFloor(scene, r);
  const drift = dust(scene, tex, r);
  const halls = [
    hall(scene, base, 0, 9, 3, -19),
    hall(scene, base, 1, 11, -24, -45),
    hall(scene, base, 2, 15, -51, -84),
  ];
  return (p, dt, time) => {
    for (const update of halls) update(p, dt, time);
    drift(time);
  };
}
