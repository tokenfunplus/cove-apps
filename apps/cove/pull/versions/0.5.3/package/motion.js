// Ask Cove reviews each move before playback. Only a completed animation
// may consume that approval through the host.
const tabMotion = (() => {
  const stage = $("stage");
  const curtain = $("curtain");
  const layer = $("motion");
  const silk = $("silk");
  const logo = stage.querySelector("header img");
  const ink = "#18112d", gold = "#ffed35", cream = "#fffae5";
  const tau = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const ramp = (a,b,t) => clamp((t-a)/(b-a));
  const smooth = (a,b,t) => {
    const n = ramp(a,b,t);
    return n*n*(3-2*n);
  };
  let active;
  let wipe;

  function shape(c, color, ...xy) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(xy[0],xy[1]);
    for (let i=2; i<xy.length; i+=2) c.lineTo(xy[i],xy[i+1]);
    c.closePath();
    c.fill();
  }
  function star(c, x, y, size, color, angle=0) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(size,size);
    shape(c,color,0,-1, .16,-.14, .85,0, .16,.15, 0,1, -.16,.15, -.85,0, -.16,-.14);
    c.restore();
  }

  // One original projected page per visible tab. Fly it as a rigid plane
  // about its own center, and project its eyelet through that same camera.
  function projection(card, i, w, h) {
    const base = new DOMMatrix(getComputedStyle(card).transform);
    const cw = card.offsetWidth, ch = card.offsetHeight;
    const center = base.transformPoint({x:cw/2,y:ch/2});
    const cx = center.x/center.w, cy = center.y/center.w;
    const distance = Math.max(w,h)*.91;
    const camera = new DOMMatrix();
    camera.m34 = -1/distance;
    const rest = new DOMMatrix().translate(-cx,-cy).multiply(base);
    const sign = cy/h < .5 ? -1 : 1;
    card.style.zIndex = String(10+i);
    const pose = m => {
      card.style.transform=m.toString();
      const anchor = m.transformPoint({x:cw, y:.58*ch});
      return {x:anchor.x/anchor.w, y:anchor.y/anchor.w};
    };
    return {cw,ch,cx,cy,distance,camera,rest,sign,pose};
  }

  function cardPlane(card, i, total, w, h) {
    const {cx,cy,distance,camera,rest,sign,pose} = projection(card,i,w,h);
    const delay = .035 * (total-i-1);
    return (ctx, t, x, y, power) => {
      const n = ramp(.17+delay,.53+delay,t);
      const acceleration = n*n;
      const resistance = power*(1-n);
      const dx = -w*.034*resistance + w*(.12*n+2.14*acceleration*n);
      const dy = (cy-y)*.084*resistance + (y-cy)*acceleration - h*.55*acceleration*n;
      const z = distance*(.71*acceleration-.052*resistance);
      const rotation = 6*resistance - 19*acceleration;
      const m = new DOMMatrix().translate(cx+dx,cy+dy).multiply(camera)
        .translate(0,0,z).rotate(sign*12*n,-38*acceleration,sign*rotation).multiply(rest);
      const {x:endX,y:endY} = pose(m);
      ctx.save();
      ctx.translate(x,y);
      const length = Math.hypot(endX-x,endY-y);
      ctx.rotate(Math.atan2(endY-y,endX-x));
      const width = w*.006*(1+power+3*n);
      const tug = Math.sin(n*Math.PI)*width*3*sign;
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.quadraticCurveTo(length*.65,tug+width,length,0);
      ctx.quadraticCurveTo(length*.65,tug-width*.55,0,0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.quadraticCurveTo(length*.5,tug-width,length,0);
      ctx.lineWidth = Math.max(1,h*.003);
      ctx.strokeStyle = cream;
      ctx.stroke();
      star(ctx,length*(1-ramp(.025,.24,t)),tug*.5,width*1.6,cream);
      ctx.restore();
    };
  }

  // Fixed per-ray variation keeps screenprint hatching coherent across frames.
  function rush(c,w,h,x,y,t) {
    const attack = smooth(.01,.25,t);
    c.save();
    c.translate(x,y);
    for (let i=0; i<102; i++) {
      const a = (i*2.39996) % tau;
      const seed = (i*.7385)%1;
      const length = Math.hypot(w,h)*(.25+.9*seed);
      const tail = length*(1-attack*(.68+seed*.28));
      const breadth = attack*h*(i%11 ? .006 : .035)*(.32+seed);
      c.save();
      c.rotate(a);
      const color = [ink,cream,"#ef3d62",gold,ink][i%5];
      shape(c,color,tail,0,length,breadth,length*1.2,-breadth);
      if (i%11===0) {
        for (let j=0; j<5; j++) {
          const k = mix(tail,length,(t*1.7+j*.2)%1);
          star(c,k,0,breadth*(k-tail)/length*.5,cream);
        }
      }
      c.restore();
    }
    c.restore();
  }

  function portal(c,w,h,x,y,t,count) {
    const size = Math.min(w,h);
    const flare = Math.sin(Math.PI*ramp(.12,.43,t));
    const open = ramp(.26,.61,t);
    const speed = ramp(.26,1,t);
    const r = size*(.033+flare*.037)+Math.hypot(w,h)*.8*open*open;
    const u = mix(x,w*.5,smooth(.27,.72,t));
    const v = mix(y,h*.51,smooth(.27,.72,t));
    if (open<1) {
      c.save();
      c.translate(u,v);
      c.rotate(.6*t);
      for (let i=0; i<21; i++) {
        c.rotate(tau/21);
        const spike = r+flare*size*(.07+.21*((i*.653)%1));
        shape(c, i%3 ? gold : cream,r*.75,-r*.27,spike,0,r*.8,r*.19);
      }
      c.restore();
    }
    // The grip and the entrance pupil share a center. Maintain one continuous
    // silhouette as the ring opens onto the second, microscopic scene.
    c.save();
    c.beginPath();
    c.arc(u,v,r,0,tau);
    c.clip();
    if (t>.14) microcosm.fly(c,u,v,w,h,speed);
    c.restore();
    if (open<1) {
      for (const [color, thickness] of [[ink,.015],[gold,.011],[cream,.003]]) {
        c.beginPath();
        c.arc(u,v,r,0,tau);
        c.strokeStyle=color;
        c.lineWidth=size*thickness;
        c.stroke();
      }
    }
    if (t<.53) return;

    // The same gold filament that towed the tabs winds around the wordmark.
    const pop = ramp(.53,.75,t);
    const overshoot = 1+2.05*(pop-1)**3+1.05*(pop-1)**2;
    const span = Math.min(w*(w<h ? .78 : .55),h*1.05)*overshoot;
    const height = span*246/512;
    c.save();
    c.translate(u+w*.065*(1-pop),v);
    c.rotate((.112*(1-pop)-.035));
    const sweep = ramp(.5,.83,t);
    for (let side=-1; side<=1; side+=2) {
      c.save();
      c.scale(side,side);
      const ex = span*.47;
      for (let i=0; i<3; i++) {
        const dy = -height*(.18+i*.065);
        shape(c, [gold,cream,"#eb4b69"][i],ex*.56,dy+.14*height,ex+w*sweep,dy-h*(.09+i*.12),
          ex+w*sweep+.13*w,dy-h*(.05+i*.12));
      }
      c.restore();
    }
    c.drawImage(logo,-span*.5,-height*.5,span,height);
    c.translate(-span*.06,height*.25);
    c.rotate(-.09);
    c.font = `italic 900 ${span*.064}px Arial, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const tag=`${count} ${count===1 ? "TAB" : "TABS"}`;
    c.lineWidth=span*.013;
    c.lineJoin="round";
    c.strokeStyle=ink;
    c.strokeText(tag,0,0);
    c.fillStyle = cream;
    c.fillText(tag,0,0);
    c.restore();
    star(c,u+span*.32,v-height*.46,height*.15*Math.sin(pop*2.7),cream,.2);
  }

  function frame(run,t) {
    const {ctx:c,w,h,x,y,planes,count} = run;
    c.clearRect(0,0,w,h);
    const power = smooth(0,.18,t);
    if (t<.61) rush(c,w,h,w*.092,h*.695,t);
    for (const plane of planes) plane(c,t,x,y,power);
    portal(c,w,h,x,y,t,count);
  }

  // Rewind the lens into a tilted browser frame. Its slots, the projected
  // cards and their attachment points all use the same moving coordinate system.
  function returnWindow(cards,{w,h,count}) {
    const n=cards.length;
    const cols=w/h<1.1 ? Math.min(n,2) : n;
    const rows=Math.ceil(n/cols);
    const width=Math.min(w*.79/(cols+.22), h*.48/rows, w*.62);
    const height=width*.73, gap=width*.065;
    const bar=Math.min(h*.087,width*(cols===1 ? .18 : .30));
    const ww=cols*(width+gap)+gap, hh=rows*(height+gap)+gap+bar;
    const left=-ww/2, top=-hh/2;
    const slots=cards.map((card,i) => {
      const col=i%cols, row=Math.floor(i/cols);
      const inRow=Math.min(cols,n-row*cols);
      const x=(col-(inRow-1)*.5)*(width+gap);
      const y=top+bar+gap+height/2+row*(height+gap);
      return {x,y,...projection(card,i,w,h)};
    });
    const weight=Math.max(2,bar*.071);
    const dock={slots,width,height,bar,left,top,windowFrame};
    function windowFrame(c,t) {
      const enter=smooth(.21,.56,t);
      const kick=Math.sin(Math.PI*smooth(.46,.70,t))*.055;
      const m=new DOMMatrix().translate(w*mix(.09,.5,enter),h*mix(.695,.52,enter))
        .rotate(-6-17*(1-enter)+kick*42).skewX(-15).scale(enter+kick);
      if (!enter) return m;
      windThread(c,dock,m,t,false);
      c.save();
      c.transform(m.a,m.b,m.c,m.d,m.e,m.f);
      c.strokeStyle=ink;
      c.lineWidth=weight;
      c.lineJoin="round";
      const panel=(x,y,a,b,r,color) => {
        c.beginPath();
        c.roundRect(x,y,a,b,r);
        c.fillStyle=color;
        c.fill();
        c.stroke();
      };
      panel(left+weight*2,top+weight*3,ww,hh,weight*2,ink);
      panel(left,top,ww,hh,weight*2,cream);
      panel(left,top,ww,bar,[2*weight,2*weight,0,0],gold);
      for (const slot of slots) {
        panel(slot.x-width/2,slot.y-height/2,width,height,weight,"#392655");
        star(c,slot.x,slot.y,height*.2,cream);
      }
      const radius=bar*.16;
      for (let i=0; i<3; i++) {
        const x=ww/2-bar*(.52+.5*i);
        panel(x-radius,top+bar/2-radius,2*radius,2*radius,radius,[ink,"#ff526b",cream][i]);
      }
      c.fillStyle=ink;
      c.textBaseline="middle";
      c.font=`italic 1000 ${bar*.64}px Arial, sans-serif`;
      c.fillText(`${count} ${count===1 ? "TAB" : "TABS"}`,left+bar*1.32,top+bar*.54,ww-3.2*bar);
      c.restore();
      return m;
    }
    return dock;
  }

  // The loose end of the thread changes hands from fingertip to window.
  // Shorten the curve towards the moving eyelet, with a glint along the fibre.
  function filament(c,a,b,bend,width,pulse) {
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    if (length<1) return;
    // A short line must straighten before the card overtakes the shuttle.
    bend*=smooth(0,1.2*Math.abs(bend)+1,length);
    c.save();
    c.translate(a.x,a.y);
    c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(length*.5,bend-width,length,0);
    c.quadraticCurveTo(length*.5,bend+width,0,0);
    c.strokeStyle=ink;
    c.lineWidth=width*.32;
    c.stroke();
    c.fillStyle=gold;
    c.fill();
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(length*.5,bend,length,0);
    c.lineWidth=width*.31;
    c.strokeStyle=cream;
    c.stroke();
    star(c,length*pulse,bend*2*pulse*(1-pulse),width*2.1,cream,.2);
    c.restore();
  }

  function reelCard(run,m,ring,t,slot,i) {
    const {front:c,w,h,dock}=run;
    const {cx,cy,cw,ch,camera,rest,distance,sign,pose}=slot;
    const delay=.053*i;
    const lift=smooth(0,.32,t);
    const travel=smooth(.28+delay,.66+delay,t);
    const lock=ramp(.66+delay,.83+delay,t);
    const bounce=Math.sin(lock*Math.PI*1.5)*(1-lock)**2;
    const wind=lift*(1-travel);
    const dx=(.76*w-cx)*wind*.51, dy=(.49*h-cy)*wind*.48;
    const swing=Math.sin(Math.PI*travel);
    const fly=new DOMMatrix().translate(cx+dx+w*.08*wind,cy+dy+sign*h*(.045*wind+.24*swing))
      .multiply(camera).translate(0,0,distance*.11*wind)
      .rotate(sign*16*wind,30*wind,sign*(wind*11+swing*23)).multiply(rest);
    const target=m.translate(slot.x,slot.y).scale(dock.width/cw,dock.height/ch)
      .translate(-cw/2,-ch/2);
    // Interpolate in homogeneous coordinates, then spring against the stop.
    const landing=target.toFloat64Array();
    const blend=travel+.085*bounce;
    const poseMatrix=new DOMMatrix(fly.toFloat64Array().map((v,k)=>mix(v,landing[k],blend)));
    const eye=pose(poseMatrix);
    const anchor=m.transformPoint({x:slot.x+dock.width*.5,y:slot.y+dock.height*.08});
    const catchUp=smooth(.32,.56,t);
    const hook={x:mix(ring.x,anchor.x,catchUp),y:mix(ring.y,anchor.y,catchUp)};
    const size=Math.min(w,h);
    if (travel<1) {
      const arc=sign*size*(.34+.12*(i%2))*wind;
      const thickness=size*(.005+.009*lift)*(1-.55*travel);
      if (catchUp>0 && catchUp<1) {
        filament(c,ring,hook,-size*.10*wind,thickness*.6,catchUp);
      }
      filament(c,hook,eye,arc,thickness,1-ramp(.04,.66+delay,t));
      star(c,eye.x,eye.y,thickness*1.9,gold,.26);
      star(c,eye.x,eye.y,thickness*1.3,cream,.26);
    } else if (lock<1) {
      const flare=1-lock;
      for (let j=0; j<7; j++) {
        const a=j*tau/7;
        const r=size*(.018+.11*lock);
        star(c,anchor.x+r*Math.cos(a),anchor.y+r*Math.sin(a),size*.044*flare,j%2 ? cream : gold,a);
      }
    }
  }

  // Follow the last card with one continuous loop back to the return arrow.
  // Draw the far side behind the frame and the near side over the covers.
  function windThread(c,{left,top,bar},m,t,near) {
    if (t<=.56 || t>=1) return;
    const a=-left*1.15, b=-top*1.21;
    const x=left+bar*.67, y=top+bar*.50;
    const end=tau-Math.acos(x/a);
    const tilt=(y-b*Math.sin(end))/x;
    const tip=mix(-1.36,end,smooth(.56,.96,t));
    const tail=mix(-1.36,end,smooth(.67,1,t));
    const start=near ? Math.max(0,tail) : tail;
    const stop=near ? tip : Math.min(0,tip);
    if (start>=stop) return;
    const width=bar*.18*(1-smooth(.89,1,t));
    c.save();
    c.transform(m.a,m.b,m.c,m.d,m.e,m.f);
    c.transform(1,tilt,0,1,0,0);
    c.beginPath();
    c.ellipse(0,0,a,b,0,start,stop);
    c.lineCap="round";
    for (const [color,size] of [[ink,1.36],[gold,1],[cream,.37]]) {
      c.strokeStyle=color;
      c.lineWidth=size*width;
      c.stroke();
    }
    for (let i=0; i<4; i++) {
      const angle=tip-i*.16;
      if (angle<start || angle>stop) continue;
      star(c,a*Math.cos(angle),b*Math.sin(angle),width*(4-i),cream,angle);
    }
    c.restore();
  }

  function returnFrame(run,t) {
    const {ctx:c,front,w,h,x,y,dock}=run;
    const size=Math.min(w,h);
    c.clearRect(0,0,w,h);
    front.clearRect(0,0,w,h);
    const sweep=smooth(.10,.56,t);
    const flare=Math.sin(Math.PI*sweep);
    const u=mix(x,w*.5,sweep), v=mix(y,h*.50,sweep);
    const radius=size*.032*smooth(0,.1,t)+Math.hypot(w,h)*.61*smooth(.12,.52,t);
    c.save();
    const iris=new Path2D();
    iris.arc(u,v,radius,0,tau);
    c.clip(iris);
    if (radius>0) microcosm.fly(c,u,v,w,h,1-.91*smooth(.12,1,t));
    c.restore();
    if (sweep<1) {
      c.strokeStyle=gold;
      c.lineWidth=size*(.009+.025*flare);
      c.stroke(iris);
    }
    c.save();
    c.globalAlpha=.78*Math.sin(Math.PI*smooth(0,.87,t));
    rush(c,w,h,w*.092,h*.695,.66-t*.42);
    c.restore();

    const m=dock.windowFrame(c,t);
    const home=m.transformPoint({x:dock.left+dock.bar*.67,y:dock.top+dock.bar*.50});
    const ring={x:mix(x,home.x,sweep),y:mix(y,home.y,sweep)-h*flare*.29};
    dock.slots.forEach((slot,i)=>reelCard(run,m,ring,t,slot,i));
    windThread(front,dock,m,t,true);
    front.save();
    front.translate(ring.x,ring.y);
    front.rotate((1-sweep)*1.15);
    const r=mix(size*.038,dock.bar*.36,sweep);
    front.beginPath();
    front.arc(0,0,r,0,tau);
    front.fillStyle=gold;
    front.fill();
    front.strokeStyle=ink;
    front.lineWidth=r*.18;
    front.stroke();
    shape(front,ink,-r*.61,0,0,-r*.59,0,-r*.23,r*.54,-r*.23,r*.54,r*.23,0,r*.23,0,r*.59);
    const spark=Math.sin(Math.PI*smooth(.89,1,t));
    star(front,r*.84,-r*.7,r*(.45+flare+1.6*spark),cream,.15);
    front.restore();
  }

  function stop(proceed) {
    if (!active) return;
    const run=active;
    active=null;
    clearTimeout(run.timeout);
    cancelAnimationFrame(run.raf);
    run.events.abort();
    run.resolve(proceed);
  }

  function play(type, count) {
    if (document.hidden) return Promise.resolve(false);
    const returning = type === "restore";
    const duration = returning ? 740 : 760;
    if (wipe) hide();
    if (lessMotion.matches || (!returning && !logo.naturalWidth)) return Promise.resolve(true);
    const ctx=layer.getContext("2d");
    const front=returning && silk.getContext("2d");
    if (!ctx || (returning && !front)) return Promise.resolve(true);
    const w=stage.clientWidth, h=stage.clientHeight;
    const scale=Math.min(devicePixelRatio,1.6,Math.sqrt(2050000/(w*h)));
    for (const c of returning ? [ctx,front] : [ctx]) {
      c.canvas.width=Math.round(w*scale);
      c.canvas.height=Math.round(h*scale);
      c.setTransform(c.canvas.width/w,0,0,c.canvas.height/h,0,0);
    }
    silk.hidden=!returning;
    curtain.hidden=false;
    const {x,y}=scene.gripPoint;
    scene.suspend();
    stage.inert = true;
    document.body.dataset.pulling=type;
    const cards=[...$("cards").children];
    const run = {ctx,front,w,h,x,y,count};
    if (returning) run.dock = returnWindow(cards,run);
    else run.planes=cards.map((card,i) => cardPlane(card,i,cards.length,w,h));
    const draw = returning ? returnFrame : frame;
    return new Promise(resolve => {
      const events=new AbortController();
      run.resolve=resolve;
      run.events=events;
      active=run;
      const start=performance.now();
      function tick(time) {
        const t=clamp((time-start)/duration);
        try {
          draw(run,t);
        } catch (error) {
          console.error("PULL transition interrupted.", error.name);
          stop(false);
          return;
        }
        if (t<1) run.raf=requestAnimationFrame(tick);
        else stop(true);
      }
      const signal = events.signal;
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop(false);
      }, {signal});
      document.addEventListener("keydown", e => {
        if (e.key==="Escape") { e.preventDefault(); stop(false); }
      }, {signal});
      lessMotion.addEventListener("change", () => stop(true), {signal});
      // Throttled frames must not cause a delayed move in a background window.
      run.timeout=setTimeout(() => stop(false),duration+950);
      tick(start);
    });
  }

  function hide() {
    if (wipe) {
      wipe.onfinish=null;
      wipe.cancel();
      wipe=null;
    }
    curtain.hidden=true;
    curtain.replaceChildren(layer,silk);
    stage.append(curtain);
    layer.width=silk.width=1;
  }

  function clear(reveal) {
    if (!document.body.hasAttribute("data-pulling")) return;
    const returning = document.body.dataset.pulling === "restore";
    const animate = reveal && !document.hidden && !lessMotion.matches;
    // Keep the actual docked cards over the new selection until the wipe ends.
    if (returning && animate) {
      curtain.append(...$("cards").children);
      // A return closes this review. Wipe into the home screen without
      // requesting the contents of the original window again.
      document.body.append(curtain);
    }
    stage.inert=false;
    scene.resume();
    // Apply the original projection before re-enabling the layout transitions.
    stage.getBoundingClientRect();
    delete document.body.dataset.pulling;
    if (!animate) return hide();
    wipe=curtain.animate([
      {clipPath:"polygon(0% 0%,125% 0%,100% 100%,-25% 100%)"},
      returning
        ? {clipPath:"polygon(0% 0%,0% 0%,-25% 100%,-25% 100%)", transform:"translateX(-14%)"}
        : {clipPath:"polygon(125% 0%,125% 0%,100% 100%,100% 100%)"}
    ], {duration:195,easing:"cubic-bezier(.64,0,.32,1)",fill:"forwards"});
    wipe.onfinish=hide;
  }
  function cancel() {
    stop(false);
    clear(false);
    if (wipe) hide();
  }
  return {play,clear,cancel};
})();
