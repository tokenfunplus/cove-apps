import * as T from './three.js';

const tau = Math.PI * 2;
const coral = 0xf78380,
  berry = 0xd4535a,
  cream = 0xfff5dc,
  teal = 0x559d9a,
  mint = 0x91e1ce;
const brass = 0xffcb79,
  silver = 0xf4ffff;
const up = new T.Vector3(0, 1, 0);

function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// A small reflection map keeps bright highlights on the curved metal surfaces
// even where the moving claw is silhouetted against the lighted wall.
function metalMap() {
  return texture(256, 256, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 256);
    for (const [f, color] of [
      [0, '#637783'],
      [0.08, '#b7c9d9'],
      [0.24, '#fcffff'],
      [0.4, '#aed4dc'],
      [0.48, '#fbfdff'],
      [0.52, '#59667c'],
      [0.61, '#485466'],
      [0.72, '#a89d91'],
      [0.85, '#ffe1c3'],
      [0.94, '#8c7470'],
      [1, '#463442'],
    ])
      sky.addColorStop(f, color);
    g.fillStyle = sky;
    g.fillRect(0, 0, 256, 256);
    const wrap = g.createLinearGradient(0, 0, 256, 0);
    for (const [f, color] of [
      [0, '#454654'],
      [0.12, '#3b394ac3'],
      [0.15, '#fdfaff'],
      [0.22, '#fff7ebbb'],
      [0.3, '#ffffff00'],
      [0.61, '#fff0'],
      [0.75, '#2c3948cc'],
      [0.83, '#fffffff8'],
      [0.92, '#466078ca'],
      [1, '#4a545d'],
    ])
      wrap.addColorStop(f, color);
    g.fillStyle = wrap;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#fff';
    g.beginPath();
    g.ellipse(82, 60, 46, 15, -0.51, 0, tau);
    g.fill();
  });
}

function mural() {
  return texture(1200, 990, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 990);
    sky.addColorStop(0, '#61bfcb');
    sky.addColorStop(0.6, '#b5e8df');
    sky.addColorStop(1, '#f5f2c6');
    g.fillStyle = sky;
    g.fillRect(0, 0, 1200, 990);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    function puff(x, y, r, fill, outline) {
      g.save();
      g.translate(x, y);
      g.scale(r, r);
      const cloud = new Path2D(
        'M-2 0 C-3 0 -3 -1.55 -1.71 -1.35 C-1.68 -3 1.21 -3.4 1.25 -1.37 C2.9 -1.86 3 -.08 1.92 0Z'
      );
      g.fillStyle = fill;
      g.fill(cloud);
      if (outline) {
        g.lineWidth = 0.055;
        g.strokeStyle = '#92cfc9';
        g.setLineDash([0.12, 0.13]);
        g.stroke(cloud);
      }
      g.restore();
    }
    for (let y = 70; y < 830; y += 136)
      for (let x = y % 272 === 70 ? 55 : 123; x < 1200; x += 136) {
        g.beginPath();
        for (let j = 0; j < 8; j++) {
          const a = (j * tau) / 8;
          const r = j % 2 ? 4 : 13;
          g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
        }
        g.fillStyle = '#ffffe99f';
        g.fill();
        g.beginPath();
        g.arc(x + 54, y + 62, 4, 0, tau);
        g.fillStyle = '#ffffff80';
        g.fill();
      }
    puff(58, 528, 78, '#ffffff7a');
    puff(930, 580, 42, '#ffffff7a');
    puff(1140, 376, 42, '#ffffffa3');
    puff(384, 200, 36, '#ffffff76');
    puff(600, 940, 142, '#e3f7ec');
    puff(87, 1022, 132, '#fcfff3', true);
    puff(1119, 1051, 162, '#fcfff3', true);
    g.fillStyle = '#fcfff3';
    g.fillRect(0, 925, 1200, 65);
    for (const [x, y, r] of [
      [102, 191, 49],
      [233, 287, 31],
      [964, 260, 46],
      [1102, 164, 31],
    ]) {
      g.lineWidth = 5;
      g.strokeStyle = '#638f9780';
      g.beginPath();
      g.moveTo(x + 2, 0);
      g.lineTo(x + 2, y);
      g.stroke();
      g.strokeStyle = '#fff9df';
      g.lineWidth = 3;
      g.stroke();
      g.save();
      g.translate(x, y);
      g.rotate(x > 600 ? 0.18 : -0.18);
      g.beginPath();
      for (let j = 0; j < 10; j++) {
        const a = (j * tau) / 10,
          l = (j % 2 ? 0.56 : 1) * r;
        g.lineTo(l * Math.sin(a), -l * Math.cos(a));
      }
      g.closePath();
      g.strokeStyle = '#fff6cb';
      g.lineWidth = 12;
      g.shadowColor = '#467c8773';
      g.shadowOffsetY = 7;
      g.shadowBlur = 4;
      g.stroke();
      g.shadowColor = 'transparent';
      g.lineWidth = 7;
      g.strokeStyle = g.fillStyle = '#ffd570';
      g.fill();
      g.stroke();
      g.restore();
    }
    const edges = g.createLinearGradient(0, 0, 1200, 0);
    for (const f of [0, 1]) {
      edges.addColorStop(f, '#34748675');
      edges.addColorStop(f ? 0.94 : 0.06, '#48959500');
    }
    g.fillStyle = edges;
    g.fillRect(0, 0, 1200, 990);
  });
}

