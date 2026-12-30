import * as T from './three.js';
import { glow } from './objective-glow.js';

// The pole, treasure pile and flags are cached across matches. Each camp gets
// its own fill arc so captures advance independently without texture uploads.
const themes = [
  { cloth: 0x1559ab, light: '#5bf2ff', hem: 0x4f9add },
  { cloth: 0xac201c, light: '#ff6754', hem: 0xe6492c },
  { cloth: 0x6d4e25, light: '#ffde88', hem: 0xbb8741 },
];
const steel = 0x46404a,
  bright = 0xc9a978,
  gold = 0xeab359,
  oak = 0x663b25;
const tau = 2 * Math.PI;
function base(Sculpt) {
  const m = new Sculpt();
  m.post(10, 0.85, 0x544a49, 0, 0.115, 0, 2.34, 0.21, 2.34);
  m.post(10, 1, 0xb8925e, 0, 0.235, 0, 2.07, 0.078, 2.07);
  m.post(10, 0.83, 0x736059, 0, 0.36, 0, 2.02, 0.22, 2.02);
  m.post(8, 0.81, steel, 0, 0.58, 0, 1.42, 0.32, 1.42);
  m.post(8, 1, gold, 0, 0.76, 0, 1.17, 0.075, 1.17);
  m.post(8, 0.8, oak, 0, 1.94, 0, 0.2, 2.7, 0.2);
  m.beam(oak, 0.126, [-1.22, 2.86, 0], [1.22, 2.86, 0], 1, 7);
  for (const s of [-1, 1]) {
    m.beam(steel, 0.16, [s * 0.39, 0.46, 0], [s * 0.14, 1.34, 0], 0.66, 5);
    m.beam(gold, 0.066, [s * 0.09, 3.12, 0], [s * 0.84, 2.86, 0], 0.81);
    m.jewel(gold, s * 1.16, 2.86, 0, 0.32, 0.32, 0.34);
    m.jewel(bright, s * 0.67, 0.61, 0.22, 0.22, 0.55, 0.22);
    m.post(6, 0.71, steel, s * 1.05, 0.55, -0.3, 0.3, 1.04, 0.3);
    m.post(6, 1.84, bright, s * 1.05, 1.07, -0.3, 0.26, 0.22, 0.26);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5;
    m.jewel(
      0xffc945,
      -0.38 + 0.27 * Math.cos(a),
      0.583 + 0.073 * (i % 3),
      0.59 + 0.19 * Math.sin(a),
      0.43,
      0.54,
      0.39,
      0.25,
      a,
      0.14,
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = 0.36 + (i === 1 ? 0.32 : i === 2 ? 0.13 : 0),
      y = 0.55 + (i === 2 ? 0.234 : 0);
    m.beam(oak, 0.282, [x, y, 0.08], [x, y, 0.87], 1, 7);
    m.beam(bright, 0.225, [x, y, 0.867], [x, y, 0.883], 1, 7);
    m.beam(steel, 0.292, [x, y, 0.59], [x, y, 0.652], 1, 7);
  }
  m.post(7, 0.77, gold, 0, 3.023, 0, 0.32, 0.39, 0.32);
  m.jewel(bright, 0, 3.28, 0, 0.34, 0.53, 0.34);
  return m.finish();
}
function banner(Sculpt, panel, tile, theme) {
  const m = new Sculpt();
  // Folded cloth with a central embroidered lozenge. The tip swings about the crossbar.
  const p = (x, k) => [
    x,
    -k * (1.52 - 0.59 * Math.abs(x)),
    0.175 + 0.12 * Math.cos(x * 8 + 0.18) + 0.12 * k,
  ];
  for (let i = 0; i < 12; i++) {
    const a = i * 0.15 - 0.9,
      b = a + 0.15;
    panel(m, tile.silk, i === 0 || i === 11 ? theme.hem : theme.cloth, p(a, 0), p(b, 0), p(b, 1), p(a, 1));
    m.beam(gold, 0.041, p(a, 0.936), p(b, 0.936), 1, 5);
    if (i % 3 === 0) {
      m.beam(bright, 0.064, [b, 0, 0], p(b, 0.11), 1, 5);
      m.jewel(gold, ...p(b, 0.11), 0.125, 0.15, 0.108);
    }
  }
  for (const s of [-1, 1]) {
    m.beam(gold, 0.053, [0, -0.236, 0.367], [s * 0.344, -0.594, 0.36]);
    m.beam(gold, 0.053, [s * 0.344, -0.594, 0.36], [0, -1.04, 0.42]);
  }
  m.jewel(bright, 0, -0.621, 0.41, 0.46, 0.64, 0.18);
  m.jewel(new T.Color(theme.light).multiplyScalar(2.4), 0, -0.605, 0.48, 0.263, 0.39, 0.142);
  return m.finish();
}
function sigil() {
  const layer = document.createElement('canvas');
  layer.width = layer.height = 512;
  const c = layer.getContext('2d');
  c.translate(256, 256);
  c.strokeStyle = '#231718';
  c.lineWidth = 7;
  c.beginPath();
  c.arc(0, 0, 234, 0, tau);
  c.stroke();
  c.strokeStyle = '#ffffff';
  c.fillStyle = '#ffffff';
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(0, 0, 234, 0, tau);
  c.stroke();
  const halo = c.createRadialGradient(0, 0, 166, 0, 0, 241);
  halo.addColorStop(0, '#ffffff00');
  halo.addColorStop(0.84, '#ffffff38');
  halo.addColorStop(1, '#ffffff00');
  c.fillStyle = halo;
  c.fillRect(-244, -244, 488, 488);
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24);
    if (i % 3) c.fillRect(-1, 220, 2, 10);
    else {
      c.beginPath();
      c.moveTo(0, 205);
      c.lineTo(10, 228);
      c.lineTo(0, 242);
      c.lineTo(-10, 228);
      c.closePath();
      c.fillStyle = '#342620';
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.fillRect(-2, 222, 4, 7);
      c.beginPath();
      c.arc(0, 0, 220, Math.PI / 2 + 0.075, Math.PI / 2 + 0.19);
      c.lineWidth = 2;
      c.stroke();
    }
  }
  const texture = new T.CanvasTexture(layer);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
