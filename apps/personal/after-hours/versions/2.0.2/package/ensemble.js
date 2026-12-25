'use strict'
// The night band. Charts are expressed in C, including slash bass notes.
// Each performance uses the same transport as its record so scrubbing, changing
// the arrangement mid-song and returning tomorrow preserve the musical beat.
const ensemble=(()=>{
 const charts=[
  // Key shift, bars, metre, verse, bridge, melodic contours (above middle C).
  [5,24,4,'I iii vi II ii V I V','IV iv iii VI ii ii V V','cgegedac','igcedgfc'],
  [1,20,4,'I Vb vi iii IV I3 ii V','vi III IV ii I5 V I I','geaceged','cgabdecg'],
  [-2,24,4,'IV iii vi I IV iv iii VI','ii V I vi ii IV V V','gcafeedg','edcdeggc'],
  [5,32,4,'vi IV I V vi IV I iii','ii IV vi V IV ii III III','aegcedag','cedgafed'],
  [-2,32,4,'I VI ii V iii VI ii V','IV iv iii vi II V I V','dafgcbed','gedcefgd'],
  [-3,36,3,'vi IV I5 V ii I3 IV III','IV I3 ii V I Vb III III','ebagcdca','aedbgaed'],
  [-4,28,4,'ii iii IV V I vi II V','IV iv iii vi ii IV iii VI','dedagece','efgagced'],
  [2,40,4,'vi vi IV ii I Vb vi iii','IV iii ii V vi I5 IV III','ceadcgdb','egafcdee'],
  [2,40,4,'I I7 IV iv iii VI ii V','IV V iii vi II II ii V','ecdagefd','gabgedcd'],
  [3,24,4,'I vi IV V I iii IV V','vi iii IV ii II IV V V','ggeacdeg','ecdabgde'],
  [-5,32,4,'I Vb vi iii IV I3 ii V','vi VI ii V iii vi ii V','eebcagde','edcagecd'],
  [-3,40,4,'IV V vi iii IV V I iii','ii iii vi V IV I5 ii III','dcgagebe','edcadgca'],
  [5,24,4,'I Vb vi I5 IV iii ii V','IV V vi III IV iii ii V','cedgeagd','fegadgdc']
 ]
 const chords={
  I:[36,52,55,59,62],I3:[40,48,55,59,62],I5:[43,52,55,60,62],
  I7:[36,52,55,58,62],ii:[38,53,57,60,64],II:[38,54,57,60,64],
  iii:[40,55,59,62,66],III:[40,52,56,59,62],IV:[41,53,57,60,64],
  iv:[41,53,56,60,62],V:[31,53,57,59,64],Vb:[35,50,55,59,62],
  vi:[33,52,55,60,64],VI:[33,52,55,61,64]
 }
 const melodies={a:69,b:71,c:72,d:74,e:76,f:77,g:67}
 const labels=[
  ['Vesper trio','夜曲三重奏','夜のトリオ'],['Felt piano','柔音钢琴','フェルトピアノ'],
  ['Tape club','磁带小馆','テープクラブ'],['Neon keys','霓虹合成器','ネオンシンセ'],
  ['Sunrise combo','日出小乐队','朝のコンボ']
 ]
 const tau=2*Math.PI
 function random(seed){
  let state=seed>>>0
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 }
 // Humanized performance with a head, a contrasting middle eight, a return
 // and a written cadence. The drummer is silent in the afterglow edition.
 function score(track,take,quiet,duration){
  const [transpose,bars,meter,a,b,head,reply]=charts[track]
  const station=track===12?4:track%4
  const jazz=station===0||station===4,piano=station===1,tape=station===2,drive=station===3
  const bossa=track===8||station===4,swing=jazz&&!bossa?.626:tape?.558:.5
  const r=random(304091+track*6127+take*90439),alt=take%2===0
  const beat=duration/bars/meter,bridgeAt=Math.floor((bars-8)/8)*4
  const barsA=a.split(' '),barsB=b.split(' ')
  const colors=Array.from({length:bars},(_,bar)=>{
   const n=bar>=bridgeAt&&bar<bridgeAt+8?barsB[bar-bridgeAt]:barsA[bar%8]
   if(bar===bars-1)return drive||track===5?'vi':'I'
   if(bar===bars-2)return drive||track===5?'III':'V'
   return n
  })
  const events=[]
  const keys=quiet||piano?'felt':drive?'dawn':bossa||tape&&alt?'nylon':'tines'
  const accent=quiet||piano?'felt':jazz?(alt?'tines':'reed'):drive?(alt?'dawn':'prism'):alt?'tines':'nylon'
  for(let bar=0;bar<bars;bar++){
   const [bass,...chord]=chords[colors[bar]]
   const bridge=bar>=bridgeAt&&bar<bridgeAt+8,first=bar<2,last=bar===bars-1,coda=bar>=bars-2
   const airy=quiet||piano||first||coda||bridge&&bar%8===3
   const dynamic=(first?.91:coda?.85:bridge?1.01:.96)*(.96+r()*.08)
   const loose=(r()-.5)*(piano?.035:.012)
   function note(voice,time,pitch,length,volume,pan=0){
    const at=Math.max(.004,(bar*meter+time)*beat+loose+(r()-.5)*.015)
    const hold=Math.min(duration-at,beat*length)
    if(hold<.055||last&&time>1.5)return
    events.push({voice,at,key:pitch?pitch+transpose:0,hold,
     level:volume*dynamic*(.9+.16*r()),pan,drift:(r()-.5)*4})
   }
   const nextBass=chords[colors[(bar+1)%bars]][0]
   if(piano||quiet){
    const low=bass<34?bass+12:bass,rock=(bar+track+take)%4
    note('felt',0,low,meter,.183,-.36)
    const fifth=colors[bar]==='Vb'?low+8:low+7
    if(rock===2||rock===1&&bridge){
     note('felt',.76,chord[0],meter-.55,.124,-.23)
     note('felt',.83,chord[2],meter-.66,.094,-.03)
     if(!last)note('felt',1.82,chord[1],meter-1.65,.099,-.12)
     if(!quiet&&meter===4)note('felt',2.64,fifth,1.38,.097,-.26)
    }else{
     note('felt',.57,fifth,meter-.4,.122,-.23)
     note('felt',1.11,chord[1],meter-1,.097,-.12)
     if(!last)note('felt',1.68,chord[2],meter-1.43,.091,.08)
     if(!quiet&&!coda){
      note('felt',2.16,chord[0],meter-2,.08,-.16)
      if(meter===4&&bar%4!==3)note('felt',2.77,chord[3],1.43,.087,.07)
      if(bridge&&meter===4)note('felt',3.41,chord[1],.71,.06,-.07)
     }
    }
   }else{
    const stride=drive?'sub':'upright'
    if(drive&&!airy){
     const pulse=track===3?[0,0,12,0,0,12,0,0]:track===7?[0,12,0,0,12,0,0,12]:[0,0,0,12,0,0,12,12]
     for(let k=0;k<8;k++){
      if((k===3||k===6)&&bar%4===1)continue
      const key=k===7&&bar%2?nextBass-1:bass+pulse[k]
      note(stride,k*.5+.026,key,.411,k%2?.124:.151)
     }
    }else{
     note(stride,0,bass,drive?1.27:1.56,.218)
     if(!last)note(stride,2.014,drive?bass+12:colors[bar]==='Vb'?bass+8:bass+7,1.03,.167)
     if(!airy){
      if(bossa||tape)note(stride,1+swing,bass,.38,.111)
      if(bar%2===1||bridge)note(stride,3+swing,nextBass+(r()<.5?-1:1),.37,.128)
      if(bridge&&jazz&&!bossa)note(stride,1,chord[0]-12,.86,.117)
     }
    }
    const groove=airy?[0]:bossa?bar%2?[.52,2.06,3.55]:[.02,1.54,3.04]:
     drive?[0,2.51]:bar%4===1?[swing,2.04]:bar%4===2?[.02,1+swing,3.01]:[.05,2+swing]
    groove.forEach((time,h)=>{
     const hold=airy?3.13:bossa?.58:drive?1.43:h===0?1.17:.72
     chord.forEach((key,j)=>note(keys,time+j*(bossa?.026:.013),key,hold,
      (h?.061:.081)*(j===3?.86:1),-.44+j*.187))
    })
   }
   if((drive||piano||quiet||tape&&bridge||station===4)&&!last){
    // A very soft stereo string pad beneath the changing harmony.
    for(const j of [0,1,2])note('pad',.03+j*.034,chord[j],meter-.28,drive?.061:.028,(j-1)*.65)
   }
   if(!airy){
    const hit=(name,time,level,pan=0)=>note(name,time,0,1.55,level,pan)
    hit('kick',0,jazz?.114:.212)
    if(tape||bossa||drive)hit('kick',1+swing,.119)
    hit('kick',tape&&bar%2===1?2.34:2,jazz?.093:.158)
    for(const k of [1,3]){
     hit(jazz?(bossa?'rim':'brush'):'snare',k+(tape?.05:.019),jazz?.073:tape?.084:.101,-.13)
     if(drive)hit('kick',k,.135)
    }
    for(let k=0;k<4;k++){
     hit(jazz&&!bossa?'ride':'hat',k,k%2?.033:.027,.32)
     if(!jazz||k%2||bossa)hit('hat',k+swing,.037,bossa?-.32:.3)
     if(drive){
      const j=(k+bar+take)%4
      note('tines',k+.51,chord[j]+12,.37,.046,k%2?.46:-.53)
      if(track===11||bridge)note('glass',k+.27,chord[3-j]+12,.32,.035,k%2?-.46:.53)
     }
    }
    if(bar%4===3)hit(jazz?'brush':'snare',3+swing,jazz?.051:.057,.28)
    if(tape&&(bar+take)%4===1){
     hit('hat',2.79,.024,-.43);hit('rim',3.6,.056,-.28)
    }
    if(jazz&&bridge&&bar%2)hit('brush',1+swing,.061,.1)
    if(bridge||jazz||tape&&alt)hit('wash',2.81,.045,-.35)
   }
   // The written melodic arc is reharmonized at each chord. Pickup and
   // answer notes are stepwise or chord tones, with rests at phrase ends.
   const arc=bridge?reply:head,i=(bar-(bridge?bridgeAt:0))%8
   const tones=[bass+12,...chord].flatMap(k=>[k,k+12,k+24]).filter(k=>k>=60&&k<=79)
   const target=last?(drive||track===5?69:72):melodies[arc[i]]
   const nearest=n=>tones.reduce((x,y)=>Math.abs(y-n)<Math.abs(x-n)?y:x)
   const anchor=nearest(target)
   const answer=nearest(anchor+(i%2?4:-4))
   const turn=(i+take+track)%4
   const start=first||last?.13:i%4===1?swing+.07:bridge?.17:.065
   const lead=bridge&&!piano&&!quiet?(drive?'glass':tape?'glass':'nylon'):accent
   const volume=quiet?.156:lead==='reed'?.122:lead==='prism'?.147:.162
   if(last||quiet){
    if(last||bar%4!==3)note(lead,start,anchor,last?meter-.11:1.96,volume,.17)
    if(!last&&bar%4===2)note('glass',2.27,chord[1]+12,1.21,.048,-.14)
   }else if(i%4===3){
    // The lead drops out briefly and the other side of the room answers.
    note(lead,start,anchor,1.89,volume,.12)
    if(!coda&&meter===4){
     note(piano?'glass':'tines',2+swing,answer,.58,.062,-.39)
     if(turn%2)note(keys,3+swing,nearest(target-6),.41,.068,-.24)
    }
   }else if(turn===0&&!first&&meter===4){
    note(lead,start,anchor,.65,volume*.91,.16)
    note(lead,1.11,nearest(anchor+4),.42,volume*.73,.17)
    note(lead,1+swing+.08,anchor,.39,volume*.79,.19)
    note(lead,2+swing,answer,1.23,volume*.91,.21)
   }else{
    note(lead,start,anchor,i%2?1.21:1.46,volume,.17)
    if(i%2===0&&answer!==anchor){
     const passing=nearest((anchor+answer)/2)
     if(passing!==answer&&passing!==anchor)note(lead,1+swing+.08,passing,.31,volume*.63,.18)
    }
    note(lead,2.14,answer,meter===4?1.11:.78,volume*.85,.24)
    if(meter===4&&(bridge||i===2||alt&&i===0))
     note(lead,3+swing,nearest(melodies[arc[(i+1)%8]]-2),.36,volume*.56,.12)
   }
   if(!quiet&&!last&&(piano||station===4)&&bar%4===1)
    note('glass',meter-.61,chord[2]+12,1.32,.049,.53)
  }
  events.sort((a,b)=>a.at-b.at)
  return {events,beat,station}
 }
 // Small local multisamples synthesized once per register. Modeling attack
 // transients, string beating and natural decay keeps the score inexpensive.
 const cache=new Map(),rate=24000
 const {sin,exp}=Math
 const release={felt:.51,tines:.35,nylon:.27,reed:.14,glass:.52,prism:.19,pad:.79,dawn:.32,upright:.19,sub:.08}
 function sample(ctx,voice,root){
  const key=voice+root
  if(cache.has(key))return cache.get(key)
  const r=random(3267+root*323+voice.charCodeAt(0))
  const sec=root?voice==='pad'?6:voice==='upright'||voice==='sub'?3.1:4.8:voice==='ride'||voice==='wash'?1.14:.51
  const buf=ctx.createBuffer(1,Math.floor(sec*rate),rate),data=buf.getChannelData(0)
  const freq=440*2**((root-69)/12)
  let velvet=0,grain=0
  for(let i=0;i<data.length;i++){
   const t=i/rate,u=tau*t*freq,white=2*r()-1
   velvet+=(white-velvet)*.28
   grain+=(white-grain)*.082
   const breath=velvet-grain
   let x=0
   switch(voice){
    case 'felt':{
     // Slightly stretched overtones and two detuned strings under felt.
     const h=sin(u)+.42*sin(1.0014*u)+.31*sin(.99881*u)
     const warm=.41*sin(u*2.00032)+.32*sin(u*2.003)+.11*sin(u*2.998)
     const bright=.18*sin(u*3.002)+.12*sin(u*4.007)+.077*sin(u*5.012)+.052*sin(u*7.036)
     x=(h+warm*exp(-1.44*t)+bright*exp(-5*t))*.465*exp(-t*(.67+freq*.00093))
     x+=(.42*grain+.122*sin(1696*t)+.118*sin(u*5.015))*exp(-38*t)
     break
    }
    case 'nylon':{
     const v=u+.052*(1-exp(-28*t))
     const body=sin(v)+.41*sin(v*2.0013)*exp(-1.6*t)+.22*sin(v*3.007)*exp(-5*t)
     x=.84*body*exp(-t*1.62)+(.08*sin(v*7.013)+.4*breath)*exp(-59*t)
     break
    }
    case 'tines':
     x=sin(u+(.14+.49*exp(-10*t))*sin(2.002*u))+.18*sin(2.004*u)*exp(-3*t)+.125*sin(4.22*u)*exp(-13*t)
     x*=exp(-t*(.43+freq*.00071))*(.81+.11*sin(t*9.3))
     break
    case 'reed':{
     const v=u+.29*exp(-28*t)+.21*(1-exp(-3*t))*sin(t*31)
     const body=sin(v)+.41*sin(2*v+.34)+.28*sin(3*v+.85)+.17*sin(4*v)+.09*sin(5*v)
     x=(.74*body+.074*breath+.171*breath*exp(-14*t))*(1-exp(-36*t))*(.96+.048*sin(9.7*t)+.022*sin(31*t))
     break
    }
    case 'glass':
     x=(sin(u)+.246*sin(u*3.996)*exp(-4*t)+.082*sin(u*9.02)*exp(-17*t))*(.78+.155*sin(23*t))*exp(-1.26*t)
     break
    case 'dawn':
     x=.41*(sin(u+.16*sin(26*t))+sin(.995*u)+.47*sin(u*1.999)+.27*sin(u*2.992))*exp(-.55*t)
     x*=1-exp(-76*t)
     break
    case 'prism':{
     // Triple detuned oscillators through a slow-closing low-pass envelope.
     const phase=u+.09*sin(29*t)-.38*(1-exp(-54*t))
     const overtone=.18*exp(-3*t)+.16
     x=.3*(sin(phase)+sin(phase*1.0041)+sin(phase*.9949))
     x+=overtone*(sin(phase*2.008)+.86*sin(phase*1.99)+.51*sin(phase*3)+.3*sin(phase*4.03))
     x*=exp(-t*.43)*(1-exp(-37*t))
     break
    }
    case 'pad':
     x=.31*(sin(u)+sin(u*1.0031)+sin(.9977*u)+.21*sin(u*2.002))*(1-exp(-3.1*t))*(.93+.07*sin(5.7*t))
     break
    case 'upright':{
     const v=u+.22*(1-exp(-35*t))
     x=(sin(v)+.36*sin(2.003*v)*exp(-1.89*t)+.2*sin(3.006*v)*exp(-3.3*t)+.41*grain*exp(-25*t))*exp(-1.42*t)
     break
    }
    case 'sub':
     x=(sin(u)+(.49*sin(2*u)+.25*sin(u*3.001))*exp(-5*t))*exp(-.77*t)
     break
    case 'ride':
     x=.15*(sin(t*7238)+sin(t*13411)+sin(t*9187)+sin(t*19432)+sin(t*25341))*exp(-4.2*t)+breath*exp(-12*t)
     break
    case 'kick':
     x=(sin(tau*(55*t+2.71*(1-exp(-34*t))))+.19*velvet*exp(-116*t))*exp(-11.8*t)
     break
    case 'rim':
     x=(sin(3179*t)+.49*sin(7251*t)+.17*sin(14099*t)+.43*breath)*exp(-58*t)
     break
    case 'hat':x=(white-velvet)*exp(-31*t);break
    case 'snare':x=(.39*white+.91*breath+.58*sin(1211*t)*exp(-26*t))*exp(-14*t);break
    case 'brush':x=(1.42*breath+.59*grain+.22*sin(1093*t))*exp(-17*t);break
    case 'wash':x=(1.37*breath+.37*velvet)*sin(Math.PI*t/sec)**3;break
   }
   data[i]=x*Math.min(1,t*(root?161:690),(sec-t)*25)
  }
  cache.set(key,buf)
  return buf
 }
 function bus(ctx,to,level=1){
  const g=ctx.createGain();g.gain.value=level;g.connect(to);return g
 }
 // Short stereo room with isolated early reflections and a diffuse tail.
 function hall(ctx){
  if(cache.has('room'))return cache.get('room')
  const buf=ctx.createBuffer(2,Math.round(ctx.sampleRate*1.83),ctx.sampleRate)
  const r=random(804)
  for(let side=0;side<2;side++){
   const data=buf.getChannelData(side)
   let n=0
   for(let i=Math.floor(ctx.sampleRate*.017);i<data.length;i++){
    const t=i/ctx.sampleRate
    n+=(r()*2-1-n)*.37
    data[i]=n*exp(-3.71*t)
   }
   for(const ms of [21,39,68,103])data[Math.round(ctx.sampleRate*(ms+side*7)/1000)]=1.8
  }
  cache.set('room',buf);return buf
 }
 function play(ctx,to,e,base){
  const root=e.key?Math.round(e.key/7)*7:0
  const ratio=2**((e.key-root+e.drift/100)/12)
  const start=base+e.at,releaseTime=release[e.voice]||.1
  const elapsed=Math.max(0,ctx.currentTime-start)
  if(elapsed>=e.hold+releaseTime)return
  const buffer=sample(ctx,e.voice,root)
  if(elapsed*ratio>=buffer.duration)return
  const s=ctx.createBufferSource(),pan=ctx.createStereoPanner(),g=bus(ctx,pan,e.level)
  s.buffer=buffer;s.playbackRate.value=ratio
  pan.pan.value=e.pan
  pan.connect(to);s.connect(g)
  const tail=start+e.hold
  g.gain.setValueAtTime(e.level,Math.max(0,tail))
  g.gain.exponentialRampToValueAtTime(.000001,Math.max(.001,tail+releaseTime))
  s.start(Math.max(0,start),elapsed*ratio);s.stop(tail+releaseTime+.015)
 }
 function create(ctx,to,track,take,quiet,duration){
  const {events,beat,station}=score(track,take,quiet,duration)
  // LUFS-matched against the 13 records; afterglow sits about 3.5 dB below.
  const trim=quiet?(station===3?1.68:1.93):track===5?2.44:[1.94,2.72,2.01,1.74,1.95][station]
  // A soft tape ceiling catches coincident bass, piano and drum transients.
  const tape=ctx.createWaveShaper()
  tape.curve=Float32Array.from({length:1025},(_,i)=>{
   const x=i/512-1,m=Math.abs(x)
   return m<=.52?x:Math.sign(x)*(.52+.28*Math.tanh((m-.52)/.28))
  })
  tape.connect(to)
  const output=bus(ctx,tape,trim),space=ctx.createConvolver()
  space.buffer=hall(ctx);space.connect(bus(ctx,output,quiet||station===1?.284:.189))
  const input=bus(ctx,output)
  input.connect(space)
  const dark=ctx.createBiquadFilter()
  dark.type='lowpass';dark.frequency.value=1760;input.connect(dark)
  for(const side of [-1,1]){
   const echo=ctx.createDelay(1.4),pan=ctx.createStereoPanner()
   echo.delayTime.value=beat*(side<0?.5:.75);pan.pan.value=side*.61
   dark.connect(echo).connect(pan).connect(bus(ctx,output,station===3?.099:.06))
  }
  let cluster,base,cursor=0
  function unlink(){
   if(!cluster)return
   const old=cluster
   old.gain.setTargetAtTime(0,ctx.currentTime,.019)
   setTimeout(()=>old.disconnect(),180);cluster=null
  }
  function sync(position,ahead=2.7){
   const at=ctx.currentTime-position
   if(!cluster||Math.abs(at-base)>.22){
    unlink();base=at;cursor=0;cluster=bus(ctx,input)
    while(cursor<events.length&&events[cursor].at<position-6)cursor++
   }
   while(cursor<events.length&&events[cursor].at<position+ahead)play(ctx,cluster,events[cursor++],base)
  }
  return {sync,hold:unlink,dispose(){unlink();output.disconnect();tape.disconnect()},
   get title(){return (quiet?T('Afterglow','微光独奏','余韻'):T(...labels[station]))+' · '+String(take).padStart(2,'0')}}
 }
 // Two scraps of field tape recorded outside the alley noodle shop.
 function signature(ctx,cat){
  const key=cat?'purr':'rail'
  if(cache.has(key))return cache.get(key)
  const buf=ctx.createBuffer(2,4.65*rate,rate)
  for(let side=0;side<2;side++){
   const data=buf.getChannelData(side),r=random(8123*side+3274)
   let low=0,mid=0
   for(let i=0;i<data.length;i++){
    const t=i/rate,white=r()*2-1
    low+=(white-low)*.023;mid+=(white-mid)*.27
    const width=side?1:-1
    let out
    if(cat){
     const p=tau*(25*t+.38*sin(3.6*t)+.21*sin(1.4*t))
     const pulse=(.5+.5*sin(p))**2
     const breath=.76+.22*sin(t*3.3)
     out=(.28*sin(3*p)+.18*sin(4*p+.17)+.13*sin(6*p)+1.14*low+.25*mid)*pulse*breath
     if(t>2.23&&t<2.94){
      const d=t-2.23,u=tau*(473*d+15.1*(1-exp(-12*d))-80*d*d)
      out+=sin(d*Math.PI/.71)**1.22*(.154*sin(u)+.079*sin(2*u)+.036*sin(3*u)+.015*mid)
     }
    }else{
     const v=t+width*.009,near=v-2.2
     const position=Math.tanh(near*.91)
     const rumble=(low*1.21+mid*.184+.083*sin(v*451+sin(v*14))+.038*sin(1289*v))*exp(-.4*near**2)
     const pair=(v+.1)%.414,d=pair>.147?pair-.147:pair
     const rail=(.29*sin(d*1274)+.15*sin(d*3921)+.74*mid)*exp(-40*d)
     const whistle=tau*(v-.026*Math.log(Math.cosh(near*1.2)))
     const distant=(.086*sin(whistle*391)+.035*sin(whistle*587))*exp(-3.3*(v-1.14)**2)
     out=(rumble+rail*(.74+.22*sin(2*v))+distant)*(.8+width*.27*position)
    }
    data[i]=out*Math.min(1,t*3,(4.65-t)*2.4)
   }
  }
  cache.set(key,buf);return buf
 }
 return {create,signature}
})()