function playfield() {
  return texture(960, 672, (g) => {
    g.fillStyle = '#fae7c6';
    g.fillRect(0, 0, 960, 672);
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 7; j++) {
        if ((i + j) % 2) {
          g.fillStyle = '#ffefd7';
          g.fillRect(i * 96, j * 96, 96, 96);
        }
      }
    }
    g.lineWidth = 3;
    g.strokeStyle = '#fffaf0';
    g.setLineDash([9, 7]);
    for (let i = 1; i < 10; i++) {
      g.moveTo(96 * i, 0);
      g.lineTo(96 * i, 672);
      g.moveTo(0, 96 * i);
      g.lineTo(960, 96 * i);
    }
    g.stroke();
    const shade = g.createLinearGradient(0, 0, 0, 672);
    shade.addColorStop(0, '#a561545e');
    shade.addColorStop(0.11, '#efe3c000');
    shade.addColorStop(0.94, '#efe3c000');
    shade.addColorStop(1, '#96584c66');
    g.fillStyle = shade;
    g.fillRect(0, 0, 960, 672);
    g.clearRect(0, 396, 276, 276);
  });
}

// Batch the painted parts of each rigid assembly so decorative bulbs, screws
// and trim do not each require a draw call.
function assembly(parent, material) {
  const positions = [],
    normals = [],
    colors = [],
    indices = [];
  function add(shape, tint, x, y, z) {
    const color = new T.Color(tint);
    const first = positions.length / 3;
    const { position, normal } = shape.attributes;
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i) + x, position.getY(i) + y, position.getZ(i) + z);
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      colors.push(color.r, color.g, color.b);
    }
    const tri = shape.index;
    for (let j = 0; j < (tri?.count ?? position.count); j++) indices.push(first + (tri ? tri.getX(j) : j));
    shape.dispose();
  }
  function orb(tint, x, y, z, r, ry = r, rz = r) {
    add(new T.SphereGeometry(1, 14, 10).scale(r, ry, rz), tint, x, y, z);
  }
  function bar(tint, x, y, z, w, h, d, r) {
    // Round the corners of an inset cuboid, preserving flat, straight faces.
    const shape = new T.BoxGeometry(w, h, d, 5, 5, 5);
    const { position, normal } = shape.attributes;
    const inner = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
    const p = new T.Vector3(),
      q = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i);
      for (const k of ['x', 'y', 'z']) {
        const half = inner[k] + r;
        const span = Math.round((1 - Math.abs(p[k]) / half) * 2.5);
        p[k] = Math.sign(p[k]) * (half - (r * span) / 2);
        q[k] = T.MathUtils.clamp(p[k], -inner[k], inner[k]);
      }
      p.sub(q).normalize();
      normal.setXYZ(i, p.x, p.y, p.z);
      p.multiplyScalar(r).add(q);
      position.setXYZ(i, p.x, p.y, p.z);
    }
    add(shape, tint, x, y, z);
  }
  function build() {
    const shape = new T.BufferGeometry();
    for (const [name, values] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ]) {
      shape.setAttribute(name, new T.Float32BufferAttribute(values, 3));
    }
    shape.setIndex(indices);
    const mesh = new T.Mesh(shape, material);
    parent.add(mesh);
    return mesh;
  }
  return { add, bar, orb, build };
}

