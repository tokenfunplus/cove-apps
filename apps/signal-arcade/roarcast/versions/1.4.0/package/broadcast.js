// Announcer playback is separate from the Foley bus. Both are local.
const Booth = (() => {
  const label = document.getElementById('caption');
  let mode = 'device', context, current, timer, serial = 0, volume = 0.95;
  const decoded = new Map();
  let grit=.64, tick;
  try {
    const saved=localStorage.getItem('roarcast.grit');
    if(saved!==null && Number.isFinite(+saved))grit=Math.max(0,Math.min(1,+saved));
  } catch {}
  function setGrit(value) {
    if(!Number.isFinite(value))return;
    grit=Math.max(0,Math.min(1,value));
    try { localStorage.setItem('roarcast.grit',String(grit)); } catch {}
  }
  function meter(level) {
    if (Stage.reduce()) return;
    const power=Math.min(1,level*6.5);
    document.body.style.setProperty('--voice-power',power.toFixed(2));
    Voltage.level(power);
  }
  function follow(src) {
    const track=src.buffer.getChannelData(0), at=context.currentTime;
    function level() {
      if(current!==src)return;
      const start=Math.max(0,Math.floor((context.currentTime-at)*src.buffer.sampleRate));
      let energy=0;
      for(let i=start; i<Math.min(track.length,start+1024);i+=4) energy+=track[i]*track[i];
      meter(Math.sqrt(energy/256));
      tick=requestAnimationFrame(level);
    }
    if(!Stage.reduce())level();
  }
  function init() {
    Foley.load();
    if (!globalThis.AudioContext) return;
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    Score.init(context);
  }
  function duck(seconds) {
    Score.duck(seconds,mode==='device' && Studio.engine()==='managed');
    Foley.duck(seconds,mode==='arena');
  }
  function stop() {
    serial++;
    cancelAnimationFrame(tick);
    meter(0);
    duck(0);
    Studio.stop();
    clearTimeout(timer);
    label.hidden = true;
    if (current) {
      current.stop();
      current = null;
      document.getElementById('game').removeAttribute('data-speaking');
    }
    label.classList.remove('onMic');
  }
  function caption(text, ms = 1650) {
    clearTimeout(timer);
    if (document.querySelector('dialog').open) {
      document.getElementById('notice').textContent = text;
      return;
    }
    label.textContent = text;
    label.hidden = false;
    timer = setTimeout(() => label.hidden = true, ms);
  }
  // Character clips share the commentary bus. A new call always takes priority.
  function quip(key, seat) {
    const game=document.getElementById('game'), clip=Quips[key];
    if (!clip || current || Studio.busy || L10n.lang!=='zh' || document.hidden ||
        (mode!=='arena' && !(mode==='device' && Studio.voiceMode()==='auto')) ||
        context?.state!=='running' || game.hasAttribute('data-speaking'))return 0;
    const stamp=++serial;
    const entry='quips-'+key;
    if(!decoded.has(entry)){
      const bytes=Uint8Array.from(atob(clip.data.split(',')[1]),c=>c.charCodeAt(0));
      decoded.set(entry,context.decodeAudioData(bytes.buffer));
    }
    decoded.get(entry).then(buffer=>{
      if(serial!==stamp || current || document.hidden || game.hasAttribute('data-speaking'))return;
      const src=context.createBufferSource(), gain=context.createGain();
      src.buffer=grit ? Crunch.voice(buffer,grit):buffer;
      gain.gain.value=.82;
      src.connect(gain);
      if(context.createStereoPanner){
        const stereo=context.createStereoPanner();
        stereo.pan.value=.32*(seat-1);
        gain.connect(stereo).connect(context.destination);
      }else gain.connect(context.destination);
      src.onended=()=>{
        if(current!==src)return;
        current=null;
        cancelAnimationFrame(tick);
        meter(0);
        game.removeAttribute('data-speaking');
      };
      src.start();current=src;
      duck(buffer.duration);follow(src);
      game.setAttribute('data-speaking','');
    }).catch(()=>decoded.delete(entry));
    return clip.ms;
  }
  async function call(key, manual = false, liveText, cue = key, commentary='', role='') {
    if (document.hidden) return;
    stop();
    const stamp = serial;
    const locale=L10n.lang;
    const local=locale==='zh' && mode!=='pack' && (Ringside[cue]||globalThis.Extras?.[cue]);
    const arena=mode==='arena' && local;
    const recording = arena ? local.data : locale==='en' ? VoicePack[key].data : globalThis.Dubs?.[locale]?.[key];
    const generated=commentary && (mode==='device'||mode==='off');
    const spoken = generated ? commentary : local ? local.text : mode==='device' && liveText ? liveText : L10n.voice(key);
    const show=document.getElementById("call").textContent!==spoken;
    const reading=mode==='device' && (Studio.voiceMode()==='auto' || manual);
    const managed=reading && Studio.engine()==='managed';
    const minimum=local ? local.ms+100 : 1650;
    const visibleUntil=performance.now()+minimum;
    if (show) {
      label.classList.toggle('onMic',!!local || !!generated);
      caption(spoken, managed ? 12500 : minimum);
    }
    if (mode === 'off') return;
    if (mode === 'device') {
      if(!reading)return;
      if(!managed)duck(2.1);
      const starting=Studio.say(spoken, local?.style || (key==='win' ? 'final' : 'host'), manual,grit,role);
      if(managed && show) {
        // Model preparation can outlast a whole clip. Track the host's cue,
        // including cold starts, and leave captions readable after a decline.
        await Studio.waitForEnd(12000);
        if(stamp===serial && label.textContent===spoken && !label.hidden){
          clearTimeout(timer);
          timer=setTimeout(()=>label.hidden=true,Math.max(120,visibleUntil-performance.now()));
        }
      }
      await starting;
      return;
    }
    if(!recording)return;
    try {
      init();
      const entry=arena?'arena-'+cue:locale+'-'+key;
      if (!decoded.has(entry)) {
        const data = Uint8Array.from(atob(recording.split(',')[1]), c => c.charCodeAt(0));
        decoded.set(entry,context.decodeAudioData(data.buffer));
      }
      const buffer = await decoded.get(entry);
      if (stamp !== serial) return;
      const src = context.createBufferSource();
      src.buffer = grit ? Crunch.voice(buffer,grit) : buffer;
      const gain = context.createGain();
      gain.gain.value = volume;
      src.connect(gain).connect(context.destination);
      duck(buffer.duration);
      current = src;
      const game=document.getElementById('game');
      src.onended = () => {
        if (src!==current) return;
        current=null;
        cancelAnimationFrame(tick);
        meter(0);
        game.removeAttribute('data-speaking');
      };
      src.start();
      follow(src);
      game.setAttribute('data-speaking','');
    } catch {
      if (stamp === serial) {
        stop();
        caption(L10n.t('Audio unavailable. Captions on.'));
      }
    }
  }
  async function play(name) {
    if (!Foley.play(name) && await Foley.load() && !document.hidden) Foley.play(name);
  }
  function setMode(value) { stop(); mode = value; }
  document.addEventListener('pointerdown',init,{once:true});
  document.addEventListener('keydown',init,{once:true});
  document.addEventListener('visibilitychange',() => { if (document.hidden) stop(); });
  window.addEventListener('pagehide',() => {
    stop();
    context?.close().catch(() => {});
    context = null;
    decoded.clear();
  });
  return { call, quip, stop, caption, play, init, duck, setMode, setGrit, meter, get busy(){return !!current||Studio.busy;}, get grit(){return grit;}, get mode() { return mode; } };
})();

