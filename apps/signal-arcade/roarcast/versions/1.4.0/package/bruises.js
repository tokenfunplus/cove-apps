// Actor-local anchors measured from each pose's left gutter and row top.
// Six points track the same regions across blinks, punches and exhausted poses.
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
    ],
    [ // Nova: brow, leading glove, shoulder, chest, thigh and tail.
      [259,85,139,245,136,173,224,197,122,289,74,114],
      [253,46,160,254,161,161,275,172,191,281,86,120],
      [251,46,153,255,154,162,269,172,184,281,85,120],
      [275,133,172,285,151,195,235,235,99,289,58,181],
      [272,118,59,175,141,143,210,209,118,264,80,100],
      [273,114,132,54,146,142,222,208,153,263,57,119],
      [217,44,114,177,151,153,196,145,150,220,61,169],
      [289,117,315,219,186,185,138,205,131,265,70,146],
      [133,43,133,181,102,158,213,168,180,261,54,176],
      [278,180,174,320,155,196,211,251,91,275,89,160],
      [213,38,105,202,147,172,247,181,184,258,66,159],
      [201,66,95,39,116,137,234,195,158,271,65,183]
    ],
    [ // Overdrive: helmet, pauldron, gauntlets, knee and torso plating.
      [213,79,101,120,111,238,302,231,112,286,185,199],
      [197,37,107,97,82,229,314,229,152,266,199,160],
      [205,79,98,120,104,238,294,231,104,286,176,199],
      [245,151,123,163,133,302,302,306,73,257,183,264],
      [244,101,154,115,66,179,290,252,116,270,191,205],
      [210,85,141,113,99,51,287,229,106,272,177,205],
      [160,61,98,135,73,212,294,52,127,270,182,173],
      [204,93,115,116,307,195,162,166,106,270,172,242],
      [141,46,83,116,102,182,306,170,146,270,180,150],
      [252,134,143,143,139,311,292,311,61,282,192,245],
      [166,48,101,120,101,221,305,225,154,270,204,180],
      [165,83,116,131,92,50,281,51,126,270,189,184]
    ],
    [ // Volt: brow, gold glove, opposite glove or shoulder, jacket, knee and ear.
      [227,115,145,254,308,246,199,229,247,296,139,88],
      [214,68,140,245,306,255,215,208,186,285,118,77],
      [203,115,128,254,280,247,178,230,236,295,118,84],
      [226,184,120,273,302,270,177,266,250,295,146,142],
      [235,145,64,202,308,268,164,233,113,288,162,94],
      [212,108,76,86,282,239,154,202,112,283,152,65],
      [170,80,74,248,295,76,151,196,123,278,116,64],
      [202,132,285,225,128,197,170,226,99,285,149,91],
      [144,79,118,213,304,157,198,194,166,285,66,106],
      [215,172,141,309,275,315,137,206,79,290,140,113],
      [190,67,90,206,302,193,181,213,142,283,104,86],
      [185,86,63,63,293,61,175,211,129,282,134,113]
    ],
    [ // Caldera: shell crest, shoulder plate, gauntlet, shin, core and far fist.
      [151,83,145,158,115,234,91,300,215,222,306,243],
      [134,66,142,123,91,222,119,296,238,187,321,244],
      [150,83,145,158,115,234,91,300,215,222,306,243],
      [167,126,157,181,140,269,92,302,224,258,303,276],
      [152,88,151,145,60,149,92,300,196,229,307,258],
      [179,80,132,133,72,78,83,291,175,217,310,234],
      [130,91,121,157,83,232,122,291,199,193,300,59],
      [161,104,137,172,287,232,91,296,166,267,201,212],
      [88,97,109,149,95,217,144,292,199,197,292,160],
      [129,109,141,187,116,303,58,303,193,266,286,311],
      [134,82,132,149,63,219,136,290,216,220,310,225],
      [173,95,143,154,73,60,123,290,223,199,291,63]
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
    if(reset||!records[i]) records[i]={hero:L10n.role(i),marks:randomLook(),cache:new Map()};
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
  function cut(c,m,n,damage,metal) {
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
        fill(c,'M-10 15L-4 1L-1 2L10 -13L4 1L1 0Z',metal?'#bdfbff':'#ffae69');
        fill(c,'M-10 13L-7 2L-2 1L9 -15L4 -2L0 -1Z',metal?'#344561':'#cb2545',ink,2.6);
        c.restore();
      }
    }else if(m.kind===1&&metal){
      // Buckled armor with an exposed glowing seam.
      fill(c,'M-19 -4L-7 -11L16 -7L19 5L6 10L-17 7Z','#33405b',ink,3);
      fill(c,'M-19 -4L-7 -11L16 -7L-7 -7Z','#d4faff');
      fill(c,'M-13 6L-3 -4L1 0L13 -6L1 5L-3 1Z',extra?'#ffb329':'#97bad7',ink,2);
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
    const pinsForFrame=pins[r.hero][frame];
    for(let n=0;n<Math.ceil(damage/2);n++){
      const m=r.marks[n];
      c.save();
      c.translate(pinsForFrame[m.point*2]+m.x,pinsForFrame[m.point*2+1]+m.y);
      const scale=.81+.20*damage/12+(m.kind===1?.07:0);
      c.scale(scale,scale);cut(c,m,n,damage,r.hero===4||r.hero===6);c.restore();
    }
    r.cache.set(frame,body);
    return body;
  }
  function sweat(c,i,frame,size,now,hp){
    const r=records[i],pinsForFrame=pins[r.hero][frame];
    const side=r.hero===1||r.hero===2?1:-1;
    const u=(now*.00087+i*.37)%1;
    const x=(pinsForFrame[0]-(r.cache.get(frame)?.width??362)/2)/362*size;
    const y=(pinsForFrame[1]/362-.955)*size;
    for(let j=0;j<(hp<=3?3:1);j++){
      const q=(u+j*.33)%1;
      c.save();c.translate(x+side*size*(.115+q*.09),y+size*(-.065+.25*q*q));
      const scale=Math.sin(q*Math.PI)*size/334;
      c.scale(scale,scale);c.rotate(side*.3);
      fill(c,'M0 -12Q17 6 3 11Q-12 12 -7 1Z','#6bf6ff','#06153b',3.4);
      fill(c,'M-3 1Q-6 7 -1 8L1 6Z','white');
      c.restore();
    }
  }
  return {update,sprite,sweat};
})();
