'use strict'
// The room is painted in the same 1672 x 941 units as the five windows.
const room=(()=>{
 const {PI,sin,cos,exp,sqrt}=Math,TWO=PI*2
 const seconds=()=>performance.now()/1000
 const landmark=[[1152,247],[1354,324],[1202,264],[1134,267],[623,285]]
 const hanging=[1277,1180,1210,970,1234]
 const chain=[[110,433,88],[149,461,69],[251,584,56],[225,270,98],[103,448,85]]
 const cup=[[216,579,41],[190,588,43],[129,655,36],[170,561,47],[173,591,46]]
 const paper=[[1519,832],[1512,807],[1519,849],[1496,830],[1508,829]]
 const motifs=['spring','summer','autumn','winter']
 const inks=[['#ffd3e2','#b7406c','#ff936e'],['#b8e6dd','#147783','#57b5b5'],['#ffeeae','#c54828','#d98838'],['#e8f5fa','#365583','#91adcb']]
 const weather=()=>{
  if(['rain','mist','clear','snow'].includes(S.weather))return S.weather
  return S.rain>0||scene()===2?'rain':'clear'
 }
 let month=new Date().getMonth()
 const season=()=>motifs.includes(S.season)?motifs.indexOf(S.season):Math.floor((month+10)%12/3)
 const random=Array.from({length:398},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
 const nonmoving=()=>reduced.matches||!S.motion
 const levels={rain:0,mist:0,snow:0}
 let j=-1,clip,config,photo,ink=-1,airTime=0,glass,ribbon,post,atlas,clouds,softMask,layer,petCount=0
 let tapped={},launched=-30
 const recent=(what,t)=>Math.max(0,t-(tapped[what]??-300))
 const ring=(notes,d=.14,amp=.072)=>notes.forEach((v,n)=>air.bell(v,n*d,1.04,amp))
 const fade=(q,d)=>q>=d||q<0?0:sin(q*PI/d)
 function ellipse(c,x,y,r,h,color,a=1,rot=0){
  c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,rot,0,TWO);c.fill()
 }
 function path(c,d,fill,line,w=1){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
 }
 function tint(c,x,y,x2,y2,...colors){
  const v=c.createLinearGradient(x,y,x2,y2);colors.forEach((key,i)=>v.addColorStop(i/(colors.length-1),key));return v
 }
 function sprite(w,h,draw,scale=2){
  const cv=document.createElement('canvas');cv.width=w*scale;cv.height=h*scale
  const c=cv.getContext('2d');c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';draw(c);return cv
 }
 function stamp(c,x,y,size,rotation,color){
  c.save();c.translate(x,y);c.rotate(rotation);c.scale(size,size)
  if(ink===0){
   for(let i=0;i<5;i++){c.rotate(TWO/5);path(c,'M0,0 Q-8,-9 -2,-12 L0,-10 L2,-12 Q8,-9 0,0',color)}
   ellipse(c,0,0,2.7,2.7,'#e9aa47')
  }else if(ink===1){
   for(let dy=0;dy<12;dy+=5){path(c,'M-11,-3 Q-6,-9 0,-3 T11,-3',null,color,2.5);c.translate(0,5)}
  }else if(ink===2){
   path(c,'M0,12 L0,4 -10,6 -6,2 -13,-5 -5,-3 -7,-10 -2,-6 0,-15 3,-6 7,-10 5,-3 13,-5 6,2 10,6 1,4 1,12Z',color)
  }else{
   for(let i=0;i<6;i++){c.rotate(PI/3);path(c,'M0,0V-12 M-3,-9 L0,-6 L3,-9',null,color,1.8)}
  }
  c.restore()
 }
 function buildChime(){
  const [light,deep,accent]=inks[ink]
  // Edo wind bell with a painted seasonal motif, a brass clapper and a folded paper strip.
  glass=sprite(98,106,c=>{
   c.translate(49,16)
   const bowl='M-35,54 C-47,24 -29,-3 0,-3 C29,-3 47,24 35,54 C25,48 -25,48 -35,54Z'
   ellipse(c,0,54,35.8,5,deep+'80')
   path(c,'M0,-4V39',null,'#2d1919',2)
   ellipse(c,0,48,7,11,tint(c,-8,0,7,0,'#240e08','#a6642a','#ffcd72','#40201b'))
   path(c,bowl,tint(c,-38,0,38,0,'#fff1bbef',light+'71',deep+'45',light+'2b','#bbe7fb89',deep+'c8'),'#fcd499c2',1.1)
   path(c,bowl,tint(c,0,0,0,54,'#fff6dc87','#ffe3c200','#08082851',deep+'8a',light+'97'))
   for(let i=0;i<5;i++){
    stamp(c,-32+i*16,32+sin(i*1.5)*8,.32+sin(i*PI/4)*.44,.21*i,i%2?light:accent)
    stamp(c,-18+i*9,13+cos(i)*3,.16,.13*i,'#fff4d7')
   }
   path(c,'M-31,18 Q-16,-4 2,1 Q-16,3 -23,17 Q-28,24 -31,18','#fff8daeb')
   path(c,'M20,5 Q41,22 33,44 M-37,36 Q-37,46 -34,52',null,'#fff5cddb',1.6)
   path(c,'M-36,53 Q-29,65 36,54 Q24,48 -35,53',null,'#ffe5ad',1.6)
   path(c,'M-28,57 Q-9,61 10,59',null,'#fffceb',.9)
   ellipse(c,-32,26,1.5,3.2,'#fff4c5')
   ellipse(c,0,-4,7,3.4,tint(c,-8,0,8,0,'#301c13','#ffefb1','#773205','#ffcc76'))
   path(c,'M-3,-6C-11,-22 11,-22 3,-6',null,'#ebb756',2)
  })
  ribbon=sprite(46,101,c=>{
   path(c,'M13,1 L34,1 Q35,25 32,43 T35,89 L13,90 Q9,68 12,42 T13,1',tint(c,0,0,0,90,'#d28d4d','#fdebc4',light,'#ddb585',light),'#ffdfa1',.9)
   path(c,'M17,3 Q18,30 16,45 T17,86 M30,3 Q31,30 29,45 T31,86',null,deep,.52)
   path(c,'M23,0V6',null,'#301419',1)
   ellipse(c,23,7,2,2,deep)
   stamp(c,22,46,.53,-.3,deep)
   stamp(c,23,30,.31,.1,accent)
   stamp(c,23,65,.23,.65,deep)
  })
 }
 function buildPost(){
  const [light,deep,accent]=inks[ink]
  post=sprite(272,180,c=>{
   c.translate(132,130);c.rotate(.074)
   c.shadowColor='#0c0411ed';c.shadowBlur=17;c.shadowOffsetY=8
   path(c,'M-78,-45L82,-48L123,14L-104,26Z','#42201a')
   c.shadowBlur=0;c.shadowOffsetY=0
   path(c,'M-78,-46L82,-51L123,11L-104,24Z',tint(c,-76,-14,60,27,'#ffeead','#dda86b','#d89c5c','#b07040'),'#ffda9b',1)
   path(c,'M-97,20 L-7,-22 Q0,-25 6,-21 L110,9 M-75,-44 L0,-4 L82,-48',null,'#95462688',1.5)
   path(c,'M-75,-45L0,-6L81,-49Z',tint(c,0,-50,0,-5,'#ffce85','#c88652'))
   c.save();c.translate(79,-9);c.scale(1,.45);stamp(c,0,0,1.4,.22,deep);c.restore()
   // Each fold of the origami crane has its own reflected light.
   c.save()
   c.beginPath();c.moveTo(-78,-45);c.lineTo(82,-50);c.lineTo(123,11);c.lineTo(-104,24);c.closePath();c.clip()
   for(const [u,v,w,a] of random){
    c.globalAlpha=.14*w;c.fillStyle=a>.48?'#ffebbc':'#7d3911';c.fillRect(229*u-105,75*v-51,1+a*3,.55)
   }
   c.restore()
   ellipse(c,-3,-14,65,14,'#471c126f',.67,.026)
   c.globalAlpha=1
   const fold=(d,a,b)=>path(c,d,tint(c,-28,-69,10,-10,a,b),'#ffde9bbb',.8)
   fold('M-31,-35L-58,-82L14,-44L8,-12Z',light,deep)
   fold('M8,-20L62,-88L39,-28Z',light,accent)
   fold('M32,-23L62,-88L33,-46Z',accent,deep)
   fold('M-27,-15L-61,-66L-52,-70L1,-25Z',light,accent)
   fold('M-60,-67L-81,-49L-51,-65Z','#ffedbd',deep)
   fold('M-26,-16L-12,-48L41,-27L14,-9Z',light,deep)
   fold('M-12,-48L84,1L5,-5Z','#ffefd3',accent)
   fold('M-12,-48L34,-42L84,1Z','#ffefba',deep)
   stamp(c,20,-16,.52,.16,light)
  })
 }
 function chime(c,t,glow){
  const elapsed=recent('chime',t),wind=sin(.97*t)*.024+sin(1.34*t)*.015
  const strike=elapsed<5?sin(7.1*elapsed)*.237*exp(-elapsed*.91):0
  const x=hanging[j],y=j===2?42:0,length=j===2?38:81
  c.save();c.translate(x,y);c.rotate(wind+strike)
  c.lineWidth=2.5;c.strokeStyle='#3d1f0fe6';c.beginPath();c.moveTo(0,-3);c.lineTo(0,length);c.stroke()
  c.lineWidth=.8;c.strokeStyle='#ffc677';c.stroke()
  c.translate(0,length)
  if(strike)glow(0,47,97,4,Math.abs(strike)*3)
  c.globalAlpha=1;c.drawImage(glass,-49,0,98,106)
  c.translate(0,70);c.rotate(wind*3.4+cos(t*1.7)*.047+strike*1.8)
  path(c,'M0,0V19',null,'#401f13',1.7)
  path(c,'M-1,0V19',null,'#ffcc78',.65)
  c.transform(.86+.14*sin(.85*t),0,.052*cos(1.5*t),1,0,16)
  c.drawImage(ribbon,-23,0,46,101)
  c.restore()
 }
 function glowLamp(c,t,glow){
  const [x,y,h]=chain[j],since=recent('lamp',t),[lx,ly]=config.lamp
  const a=since<2?sin(since*9)*exp(-since*2.3):0
  const fixed=j===0||j===4,bright=1-.83*S.dimmer
  c.save();c.translate(x,y)
  if(!fixed){
   c.rotate(.018*sin(t*.79)+a*.18)
   c.scale(1,1+a*.24)
   const brass=tint(c,-5,0,5,0,'#683517','#fff6a3','#d08725','#421608','#f0ad54')
   path(c,'M0,0L0,'+h,null,'#5b2508',1.3)
   for(let i=0;i<h-4;i+=4)ellipse(c,0,i,1.7,1.9,i%3?'#dc9741':'#ffe18d')
   c.translate(0,h);ellipse(c,0,0,5.2,7.5,brass)
  }
  c.globalCompositeOperation='screen'
  glow(0,fixed?h:0,16,0,(.36+.42*Math.abs(a))*bright)
  c.restore()
  c.save();c.globalCompositeOperation='screen'
  glow(lx,ly+20,130,4,(.13+.37*Math.abs(a))*bright)
  if(S.fire>0){
   const flame=(.65+.12*sin(6.63*t)+.097*cos(11.25*t)+.14*sin(2.43*t))*S.fire*bright
   glow(183,835,353,0,flame*.59);glow(1562,1004,440,1,flame*.39)
  }
  c.translate(lx+27,694);c.scale(1.19,.41)
  glow(0,0,237,0,bright*(.22+.018*sin(1.41*t)+.13*Math.abs(a)))
  c.restore()
 }
 function hot(c,t,glow){
  const [x,y,r]=cup[j],age=recent('cup',t)
  if(age>4)return
  c.save();c.globalCompositeOperation='screen'
  glow(x,y-6,r*2.2,0,.55*exp(-age*.79))
  for(let n=0;n<4;n++){
   const q=(age-.39*n)/1.6
   if(q<=0||q>=1)continue
   c.globalAlpha=fade(q,1)*.78;c.lineWidth=1;c.strokeStyle='#fff7d4'
   c.beginPath();c.ellipse(x,y,r*q,r*.115*q,0,0,TWO);c.stroke()
   ellipse(c,x-12+9*sin(q*6+n),y-q*113,1.2,1.9,'#fff8cd',fade(q,1))
  }
  c.restore()
 }
 // Position, tilt and scale of the eyelids and the arc of the cat's back.
 const cats=[
  [[1441,617,1469,613,-.13,1],[1430,568,1573,505,1636,605],'#180f19','#daab52'],
  null,[[1468,646,1504,638,-.19,1.16],[1460,592,1598,517,1661,610],'#7b2f0f','#b19038'],
  null,[[1436,609,1468,602,-.2,1],[1429,564,1548,523,1587,608],'#fff2d9','#748675']]
 function pet(c,t,glow){
  const d=recent('pet',t),cat=cats[j],awake=d>=0&&d<4.3?sin(PI*d/4.3)**.42:0
  if(!cat){
   if(!awake)return
   const [x,y]=config.pet
   c.save();c.globalCompositeOperation='screen'
   if(j===1){
    for(let k=0;k<4;k++)for(let side of [-1,1]){
     const q=(d*.9+k*.25)%1
     glow(x+side*(63+q*13),y+42-q*36,18+q*15,2,.51*fade(q,1)*awake)
    }
   }else{
    glow(x-13,y+22,94,3,awake)
    glow(x-9,y+17,126,4,Math.max(0,1-3*d)*.94)
   }
   c.restore();return
  }
  const [[x1,y1,x2,y2,theta,scale],[x,y,a,b,u,v],fur,iris]=cat
  const breathe=.5+.45*sin(t*1.9+j)+.05*sin(t*3.8)
  c.save()
  // Fine backlit guard hairs follow the rib cage. Their tips rise ahead of the highlights.
  for(let n=0;n<76;n++){
   const p=.23+n*.009,q=1-p
   const bx=q*q*x+2*p*q*a+p*p*u,by=q*q*y+2*p*q*b+p*p*v
   const w=sin(p*PI),h=sin(n*7)*1.5+(breathe*4+awake*3)*w
   ellipse(c,bx,by+1-h,1.3,2.8,'#ffcf8c',(.044+breathe*.15+awake*.12)*w,-p*.8)
  }
  c.globalCompositeOperation='screen';glow(a,b+60-breathe*14,48,0,.05+.092*breathe+.16*awake)
  c.globalCompositeOperation='source-over'
  if(awake){
   const h=awake*(1-.975*exp(-((d-1.38)**2)/.009)-.96*exp(-((d-3.3)**2)/.024))
   for(const [xx,yy,k] of [[x1,y1,1],[x2,y2,-1]]){
    c.save();c.translate(xx,yy);c.rotate(theta+.2*k);c.scale(scale,scale)
    c.globalAlpha=1
    const irisPaint=tint(c,0,-5,0,5,'#19182b',iris,'#ffdc85')
    c.scale(1,Math.max(.08,h))
    path(c,'M-8,0Q0,-10 8,0Q1,10 -8,0',irisPaint,'#381c19',1)
    ellipse(c,0,0,2.65,4.72,'#12111d');ellipse(c,-2,-1.4,1.36,1.36,'#fffce6')
    c.restore()
    for(let n=-1;n<=1;n++){
     const xx0=xx-10*k,yy0=yy+10+n*4
     c.beginPath();c.moveTo(xx0,yy0);c.quadraticCurveTo(xx0-16*k,yy0-3,xx0-32*k,yy0-4+6*n+sin(t*6)*1.5)
     c.globalAlpha=.6*awake;c.lineWidth=.65;c.strokeStyle=j===4?fur:'#ffe1be';c.stroke()
    }
   }
  }
  c.restore()
 }
 function makeGlass(){
  // Pre-render inverted, tinted lenses in a single atlas, sampled from the five local landscapes.
  // The moving beads then need only one sprite draw per frame, with no canvas readback.
  atlas=sprite(24*24,24*10,c=>{
   for(let n=0;n<240;n++){
    c.save()
    const col=n%24,row=Math.floor(n/24)
    c.translate(12+24*col,12+24*row)
    ellipse(c,0,0,10.7,10.8,'#14233689')
    c.clip()
    c.rotate(PI)
    c.globalAlpha=.85
    c.drawImage(photo,lim(col*70-80,0,1452),lim(row*65-70,0,558),215,172,-11,-11,22,22)
    c.rotate(-PI);c.globalAlpha=1
    ellipse(c,0,0,10.7,10.8,tint(c,0,-10,0,10,'#070822e0','#00123630','#caf3ff47'))
    path(c,'M-9,4 Q-2,15 7,7',null,'#d6f0ffc9',2.3)
    path(c,'M-7,-5 Q-4,-9 -1,-8',null,'#fffbed',2.9)
    ellipse(c,6,4,1.7,1.2,'#ffffffde')
    c.restore()
   }
  },1)
 }
 function pour(c,t,power){
  if(!atlas)makeGlass()
  c.save()
  c.lineCap='round';c.strokeStyle='#c9eaff'
  for(let n=0;n<power*368;n++){
   const [u,v,w]=random[n],y=(v*742+t*(425+w*480))%742
   const x=u*1660+114-y*.16
   c.beginPath();c.moveTo(x,y);c.lineTo(x+2+w*7,y-12-w*40);c.globalAlpha=(.035+w*.225)*power;c.lineWidth=.6+w*.8;c.stroke()
  }
  for(let n=0;n<390*power;n++){
   const [u,v,w,a]=random[n]
   const q=(t*(.045+.07*w)+a)%1
   const merge=(q>.43&&a>.55&&w>.4)?((q-.43)/.57)**2:0
   const x=u*1650+10+merge*3*sin(17*q+n)
   const y=(v*651+merge*300)%651,size=(1.95+w*w*10.7)*(1+.43*merge)
   const strength=sin(q*PI)**.31*(.63+.3*w)*sqrt(power)
   if(merge>.003){
    c.globalAlpha=.24*strength;c.strokeStyle='#b0d9e8';c.lineWidth=size*.25
    const h=Math.min(merge*300,78)
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+merge*5,y-h*.5,x-2,y-h*.8,x,y-h);c.stroke()
    if(merge>.05){ellipse(c,x,y-h*.84,size*.15,size*.2,'#deefff',.44*strength)}
   }
   const row=Math.floor(y/65)%10,col=Math.floor(x/70)%24,half=size*(.59+merge*.29+.06*sin(n))
   c.globalAlpha=strength
   c.drawImage(atlas,col*24,row*24,24,24,x-size*.5,y-half,size,2*half)
  }
  if(j===2){
   for(let n=0;n<23;n++){
    const [u,v,w]=random[n]
    const q=(1.47*t+w)%1
    c.globalAlpha=.35*power*(1-q);c.strokeStyle='#fbeaff';c.lineWidth=.85
    c.beginPath();c.ellipse(707+u*538,525+v*103,14*q,2.95*q,0,0,TWO);c.stroke()
   }
  }
  c.restore()
 }
 function backdrop(target,t){
  // Keep a soft falloff along room-side edges, especially around the lamps, leaves and cats.
  if(!softMask){
   softMask=sprite(1672,640,c=>{
    c.fillStyle='#fff';c.fill(clip)
    c.globalCompositeOperation='destination-out'
    c.strokeStyle='#000';c.lineJoin='round'
    for(let i=0;i<32;i++){c.globalAlpha=1/(i+1);c.lineWidth=9*(i+1);c.stroke(clip)}
   },.25)
   layer=sprite(1672,640,()=>{},.25)
  }
  const c=layer.getContext('2d')
  c.save();c.clearRect(0,0,1672,640)
  if(levels.rain>.018){
   c.fillStyle=tint(c,0,0,0,630,'#030523ac','#231a5374','#4457af4f')
   c.globalAlpha=levels.rain;c.fillRect(0,0,1672,640)
  }
  if(levels.mist>.018||levels.snow>.018)fog(c,t)
  c.globalCompositeOperation='destination-in'
  c.globalAlpha=1;c.drawImage(softMask,0,0,1672,640);c.restore()
  target.globalAlpha=1;target.drawImage(layer,0,0,1672,640)
 }
 function fog(c,t){
  const power=.78*levels.mist+.45*levels.snow
  if(!clouds){
   clouds=sprite(612,200,g=>{
    for(let n=0;n<140;n++){
     const [u,v,w]=random[n]
     const y=105+(v-.5)*97
     const r=39+w*64
     const f=g.createRadialGradient(0,0,0,0,0,r)
     f.addColorStop(0,'#d6ebff2f');f.addColorStop(1,'#b5dfff00')
     for(let k=-1;k<2;k++){
      g.save();g.translate(612*(u+k),y);g.scale(1,.48);g.fillStyle=f;g.fillRect(-r,-r,r*2,r*2);g.restore()
     }
    }
   },1)
  }
  c.globalAlpha=power
  c.fillStyle=tint(c,0,0,0,620,'#3b48726e','#728fb530','#d7d6d668','#5a88b312')
  c.fillRect(0,0,1672,632)
  c.globalAlpha=.44*power
  for(let n=0;n<3;n++){
   const left=(t*(8+4*n))%1672*(n%2?1:-1)
   const y=133+levels.snow*137+n*75+sin(t*.155+n)*22
   c.drawImage(clouds,left,y,1672,291)
   c.drawImage(clouds,left+(n%2?-1672:1672),y,1672,291)
  }
 }
 function snow(c,t,power,glow){
  for(let i=0;i<power*376;i++){
   const [u,v,w,a]=random[i]
   const r=.9+3.2*w*w*w,y=(v*718+t*(14+r*15))%718-30
   const x=u*1800+sin(a*21+t*.86)*w*23-100+sin(y*.011+a*12)*32
   const alpha=power*(.69+.21*cos(i+t*1.3))
   if(r>2.88){glow(x,y,r*3.8,4,alpha*.98);ellipse(c,x,y,r,r,'#e8f2ff',alpha*.4)}
   else ellipse(c,x,y,r,r*1.16,'#eeefff',alpha)
  }
 }
 function seasons(c,t,glow,amount){
  const light=['#ffbbb9','#ffdf90','#eb803c','#accbff'][ink]
  c.fillStyle=tint(c,0,0,0,614,light+'0f',light+'06',light+'18')
  c.globalAlpha=.84*amount;c.fillRect(0,0,1672,636)
  for(let i=0;i<(ink===3?0:ink===1?35:38);i++){
   const [u,v,w,a]=random[i+226]
   const x=(1600*u+180+sin(t*.78+i)*w*58+t*(9+w*14))%1660
   if(ink===1){
    const y=368+213*v-19*cos(t*1.15+i)
    const pulse=sin(t*(.38+a*.5)+i)**6*amount
    glow(x,y,23,0,pulse*.92);ellipse(c,x,y,1.68,1.65,'#ffffb4',pulse);continue
   }
   const y=(707*v+t*(17+a*26))%707-30
   const phi=t*.9+i
   if(ink===0){
    ellipse(c,x,y,2+w*5,1+Math.abs(cos(phi*1.4))*2,light,.78*amount,phi)
    ellipse(c,x,y-1,1+w*4,.9,'#ffe5e1',.53*amount,phi)
   }else{
    c.globalAlpha=amount*.82;stamp(c,x,y,.23+w*.26,phi,i%2?'#e9892c':'#ca4930')
   }
  }
 }
  const beacons=[
   [[856,279],[865,296],[880,269],[960,293],[1314,275],[1336,260],[1462,305],[380,345],[711,399],[1165,416],[553,315],[689,540]],
   [[168,397],[272,419],[358,382],[480,410],[611,396],[606,539],[230,334],[463,382]],
   [[686,240],[750,217],[813,241],[1283,231],[1223,267],[956,260],[1050,223],[538,113]],
   [[378,196],[375,255],[400,272],[414,197],[502,282],[577,227],[602,318],[728,359],[823,336],[692,315],[241,324],[743,260]],
   [[604,492],[627,492],[412,402],[580,403],[810,356],[530,384]]]
 function skyline(c,t,glow){
  // Aircraft, sleeping offices and local reflections are attached to individual landmarks.
  for(let i=0;i<beacons[j].length;i++){
   const [x,y]=beacons[j][i],a=.5+.5*sin(t*(.19+i*.036)+i*7.7)
   c.fillStyle=j===4?'#eeab72':'#161534';c.globalAlpha=.77*a**6
   c.fillRect(x,y,j===0?5:7,4)
   glow(x+2,y+1,8,i%3?4:0,.67*(1-a)**2)
  }
  if(j===2){
   const q=(t%14)/6
   if(q<=1)glow(1361-327*q,253+q*37,37,4,fade(q,1)*.64)
   return
  }
  const q=((t+12)%56)/32
  if(q<1){
   const x=1500-q*1200,y=73+56*q,z=(t%1.52)/1.52
   glow(x,y,10,1,.38+.59*exp(-((z-.2)**2)*360));glow(x+8,y+1,8,4,.55)
  }
 }
 function skyNote(c,t,glow){
  const q=recent('crane',t)/7
  if(q>1||q<0)return
  c.save()
  for(let n=0;n<7;n++){
   const x=1580-1490*q+n%3*67,y=229-111*sin(q*PI)+(n-3)*19+11*sin(t*1.4+2*n)
   const z=3+sin(t*3.8+n)*6
   c.save();c.translate(x,y);c.scale(n===3?1.14:.75,.86)
   glow(0,0,26,0,fade(q,1)*.48)
   c.strokeStyle='#ffe9bf';c.lineWidth=2;c.globalAlpha=fade(q,1)
   c.beginPath();c.moveTo(-16,-z);c.quadraticCurveTo(-5,-z,0,2);c.quadraticCurveTo(4,-z,12,-z-3);c.stroke()
   c.restore()
  }
  c.restore()
 }
 function salute(c,t,glow){
  if(t-launched>6||t<launched||nonmoving())return
  c.save();c.globalCompositeOperation='screen'
  for(let k=0;k<4;k++){
   const q=(t-launched-k*.86)/2.96
   if(q<=0||q>1)continue
   const x=[778,1013,616,846][k],y=[151,185,131,113][k],h=Math.min(q*1.69,1)
   const color=[4,3,0,2][k],strength=sin(PI*q**.76)**.97
   const r=(112+36*sin(k*4.9))*(1-(1-h)**3)
   glow(x,y,56,color,.4*exp(-q*7))
   for(let i=0;i<56;i++){
    const a=TWO*i/56,v=(i%3?1:.67)*r,dx=cos(a)*v,dy=sin(a)*v
    const bx=x+dx,by=y+dy+98*q*q
    glow(bx,by,12,color,strength*(.74+.23*cos(q*38+i)))
    c.globalAlpha=.92*strength;c.lineWidth=1.48;c.strokeStyle=['#ffdead','#ffa7bc','#ffd476','#bbebff'][k]
    c.beginPath();c.moveTo(bx,by);c.lineTo(bx-dx*(1-q)*.18,by-dy*(1-q)*.18-6*q);c.stroke()
   }
  }
  c.restore()
 }
 function windowLight(c,t,glow){
  c.save();c.clip(clip);c.globalCompositeOperation='source-over'
  const pick=weather(),jump=nonmoving()||!airTime||t<airTime,diff=lim((t-airTime)*1.6,0,1)
  if(Math.floor(t/60)!==Math.floor(airTime/60))month=new Date().getMonth()
  airTime=t
  for(const key of Object.keys(levels)){
   const target=pick===key?(key==='rain' ? .69+.31*sqrt(lim(S.rain,0,1)) : 1):0
   levels[key]=jump?target:levels[key]+(target-levels[key])*diff
  }
  if(ink!==season()){ink=season();buildChime();buildPost()}
  skyline(c,t,glow);seasons(c,t,glow,1-.82*Math.max(...Object.values(levels)))
  skyNote(c,t,glow);salute(c,t,glow);constellation(c,t,glow)
  if(Math.max(...Object.values(levels))>.018)backdrop(c,t)
  if(levels.snow>.018)snow(c,t,levels.snow,glow)
  if(levels.rain>.018)pour(c,t,levels.rain)
  c.restore()
 }
 // The little desk watch only appears where there is room above the controls.
 const watch=[841,741]
 let caseArt,watchVisible=false,watchButton,watchScale=1
 function layout(){
  if(!watchButton||!watchButton.isConnected)return
  const windowBox=$('#vista').getBoundingClientRect()
  if(!windowBox.width||!windowBox.height){watchButton.hidden=true;watchVisible=false;return}
  // Read the table anchor instead of the stereo's animated transform.
  const ceiling=quietView?innerHeight-Math.max(96,innerHeight*.06+69):$('#table').getBoundingClientRect().top-6
  const clearance=(ceiling-windowBox.top)*941/windowBox.height
  watchScale=lim((clearance-646)/174,0,1)
  watch[1]=646+watchScale*95
  // Leave room for the presenter badge on the right of the compact stereo.
  const offset=quietView?0:Math.min(160,innerWidth*.268)*1672/windowBox.width
  watch[0]=841-offset
  watchButton.style.left=watch[0]/16.72+'%'
  watchVisible=watchScale>=.61&&windowBox.height>280
  watchButton.hidden=!watchVisible
  watchButton.style.top=watch[1]/9.41+'%'
  watchButton.style.width=13*watchScale+'%'
  watchButton.style.height=14.2*watchScale+'%'
 }
 function buildCase(){
  caseArt=sprite(432,230,c=>{
   c.translate(131,124);c.scale(1,.655)
   const metal=(x,y,w,h)=>tint(c,x,y,w,h,'#462611','#cd7b24','#fff0a5','#b75d17','#ffe9a0','#8a4224','#e59f4c','#7d360a','#301008')
   c.shadowColor='#14090edb';c.shadowBlur=16;c.shadowOffsetY=5
   const cable=metal(30,-140,240,30)
   let lastX=25,lastY=-127
   for(let k=0;k<27;k++){
    const x=27+k*9.05,y=-125-11*sin(k*.6)+k*2.9-33*sin(.23*k)
    c.save()
    c.translate(x,y);c.rotate(.1+Math.atan2(y-lastY,x-lastX)*.8)
    c.strokeStyle='#4c1c09';c.lineWidth=5.5
    c.beginPath();c.ellipse(0,0,8,k%2?2.7:6.3,0,0,TWO);c.stroke()
    c.strokeStyle=cable;c.lineWidth=3.6;c.stroke()
    c.strokeStyle='#ffd58c';c.lineWidth=1
    c.beginPath();c.ellipse(0,0,7.3,k%2?2:5.7,0,PI,TWO);c.stroke()
    c.restore();lastX=x;lastY=y
   }
   c.save();c.rotate(.18)
   c.strokeStyle=metal(-25,-147,25,-95);c.lineWidth=7
   c.beginPath();c.arc(0,-119,19,0,TWO);c.stroke()
   ellipse(c,0,-104,13,13,metal(-14,-110,15,-110))
   c.restore()
   ellipse(c,7,20,101,101,'#260a05',.84)
   c.shadowBlur=0;c.shadowOffsetY=0
   ellipse(c,0,15,101,101,metal(-104,0,100,0))
   ellipse(c,0,7,102,102,metal(-104,0,112,1))
   ellipse(c,0,5,102,102,'#381806')
   ellipse(c,0,2,102,102,metal(-81,-63,71,92))
   ellipse(c,0,0,100,100,metal(-84,-55,95,47))
   ellipse(c,0,0,98,98,metal(-47,-94,9,71))
   ellipse(c,0,0,94,94,'#512200')
   ellipse(c,0,0,92,92,metal(41,90,-37,-101))
   ellipse(c,0,0,87,87,'#2d160e')
   const enamel=c.createRadialGradient(-33,-46,7,0,0,104)
   enamel.addColorStop(0,'#fff4ca');enamel.addColorStop(.67,'#efcd90');enamel.addColorStop(.87,'#c58149');enamel.addColorStop(1,'#562918')
   ellipse(c,0,0,85,85,enamel)
   for(let n=0;n<60;n++){
    c.save();c.rotate(TWO*n/60);c.fillStyle='#522714'
    c.fillRect(n%5?-.72:-1.6,-80,n%5?1.4:3.2,n%5?4:7.5);c.restore()
   }
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#4c281c';c.font='bold 18px Georgia, serif'
   for(let n=1;n<=12;n++)c.fillText(String(n),60*sin(n*PI/6),-61*cos(n*PI/6)+1)
   c.font='bold 11px Georgia, serif';c.fillText('A H',0,-31)
   ellipse(c,0,30,17,17,metal(-19,12,20,48))
   ellipse(c,0,30,15,15,'#233052')
   path(c,'M-5,19Q-4,37 11,35A11,11 0 1 1 -5,19','#ffdc82')
   ellipse(c,6,25,1.8,1.8,'#fff5ce')
   path(c,'M-93,-25 Q-75,-88 -15,-93 M60,71 Q82,56 89,33',null,'#fff4ae',2)
  })
 }
 function clockwork(c,t,glow){
  if(!watchVisible)return
  if(!caseArt)buildCase()
  const now=new Date(),h=now.getHours(),m=now.getMinutes(),s=now.getSeconds()
  const ring=recent('pocket',t),wound=fade(ring,1)
  c.save();c.translate(...watch);c.scale(watchScale,watchScale);c.rotate(.021*sin(t*28)*wound)
  c.drawImage(caseArt,-131,-124,432,230)
  c.scale(1,.655)
  for(const [turn,width,length,paint] of [
   [h/12+m/720,3.9,49,'#21192a'],[m/60+s/3600,2.8,68,'#19213a'],[s/60,1.2,74,'#a82a28']]){
   c.save();c.rotate(turn*TWO)
   c.beginPath();c.moveTo(0,-length);c.lineTo(width,-length*.68);c.lineTo(width*.42,14);c.lineTo(-width*.42,14);c.lineTo(-width,-length*.68);c.closePath()
   c.fillStyle=paint;c.fill();c.restore()
  }
  ellipse(c,0,0,5,5,'#6f3212');ellipse(c,-1,-1,3.5,3.5,'#ffdf8b')
  c.globalCompositeOperation='screen';glow(-44,-49,58,4,.17+wound*.58)
  c.restore()
 }
 function constellation(c,t,glow){
  const elapsed=recent('pocket',t)
  if(elapsed>=8||nonmoving())return
  c.save();c.translate(811,168);c.scale(1.22,1.22)
  const points=[[-97,-26],[-71,-3],[-34,-1],[-8,8],[17,33],[73,15],[78,-20],[-8,8]]
  c.lineWidth=.91;c.strokeStyle='#d6edff'
  for(let n=0;n<points.length;n++){
   const [x,y]=points[n],v=lim(elapsed/.45-n+1,0,1),lit=fade(elapsed,8)
   if(n&&v>0){
    const [x0,y0]=points[n-1]
    c.globalAlpha=lit*.82;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+(x-x0)*v,y0+(y-y0)*v);c.stroke()
   }
   if(v<.96)continue
   glow(x,y,19,n%2?4:2,lit*(.75+.25*sin(t*6+n)))
   ellipse(c,x,y,2.2,2.2,'#fffbe2',lit)
  }
  c.restore()
 }
 function desk(c,t,glow){
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1
  glowLamp(c,t,glow);chime(c,t,glow);hot(c,t,glow);pet(c,t,glow);clockwork(c,t,glow)
  const [x,y]=paper[j],flutter=fade(recent('crane',t),1.5)
  c.translate(x,y);c.rotate(-.068*flutter);c.translate(0,-14*flutter)
  c.drawImage(post,-132,-130,272,180)
  c.globalCompositeOperation='screen'
  glow(-45,-55,85,0,.1+flutter*.36)
  c.restore()
 }
 function teacup(t){
  const age=recent('cup',t)
  return nonmoving() ? .74 : lim(1.02-age/270,.05,1.25)+.6*exp(-age*.45)
 }
 function mount(i,l,image,pane){
  j=i;photo=image;config=l;clip=pane;atlas=softMask=null;airTime=0
  tapped={cup:seconds()-6};launched=-30;petCount=0
  const labels=[
   T('Tokyo Tower','东京塔','東京タワー'),T('Lighthouse','灯塔','灯台'),T('Last train','末班电车','終電'),
   T('Ferris wheel','摩天轮','観覧車'),T('Rising sun','朝阳','朝日')]
  const petTitle=j===1?T('Headphones','耳机','ヘッドホン'):j===3?T('Film camera','胶片相机','フィルムカメラ'):T('Stroke the cat','摸摸猫','猫をなでる')
  const objects=[
   ['lamp',l.lamp,T('Desk light','调节台灯','ランプ')],
   ['cup',l.steam,T('Refill','续杯','おかわり')],
   ['pet',l.pet,petTitle],
   ['chime',[hanging[j],156],T('Wind chime','风铃','風鈴')],
   ['crane',[paper[j][0],paper[j][1]-36],T('Paper crane','纸鹤','折り鶴')],
   ['skyline',landmark[j],labels[j]],
   ['pocket',watch,T('Wind the watch','给怀表上弦','懐中時計を巻く')]]
  $('#places').innerHTML=objects.map(([a,[x,y],txt])=>button(a,'','spot',txt)
   .replace('<button','<button style="left:'+x/16.72+'%;top:'+y/9.41+'%"')).join('')
  watchButton=$('#places [data-a=pocket]');layout()
 }
 function action(a){
  if(!['lamp','cup','pet','chime','crane','skyline','pocket'].includes(a)||j<0)return false
  const t=seconds()
  if(recent(a,t)<.16)return true
  tapped[a]=t
  if(a==='lamp'){
   S.dimmer=S.dimmer<.22 ? .48 : S.dimmer<.72 ? .88 : 0;dim();air.tick(1);save()
  }else if(a==='cup'){
   ring([879,1107],.085,.047);toast(breaks()[j])
  }else if(a==='pet'){
   night.play()
   if(++petCount%3===0){launched=t;toast(T('Three taps. The city plays an encore.','轻轻三下，城市为你返场。','三度の合図。街からアンコール。'))}
   else if(nonmoving())toast(j===3?T('A picture of the bay.','港湾定格了。','湾の一枚。'):j===1?T('A distant echo.','远远的回声。','遠くのこだま。'):T('Purr…','呼噜……','ゴロゴロ…'))
  }else if(a==='pocket'){
   const now=new Date()
   ring([493.88,739.99,659,493.88,587.33],.228,.052)
   toast(now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'  ·  '+T('Two hands point to the Big Dipper.','表针指向北斗七星。','針の先に北斗七星。'))
  }else if(a==='chime'){
   ring([[1175,1480,1760],[1319,1568,1976],[988,1319,1480],[1047,1568,2093]][season()],.203,.047)
   if(recent('crane',t)<8)launched=t
   toast(T(['Spring wind','Sea breeze','Autumn wind','First frost'],['春风','海风','秋风','初霜'],['春風','潮風','秋風','初霜'])[season()])
  }else if(a==='crane'){
   ring([440,493.88,659,739.99,987.77],.21,.054)
   toast(T('A paper wish. Ring the bell before it flies away.','纸鹤载着一个愿望，趁它飞远前摇响风铃。','折り鶴に願いを。飛び去る前に風鈴を鳴らして。'))
  }else{
   ring([[329.63,493.88,554.37,659],[392,587.33,493.88,440],[523.25,659,523.25,392],[370,440,554.37,659],[523.25,784,987.77,1047]][j],.20)
   launched=t
   toast([T('A little encore above the river.','今晚的烟火，送给桥上的人。','川の上のアンコール。'),T('The light answers from the other shore.','海的另一头，有人回应了。','向こう岸から光の返事。'),T('A window seat on the last train.','留了一张靠窗的车票。','終電の窓側を一席。'),T('The view from the highest carriage.','这是摩天轮顶端的风景。','いちばん高いゴンドラから。'),T('One more promise before daybreak.','天亮前，再许一个愿。','夜明け前にもうひとつ、願いを。')][j])
  }
  night.still();return true
 }
 return {mount,layout,windowLight,desk,action,weather,teacup,refresh(){night.still()}}
})()
