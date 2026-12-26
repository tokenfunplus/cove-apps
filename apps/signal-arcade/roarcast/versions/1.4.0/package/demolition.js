// A single wave of damage crosses the gutters of the comic and breaks on the desk.
globalThis.Demolition = (() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const profiles = {
    double:  { duration: 1.47, power: 1,    hot: '#ff3827', rim: '#ffdc25' },
    ko:      { duration: 1.25, power: 0.86, hot: '#ff4635', rim: '#ffb921' },
    combo:   { duration: 0.92, power: 0.61, hot: '#f02574', rim: '#ffcf3a' },
    perfect: { duration: 0.88, power: 0.56, hot: '#148bff', rim: '#6bffff' }
  };
  const ink = '#10091f', ivory = '#fff5c6';
  const random = (a,b) => a + Math.random() * (b-a);
  const clamp = u => Math.max(0, Math.min(1, u));
  const out = u => 1 - (1-clamp(u)) ** 3;
  let canvas, ctx, frame, active;

  function clear() {
    if (!canvas) return;
    cancelAnimationFrame(frame);
    canvas.remove();
    canvas = ctx = active = null;
  }

  function poly(points, fill, line = 0, stroke = ink) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (line) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = line;
      ctx.stroke();
    }
  }

  // Pre-cut a ragged edge with long, narrow chips at the impact points.
  function tear(start, end, width, dents) {
    const edge = [[-5,start]];
    for (let y=start; y<end; y+=width*random(0.72,2.12)) {
      let depth = 0;
      for (const [center,reach] of dents) {
        depth = Math.max(depth, reach * clamp(1 - Math.abs(y-center)/(width*4)));
      }
      const x = width * random(0.04,0.7) + depth * random(0.34,1.12);
      edge.push([x,y], [x*random(0.13,0.78),y+width*random(0.08,0.64)]);
    }
    edge.push([-5,end]);
    return edge;
  }

  function crack(x,y,dx,dy,spread,width,delay) {
    const dist = Math.hypot(dx,dy);
    const points = [[x,y]];
    for (let i=1; i<8; i++) {
      const u = i/8 + random(-0.06,0.06);
      const amount = (i%2 ? 1 : -1) * random(0.19,1) * spread;
      points.push([x+dx*u-dy/dist*amount, y+dy*u+dx/dist*amount]);
    }
    points.push([x+dx,y+dy]);
    const outline = points.concat(points.slice(0,-1).reverse().map(([x,y],i) => {
      const d = width*(0.1+i/8);
      return [x+dy/dist*d, y-dx/dist*d];
    }));
    return { outline, delay, x, y, width };
  }

  // Both a chip and the sparks it throws share an analytic point of contact.
  // This keeps the ricochet aligned to the control strip even on a slow frame.
  function debris(list, x, y, floor, reach, size, at, flight, count) {
    for (let i=0; i<count; i++) {
      const spark = i%3 !== 0;
      const radius = size * (spark ? random(0.10,0.21) : random(0.43,1.04));
      const duration = flight * random(0.72,1.1);
      const gravity = (floor-y) * random(2.7,4.1) / (duration*duration);
      const vy = (floor-y-radius) / duration - gravity * duration * 0.5;
      const velocity = (vy + gravity*duration) * random(0.22,0.39);
      const end = duration + 2*velocity/gravity;
      list.push({spark, x, y, at:at+random(0,0.08), duration, end, gravity, vy, velocity,
        vx:reach*random(0.16,1.05)/duration, floor, radius, angle:random(-3,3),
        spin:random(6,14)*(i%2?1:-1), warm:i%4===0 });
    }
  }

  function makeSide(side, i) {
    const {w,h,bar,base,gutter,profile,foot} = active;
    const near = i===1 || (side===1 ? i===0 : i===2);
    const power = profile.power * (near || profile===profiles.double ? 1 : 0.66);
    const wait = near ? 0 : 0.078;
    const unit = Math.min(w*0.029,h*0.032,37) * power;
    const root = bar * random(0.48,0.62);
    const seam = base + Math.min(10,h*0.012);
    const radius = Math.min(w*0.16,h*0.25) * power;
    const room = Math.max(w*0.037,Math.min(gutter*0.88,radius));
    const dents = [[root,unit*1.06],[bar,unit*0.38],[seam,unit*1.12],[foot,Math.min(room*0.61,unit*2.85)]];
    const paper = tear(root-radius*0.82,foot+unit*0.72,unit*0.74,dents);
    const cuts = [], bits = [];
    function split(y,dx,dy,spread,time,force=1) {
      const line = unit*0.37*force;
      cuts.push(crack(0,y,dx,dy,spread,line,time));
      const [x0,y0] = cuts.at(-1).outline[3];
      cuts.push(crack(x0,y0,dx*0.26,dy*0.36+spread*2,spread*0.32,line*0.44,time+0.036));
    }
    split(root, radius*0.56, -radius*0.58, unit*0.49, 0.01);
    split(root, radius*0.33, radius*0.46, unit*0.38, 0.038, 0.7);
    split(bar-1, radius*0.96, -unit*0.15, unit*0.24, 0.11);
    split(seam, Math.min(w*0.35,radius*2.1), 3, Math.min(6,unit*0.31), 0.20, 1.13);
    split(seam, room*0.84, (foot-seam)*0.52, unit*0.45, 0.24);
    split(foot, room*0.74, -(h-seam)*0.49, unit*0.59, 0.38);
    split(foot, radius, -unit*0.12, unit*0.23, 0.42);
    const time = (profile.duration-wait)/1.47;
    debris(bits,unit*0.8,root,bar,radius*0.54,unit*0.58,0.015,0.35*time,Math.ceil(17*power));
    debris(bits,unit*0.52,seam,foot,room*0.83,unit*0.76,0.17*time,0.56*time,Math.ceil(26*power));
    return {side,wait,unit,power,root,radius,paper,cuts,bits,time};
  }

  function block(r, warm, angle) {
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(r,r);
    const bevel = 0.38 + 0.3*Math.sin(angle*0.75);
    const outline = [[-1,-0.12],[-0.64,-0.95],[0.64,-0.82],[1,0.18],[0.38,0.9],[-0.59,0.7]];
    poly(outline, warm?'#813538':'#493366', 0.28);
    poly([outline[0],outline[1],outline[2],[0.38,bevel-0.53],[-0.35,bevel]],warm?'#ffb427':'#d4c2bb');
    poly([outline[0],outline[1],outline[2],[-0.46,-0.59]],ivory);
    poly([outline[2],outline[3],outline[4],[0.38,bevel-0.53]],warm?'#fb5c22':'#867795');
    poly([[-0.48,-0.85],[-0.13,-0.37],[-0.25,-0.43],[-0.11,0.01],[-0.46,-0.52]],ink);
    ctx.restore();
  }

  function fragments(side,t,alpha) {
    const {profile,bar,base,w} = active;
    for (const b of side.bits) {
      const u = t-b.at;
      if (u<0 || u>b.end) continue;
      const bounce = Math.max(0,u-b.duration);
      const x = b.x + b.vx*(u-bounce*0.6);
      const y = bounce ? b.floor-b.radius-b.velocity*bounce+b.gravity*bounce*bounce*0.5
        : b.y+b.vy*u+b.gravity*u*u*0.5;
      const fade = clamp((b.end-u)/0.14);
      const nearScores = clamp((y-bar*0.75)/(bar*0.055)) * clamp((base+4-y)/(b.radius+8));
      const overlap = clamp((x/w-0.012)*52);
      ctx.globalAlpha = alpha * fade * (1-0.88*nearScores*overlap);
      ctx.save();
      ctx.translate(x,y);
      if (!b.spark) {
        block(b.radius, b.warm, b.angle+b.spin*(u-1.7*bounce));
        if (bounce>0 && bounce<0.13) {
          const p = bounce/0.13;
          ctx.translate(-b.vx*bounce*0.4,b.floor-y);
          ctx.scale(b.radius*(1.3+p),b.radius*(1-p));
          poly([[-2,0],[-0.3,-0.22],[-0.7,-1.4],[0,-0.25],[1.4,-1],[0.38,-0.11],[2,0]],profile.rim);
        }
      } else {
        const dy = bounce ? b.gravity*bounce-b.velocity : b.vy+b.gravity*u;
        ctx.rotate(Math.atan2(dy,b.vx*(bounce?0.4:1)));
        const tail = Math.min(b.radius*15, Math.hypot(dy,b.vx)*0.039);
        const r = b.radius;
        poly([[r,0],[-r,-r],[-tail,0],[-r,r]],profile.rim,0.6,profile.hot);
        poly([[r,0],[-r,-r*0.46],[-tail*0.67,0],[-r,r*0.46]],ivory);
      }
      ctx.restore();
    }
  }

  function paint(side,t) {
    const {h,profile} = active;
    const {unit,power,root,radius,cuts,paper,time} = side;
    const progress = t/time;
    const alpha = clamp(t/0.048) * clamp((1.47-progress)/0.39);
    ctx.save();
    if (side.side<0) { ctx.translate(active.w,0); ctx.scale(-1,1); }
    ctx.globalAlpha = alpha * power * (0.34+0.32*(1-clamp(progress*1.2)));
    const shade = ctx.createLinearGradient(0,0,radius,0);
    shade.addColorStop(0,profile.hot);
    shade.addColorStop(0.19,'#40083170');
    shade.addColorStop(1,'#12072100');
    ctx.fillStyle = shade;
    ctx.fillRect(0,0,radius,active.bar*0.79);
    ctx.fillRect(0,active.base,radius,h-active.base);
    ctx.globalAlpha *= 0.37;
    ctx.fillRect(0,active.bar*0.79,radius,active.base-active.bar*0.79);

    ctx.save();
    const wave = root + (h-root)*out(progress/0.63);
    const top = root-radius*out(progress/0.2);
    ctx.beginPath();
    ctx.rect(0,top,radius*2.6,wave-top);
    ctx.clip();
    ctx.globalAlpha = alpha * 0.93;
    poly(paper,ink,unit*0.34,ink);
    poly(paper,ink,unit*0.16,ivory);
    ctx.translate(-unit*0.14,0);
    poly(paper,profile.hot);
    ctx.clip();
    for (let y=0; y<h+unit; y+=unit*0.94) {
      poly([[0,y],[unit*3,y-unit*1.4],[unit*3,y-unit],[0,y+unit*0.4]],ink);
    }
    ctx.restore();
    for (const cut of cuts) {
      const length = out((progress-cut.delay)/0.142);
      if (!length) continue;
      ctx.save();
      ctx.translate(cut.x,cut.y);
      ctx.scale(length,length);
      ctx.translate(-cut.x,-cut.y);
      ctx.globalAlpha = alpha;
      poly(cut.outline,ink,Math.max(0.8,cut.width*0.32),profile.rim);
      ctx.restore();
    }
    fragments(side,t,clamp((1.47-progress)/0.24));
    ctx.restore();
  }

  function tick(now) {
    if (!active) return;
    const elapsed = (now-active.at)*0.001;
    if (elapsed>=active.profile.duration || motion.matches || document.hidden) return clear();
    ctx.clearRect(0,0,active.w,active.h);
    for (const side of active.sides) if (elapsed>side.wait) paint(side,elapsed-side.wait);
    frame = requestAnimationFrame(tick);
  }

  function hit(i,kind) {
    if (!Object.hasOwn(profiles,kind) || motion.matches || document.hidden) return;
    const profile = profiles[kind], at = performance.now();
    if (active && at-active.at<180 && active.profile.power>=profile.power) return;
    clear();
    const box = document.getElementById('game').getBoundingClientRect();
    const strip = document.getElementById('control').getBoundingClientRect();
    const hand = document.getElementById('hand').getBoundingClientRect();
    const {width:w, height:h, left, top} = box;
    if (!w || !h || !strip.height) return;
    const ratio = Math.min(devicePixelRatio,2,2500/w,2500/h);
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText = `position:fixed;pointer-events:none;z-index:7;left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
    canvas.width = Math.ceil(w*ratio);
    canvas.height = Math.ceil(h*ratio);
    ctx = canvas.getContext('2d');
    ctx.scale(ratio,ratio);
    ctx.lineJoin = 'round';
    const foot = Math.min(h-4,hand.bottom-top+Math.min(10,h*0.014));
    active = {at,profile,w,h,bar:strip.top-top,base:strip.bottom-top,gutter:hand.left-left,foot};
    active.sides = [makeSide(1,i),makeSide(-1,i)];
    document.body.append(canvas);
    frame = requestAnimationFrame(tick);
  }

  for (const name of ['resize','scroll','pagehide']) addEventListener(name,clear,{passive:true});
  document.addEventListener('visibilitychange',clear);
  return Object.freeze({hit,clear});
})();
