import { printCopy } from './print-copy.js';

// Sample every physics substep, including the bottom of the first bounce.
// Compression is the most vertical strain. Rebound is a fraction of drop height.
export class DropTest {
  peak = 0;
  compression = 0;
  rebound = 0;
  finished = false;

  sample(motion) {
    if (this.finished) return;
    const { height, scale } = motion;
    if (!this.compression) this.peak = Math.max(this.peak, height);
    this.compression = Math.max(this.compression, 1 - scale.y);
    if (this.compression && this.peak) {
      this.rebound = Math.max(this.rebound, height / this.peak);
      if (this.rebound > 0 && height <= 0) this.finished = true;
    }
  }
}

export function inspectionSlip(photo, settings, test, lang = 'en') {
  const slip = document.createElement('canvas');
  const copy = printCopy(lang);
  slip.lang = lang;
  slip.width = 1200;
  slip.height = 1600;
  const g = slip.getContext('2d');
  function text(str, x, y, size, weight = 500, color = '#5b3928', limit = 1100) {
    g.fillStyle = color;
    g.font = weight + ' ' + size + 'px ' + copy.font;
    const measured = g.measureText(str).width;
    if (measured > limit)
      g.font = weight + ' ' + Math.max(24, Math.floor((size * limit) / measured)) + 'px ' + copy.font;
    g.fillText(str, x, y, limit);
  }
  g.fillStyle = '#fffbef';
  g.fillRect(0, 0, 1200, 1600);
  g.strokeStyle = '#c79f78';
  g.lineWidth = 4;
  g.setLineDash([14, 13]);
  g.beginPath();
  g.roundRect(27, 27, 1146, 1546, 48);
  g.stroke();
  text(copy.factory, 72, 108, 54, 630, '#d65441');
  g.textAlign = 'right';
  text(copy.drop, 1126, 105, 34, 550, '#83604d');
  g.save();
  g.beginPath();
  g.roundRect(68, 152, 1064, 1000, 35);
  g.clip();
  g.drawImage(photo, 68, 120, 1064, 1064);
  g.restore();
  g.textAlign = 'left';
  text(settings.name, 72, 1257, 82, 600, '#5a3526', 696);
  const verdict = test.rebound > 0.035 ? copy.springy : test.compression > 0.108 ? copy.soft : copy.sleepy;
  text(verdict, 75, 1317, 40, 420, '#825b44', 696);
  g.beginPath();
  g.moveTo(70, 1373);
  g.lineTo(1130, 1373);
  g.stroke();
  g.textAlign = 'center';
  for (const [index, [label, value]] of [
    [copy.stuffing, settings.stuffing + '%'],
    [copy.squish, (test.compression * 100).toFixed(1) + '%'],
    [copy.rebound, (test.rebound * 100).toFixed(1) + '%'],
  ].entries()) {
    const x = 248 + 352 * index;
    text(label, x, 1439, 34, 490, '#815941');
    text(value, x, 1517, 62, 570);
  }
  g.save();
  g.translate(951, 1252);
  g.rotate(-0.105);
  g.strokeStyle = '#387c69';
  g.lineWidth = 6;
  g.setLineDash([]);
  g.beginPath();
  g.roundRect(-152, -61, 304, 122, 19);
  g.stroke();
  text(copy.hugTest, 0, -10, 32, 540, '#387c69', 271);
  text(copy.passed, 0, 39, 52, 650, '#387c69', 271);
  g.restore();
  return slip;
}