let pieces;
function hardware(Sculpt, panel, tile) {
  const map = sigil();
  return {
    base: base(Sculpt),
    flags: themes.map((t) => banner(Sculpt, panel, tile, t)),
    ring: new T.PlaneGeometry((9 * 256) / 234, (9 * 256) / 234),
    paints: themes.map(({ light }) => ({
      gem: new T.MeshLambertMaterial({ color: light, emissive: new T.Color(light).multiplyScalar(0.3) }),
      bloom: glow(light),
      field: new T.MeshBasicMaterial({
        color: light,
        map,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
      }),
      fill: new T.MeshBasicMaterial({ color: light, side: T.DoubleSide, depthWrite: false }),
    })),
    gem: new T.OctahedronGeometry(0.203),
  };
}
export function makeBeacon(Sculpt, panel, tile) {
  const kit = (pieces ??= hardware(Sculpt, panel, tile));
  const root = kit.base.clone(),
    flag = kit.flags[2].clone();
  flag.position.y = 2.86;
  const ring = new T.Mesh(kit.ring, kit.paints[2].field);
  ring.position.y = 0.063;
  ring.renderOrder = 1;
  const progress = new T.Mesh(
    new T.RingGeometry(4.09, 4.27, 160, 1, Math.PI / 2, -tau),
    kit.paints[0].fill,
  );
  progress.position.y = 0.068;
  progress.rotation.x = ring.rotation.x = -Math.PI * 0.5;
  const gems = [-1, 1].map((s) => {
    const gem = new T.Mesh(kit.gem, kit.paints[2].gem);
    gem.position.set(1.05 * s, 1.46, -0.3);
    gem.scale.y = 1.67;
    const flare = new T.Sprite(kit.paints[2].bloom);
    flare.scale.set(1.64, 0.98, 1);
    flare.position.y = 0.04;
    gem.add(flare);
    return gem;
  });
  root.add(ring, progress, flag, ...gems);
  root.userData.update = (site, time, seen) => {
    const owner = site.owner ?? 2,
      claim = site.claim ?? owner;
    const contested = seen && site.contested;
    flag.geometry = kit.flags[owner].geometry;
    flag.rotation.x = -0.05 + 0.113 * Math.sin(2.31 * time + site.x);
    flag.rotation.z = 0.032 * Math.cos(2.62 * time);
    const fill = seen ? Math.min(1, Math.max(0, site.progress || 0)) : 0;
    progress.visible = fill > 0;
    progress.geometry.setDrawRange(0, 6 * Math.round(fill * 160));
    progress.material = kit.paints[claim].fill;
    ring.material = kit.paints[contested && Math.sin(8 * time) < 0 ? claim : owner].field;
    for (const [i, gem] of gems.entries()) {
      gem.rotation.y = time * (i ? 1 : -1);
      gem.position.y = 1.56 + 0.086 * Math.sin(time * 2.85 + i);
      const paint = kit.paints[contested ? i : owner];
      gem.material = paint.gem;
      gem.children[0].material = paint.bloom;
    }
  };
  return root;
}
