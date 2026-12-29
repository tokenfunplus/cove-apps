'use strict';
// All radii are the swimmer's actual trigger distances. The moving fringes
// stay outside the gate and inside each anemone's boundary.
const Currents=(()=>{
  const {PI,cos,sin,min,max,abs,hypot,atan2}=Math;
  const turn=PI*2;
  const reefs=[
    ['#76fff2','#20bfe4'], ['#c2ff8b','#38e4ae'],
    ['#ebd2ff','#ac82ff'], ['#ffcc80','#ff672d']
  ];
  const gold=['#ffeb98','#ff9e38'];
  const palette=(zone,gate)=>gate.kind==='finish'?gold:reefs[zone];

  function stroke(c,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function bead(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=color;c.fill()
  }
  function rim(c,r,color,width,a=0,b=turn){
    c.beginPath();c.arc(0,0,r,a,b);stroke(c,color,width)
  }
  function halo(c,r,color){
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color+'ba');g.addColorStop(.38,color+'64');g.addColorStop(1,color+'00');
    bead(c,0,0,r,g)
  }
  function glyph(c,kind,color){
    // Match the two skill buttons, even as the outer ring rotates.
    if(kind==='swim')return;
    c.beginPath();
    if(kind==='pulse'){
      bead(c,0,0,.12,color);c.beginPath();
      for(const radius of [.29,.46]){
        c.moveTo(radius*cos(-.91),radius*sin(-.91));c.arc(0,0,radius,-.91,.91);
        c.moveTo(-radius*cos(.91),radius*sin(.91));c.arc(0,0,radius,PI-.91,PI+.91)
      }
    }else if(kind==='dash'){
      c.moveTo(-.46,-.06);c.lineTo(.41,-.41);c.lineTo(.06,.46);c.lineTo(-.05,.05);c.closePath();
      c.moveTo(-.08,.08);c.lineTo(.17,-.17);
      c.moveTo(-.2,.2);c.lineTo(-.38,.38)
    }else{
      for(let i=0;i<10;i++){
        const a=i*PI/5-PI/2,r=i%2?.24:.49;
        c.lineTo(r*cos(a),r*sin(a))
      }
      c.closePath();c.fillStyle=color;c.fill()
    }
    stroke(c,'#05203ccb',.125);stroke(c,'#fffff1',.063)
  }
  function ring(c,gate,colors,t,live,low){
    const [pearl,coral]=colors,step=turn/12;
    if(!live)c.globalAlpha*=.44;
    if(live){
      const g=c.createRadialGradient(0,0,0,0,0,1.82);
      g.addColorStop(0,'#06224488');g.addColorStop(.39,coral+'17');
      g.addColorStop(.54,coral+'a3');g.addColorStop(.68,coral+'37');g.addColorStop(1,coral+'00');
      bead(c,0,0,1.82,g)
    }
    rim(c,1,'#06182ec9',.13);rim(c,1,coral,.084);
    c.save();c.rotate(t*.26);
    for(let i=0;i<12;i++){
      c.rotate(step);
      if(live&&!low){
        // Curved, translucent fins point in the direction of rotation.
        const fin=1.23+.055*cos(t*3+i*1.57);
        c.beginPath();c.moveTo(1,-.2);
        c.bezierCurveTo(1.06,-.14,fin,-.06,fin,.25);
        c.quadraticCurveTo(1.12,.09,1,.16);
        c.fillStyle=coral+'64';c.fill();stroke(c,pearl+'b9',.016);
        bead(c,fin,.25,.026,'#fffbd9')
      }
      rim(c,1,pearl,.062,-.19,.19);rim(c,.976,'#fffff4',.022,-.14,.13);
      if(i%3===0){
        bead(c,1,0,.102,coral);bead(c,1,0,.075,pearl);bead(c,.986,-.012,.044,'#ffffff')
      }
    }
    c.restore();
    if(live){
      rim(c,.82+.025*sin(t*3),pearl+'8e',.018);
      if(!low)for(let i=0;i<16;i++){
        const a=i*2.4+t*.45,d=1.31+.25*sin(t*2+i*23);
        bead(c,d*cos(a),d*sin(a),.02+.012*cos(t*4+i),pearl)
      }
    }
    glyph(c,gate.kind,pearl)
  }
  function anemone(c,spent,t,low){
    if(spent){
      // A dim husk without a danger ring marks a cleared obstacle.
      c.globalAlpha*=.26;c.scale(.48,.48)
    }else{
      halo(c,1.48,'#ff166d');
      rim(c,1,'#4d0c3c',.073);rim(c,1,'#ff74ad',.038)
    }
    const count=low||spent?10:17;
    for(let i=0;i<count;i++){
      c.rotate(turn/count);
      const wave=sin(t*3+i*2.4),x=.76+.13*cos(t*2.3+i*3.5),y=wave*.19;
      c.beginPath();c.moveTo(.18,-.08);
      c.bezierCurveTo(.49,-.16-y,x-.17,y-.1,x,y);
      c.bezierCurveTo(x-.12,y-.035,.43,.06-y,.2,.11);
      c.fillStyle=i%2?'#dc2e86':'#821457';c.fill();stroke(c,'#ff8aaa',.02);
      bead(c,x,y,.055,'#ff4282');bead(c,x-.01,y-.01,.034,'#ffdece')
    }
    bead(c,0,0,.4,'#520837');rim(c,.35,'#f64d98',.067);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      c.beginPath();c.moveTo(.34,-.074);c.lineTo(.16+.04*sin(t*4),0);c.lineTo(.34,.074);
      c.fillStyle='#ffdad1';c.fill()
    }
  }

  // Stream towards the live gate. The fainter current shows the following
  // turn before the swimmer reaches it, so the player can line up a dash.
  function stream(c,x,y,dx,dy,start,end,color,t,live,low,limit=Infinity){
    const span=min(limit,hypot(dx,dy)-start-end);
    if(span<12)return;
    c.save();c.translate(x,y);c.rotate(atan2(dy,dx));c.translate(start,0);
    c.globalAlpha*=live?1:.52;
    const r=min(6,max(3.5,end*.1));
    c.beginPath();c.moveTo(0,0);c.lineTo(span,0);stroke(c,color+'4d',1);
    for(let u=(low?0:t*44)%(r*5);u<span;u+=r*5){
      bead(c,u,0,1.6,color)
    }
    if(span>r*6){
      for(let i=0;i<2;i++){
        const a=span*.57+i*r*1.6;
        c.beginPath();c.moveTo(a-r,-r);c.lineTo(a,0);c.lineTo(a-r,r);
        stroke(c,'#11304a',r*.87);stroke(c,color,r*.44)
      }
    }
    c.restore()
  }
  function draw(c,s,t,W,H,X,Y,z,low){
    const {index,gates,hazards}=s.race;
    const gate=gates[index],next=gates[index+1];
    if(!gate)return;
    const visible=(q,r)=>X(q)>-r&&X(q)<W+r&&Y(q)>-r&&Y(q)<H+r;
    const x=X(gate),y=Y(gate),colors=palette(s.zone,gate);
    c.save();c.lineCap=c.lineJoin='round';
    if(next)stream(c,x,y,X(next)-x,Y(next)-y,gate.r*z,next.r*z,colors[0],t,false,low);
    // Bound the number of guide particles even if the player leaves the course.
    stream(c,X(s.p),Y(s.p),x-X(s.p),y-Y(s.p),s.p.r*z*1.63,gate.r*z,colors[0],t,true,low,hypot(W,H));
    for(let i=0;i<hazards.length;i++){
      const h=hazards[i],r=h.r*z;
      if(!visible(h,r*1.5))continue;
      c.save();c.translate(X(h),Y(h));c.scale(r,r);anemone(c,h.spent,t+i,low);c.restore()
    }
    for(const q of [next,gate]){
      if(!q||!visible(q,q.r*z*1.82))continue;
      c.save();c.translate(X(q),Y(q));c.scale(q.r*z,q.r*z);
      ring(c,q,palette(s.zone,q),t,q===gate,low);c.restore()
    }
    c.restore()
  }
  function pointer(c,s,t,W,H,X,Y,z,low){
    const gate=s.race.gates[s.race.index];
    if(!gate)return;
    const x=X(s.p),y=Y(s.p),dx=X(gate)-x,dy=Y(gate)-y;
    // Leave the top counters, thumb controls and bottom hints clear.
    const tx=dx<0?x-25:W-x-25,ty=dy<0?y-min(101,H*.22):H-y-min(W<620?158:104,H*.23);
    const edge=min(tx/max(abs(dx),.001),ty/max(abs(dy),.001));
    if(edge<=0||edge>=1||hypot(dx,dy)<gate.r*z)return;
    const [pearl,coral]=palette(s.zone,gate);
    c.save();c.translate(x+dx*edge,y+dy*edge);c.rotate(atan2(dy,dx));
    if(!low)halo(c,29+2*sin(t*4),coral);
    bead(c,0,0,14,'#011a34da');rim(c,14,pearl,1.4);
    c.beginPath();c.moveTo(9,0);c.lineTo(-6,7);c.lineTo(-3,0);c.lineTo(-6,-7);
    c.fillStyle=pearl;c.fill();c.restore()
  }
  return {draw,pointer}
})();
