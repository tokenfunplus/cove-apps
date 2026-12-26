// Actor-local anchors in each 362-pixel pose. The six columns track the same
// body regions across blinks, windups, airborne punches and exhausted poses.
const Bruises=(()=>{
  'use strict';
  const pins=[
    [ // Riptide: brow, shoulder, jaw, belly, leg, headset.
      [220,94,82,208,207,186,210,252,123,293,150,144],
      [222,53,75,218,205,135,205,203,139,288,143,115],
      [222,71,75,211,194,139,196,214,131,287,139,134],
      [219,125,70,236,207,212,204,275,142,296,157,176],
      [214,133,52,168,214,222,175,260,111,286,172,175],
      [221,82,69,92,212,165,153,222,104,286,161,116],
      [186,53,65,198,165,132,137,203,109,277,127,94],
      [218,102,98,185,169,216,208,234,122,300,151,148],
      [129,89,72,220,188,158,221,209,168,264,104,139],
      [231,145,115,199,212,220,190,248,138,272,182,175],
      [186,39,62,175,197,125,222,241,137,297,145,101],
      [212,72,55,122,205,129,212,221,140,286,145,118]
    ],
    [ // King Kelvin: mane, fists, cheek, flank and crown.
      [110,110,77,201,245,220,127,153,139,230,182,54],
      [93,85,49,183,242,217,115,132,132,206,172,39],
      [112,101,76,193,246,218,125,153,145,231,184,49],
      [117,123,91,234,227,257,137,174,162,237,185,82],
      [80,143,98,323,297,232,137,216,179,250,152,122],
      [98,112,41,207,290,115,125,144,153,194,140,48],
      [148,94,64,115,316,154,177,140,180,186,227,36],
      [93,150,68,306,295,222,125,231,199,217,137,124],
      [130,94,44,168,260,176,183,92,168,175,202,43],
      [87,139,122,292,223,298,134,209,147,234,149,76],
      [94,100,48,235,296,229,135,143,144,217,168,31],
      [113,100,56,57,311,63,128,152,153,204,169,42]
    ],
    [ // Octoflux: forehead, two side arms, chin and two front curls.
      [196,123,46,170,270,207,148,274,110,303,205,286],
      [187,151,50,236,286,242,158,290,104,310,218,306],
      [195,125,54,158,264,193,160,272,119,303,208,295],
      [188,104,38,123,271,163,154,252,118,304,224,285],
      [175,105,56,166,273,185,142,266,118,297,228,275],
      [187,109,81,132,297,197,175,252,82,290,217,294],
      [190,94,40,176,278,247,148,270,121,307,246,302],
      [179,103,72,169,287,232,193,252,134,296,214,307],
      [230,109,111,147,290,255,167,252,98,306,205,287],
      [186,171,65,275,283,267,170,288,115,317,250,315],
      [198,86,64,190,293,191,159,250,105,304,240,284],
      [193,110,74,82,291,66,161,240,107,311,236,278]
    ]
  ];
  const records=[];
  const ink='#240f29';
  function randomLook() {
    const slots=[0,1,2,3,4,5];
    for(let j=slots.length-1;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [slots[k],slots[j]]=[slots[j],slots[k]];
    }
    return slots.map((point,n)=>({point,kind:[0,1,2,0,2,1][n],x:Math.random()*7-3.5,
      y:Math.random()*7-3.5,rot:(Math.random()-.5)*1.15,mirror:Math.random()<.5?1:-1}));
  }
  function update(i,hp,reset){
    if(reset||!records[i]) records[i]={marks:randomLook(),cache:new Map()};
    const r=records[i];
    if(r.hp!==hp)r.cache.clear();
    r.hp=hp;
    return Math.min(6,Math.ceil((12-hp)/2));
  }
  function fill(c,d,color,stroke,line=2){
    const p=new Path2D(d);
    if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke(p);}
    c.fillStyle=color;c.fill(p);
  }
  function cut(c,m,n,damage) {
    c.save();
    c.rotate(m.rot);c.scale(m.mirror,1);
    const g=c.createRadialGradient(0,0,2,0,0,26);
    g.addColorStop(0,'#360b25bd');g.addColorStop(.56,'#62173279');g.addColorStop(1,'#330a2300');
    c.fillStyle=g;c.fillRect(-26,-26,52,52);
    const extra=damage>2*n+1;
    if(m.kind===0){
      // Raking claw marks with a light lower lip.
      for(let j=0;j<(extra?3:2);j++){
        c.save();c.translate(-7+j*7,j===1?-3:0);c.scale(1,j===1?1.17:.89);
        fill(c,'M-10 15L-4 1L-1 2L10 -13L4 1L1 0Z','#ffae69');
        fill(c,'M-10 13L-7 2L-2 1L9 -15L4 -2L0 -1Z','#cb2545',ink,2.6);
        c.restore();
      }
    }else if(m.kind===1){
      c.rotate(-.31);
      if(extra)fill(c,'M-18 -7H16Q21 -7 21 -3V6Q21 9 15 9H-17Q-21 9 -21 3V-4Q-21 -7 -18 -7','#bd865b',ink,4);
      if(extra)c.rotate(1.29);
      fill(c,'M-18 -7H18L21 -3V5L17 8H-18L-21 4V-4Z','#ffdc9a',ink,4.4);
      fill(c,'M-7 -7H7V8H-7Z','#f48761','#7a382f',1.5);
      c.fillStyle='#834031';
      for(let j of [-15,-11,11,15])for(let k of [-2,3])c.fillRect(j,k,1.9,1.9);
    }else{
      fill(c,'M-19 5L-11 -6L-9 -3L-4 -15L0 -6L13 -13L9 -5L19 -1L10 3L14 12L4 8L-3 15L-8 8L-18 10L-11 4Z','#501336a9');
      for(let j=0;j<(extra?6:4);j++){
        c.save();c.translate(-13+j*5,j%2?0:4);
        fill(c,'M-5 7L2 -7L4 -6Z','#240f29');c.restore();
      }
      fill(c,'M-6 8L6 -4L3 1Z','#ffab87');
    }
    c.restore();
  }
  function sprite(i,frame,img,sx,sy,sw){
    const r=records[i],damage=12-(r?.hp??12);
    if(!damage)return null;
    if(r.cache.has(frame))return r.cache.get(frame);
    const body=document.createElement('canvas');
    body.width=sw;body.height=362;
    const c=body.getContext('2d');
    c.drawImage(img,sx,sy,sw,362,0,0,sw,362);
    c.globalCompositeOperation='source-atop';c.lineJoin='round';
    if(damage>=5){
      const fade=c.createLinearGradient(0,35,0,343);
      fade.addColorStop(0,'#25153e12');fade.addColorStop(.7,'#28163237');fade.addColorStop(1,'#0e1025a8');
      c.fillStyle=fade;c.fillRect(0,0,sw,362);
    }
    const pinsForFrame=pins[i][frame];
    for(let n=0;n<Math.ceil(damage/2);n++){
      const m=r.marks[n];
      c.save();
      c.translate(pinsForFrame[m.point*2]+m.x,pinsForFrame[m.point*2+1]+m.y);
      const scale=.81+.20*damage/12+(m.kind===1?.07:0);
      c.scale(scale,scale);cut(c,m,n,damage);c.restore();
    }
    r.cache.set(frame,body);
    return body;
  }
  function sweat(c,i,frame,size,now,hp){
    const pinsForFrame=pins[i][frame];
    const u=(now*.00087+i*.37)%1;
    const x=(pinsForFrame[0]-181)/362*size;
    const y=(pinsForFrame[1]/362-.955)*size;
    for(let j=0;j<(hp<=3?3:1);j++){
      const q=(u+j*.33)%1;
      c.save();c.translate(x+(i===0?-1:1)*size*(.115+q*.09),y+size*(-.065+.25*q*q));
      const scale=Math.sin(q*Math.PI)*size/334;
      c.scale(scale,scale);c.rotate((i===0?-1:1)*.3);
      fill(c,'M0 -12Q17 6 3 11Q-12 12 -7 1Z','#6bf6ff','#06153b',3.4);
      fill(c,'M-3 1Q-6 7 -1 8L1 6Z','white');
      c.restore();
    }
  }
  return {update,sprite,sweat};
})();
