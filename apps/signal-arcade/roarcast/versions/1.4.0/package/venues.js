// A tour stop and its random event are separate layers. Both share the arena clock.
const Venues=(()=>{
  'use strict';
  let stop=null,city=null,event=null,rescues=0,hot=false;
  function update(board) {
    city=board.doom?board.city:null;
    stop=board.doom?null:board.stop;event=board.event;rescues=board.rescues;hot=board.bossPhase===2;
  }
  const loop=Math.PI*2;
  const hull=new Path2D('M-22 -9L22 -12L14 1L-15 1Z');
  const cabin=new Path2D('M-11 -9L-7 -21L6 -21L12 -10Z');
  const bolt=new Path2D('M-21 1L3 -7L0 -2L23 -4L-4 7L0 2Z');
  const bands=['#035e821c','#27167859','#5e092d5e'];
  function harbor(c,w,h,t) {
    for(let layer=0;layer<3;layer++){
      const y=h*(.692+.048*layer);
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<w+14;x+=12){
        const crest=h*.008*Math.sin(33*x/w-2*t+layer*5);
        c.lineTo(x,y+crest+h*.004*Math.sin(117*x/w+t*4));
      }
      c.lineTo(w,h);c.fillStyle=['#0d80a9c9','#085280ea','#0b2746'][layer];c.fill();
      c.strokeStyle=['#9cfbff','#33b7cd','#34faff59'][layer];c.lineWidth=Math.max(1,h*.004);c.stroke();
    }
    for(let i=0;i<36;i++){
      c.fillStyle=i%4?'#98f7ff9c':'#ffe695';
      c.fillRect((i*.73+t*(.024+.006*(i%4)))%1*w,(.71+.093*((i*.342)%1))*h,
        (.017+.008*Math.sin(i+t*3))*w,1.3);
    }
    for(let i=0;i<3;i++){
      const safe=i<rescues;
      const x=w*([.32,.655,.697][i]+.015*Math.sin(t*.59+i));
      const y=h*(.748+.022*(i%2)+.007*Math.sin(t*2.4+i));
      c.save();c.translate(x,y);c.rotate(.08*Math.sin(t*3+i));
      const size=Math.min(h/510,w/1180);
      c.scale(size,size);c.lineJoin='round';c.strokeStyle='#130c25';c.lineWidth=3;
      c.fillStyle='#fff8cd';c.fill(cabin);c.stroke(cabin);
      c.fillStyle='#185d83';c.fillRect(-5,-18,9,5);
      c.fillStyle=safe?'#4cffbf':'#ff7335';c.fill(hull);c.stroke(hull);
      c.fillStyle='#fff5b5';c.fillRect(-16,-7,30,2);
      c.fillStyle='#14142d';c.fillRect(0,-32,2,11);
      c.fillStyle=safe?'#30ff9e':'#ff2b54';c.fillRect(2,-31,10,6);
      if(!safe){
        c.globalAlpha=.54+.45*Math.sin(t*4+i);
        c.fillStyle='#fffacd';c.beginPath();c.arc(0,-34,4,0,loop);c.fill();
      }
      c.restore();
    }
  }
  function tower(c,w,h,t) {
    // Aircraft warning beacons and two parallax cable cars behind the skyline.
    for(let row=0;row<2;row++){
      const y=h*(.29+row*.066),slope=row?.19:-.135;
      const distance=(t*(row?.054:.039)+.27+row*.46)%1;
      const x=w*(row?1-distance:distance);
      c.save();c.translate(0,y);c.strokeStyle='#130d38ba';c.lineWidth=2;
      c.beginPath();c.moveTo(0,0);c.lineTo(w,h*slope);c.stroke();
      c.translate(x,h*slope*x/w);
      const size=Math.min(h/520,w/990);
      c.scale(size,size);
      c.fillStyle='#190f38';c.fillRect(-3,-3,6,19);c.fillRect(-19,13,38,23);
      c.fillStyle=row?'#ff9e48':'#47edff';c.fillRect(-16,16,32,16);
      c.fillStyle='#322758';c.fillRect(-14,18,12,9);c.fillRect(2,18,12,9);
      c.fillStyle='#fff9c4';c.fillRect(-12,18,8,2);c.fillRect(4,18,8,2);
      c.restore();
    }
  }
  function reactor(c,w,h,t) {
    c.save();c.translate(w*.5,h*.53);
    const radius=Math.min(h*.43,w*.26);
    c.lineWidth=Math.max(2,radius*.02);
    c.rotate(t*(hot?.32:.10));
    for(let i=0;i<2;i++){
      c.strokeStyle=i?'#ffe6799f':hot?'#ff380b':'#f1456e9c';
      c.setLineDash([radius*(i?.025:.46),radius*(i?.085:.11)]);
      c.beginPath();c.arc(0,0,radius*(1+i*.054),0,loop);c.stroke();
    }
    c.setLineDash([]);
    c.fillStyle=hot?'#ffee8a':'#ff6866';
    for(let i=0;i<8;i++){
      c.rotate(loop/8);c.save();c.translate(radius,0);c.scale(radius/152,radius/152);
      c.fill(bolt);c.restore();
    }
    c.restore();
  }
  // Doom Tour lights and particles sit behind the fighters. Emitter positions
  // are measured inside each illustrated city strip, independent of its scale.
  const gleam=new Path2D('M0 -11L2 -2L12 0L2 2L0 11L-2 2L-12 0L-2 -2Z');
  const note=new Path2D('M-4 5V-11L9 -14V3C9 9 -2 10 -1 5Q0 1 6 1V-8L-1 -6V7C-1 13 -12 14 -11 9Q-10 5 -4 5Z');
  const cinder=new Path2D('M-4 -3L1 -5L5 -1L2 5L-3 3Z');
  const lightning=new Path2D('M635 -5L599 58L611 53L573 103L568 136L539 172L545 174L508 217L521 214L487 268L510 214L497 218L533 173L528 173L563 124L568 99L598 58L591 63Z M569 104L544 105L522 126L509 128L471 157L510 124L521 123L543 102Z M570 112L582 157L598 172L608 208L596 174L577 157Z');
  function bloom(c,x,y,r,color){
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'#fffede');glow.addColorStop(.2,color);glow.addColorStop(1,color+'00');
    c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function ray(c,x,y,dx,dy,span,color){
    const light=c.createLinearGradient(x,y,x+dx,y+dy);
    light.addColorStop(0,color);light.addColorStop(1,color+'00');
    const a=Math.atan2(dy,dx),u=Math.sin(a)*span,v=Math.cos(a)*span;
    c.fillStyle=light;c.beginPath();c.moveTo(x,y);
    c.lineTo(x+dx-u,y+dy+v);c.lineTo(x+dx+u,y+dy-v);c.fill();
  }
  function beacon(c,w,h,t,visible){
    const x=.152*w,y=.129*h,r=Math.min(h,w*.42);
    const sweep=.21+.37*Math.sin(t*.84);
    c.globalAlpha=.5;
    ray(c,x,y,w*.66,h*sweep,h*.13,'#fffa96');
    ray(c,x,y,w*.51,h*sweep*.77,h*.039,'#fffdea');
    bloom(c,x,y,r*(.094+.02*Math.sin(t*2.6)),'#ffdd4a');
    // Small glints drift along the waterline, brightest near the sun.
    for(let i=0;i<26;i++){
      const u=(t*(.24+i%4*.09)+i*.618)%1;
      const px=w*(.25+(i*.737%1)*.7+.019*u);
      const py=h*(.705+(i*.331%1)*.12+.006*Math.sin(t*3+i));
      const light=Math.sin(u*Math.PI);
      c.globalAlpha=.85*light;
      c.fillStyle=i%3?'#e0ffff':'#fff8a6';
      c.fillRect(px,py,r*light*.038,1.4);
      if(i%5===0)c.fillRect(px+r*.014,py-4*light,1.4,8*light);
    }
    // A small flock stays visible when portrait mode crops the lighthouse.
    for(let i=0;i<3;i++){
      const u=(t*.048+i*.026)%1,flap=r*.014*Math.sin(6.2*t+i*.87);
      const px=w*(.5+visible*(u-.5)),py=h*(.42+.046*Math.sin(7*u)+.027*(i%2));
      c.globalAlpha=.82*Math.sin(u*Math.PI);
      c.strokeStyle='#202343';c.lineWidth=Math.max(1.25,r*.0055);
      c.beginPath();c.moveTo(px-r*.027,py-flap);
      c.quadraticCurveTo(px-r*.009,py-r*.014,px,py);
      c.quadraticCurveTo(px+r*.009,py-r*.014,px+r*.027,py-flap);c.stroke();
    }
  }
  function echo(c,w,h,t,visible){
    const r=Math.min(h,w*.46);
    c.globalAlpha=.34;
    ray(c,w*.166,h*.86,w*(.12+.24*Math.sin(t*.94)),-h*.85,r*.096,'#9fffff');
    ray(c,w*.185,h*.86,w*(.16-.19*Math.sin(t*.94)),-h*.83,r*.12,'#ff96dd');
    for(let i=0;i<10;i++){
      const u=(t*(.16+.042*(i%3))+i*.57)%1;
      const x=.5+visible*((i%2?.17:-.19)+.043*Math.sin(2.25*u+i*.83+t*.83));
      const y=.757-.58*u+.025*Math.sin(i+t*3);
      c.save();c.translate(w*x,h*y);c.rotate(.25*Math.sin(t*2+i));
      c.globalAlpha=.8*Math.sin(u*Math.PI);
      const scale=r/490*(.78+.22*(i%3));
      c.scale(scale,scale);
      const mark=i%3===0?gleam:note;
      c.lineWidth=3;c.strokeStyle='#291052';c.stroke(mark);
      c.fillStyle=i%3===0?'#fffba0':i%2?'#7bf9ff':'#ffadf7';c.fill(mark);c.restore();
    }
    // Lights chase each other around the painted wheel.
    for(let i=0;i<28;i++){
      const a=i*loop/28;
      c.globalAlpha=.8*Math.max(0,Math.sin(4*a-t*3.2));
      c.fillStyle=i%2?'#fff7a2':'#85ffff';
      c.beginPath();c.arc(w*(.877+.087*Math.sin(a)),h*(.445-.398*Math.cos(a)),r*.0055,0,loop);c.fill();
    }
  }
  function forge(c,w,h,t,visible){
    const r=Math.min(h,w*.5);
    for(let j=0;j<3;j++){
      const ox=w*(j===2?.447:j?.687:.203),oy=h*(j===2?.647:j?.56:.807);
      if(Math.abs(ox-w*.5)>w*visible*.5+r*.38)continue;
      c.globalAlpha=.48+.24*Math.sin(t*5+j);
      bloom(c,ox,oy,r*(j?.062:.115),'#ffb01c');
      for(let i=0;i<21;i++){
        const u=(t*(.8+.13*(i%5))+i*.618+j*.19)%1;
        const dx=r*(.22+.045*(i%4))*Math.sin(i*2.36+j);
        const lift=r*(.48+.18*(i%4))*(j?.56:1);
        const x=ox+dx*u,y=oy-lift*u*(1-u)+u*u*r*.12;
        c.globalAlpha=.96*(1-u*u);
        c.strokeStyle=i%3?'#fff5a5':'#ff7f22';c.lineWidth=i%3?1.5:2.3;
        c.beginPath();c.moveTo(x,y);
        c.lineTo(x-dx*.038,y+(.038*lift*(1-2*u)-u*r*.009));c.stroke();
      }
    }
  }
  function storm(c,w,h,t){
    // Luminous linework on the existing bolt. No full-frame flash.
    const pulse=Math.max(0,Math.sin(t*1.25))**8;
    if(pulse>.01){
      c.save();c.globalAlpha=.72*pulse;
      bloom(c,w*.568,h*.223,Math.min(h,w*.4)*.215,'#44c7ff');
      c.scale(w/1000,h/512);c.fillStyle='#dcffff';c.fill(lightning);
      c.strokeStyle='#80edff';c.lineWidth=2;c.stroke(lightning);c.restore();
    }
    c.lineWidth=1.25;
    for(let layer=0;layer<3;layer++){
      const speed=.85+.38*layer,len=h*(.026+layer*.026);
      c.strokeStyle=layer===2?'#ddfaff':'#64d1ff';c.globalAlpha=.36+.09*layer;
      c.beginPath();
      for(let i=0;i<24;i++){
        const u=(t*speed+i*.173+layer*.26)%1;
        const x=w*((i*.619+layer*.37)%1)+(.5-u)*h*.18,y=h*u-len;
        c.moveTo(x,y);c.lineTo(x-len*.18,y+len);
      }
      c.stroke();
    }
  }
  function crater(c,w,h,t){
    const x=w*.54,y=h*.304,r=Math.min(h,w*.5);
    c.globalAlpha=.51+.16*Math.sin(t*3.4);
    bloom(c,x,y,r*(hot?.235:.15),'#ff811d');
    for(let i=0;i<(hot?26:15);i++){
      const u=(t*(.31+.045*(i%5))+i*.618)%1;
      const dx=w*(.12+.058*(i%5))*(i%2?1:-1);
      const lift=r*(.75+.16*(i%6))*(hot?1:.82);
      const px=x+dx*u,py=y+u*(u*h*.34-(1-u)*lift);
      c.globalAlpha=(hot?.98:.81)*Math.sin(u*Math.PI);
      c.strokeStyle='#ff7b14';c.lineWidth=r*.009;
      c.beginPath();c.moveTo(px,py);c.lineTo(px-.053*dx,py+.053*(lift*(1-2*u)-u*h*.68));c.stroke();
      c.save();c.translate(px,py);c.rotate(u*9+i);
      const scale=r*(.0012+.00035*(i%4));
      c.scale(scale,scale);c.lineWidth=2.5;c.strokeStyle='#ffbd27';c.stroke(cinder);
      c.fillStyle=i%3===0?'#501126':'#fffa9c';c.fill(cinder);c.restore();
    }
  }
  const cities=[beacon,echo,forge,storm,crater];
  const positions=[.0045,.5,.995,.006,.99];
  function weather(c,w,h,now){
    if(city!=null){
      // Stage passes zero when motion is reduced. Keep the city art alone.
      if(!now)return;
      // Match the centered sky crop in aftershock.css, including the small
      // vertical bleed that keeps the adjacent illustrated rows out of view.
      const width=Math.max(w*1.02,Math.min(innerWidth*2.8,innerHeight*1.71));
      const rows=city<3?3:2,scale=(rows===3?3.04:2.03),height=h*1.02;
      const offset=(1-scale)*positions[city]+(city%3)*scale/rows;
      c.save();
      c.translate((w-width)/2,height*offset-.01*h);
      cities[city](c,width,height*scale/rows,now*.001,w/width);
      c.restore();
      return;
    }
    if(stop==null)return;
    const t=now*.001;
    c.save();
    c.fillStyle=bands[stop];c.fillRect(0,0,w,h);
    if(stop===0)harbor(c,w,h,t);
    if(stop===1)tower(c,w,h,t);
    if(stop===2)reactor(c,w,h,t);
    if(event===0){
      c.strokeStyle='#90fbffaa';c.lineWidth=1.6;
      for(let j=0;j<24;j++){
        const u=(j*.693+t*(.13+j%4*.036))%1;
        const x=(j*.359%1)*w+Math.sin(t*1.8+j)*8,y=(.84-.8*u)*h;
        c.globalAlpha=.8*Math.sin(u*Math.PI);
        c.beginPath();c.arc(x,y,h*(.003+.003*(j%4)),0,loop);c.stroke();
        c.fillStyle='#c8ffff';c.fillRect(x-1,y-1,2,2);
      }
    }else if(event===1){
      c.fillStyle='#06042179';c.fillRect(0,0,w,h);
      for(const side of [-1,1]){
        c.save();c.translate(w*(side<0?.03:.97),h*.79);
        c.rotate(side*(.49+.32*Math.sin(t*1.13)));
        c.fillStyle='#87faff25';c.beginPath();c.moveTo(0,0);c.lineTo(w*.13,-h*1.4);
        c.lineTo(-w*.13,-h*1.4);c.fill();c.restore();
      }
    }else if(event===2){
      for(let i=0;i<7;i++){
        const u=(t*(.29+.10*(i%3))+i*.43)%1;
        const x=w*((i*.611+.27)%1)+(.52-u)*h*.58,y=h*(u*.98-.15);
        const s=h*(.006+i%3*.003);
        c.save();c.translate(x,y);c.rotate(.51);
        c.globalAlpha=Math.sin(Math.PI*u);
        c.fillStyle='#ff4f36bb';c.beginPath();c.moveTo(-s,0);c.lineTo(0,-s*21);c.lineTo(s,0);c.fill();
        c.strokeStyle='#fffabc';c.lineWidth=s*.55;c.beginPath();c.moveTo(0,-s*12);c.lineTo(0,0);c.stroke();
        c.fillStyle='#fff6ba';c.beginPath();c.arc(0,0,s*.8,0,loop);c.fill();c.restore();
      }
    }
    c.restore();
  }
  return {update,weather};
})();
