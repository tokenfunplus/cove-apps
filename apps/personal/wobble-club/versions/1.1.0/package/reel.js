/* Wobble Club • a ten-second portrait cut of one saved meet. */
(() => {
  'use strict'
  const width=720, height=1280, duration=10
  const navy='#16254c', red='#e83035', corn='#ffcb1c', lilac='#a3afff', paper='#fff2de'
  const colors=['#222137','#ffca0b','#e53643','#6481ef','#53be9f','#f185a0']
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
  const mix=(a,b,t)=>a+(b-a)*t
  const pop=t=>1-(1-clamp(t))**3*Math.cos(5*clamp(t))
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})

  function box(c,x,y,w,h,color,r=4,line=0,edge=navy){
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    if(color){c.fillStyle=color;c.fill()}
    if(line){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
  }
  function text(c,str,x,y,size,max,color=navy,notes=false){
    c.save()
    const wide=/[^\x00-\xff]/.test(str)
    c.fillStyle=color
    c.font=(wide?'italic 900 ':'')+size+'px '+(notes?'Notes':'Varsity')+', "PingFang SC", system-ui, sans-serif'
    c.textAlign='center'
    c.textBaseline='alphabetic'
    c.translate(x,y)
    const m=c.measureText(str)
    c.scale(Math.min(1,max/(m.width||1)),wide ? .85 : 1)
    c.fillText(str,0,0)
    c.restore()
  }
  function strip(c,x,y,w,h,color,angle,label,size,ink=navy){
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    box(c,-w/2,-h/2+6,w,h,'#5f321d41',8)
    box(c,-w/2,-h/2,w,h,color,8)
    text(c,label,0,size*.34,size,w-32,ink)
    c.restore()
  }
  function sheetPaper(){
    const page=canvas(width,height)
    const c=page.getContext('2d')
    c.fillStyle=paper
    c.fillRect(0,0,width,height)
    c.fillStyle='#9bb2df54'
    for(let x=17;x<width;x+=42)c.fillRect(x,0,1.6,height)
    for(let y=30;y<height;y+=42)c.fillRect(0,y,width,1.6)
    for(let row=0;row<2;row++)for(let x=row*22;x<width;x+=44){
      c.fillStyle=navy
      c.fillRect(x,row*22,22,22)
      c.fillRect(x,height-44+row*22,22,22)
    }
    const data=c.getImageData(0,0,width,height)
    let seed=939
    for(let i=0;i<data.data.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const amount=(seed>>>28)-8
      data.data[i]+=amount;data.data[i+1]+=amount;data.data[i+2]+=amount
    }
    c.putImageData(data,0,0)
    return page
  }

  // Keep actual poses and discrete event flags. Match moving props by id and
  // unwrap stride angles when snapshots straddle the end of a step cycle.
  function pose(a,b,t,key=''){
    if(typeof a==='number' && typeof b==='number'){
      if(key==='phase'||key==='roll'){
        const angle=b-a
        return a+t*Math.atan2(Math.sin(angle),Math.cos(angle))
      }
      if(!['id','steps','winner','berries','target','mistakes','saves','dents'].includes(key))return mix(a,b,t)
    }
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
      if(Array.isArray(a)){
        if(a.length!==b.length && key==='debris')return t<.5?a:b
        return a.map((v,i)=>{
          const next=v?.id==null?b[i]:b.find(item=>item.id===v.id)
          return !next || next.type!==v.type?v:pose(v,next,t)
        })
      }
      const frame={...a}
      for(const k of Object.keys(a))frame[k]=pose(a[k],b[k],t,k)
      if(b.steps>a.steps && Number.isFinite(a.phase)){
        const turns=Math.round(((b.steps-a.steps)*Math.PI+a.phase-b.phase)/(2*Math.PI))
        frame.phase=mix(a.phase,b.phase+turns*2*Math.PI,t)
      }
      return frame
    }
    return t<.5?a:b
  }
  function sample(frames,t){
    const index=clamp(t)*(frames.length-1), i=Math.floor(index)
    return i===frames.length-1?frames[i]:pose(frames[i],frames[i+1],index-i)
  }

  // Replay the original coordinates in stroke order. A completed character is
  // swapped in only after the final mark; generated details are never input.
  function sketch(a){
    const lines=a.ink||[]
    const sheet=canvas(480,320), c=sheet.getContext('2d')
    const total=lines.reduce((n,line)=>n+line.length/2-1,0)
    let x0=480,y0=320,x1=0,y1=0
    for(const line of lines)for(let i=2;i<line.length;i+=2){
      x0=Math.min(x0,line[i]);x1=Math.max(x1,line[i])
      y0=Math.min(y0,line[i+1]);y1=Math.max(y1,line[i+1])
    }
    const scale=Math.min(2.3,266/(x1-x0+25),214/(y1-y0+25))
    return (out,f)=>{
      if(!total)return
      c.clearRect(0,0,480,320)
      let left=Math.max(1,Math.ceil(f*total)),x,y
      c.lineCap=c.lineJoin='round'
      for(const line of lines){
        const n=Math.min(line.length/2-1,left)
        const color=colors[line[0]]
        c.globalCompositeOperation=color?'source-over':'destination-out'
        c.lineWidth=line[1]
        c.strokeStyle=color||navy
        c.beginPath()
        c.moveTo(line[2],line[3])
        for(let j=1;j<=n;j++){
          x=line[j*2];y=line[j*2+1]
          c.lineTo(x+.01,y)
        }
        c.stroke()
        left-=n
        if(!left)break
      }
      out.save()
      out.scale(scale,scale)
      out.translate(-(x0+x1)/2,-(y0+y1)/2)
      out.drawImage(sheet,0,0)
      out.translate(x,y)
      out.rotate(.67)
      out.scale(1/scale,1/scale)
      box(out,-10,-83,20,68,corn,4,3)
      out.fillStyle=navy
      out.fill(new Path2D('M-9 -16 L0 2 L9 -16Z'))
      out.restore()
    }
  }
  function director({issue,bg,zh=false,showNames=false,picks=issue.picks}){
    const {team,end}=issue
    const t=(en,cn)=>zh?cn:en
    const eventName=Post.title(end.event,zh).toUpperCase()
    const grid=sheetPaper()
    const race=issue.race?.length>1?issue.race:[...issue.frames,end].sort((a,b)=>a.time-b.time)
    const clip=issue.clip?.length>1?issue.clip:[issue.crossing||end]
    const span=clip.at(-1).time-clip[0].time
    const flight=clip.filter(s=>s.cake?.stage==='flying')
    const stumble=clip.find(s=>s.players.some(p=>p.stumble||p.split||p.roll))
    const focus=flight.length?(flight[0].time+flight.at(-1).time)/2:
      stumble?stumble.time+.24:clip[0].time+span/2
    const interval=Math.min(span,1.125)
    const start=clamp(focus-interval/2,clip[0].time,clip.at(-1).time-interval)
    function replay(u){
      // Show the incident at half speed even if the host sampled unevenly.
      const time=start+u*interval
      const i=clip.findIndex(p=>p.time>=time)
      if(i<1)return i===0?clip[0]:clip.at(-1)
      return pose(clip[i-1],clip[i],(time-clip[i-1].time)/(clip[i].time-clip[i-1].time))
    }
    const shots=picks.map(i=>{
      const shot=canvas(960,540)
      const c=shot.getContext('2d')
      c.scale(.6,.6)
      Scene.draw(c,issue.frames[i]||end,team,{bg,zh,labels:false})
      return shot
    })
    const print=Post.print(issue,bg,{zh,showNames,picks,width:648})
    const sketches=team.map(sketch)
    const scene=canvas(1600,900), track=scene.getContext('2d')
    const result=end.event==='cake'?Post.seconds(end.time,zh)+'   ·   '+end.saves+t(end.saves===1?' SAVE':' SAVES',' 次救回'):
      end.event==='sofa'?Post.seconds(end.players[0].score,zh)+'   ·   '+end.dents+t(end.dents===1?' DENT':' DENTS',' 次磕碰'):
      end.players.map((p,i)=>'P'+(i+1)+'  '+(end.event==='jump'&&p.finish?p.height+' cm':Post.seconds(p.finish&&p.score,zh))).join('   ·   ')
    const quip={
      cake:t('Protect the frosting!','奶油，撑住啊！'),
      sprint:t('Who packed those legs?','谁给它装的腿？'),
      tea:t('Save the last sip!','最后一口，别洒！'),
      sofa:t('Pivot! Pivot!','转弯！快转弯！'),
      metro:t('Hold the doors!','等等，别关门！'),
      jump:t('Gravity, take five.','地心引力，休息一下。'),
      runway:t('Act natural.','假装一切都很顺利。'),
      hotpot:t('Mind the broth!','当心锅底！')
    }[end.event]
    const replayLine=flight.length && clip.some(s=>s.players.some(p=>p.cream))?
      t('One frosting hat, please!', '谁点的奶油帽？'):t('Did you see that?', '刚才那一下，看清了吗？')
    function intro(c,sec){
      text(c,t('MEET THE TEAM','选手登场'),360,258,101,650,red)
      for(let i=0;i<2;i++){
        const a=team[i]
        const u=clamp((sec-.24*i)/1.16)
        const step=pop((u-.64)/.36)
        c.save()
        c.translate(360+(i?1:-1)*45*(1-pop(sec/.42)),475+i*379)
        c.rotate((i ? .041 : -.035)+.012*Math.sin(sec*5+i))
        box(c,-310,-146,628,326,'#78371f3d',18)
        box(c,-316,-155,632,325,i?'#e9eaff':'#fff3b7',18,6)
        box(c,-80,-174,160,38,'#f5c482b2',3)
        strip(c,-165,-49,185,105,i?lilac:corn,-.06,'P'+(i+1),96)
        const tag=showNames && a.name?a.name:
          a.leg<.31?t('TINY STEPS','小短腿'):a.leg>.68?t('LONG LEGS','大长腿'):t('QUICK FEET','飞毛腿')
        text(c,tag,-165,75,45,233,navy,showNames)
        c.translate(136,4)
        if(u<.72 && a.ink?.length)sketches[i](c,clamp(u/.72))
        else {
          const s=Math.min(.78,265/Artists.height(a))
          const reveal=a.ink?.length ? .7+.3*step : 1
          const y=Artists.height(a)*s*.47
          c.fillStyle='#6e3c3c36'
          c.beginPath();c.ellipse(5,y+3,105,9,0,0,Math.PI*2);c.fill()
          Artists.paint(c,a,{x:0,y,s:s*reveal,phase:sec*9+i*2,run:.93,lean:.08,lift:Math.sin(clamp((u-.72)/.28)*Math.PI)*30})
        }
        c.restore()
      }
      strip(c,360,1118,542,80,navy,-.02,eventName,59,paper)
    }
    function action(c,sec,slow){
      const u=slow?(sec-5.25)/2.25:(sec-2.25)/3
      const frame=slow?replay(u):sample(race,u)
      Scene.draw(track,frame,team,{bg,zh,labels:false,reduced:false})
      const head=!slow?eventName:span?t('SLOW MO','慢镜头'):t('PHOTO FINISH','冲线瞬间')
      text(c,head,360,264,107,650,slow?navy:red)
      const zoom=slow?1.07+.07*u:1.01
      const w=1600/zoom,h=w*9/16
      c.drawImage(scene,800-w/2,450-h/2,w,h,18,319,684,385)
      box(c,18,319,684,385,null,4,8)
      strip(c,126,320,166,57,slow?red:navy,-.05,Number(frame.time).toFixed(2)+' s',39,paper)
      if(slow && span>=1.125)strip(c,603,320,145,57,navy,.046,'0.5 ×',39,paper)
      strip(c,360,750,606,80,corn,-.027,slow?replayLine:quip,49)
      for(let i=0;i<2;i++){
        c.save()
        c.translate(192+336*i,967+(i?4:-4))
        c.rotate(i ? .045 : -.036)
        box(c,-148,-137,310,307,'#703e284d',6)
        box(c,-156,-149,312,308,'#fffaf0',6,4)
        const picture=slow?shots[i]:scene, scale=picture.width/1600
        const p=(slow?(issue.frames[picks[i]]||end):frame).players[i]
        const crop=clamp(Artists.height(team[i])*p.s+145,315,628)*(slow?1.15-u*.12:1)
        const x=clamp(p.x-crop*.55,0,1600-crop*1.1)
        const y=clamp(p.y-p.lift-crop*.86,0,900-crop)
        c.drawImage(picture,x*scale,y*scale,crop*1.1*scale,crop*scale,-144,-137,288,262)
        strip(c,0,138,195,58,i?lilac:corn,-.035,
          showNames&&team[i].name?team[i].name:'P'+(i+1),42)
        c.restore()
      }
      const progress=clamp(frame.progress||0)
      box(c,70,1178,580,15,'#c5b398',7)
      if(progress>0)box(c,70,1178,580*progress,15,red,7)
    }
    function ending(c,sec){
      const u=sec-7.5
      c.save()
      c.translate(360,602+260*(1-pop(u/.42)))
      c.rotate(-.027+.04*(1-pop(u/.75)))
      const z=.92+.05*pop(u/.48)+u*.012
      c.scale(z,z)
      box(c,-315,-417,648,864,'#5a2c2370',5)
      c.drawImage(print,-324,-432)
      box(c,-324,-432,648,864,null,4,4)
      c.restore()
      strip(c,360,1130,588,82,navy,-.019,result,54,paper)
      for(let j=0;j<45;j++){
        const x=360+(j%2?1:-1)*(270+Math.sin(j*13.6)*66)+24*Math.sin(j+u*4)
        const y=(j*179+u*(241+80*Math.cos(j*7)))%1230
        c.save();c.translate(x,y);c.rotate(j+u*5)
        box(c,-11,-5,22,10,[red,corn,lilac,'#20af91'][j%4],2)
        c.restore()
      }
    }
    return (target,seconds)=>{
      const c=target.getContext('2d')
      const now=clamp(seconds,0,duration)
      c.save()
      c.scale(target.width/width,target.height/height)
      c.drawImage(grid,0,0)
      text(c,'WOBBLE',120,130,60,180)
      text(c,'CLUB',273,130,60,106,red)
      box(c,340,99,139,7,navy,3)
      text(c,'NO. '+String(issue.id).padStart(3,'0'),589,125,46,185)
      if(now<2.25)intro(c,now)
      else if(now<7.5)action(c,now,now>=5.25)
      else ending(c,now)
      // A painted wipe ties the cut from the desk to the track and the paper.
      for(const cut of [2.25,5.25,7.5]){
        if(Math.abs(now-cut)>.15)continue
        c.save();c.translate(360+(now-cut)*6700,640);c.rotate(-.116)
        box(c,-530,-800,1060,1600,navy)
        box(c,-493,-800,986,1600,corn)
        text(c,'WOBBLE!',0,693,145,653,red)
        c.restore()
      }
      c.restore()
    }
  }

  // The installed host accepts PNG via media.export, with a 32 MiB per-file
  // ceiling. Use a shared adaptive palette and transparent deltas between
  // frames. Every chunk, including the first still frame, is standard PNG.
  const crcTable=Uint32Array.from({length:256},(_,i)=>{
    for(let k=0;k<8;k++)i=(i&1)?(0xedb88320^(i>>>1)):i>>>1
    return i
  })
  function words(...values){
    const bytes=new Uint8Array(values.length*4), view=new DataView(bytes.buffer)
    values.forEach((n,i)=>view.setUint32(i*4,n))
    return bytes
  }
  function chunk(type,data){
    const out=new Uint8Array(12+data.length)
    out.set(words(data.length))
    out.set(new TextEncoder().encode(type),4)
    out.set(data,8)
    let crc=0xffffffff
    for(let i=4;i<out.length-4;i++)crc=crcTable[(crc^out[i])&255]^(crc>>>8)
    out.set(words(~crc),out.length-4)
    return out
  }
  const bin=(p,i)=>((p[i]>>3)<<10)|((p[i+1]>>3)<<5)|(p[i+2]>>3)
  function palette(draw){
    const sample=canvas(180,320), c=sample.getContext('2d',{willReadFrequently:true})
    const count=new Int32Array(32768)
    for(const t of [.4,1.6,2.55,4,5.25,5.9,7,8.4,9.2]){
      draw(sample,t)
      const p=c.getImageData(0,0,180,320).data
      for(let i=0;i<p.length;i+=4)count[bin(p,i)]++
    }
    const colors=[]
    for(let i=0;i<count.length;i++)if(count[i])colors.push([i>>10,(i>>5)&31,i&31,Math.sqrt(count[i])])
    const groups=[colors]
    // Split each color range at a weighted median, with extra weight for
    // uncommon colors so a player's small, bright doodle keeps its character.
    for(let i=0;i<254;i++){
      const set=groups.shift()
      if(set.length<2){groups.push(set);continue}
      let channel=0,range=0
      for(let j=0;j<3;j++){
        let lo=31,hi=0
        for(const item of set){lo=Math.min(lo,item[j]);hi=Math.max(hi,item[j])}
        if(hi-lo>range){range=hi-lo;channel=j}
      }
      set.sort((a,b)=>a[channel]-b[channel])
      let half=set.reduce((n,p)=>n+p[3],0)/2, split=0
      while(half>0 && split<set.length-1)half-=set[split++][3]
      groups.push(set.slice(0,split),set.slice(split))
    }
    const table=new Uint8Array((groups.length+1)*3)
    groups.forEach((set,i)=>{
      const n=set.reduce((s,p)=>s+p[3],0)
      for(let k=0;k<3;k++)table[(i+1)*3+k]=Math.round(4+8*set.reduce((s,p)=>s+p[3]*p[k],0)/n)
    })
    const map=new Uint8Array(32768)
    for(let i=0;i<map.length;i++){
      const r=(i>>10)*8+4, g=((i>>5)&31)*8+4, b=(i&31)*8+4
      let best=Infinity
      for(let j=3;j<table.length;j+=3){
        const d=(r-table[j])**2+(g-table[j+1])**2+(b-table[j+2])**2
        if(d<best){best=d;map[i]=j/3}
      }
    }
    return {map,table}
  }
  const yieldPaint=()=>new Promise(resolve=>setTimeout(resolve,0))
  async function animatePNG(draw,signal,progress){
    const w=540,h=960,fps=12,frames=duration*fps
    const frame=canvas(w,h),c=frame.getContext('2d',{willReadFrequently:true})
    const {map,table}=palette(draw)
    const parts=[Uint8Array.of(137,80,78,71,13,10,26,10),
      chunk('IHDR',Uint8Array.of(...words(w,h),8,3,0,0,0)),
      chunk('PLTE',table),chunk('tRNS',Uint8Array.of(0)),chunk('acTL',words(frames,0))]
    const last=new Uint8Array(w*h),delta=new Uint8Array((w+1)*h)
    let sequence=0
    for(let n=0;n<frames;n++){
      signal.throwIfAborted()
      draw(frame,n/fps)
      const pixels=c.getImageData(0,0,w,h).data
      for(let y=0,i=0;y<h;y++){
        let j=y*(w+1)+1
        for(let x=0;x<w;x++,i++){
          const index=map[bin(pixels,i*4)]
          delta[j++]=last[i]===index?0:index
          last[i]=index
        }
      }
      const stream=new Blob([delta]).stream().pipeThrough(new CompressionStream('deflate'))
      const data=new Uint8Array(await new Response(stream).arrayBuffer())
      parts.push(chunk('fcTL',Uint8Array.of(...words(sequence++,w,h,0,0),0,1,0,fps,0,n?1:0)))
      if(!n)parts.push(chunk('IDAT',data))
      else{
        const bytes=new Uint8Array(data.length+4)
        bytes.set(words(sequence++));bytes.set(data,4)
        parts.push(chunk('fdAT',bytes))
      }
      if(n%3===0){
        progress(n/fps,frame)
        await yieldPaint()
      }
    }
    parts.push(chunk('IEND',new Uint8Array()))
    const file=new Blob(parts,{type:'image/png'})
    if(file.size>32*1048576)throw new Error('PNG too large')
    return file
  }
  function videoFormat(){
    if(!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream)return
    return ['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp9','video/webm']
      .find(type=>MediaRecorder.isTypeSupported(type))
  }
  function record(draw,preview,mimeType,signal,progress){
    return new Promise((resolve,reject)=>{
      draw(preview,0)
      const stream=preview.captureStream(30)
      const blocks=[]
      let recorder, raf, settled=false
      function done(error){
        if(settled)return
        settled=true
        cancelAnimationFrame(raf)
        for(const track of stream.getTracks())track.stop()
        if(error || !blocks.length)reject(error||new Error('No video frames'))
        else resolve(new Blob(blocks,{type:mimeType.split(';')[0]}))
      }
      signal.addEventListener('abort',()=>{
        if(recorder.state!=='inactive')recorder.stop()
        done(signal.reason)
      },{once:true})
      try{
        recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4_600_000})
        recorder.ondataavailable=e=>{if(e.data.size)blocks.push(e.data)}
        recorder.onerror=e=>done(e.error)
        recorder.onstop=()=>done()
        recorder.start()
        const start=performance.now()
        let previous=-1
        function next(time){
          if(settled)return
          try {
            const sec=clamp((time-start)/1000,0,duration)
            const frame=Math.floor(sec*30)
            if(frame>previous){
              draw(preview,sec)
              progress(sec)
              previous=frame
            }
            if(sec===duration)recorder.stop()
            else raf=requestAnimationFrame(next)
          }catch(error){done(error)}
        }
        raf=requestAnimationFrame(next)
      }catch(error){done(error)}
    })
  }
  function dataURL(file){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=()=>reject(reader.error)
      reader.readAsDataURL(file)
    })
  }
  function download(file,name){
    const href=URL.createObjectURL(file)
    Object.assign(document.createElement('a'),{download:name,href}).click()
    setTimeout(()=>URL.revokeObjectURL(href),30000)
  }

  function open(options){
    const {sheet,close,zh,issue}=options
    const t=(en,cn)=>zh?cn:en
    const draw=director(options)
    const host=Records.host
    const mime=host?null:videoFormat()
    const ext=mime?(mime.startsWith('video/mp4')?'mp4':'webm'):'png'
    const canSave=!!mime || (!!window.CompressionStream && (!host || Records.supports('media.export')))
    const format=mime?ext.toUpperCase():t('Animated PNG','动态 PNG')
    const play=t('Play','播放'), pause=t('Pause','暂停'), cancel=t('Cancel','取消')
    const title=t('Highlights','精彩集锦')
    const saveLabel=mime?t('Save video','保存视频'):t('Save animation','保存动图')
    const reduced=options.reduced??matchMedia('(prefers-reduced-motion: reduce)').matches
    sheet.dataset.page='reel'
    sheet.innerHTML=`
      <button type="button" class="circle" data-reel="close" aria-label="${t('Close','关闭')}">×</button>
      <div class="wr-stage">
        <canvas width="${width}" height="${height}" aria-label="${title}"></canvas>
        <div class="wr-tools">
          <h2>${title}</h2>
          <div class="wr-seek">
            <button type="button" data-reel="play"></button>
            <input aria-label="${t('Playback position','播放进度')}" type="range" min="0" max="${duration}" step=".05" value="0">
            <output>0 / 10s</output>
          </div>
          <button type="button" class="primary" data-reel="save" ${canSave?'':'hidden'}>${saveLabel}</button>
          <div class="wr-note" role="status"></div>
        </div>
      </div>`
    const preview=sheet.querySelector('canvas')
    const toggle=sheet.querySelector('[data-reel="play"]')
    const range=sheet.querySelector('input'), meter=sheet.querySelector('output')
    const save=sheet.querySelector('[data-reel="save"]')
    const note=sheet.querySelector('.wr-note')
    const normal=canSave?'9:16 · '+format+' · '+(mime?'720 × 1280':'540 × 960'):
      t('Preview only. This host can’t save animations.','当前环境仅支持预览。')
    note.textContent=normal
    let live=true,playing=false,sec=0,raf=0,start,job=null,interrupted=false
    function update(position,frame){
      sec=position
      range.value=position
      meter.value=Math.floor(position)+' / '+duration+'s'
      if(frame)preview.getContext('2d').drawImage(frame,0,0,width,height)
    }
    function setPlaying(next){
      playing=next
      cancelAnimationFrame(raf)
      toggle.textContent=playing?pause:play
      if(!playing)return
      if(sec>=duration)sec=0
      start=performance.now()-1000*sec
      function tick(now){
        if(!playing||!live)return
        const pos=clamp((now-start)/1000,0,duration)
        if(Math.floor(pos*30)!==Math.floor(sec*30) || pos===0){
          update(pos)
          draw(preview,sec)
        }
        if(pos===duration)setPlaying(false)
        else raf=requestAnimationFrame(tick)
      }
      raf=requestAnimationFrame(tick)
    }
    toggle.onclick=()=>setPlaying(!playing)
    preview.onclick=()=>{if(!job)setPlaying(!playing)}
    range.oninput=()=>{
      setPlaying(false)
      update(Number(range.value))
      draw(preview,sec)
    }
    save.onclick=async()=>{
      if(job){job.abort();return}
      setPlaying(false)
      interrupted=false
      job=new AbortController()
      const {signal}=job
      save.classList.remove('primary')
      save.textContent=cancel
      range.disabled=toggle.disabled=true
      note.textContent=t('Making your ','正在生成 ')+format+'…'
      try {
        const file=mime?await record(draw,preview,mime,signal,update):await animatePNG(draw,signal,update)
        signal.throwIfAborted()
        update(duration)
        draw(preview,duration)
        const name='Wobble-Club-'+issue.id+'.'+ext
        if(host){
          const dataUrl=await dataURL(file)
          signal.throwIfAborted()
          save.disabled=true
          save.textContent=t('Review','确认保存')
          note.textContent=t('Check the save request.','请确认保存请求。')
          const reply=await host.media.export({name,dataUrl})
          if(!reply?.downloaded){note.textContent=t('Save cancelled.','已取消保存。');return}
        }else download(file,name)
        note.textContent=t('Download started.','已开始下载。')+' · '+format
      }catch{
        if(signal.aborted)note.textContent=interrupted?t('Interrupted. Tap to retry.','生成中断，可重试。'):normal
        else note.textContent=t('Check your files before retrying.','未能确认保存，请检查文件后再试。')
      }finally{
        job=null
        save.disabled=range.disabled=toggle.disabled=false
        save.textContent=saveLabel
        save.classList.add('primary')
      }
    }
    function visibility(){
      if(!document.hidden)return
      setPlaying(false)
      if(job&&!save.disabled){interrupted=true;job.abort()}
    }
    document.addEventListener('visibilitychange',visibility)
    sheet.addEventListener('close',()=>{
      live=false
      cancelAnimationFrame(raf)
      job?.abort()
      document.removeEventListener('visibilitychange',visibility)
      if(sheet.dataset.page==='reel'&&!sheet.open)sheet.replaceChildren()
    },{once:true})
    sheet.querySelector('[data-reel="close"]').onclick=()=>close()
    draw(preview,0)
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=0
    setPlaying(!reduced)
  }
  window.Reel={open}
})()
