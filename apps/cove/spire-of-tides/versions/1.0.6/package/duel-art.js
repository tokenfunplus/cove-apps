// Side-view pixel choreography for the Saltward encounter. Positions are in stage pixels.
export function drawDuel(canvas, frame) {
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  const ink = '#15282c', blue = '#548782', foam = '#d0e2c9', gold = '#e6b86c';
  const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function poly(points,color) {
    c.fillStyle=color; c.beginPath(); c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.closePath(); c.fill();
  }
  function line(x,y,xx,yy,color,width=1) {
    const steps=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);
    for(let i=0;i<=steps;i++)rect(x+(xx-x)*i/steps,y+(yy-y)*i/steps,width,width,color);
  }
  function sky() {
    const bands=['#182e39','#203b45','#284750','#375659','#526b64','#758477'];
    bands.forEach((color,i)=>rect(0,i*12,256,12,color));
    for(let i=0;i<33;i++)rect((i*83+19)%256,(i*31+4)%43,1,1,i%6?'#688781':'#c2c5a8');
    for(let dy=-10;dy<=10;dy++){const w=Math.floor(Math.sqrt(100-dy*dy));rect(186-w,20+dy,w*2,1,'#e2c292');}
    for(let i=0;i<5;i++)rect(172+i,23+i*2,26-i*2,1,'#adab8e');
    for(let x=0;x<256;x+=2){const ridge=Math.round(51+5*Math.sin(x*.07)+3*Math.sin(x*.15));rect(x,ridge,2,72-ridge,'#3e5a58');}
    rect(0,68,256,19,'#506a66');
    for(let i=0;i<41;i++)rect((i*47)%256,69+(i*11)%14,3+i%8,1,i%4?'#637b70':'#84927a');
    // Flooded arches recede along the far breakwater.
    for(let i=0;i<5;i++){
      const x=i*59-15, y=44+(i%2)*3;
      rect(x,y,38,3,'#425b57');rect(x+2,y+3,34,4,'#344e4c');
      for(const side of [0,1]){let s=x+(side?29:3);rect(s,y+7,6,19,'#354d49');rect(s+(side?-3:4),y+7,5,4,'#354d49');rect(s,y+25,8,2,'#4c615a');}
    }
    for(const x of [5,236]){
      rect(x,23,13,66,'#2a4142');rect(x-2,22,17,5,'#586b60');rect(x,28,3,53,'#405753');
      for(let i=0;i<5;i++)rect(x,35+i*10,12,1,'#243c3e');
      rect(x+6,12,2,11,'#37494a');rect(x+8,13,12,3,'#aa7453');rect(x+8,16,7,3,'#855f4a');}
    rect(0,85,256,7,'#3a514d');rect(0,88,256,3,'#87917a');rect(0,91,256,3,'#4a5e54');
    rect(0,94,256,29,'#344741');
    for(let j=0;j<3;j++)for(let i=-1;i<10;i++){const x=i*33+(j%2?15:0),y=96+j*10;
      rect(x,y,31,8,(i+j)%3?'#485b50':'#516154');rect(x+1,y,28,1,'#62705f');rect(x+2,y+6,28,1,'#3e5149');}
  }
  function shadow(x,w){rect(x-w/2+3,101,w-6,4,'#2a3934');rect(x-w/2,102,w,2,'#293b36');}
  function ranger(x,y,pose,hit) {
    c.save();c.translate(Math.round(x),Math.round(y));
    const stride=pose>.62?4:0;
    poly([-9,-12,-2,-12,1,-3,-3,0,-11,0,-10,-3,-7,-5],ink);
    rect(-8,-9,4,6,'#526657'); rect(-11,-3,8,2,'#8a8f70');
    poly([2,-13,8,-13,9+stride,-4,12+stride,-2,12+stride,0,3+stride,0,1,-6],ink);
    rect(4+stride,-6,4,4,'#806e56');
    poly([-10,-31,-2,-36,8,-31,10,-18,7,-11,-8,-11,-15,-9,-13,-22],ink);
    poly([-10,-30,-4,-33,1,-27,-1,-16,-13,-12,-10,-22],hit?'#e9b78c':'#477e78');
    poly([-5,-31,5,-30,7,-21,5,-15,-3,-15],hit?'#e9b78c':'#315c5a');
    rect(-3,-18,11,3,'#a47d54');rect(2,-18,3,2,gold);
    poly([-12,-31,-10,-40,-5,-45,4,-45,10,-40,11,-33,5,-29,-6,-29],ink);
    poly([-9,-36,-7,-41,-3,-44,4,-43,8,-39,-1,-38,-4,-33,-9,-31],blue);
    rect(-5,-41,7,2,'#84aa92');rect(1,-37,9,6,'#9f795d');rect(3,-36,7,3,'#e6c49a');rect(8,-36,2,1,ink);
    poly([0,-32,8,-32,6,-28,1,-27,-13,-24,-19,-26,-12,-27], '#ce8555');rect(-11,-27,8,1,'#e4a56b');
    const ax=6+Math.round(pose*3),ay=-25+Math.round(pose*4);
    rect(ax-4,ay-3,8,6,ink);rect(ax-2,ay-2,5,4,blue);rect(ax+3,ay-2,4,4,'#d9aa7e');
    if(frame.customWeapon){c.restore();return;}
    c.translate(ax+6,ay);c.rotate(-.98+pose*1.39);
    poly([-4,-2,3,-2,4,-5,5,-5,6,-2,20,-2,26,-4,22,1,9,3,5,2,4,5,2,4,2,1,-4,1],ink);
    poly([6,-1,20,-1,25,-3,20,1,7,2], '#c4d7c7');rect(5,-1,12,1,'#f5eac3');rect(2,-3,2,7,gold);rect(-4,-1,6,2,'#977748');c.restore();
  }
  function warden(x,y,reach,recoil,dead) {
    c.save();c.translate(Math.round(x),Math.round(y));if(dead){c.globalAlpha=.35;c.scale(1,.48);}
    const outline=ink, dark='#435652', middle='#708176', light=recoil?'#e0cca0':'#a0ab91';
    function stone(x,y,w,h,color){
      poly([x+3,y,x+w-3,y,x+w,y+3,x+w,y+h-3,x+w-3,y+h,x+2,y+h,x,y+h-3,x,y+4],outline);
      rect(x+2,y+4,w-4,h-7,color);rect(x+4,y+2,w-8,2,light);rect(x+3,y+5,3,h-9,'#869789');rect(x+5,y+h-5,w-9,2,dark);
    }
    stone(-14,-16,13,16,middle);stone(3,-15,13,15,dark);
    stone(-16,-33,33,23,middle);stone(-15,-42,31,18,'#77877b');
    poly([-8,-36,-3,-34,0,-29,3,-33,7,-33,1,-23,-2,-24,-4,-30,-8,-32], '#bd925f');
    stone(-13,-53,22,16,middle);rect(-14,-46,16,4,ink);rect(-12,-45,6,2,'#f8c479');rect(-4,-45,4,2,'#e09552');
    stone(11,-36,12,19,dark);stone(12,-22,12,11,middle);
    stone(-21,-38,14,17,middle);
    const px=-24-Math.round(reach*15),py=-23-Math.round(reach*6);
    poly([-18,-29,-13,-25,px+5,py+5,px-2,py,px+1,py-4],dark);stone(px-3,py-6,15,14,middle);
    rect(-15,-48,4,2,'#859f87');rect(7,-40,5,2,'#9ab399');c.restore();
  }
  sky();
  const u=frame.progress, moving=!frame.reduced && frame.actor, heroTurn=frame.actor==='hero';
  const peak=.49, rise=Math.max(0,Math.min(1,(u-.23)/.22)), fall=Math.max(0,Math.min(1,(u-.53)/.4));
  const power=moving?rise*(1-fall):0;
  const recoil=moving&&u>=peak&&u<.76?Math.sin((u-peak)/(.76-peak)*Math.PI):0;
  const wind=moving&&u<.25?Math.sin(u/.25*Math.PI):0;
  const heroX=77+(heroTurn?power*58-wind*4:-recoil*5);
  const guardX=172+(!heroTurn?-power*57+wind*3:recoil*4);
  shadow(heroX,30);shadow(guardX,50);
  warden(guardX,102,heroTurn?0:power,heroTurn&&recoil>.32,frame.defeated);
  ranger(heroX,102-(heroTurn?Math.round(power*3):0),heroTurn?power:0,!heroTurn&&recoil>.4);
  if(moving&&heroTurn&&u>.31&&u<.59){
    const x=Math.floor(heroX+14),y=73;
    line(x+5,y-19,x+16,y-15,'#94c2ae');line(x+16,y-15,x+23,y-9,foam,2);line(x+23,y-9,x+27,y,foam);
  }
  if(moving&&!heroTurn&&power>.45){for(let i=0;i<3;i++)line(guardX+18,78+i*4,guardX+27+i*3,78+i*4,'#96a08b');}
  if(frame.struck&&u<.87){
    const x=heroTurn?guardX-11:heroX+6,y=heroTurn?65:73;
    if(!frame.reduced && u<.66){
      const radius=3+Math.round((u-peak)*70);
      for(let i=0;i<7;i++){const a=i*.9;line(x+Math.cos(a)*3,y+Math.sin(a)*3,x+Math.cos(a)*radius,y+Math.sin(a)*radius,i%2?gold:foam);}
    }
  }
  if(frame.struck && frame.damage!==undefined){
    const x=heroTurn?guardX:heroX,y=(heroTurn?40:45)-(frame.reduced?0:Math.round((u-peak)*10));
    const labels=frame.language==='en'?['Warded','Blocked']:['护灯','格挡'];
    const label=frame.warded?labels[0]:frame.damage===0?labels[1]:'−'+frame.damage;
    c.font='bold 12px system-ui, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=ink;c.strokeText(label,x,y);
    c.fillStyle=heroTurn?'#ffe5a8':'#ffc9a1';c.fillText(label,x,y);
  }
}
