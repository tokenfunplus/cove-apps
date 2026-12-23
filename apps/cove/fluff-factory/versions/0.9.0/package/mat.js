// A quilted prop drawn at the same projected scale as the model. It never
// changes pose, so there is no reason to re-upload its stitches on each frame.
export function drawMat(canvas, x, y, unit) {
  const dpr = Math.min(window.devicePixelRatio, 2);
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const g = canvas.getContext('2d');
  const k = (unit / 140) * dpr;
  g.setTransform(k, 0, 0, k, x * dpr, y * dpr);
  const edge = new Path2D();
  const TAU = Math.PI * 2;
  for (let i = 0; i <= 880; i++) {
    const a = (TAU * i) / 880;
    const r = 1 - 0.033 * (0.5 + 0.5 * Math.cos(a * 22)) ** 2;
    const px = 297 * r * Math.cos(a),
      py = 84 * r * Math.sin(a);
    if (!i) edge.moveTo(px, py);
    else edge.lineTo(px, py);
  }
  edge.closePath();
  g.save();
  g.translate(0, 6);
  g.fillStyle = '#467b72';
  g.shadowColor = '#663a1f70';
  g.shadowBlur = 16 * k;
  g.shadowOffsetX = k * 5;
  g.shadowOffsetY = k * 7;
  g.fill(edge);
  g.shadowBlur = 4 * k;
  g.shadowOffsetX = 0;
  g.shadowOffsetY = k * 2;
  g.fill(edge);
  g.restore();
  const dye = g.createLinearGradient(-80, -88, 28, 88);
  dye.addColorStop(0, '#c6e4ce');
  dye.addColorStop(0.6, '#93c7ba');
  dye.addColorStop(1, '#7ab6a9');
  g.fillStyle = dye;
  g.fill(edge);
  g.save();
  g.clip(edge);
  g.lineWidth = 2;
  g.strokeStyle = '#f3ffea80';
  g.stroke(edge);
  g.lineWidth = 0.52;
  for (let i = -360; i < 361; i += 2) {
    g.strokeStyle = '#ffeee045';
    g.beginPath();
    g.moveTo(i - 25, -91);
    g.lineTo(i + 25, 91);
    g.stroke();
    g.strokeStyle = '#326f6226';
    g.beginPath();
    g.moveTo(-310, i + 20);
    g.lineTo(310, i - 20);
    g.stroke();
  }
  g.restore();
  g.lineWidth = 2.4;
  g.strokeStyle = '#fffbe6';
  g.lineCap = 'round';
  g.setLineDash([6, 6]);
  g.beginPath();
  g.ellipse(0, 0, 264, 74, 0, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  for (const [x, y, r] of [
    [-209, -7, 1],
    [-164, 37, 0.72],
    [194, 14, 1.1],
    [217, -22, 0.62],
    [5, 56, 0.72],
  ]) {
    g.save();
    g.translate(x, y);
    g.scale(r, r * 0.52);
    g.fillStyle = '#fff5d7';
    for (let j = 0; j < 6; j++) {
      g.rotate(TAU / 6);
      g.beginPath();
      g.ellipse(0, -10, 5.6, 9, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#eeac4e';
    g.beginPath();
    g.arc(0, 0, 6.5, 0, TAU);
    g.fill();
    g.restore();
  }
}
