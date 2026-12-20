// Each scene has a voicing in semitones above D2 and a pulse period in seconds.
// The outer voices stay open to leave space for the glass phrases and narration.
const scores={
  sky:[0,7,14,19,24,8], system:[0,7,14,19,28,7], sun:[-2,5,14,17,22,5],
  mercury:[2,9,14,21,24,4], venus:[3,10,15,22,29,7], earth:[5,12,16,19,26,8],
  moon:[0,12,17,21,26,10], mars:[0,7,15,17,22,6], jupiter:[-4,3,10,15,19,9],
  saturn:[-2,5,12,17,26,9], uranus:[2,9,17,21,28,11], neptune:[-5,2,10,14,24,12],
  binary:[0,7,16,21,26,4], giant:[-5,2,7,15,22,8], nova:[3,10,17,19,24,5],
  pulsar:[2,9,12,16,24,3], abyss:[-5,2,10,14,19,16], galaxy:[-2,5,14,19,26,13],
  helix:[-2,5,12,21,28,14], crab:[-5,2,9,17,24,4],
  pillars:[3,10,14,22,27,10], rho:[5,12,19,21,26,9], ring:[0,7,12,21,26,11],
  cliffs:[3,10,17,22,24,9], casa:[-2,5,10,14,24,8], phantom:[0,7,15,22,26,13],
  quintet:[5,12,17,24,28,12], cartwheel:[-2,5,14,17,24,9], smacs:[-5,2,12,19,22,14],
  cancri:[0,7,15,19,26,6], kepler:[3,10,17,22,26,7], cobalt:[-2,5,12,14,22,10],
  proxima:[-5,2,10,17,24,11], drift:[5,12,17,21,28,12]
}
const hz=note=>440*2**((note-31)/12)

function orchestra(ctx){
  const gain=(value,output)=>{
    const node=ctx.createGain()
    node.gain.value=value
    node.connect(output)
    return node
  }
  const pan=(value,output)=>{
    if(!ctx.createStereoPanner)return output
    const node=ctx.createStereoPanner()
    node.pan.value=value
    node.connect(output)
    return node
  }
  const tone=(frequency,start,output,wave)=>{
    const osc=ctx.createOscillator()
    osc.frequency.value=frequency
    if(wave)osc.setPeriodicWave(wave)
    osc.connect(output)
    osc.start(start)
    return osc
  }

  // A stereo diffuse tail made locally, with different reflections in each ear.
  const volume=gain(0,ctx.destination), mix=gain(.78,volume)
  const reverb=ctx.createConvolver(), impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*3.2),ctx.sampleRate)
  for(let channel=0;channel<2;channel++){
    const samples=impulse.getChannelData(channel)
    let sample=0
    for(let i=0;i<samples.length;i++){
      const t=i/ctx.sampleRate
      sample=.65*sample+.35*(Math.random()*2-1)
      samples[i]=sample*Math.min(1,t*24)*Math.exp(-2.1*t)
    }
  }
  reverb.buffer=impulse
  mix.connect(reverb)
  reverb.connect(gain(.58,volume))

  // Microdetuned pairs breathe independently. The bass stays centered.
  const wave=ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.46,.13,.09,.025,.02]))
  function pad(score){
    const bus=gain(0,mix), sources=[], now=ctx.currentTime
    bus.gain.setTargetAtTime(1,now,.6)
    const pulse=score[5]
    for(let i=0;i<5;i++){
      const level=[.022,.015,.011,.009,.006][i]
      const voice=gain(level,pan([0,-.23,.29,-.48,.57][i],bus))
      sources.push(tone((i===4?1:.32+i*.077)/pulse,now,gain(level*.53,voice.gain)))
      const f=hz(score[i])
      for(const detune of [-1,1])sources.push(tone(f*(1+detune*.0016),now,voice,wave))
    }
    return ()=>{
      bus.gain.setTargetAtTime(0,ctx.currentTime,.36)
      for(const osc of sources)osc.stop(ctx.currentTime+3)
    }
  }

  // Upper, slightly inharmonic partials fade before the fundamental.
  function glass(note,delay,position,accent,output=mix){
    const out=pan(position,output), start=ctx.currentTime+delay
    const attack=accent ? .018 : .38, decay=accent?1.8:5.8
    for(const [ratio,level,length] of [[1,1,1],[2.006,.22,.62],[3.97,.085,.36]]){
      const node=gain(0,out), end=start+attack+length*decay
      node.gain.setValueAtTime(0,start)
      node.gain.linearRampToValueAtTime((accent ? .047 : .022)*level,start+attack)
      node.gain.exponentialRampToValueAtTime(.00001,end)
      tone(hz(note)*ratio,start,node).stop(end+.03)
    }
  }

  // Two soft bands of wind drift apart as the camera enters the rings.
  function ringPass(){
    const bus=gain(0,mix), ice=gain(.12,bus), sources=[]
    const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    const winds=[-1,1].map(side=>{
      const air=ctx.createBufferSource(), filter=ctx.createBiquadFilter()
      air.buffer=noise
      air.loop=true
      air.playbackRate.value=1+side*.09
      filter.type='bandpass'
      filter.Q.value=.8
      filter.frequency.value=110
      const position=pan(0,bus), swell=gain(.075,position)
      air.connect(filter).connect(swell)
      air.start()
      sources.push(air,tone(.25+side*.064,ctx.currentTime,gain(.033,swell.gain)))
      return depth=>{
        position.pan?.setTargetAtTime(side*.87*depth,ctx.currentTime,.17)
        filter.frequency.setTargetAtTime(110+(460+side*160)*depth,ctx.currentTime,.17)
      }
    })
    let sparkle
    function glint(){
      const note=scores.saturn[1+Math.floor(Math.random()*4)]+36
      glass(note,0,Math.random()*1.8-.9,true,ice)
      sparkle=setTimeout(glint,2300+Math.random()*4300)
    }
    return {
      set(depth){
        bus.gain.setTargetAtTime(depth,ctx.currentTime,.12)
        for(const wind of winds)wind(depth)
        if(depth>.55){
          if(!sparkle)sparkle=setTimeout(glint,700+Math.random()*800)
        }else{
          clearTimeout(sparkle)
          sparkle=null
        }
      },
      stop(){for(const source of sources)source.stop()}
    }
  }
  let pass, release, lastDepth=0
  function rings(depth){
    if(depth===lastDepth)return
    lastDepth=depth
    clearTimeout(release)
    pass??=ringPass()
    pass.set(depth)
    // Let the fade finish, reusing the voices if the camera reverses.
    if(!depth)release=setTimeout(()=>{pass.stop();pass=null},1100)
  }

  let fadeOut, timer, change, lastCue=-1
  function play(score){
    clearTimeout(timer)
    clearTimeout(change)
    fadeOut?.()
    fadeOut=pad(score)
    const notes=score.slice(1,5).map(n=>n+12)
    let previous=0
    function phrase(){
      previous=(previous+1+Math.floor(Math.random()*3))%4
      const direction=Math.random()-.5
      glass(notes[previous],0,direction,false)
      if(Math.random()<.57)glass(notes[(previous+2)%4],.7+Math.random()*.85,-direction,false)
      timer=setTimeout(phrase,score[5]*(470+Math.random()*510))
    }
    timer=setTimeout(phrase,950)
  }
  return {
    rings,
    start(score){
      volume.gain.setTargetAtTime(1,ctx.currentTime,.15)
      play(score)
    },
    shift(score){
      clearTimeout(change)
      change=setTimeout(()=>play(score),175)
    },
    hush(){
      rings(0)
      clearTimeout(timer)
      clearTimeout(change)
      volume.gain.setTargetAtTime(0,ctx.currentTime,.022)
      fadeOut?.()
      fadeOut=null
    },
    discover(score){
      if(ctx.currentTime-lastCue<.58)return
      lastCue=ctx.currentTime
      glass(score[0]+24,0,-.3,true)
      glass(score[0]+31,.107,0,true)
      glass(score[2]+24,.24,.29,true)
    }
  }
}

