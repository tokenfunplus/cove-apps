// Physical scale here is for visibility. The simulated readings use the height
// dial in metres, independent of the camera and this vertical exaggeration.
import { enclosure } from './brass.js';
const T = window.THREE;
import { atmosphere } from './atmosphere.js';
export function add(parent, geometry, material, x, y, z, w, h, d) {
  const m = new T.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
export function painted(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function halo() {
  return painted(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 1, 64, 64, 64);
    for (const [t, a] of [
      [0, 1],
      [0.1, 0.69],
      [0.31, 0.21],
      [1, 0],
    ])
      f.addColorStop(t, 'rgba(255,255,255,' + a + ')');
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  });
}
function dialArt() {
  return painted(800, 400, (g) => {
    const dial = g.createRadialGradient(400, 374, 70, 400, 374, 408);
    dial.addColorStop(0, '#fff4e3');
    dial.addColorStop(0.78, '#ecdbc1');
    dial.addColorStop(0.94, '#cbb095');
    dial.addColorStop(1, '#624330');
    g.fillStyle = dial;
    g.fillRect(0, 0, 800, 400);
    g.strokeStyle = '#32251f';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(400, 378, 338, Math.PI * 1.034, Math.PI * 1.966);
    g.stroke();
    g.lineCap = 'round';
    for (let j = 0; j <= 40; j++) {
      const a = Math.PI * (0.05 + (0.9 * j) / 40);
      const p = j % 5 === 0 ? 302 : 326;
      g.lineWidth = j % 5 === 0 ? 6 : 3.5;
      g.beginPath();
      g.moveTo(400 + Math.cos(a) * p, 378 - Math.sin(a) * p);
      g.lineTo(400 + Math.cos(a) * 344, 378 - Math.sin(a) * 344);
      g.stroke();
    }
    g.translate(400, 378);
    g.lineWidth = 8;
    g.beginPath();
    g.arc(-204, -110, 29, 0, Math.PI * 2);
    g.fillStyle = '#ec9e20';
    g.fill();
    g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.7854;
      g.beginPath();
      g.moveTo(-204 + Math.cos(a) * 47, -110 + Math.sin(a) * 47);
      g.lineTo(-204 + Math.cos(a) * 63, -110 + Math.sin(a) * 63);
      g.stroke();
    }
    for (let [x, y] of [
      [0, -227],
      [201, -145],
    ]) {
      g.beginPath();
      g.moveTo(x - 42, y + 20);
      g.bezierCurveTo(x - 84, y + 17, x - 66, y - 29, x - 42, y - 22);
      g.bezierCurveTo(x - 30, y - 59, x + 15, y - 59, x + 27, y - 26);
      g.bezierCurveTo(x + 69, y - 35, x + 74, y + 20, x + 46, y + 20);
      g.closePath();
      if (x) {
        g.fillStyle = '#78b3cd';
        g.fill();
        g.strokeStyle = '#184668';
      }
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(180 + i * 24, -104);
      g.lineTo(170 + i * 24, -79 + (i % 2) * 9);
      g.stroke();
    }
  });
}
export function cabinet(scene, { time, wet }) {
  const { hand, glints } = enclosure(scene, dialArt(), halo());
  const sky = atmosphere(scene, time, wet);
  return (t, c, shore) => {
    sky(c.habitat, shore);
    hand.rotation.z = 1.13 - 2.26 * Math.max(wet.value.x, wet.value.y);
    glints.forEach((s, i) => s.scale.setScalar(0.67 + 0.18 * Math.sin(i * 4.6 + t * 1.6)));
  };
}
