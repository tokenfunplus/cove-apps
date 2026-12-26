// The rim measures elapsed minutes. Each occurrence of a repeated local hour
// has its own tick, and no tick is invented in the spring-forward gap.
(() => {
  'use strict';
  const MIN=60000, HOUR=60*MIN, TAU=2*Math.PI;
  const paper='#ffefd2', mint='#76f3da', ink='#0d0c2b', lemon='#ffea12';
  const clamp=(a,b,x)=>Math.min(b,Math.max(a,x));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {parts}=HourTime;
  const px=758, radius=2550, arcY=727, top=655;
  const sweep=.108, perRad=HOUR/sweep;
  const aAt=x=>Math.asin((x-px)/radius);
  function arc(c,r,a,b,color,width) {
    c.beginPath(); c.arc(px,radius+arcY,r,a-TAU/4,b-TAU/4);
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function locate(c,angle) {
    c.translate(px+radius*Math.sin(angle),arcY+radius*(1-Math.cos(angle)));
    c.rotate(angle);
  }
  const wedge=new Path2D('M-77 4 Q-76 -15 0 -15 Q76 -15 77 4 L50 54 Q0 48 -50 54Z');
  const cap=new Path2D('M-76 1 Q-74 -13 0 -13 Q74 -13 76 1 L49 43 Q0 37 -49 43Z');
  const grooves=new Path2D('M-31 5 Q0 -3 31 5 M-25 13 Q0 7 25 13 M-18 21 Q0 17 18 21 M-56 7l-6 8 9 8 M-47 8l-5 7 8 7 M56 7l6 8 -9 8 M47 8l5 7 -8 7');
  const point=new Path2D('M-12 41L0 61L12 41Z');
  function thumb(c,angle,tension,compact,beat,reading) {
    c.save(); locate(c,angle);
    c.scale((compact?1.44:1)+tension*.04,(compact?1.12:1)+tension*.04);
    c.lineJoin='round'; c.strokeStyle=ink; c.lineWidth=3;
    c.fillStyle=ink; c.translate(1,6);c.fill(wedge);c.translate(-1,-6);
    c.fillStyle='#e49714'; c.fill(wedge); c.stroke(wedge);
    c.fillStyle=ink;
    for(let x=-46;x<=46;x+=5)c.fillRect(x,41,1.8,9);
    c.fillStyle=lemon;c.fill(point);c.stroke(point);
    c.translate(0,tension*3-3*beat);
    c.fill(cap);c.stroke(cap);
    c.fillStyle='#fff7ad';c.fill(new Path2D('M-66 0Q-27 -12 53 -4Q-39 -6 -66 5Z'));
    if(reading){
      c.fillStyle=ink;
      c.font='normal 43px Impact, "DIN Condensed", sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      c.fillText(reading,0,17,92);
      c.lineWidth=3.5;
      c.stroke(new Path2D('M-54 7l-5 8 6 6 M54 7l5 8 -6 6'));
    }else{
      c.lineWidth=3.8;c.stroke(grooves);
    }
    c.restore();
  }
  // Velocity in elapsed minutes/ms, over the last part of the gesture only.
  // An intentional stop, a reversal, or a release on a printed hour wins.
  function throwDistance(p,stamp,atHour) {
    if(reduced.matches||!p.moved||!p.near||p.edgeSince||p.extra||atHour)return 0;
    const trail=p.trail, last=trail[trail.length-1];
    if(stamp-last.t>45||trail.length<3)return 0;
    let first=last;
    for(let i=trail.length-2;i>=0;i--){
      const q=trail[i];
      if(last.t-q.t>105||(first.a-q.a)*(last.a-first.a)<0)break;
      first=q;
    }
    const dt=stamp-first.t, delta=(last.a-first.a)*60/sweep;
    if(dt<16||Math.abs(delta)<24)return 0;
    const speed=Math.abs(delta)/dt;
    // Give slow releases a wide dead band. Even a fast fling is catchable.
    const travel=Math.max(0,speed-.38);
    return Math.sign(delta)*Math.min(120,travel*124);
  }

  class Dial {
    constructor(el,callbacks) {
      this.el=el;this.canvas=el.querySelector('canvas');this.cb=callbacks;
      this.offset=this.tension=this.lag=this.beat=0;
      this.pointer=this.glide=null;
      el.addEventListener('pointerdown',e=>this.down(e));
      el.addEventListener('pointermove',e=>this.move(e));
      el.addEventListener('pointerup',e=>this.up(e));
      for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,e=>{
        if(this.pointer?.id===e.pointerId)this.abort();
      });
      el.addEventListener('wheel',e=>this.wheel(e),{passive:false});
      el.addEventListener('focus',()=>this.draw());
      el.addEventListener('blur',()=>this.draw());
      window.addEventListener('blur',()=>this.pointer?this.abort():this.stopGlide());
      window.addEventListener('pointerdown',e=>{
        if(!el.contains(e.target))this.stopGlide();
      },true);
      window.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&this.busy){e.preventDefault();this.abort()}
        else this.stopGlide();
      });
      reduced.addEventListener('change',()=>{
        if(!reduced.matches||!this.m)return;
        this.stopGlide();
        if(!this.pointer)this.sync(this.m,false);
      });
    }
    get busy(){return !!(this.pointer||this.glide)}
    sync(model,animate) {
      const old=this.visual, zone=this.m?.zone;
      const inFlight=this.guided&&!animate&&!reduced.matches&&zone===model.zone&&this.m.ms===model.ms;
      this.m=model;
      if(this.busy)return;
      if(inFlight){
        this.cb.read?.(this.reading);
        this.draw();
        return;
      }
      cancelAnimationFrame(this.frame);
      this.guided=false;
      if(animate==='guide'&&!reduced.matches&&old!=null){
        this.travel(old);
      }else if(animate&&!reduced.matches&&old!=null&&zone===model.zone&&Math.abs(model.ms-old)<=6*HOUR){
        this.settle(old);
      }else{
        this.visual=model.ms;
        this.offset=this.tension=this.lag=this.beat=0;
        this.cb.read?.(model.ms);
        this.draw();
      }
    }
    angle(x,box){
      return aAt(clamp(0,1600,(x-box.left)*1600/box.width));
    }
    down(e) {
      if(this.pointer||!this.m||e.button!==0||e.isPrimary===false)return;
      e.preventDefault();
      const catching=!!this.glide;
      this.stopGlide();
      this.el.focus({preventScroll:true});
      this.el.setPointerCapture(e.pointerId);
      cancelAnimationFrame(this.frame);
      const arrival=this.guided?this.snap(this.visual):this.m.ms;
      this.guided=false;
      const box=this.el.getBoundingClientRect(), a=this.angle(e.clientX,box);
      const along=(e.clientY-box.top)/box.height*280+top-arcY-radius*(1-Math.cos(a));
      if(catching)this.offset=clamp(-.262,.293,a);
      const near=catching||(along>-19&&along<(this.m.compact?90:68)&&Math.abs(a-this.offset)<(this.m.compact?.048:.032));
      this.pointer={
        id:e.pointerId,box, initial:arrival,start:near?arrival:this.visual,
        startX:e.clientX,origin:this.offset,correction:near?this.offset-a:0,
        angle:a, moved:false, near, edgeSince:0, extra:0,
        sky:this.skyMs,pressed:performance.now(),
        before:this.cb.begin(),prev:performance.now(),trail:[{a,t:e.timeStamp}]
      };
      this.el.classList.add('engaged');
      this.track();
    }
    move(e) {
      const p=this.pointer;
      if(!p||p.id!==e.pointerId)return;
      if(this.frame==null)this.frame=requestAnimationFrame(()=>this.track());
      p.moved ||= Math.abs(e.clientX-p.startX)>2;
      const a=this.angle(e.clientX,p.box);
      if(a===p.angle)return;
      p.angle=a;
      p.trail.push({a,t:e.timeStamp});
      while(p.trail.length>2 && e.timeStamp-p.trail[0].t>125)p.trail.shift();
    }
    snap(ms,steady=false) {
      const local=parts(ms,this.m.zone);
      const offset=local.offset*MIN, step=15*MIN;
      let target=Math.round((ms+offset)/step)*step-offset;
      const proposed=this.m.proposal;
      if(proposed!=null&&Math.abs(ms-proposed)<Math.abs(ms-target))target=proposed;
      if(this.m.hasHours)for(const range of this.m.ranges)for(const t of range){
        if(Math.abs(t-ms)<Math.abs(target-ms))target=t;
      }
      // Prevent jitter either side of a detent while preserving exact tick taps.
      if(steady&&Math.abs(ms-this.m.ms)<Math.abs(ms-target)+1.6*MIN)return this.m.ms;
      return target;
    }
    present(raw,target,a,stretch,dt,skyMs=raw){
      const prior=this.visual;
      if(target!==this.m.ms)this.cb.preview(target);
      const inertia=reduced.matches?0:Math.exp(-Math.max(1,dt)/52);
      const delta=clamp(-1,1,(skyMs-this.skyMs)/MIN/35);
      this.lag=reduced.matches?0:clamp(-1,1,this.lag*inertia+delta*.7);
      if(!reduced.matches&&Math.floor((prior+parts(prior,this.m.zone).offset*MIN)/HOUR)!==
        Math.floor((raw+parts(raw,this.m.zone).offset*MIN)/HOUR))this.beat=1;
      else this.beat*=Math.pow(inertia,.78);
      this.visual=raw;this.offset=a;this.tension=stretch;
      this.draw(skyMs);
    }
    track() {
      const p=this.pointer;
      if(!p)return;
      const stamp=performance.now(),dt=clamp(0,42,stamp-p.prev);
      p.prev=stamp;
      // Exactly the inverse projection of theta() at any distance. Only a
      // deliberate hold in the outer margin rolls new ticks under the grip.
      const a=clamp(-.262,.293,p.angle+p.correction);
      const edge=p.angle-clamp(-.251,.281,p.angle);
      if(p.moved&&edge){
        p.edgeSince ||= stamp;
        const ramp=clamp(0,1,(stamp-p.edgeSince-180)/430);
        p.extra+=clamp(-1,1,edge/.041)*ramp*ramp*dt*11400;
      }else p.edgeSince=0;
      const raw=p.near&&!p.moved?p.initial:p.start+(a-p.origin)*perRad+p.extra;
      const stretch=reduced.matches?1:Math.min(1,this.tension+dt/85+.03);
      // A tap jumps the readout immediately, but still lets the sun travel
      // to its new position. A drag follows the pointer without this delay.
      const tap=!p.near&&!p.moved&&!reduced.matches;
      const travel=tap?clamp(0,1,(stamp-p.pressed)/230):1;
      const skyMs=raw+(p.sky-raw)*(1-travel)**3;
      if(raw!==p.last||skyMs!==this.skyMs||stretch!==this.tension||this.lag||this.beat){
        const steady=p.last!=null&&p.moved;
        p.last=raw;
        let target=p.near&&!p.moved?p.initial:this.snap(raw,steady);
        if(!p.moved&&!p.near&&(this.m.hasHours||this.m.proposal!=null)){
          const hit=Math.min(6,22/p.box.width*1600/radius*60/sweep);
          const stops=this.m.ranges.flat();
          if(this.m.proposal!=null)stops.push(this.m.proposal);
          const boundary=stops.sort((a,b)=>Math.abs(a-raw)-Math.abs(b-raw))[0];
          if(Math.abs(boundary-raw)<hit*MIN)target=boundary;
        }
        this.present(raw,target,a,stretch,dt,skyMs);
        if(Math.abs(this.lag)<.006)this.lag=0;
        if(this.beat<.01)this.beat=0;
      }
      this.frame=(p.edgeSince||travel<1||stretch<1||this.lag||this.beat)?requestAnimationFrame(()=>this.track()):null;
    }
    up(e) {
      const p=this.pointer;
      if(!p||p.id!==e.pointerId)return;
      this.move(e);
      cancelAnimationFrame(this.frame);
      this.track();
      cancelAnimationFrame(this.frame);
      this.el.classList.remove('engaged');
      const raw=this.visual;
      const hour=(raw/MIN+parts(raw,this.m.zone).offset)/60;
      const locked=Math.abs(hour-Math.round(hour))<.105||
        this.m.ranges.some(range=>range.some(t=>Math.abs(t-raw)<5*MIN));
      const travel=throwDistance(p,e.timeStamp,locked);
      const dest=this.snap(raw+travel*MIN);
      if(Math.abs(travel)>8&&dest!==this.m.ms){
        this.glide=p;this.pointer=null;
        const start=performance.now(),a=this.offset,span=200+Math.abs(travel)*1.55;
        let prev=start;
        const coast=()=>{
          const stamp=performance.now(), t=clamp(0,1,(stamp-start)/span), drag=(1-t)**3;
          const ms=dest+(raw-dest)*drag;
          this.present(ms,t===1?dest:this.snap(ms,true),a*(.18+.82*drag),.38+.62*drag,stamp-prev);
          prev=stamp;
          if(t<1)this.frame=requestAnimationFrame(coast);
          else this.stopGlide();
        };
        this.frame=requestAnimationFrame(coast);
      }else this.finish(p);
    }
    stopGlide(){
      if(this.glide)this.finish(this.glide);
    }
    finish(p){
      cancelAnimationFrame(this.frame);
      // Keep preview and coast in the same undo record and storage write.
      this.cb.commit(p.before);
      this.glide=this.pointer=null;
      this.settle(this.visual);
    }
    abort(){
      if(!this.busy)return;
      const {before}=this.pointer||this.glide;
      cancelAnimationFrame(this.frame);
      this.pointer=this.glide=null;
      this.el.classList.remove('engaged');
      this.cb.cancel(before);
    }
    wheel(e) {
      if(e.ctrlKey||e.metaKey||this.pointer||!this.m||document.querySelector('dialog[open]'))return;
      if(this.m.compact&&document.documentElement.scrollHeight>window.innerHeight&&!e.shiftKey)return;
      e.preventDefault();this.stopGlide();
      if(performance.now()-this.lastWheel>160)this.accum=0;
      this.lastWheel=performance.now();
      this.accum=(this.accum||0)+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?22:1);
      const steps=Math.trunc(this.accum/50);
      if(!steps)return;
      this.accum-=steps*50;
      this.cb.step(clamp(-4,4,steps)*15,true);
    }
    // A long date jump takes a short arc in the destination zone. The
    // model holds the exact instant throughout, including DST folds.
    travel(start) {
      const {ms,zone}=this.m;
      let minutes=(ms-start)/MIN;
      if(Math.abs(minutes)>720){
        const diff=parts(ms,zone).minute-parts(start,zone).minute;
        minutes=((diff+2160)%1440)-720;
      }
      const span=340+Math.min(320,Math.sqrt(Math.abs(minutes))*15);
      const t0=performance.now(),startOffset=this.offset;
      const pull=clamp(-.074,.074,minutes*.00072);
      const quantum=MIN*(Math.abs(minutes)>90?15:5);
      this.guided=true;
      const frame=()=>{
        const t=reduced.matches?1:clamp(0,1,(performance.now()-t0)/span);
        const rest=(1-t)**3*(1+3*t);
        const tension=16*t*t*(1-t)**2;
        this.visual=ms-minutes*MIN*rest;
        this.offset=startOffset*rest+pull*tension;
        this.lag=clamp(-1,1,pull*16)*tension*(1-t*1.24);
        this.beat=tension;
        this.tension=tension*.91;
        this.guided=t<1;
        this.reading=ms+Math.round((this.visual-ms)/quantum)*quantum;
        this.cb.read?.(this.reading);
        this.draw();
        if(t<1)this.frame=requestAnimationFrame(frame);
      };
      frame();
    }
    settle(start) {
      const t0=performance.now(),{offset,tension,lag,beat}=this;
      const delta=start-this.m.ms, skyDelta=this.skyMs-this.m.ms;
      const span=offset?285:Math.min(430,155+Math.abs(delta)/MIN*1.3);
      const render=()=>{
        const t=reduced.matches?1:clamp(0,1,(performance.now()-t0)/span);
        // A small damped return on the wire, but no overshoot in the clock.
        const spring=(1-t)**3*(1+3*t)*Math.cos(3.8*t);
        this.visual=this.m.ms+delta*(1-t)**3;
        this.offset=offset*spring;
        this.tension=tension*(1-t)**2;
        this.lag=lag*(1-t)**2+offset*1.8*Math.sin(t*TAU)*(1-t);
        this.beat=beat*(1-t)**3;
        this.draw(this.m.ms+skyDelta*(1-t)**3);
        if(t<1)this.frame=requestAnimationFrame(render);
      };
      render();
    }
    draw(skyMs=this.visual) {
      const {canvas,visual,offset,m}=this;
      if(!m||visual==null)return;
      const c=canvas.getContext('2d');
      const scale=canvas.width/1600;
      c.setTransform(scale,0,0,canvas.height/280,0,-top*canvas.height/280);
      c.clearRect(0,top,1600,280);
      const theta=t=>offset+(t-visual)/perRad;
      arc(c,radius,-.35,.36,paper,3.6);
      arc(c,radius-12,-.35,.36,paper,8);
      if(m.compact)arc(c,radius-162,-.35,.36,'#242146',22);
      if(this.el.matches(':focus-visible'))arc(c,radius-161,-.102,.102,mint,4);
      if (m.hasHours) {
        for (const [start,end] of m.ranges) {
          const a=theta(start),b=theta(end);
          if(a>.36||b<-.35) continue;
          const tone=m.confident?mint:'#83bcee';
          if(end>start){
            arc(c,radius+21,a,b,ink,19);
            arc(c,radius+21,a,b,tone,12);
          }
          for(const point of new Set([a,b])){
            c.save();locate(c,point);c.translate(0,-20);c.rotate(TAU/8);
            c.fillStyle=ink;c.fillRect(-13,-13,26,26);
            c.fillStyle=tone;c.fillRect(-10,-10,20,20);c.restore();
          }
        }
        arc(c,radius+6,offset,offset+sweep*m.duration/60,'#fff1d7',3);
      }
      // Relabel only when the dial leaves this UTC hour or changes zone.
      const hour=Math.floor(visual/HOUR);
      if(hour!==this.hour||m.zone!==this.zone){
        this.hour=hour;this.zone=m.zone;
        const lo=hour*60-480;
        const base=lo-parts(lo*MIN,m.zone).minute%15;
        this.ticks=[];
        for(let i=base;i<=lo+1050;i+=15)this.ticks.push({ms:i*MIN,p:parts(i*MIN,m.zone)});
      }
      const ticks=[];
      for(const {ms,p} of this.ticks){
        const a=theta(ms);
        if(a>=-.35&&a<=.365)ticks.push({a,p});
      }
      c.fillStyle=paper;c.textAlign='center';c.textBaseline='middle';
      for(const {a,p} of ticks){
        const v=p.minute, major=v%60===0;
        c.save();locate(c,a);
        const proximity=Math.max(0,1-Math.abs(a-offset)/.018);
        const pressure=proximity*this.tension;
        c.fillStyle=pressure>.32?lemon:paper;
        const w=(major?15:v%30===0?10:4)+pressure*4;
        c.fillRect(-w/2,16,w,(major?38:v%30===0?26:13)+pressure*6);
        const limit=m.compact?.248:.233;
        if(major&&Math.abs(a)<limit){
          c.globalAlpha=Math.min(1,(limit-Math.abs(a))/.016);
          const hour=v/60;
          const text=String(m.h12?(hour%12||12):hour).padStart(2,'0');
          const duplicate=ticks.some(q=>q.p.minute===v && q.p.offset!==p.offset);
          c.font='normal 81px Impact, "DIN Condensed", sans-serif';
          if(m.compact)c.scale(1.34,1);
          if(!reduced.matches)c.scale(1+pressure*.04,1+pressure*.04);
          const vInset=Math.min(1,Math.max(0,(Math.abs(a)-.182)/.04));
          c.translate(0,100-vInset*6);c.scale(1-vInset*.10,1-vInset*.10);
          c.fillText(text,0,0,116);
          if(duplicate || m.h12) {
            c.font='bold 23px Arial, sans-serif';
            const text=duplicate?'UTC'+(p.offset>=0?'+':'')+(p.offset/60):hour>=12?'PM':'AM';
            // Tuck the outer suffix beside its hour, clear of the footer.
            const side=m.compact?0:clamp(0,1,(Math.abs(a)-.155)/.04);
            c.fillText(text,(duplicate?96:66)*Math.min(1,side*2),52-42*Math.max(0,side*2-1),duplicate?92:45);
          }
        }
        c.restore();
      }
      // Leave the suggested minute pinned to the moving scale, even if it
      // falls between two quarter-hour marks. The pin is a snap target.
      if(m.proposal!=null&&m.proposal!==m.ms&&!this.guided){
        const a=theta(m.proposal);
        if(a>-.29&&a<.33&&Math.abs(a-offset)>.014){
          c.save();locate(c,a);
          c.beginPath();c.moveTo(-13,7);c.lineTo(-13,47);c.lineTo(0,37);
          c.lineTo(13,47);c.lineTo(13,7);c.closePath();
          c.strokeStyle=ink;c.lineWidth=6;c.stroke();
          c.fillStyle='#ff476a';c.fill();c.restore();
        }
      }
      let reading='';
      if(this.busy||this.guided){
        const minute=parts(this.guided?this.reading:m.ms,m.zone).minute, h=Math.floor(minute/60);
        reading=String(m.h12?(h%12||12):h).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
      }
      thumb(c,offset,this.tension,m.compact,this.beat,reading);
      this.skyMs=skyMs;
      this.cb.pose(skyMs,px+radius*Math.sin(offset),arcY+radius*(1-Math.cos(offset)),
        this.tension,this.lag,reduced.matches?0:offset/sweep*this.tension);
    }
  }
  globalThis.HourDial=Dial;
})();
