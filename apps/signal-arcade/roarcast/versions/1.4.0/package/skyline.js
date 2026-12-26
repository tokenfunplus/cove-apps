// The four towers stand in the gaps between fighters. Their facades change only
// on contact, so the normal animation loop just blits the current silhouettes.
globalThis.Skyline = (() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#080923';
  const towers = [
    { x:.029, high:131, neon:'#56faff', sign:'M-12 1L-6 -5H4L12 -10V9L4 5H-6Z' },
    { x:.303, high:100, neon:'#ff7388', sign:'M-11 1L1 -10L-1 -2L11 -4L-3 10L0 2Z' },
    { x:.684, high:119, neon:'#ffce4c', sign:'M-11 -7L-4 0L0 -9L4 0L11 -7L8 7H-8Z' },
    { x:.971, high:110, neon:'#f887ff', sign:'M-11 5Q-12 -9 0 -9Q12 -9 11 5L6 1L3 7L0 2L-4 7L-7 1Z' }
  ];
  const districts = [[0,1],[1,2],[3,2]];
  const clamp = x => Math.max(0, Math.min(1,x));
  const turn = 2 * Math.PI;

  function clear() {
    for (const tower of towers) {
      tower.damage = 0;
      tower.since = -Infinity;
      tower.facade = null;
    }
  }
  clear();

  function hit(i, kind) {
    if (!districts[i]) return;
    const time = performance.now();
    const [a,b] = districts[i];
    const first = towers[a].damage <= towers[b].damage ? a : b;
    const heavy = kind === 'ko' || kind === 'double';
    const gain = heavy ? 3 : kind === 'combo' || kind === 'perfect' ? 2 : 1;
    const victims = kind === 'double' ? [0,1,2,3] : heavy ? [first, first===a ? b : a] : [first];
    victims.forEach((index,n) => {
      const tower = towers[index];
      if (time - tower.since < 50 && gain <= tower.power) return;
      tower.old = tower.damage;
      tower.damage = Math.min(5, tower.damage + (n && kind !== 'double' ? 1 : gain));
      tower.since = time;
      tower.power = gain;
      tower.facade = null;
    });
  }

  const paths = new Map();
  function paint(c, d, fill, stroke, width = 1.8) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const path = paths.get(d);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(path); }
  }

  function billboard(c, tower) {
    paint(c,'M-16 -12L17 -14V11L-16 13Z','#190e3b',ink,5);
    paint(c,'M-16 -12L17 -14V11L-16 13Z',null,tower.neon);
    paint(c,tower.sign,tower.neon,'#ffeff7',0.8);
    paint(c,'M-14 -10L4 -11L-14 -5Z','#ffffff50');
  }

  const loss = stage => [0,5,18,32,48,62][stage];
  function facade(tower, index) {
    const sheet = document.createElement('canvas');
    sheet.width = 210; sheet.height = 552;
    const c = sheet.getContext('2d');
    c.scale(3,3); c.translate(35,178);
    c.lineJoin = 'round';
    const {damage, high, neon} = tower;
    const roof = loss(damage) - high;
    c.translate(0,roof);
    if (index >= 2) c.scale(-1,1);
    if (!damage) {
      paint(c,'M-17 1V-9H1V2 M5 2V-5H14V2','#4b408b',ink,2);
      paint(c,'M-14 -10L-10 -31L-6 -10 M-10 -26V-38',null,ink);
      paint(c,'M-16 -7H-3 M7 -3H12',null,neon,1.5);
    } else {
      paint(c,'M-18 6L-22 -12L-14 1 M6 8L11 -14L17 -18 M-9 1L-5 -8L1 -2',null,ink,2.5);
      paint(c,'M-19 -6L-15 1 M9 -7L12 -14',null,'#ff8a47',1.3);
    }
    const top = damage
      ? 'M-23 1L-16 -5L-6 6L0 1L8 7L12 -4L22 2'
      : 'M-23 0L8 -4L22 0';
    paint(c,top+'V145H-23Z',damage>=4?'#19152e':'#252257',ink,3);
    paint(c,'M9 5L21 2V144H9Z','#100e30');
    paint(c,'M-21 4L-18 8V140H-21Z',damage>=3?'#5d3146':'#7a57ba');
    for (let y=10,row=0; y < -roof; y+=8,row++) {
      for (let col=0; col<6; col++) {
        const n = (row * 31 + index * 13 + col * 17 + col * row) % 23;
        const lit = n > 7 + damage * 2 && y > damage * 5;
        c.fillStyle = !lit ? ink : n%4 ? neon : '#fff8bc';
        c.fillRect(-16 + col*6 + (col>3?4:0), y, col>3?2:4, n%3?3:5);
      }
      if(row%3===2) { c.fillStyle=ink; c.fillRect(-21,y+5,42,2); }
    }
    if (!damage) {
      paint(c,'M-22 1L8 -2L21 1 M9 0V45', null,neon,2);
      paint(c,'M-22 3L7 0',null,'#fff9ce',1);
    } else {
      paint(c,'M-22 1L-16 -4L-6 6L0 1L8 8L12 -4L22 3L22 10L8 20L-5 10L-21 14Z','#0d081f');
      paint(c,'M-18 -2L-7 8L-1 4L7 10 M12 -2L15 3L22 5',null,'#ff8540',2);
      paint(c,'M3 8L-8 16L-3 22L-12 41L-7 22L-12 16Z M16 6L12 13L18 24L17 40L21 24Z','#09061c');
    }
    if (damage < 2) {
      c.translate(-5,23);
      if (damage) c.rotate(-.31);
      billboard(c,tower);
      if (damage) paint(c,'M-4 -12L1 -5L-6 0L6 10',null,ink,2);
    }
    return sheet;
  }

  function smoke(c, index, damage, time) {
    const heat = 0.52 + damage * 0.11;
    const dir = index%2 ? -1 : 1;
    for (let n=4;n>=0;n--) {
      const age = (time*.00039 + n*.2 + index*.26)%1;
      const r = (5 + age*15)*heat;
      c.save();
      c.globalAlpha *= (1-age*age)*.87;
      c.translate(dir*(age*28 + 6*Math.sin(age*9+index)), -5-age*78*heat);
      c.scale(r,r);
      paint(c,'M-1 .4Q-1.6 -.6 -.6 -.6Q-.2 -1.6 .6 -.9Q1.5 -.8 1 -.1Q1.5 .7 .3 .7Q-.6 1.3 -1 .4Z','#382743','#1a1029',.13);
      paint(c,'M-.84 -.4Q-.26 -.73 -.55 -.22Q-.35 -.64 .21 -.9Q-.42 -1 -.84 -.4Z','#83506c');
      c.restore();
    }
    c.save();
    c.scale(1,heat*(.85+.13*Math.sin(time*.018+index)));
    paint(c,'M-13 5Q-18 -4 -11 -14L-8 -6Q1 -11 -3 -26Q11 -18 7 -8L13 -14Q17 -3 8 5Z','#ff4d17',ink,1.5);
    paint(c,'M-8 3Q-1 -1 1 -13Q7 -5 4 -1L9 -4Q8 6 -8 3Z','#fff468');
    c.restore();
  }

  function collapse(c, tower, index, age) {
    const dir = index<2 ? 1 : -1;
    const progress = clamp(age/930);
    c.save();
    c.globalAlpha *= 1-progress*progress;
    c.translate(0,loss(tower.old)-tower.high);
    if (age<435) {
      const t=age/435;
      c.save();
      c.globalAlpha *= 1-t*t;
      const size=(1-(1-t)**5) * (0.78+tower.power*.16);
      c.scale(size,size);
      paint(c,'M-12 -9L-52 -32L-25 -27L-36 -62L-10 -37L5 -76L10 -39L35 -55L26 -29L56 -31L24 -6L36 11H-33Z','#ff561a',ink,3);
      c.scale(.7,.7);
      paint(c,'M-28 8L-51 -33L-13 -19L-21 -65L1 -27L32 -62L18 -14L53 -24L24 9Z','#fff277');
      c.restore();
    }
    for (let n=0;n<8+tower.power*2;n++) {
      const t = clamp(age / (620+n%4*83));
      if (t>=1) continue;
      const x = Math.sin(n*4.7+index*.9)*(23+tower.power*18+n*3)*t;
      const y = -(83+(n*53)%177)*t + 349*t*t;
      c.save(); c.translate(x,y); c.rotate((.5-n%2)*t*(6+n));
      if(n===0 && tower.old<2 && tower.damage>=2) {
        c.translate(dir*12,0);
        billboard(c,tower);
      } else if(n%3) {
        paint(c,'M-5 -3L1 -6L7 2L-2 6Z','#4f4169',ink,1.6);
        paint(c,'M-5 -3L0 -5L4 -1L0 0Z',n%2?tower.neon:'#ffc653');
      } else {
        paint(c,'M-2 0L0 -11L2 0L0 7Z','#fff476','#ff5c0c',1.2);
      }
      c.restore();
    }
    c.restore();
  }

  function draw(ctx,w,h,now) {
    if (!w || !h) return;
    const reduced=motion.matches;
    const sx=Math.min(w/790,h/336,1.8);
    const sy=Math.min(w/490,h/350,1.8);
    ctx.save();
    ctx.beginPath();ctx.rect(0,h*.12,w,h*.687);ctx.clip();
    ctx.lineJoin='round';
    towers.forEach((tower,index)=>{
      const {damage,high,neon}=tower;
      const age=reduced?Infinity:Math.max(0,now-tower.since);
      const roof=loss(damage)-high;
      ctx.save();
      ctx.translate(w*tower.x,h*.805);
      ctx.scale(sx,sy);
      if(age<320) ctx.translate(4*Math.sin(age*.063)*(1-age/320),0);
      tower.facade ??= facade(tower,index);
      ctx.drawImage(tower.facade,-35,-178,70,184);
      if (damage) {
        ctx.save();ctx.translate(0,roof);
        smoke(ctx,index,damage,reduced?0:now);
        ctx.restore();
      } else {
        ctx.fillStyle='#ff4655';
        const beacon = reduced ? 2 : 2+Math.sin(now*.005+index);
        ctx.fillRect((index>=2?10:-10)-beacon,roof-38-beacon,beacon*2,beacon*2);
        ctx.fillStyle=neon;
        ctx.fillRect(-17,roof+47,34,1.5);
      }
      if (age<930) collapse(ctx,tower,index,age);
      ctx.restore();
    });
    ctx.restore();
  }

  return Object.freeze({hit, clear, draw});
})();