function star(r) {
  const badge = new T.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = (i * tau) / 10,
      l = i % 2 ? r * 0.56 : r;
    const x = Math.sin(a) * l,
      y = Math.cos(a) * l;
    if (!i) badge.moveTo(x, y);
    else badge.lineTo(x, y);
  }
  return new T.ExtrudeGeometry(badge, {
    depth: 0.016,
    bevelSize: 0.018,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
}

function cabinet(root, enamel, metal) {
  const face = assembly(root, enamel);
  const accents = assembly(root, metal);
  const lights = assembly(root, new T.MeshBasicMaterial({ vertexColors: true }));
  const shine = assembly(
    root,
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.36, depthWrite: false })
  );
  const drop = assembly(root, new T.MeshBasicMaterial({ vertexColors: true }));
  const chase = assembly(root, new T.MeshBasicMaterial({ vertexColors: true }));
  const backdrop = new T.Mesh(new T.PlaneGeometry(8, 6.55), new T.MeshBasicMaterial({ map: mural() }));
  backdrop.position.set(0, 3.275, -2.8);
  const pad = new T.Mesh(
    new T.PlaneGeometry(8, 5.6),
    new T.MeshBasicMaterial({ map: playfield(), alphaTest: 0.5 })
  );
  pad.rotation.x = -Math.PI / 2;
  root.add(backdrop, pad);
  face.bar(berry, 0, -0.44, 2.78, 8.68, 0.6, 0.42, 0.13);
  face.bar(coral, 0, -0.32, 2.81, 8.72, 0.53, 0.46, 0.15);
  face.bar(cream, 0, -0.04, 2.89, 8.74, 0.15, 0.24, 0.07);
  face.bar(mint, 0, 0.024, 2.88, 8.51, 0.071, 0.22, 0.034);
  face.bar(cream, 0, 6.35, -2.85, 8.54, 0.36, 0.32, 0.14);
  face.bar(coral, 0, 6.51, -2.85, 8.72, 0.22, 0.33, 0.099);
  face.bar(teal, 0, 6.16, -2.85, 8.1, 0.09, 0.17, 0.04);
  for (const s of [-1, 1]) {
    const x = 4.18 * s;
    face.bar(coral, x, 3.03, -2.89, 0.39, 7.03, 0.39, 0.185);
    face.bar(coral, x, 3.09, 2.8, 0.36, 6.53, 0.34, 0.162);
    face.bar(berry, x, 3.11, 2.94, 0.21, 5.52, 0.1, 0.05);
    face.bar(coral, x, 6.32, 0, 0.39, 0.32, 5.95, 0.155);
    face.bar(cream, x, 6.11, 0, 0.24, 0.14, 5.66, 0.06);
    face.bar(coral, x, -0.28, 0, 0.39, 0.78, 5.94, 0.18);
    face.bar(cream, x, 0.027, 0, 0.4, 0.18, 5.85, 0.084);
    face.bar(mint, x, 6.22, 2.8, 0.4, 0.43, 0.39, 0.16);
    face.bar(cream, x, 0.19, 2.8, 0.41, 0.38, 0.4, 0.15);
    accents.orb(brass, x, 6.24, 2.987, 0.11, 0.11, 0.05);
    accents.orb(brass, x, 0.2, 2.995, 0.102, 0.102, 0.05);
    accents.bar(silver, x, 6.469, 0, 0.094, 0.083, 5.32, 0.039);
    for (const front of [-1, 1]) {
      accents.orb(brass, x, 6.49, front * 2.65, 0.113, 0.062, 0.113);
    }
    for (let i = 0; i < 2; i++) {
      const glint = new T.Shape();
      const xx = 3.984,
        yy = s > 0 ? 5.25 : 5.9,
        span = i ? 0.11 : 0.29;
      glint.moveTo(s * xx, yy);
      glint.lineTo(s * (xx - span), yy);
      glint.lineTo(s * (xx - span - 0.33), yy - 0.73);
      glint.lineTo(s * xx, yy - 0.73);
      shine.add(new T.ShapeGeometry(glint), 0xffffff, 0, -0.96 * i, 2.95);
    }
    for (let i = 0; i < 12; i++) {
      const y = 0.57 + i * 0.46;
      accents.orb(brass, x, y, 2.975, 0.102, 0.102, 0.046);
      (i % 2 ? lights : chase).orb(i % 2 ? 0xfff7c4 : 0xfffdf3, x, y, 3, 0.078, 0.078, 0.051);
    }
    lights.bar(0xfff8e8, s * 1.27, -0.335, 3.04, 1.58, 0.048, 0.034, 0.017);
    accents.add(star(0.072), brass, s * 0.48, -0.32, 3.057);
  }
  face.orb(berry, 0, -0.313, 3.015, 0.33, 0.31, 0.05);
  face.orb(cream, 0, -0.298, 3.043, 0.3, 0.286, 0.068);
  accents.add(star(0.2), brass, 0, -0.3, 3.11);
  face.bar(berry, 3.05, -0.335, 3, 0.88, 0.32, 0.23, 0.108);
  face.bar(cream, 3.05, -0.32, 3.03, 0.79, 0.28, 0.2, 0.098);
  face.bar(0x613e4a, 3.05, -0.32, 3.115, 0.5, 0.098, 0.062, 0.029);

  // The floor cutout is the full size of the open well. The deck and its
  // transparent divider share their inner boundaries with the physics.
  face.bar(0x27495b, -2.85, -0.69, 1.65, 2.3, 0.1, 2.3, 0.02);
  face.bar(0x3b7279, -2.85, -0.35, 0.475, 2.3, 0.7, 0.05, 0.02);
  face.bar(0x3b7279, -1.68, -0.35, 1.65, 0.05, 0.7, 2.3, 0.02);
  const panes = assembly(
    root,
    new T.MeshPhongMaterial({ vertexColors: true, opacity: 0.2, transparent: true, depthWrite: false })
  );
  for (const y of [0.03, 0.48]) {
    face.bar(y > 0.25 ? mint : teal, -2.85, y, 0.5, 2.39, 0.105, 0.115, 0.048);
    face.bar(y > 0.25 ? mint : teal, -1.7, y, 1.65, 0.11, 0.105, 2.4, 0.047);
  }
  panes.bar(0x8bfcff, -2.85, 0.25, 0.5, 2.3, 0.44, 0.035, 0.015);
  panes.bar(0x8bfcff, -1.7, 0.25, 1.65, 0.035, 0.44, 2.3, 0.015);
  face.bar(teal, -1.7, 0.25, 0.5, 0.105, 0.58, 0.105, 0.045);
  face.bar(teal, -1.7, 0.25, 2.79, 0.105, 0.58, 0.105, 0.045);
  accents.orb(brass, -1.7, 0.51, 0.5, 0.075);
  accents.orb(brass, -1.7, 0.51, 2.79, 0.075);
  face.bar(teal, -2.85, -0.31, 3.033, 1.97, 0.48, 0.14, 0.065);
  for (let i = -1; i <= 1; i++)
    for (const s of [-1, 1]) {
      drop.add(
        new T.BoxGeometry(0.263, 0.083, 0.028).rotateZ(s * 0.55),
        0xffefa2,
        -2.85 + 0.55 * i + 0.1 * s,
        -0.315,
        3.12
      );
    }
  for (const s of [-1, 1]) {
    // Raised chevrons remain visible at both shallow and steep sight lines.
    for (let i = 0; i < 2; i++) {
      drop.add(
        new T.BoxGeometry(0.72, 0.026, 0.151).rotateY(s * 0.53),
        0xa2f2dc,
        -2.85 + 0.29 * s,
        -0.624,
        1.08 + i * 0.51
      );
    }
  }
  face.build();
  accents.build();
  panes.build();
  lights.build();
  const pane = shine.build();
  const arrows = drop.build();
  const bulbs = chase.build();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  return ({ time = 0, phase, angle = 0 }) => {
    const returning = phase === 'return' || phase === 'release' || phase === 'won';
    const pulse = returning && !reduce.matches ? 0.5 + 0.5 * Math.cos(time * 11) : 1;
    arrows.material.color.setRGB(0.68 + 0.32 * pulse, 0.78 + 0.22 * pulse, 0.79 + 0.21 * pulse);
    bulbs.material.color.setRGB(1, 0.48 + 0.52 * pulse, 0.22 + 0.78 * pulse);
    pane.material.opacity = 0.29 * (1 - T.MathUtils.smoothstep(angle, 0.66, 1.1));
  };
}

