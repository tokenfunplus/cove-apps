import { explored } from './scouting.js';
import { shops } from './map.js';
import { visible } from './engine.js';
import { tr } from './locale.js';
import { items } from './items.js';
import { makeLootModel } from './loot-model.js';

// Ground loot and neutral merchants have no health or combat target. Keep
// their pointer regions separate from the unit selection and attack logic.
export function tradeLayer(scene, ctx, screen) {
  const models = new Map();
  const colors = ['', '#9ef4cd', '#91dafa', '#f3b5ff'];
  let labels = [];
  function render(g) {
    const live = new Set(g.loot);
    for (const [drop, obj] of models) {
      if (live.has(drop)) continue;
      scene.remove(obj);
      models.delete(drop);
    }
    for (const drop of live) {
      let obj = models.get(drop);
      if (!visible(g, drop.x, drop.z)) {
        if (obj) obj.visible = false;
        continue;
      }
      if (!obj) {
        const a = items[drop.item];
        obj = makeLootModel(a.tier, a.active);
        obj.position.set(drop.x, 0, drop.z);
        scene.add(obj);
        models.set(drop, obj);
      }
      obj.visible = true;
      obj.userData.animate(g.time + (drop.id % 13));
    }
  }
  function hit(p, over) {
    // Even the edge of a label must yield to troops and enemy buildings.
    if (!p || over?.speed || over?.team === 1) return;
    const tag = labels.find((l) => l.shown && Math.abs(p.x - l.x) < l.w / 2 && Math.abs(p.y - l.y) < 12);
    if (tag) return tag;
    return labels.find((l) => Math.hypot((p.x - l.foot.x) / l.rx, (p.y - l.cy) / l.ry) <= 1);
  }
  function project(pointer, px, width, height, over, protectedAreas, g) {
    ctx.save();
    ctx.font = 'bold 12px system-ui';
    labels = [];
    function place(shop, loot) {
      const p = shop || loot;
      const foot = screen(p),
        top = screen(p, shop ? 3.45 : 1.45);
      if (foot.x < 0 || foot.x > width || foot.y < 2 || top.y > height) return;
      const txt = tr(shop ? 'Neutral shop' : items[loot.item].name);
      const w = Math.ceil(ctx.measureText(txt).width) + 24;
      const x = Math.max(w / 2 + 1, Math.min(width - w / 2 - 1, foot.x));
      const y = Math.max(14, Math.min(height - 14, top.y - 14));
      const collides = (cy) =>
        cy < 12 ||
        cy > height - 12 ||
        protectedAreas.some(
          (a) => Math.abs(a.x - x) < a.half + w / 2 && cy > a.top - 12 && cy < a.bottom + 12,
        ) ||
        labels.some((t) => t.shown && Math.abs(t.x - x) < (t.w + w) / 2 + 3 && Math.abs(t.y - cy) < 23);
      // Leave the physical drop and its tap area intact even during a fight.
      // Avoid floating a hidden tag far from the item it describes.
      const tagY = [y, y - 24, foot.y + 16, y - 48].find((cy) => !collides(cy));
      labels.push({
        x,
        y: tagY,
        shown: tagY != null,
        w,
        txt,
        shop,
        loot,
        foot,
        rx: Math.max(15, px * (shop ? 2.05 : 0.82)),
        ry: Math.max(15, (foot.y - top.y) * 0.55 + px * (shop ? 0.59 : 0.25)),
        cy: (foot.y + top.y) / 2,
      });
    }
    for (const [d, o] of models) if (o.visible) place(null, d);
    for (const shop of shops) if (explored(g, shop)) place(shop, null);
    ctx.restore();
    return hit(pointer, over);
  }
  function draw(hover) {
    ctx.save();
    ctx.font = 'bold 12px system-ui';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (const t of labels) {
      if (!t.shown) continue;
      const { x, y, w, shop, loot, txt } = t;
      const color = shop ? '#ffdb8c' : colors[items[loot.item].tier];
      ctx.lineWidth = 1;
      ctx.fillStyle = t === hover ? '#614013' : '#06141aef';
      ctx.fillRect(x - w / 2, y - 10, w, 20);
      ctx.strokeStyle = t === hover ? '#fff7ce' : color + 'bd';
      ctx.strokeRect(x - w / 2 + 0.5, y - 9.5, w - 1, 19);
      ctx.fillStyle = color;
      ctx.fillText(txt, x + 5, y + 0.5);
      const l = x - w / 2 + 9;
      if (shop) {
        ctx.fillStyle = '#edb149';
        ctx.beginPath();
        ctx.arc(l, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff5a4';
        ctx.fillRect(l - 1, y - 2, 2, 4);
      } else {
        ctx.beginPath();
        ctx.moveTo(l - 4, y - 2);
        ctx.lineTo(l + 4, y - 2);
        ctx.lineTo(l, y + 3);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  return { render, hit, project, draw };
}
