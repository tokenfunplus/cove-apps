/* Wobble Club · Paper stadium
 * The simulation owns all positions. A snapshot is sufficient to redraw
 * both a live frame and the corresponding panel of The Wobble Post.
 */
(() => {
  'use strict'
  const TAU = 2 * Math.PI, {sin, cos, max, min, abs} = Math
  const navy = '#19274c', stock = '#fff1df', red = '#ee3530'
  const paint = ['#ffce24', '#8c9aff']
  const clamp = (n, low, high) => max(low, min(n, high))
  const frac = x => x - Math.floor(x)
  const cache = new Map()
  const sheet = (width, height) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas
  }

  function path(c, d, fill, ink, width = 3) {
    const p = typeof d === 'string' ? new Path2D(d) : d
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (ink) {
      c.strokeStyle = ink
      c.lineWidth = width
      c.stroke(p)
    }
  }
  function oval(c, x, y, w, h, fill, angle = 0, ink, width) {
    const p = new Path2D()
    p.ellipse(x, y, w, h, angle, 0, TAU)
    path(c,p,fill,ink,width)
  }
  function wash(c, top, end, ...colors) {
    const shade = c.createLinearGradient(0,top,0,end)
    colors.forEach((color,i) => shade.addColorStop(i/(colors.length-1), color))
    return shade
  }

  // Static artwork is baked at first use. Dithered fiber, rubbed-off wax
  // and a rough offset cut line are stable even on a paused close-up.
  function decal(id, x, y, w, h, artwork, edge = 6, density = 1, res = 1.35) {
    if (cache.has(id)) return cache.get(id)
    const pad = edge + 15
    const width = Math.ceil((w+2*pad)*res), height = Math.ceil((h+2*pad)*res)
    const ink = sheet(width,height)
    const b = ink.getContext('2d',{willReadFrequently:true})
    b.scale(res,res)
    b.translate(pad-x,pad-y)
    b.lineCap = b.lineJoin = 'round'
    let seed = 27182
    const random = () => ((seed = Math.imul(48271, seed) >>> 0) / 4294967296)
    artwork(b,random)
    const im = b.getImageData(0,0,width,height)
    const px = im.data
    const rib = new Float32Array(width + height + 4)
    for (let i=0; i<rib.length; ++i) rib[i] = random() * 28 - 14
    let k=0
    for (let row=0; row<height; ++row) {
      for (let col=0; col<width; ++col,k+=4) {
        if (!px[k+3]) continue
        const f = (random()*46 - 23 + rib[Math.floor(col + 0.8*row)] +
          (random() > .935 ? 75 : 0)) * density
        px[k]+=f
        px[k+1]+=f
        px[k+2]+=f*.93
      }
    }
    b.putImageData(im,0,0)
    const out = sheet(width,height)
    const g = out.getContext('2d')
    if (edge) {
      const trim = sheet(width,height), m = trim.getContext('2d')
      for(let i=0;i<16;i++) {
        const t = TAU * i/16, r = edge * res + random()
        m.drawImage(ink, Math.round(cos(t)*r), Math.round(sin(t)*r))
      }
      m.globalCompositeOperation = 'source-in'
      m.fillStyle = stock
      m.fillRect(0,0,width,height)
      g.shadowColor = 'rgba(78,34,37,.32)'
      g.shadowBlur = 6 * res
      g.shadowOffsetY = 6 * res
      g.drawImage(trim,0,0)
      g.shadowColor = 'transparent'
    }
    g.drawImage(ink,0,0)
    const result = {out, x:x-pad,y:y-pad,w:width/res,h:height/res}
    cache.set(id,result)
    return result
  }
  function stamp(c, asset, x, y, angle=0, sx=1, sy=sx) {
    c.save()
    c.translate(x,y)
    if (angle) c.rotate(angle)
    if (sx!==1 || sy!==1) c.scale(sx,sy)
    c.drawImage(asset.out, asset.x,asset.y,asset.w,asset.h)
    c.restore()
  }

  function strawberry(c) {
    path(c,'M-24 -3 Q-21 -26 -3 -25 Q16 -27 25 -10 Q29 14 0 34 Q-21 26 -24 -3Z',wash(c,-25,35,'#ff5950','#fb181c','#db272b'),'#bb252a',2)
    path(c,'M-22 -3 Q-13 -27 -4 -17 Q-10 -8 -17 8Z','#ff9890')
    path(c,'M-3 -20 Q-21 -22 -22 -28 Q-15 -30 -5 -29 Q-11 -38 -6 -39 Q0 -37 3 -31 Q18 -41 16 -31 L11 -27 Q24 -29 23 -20 L6 -22 Q8 -15 4 -13Z','#759022','#6c801b',1.5)
    path(c,'M-1 -24 L3 -37',null,'#59671a',4)
    for (let y=0;y<4;y++) {
      for(let j=0;j<5-y;j++) {
        const x=(j-(4-y)/2)*9
        oval(c,x,-10+y*11+(j%2)*4,1.4,2.2,'#fff7b5',-x*.027)
      }
    }
    oval(c,-16,-9,3.8,2.4,stock,-.8)
    oval(c,-17,-2,1.5,2.7,stock,.5)
  }
  const berry = () => decal('berry',-31,-45,62,85,strawberry,5,1.25)
  const cherry = () => decal('cherry',-35,-97,96,130,c=>{
    path(c,'M-4 -23 Q-29 -34 -30 -3 C-31 27 -7 31 5 27 C37 25 40 -23 17 -26 Q8 -28 -4 -23Z',wash(c,-23,29,'#ff3a2e','#f2000a','#bf1222'),'#bc141a',2.4)
    path(c,'M-1 -18 Q18 -65 52 -59 L50 -54 M-9 -19 Q-4 -12 9 -18',null,'#82151c',5.4)
    path(c,'M4 -25 Q20 -53 44 -58',null,'#e64d46',1.7)
    oval(c,-15,-13,6.5,3.6,'#fff9e6',-.6)
    oval(c,-20,-4,2.2,2.2,stock)
    path(c,'M13 20 Q26 16 26 -3',null,'#fe4b40',4)
  },6,1.1)

  function sponge(c,rand) {
    const d='M-157 -5 L-151 -144 Q-145 -158 -110 -154 L123 -157 Q152 -156 153 -141 L158 -7 Q152 0 141 -1 L-149 1 Q-161 0 -157 -5Z'
    path(c,d,wash(c,-157,0,'#f7ad33','#ffde75','#ef9f23','#ffde64','#f9b541'),'#b7521d',4)
    c.save()
    c.clip(new Path2D(d))
    for(let i=0;i<2300;i++) {
      const x=rand()*320-160, y=-rand()*160
      c.fillStyle = i%3 ? '#fff4a766' : '#ae591263'
      c.fillRect(x,y,rand()*4+1,rand()*3+.5)
    }
    for(let i=0;i<620;i++) {
      const x=rand()*316-158, y=-rand()*153
      const r=.75+rand()*2.3
      oval(c,x,y,r*1.3,r,'#bb5a1377',rand())
      oval(c,x+1,y+1,r,r*.75,'#fff9bca8',rand())
    }
    for(let layer=0;layer<3;layer++) {
      const y=layer * -52-6
      c.beginPath()
      c.moveTo(-155,y)
      for(let x=-155;x<155;x+=9) c.lineTo(x,y+rand()*4-3)
      c.strokeStyle = '#d16e1866'
      c.lineWidth=4
      c.stroke()
    }
    c.restore()
    // Strawberry cross sections interrupt the cream seams.
    for(const [row,centers] of [[-29,[-109,81]],[-88,[-56,81]]]) {
      c.save()
      c.translate(0,row)
      const cream = new Path2D()
      cream.moveTo(-155,11)
      cream.bezierCurveTo(-184,9,-163,-14,-142,-15)
      for(let x=-142; x<131;x+=38) cream.quadraticCurveTo(x+18,-24-rand()*6,x+38,-15+rand()*4)
      cream.bezierCurveTo(161,-14,176,5,150,12)
      for(let x=150;x>-140;x-=32) cream.quadraticCurveTo(x-16,19+rand()*5,x-32,8+rand()*4)
      cream.closePath()
      path(c,cream,wash(c,-21,19,'#fffdf4','#fff3e5','#ffb89d'),'#de8865',2)
      c.save()
      c.clip(cream)
      for(let n=0;n<75;n++) {
        const x=rand()*300-150,y=rand()*26-10
        oval(c,x,y,2,6+rand()*6,n%3?'#fffdf0b0':'#efaf962e',.75)
      }
      c.restore()
      for(const x of centers) {
        c.save()
        c.translate(x,10)
        c.rotate(rand()*.22-.11)
        path(c,'M-26 0 C-24 -26 -10 -31 1 -30 Q20 -29 26 -1 Z','#ff7871','#d92929',3.5)
        path(c,'M-15 -1 Q-8 -25 0 -22 Q10 -25 17 -1 Z','#ffb7a2')
        path(c,'M-4 -2 L0 -17 L4 -2 Z','#ffe7c3')
        c.restore()
      }
      c.restore()
    }
    path(c,'M-168 -136 Q-179 -155 -144 -177 Q-124 -188 -91 -183 Q-71 -191 -44 -183 Q52 -210 102 -184 Q139 -183 146 -171 Q178 -147 154 -133 Q136 -128 124 -137 Q106 -123 81 -132 Q68 -114 25 -125 Q-8 -109 -37 -131 Q-84 -118 -94 -132 Q-116 -124 -139 -136 Q-157 -123 -168 -136Z',wash(c,-184,-126,'#fffef2','#ffefd9','#ffc2b3'),'#d97d68',2.5)
    for(const x of [-145,-96,95,142]) {
      c.save()
      c.translate(x,-163)
      path(c,'M-10 18 Q-15 3 4 -10 L15 -15 M-18 5 L-12 -3',null,'#fffdf3',5)
      c.restore()
    }
  }
  const layers = () => decal('layers',-182,-205,364,211,sponge,6,1.25)
  const swirl = () => decal('swirl',-84,-45,168,93,c=>{
    path(c,'M-76 19 C-78 -11 -43 -34 -18 -30 Q21 -45 50 -26 Q84 -14 72 19 Q65 40 25 33 Q0 49 -32 38 Q-69 41 -76 19Z',wash(c,-37,41,'#fffef6','#fff7e8','#ffd0c9'),'#f2a893',1.7)
    for(let i=-70;i<34;i+=24) {
      c.save()
      c.translate(i,6)
      path(c,'M6 12 Q24 7 33 -24',null,'#f7c1ac',4)
      path(c,'M5 17 Q25 9 37 -22',null,'#fffaf0',8)
      c.restore()
    }
  },1,.75)
  const plank = () => decal('plank',-285,-17,570,36,c=>{
    path(c,'M-271 -12 Q-285 -9 -279 6 Q-276 13 -260 13 L272 12 Q286 3 273 -11 L94 -12 L-90 -11Z',wash(c,-12,13,'#ffbd7d','#fdc285','#d88144','#834328'),'#632d1a',3.5)
    path(c,'M-238 -7 L-87 -6 M-134 -4 L109 -7 L239 -4',null,'#ffe9b0',2)
    path(c,'M-252 4 L-146 7 Q-114 1 -77 4 L267 3 M-52 -1 L98 0 M100 9 L228 7',null,'#88401a99',2)
  },6,1.25)
  const marks = () => decal('marks',-8,-12,82,90,c=>{
    path(c,'M1 13 Q29 4 54 57 M17 -3 Q49 0 69 46',null,'#382724',5.5)
  },4,1.05)
  const spark = () => decal('spark',-11,-11,85,89,c=>{
    path(c,'M5 49 L41 59 L43 66 L0 61Z M21 16 L31 9 L55 49 L48 55Z M52 0 L65 0 L67 42 L60 42Z','#ffca12','#cf7319',1.5)
  },3,1.55)
  const blob = () => decal('blob',-47,-12,94,30,c=>{
    path(c,'M-40 2 Q-26 -3 -10 -4 Q-6 -19 8 -4 Q33 -7 41 2 Q25 7 7 4 Q-29 16 -40 2Z','#fff1df','#f0ab84',1.7)
  },2)
  function dessert(c,state,t) {
    const b=state.board, k=state.cake
    stamp(c,plank(),b.x,b.y,b.angle,(b.w+50)/560,1)
    c.save()
    c.translate(b.x,b.y)
    c.rotate(b.angle)
    const onBoard=k.stage==='whole'||k.stage==='squashed'
    if (!onBoard || abs(k.offset)>45) {
      stamp(c,blob(),0,-15,0,onBoard?1.42:.88,1)
      stamp(c,blob(),k.offset>0?60:-60,-16,0,.34,.5)
    }
    if (onBoard) oval(c,k.offset,-12,158,9,'#681b1859')
    if (!onBoard && k.cherry && k.cherryX==null) stamp(c,cherry(),0,-39,-.3,.91)
    c.restore()
    if (k.stage==='lost'||k.stage==='head') return
    c.save()
    // The simulation rotates around the base. Compress the upside-down
    // sponge into a small patch of icing as it meets a player's head.
    const flight=k.flight||0
    const impact=clamp((flight-.81)/.19,0,1)
    const fold=max(0,-cos(k.angle))*flight
    c.translate(k.x,k.y-fold*(140-120*impact))
    c.rotate(k.angle)
    const skew=clamp(k.wobble,-.28,.28)
    c.transform(1,0,-Math.tan(skew),1,0,0)
    c.scale(1+.1*k.squash-.36*impact,(1-.34*k.squash)*(1-.73*impact))
    stamp(c,layers(),0,0)
    if (k.berries>0) stamp(c,berry(),98,-186,.59,1.01)
    if (k.berries>2) stamp(c,berry(),-71,-205,-.44,.79)
    if (k.berries>1) stamp(c,berry(),-109,-183,-.21,.93)
    stamp(c,swirl(),0,-164,-.04)
    if (onBoard) stamp(c,cherry(),12,-218,.18*sin(t*6)+skew*2)
    if (onBoard && (k.warning || abs(skew)>.065)) {
      const spin=sin(t*18)*.1
      stamp(c,marks(),175,-178,spin,.81)
      stamp(c,marks(),-183,-200,-spin,-.85,.85)
      stamp(c,spark(),k.offset<0||state.demo?-143:60,-305,spin,1)
    }
    c.restore()
    if (impact>.25) {
      for (let n=0;n<7;n++) {
        const a=Math.PI+(n+.5)*Math.PI/7
        const d=(100+42*sin(n*4))*impact
        stamp(c,blob(),k.x+d*cos(a),k.y-8+d*sin(a),a,.4,.92)
      }
    }
  }

  // Flat paper cup with clipped moving liquid. Keep the small slosh readable
  // and preserve the tapioca at the bottom even after a large spill.
  const vessel = 'M-61 -82 L-46 67 Q-45 81 0 82 Q44 82 47 65 L61 -82Z'
  const cup = i => decal('cup'+i,-80,-157,160,250,c=>{
    c.save()
    c.translate(5,-81)
    c.rotate(.19)
    path(c,'M-10 -61 L9 -61 L9 55 L-10 54Z',paint[i],navy,4)
    for (let y=-55; y<14; y+=18) path(c,'M-6 '+y+' L6 '+(y+5),null,stock,5)
    c.restore()
    path(c,vessel,wash(c,-82,82,'#f4feff','#bedcdd','#fff6e9'),navy,4)
    path(c,'M-66 -95 Q1 -104 66 -95 Q73 -82 66 -75 Q0 -72 -66 -75 Q-72 -82 -66 -95Z',paint[i],navy,4)
    path(c,'M-55 -89 L1 -92 M19 -92 L40 -91',null,'#fff9e8d8',4)
  },6,1.2)
  function milkTea(c,p,i) {
    const amount = clamp(p.tea,0,1)
    c.save()
    c.translate(p.hand.x,p.hand.y)
    if (p.s>1) c.scale(1.15,1.15)
    else if(p.s<.7)c.scale(.8,.8)
    c.rotate(-p.slosh*.28)
    stamp(c,cup(i),0,0)
    c.save()
    c.clip(new Path2D(vessel))
    const h=75-amount*141, rise=amount>0?-Math.tan(clamp(p.slosh,-.78,.78))*60:0
    const surface = new Path2D()
    surface.moveTo(-65,h-rise)
    surface.bezierCurveTo(-30,h+rise*.3,30,h-rise*.3,65,h+rise)
    surface.lineTo(65,96); surface.lineTo(-65,96); surface.closePath()
    path(c,surface,wash(c,-80,80,'#f9c17b','#e79a4f','#af5723'),'#fff7d8',10)
    if (amount>0) {
      for (let n=0;n<Math.ceil(amount*12);n++) {
        const a=n*1.24
        const x=(n%4-1.5)*21+4*sin(a+p.slosh)
        const y=70-Math.floor(n/4)*19+sin(a)*2
        oval(c,x,y,10,9,'#492838',a,'#392239',1.5)
        oval(c,x-3,y-4,2.5,2,'#ffc890',a)
      }
    }
    path(c,'M-44 -61 L-39 -14 M-36 -5 L-35 3 M41 -22 L34 29',null,'#ffffffa8',7)
    c.restore()
    path(c,vessel,null,navy,4)
    if (amount && abs(p.slosh)>.24) stamp(c,marks(),64,-100,-.16,.65)
    else if (p.crouch>.73 && amount>.06) {
      path(c,'M62 -132 Q65 -109 77 -107 Q65 -105 62 -84 Q58 -103 45 -107 Q59 -111 62 -132Z','#ffe04a',stock,4)
    }
    c.restore()
  }
  const teaDrop = () => decal('drop',-20,-27,40,54,c=>{
    path(c,'M0 -25 Q-18 0 -15 10 Q-10 23 3 20 Q31 13 0 -25Z','#efac66','#8a411e',3)
    oval(c,-6,5,2,6,stock,.25)
  },3)
  const puff = () => decal('puff',-67,-60,134,73,c=>{
    path(c,'M45 -3 C33 5 -14 0 -27 0 Q-56 7 -54 -13 Q-58 -24 -43 -27 Q-43 -48 -27 -42 Q-9 -63 8 -35 Q30 -43 35 -23 Q64 -18 45 -3Z','#ffe6cc','#603736',3)
    path(c,'M-35 -27 Q-16 -39 -15 -17 M-8 -15 Q4 -28 19 -16 M-24 -7 L-19 -6',null,'#fff6eb',5)
  },5,1.3)
  const dash = () => decal('dash',-10,-32,103,65,c=>{
    path(c,'M4 -5 L74 -18 M23 15 L60 8',null,'#462b36',5)
  },4)
  function athlete(c,p,i,a,s) {
    const carrying = s.event==='cake'||s.event==='sofa', z=p.s
    const tuck=s.lanes&&s.features?clamp((p.lift-52)/123,0,1):0
    if (p.run>.45 && s.event!=='hotpot' && tuck<.59) {
      const f = frac(p.phase/Math.PI)
      c.save()
      c.globalAlpha=1-f*f
      stamp(c,puff(),p.x-z*(110+f*82),p.y-z*7,0,z*(.55+.58*f))
      c.restore()
      if (i===0||!carrying) stamp(c,dash(),p.x-z*205,p.y-z*90-p.lift,-.01,z*.76)
    }
    if (s.event==='tea') milkTea(c,p,i)
    if (s.event==='metro' && venues) {
      p=venues.grip(p,a)
      venues.pass(c,p)
    }
    if(s.event==='runway')p={...p,heels:s.demo?1.13:.82+.77*p.progress}
    if(tuck)p={...p,tuck,s:z*(1-(i?.16:.07)*tuck)}
    Artists.paint(c,a,p)
    if (p.crouch>.6) stamp(c,marks(),p.x+z*142,p.y-z*95,.29,z*.46)
  }
  function marker(c,p,i,a,s) {
    const z=p.s, isCake=s.event==='cake'
    const top = p.y-p.lift-(Artists.height(a)+(s.event==='runway'?48:0)-p.crouch*42)*z
    c.save()
    // Swing the pointer out of the way on the trampoline and on high mats.
    const limit=(!s.lanes&&!i?160:116)+126*z
    const push=clamp((limit-top+47*z)/(65*z),0,1)
    const avoid=isCake&&s.cake.stage==='flying'&&s.cake.target===i
    const side=(i?1:-1)*(avoid?1:push*push*(3-2*push))
    const room=a.type==='bean'&&!avoid?116:178
    if(s.lanes) {
      c.translate(p.x-142,max(190,p.y-p.lift-111))
      c.scale(.84,.84)
      c.rotate(-.47)
    } else {
      c.translate(p.x+room*z*side, max(limit,top-z*12))
      c.scale(z,z)
      c.rotate((i?.102:-.08)+.45*side)
    }
    stamp(c,tag(i),0,0)
    c.font='52px Varsity, Impact, sans-serif'
    c.textAlign='center'
    c.fillStyle=navy
    c.fillText(i===0?'P1':'P2',-1,-50,73)
    c.restore()
  }
  const tag = i => decal('tag'+i,-48,-116,96,117,c=>{
    path(c,'M-45 -104 L-26 -111 L39 -106 L45 -51 L39 -38 L14 -34 L-1 2 L-16 -36 L-43 -40Z',paint[i])
  },6,1.12)
  const shade = () => decal('shadow',-165,-15,330,38,c=>{
    c.scale(1,.092)
    const g=c.createRadialGradient(0,0,0,0,0,160)
    g.addColorStop(0,'#44132fa1')
    g.addColorStop(.72,'#661c315d')
    g.addColorStop(1,'#882e3100')
    c.fillStyle=g
    c.fillRect(-160,-160,320,320)
  },0,.56)


  // A soft gym mat is wider at the near edge. The straps pass over both
  // the lighter top fabric and the stitched green side panels.
  const mat = () => decal('mat',-90,-140,1390,191,(c,rand)=>{
    path(c,'M-63 -118 L1142 -133 Q1152 -133 1165 -124 L1271 -62 Q1282 -56 1280 -48 L1269 19 Q1267 33 1250 32 L69 45 Q43 45 30 36 L-76 -37 Q-85 -45 -82 -55 L-73 -109 Z',wash(c,-120,44,'#73ab8c','#4e9880','#337469'),'#487160',3)
    path(c,'M-63 -118 L1146 -132 Q1164 -132 1174 -123 L1274 -63 Q1286 -52 1269 -48 Q754 -35 63 -32 Q45 -31 33 -41 L-69 -104 Q-80 -113 -63 -118Z',wash(c,-135,-30,'#bbe7ca','#9ddabc','#69bba5'),'#d7e1be',2.4)
    path(c,'M-72 -108 Q-79 -67 -78 -47 L32 35 Q44 27 48 -34Z','#337763a0')
    path(c,'M-40 -120 L-10 -120 L136 -32 L122 43 L89 44 L101 -29Z M1040 -131 L1073 -131 L1215 -50 L1205 32 L1170 33 L1183 -48Z','#f1c88d','#bd9451',1.5)
    path(c,'M101 -29 L136 -31 L123 42 L89 43Z M1183 -48 L1215 -49 L1205 32 L1170 33Z','#e29b6f')
    path(c,'M48 -24 L1254 -42 M42 39 L1258 26',null,'#26594591',2.6)
    c.setLineDash([7,4])
    path(c,'M-69 -103 L44 -32 L1260 -47 M48 -31 L34 25 M57 -18 L1256 -35',null,'#ffdba6',2.4)
    c.setLineDash([])
    for(let n=0;n<950;n++) {
      c.fillStyle=n%2?'#fff8ce45':'#2e5c6133'
      c.fillRect(rand()*1180,(n%2?-24:-34)-rand()*71,rand()*12+3,rand()*3+.7)
    }
  },0,1.24)
  const spring = () => decal('spring',-51,-77,505,120,c=>{
    path(c,'M-29 -44 L351 -61 L440 4 L390 32 L22 37 L-42 -8Z','#c35228','#833316',4)
    path(c,'M-33 -66 L357 -73 L446 -16 L422 30 L34 35 L-41 -18Z','#f3bc36','#8f401f',4)
    path(c,'M32 0 L442 -15 L419 31 L32 34Z','#ee5941')
    path(c,'M-34 -66 L359 -72 L445 -17 L36 -7Z','#ffdf63','#ffefb7',3)
    for(let i=0;i<4;i++) {
      c.save()
      c.translate(i*85,-2*i)
      path(c,'M15 -17 L43 -57 L67 -58 L127 -19 L97 -18 L63 -41 L45 -18Z',red)
      path(c,'M66 26 L83 2 L107 1 L89 26Z',stock)
      c.restore()
    }
    path(c,'M36 -2 L428 -10',null,'#81251a',3)
  },4,1.25)
  function hurdles(c,list) {
    for(const o of list) {
      if(o.x>1690||o.x+o.w < -90) continue
      const soft=o.type==='mat'
      stamp(c,shade(),o.x+o.w/2,o.y+18,0,(o.w+370)/300,3)
      stamp(c,soft?mat():spring(),o.x,o.y,0,o.w/(soft?1220:400),o.h/(soft?100:43))
    }
  }
  const arrows = () => decal('arrows',-3,-2,142,47,c=>{
    path(c,'M0 0 L32 0 L71 20 L32 40 L0 40 L38 20Z M63 0 L95 0 L134 20 L95 40 L63 40 L101 20Z',stock)
  },0,1.7)
  function gym(c,s,bg,reduced) {
    const soloLane=s.event==='cake'||s.demo
    const drift=reduced?0:s.scroll||0
    const edge=s.lanes?403:545
    if (bg && bg.width) {
      const left=-(s.demo?0:drift*.022)
      const width=s.demo?1600:1790
      if (soloLane) c.drawImage(bg,left,0,width,900)
      else {
        const y0=Math.round(bg.height*.7)
        c.drawImage(bg,0,0,bg.width,y0,left,0,width,edge)
        c.drawImage(bg,0,y0,bg.width,bg.height-y0,left,edge-1,width,901-edge)
      }
    } else {
      c.fillStyle='#f9dbab'
      c.fillRect(0,0,1600,900)
      c.fillStyle='#fc8347'
      c.fillRect(0,soloLane?630:edge,1600,900)
    }
    if(s.lanes) {
      path(c,'M0 538 L1600 538',null,'#fff4d19c',7)
      path(c,'M0 544 L1600 544',null,'#9e452744',2)
    }
    if (reduced) return
    c.save()
    c.globalAlpha=.51
    // Moving foreground ticks are tied to actual distance, including replays.
    for(let x=70-drift%540;x<1940;x+=540) {
      c.fillStyle=stock
      if(s.lanes) {
        for(const y of [470,780]) {
          c.fillRect(x+7,y+26,10,21)
          stamp(c,arrows(),x-272,y-18,0,.54)
        }
        continue
      }
      c.fillRect(x+7,soloLane?697:640,10,21)
      c.fillRect(x-45,soloLane?803:772,12,21)
      if (!s.demo) stamp(c,arrows(),x-272,soloLane?745:711,0,.56)
    }
    c.restore()
  }

  const flag = () => decal('flag',-16,-322,198,339,c=>{
    path(c,'M-4 0 L-6 -310 L6 -310 L7 0Z',navy)
    oval(c,0,-310,8,9,navy)
    const box = (i,j) => [i*27, -290+j*24 - 8*sin(i*1.11)]
    for(let i=0;i<6;i++) for(let j=0;j<4;j++) {
      const d=new Path2D()
      d.moveTo(...box(i,j)); d.lineTo(...box(i+1,j))
      d.lineTo(...box(i+1,j+1)); d.lineTo(...box(i,j+1)); d.closePath()
      const color=(i+j)%2===0?navy:stock
      path(c,d,color,color,1.4)
    }
    oval(c,0,2,15,10,navy)
  },6,1.1)
  function finishLine(c,s,t) {
    if (s.finishX>2350) return
    const coop=s.event==='cake'||s.event==='sofa'
    const y=coop?639:s.lanes?403:552
    const tilt=coop?.96:s.lanes?0:450/144
    const start=s.finishX+((coop?755:760)-y)*tilt
    c.save()
    c.translate(start,y)
    if(coop)stamp(c,flag(),449,56,.15+.018*sin(t*7),.73)
    else if(s.lanes)stamp(c,flag(),205,0,.11+.02*sin(t*7),.71)
    else stamp(c,flag(),0,0,.025*sin(t*7))
    c.transform(1,0,-tilt,1,0,0)
    c.fillStyle=stock
    c.fillRect(-42,0,84,900-y)
    c.fillStyle=navy
    const unit=coop?26:s.lanes?24:14
    for(let i=0;i<26;i++) c.fillRect(-36+(i%2)*36,i*unit,36,unit+.25)
    c.restore()
  }
  // Two free ends of the broken ribbon curl away from the delivery tray.
  const ribbon = () => decal('ribbon',-22,-61,800,171,c=>{
    path(c,'M-12 -11 C191 48 193 -55 344 -28 S572 59 753 -34 L713 12 L752 29 C568 107 462 34 340 14 S137 83 -12 36Z',
      wash(c,-42,68,'#f94735','#e71c2d','#fb4c30'),'#c01f29',2)
    path(c,'M-12 -4 C191 55 193 -48 344 -21 S572 66 735 -18 M-12 28 C137 75 226 -14 340 6 S568 99 732 26',
      null,'#ffae87',3)
  },6,1.15)
  const colors=[...paint,red,stock,'#39bd93','#ff8bb4']
  function confetti(c,t) {
    for(let i=0;i<63;i++) {
      const f=frac(.723*i+t*(.3+.08*cos(i))), r=i*2+t*4
      const x=800+(i%2?1:-1)*(230+abs(sin(i*7.62))*545)+44*sin(r)
      const y=f*922-30
      c.save()
      c.translate(x,y)
      c.rotate(r)
      c.fillStyle=colors[i%colors.length]
      c.fillRect(-7,-5,16,4+abs(sin(r))*6)
      c.restore()
    }
  }

  const showdown = () => decal('versus',-166,-182,330,362,c=>{
    path(c,'M2 -158 L111 -179 L26 -43 L107 -51 L-75 168 L-31 48 L-108 78Z',
      wash(c,-168,154,'#ffcf17','#ffdf39','#ffb712'),'#e66716',5)
    path(c,'M26 -28 L78 -41 M17 -142 L69 -151 M-62 43 L-57 27 M-41 85 L-21 55',null,'#fff7c1',7)
    // Hand-lettered to keep the title artwork independent of font loading.
    const letters='M-97 -66 L-57 -66 L-63 9 L-31 -68 L10 -70 L-56 52 L-95 52 Z M111 -42 C116 -65 94 -79 70 -77 C43 -77 24 -61 14 -40 C7 -20 17 -8 39 2 Q65 14 45 22 Q29 27 35 5 L-1 6 Q-14 56 40 50 Q88 46 91 4 Q92 -15 66 -24 Q51 -32 56 -40 Q68 -54 75 -45 L74 -32 L110 -34 Z'
    c.save()
    c.translate(1,8)
    path(c,letters,red,stock,16)
    path(c,letters,red)
    c.restore()
    path(c,letters,navy,stock,7)
    path(c,'M-156 -76 L-119 -52 M-146 -27 L-121 -24 M-161 28 L-122 6 M125 -24 L151 -37 M121 8 L154 17 M112 32 L138 60',null,navy,9)
  },6,1.2)

  const venues=window.WobbleVenues?.({path,oval,wash,decal,stamp,shade,marks,spark,clamp,frac,navy,stock,red})
  function draw(c,s,team,options={}) {
    const t=options.reduced?0:(s.time||0)*(s.demo?Math.PI/3:1)
    c.save()
    c.beginPath()
    c.rect(0,0,1600,900)
    c.clip()
    c.lineJoin=c.lineCap='round'
    // The far jump lane sits a little closer to camera. Leave room above
    // the crossbar for a tall athlete's ears and the progress ticker.
    if(s.lanes&&s.event==='jump') {
      s={...s,players:[s.players[0],{...s.players[1],y:s.players[1].y+25}]}
    }
    const special=venues?.background(c,s,t,options)
    if(!special)gym(c,s,options.bg,options.reduced)
    if(!['metro','jump','hotpot'].includes(s.event))finishLine(c,s,t)
    hurdles(c,s.obstacles||[])
    venues?.course(c,s,t,options)
    for(const p of s.players) {
      stamp(c,shade(),p.x+27,p.y,0,p.s*1.39,p.s)
    }
    if(s.event==='cake') {
      const k=s.cake
      dessert(c,s,t)
      if (k.cherry && k.cherryX!=null && k.stage!=='whole' && k.stage!=='squashed') {
        stamp(c,cherry(),k.cherryX,k.cherryY-26,-.3+.23*sin(t*6),.94)
      }
    } else if (s.demo && !special) {
      stamp(c,showdown(),800,475+6*sin(t*6),-.11+.038*cos(t*6),.87+.025*sin(t*12))
    }
    for(let i=1;i>=0;i--) athlete(c,s.players[i],i,team[i],s)
    venues?.effects(c,s,t,options)
    for(const part of s.debris||[]) {
      if(!['drop','cherry','berry'].includes(part.type))continue
      const small=part.type==='drop'?teaDrop():part.type==='cherry'?cherry():berry()
      stamp(c,small,part.x,part.y,part.angle,part.s)
    }
    if (s.done && s.event==='cake') {
      stamp(c,ribbon(),0,615,.01,1,.89)
      stamp(c,ribbon(),1600,619,-.015,-1,.9)
    }
    if (!options.reduced && (s.done || s.players.some(p=>p.finish>0))) confetti(c,t)
    if (options.labels) {
      for(let i=0;i<2;i++) marker(c,s.players[i],i,team[i],s)
    }
    c.restore()
  }
  function demo(team,time=0,event='cake') {
    const phase=TAU*time/4, run=phase*4+1.35, coop=event==='cake'||event==='sofa'
    const angle=-.19-.075*cos(phase*2), bx=774, by=550+sin(phase*4)*10
    const players=team.map((a,i)=>{
      const p=run-i*.34, lift=(1-cos(2*p))*(i?7:4)
      const x=coop?(i?1185:365):(i?1185:390)-(event==='tea'?66:0)
      const y=coop&&i?699:729
      const s=coop?1:1.09
      const reach=(i?1:-1)*255
      let hand=coop?{x:bx+reach*cos(angle),y:by+reach*sin(angle)}:null
      if(event==='tea') hand={x:x+194,y:y-(159+a.leg*65)*s-lift}
      return {x,y,s,hand,lift,run:1,phase:p,lean:(i?-.02:.17)+.04*sin(p),
        tea:.89,slosh:.32*sin(p),crouch:0,cream:false,progress:0,finish:0}
    })
    const board={x:bx,y:by,w:510,angle}
    const cake={x:bx+12*sin(angle),y:by-12*cos(angle),angle,
      wobble:.046*sin(phase*2),squash:.1,offset:0,stage:'whole',
      warning:true,cherry:true,berries:3}
    const obstacles=event==='cake'?[{type:'mat',x:1168,y:755,w:1220,h:68}]:[]
    const debris=event==='cake'?[{type:'berry',x:548+12*sin(phase*2),y:537+30*sin(phase*2),angle:.57+.22*sin(phase*2),s:.94}]:[]
    const snapshot={event,players,cake,board,obstacles,debris,progress:0,time:4*frac(time/4),
      scroll:540*frac(time/4),done:false,finishX:5000,demo:true}
    venues?.preview(snapshot,phase)
    return snapshot
  }
  window.Scene={draw,demo}
})()
