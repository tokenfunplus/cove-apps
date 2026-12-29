// Chromatic Rift and volcanic trench. Each profile traces the dorsal half
// of a body, from the feeding end towards its tail. Width is in radii/100.
(() => {
  'use strict'
  const book = window.Bestiary ||= {}
  const specimens = [
    ['露羽','Dewwing','ツユバネ',7,'flock','83fabb','008798','ffdf80','M93 0 Q99 -62 38 -68 C-6 -91 -60 -60 -111 0','fin',2,0],
    ['琴弦虾','Lyre Shrimp','コトエビ',8,'jet','4cdbff','293892','fff4cf','M97 0 L123 -41 Q83 -17 54 -61 L-10 -77 L-37 -63 L-85 -47 L-80 0','whip',3,1],
    ['虹帷鳐','Aurora Manta','ニジマクエイ',9,'cloak','f596ff','4129ac','4ffff7','M104 0 Q57 -39 20 -44 Q-37 -175 -128 -130 Q-39 -74 -74 0','veil',2,2],
    ['薄荷日轮','Mint Eclipse','ミントニチリン',10,'orbit','70ffe1','185990','acfe2b','M95 0 Q95 -32 74 -57 Q-10 -134 -74 -55 Q-93 -30 -95 0','wheel',12,3],
    ['纱雾盏','Laceveil','キリカサ',10,'spore','ff7bc6','732388','ffc2e7','M97 0 C96 -71 23 -118 -62 -98 Q-26 -62 -70 -55 Q-42 -17 -67 0','veil',6,4],
    ['金露瓮','Sunflask','キンシズク',11,'shell','ffc868','bc3c46','8bffe3','M91 0 L93 -33 Q96 -43 65 -39 C-32 -163 -105 -54 -102 0','loop',2,5],
    ['琉光螳','Gem Mantis','ヒスイカマ',8,'thorn','aff84a','018579','ffe981','M110 0 L99 -59 Q66 -78 35 -47 L-5 -80 L-91 -55 L-126 0','claw',1,1],
    ['鹿角乌','Hart Squid','シカツノイカ',12,'blink','ff8366','651395','fff5a6','M90 0 C94 -60 25 -80 -2 -59 Q-49 -101 -124 -49 L-85 0','fork',3,2],
    ['蓝瓷螺','Porcelain Sail','ルリホラ',13,'shell','74e5ff','1c329d','f3fdff','M103 0 L78 -55 L21 -93 L-28 -99 L-80 -70 L-99 -27 L-88 0','blade',4,6],
    ['银梳带','Mooncomb','ギンノオビ',14,'jet','b6c6ff','3c4caf','ff9ee4','M112 0 Q107 -41 54 -46 Q5 -75 -128 -23 L-131 0','eel',8,1],
    ['果灯藻','Orchard Glow','ヒカリノミモ',7,'mend','c1ff72','158668','fce15c','M83 0 Q105 -54 36 -58 C30 -125 -51 -107 -52 -49 Q-124 -62 -91 0','bead',7,3],
    ['幻瞳','Dream Iris','ユメヒトミ',10,'drain','fe75ed','6713cc','6affff','M112 0 Q16 -167 -112 0','loop',4,7],
    ['绸镰','Ribbon Reaper','キヌガマ',8,'split','ffb07b','a32758','ffe997','M92 0 L70 -53 L4 -87 L-44 -62 L-115 -78 L-80 0','claw',2,0],
    ['三叉梭','Trident Ray','ミツマタエイ',9,'flare','52c6ff','383cb8','ffe780','M137 0 L75 -33 L116 -86 L48 -62 L-77 -108 L-47 -53 L-100 0','whip',1,2],
    ['折月扇','Crescent Fan','ミカヅキオウギ',7,'blink','ffd490','c14970','70ffcf','M93 0 C106 -65 13 -118 -58 -89 Q-20 -49 -93 -30 L-53 0','fin',4,4],
    ['苔镜龟','Moss Mirror','コケカガミ',11,'spore','51febb','177c83','e6ff93','M118 0 Q109 -56 79 -34 L38 -77 Q-5 -126 -82 -69 L-100 -34 L-97 0','paddle',2,5],
    ['暮墨鱿','Dusk Quill','ヨイイカ',12,'cloak','b7a4ff','3f209e','fb89c9','M121 0 L68 -41 Q31 -87 -12 -55 L-109 -113 Q-101 -14 -67 0','fork',1,4],
    ['针瀑','Needlefall','ハリシグレ',14,'thorn','fc697b','912978','46edff','M150 0 L63 -30 L-18 -61 L-105 -28 L-122 0','blade',7,0],
    ['璇涡螺','Jade Gyre','ヒスイウズ',13,'orbit','5affdf','2754a2','ffec77','M105 0 C47 -128 -33 -92 -63 -58 L-114 -61 L-85 0','wheel',6,6],
    ['莲焰母','Lotus Flare','レンカクラゲ',15,'flare','ff6aaf','aa0a83','ffd787','M108 0 Q100 -69 24 -74 Q-30 -137 -70 -83 L-22 -44 L-98 0','veil',9,3],
    ['硫灯','Sulfur Lamp','イオウビ',10,'flare','ffc049','b9331b','ffe7a1','M94 0 C109 -101 2 -80 -62 -109 Q-25 -67 -61 -38 L-48 0','bead',5,4],
    ['黑曜盾','Obsidian Buckler','コクヨウガメ',11,'shell','ff9754','421746','ffdb72','M110 0 L82 -32 L61 -76 L-13 -87 L-87 -76 L-107 0','blade',3,5],
    ['赤窟镰','Crater Claw','ホムラバサミ',12,'drain','ff674a','880d42','ffd798','M80 0 L88 -79 L62 -55 Q5 -101 -69 -60 L-106 0','claw',3,2],
    ['雪烬轮','Ashen Pearl','ユキハイ',13,'split','e8fff7','386e97','ff934d','M97 0 C93 -66 41 -74 11 -107 C-32 -76 -91 -78 -99 0','wheel',8,6],
    ['熔带鳗','Coalfire Eel','ヒノオビ',14,'jet','ff7940','831c1d','fff276','M119 0 L87 -31 Q24 -27 -6 -72 L-108 -36 L-80 0','eel',5,5],
    ['玄潮管','Night Siphon','クロシオヅツ',15,'drain','ab7bff','5e167e','fc659b','M116 0 Q104 -83 27 -59 L-107 -79 L-72 -40 L-114 0','whip',6,7],
    ['烬吻鲨','Emberjaw','オキビザメ',16,'split','ff5359','790e28','ffba4a','M92 0 L123 -44 Q102 -72 24 -76 L-64 -97 L-43 -57 L-120 0','lure',1,2],
    ['霜齿龙','Frostfang','シモキバリュウ',17,'blink','88cfff','122ba7','a3ffff','M132 0 L65 -58 L74 -88 L11 -62 L-64 -76 L-92 0','eel',11,0],
    ['橙灯群','Tangerine Choir','ミカンボシ',10,'flock','ffab47','cb3157','fffcaa','M117 0 L85 -41 Q74 -97 29 -76 Q-27 -103 -64 -58 Q-108 -60 -96 0','loop',3,3],
    ['岩足舟','Basalt Skiff','イワフネ',11,'mend','65f3da','1b587c','ff974d','M124 0 L35 -65 L-44 -65 L-106 -33 L-66 0','paddle',4,1],
    ['深红箭乌','Crimson Arrow','ベニヤイカ',12,'jet','ff415f','7d2147','ffeaa3','M142 0 L6 -74 L-36 -89 L-28 -42 L-109 -49 L-81 0','whip',4,4],
    ['铂翼螺','Platinum Sail','シロガネガイ',13,'cloak','c6b7eb','474ba5','ffc997','M95 0 L88 -38 L35 -89 L-49 -95 L-96 -59 L-87 0','fin',3,6],
    ['银须针鳗','Silverwhisker','ギンヒゲウナギ',14,'flock','6fdbff','1857b1','fef9a7','M135 0 Q49 -53 -6 -39 Q-76 -70 -128 0','fork',5,1],
    ['焰蝶水母','Cinder Moth','ホムラチョウ',15,'spore','ff9665','b91161','fbff86','M94 0 Q53 -52 21 -61 C-24 -62 -68 -111 -113 -80 L-59 0','fin',6,7],
    ['千眼灯','Manylight','ヒャクメビ',16,'flare','ff5444','691347','ffeb57','M114 0 Q136 -54 16 -94 L-61 -85 L-83 -42 L-103 0','lure',3,3],
    ['暮海长戟','Twilight Glaive','ヨイヤリリュウ',17,'thorn','7d8dff','281988','82ffe8','M147 0 L62 -35 L18 -74 L-31 -56 L-89 -81 L-104 0','fork',2,0],
    ['白焰棘冠','Whitefire Halo','シロビカズラ',10,'thorn','ffdfa6','a8285a','ff7854','M99 0 Q69 -110 -5 -77 Q-80 -104 -96 0','wheel',17,4],
    ['红铜盘龙','Copper Wyrm','アカガネリュウ',14,'orbit','fc9443','8b154e','fff89b','M112 0 Q121 -73 48 -63 L20 -97 L-37 -51 L-121 0','eel',4,6],
    ['琥珀王盏','Amber Chalice','コハクノサカズキ',15,'mend','ffab58','a72145','8cffe9','M92 0 C63 -25 94 -95 20 -97 Q-62 -90 -112 -118 Q-36 -67 -51 0','veil',4,5],
    ['幽牙渔火','Abyss Lantern','ヨナベアンコウ',16,'cloak','ee64ce','711145','ffc34b','M98 0 L132 -67 L65 -60 Q0 -134 -71 -54 L-119 -62 L-83 0','lure',2,7],
    ['彗脊天龙','Cometcrest','スイセイリュウ',17,'flare','46cbff','2a228f','f2a4ff','M138 0 Q97 -71 23 -76 L-63 -121 L-45 -62 L-101 0','blade',5,2]
  ]
  const {min,max,sin,cos,PI}=Math, tau=PI*2
  const ivory='#fffdec', deep='#081632', cache=new Map()
  let c,p,d,h,shine,unit
  function solid(fill,edge,w=1){
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function oval(x,y,a,b,col,edge,w,rot=0){
    c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);solid(col,edge,w)
  }
  const disk=(x,y,r,col)=>oval(x,y,r,r,col)
  function gradient(x,y,r,...cols){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s))
    return g
  }
  function gem(x,y,r,col=h){
    disk(x,y,r,gradient(x-.14*r,y-.23*r,r*1.26,col,d+'dc',col+'e0',ivory))
    oval(x-r*.31,y-r*.52,r*.35,r*.14,ivory,null,0,-.42)
    disk(x+r*.46,y+r*.52,r*.093,ivory)
  }
  function eye(x,y,r){
    disk(x,y,r*1.45,deep+'c2')
    disk(x,y,r*1.18,p)
    disk(x,y,r,h)
    oval(x+r*.2,y,r*.67,r*.86,deep)
    disk(x+r*.01,y-r*.46,r*.31,ivory)
    disk(x+r*.42,y+r*.27,r*.106,ivory)
  }
  function body(k,outline,mode,anatomy){
    const cacheKey=unit>84?k+100:k
    if(cache.has(cacheKey))return cache.get(cacheKey)
    const tile=document.createElement('canvas')
    tile.width=tile.height=unit>84?704:352
    const old=c;c=tile.getContext('2d')
    c.scale(tile.width/352,tile.height/352);c.translate(176,176)
    c.lineJoin=c.lineCap='round'
    disk(0,0,157,gradient(0,0,157,p+'40',p+'40',p+'00'))
    const shell=new Path2D(outline)
    shell.addPath(new Path2D(outline),new DOMMatrix([1,0,0,-1,0,0]))
    c.lineWidth=8;c.strokeStyle=deep+'da';c.stroke(shell)
    c.fillStyle=gradient(-15,-12,117,d+'e8',d,d+'f8',p+'e1',d+'ce')
    c.fill(shell)
    c.save()
    c.clip(shell)
    c.lineWidth=28;c.strokeStyle=p+'65';c.stroke(shell)
    const g=c.createLinearGradient(0,-86,0,91)
    ;[ivory+'bc',p+'47',deep+'14',deep+'53',h+'7f'].forEach((s,i)=>g.addColorStop(i*.25,s))
    c.fillStyle=g;c.fillRect(-157,-146,314,292)
    for(let i=0;i<38;i++) {
      const x=90*sin(k+i*39.5),y=78*cos(2*k+i*i*.97)
      disk(x,y,1.1+2.2*(.5+.5*sin(i)),i%4?p+'95':h+'cd')
    }
    for(let side=0;side<2;side++){
      c.save();if(side)c.scale(1,-1)
      switch(mode){
        case 0:
          for(let a=0;a<7;a++){
            const x=-109+26*a
            c.beginPath();c.moveTo(x,0);c.lineTo(x-41,-84);c.lineTo(x+7,-44)
            c.quadraticCurveTo(x+25,-19,x+13,0);solid(a%2?p+'9e':h+'89',p,1.5)
          }break
        case 1:
          for(let a=0;a<7;a++){
            const x=-97+21*a
            c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+1,-46,x+23,-83);solid(null,deep+'a2',10);solid(null,p,3)
            gem(x+7,-28,5)
          }break
        case 2:
          for(let a=0;a<5;a++){
            c.beginPath();c.moveTo(78,0)
            c.bezierCurveTo(45,-6-a*14,-45,-5-a*13,-112,-a*31)
            solid(null,a%2?h:p,3.9)
            c.beginPath();c.moveTo(58,-8);c.quadraticCurveTo(-27,-14-a*10,-80,-22-a*19)
            solid(null,ivory+'ba',1.1)
          }break
        case 3:
          for(let a=0;a<12;a++){
            const x=-73+a%6*26,y=-27-(a>=6?27:0)
            gem(x,y,a%3===0?11:7,a%2?h:p)
          }break
        case 4:
          for(let a=0;a<9;a++){
            const x=-90+a*20
            c.beginPath();c.moveTo(x-30,-105);c.quadraticCurveTo(x,-3,x+33,-1);c.quadraticCurveTo(x-20,-7,x-30,-105)
            solid(p+'8b',a%2?h:p,1.7)
          }break
        case 5:
          for(let a=0;a<10;a++){
            const x=-100+a%5*43+(a>=5?4:0),y=-14-(a>=5?38:0)
            c.beginPath()
            for(let n=0;n<6;n++)c.lineTo(x+22*sin(n*PI/3),y+22*cos(n*PI/3))
            c.closePath();solid(a%2?p+'70':d+'9d',h+'ad',2)
            disk(x,y,4,ivory+'ca')
          }break
      }
      c.restore()
    }
    if(mode===6){
      c.beginPath()
      for(let a=0;a<177;a++){
        const u=a*.103,r=5*Math.exp(.16*u)
        const x=-8+r*cos(u),y=r*sin(u)
        if(a%7===0){
          c.lineTo(x,y);c.lineTo(x*1.38,y*1.38)
        }
        c.lineTo(x,y)
      }
      solid(null,deep+'d0',10);solid(null,h+'ec',4);solid(null,ivory,1.4)
    }
    // The upper arc catches a broad light. Tiny pockets near the underside
    // refract the opposite edge through a second, much narrower arc.
    const cap=c.createLinearGradient(0,-89,0,6)
    cap.addColorStop(0,ivory+'9c');cap.addColorStop(.32,p+'31');cap.addColorStop(.85,p+'01')
    c.beginPath();c.moveTo(-117,-103);c.lineTo(140,-103);c.lineTo(140,-20)
    c.bezierCurveTo(19,-73,-31,-19,-117,-5);solid(cap)
    c.beginPath();c.moveTo(-105,46);c.bezierCurveTo(-11,82,55,61,93,20)
    solid(null,d+'77',9);solid(null,p+'d9',2)
    for(let j=0;j<21;j++){
      const x=-69+7*j,y=54+sin(.7*j)*4-18*(x/70)**2
      disk(x,y,1.12+1.59*(1+cos(.43*j)),j%3?h+'e5':ivory)
    }
    if(mode===7) eye(-6,0,40)
    else {
      const s=mode===6?15:20
      disk(-8,0,45,gradient(-8,0,45,h+'de',h+'67',h+'00'))
      gem(-8,0,s)
      disk(-9,0,8,h)
      disk(-10,-2,4,ivory)
    }
    c.restore()
    c.strokeStyle=p;c.lineWidth=3.2;c.stroke(shell)
    c.strokeStyle=ivory+'90';c.lineWidth=1.25;c.stroke(shell)
    if(!['bead','wheel','loop','veil'].includes(anatomy)){
      for(const side of [-1,1])eye(56,side*20,anatomy==='lure'?14:11)
    }
    oval(11,-43,26,5.2,ivory+'a6',null,0,.12)
    oval(-34,-42,8,3.6,ivory+'90')
    c=old;if(cache.size>=48)cache.delete(cache.keys().next().value);cache.set(cacheKey,tile)
    return tile
  }

  function streak(x,y,x1,y1,x2,y2,w,edge,col){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x1,y1,x2,y2)
    solid(null,edge,w);solid(null,col,w*.42)
  }
  function blade(x,y,a,length,width,taper=0){
    c.save();c.translate(x,y);c.rotate(a)
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(length*.25,-width,length*.68,-width,length,taper)
    c.quadraticCurveTo(length*.5,width+taper*.46,0,0)
    solid(shine,p+'cc',2.4)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.46,-width*.1,length,taper)
    solid(null,h+'e0',1.9)
    if(unit>16){
      for(let i=1;i<=4;i++){
        c.beginPath();c.moveTo(length*.12,0);c.quadraticCurveTo(length*.34,i*width*.07,length*(.96-.11*i),taper*(1-.19*i)-width*.57);solid(null,ivory+'9a',1.35)
      }
    }
    c.restore()
  }
  // Propagate bend along the centreline. Fixed link lengths let the tail fold on sharply banked turns.
  function ribbon(x,y,angle,len,w,u,bend,kind,sign=1){
    let X=x,Y=y
    const steps=unit>15?10:7, chain=kind==='eel'
    const pts=[]
    for(let i=0;i<=steps;i++){
      const v=i/steps,a=angle+sin(u-v*5.6)*(.19+v*.34)+v*bend*.99*sign
      const r=w*(1-v*.88)
      pts.push([X,Y,a,r])
      X+=cos(a)*len/steps;Y+=sin(a)*len/steps
    }
    c.beginPath()
    for(let i=0;i<=steps;i++){const [x,y,a,r]=pts[i];c.lineTo(x-sin(a)*r,y+cos(a)*r)}
    for(let i=steps;i>=0;i--){const [x,y,a,r]=pts[i];c.lineTo(x+sin(a)*r,y-cos(a)*r)}
    c.closePath();solid(chain?d+'f3':p+'6a',p,chain?3:1.63)
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);solid(null,h+'dd',chain?4:1.38)
    for(let i=1;i<=steps;i++){
      const [x,y,a,r]=pts[i]
      if(chain){
        for(const s of [-1,1]){
          c.beginPath();c.moveTo(x,y)
          const b=a+.48*s;c.lineTo(x+cos(b)*r*1.83,y+sin(b)*r*1.83)
          solid(null,p,2.2)
        }
        disk(x,y,3.6,h)
      } else if(i===steps||kind==='bead'&&i%3===1){
        disk(x,y,kind==='bead'?7:3.2,h)
        disk(x-1,y-1,1.8,ivory)
      }
    }
    if(chain){
      const [x,y,a]=pts[steps]
      blade(x,y,a+.36,41,15);blade(x,y,a-.36,41,15)
    }
  }
  function animate(kind,count,f,u,turn,beat,bite){
    if(kind==='wheel'||kind==='bead'){
      c.save();c.rotate(f*(count%2?.31:-.21))
      for(let i=0;i<count;i++){
        c.rotate(tau/count)
        const phase=u+i*tau*2/count
        if(kind==='wheel')blade(56,0,.42+.22*sin(phase),58+18*(i%3)+7*sin(phase),count>10?12:24,12)
        else ribbon(50,0,.79,70+sin(phase)*20,10,phase,turn,kind)
      }
      c.restore()
      return
    }
    if(kind==='eel')ribbon(-56,0,PI,156,32,u,turn,kind)
    else if(!['loop','veil','whip'].includes(kind))ribbon(-42,0,PI,109,10,u,turn,'filament')
    for(const s of [-1,1]){
      c.save();c.scale(1,s)
      const bias=turn*s, power=(1-bias*.42)
      for(let i=0;i<count;i++){
        const q=(i+.5)/count, a=u-i*.66+.4*bias, wave=sin(a)
        switch(kind){
          case 'loop':{
            c.save();c.rotate(.5*PI+q*2.17-1.23+.064*wave)
            c.beginPath();c.moveTo(40,-10);const r=136+19*cos(u+q*3),w=68/count
            c.bezierCurveTo(r,-w*1.7,r+40,w,38,w*.8);solid(p+'26',h+'e3',2.8)
            disk(r*.86,w*.46,4.7,h);c.restore()
            break
          }
          case 'fin':blade(54-98*q,36,.41+q*2.29+power*.28*wave,(105+32*cos(q*3.4))*power,78/count+14,19*wave);break
          case 'blade':blade(85-q*182,31,.9+1.26*q+wave*.16+turn*s*.11,65+22*sin(q*PI*3)+wave*8,10+30/count,10);break
          case 'paddle':{
            const x=80-163*q,y=42
            const angle=1.29+.82*wave*power
            const l=x+cos(angle)*49,m=y+sin(angle)*49
            streak(x,y,x,m,l,m,13,p,ivory);blade(l,m,angle+.76+.44*cos(a),47,46/count+9,-8)
            break
          }
          case 'eel':blade(71-q*147,12,1.37+.82*q+.28*wave,44+15*cos(q*3.1),7+45/count,14);break
          case 'claw':{
            const x=72-111*q
            const angle=1.08+.53*q+.31*power*wave-.53*bite
            const ax=x+cos(angle)*82,ay=41+sin(angle)*82
            const elbow=angle-1.64+.25*cos(a-1.16)+.25*bite
            const bx=ax+64*cos(elbow),by=ay+64*sin(elbow)
            streak(x,34,x-9,76,ax,ay,19,d,h)
            streak(ax,ay,ax+14,by,bx,by,15,p,d)
            gem(ax,ay,11);gem(bx,by,9,p)
            const gap=max(.06,.48+.25*cos(a)-bite*.39)
            blade(bx,by,-.72+gap,61,22,-9);blade(bx,by,-.72-gap,48,18,4)
            break
          }
          case 'fork':{
            const x=42-126*q
            const a=.6+q*1.7+wave*.21,tx=x+cos(a)*79,ty=42+sin(a)*72
            streak(x,22,x,75,tx,ty,8,p,ivory)
            for(const j of [-1,1])blade(tx,ty,a+j*(.42+.23*wave),51,8,j*6)
            break
          }
          case 'lure':{
            const tx=108-q*137+19*cos(a),ty=121+23*sin(a+q*6)
            streak(4,40,-18+38*wave,ty*1.1,tx,ty,5,p,ivory)
            disk(tx,ty,35,gradient(tx,ty,35,h+'d2',h+'00'))
            gem(tx,ty,10+3.2*wave)
            break
          }
          case 'whip':
          case 'veil':{
            const spread=kind==='veil'?1.12:.87
            ribbon(-27,15+q*40,PI-spread*q,126+29*sin(q*5+f*.38)+23*(1-q),kind==='veil'?13:7,u-q*2.82,turn,kind,s)
            break
          }
        }
      }
      c.restore()
    }
  }
  const koreanNames=["이슬깃","현악새우","무지개장막가오리","민트해바퀴","안개비단잔","금이슬항아리","유리빛사마귀","사슴뿔오징어","청자고둥","은빛빗살띠","열매등말","환영눈","비단낫","세갈래화살","접힌달부채","이끼거울거북","황혼먹물오징어","바늘폭포","소용돌이고둥","연꽃불해파리","유황등","흑요석방패","붉은굴낫","눈잿바퀴","용암띠장어","검은물결관","잿빛주둥이상어","서리이빨룡","귤빛등무리","돌발조각배","진홍화살오징어","백금날개고둥","은수염바늘장어","불나비해파리","천눈등","황혼의 긴창","흰불꽃가시관","구릿빛똬리룡","호박왕잔","그늘이빨아귀","혜성등천룡"];
  specimens.forEach(([zh,en,ja,base,trait,light,ink,signal,outline,kind,count,mode],i)=>{
    const id=60+i, color='#'+light
    book[id]={name:[zh,en,ja,koreanNames[i]],base,trait,color,draw(ctx,r,t,opts={}){
      if(!(r>0))return
      c=ctx;p=color;d='#'+ink;h='#'+signal;unit=r
      const turn=max(-1,min(1,opts.turn||0)),speed=max(0,min(1,opts.speed||0)),bite=max(0,min(1,opts.bite||0)),hurt=max(0,min(1,opts.hurt||0))
      const seed=i*4.5+(opts.seed||0)*.324,f=t*(1.92+.17*(i%5))+seed
      const compression=kind==='veil'||kind==='bead'||kind==='loop'
      const live=window.PelagicMotion
      const u=live.phase(id,opts.phase??(f*(compression?1.22:1.83+.21*(i%4))+speed*.67))
      const beat=sin(f),squeeze=(compression?.091:.028)*sin(u-.57)*(.81+speed*.34)
      c.save()
      c.lineCap=c.lineJoin='round'
      c.scale(r*.01,r*.01)
      c.rotate((kind==='eel'?.11:.039)*sin(u)+turn*.094)
      shine=c.createLinearGradient(0,-27,0,27)
      shine.addColorStop(0,p+'dc');shine.addColorStop(.24,p+'83');shine.addColorStop(.64,d+'bd');shine.addColorStop(1,h+'cc')
      live.parts(c,id,r,f,u,opts,p,h,d)
      animate(kind,count,f,u,turn*.47+(opts.lag??turn)*.53,beat,bite)
      c.scale(1+squeeze+speed*.04+bite*.1,1-squeeze*.87-bite*.1)
      c.drawImage(body(i,outline,mode,kind),-176,-176,352,352)
      live.flesh(c,id,r,f,u,opts,p,h,d)
      if(opts.detail!==false&&r>=18){
        if(mode===7)live.gaze(c,-6,0,40,opts,f,h,true)
        if(!['bead','wheel','loop','veil'].includes(kind)){
          const blink=min(1,max(0,(cos(f*.65+1.9)-.989)/.011))
          for(const side of [-1,1]){
            const er=kind==='lure'?14:11
            live.gaze(c,56,20*side,er,opts,f,h,kind==='lure')
            if(blink>.01)oval(56,20*side,er*1.25*blink,er*1.25,d,p,1.4)
          }
        }
      }
      if(base>11 && base!==13 && base!==15){
        const mx=kind==='lure'?87:79,open=3+16*bite+2.4*cos(f)+8*(opts.charge||0)+12*(opts.lunge||0)
        oval(mx,0,13,open,deep,p,1.4)
        if(kind==='lure'||base===17){
          for(const a of [-1,1]){
            c.beginPath();c.moveTo(mx-3,a*(open+6));c.lineTo(mx+29,a*1.7);c.lineTo(mx+7,a*(open+11));solid(ivory,h,1)
          }
        }
      }
      if(opts.detail!==false&&unit>15) {
        if(kind==='eel'||kind==='claw'||kind==='blade'){
          const breath=(.5+.5*cos(f*1.31))
          for(let v=0;v<3;v++)for(const side of [-1,1]){
            const X=30-v*7,Y=side*(11+v*3)
            c.beginPath()
            c.moveTo(X,Y)
            c.quadraticCurveTo(X-10-breath*4,Y+13*side,X-6,Y+side*27)
            solid(null,deep+'8c',3.8+2*breath)
            solid(null,h+'bf',1.3)
          }
        }
        oval(-14+29*sin(f*.67),-37+6*cos(u*.81),9+3*sin(f),2.9,ivory+'cc',null,0,.3*sin(f))
        if(mode===7)disk(4+9*cos(f),10*sin(f),2.9,ivory)
      }
      if(hurt||bite){
        c.globalAlpha*=min(1,hurt+bite*.32)
        disk(0,0,109,gradient(0,0,109,ivory,ivory+'00'))
      }
      c.restore()
    }}
  })
})()
