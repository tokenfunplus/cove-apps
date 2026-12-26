// The characters share a floor line. Each sheet holds three rows of four drawings.
const Stage = (() => {
  const canvas = document.querySelector('#actors');
  const ctx = canvas.getContext('2d');
  const sprites = [...document.querySelectorAll('#sheets img')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tones = ['#46e2ff','#ffb14c','#fe72ff'];
  const roles = [0,1,2], actors = roles.map(()=>({}));
  const airTag = document.querySelector('#air');
  const sky = document.querySelector('#sky');
  let w=0,h=0,dpr,air=1,focus=.5,clock=0,finished,litAt=0,entryAt=0;
  const turn=Math.PI*2;
  let blockedUntil=0,night=0,dusk=0,challenge=false;
  const soft=[
    [[0,640],[2,110],[3,710],[0,520],[3,540],[0,210]],
    [[0,750],[3,630],[2,130],[0,540],[3,1080]],
    [[1,980],[2,240],[0,550],[1,1150],[2,270]]
  ];
  const spent=[
    [[3,1230],[2,275],[3,780],[0,365],[3,1420]],
    [[9,1220],[3,800],[2,230],[3,580],[9,1040]],
    [[9,1120],[1,970],[2,245],[1,550],[9,900]]
  ];
  // Freeze just the pose track at contact. Projectiles, ink and numbers stay legible.
  function hitStop(ms){
    if(motion.matches)return;
    const now=performance.now();
    blockedUntil=now+ms;
    for(const actor of actors){
      actor.since+=ms;
      if(actor.land>now)actor.land+=ms;
    }
  }
  const landing={arrive:142,fire:347,hurt:322,win:320,taunt:320,buff:320,guard:108};
  const idle = [
    [[0,490],[1,370],[2,90],[1,180],[0,460],[3,150],[0,480]],
    [[0,720],[2,95],[0,510],[1,500],[0,485],[3,140]],
    [[0,480],[1,220],[0,330],[2,85],[3,290],[0,175]]
  ];
  const moves = {
    arrive:[[4,142],[0,100],[10,310],[1,125]],
    wind:[[3,100],[4,145],[5,195]],
    fire:[[6,105],[7,215],[4,95]],
    hurt:[[8,310],[3,120],[2,80]],
    guard:[[3,180],[0,90],[3,245],[0,100]],
    buff:[[1,185],[11,345],[10,240],[0,100]],
    taunt:[[3,100],[10,360],[0,90],[10,210]],
    win:[[11,345],[10,245],[11,240]],
    look:[[1,185],[0,130]],
    groove:[[2,95],[3,145],[1,156],[0,91],[3,142],[1,147],[10,345],[0,160]],
    boast:[[3,157],[11,320],[10,412],[1,296],[0,212]],
    tease:[[1,139],[2,115],[3,245],[0,122],[11,418],[10,254],[0,135]],
    yawn:[[3,340],[2,268],[0,390],[3,420]],
    jeer:[[3,120],[10,310],[1,102],[10,245],[0,125]]
  };
  const gutters=[[[0,362,724,1086,1448],[0,362,724,1086,1448],[0,362,722,1091,1448]],
    [[0,362,724,1086,1448],[0,362,718,1090,1448],[0,362,720,1086,1448]],
    [[0,362,724,1086,1448],[0,362,714,1066,1448],[0,362,723,1082,1448]],
    [[0,350,718,1084,1448],[0,347,708,1068,1448],[0,356,710,1084,1448]],
    [[0,362,732,1082,1448],[0,364,718,1082,1448],[0,356,714,1084,1448]]];
  for(let hero=5;hero<=6;hero++)gutters.push(Array.from({length:3},()=>[0,362,724,1086,1448]));
  const ratio=()=>Math.min(.7, (w<600 ? .324 : .306)*w/h);
  const center=i=>(i+.5)/3;
  function point(i){return [center(i),.80-ratio()*.43];}
  function resize() {
    const rect=canvas.getBoundingClientRect();
    w=rect.width;h=rect.height;
    dpr=Math.min(devicePixelRatio,2,2700/Math.max(w,1));
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    clock=0;
  }
  new ResizeObserver(resize).observe(canvas);
  const key = (track,t) => {
    for (const [id,ms] of track) {
      if (t<ms) return id;
      t-=ms;
    }
    return null;
  };
  function play(i,action,dir=0,speed=1) {
    const since=performance.now();
    const poseStart=Math.max(since,blockedUntil);
    Object.assign(actors[i],{action,dir,speed,since:poseStart});
    if(landing[action]) actors[i].land=poseStart+landing[action]/speed;
    clock=0;
  }
  let gameBossHot=false;
  function update(board,entry=false) {
    Venues.update(board);
    gameBossHot=document.querySelector("#game").dataset.rage==="yes";
    if(entry||air!==board.air||board.result) litAt=performance.now();
    if(entry){
      entryAt=litAt;
      blockedUntil=0;
      challenge=!!board.challenge;
      night=0;
    }
    dusk=Math.min(1,(board.round-1)/(challenge?2:5));
    air=board.result?.winner??board.air;
    finished=board.result;

    airTag.hidden = !!finished;
    if(entry) focus=center(air);
    board.players.forEach((p,i)=>{
      actors[i].out=!p.hp;
      actors[i].hp=p.hp;
      const form=board.unlocked?.[i]?board.branches?.[i]:null;
      if(form!=null && (entry||actors[i].form==null))actors[i].awoke=performance.now();
      actors[i].form=form;
      const marks=Bruises.update(i,p.hp,entry);
      document.querySelector('#seats').children[i].dataset.marks=marks;
      if(entry) play(i,'arrive',0,1+i*.14);
      if(finished?.winner===i) play(i,'win');
    });
    clock=0;
  }
  function disc(i,now) {
    const x=w*center(i),y=h*.807,r=h*ratio()*.51,rx=.151;
    const selected=i===air, color=tones[i];
    ctx.save(); ctx.translate(x,y); ctx.scale(1,rx);
    ctx.fillStyle='#060d28d9';
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=selected?'#fff484':color;
    ctx.lineWidth=4;ctx.stroke();
    ctx.strokeStyle=color+'70';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,r*1.055,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#0007';
    ctx.beginPath();ctx.arc(0,0,r*.8,0,Math.PI*2);ctx.fill();
    if(!motion.matches && !actors[i].out) {
      const t=now*.001*(selected?1.7:.57)+i;
      ctx.lineCap='round';
      ctx.strokeStyle=selected?'#fff6b3':color+'be';
      ctx.lineWidth=Math.min(5,r*.043);
      for(let j=0;j<3;j++){
        const angle=t+j*turn/3;
        ctx.beginPath();ctx.arc(0,0,r*.94,angle,angle+.43);ctx.stroke();
      }
      const u=(now-actors[i].land)/394;
      if(u>=0 && u<1) {
        const k=1-(1-u)**3;
        ctx.globalAlpha=(1-u)**1.5;
        ctx.strokeStyle=color;
        ctx.lineWidth=r*.052;
        ctx.beginPath();ctx.arc(0,0,r*(.43+.94*k),0,turn);ctx.stroke();
        ctx.scale(1,1/rx);
        ctx.fillStyle=selected?'#ffdf78':color;
        for(const side of [-1,1]) for(let j=0;j<5;j++) {
          const sx=side*r*(.6+k*(.36+j*.10));
          const sy=-r*(.05+4*u*(1-u)*(.26-j*.041));
          ctx.fillRect(sx,sy,r*.023,r*.041);
        }
      }
    }
    ctx.restore();
  }
  // The power form sprouts a fan of speed lines. The guard form carries
  // three orbiting plates. Draw the front half separately around the body.
  const hues=['#3bf5ff','#ffad27','#f973ff','#fc538d','#f44230','#5fffc2'];
  const lance=new Path2D('M-7 2 L-14 -18 L-7 -15 L0 -37 L8 -14 L14 -17 L7 2 Z');
  const plate=new Path2D('M0 -10 L10 -5 L8 5 L0 12 L-8 5 L-10 -5 Z');
  function formFX(a,hero,now,size,front){
    if(a.out||a.form==null)return;
    const t=motion.matches?0:now/1000;
    const shine=motion.matches?0:Math.max(0,1-(now-a.awoke)/870);
    const hue=hues[hero]||'#ffeb65';
    ctx.save();ctx.scale(size/100,size/100);ctx.translate(0,-41);
    ctx.lineJoin='round';ctx.lineWidth=1.8;ctx.strokeStyle='#180929';
    if(!front){
      const glow=ctx.createRadialGradient(0,0,12,0,0,57);
      glow.addColorStop(0,hue);glow.addColorStop(.67,hue+'80');glow.addColorStop(1,hue+'00');
      ctx.fillStyle=glow;ctx.fillRect(-57,-57,114,114);
      if(shine){
        ctx.save();ctx.globalAlpha=shine;ctx.lineWidth=4*shine;
        ctx.strokeStyle='#fffde6';ctx.beginPath();ctx.arc(0,0,18+50*(1-shine),0,turn);ctx.stroke();
        ctx.restore();
      }
    }
    if(a.form===0&&!front){
      for(const side of [-1,1]){
        for(let j=0;j<3;j++){
          ctx.save();
          ctx.rotate(side*(.65+j*.52+.042*Math.cos(t*2.8+j)));
          ctx.translate(0,-22);ctx.scale(.62,.77-j*.09+.09*Math.sin(j*3+t*4)+.21*shine);
          ctx.fillStyle=hue;ctx.fill(lance);ctx.stroke(lance);
          ctx.scale(.46,.83);ctx.fillStyle='#fffbdc';ctx.fill(lance);ctx.restore();
        }
      }
    }else if(a.form===1){
      for(let j=0;j<3;j++){
        const angle=t*1.34+j*turn/3,x=Math.cos(angle),z=Math.sin(angle);
        if((z>=0)!==front)continue;
        ctx.save();
        ctx.translate(43*x,13*z+17+Math.sin(t*3.1+j)*2.3);
        ctx.rotate(x*.23);ctx.scale(.55+.19*z,.68+.17*z);
        ctx.fillStyle=hue;ctx.fill(plate);ctx.stroke(plate);
        ctx.scale(.72,.72);ctx.fillStyle='#292056';ctx.fill(plate);
        ctx.scale(.65,.75);ctx.fillStyle='#fffdc8';ctx.fill(plate);ctx.restore();
      }
    }
    if(front){
      for(let j=0;j<7;j++){
        const u=(j/7+t*.34)%1;
        ctx.save();ctx.globalAlpha=Math.sin(u*Math.PI)*.9;
        ctx.translate((j%2?1:-1)*(31+8*Math.cos(j*247+u*6)),38-75*u);
        ctx.rotate(Math.PI/4);ctx.fillStyle=j%2?hue:'#fffdec';
        ctx.fillRect(-1.3,-1.3,2.6,2.6);ctx.restore();
      }
    }
    ctx.restore();
  }
  function actor(i,now) {
    const a=actors[i],action=a.action;
    const elapsed=Math.max(0,(now-a.since)*a.speed);
    const hero=L10n.role(i),image=sprites[hero];
    if (!image.naturalWidth) return;
    const dx = a.dir || (i===0 ? 1 : -1);
    const size=ratio()*h*(a.form!=null&&!a.out?1.052:1)*(hero===6?1.16:hero===4?1.10:hero===2?1.08:1);
    const floor=.834*h;
    let x=center(i)*w,y=floor,tilt=0;
    let frame=motion.matches?null:key(moves[action]||[],elapsed);
    const playing=frame!==null;
    if (!playing) {
      const t=motion.matches?0:now;
      const track=a.hp<=3?spent[i]:a.hp<=6?soft[i]:idle[i];
      frame = motion.matches?track[0][0]:key(track,(t+i*247)%track.reduce((sum,v)=>sum+v[1],0));
      if (finished?.winner===i) frame=11;
      if(a.out) frame=9;
      if(!motion.matches&&!a.out) {
        const beat=now*(.0027+i*.0005)+i*2;
        // Keep feet planted while each fighter shifts weight at a different pace.
        const exhaustion=Math.max(0,7-a.hp)/6;
        tilt=(i===2?.014:.008)*Math.sin(beat)+exhaustion*(dx*.058+.036*Math.sin(beat*1.34));
        y-=size*(i===2?.016:.006)*(.5+.5*Math.sin(beat+.8));
        y+=exhaustion*size*(.035+.015*Math.cos(beat*2.7));
        x+=exhaustion*size*.039*Math.sin(beat*1.24);
      }
    } else if(action==='fire') {
      // A brief dash with different takeoff and landing frames.
      const u=Math.min(1,elapsed/415);
      x+=dx*size*.36*Math.sin(Math.PI*Math.sqrt(u));
      const hop=Math.min(1,elapsed/landing.fire);
      y-=4*hop*(1-hop)*size*.115;
      tilt=dx*.072*Math.sin(u*turn);
    } else if(action==='wind') {
      const pull=Math.sin(Math.min(1,elapsed/450)*Math.PI);
      x-=dx*size*.081*pull;
      tilt=-dx*.074*pull;
      y+=size*.012*pull;
    } else if(action==='hurt') {
      const u=elapsed/510;
      const recoil=Math.sin(Math.sqrt(u)*Math.PI);
      x+=dx*size*.169*recoil;
      y-=size*.099*Math.max(0,Math.sin(u*1.5*Math.PI));
      tilt=dx*.16*Math.sin(u*turn)*(1-u);
    } else if(action==='win'||action==='taunt'||action==='buff') {
      y-=size*.085*Math.max(0,Math.sin((elapsed-90)/230*Math.PI));
    } else if(action==='groove'||action==='jeer'){
      const dance=elapsed*.021;
      const b=Math.max(0,Math.sin(dance));
      y-=size*b*.045;
      tilt=Math.sin(dance*.5)*.07;
      x+=dx*size*.048*Math.sin(dance*.5);
    } else if(action==='boast'||action==='tease'){
      const d=Math.sin(Math.min(1,elapsed/1400)*Math.PI);
      y-=size*d*(i===1?.066:.091);
      tilt=d*Math.sin(elapsed*.013)*.078;
    } else if(action==='arrive'){
      const fall=Math.min(1,elapsed/landing.arrive);
      y-=size*.24*(1-fall*fall);
      x-=dx*size*.093*(1-fall);
    }
    if(!motion.matches) {
      const u=(now-a.land)/220;
      if(u>0&&u<1) y-=size*.026*Math.sin(u*Math.PI)*(1-u);
    }
    ctx.save();
    if(a.out && !playing) ctx.globalAlpha=.47;
    const row=Math.floor(frame/4),col=frame%4;
    const bounds=gutters[hero][row], left=bounds[col], width=bounds[col+1]-left;
    const top=row*362;
    ctx.translate(x,y);
    ctx.rotate(tilt);
    if((hero===1||hero===2)!==(i!==0))ctx.scale(-1,1);
    formFX(a,hero,now,size,false);
    if((hero===6||hero===4&&!document.querySelector('#game').dataset.city) && gameBossHot)ctx.filter='saturate(1.4) brightness(1.18)';
    if(i===1 && a.dir===1 && playing && ['fire','wind'].includes(action)) ctx.scale(-1,1);
    const bruised=Bruises.sprite(i,frame,image,left,top,width);
    const pose=()=>ctx.drawImage(bruised||image,bruised?0:left,bruised?0:top,width,362,-width/724*size,-size*.955,size*width/362,size);
    if(playing && action==='fire' && elapsed<310){
      // The leading edge stays solid. Earlier positions leave short colored echoes.
      const distance=Math.sin(Math.PI*elapsed/310)*size*.115;
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      for(let j=3;j>0;j--){
        ctx.globalAlpha=.22-j*.048;
        ctx.save();
        ctx.translate((i===1 && a.dir===1 ? 1:-dx)*j*distance,j*j*size*.004);
        pose();
        ctx.restore();
      }
      ctx.restore();
    }
    pose();
    formFX(a,hero,now,size,true);
    if(!playing&&a.hp>0&&a.hp<=5&&!motion.matches&&!finished)Bruises.sweat(ctx,i,frame,size,now,a.hp);
    if(playing && action==='hurt' && elapsed<97){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.46*(1-elapsed/97);
      pose();ctx.restore();
    }
    ctx.restore();
  }

  // The broadcast camera banks as it crosses the skyline. Its gimbal follows the light.
  function drone(now) {
    if(motion.matches || finished || h<210) return;
    const elapsed=Math.max(0,(now-entryAt)/1000);
    if(elapsed<4.1)return;
    const pass=Math.floor(elapsed/16);
    const u=(elapsed%16)/11;
    if(u>1) return;
    const side=pass%2?-1:1;
    const x=w*(.5+side*(u-.5)*1.16);
    const y=h*((w<600?.33:.26)+.025*Math.sin(u*turn*2)) + 3*Math.sin(now*.004);
    const scale=Math.min(1.18,w/835,h/330);
    ctx.save();
    ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.rotate(side*.074*Math.cos(u*turn*2));
    const oval=(x,y,a,b,color)=>{
      ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,turn);ctx.fillStyle=color;ctx.fill();
    };
    ctx.lineWidth=3;ctx.strokeStyle='#080f24';ctx.lineJoin='round';
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s*19,-5);ctx.lineTo(s*20,-11);ctx.stroke();
      oval(s*20,-11,12,2.7,'#07172d');
      oval(s*20,-12,8+3*Math.sin(now*.033),1.3,'#a5ffff');
      oval(s*19,-7,4,2.6,'#0b3752');
      oval(s*19,-7,2.7,1.2,'#3bf2ff');
    }
    ctx.fillStyle='#ffae20';
    ctx.beginPath();ctx.roundRect(-14,-8,28,16,6);ctx.fill();ctx.stroke();
    oval(-9,-4,2.6,1.5,'#fff6bc');
    oval(9,-6,2,2,'#ff2548');
    const aim=6*Math.tanh((focus*w-x)/h);
    oval(aim,4,9,9,'#060d23');
    oval(aim,4,6,6,'#37cbfb');
    oval(aim,4,4.5,5,'#0a2462');
    oval(aim-2,2,2,2,'white');
    ctx.restore();
  }

  function scenery(now) {
    const drift=motion.matches?0:now/1000;
    const x=focus*w, base=h*.83;
    const gain=motion.matches?0:Math.max(0,1-Math.max(0,now-litAt)/750);
    const sway=motion.matches?0:Math.sin(drift*.85)*h*.05;
    ctx.save();
    const glow=ctx.createLinearGradient(0,0,0,h);
    glow.addColorStop(0,'#fff9b60a');glow.addColorStop(.55,'#ffde7340');glow.addColorStop(1,'#ffda7240');
    ctx.fillStyle=glow;
    const r=Math.min(w*.165,h*.5);
    ctx.beginPath();ctx.moveTo(x-r*.4+sway,0);ctx.lineTo(x+r*.4+sway,0);ctx.lineTo(x+r,base);ctx.lineTo(x-r,base);ctx.fill();
    for (const side of [-1,1]) {
      ctx.save();ctx.translate(x+r*side,base);
      ctx.rotate(side*(-.48+Math.sin(drift*1.8)*.23));
      ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(-r*.22,-h);ctx.lineTo(r*.22,-h);ctx.lineTo(3,0);
      ctx.fillStyle='#fff6a419';ctx.fill();ctx.restore();
      const tx=x+sway+side*r*(1.42+.37*Math.sin(drift*.94+side));
      ctx.beginPath();ctx.moveTo(tx-2,0);ctx.lineTo(tx+2,0);
      ctx.lineTo(x+r*.55,base);ctx.lineTo(x-r*.55,base);
      ctx.fillStyle='rgba(255,237,145,'+(.059+.121*gain)+')';ctx.fill();
    }
    // Tiny embers behind the champion. Stagger the glow and speed.
    for (let i=0;i<48;i++) {
      const u=(i*.786+drift*(.13+i%5*.026))%1;
      ctx.fillStyle='rgba(255,229,134,'+Math.sin(u*Math.PI)*.86+')';
      const sx=x+r*(Math.sin(i*82)*.99+.16*Math.sin(u*5+i)), sy=base*(1-u);
      const size=Math.min(2.3,r*.018)*(1+gain*.45);
      ctx.fillRect(sx,sy,size,size*(1+i%4));
      if(i%6===0) {
        const spark=size*(.55+.45*Math.sin(i+drift*3));
        ctx.fillRect(sx-spark*2,sy,spark*5,spark);
        ctx.fillRect(sx,sy-spark*2,spark,spark*5);
      }
    }
    const roof=ctx.createLinearGradient(0,h*.77,0,h);
    roof.addColorStop(0,'#06133800');roof.addColorStop(.44,'#070e25f8');roof.addColorStop(1,'#060b1a');
    ctx.fillStyle=roof;
    ctx.fillRect(0,h*.77,w,h*.23);
    ctx.restore();
  }
  function sunset(now,dt) {
    night=motion.matches?dusk:night+(dusk-night)*(1-Math.exp(-dt/680));
    if(night<.005)return;
    ctx.save();
    const dome=ctx.createLinearGradient(0,0,0,h*.9);
    dome.addColorStop(0,'#0c0539ed');dome.addColorStop(.46,'#3b12719e');
    dome.addColorStop(.76,'#5012784a');dome.addColorStop(1,'#2d0d5e3d');
    ctx.globalAlpha=night;
    ctx.fillStyle=dome;ctx.fillRect(0,0,w,h);
    const drift=motion.matches?0:now*.001;
    const white=['#fff6a9','#9afaff','#ffe4ff'];
    for(let j=0;j<84;j++){
      const x=(j*.6713%1)*w,y=((j*.317)%1)**1.32*h*.44;
      const f=.5+.5*Math.sin(j+drift*(1.72+j%4));
      ctx.fillStyle=white[j%3];ctx.globalAlpha=night*(.26+.69*f);
      ctx.fillRect(x,y,1.8,1.8);
      if(j%6===0&&f>.37){
        ctx.fillRect(x-3*f,y,1.42+6*f,1.5);
        ctx.fillRect(x,y-4.8*f,1.4,1+9*f);
      }
    }
    if(!motion.matches){
      for(let i=0;i<3;i++){
        const u=((drift+i*.24)%6)/1.7;
        if(u>=1)continue;
        ctx.globalAlpha=night*Math.sin(Math.PI*u);
        const tx=w*(.86-.64*u+i*.07),ty=h*(.02+.49*u);
        const trail=ctx.createLinearGradient(tx,ty,tx+w*.21,ty-h*.15);
        trail.addColorStop(0,white[i]);trail.addColorStop(1,'#34cef500');
        ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+w*.21,ty-h*.15);
        ctx.strokeStyle=trail;ctx.lineWidth=2.2;ctx.stroke();
        ctx.fillStyle='#fff';ctx.fillRect(tx-1.5,ty-1.5,4,3);
      }
    }
    ctx.restore();
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if(!w||!h||document.hidden||globalThis.League&&!League.hidden()||clock && (motion.matches||now-clock<15)) return;
    const dt=clock?Math.min(40,now-clock):17;
    clock=now;
    focus=motion.matches?center(air):focus+(center(air)-focus)*(1-Math.exp(-dt/99));
    // Clear the wide arena logo without moving the spotlight off its fighter.
    const minFocus=w>760 && h>260 ? .267 : center(0);
    airTag.style.left=(Math.max(focus,minFocus)*100).toFixed(2)+'%';
    ctx.clearRect(0,0,w,h);
    sunset(now,dt);
    Skyline.draw(ctx,w,h,motion.matches?0:now);
    scenery(now);
    Venues.weather(ctx,w,h,motion.matches?0:now);
    Blimp.draw(ctx,w,h,motion.matches?0:Math.max(0,now-entryAt));
    if(!motion.matches) Voltage.backdrop(ctx,w,h,now);
    drone(now);
    for(const i of roles) disc(i,now);
    for(const i of roles) actor(i,now);
  }
  function shake(size=5) {
    if(motion.matches) return;
    canvas.parentElement.animate([0,-1,.57,-.38,.2,0].map(v=>({translate:`${v*size}px ${v*size*.5}px`})),{duration:205});
  }
  const arena = document.getElementById('arena');
  arena.onpointermove=e=>{
    if(motion.matches||e.pointerType==='touch')return;
    sky.style.translate=((.5-e.clientX/innerWidth)*14)+'px 0';
  };
  arena.onpointerleave=()=>sky.style.translate='0 0';
  resize();
  motion.addEventListener('change',()=>{
    clock=0;
    if(motion.matches) sky.style.translate='0 0';
  });
  Promise.all(sprites.map(img=>img.decode())).then(()=>{clock=0;});
  requestAnimationFrame(tick);
  return {play,update,point,shake,hitStop,reduce:()=>motion.matches};
})();
