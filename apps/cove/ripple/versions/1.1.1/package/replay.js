(() => {
  'use strict';
  const { canvas, guide, paper } = RipplePrint;
  const ease = (u) => {
    const t = Math.max(0, Math.min(1, u));
    return t * t * (3 - 2 * t);
  };
  function tray(ctx, work, w, h, area) {
    const { x, y, width, height } = area;
    paper(ctx, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#38281c';
    ctx.font = '600 37px Georgia, "Songti SC", serif';
    ctx.fillText(work.title, w / 2, y / 2, w - 80);
    const colors = work.bath.colors;
    colors.forEach((color, i) => {
      const u = w / 2 + (i - (colors.length - 1) / 2) * 94,
        v = h - y / 2;
      const disk = (r, fill) => {
        ctx.beginPath();
        ctx.arc(u, v, r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
      };
      ctx.save();
      ctx.shadowColor = '#33130255';
      ctx.shadowOffsetY = 6;
      ctx.shadowBlur = 8;
      disk(37, '#fffcf5');
      ctx.restore();
      disk(32, color);
      const shine = ctx.createRadialGradient(u - 5, v - 4, 14, u, v, 34);
      shine.addColorStop(0, '#ffffff12');
      shine.addColorStop(0.85, '#3a120540');
      shine.addColorStop(1, '#ffffff85');
      disk(32, shine);
      ctx.beginPath();
      ctx.arc(u, v, 28, 0.45, 1.3);
      ctx.strokeStyle = '#fff9';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 46);
    const wood = ctx.createLinearGradient(x, y, x + width, y + height);
    for (const [u, c] of [
      [0, '#a35827'],
      [0.2, '#512410'],
      [0.72, '#251006'],
      [1, '#763c18'],
    ])
      wood.addColorStop(u, c);
    ctx.shadowColor = '#33180180';
    ctx.shadowOffsetY = 20;
    ctx.shadowBlur = 25;
    ctx.lineWidth = 24;
    ctx.strokeStyle = wood;
    ctx.stroke();
    ctx.fillStyle = '#2d1205';
    ctx.fill();
    ctx.restore();
  }
  // Idle time is cut. All fixed solver steps are preserved even in a time lapse.
  // Render a drop from its original snapshot on each frame to avoid adding pigment twice.
  function create(work, patterns, screen) {
    const g = screen.getContext('2d');
    const { width: w, height: h } = screen;
    const sim = Recipe.create(work.bath),
      src = sim.canvas;
    const overlay = canvas(src.width, src.height),
      pen = overlay.getContext('2d');
    const table = canvas(w, h);
    let lift, lastDip;
    const scale = Math.min((w - 80) / src.width, (h - 262) / src.height);
    const area = {
      x: (w - scale * src.width) / 2,
      y: (h - scale * src.height) / 2,
      width: scale * src.width,
      height: scale * src.height,
    };
    tray(table.getContext('2d'), work, w, h, area);
    const events = work.ops.flatMap((a) => (a[0] === 3 ? Array(a[1]).fill([3, 1]) : [a]));
    const steps = events.reduce((sum, a) => sum + (a[0] === 0 ? 8 : 1), 0);
    const paintFrames = Math.min(260, Math.max(44, steps + 25));
    const dipFrames = 51,
      finish = paintFrames + dipFrames * work.dips.length;
    let index = 0,
      cost = 0,
      prior = null;
    function paint(n) {
      const target = Math.min(steps, Math.round((steps * Math.max(0, n - 18)) / (paintFrames - 19)));
      while (cost < target && index < events.length) {
        const action = events[index];
        if (action[0] === 0) {
          const [, x, y, r, ink] = action;
          if (prior) sim.restore(prior);
          else prior = sim.snapshot();
          const f = Math.min(1, (target - cost) / 8);
          sim.drop(x, y, r * (0.2 + 0.8 * ease(f)), ink);
          if (f < 1) break;
          prior = null;
          cost += 8;
          index++;
        } else if (action[0] === 3) {
          let count = 1;
          while (cost + count < target && events[index + count]?.[0] === 3) count++;
          sim.advance(count, false);
          cost += count;
          index += count;
        } else {
          Recipe.apply(sim, action, false);
          cost++;
          index++;
        }
      }
      if (n <= paintFrames) sim.present();
      if (n >= finish) {
        // Cut from the last dip to the waterline, then hold the dry print.
        if (!lift) {
          sim.present();
          lift = RippleLift.create(work, patterns, src);
          lastDip = canvas(w, h);
          lastDip.getContext('2d').drawImage(screen, 0, 0);
        }
        const frame = n - finish;
        if (frame <= 53) lift.draw(screen, frame / 53, true);
        if (frame < 7) {
          g.save();
          g.globalAlpha = 1 - ease(frame / 7);
          g.drawImage(lastDip, 0, 0);
          g.restore();
        }
        return;
      }
      const fraction = Math.max(0, n - paintFrames);
      const current = Math.min(work.dips.length - 1, Math.floor(fraction / dipFrames));
      const dip = work.dips[current],
        p = Math.min(1, (fraction - dipFrames * current) / (dipFrames - 4));
      g.save();
      const zoom = 1 + (1 - ease(n / 24)) * (Math.max(w / area.width, h / area.height) * 1.12 - 1);
      g.translate(w / 2, h / 2);
      g.scale(zoom, zoom);
      g.translate(-w / 2, -h / 2);
      g.drawImage(table, 0, 0);
      g.beginPath();
      g.roundRect(area.x, area.y, area.width, area.height, 46);
      g.clip();
      g.translate(area.x, area.y);
      g.scale(scale, scale);
      g.drawImage(src, 0, 0);
      if (n >= paintFrames) {
        pen.clearRect(0, 0, src.width, src.height);
        guide(
          pen,
          work.kind,
          dip,
          p,
          dip.turns[Math.round(100 * p)] / 100,
          patterns[current].dest,
          work.season,
        );
        g.drawImage(overlay, 0, 0);
      }
      g.restore();
    }
    return { fps: 24, frames: finish + 65, paint };
  }
  window.RippleReplay = { create };
})();