function mechanism(root, enamel, metal) {
  const rail = new T.Group(),
    carriage = new T.Group(),
    hub = new T.Group(),
    cord = new T.Group();
  root.add(rail, hub, cord);
  rail.add(carriage);
  const beamMaterial = metal.clone();
  beamMaterial.transparent = true;
  beamMaterial.depthWrite = false;
  const beam = assembly(rail, beamMaterial);
  beam.bar(silver, 0, 6.395, 0, 8.26, 0.12, 0.15, 0.058);
  beam.bar(0x7294a1, 0, 6.32, 0, 8.26, 0.09, 0.1, 0.042);
  for (const s of [-1, 1]) {
    beam.bar(brass, s * 4.122, 6.42, 0, 0.267, 0.241, 0.29, 0.113);
  }
  const crossbar = beam.build();
  const motor = assembly(carriage, enamel);
  motor.bar(teal, 0, 6.37, 0, 0.78, 0.31, 0.52, 0.135);
  motor.bar(mint, 0, 6.405, 0, 0.75, 0.26, 0.54, 0.123);
  motor.bar(cream, 0, 6.25, 0, 0.57, 0.12, 0.36, 0.06);
  motor.orb(0x4e6071, 0, 6.22, 0, 0.125, 0.13, 0.13);
  motor.orb(cream, 0, 6.365, 0.257, 0.152, 0.081, 0.026);
  motor.bar(teal, 0, 6.532, 0, 0.47, 0.021, 0.161, 0.01);
  for (let i = -1; i <= 1; i++) motor.orb(i === 0 ? cream : brass, i * 0.125, 6.542, 0, 0.043, 0.02, 0.043);
  for (const s of [-1, 1]) motor.orb(teal, s * 0.247, 6.365, 0.266, 0.035, 0.035, 0.016);
  motor.build();
  // Extend a real coil around the load-bearing cable as the spool unwinds.
  const cable = assembly(cord, metal);
  cable.add(new T.CylinderGeometry(0.04, 0.04, 1, 12), 0x646478, 0, 0.5, 0);
  const helix = [];
  for (let i = 0; i <= 116; i++) {
    const a = (i * tau) / 14.5;
    helix.push(new T.Vector3(0.086 * Math.cos(a), i / 116, 0.086 * Math.sin(a)));
  }
  cable.add(new T.TubeGeometry(new T.CatmullRomCurve3(helix), 116, 0.021, 6, false), 0x727a94, 0, 0, 0);
  cable.build();

  const trim = assembly(hub, metal);
  const shell = assembly(hub, enamel);
  function lathe(batch, tint, profile) {
    batch.add(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        36
      ),
      tint,
      0,
      0,
      0
    );
  }
  lathe(trim, silver, [
    [0, -0.04],
    [0.26, -0.04],
    [0.3, 0],
    [0.3, 0.46],
    [0.14, 0.51],
    [0.14, 0.56],
    [0, 0.56],
  ]);
  lathe(shell, coral, [
    [0.27, 0.03],
    [0.37, 0.078],
    [0.414, 0.16],
    [0.405, 0.31],
    [0.364, 0.4],
    [0.26, 0.475],
    [0.165, 0.51],
    [0, 0.51],
  ]);
  lathe(shell, cream, [
    [0.412, 0.16],
    [0.427, 0.175],
    [0.427, 0.285],
    [0.402, 0.31],
  ]);
  lathe(trim, brass, [
    [0.26, 0.01],
    [0.363, 0.04],
    [0.38, 0.063],
    [0.38, 0.091],
    [0.36, 0.11],
  ]);
  lathe(trim, brass, [
    [0.18, 0.46],
    [0.21, 0.483],
    [0.21, 0.502],
    [0.172, 0.523],
    [0.11, 0.535],
  ]);
  shell.orb(berry, 0, 0.24, 0.39, 0.222, 0.222, 0.064);
  shell.orb(teal, 0, 0.25, 0.409, 0.195, 0.195, 0.067);
  shell.add(star(0.138), 0xffdf70, 0, 0.25, 0.474);
  for (const s of [-1, 1]) shell.orb(cream, s * 0.27, 0.346, 0.295, 0.029);
  shell.build();
  trim.build();

  // Each section is aligned to the same endpoints used for claw contacts.
  const steel = metal.clone(),
    tips = enamel.clone();
  steel.vertexColors = tips.vertexColors = false;
  const rod = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 16), steel, 9);
  const joint = new T.InstancedMesh(new T.SphereGeometry(1, 16, 10), steel, 9);
  const rubber = new T.InstancedMesh(new T.SphereGeometry(1, 16, 10), tips, 3);
  for (const mesh of [rod, joint, rubber]) {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(mesh);
  }
  for (let i = 0; i < 9; i++) {
    rod.setColorAt(i, new T.Color(i % 3 === 2 ? brass : silver));
    joint.setColorAt(i, new T.Color(i % 3 === 1 ? brass : silver));
    if (i < 3) rubber.setColorAt(i, new T.Color(coral));
  }
  const p = new T.Vector3(),
    v = new T.Vector3(),
    q = new T.Quaternion(),
    scale = new T.Vector3();
  const mat = new T.Matrix4();
  return ({ x, y, z, fingers, angle = 0, trolley }) => {
    hub.position.set(x, y, z);
    rail.position.z = trolley?.z ?? z;
    carriage.position.x = trolley?.x ?? x;
    // Keep the crossbar out of the sight line when aiming from overhead.
    beamMaterial.opacity = 1 - T.MathUtils.smoothstep(angle, 0.68, 0.98);
    crossbar.visible = beamMaterial.opacity > 0;
    cord.position.set(x, y + 0.5, z);
    v.set(carriage.position.x - x, 6.25 - y - 0.5, rail.position.z - z);
    cord.scale.y = v.length();
    cord.quaternion.setFromUnitVectors(up, v.normalize());
    for (let i = 0; i < 3; i++) {
      const chain = fingers[i];
      for (let j = 0; j < 3; j++) {
        const k = 3 * i + j;
        const a = chain[j],
          b = chain[j + 1];
        v.subVectors(b, a);
        const length = v.length();
        q.setFromUnitVectors(up, v.normalize());
        p.addVectors(a, b).multiplyScalar(0.5);
        const r = j === 0 ? 0.089 : 0.08;
        rod.setMatrixAt(k, mat.compose(p, q, scale.set(r, length, r)));
        joint.setMatrixAt(k, mat.compose(a, q, scale.setScalar(j === 1 ? 0.115 : 0.097)));
        if (j === 2) rubber.setMatrixAt(i, mat.compose(b, q, scale.set(0.101, 0.126, 0.101)));
      }
    }
    for (const mesh of [rod, joint, rubber]) mesh.instanceMatrix.needsUpdate = true;
  };
}

export function makeCabinet(scene) {
  const root = new T.Group();
  scene.add(root);
  const enamel = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x807872, shininess: 46 });
  const metal = new T.MeshMatcapMaterial({ vertexColors: true, matcap: metalMap() });
  const display = cabinet(root, enamel, metal);
  const claw = mechanism(root, enamel, metal);
  function update(state) {
    display(state);
    claw(state);
  }

  function dispose() {
    root.removeFromParent();
    const assets = new Set();
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.isInstancedMesh) obj.dispose();
      assets.add(obj.geometry);
      assets.add(obj.material);
      if (obj.material.map) assets.add(obj.material.map);
      if (obj.material.matcap) assets.add(obj.material.matcap);
    });
    for (const item of assets) item.dispose();
  }
  return { update, dispose };
}
