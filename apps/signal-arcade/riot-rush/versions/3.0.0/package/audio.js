// Each impact has a sharp transient and a separate body. Pitch only varies on effects.
const Mixer = (() => {
  const cuts={
    jab:["hits",.729,.18],cross:["hits",2.22,.2],boot:["hits",0,.22],slamFx:["hits",2.98,.91],zap:["hits",6,.72],
    click:["foley",.75,.15], wind:["foley",1.56,.175], spark:["foley",2.56,.63], rubble:["foley",3.93,1.32],
    thud:["foley",3.22,.56],clang:["foley",5.31,.6],roar:["foley",6,1.5], crowd:["foley",7.68,3.12]
  };
  let ctx,master,bed,enabled=true,playing=false,lastCall=-5,voice,track;
  const data={},recent={};
  function level(){
    if(!ctx)return;
    master.gain.setTargetAtTime(enabled? .86:0,ctx.currentTime,.015);
    bed.gain.setTargetAtTime(playing?.32:.15,ctx.currentTime,.13);
    if(!enabled&&voice)voice.stop();
  }
  function start(){
    if(!enabled||!window.AudioContext)return;
    if(ctx){if(ctx.state==="suspended")ctx.resume().catch(()=>{});return}
    ctx=new AudioContext();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-11;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.13;
    master=ctx.createGain();bed=ctx.createGain();
    bed.connect(master).connect(limiter).connect(ctx.destination);
    level();
    for(const key of Object.keys(Records)){
      const raw=Uint8Array.from(atob(Records[key]),c=>c.charCodeAt(0));
      ctx.decodeAudioData(raw.buffer).then(buffer=>{
        data[key]=buffer;
        if(key==="music"){
          track=ctx.createBufferSource();track.buffer=buffer;track.loop=true;track.loopEnd=Math.min(56,buffer.duration);
          track.connect(bed);track.start();
        }
      }).catch(()=>{});
    }
  }
  function play(key,gain=.65,pitch=1,pan=0,delay=0){
    const [name,at=0,duration]=cuts[key]||[key];
    if(!enabled||!data[name]||ctx.currentTime-(recent[key]??-5)<.045)return;
    const src=ctx.createBufferSource(),vol=ctx.createGain(),time=ctx.currentTime+delay;
    recent[key]=ctx.currentTime;
    src.buffer=data[name];src.playbackRate.value=pitch;
    const seconds=(duration||src.buffer.duration)/pitch;
    vol.gain.setValueAtTime(gain,time);
    vol.gain.setValueAtTime(gain,time+seconds*.79);
    vol.gain.linearRampToValueAtTime(0,time+seconds);
    src.connect(vol);
    if(pan&&ctx.createStereoPanner){
      const stereo=ctx.createStereoPanner();stereo.pan.value=Rush.clamp(pan,-.7,.7);
      vol.connect(stereo).connect(master);
    }else vol.connect(master);
    src.start(time,at);src.stop(time+seconds);
    return src;
  }
  function call(name,force=false){
    if(!ctx||!enabled||!data[name]||(!force&&ctx.currentTime-lastCall<2.8))return;
    if(voice)voice.stop();
    lastCall=ctx.currentTime;
    voice=play(name,.86,1.025);
    bed.gain.cancelScheduledValues(lastCall);
    bed.gain.setTargetAtTime(.125,lastCall,.012);
    bed.gain.setTargetAtTime(playing?.32:.15,lastCall+data[name].duration,.18);
  }
  function event(key,obj,run){
    const r=.91+Math.random()*.19;
    switch(key){
      case "stage":play("crowd",.31);play("clang",.5);call(run.level?"hype":"round",true);break;
      case "boss":case "rage":play("roar",.62,.78);play("rubble",.6);break;
      case "jump":play("wind",.52,1.4);break;
      case "dash":play("zap",.4,1.6);break;
      case "land":if(obj===run.p)play("thud",.26,1.42);break;
      case "swing":play("wind",.45,obj.kind==="launch"?.75:r);break;
      case "hit":{
        const pan=(obj.e.x-run.camera-640)/800;
        play(obj.heavy?"boot":obj.kind==="cross"?"cross":"jab",.92,r,pan);
        play(obj.heavy?"slamFx":"thud",obj.heavy?.88:.42,r*(obj.kill?.77:1.24),pan);
        if(obj.combo===6)call("combo");
        if(obj.combo===12)call("hype");
        if(obj.kill)play("crowd",.16,1.15);
        break;
      }
      case "ouch":play("cross",.87,.78);play("thud",.68,.85);break;
      case "enemyMove":play(obj.move==="shot"?"zap":"wind",.47,1.22);break;
      case "tell":if(obj.boss||obj.kind===2)play("click",.5,.7);break;
      case "burst":play("roar",.65,1.18);call("slam",true);break;
      case "blast":case "quake":play("rubble",.85,.9);play("slamFx",.84,.87);break;
      case "reflect":play("clang",.85,1.35);call("block");break;
      case "break":play("rubble",.74,obj.type?1:1.4);break;
      case "skid":case "impact":play("clang",.48,.86);break;
      case "collect":play("spark",.62,obj.item===4?1.6:1.2);if(obj.item===2)call("heal");break;
      case "windup":play("wind",.71,.7);break;
      case "weapon":play(["clang","slamFx","spark","zap"][obj.w],1,[.77,.62,1.4,1.39][obj.w]);play("thud",.72,.9);break;
      case "parry":call("block");play("clang",.85,1.7);play("spark",.59,.92,0,.07);break;
      case "shatter":play("rubble",.77,1.6);play("slamFx",.68,.8);break;
      case "status":if(obj.target.seat!=null)play(["freeze","shock","haste"].includes(obj.key)?"zap":"wind",.31,1.26);break;
      case "special":play(["roar","zap","spark","clang","wind","slamFx","cross"][obj.hero],.75,1.1);break;
      case "bounce":play("thud",.7,.74);break;
      case "flourish":play("spark",.52,1.52);play("slamFx",.45,.7,0,.09);break;
      case "counter":call("block");play("zap",.83,1.22);break;
      case "link":play("zap",.71,1.31);play("clang",.72,.91);break;
      case "goal":play("spark",.86,1.37);play("crowd",.29);break;
      case "guard":play("clang",.68,1.45);break;
      case "mend":case "level":case "jackpot":play("spark",.79,1.25);break;
      case "detonate":play(obj.type==="laser"?"zap":"rubble",.6,1.3);break;
      case "strike":if(obj.kind==="slam")play("slamFx",.79,.78);break;
      case "ready":play("zap",.72,1.27);break;
      case "clear":play("crowd",.62);play("rubble");call("ko",true);break;
      case "revive":play("clang");call("heal");break;
      case "lost":play("slamFx",1,.68);call("wrap",true);break;
      case "win":case "upgrade":play("crowd",.47);play("spark");break;
      case "execute":play("clang",.84,.71);play("crowd",.39,1.05);break;
      case "trophy":play("spark",.56,1.36);break;
      case "chain":play("click",.48,.9+obj.series*.14);break;
      case "go":play("click",.52,1.5);break;
    }
  }
  return {start,play,event,set(on,live){enabled=on;playing=live;level()},suspend(){ctx?.suspend().catch(()=>{})}};
})();
