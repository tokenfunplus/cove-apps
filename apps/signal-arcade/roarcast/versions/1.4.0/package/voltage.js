// Interactive camera and stadium effects. No changes to cards, HP or score.
const Voltage=(()=>{
  'use strict';
  const get=id=>document.getElementById(id);
  const game=get('game'),action=get('action'),world=get('world'),gauge=get('gaugeBox');
  const flash=get('stamp'),sky=get('sky');
  const tau=Math.PI*2;
  const colors=['#29edff','#ff9824','#d362ff'];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=t=>1-(1-clamp(t))**3;
  const t=L10n.t;
  let power=0;
  let hold,armed=false,release=null,raf,level=0,contact,focus,ending,stampTimer,stampMotion;
  const rating=ms=>1-Math.abs(1-(ms/850)%2);
  const inZone=p=>p>=.52 && p<=.83;
  function update(now) {
    if(!hold)return;
    const elapsed=now-hold.at;
    if(elapsed>=105){
      level=rating(elapsed);
      game.dataset.charging='';
      gauge.style.setProperty('--position',(100*level).toFixed(2)+'%');
      const hit=inZone(level);
      if(hit!==hold.hit){
        if(hit)Booth.play('pick');
        hold.hit=hit;
        gauge.querySelector('strong').textContent=t(hit?'Release!':'Release in blue');
        game.toggleAttribute('data-sweet',hit);
      }
      if(!hold.called){
        hold.called=true;
        Booth.play('flip');
        if(!Stage.reduce())Stage.play(0,'wind',1,.63);
      }
    }
    raf=requestAnimationFrame(update);
  }
  function end(success=false) {
    if(hold){
      const elapsed=performance.now()-hold.at;
      release=success?{perfect:elapsed>=105 && (hold.hit ?? inZone(rating(elapsed))),at:performance.now()}:null;
      if(hold.called && !success)Stage.play(0,'look');
    }
    hold=null;
    level=0;
    cancelAnimationFrame(raf);
    delete game.dataset.charging;
    delete game.dataset.sweet;
  }
  function cancel(){
    end();
    release=null;
  }
  function start(id) {
    if(!armed||hold||action.disabled||!game.classList.contains('picking'))return;
    release=null;
    hold={id,at:performance.now()};
    raf=requestAnimationFrame(update);
  }
  function ready(value){
    cancel();
    armed=value;
    game.toggleAttribute('data-ready',value);
    if(value){
      const note=document.createElement('small');
      note.textContent=t('Hold to charge');
      action.append(note);
      action.dataset.tip=t('Hold Fight and release in blue to scout both closers during a Wild Cut.');
    } else delete action.dataset.tip;
  }
  // Use native button activation. Moving away or cancelling the pointer never commits a move.
  action.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.button===0)start(e.pointerId);
  });
  window.addEventListener('pointerup',e=>{
    if(e.pointerId!==hold?.id)return;
    end(action.contains(document.elementFromPoint(e.clientX,e.clientY)));
  },true);
  window.addEventListener('pointercancel',cancel);
  action.addEventListener('contextmenu',e=>{if(hold)e.preventDefault();});
  action.addEventListener('keydown',e=>{
    if(e.code==='Space'&&!e.repeat)start('key');
  });
  action.addEventListener('keyup',e=>{if(e.code==='Space'&&hold?.id==='key')end(true);});
  action.addEventListener('blur',cancel);
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',cancel);
  function consume(){
    const hit=armed && release?.perfect && performance.now()-release.at<500;
    ready(false);
    return !!hit;
  }

  function stamp(text,sub='',accent='#ffe93b',ms=920,delay=0){
    clearTimeout(stampTimer);
    stampMotion?.cancel();
    flash.querySelector('b').textContent=text;
    flash.querySelector('small').textContent=sub;
    flash.style.setProperty('--accent',accent);
    flash.dataset.active='';
    if(!Stage.reduce())stampMotion=flash.animate([
      {opacity:0,scale:2.25,rotate:'-16deg'},
      {opacity:1,scale:.91,rotate:'1deg',offset:.17},
      {scale:1.04,rotate:'-2deg',offset:.25},
      {scale:1,rotate:'-4deg',opacity:1,offset:.78},
      {scale:.76,translate:'-50% -52%',opacity:0}
    ],{duration:ms,delay,fill:'both'});
    stampTimer=setTimeout(()=>delete flash.dataset.active,ms+delay);
  }
  function focusOn(i,kind='pick'){
    if(Stage.reduce())return;
    focus={i,kind,start:performance.now(),duration:kind==='scout'?700:470};
  }
  function launch(perfect){
    if(perfect){
      stamp(t('Perfect!'),'','#60fbff',780);
      focusOn(0,'perfect');
      Booth.play('steal');
    }
  }
  function punch(i,kind='hit') {
    if(Stage.reduce())return;
    const huge=kind==='ko',big=huge||kind==='combo'||kind==='perfect';
    const ms=huge?940:big?570:350;
    contact={i,kind,start:performance.now(),duration:ms};
    // Push into the actual victim and settle back with the fighters still on their marks.
    world.style.transformOrigin=`${(i+.5)*100/3}% 58%`;
    world.animate([
      {scale:1},{scale:huge?1.18:big?1.104:1.052,offset:.11},
      {scale:huge?1.16:big?1.08:1.03,offset:.31},{scale:1}
    ],{duration:ms,easing:'ease-out'});
    sky.animate([{filter:'saturate(.4) brightness(.6)'},{filter:'none'}],{duration:ms*.82});
  }
  function finish(i){
    ending=i==null?null:{i,start:performance.now()};
  }
  function clear(){
    ready(false);
    contact=focus=ending=null;
    clearTimeout(stampTimer);
    stampMotion?.cancel();
    delete flash.dataset.active;
    world.getAnimations().forEach(a=>a.cancel());
    sky.getAnimations().forEach(a=>a.cancel());
  }
  function polygon(c,points,fill){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();
    c.fillStyle=fill;c.fill();
  }
  function ray(c,x,y,angle,len,offset,thickness,color){
    c.save();c.translate(x,y);c.rotate(angle);
    polygon(c,[[offset,0],[len,-thickness],[len,thickness]],color);
    c.restore();
  }
  function spark(c,x,y,r,color){
    polygon(c,[[x-r,y],[x-r*.22,y-r*.18],[x,y-r*1.42],[x+r*.16,y-r*.2],
      [x+r,y],[x+r*.2,y+r*.17],[x,y+r*1.42],[x-r*.18,y+r*.19]],color);
  }
  function halo(c,w,h,i,z,phase,perfect){
    const [ax,ay]=Stage.point(i);
    const x=w*ax,y=h*ay,r=Math.min(w*.153,h*.36),color=perfect?'#fff345':colors[i];
    c.save();c.translate(x,y);
    c.globalAlpha=z;
    const glow=c.createRadialGradient(0,0,r*.5,0,0,r*1.6);
    glow.addColorStop(0,color);glow.addColorStop(1,color+'00');
    c.fillStyle=glow;c.fillRect(-r*1.7,-r*1.7,r*3.4,r*3.4);
    c.rotate(phase);
    for(let band=0;band<3;band++){
      const radius=r*(.88+.113*band+.064*Math.sin(phase*2));
      for(let j=0;j<4;j++){
        const a=j*tau/4+band*.2;
        c.beginPath();c.arc(0,0,radius,a,a+.97);
        c.lineWidth=r*(band===1?.032:.014);c.strokeStyle=band===1?'white':color;c.stroke();
      }
    }
    for(let k=0;k<27;k++){
      const angle=k*2.4;
      const d=r*(1.8-((phase*.67+k*.39)%1)*.9);
      ray(c,0,0,angle,d,d-r*(k%2?.24:.07),r*.013,k%3?color:'#fff');
    }
    if(perfect){
      c.beginPath();
      for(let k=0;k<=84;k++){
        const a=tau*k/84;
        const d=r*(1.22+.084*Math.sin(k*54+Math.floor(phase*6)*73)+.07*Math.cos(k*13));
        c.lineTo(Math.cos(a)*d,Math.sin(a)*d);
      }
      c.lineWidth=.044*r;c.strokeStyle='#10d4ff';c.stroke();
      c.lineWidth=.024*r;c.strokeStyle='white';c.stroke();
    }
    c.restore();
  }
  function speedLines(c,w,h,now){
    const {i,start,duration,kind}=contact;
    const u=clamp((now-start)/duration);
    const x=Stage.point(i)[0]*w,y=Stage.point(i)[1]*h;
    const tone=kind==='ko'?'#ff3959':kind==='perfect'?'#13ceff':'#ffab32';
    c.save();
    c.globalAlpha=(1-u)**1.4*(kind==='hit'?.54:.98);
    const grad=c.createRadialGradient(x,y,0,x,y,w*.88);
    grad.addColorStop(0,'#fffec3');grad.addColorStop(.3,tone);grad.addColorStop(1,'#180728');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    const len=Math.hypot(w,h);
    for(let j=0;j<93;j++){
      const a=j*2.4;
      const p=(j*.31+ease(u)*.71)%1;
      const base=Math.min(w,h)*(.25+p*.57);
      ray(c,x,y,a,len,base,1+len*(j%4===0?.039:.007),['#180625','#fffbcd','#ffffff','#120326'][j%4]);
    }
    c.restore();
  }
  // Fireworks travel up from the skyline, separate into ballistic trails and cool to gold.
  function fireworks(c,w,h,now){
    const seconds=(now-ending.start)/1000;
    if(seconds>12)return;
    c.save();
    const size=Math.min(w*.155,h*.33);
    for(let i=0;i<12;i++){
      const t=seconds-i*.71;
      if(t<0||t>1.44)continue;
      const x=(.09+(.39+i*.613)%1*.82)*w, y=(.21+.13*Math.sin(2.3*i))*h;
      const hue=['#87fff2','#ffc457','#ff70b8','#ffef8d'][i%4];
      if(t<.22){
        const a=h*.78+(y-h*.78)*ease(t/.22);
        ray(c,x,a,Math.PI*.5,55,0,1.5,hue);
        spark(c,x,a,5,'#fff');
        continue;
      }
      const k=(t-.22)/1.22;
      c.globalAlpha=Math.min(1,(1-k)*1.4);
      for(let j=0;j<43;j++){
        const a=j*2.4;
        const s=size*(.4+.8*((j*.31)%1));
        const path=u=>[x+Math.cos(a)*s*ease(u),y+Math.sin(a)*s*ease(u)+size*.94*u*u];
        const [px,py]=path(k),[bx,by]=path(Math.max(0,k-.06));
        c.beginPath();c.moveTo(bx,by);c.lineTo(px,py);
        c.strokeStyle=j%3?hue:'#fff9d3';c.lineWidth=1.5;c.stroke();
        if(j%5===0)spark(c,px,py,(1-k)*size*.04,'#fff');
      }
    }
    c.restore();
  }
  // Waving glow sticks follow the announcer and surge in a traveling stadium wave.
  const lightColors=['#61faff','#fe438c','#ffd351','#90f8bf','#ff8238','#b87fff'];
  function terraces(c,w,h,now){
    const beat=now*.00628;
    const size=Math.min(h*.039,w*.022);
    const crest=contact?clamp(1-(now-contact.start)/1900):0;
    const rows=w<710?1:2;
    c.save();
    c.lineCap='round';
    for(let row=0;row<rows;row++){
      const span=size*(row?.94:.75);
      for(let j=0;j*span<w+span;j++){
        const x=j*span;
        const phase=beat+j*.32+row*1.7;
        const surge=Math.max(0,Math.sin(phase))**4;
        const y=h*(.802+row*.028)-size*(.11+.18*Math.sin(j*37)+(.33+.45*power+crest)*surge);
        const r=size*(row?.34:.27);
        const angle=Math.sin(phase*1.2+j*2.21)*.5;
        const tilt=Math.sin(angle)*size;
        const side=j%2?1:-1;
        const hue=lightColors[(j*37+row*3)%lightColors.length];
        const fan=row?'#090722':'#170f3e';
        c.fillStyle=fan;c.fillRect(x-r*1.3,y+r,r*2.6,r*2.4);
        c.beginPath();c.arc(x,y,r,0,tau);c.fill();
        if((j+row)%3===0)continue;
        const xx=x+tilt+side*.32*size, yy=y-size*(.68+crest*.24+.07*Math.cos(j));
        c.strokeStyle=fan;c.lineWidth=size*.16;
        c.beginPath();c.moveTo(x,y+r*1.7);c.lineTo(xx,yy);c.stroke();
        c.strokeStyle=hue;c.lineWidth=Math.max(1.2,size*.136);
        c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+tilt*.62,yy-size*.62);c.stroke();
        c.fillStyle='#fff';c.fillRect(xx+tilt*.62-1,yy-size*.62,1.8,1.8);
        if((j%4===0 && surge>.88 && crest>.08)||j%8===0&&power>.8)spark(c,xx,yy,size*.32,'#fff');
      }
    }
    c.restore();
  }
  function backdrop(c,w,h,now){
    terraces(c,w,h,now);
    if(contact && now-contact.start<contact.duration)speedLines(c,w,h,now);
    if(hold?.called){
      c.save();c.globalAlpha=.16+level*.29;c.fillStyle='#050622';c.fillRect(0,0,w,h);c.restore();
      halo(c,w,h,0,.56+.42*level,Math.max(0,now-hold.at)*.006,inZone(level));
    }else if(focus && now-focus.start<focus.duration){
      const u=clamp((now-focus.start)/focus.duration);
      halo(c,w,h,focus.i,1-u*u,4*ease(u),focus.kind==='perfect');
    }
    if(ending)fireworks(c,w,h,now);
  }
  return {ready,cancel,consume,launch,focusOn,punch,stamp,finish,clear,backdrop,level:n=>{power=n;}};
})();