export function soundscape(){
  let enabled=false, ctx, synth, score=scores.sky, playing=false, silence, revision=0
  let ringDepth=0
  function close(){
    ctx?.close().catch(()=>{})
    ctx=synth=null
  }
  async function sync(){
    const request=++revision
    clearTimeout(silence)
    if(!enabled||document.hidden){
      playing=false
      if(ctx){
        synth.hush()
        silence=setTimeout(()=>enabled?ctx.suspend().catch(()=>{}):close(),190)
      }
      return enabled
    }
    if(playing&&ctx?.state==='running')return true
    let timeout
    try{
      if(!ctx||ctx.state==='closed'){
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        synth=orchestra(ctx)
      }
      if(ctx.state!=='running'){
        await Promise.race([ctx.resume(),new Promise((_,reject)=>{timeout=setTimeout(reject,1800)})])
      }
      if(request!==revision)return enabled
      if(ctx.state!=='running')throw new Error('Audio unavailable')
      synth.start(score)
      synth.rings(ringDepth)
      playing=true
    }catch{
      if(request===revision){
        enabled=playing=false
        document.removeEventListener('visibilitychange',sync)
        close()
      }
    }finally{clearTimeout(timeout)}
    return enabled
  }
  return {
    async enable(value){
      enabled=!!value
      if(enabled)document.addEventListener('visibilitychange',sync)
      else document.removeEventListener('visibilitychange',sync)
      return sync()
    },
    scene(id){
      const next=Object.hasOwn(scores,id)?scores[id]:scores.sky
      if(next===score)return
      score=next
      ringDepth=0
      if(playing){
        synth.rings(0)
        synth.shift(score)
      }
    },
    rings(depth){
      if(score!==scores.saturn)return
      ringDepth=Number.isFinite(depth)?Math.max(0,Math.min(depth,1)):0
      if(playing&&!document.hidden)synth.rings(ringDepth)
    },
    discover(){if(playing&&!document.hidden)synth.discover(score)}
  }
}
