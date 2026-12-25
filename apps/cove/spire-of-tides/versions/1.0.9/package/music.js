import {renderScore, scoreFor, scoreTitle} from './scores.js';

const initialVolume = 45;
function settings(value) {
  const level = value?.volume;
  return {
    muted: value?.muted === true,
    volume: Number.isFinite(level) ? Math.max(0, Math.min(100, Math.round(level))) : initialVolume
  };
}

function fade(param, to, now, duration = .12) {
  // cancelAndHoldAtTime is missing on some embedded WebViews.
  if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
  else {
    const current = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(current, now);
  }
  param.linearRampToValueAtTime(to, now + duration);
}

export function mountMusic(element, {language, read, write}) {
  const toggle = document.createElement('button'), title = document.createElement('small');
  const label = document.createElement('label'), caption = document.createElement('span');
  const slider = document.createElement('input'), percent = document.createElement('output');
  const notice = document.createElement('small');
  toggle.type = 'button';
  slider.id = 'music-volume'; slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.step = '1';
  label.htmlFor = slider.id;
  percent.setAttribute('for', slider.id);
  notice.setAttribute('role', 'status');
  label.append(caption,slider,percent);
  element.append(toggle,title,label,notice);

  let prefs = settings(), id = 'salt', scene = 'explore';
  let context, master, scoreBus, playing, stopSignal, active = false, loaded = false, unavailable = false, saveError = false;
  let edits = 0, pending = Promise.resolve(), hydration = 0;
  const recent = new Map();
  const playheads = new Map();
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  unavailable = !Context;

  function localize() {
    const zh = language() === 'zh', enabled = !prefs.muted && prefs.volume > 0;
    toggle.textContent = zh ? (enabled ? '音乐开启' : '音乐关闭') : (enabled ? 'Music on' : 'Music off');
    toggle.setAttribute('aria-label', zh ? '背景音乐' : 'Background music');
    toggle.setAttribute('aria-pressed', String(enabled));
    title.textContent = scoreTitle(id, language());
    caption.textContent = zh ? '音量' : 'Volume';
    slider.value = prefs.volume;
    percent.value = prefs.volume + '%';
    toggle.disabled = slider.disabled = unavailable || !loaded;
    notice.hidden = !saveError && !unavailable;
    notice.textContent = unavailable ? (zh ? '当前设备无法播放音乐。' : 'Music is unavailable on this device.') :
      saveError ? (zh ? '音量设置未能保存。' : 'Could not save the sound settings.') : '';
  }
  function loadBuffers() {
    if (recent.has(id)) {
      const buffers = recent.get(id);
      recent.delete(id);
      recent.set(id, buffers);
      return buffers;
    }
    const {music, pressure, sampleRate} = renderScore(id);
    const buffers = [music, pressure].map(channel => {
      const buffer = context.createBuffer(1, channel.length, sampleRate);
      buffer.getChannelData(0).set(channel);
      return buffer;
    });
    if (recent.size === 3) recent.delete(recent.keys().next().value);
    recent.set(id, buffers);
    return buffers;
  }
  function sound() {
    if (!context || !master || context.state === 'closed') return;
    if (!loaded || !active || prefs.muted || !prefs.volume) {
      // Suspending freezes the loop playheads. Gate the master synchronously so
      // another view can take over even if the browser defers suspend().
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0, now);
      context.suspend().catch(() => {});
      return;
    }
    if (playing?.id !== id) {
      const buffers = loadBuffers();
      const old = playing, now = context.currentTime, start = now + .025;
      if (old?.resume) {
        playheads.set(old.id,(old.offset + Math.max(0,now-old.start)) % old.duration);
      }
      // Encounters and exploration pick up their phrases between quick fights.
      // Each named keeper and the homecoming keep their composed opening.
      const resume = scene === 'explore' || scene === 'fight' || scene === 'market';
      const offset = resume ? playheads.get(id) || 0 : 0;
      const stems = buffers.map(buffer => {
        const source = context.createBufferSource(), gain = context.createGain();
        source.buffer = buffer; source.loop = true;
        gain.gain.value = 0;
        source.connect(gain); gain.connect(scoreBus);
        source.onended = () => { source.disconnect(); gain.disconnect(); };
        source.start(start,offset);
        return {source,gain};
      });
      playing = {id, stems, start, offset, resume, duration:buffers[0].duration};
      if (old) for (const {source,gain} of old.stems) {
        fade(gain.gain, 0, now);
        source.stop(start + .13);
      }
    }
    const now = context.currentTime;
    for (const [i,{gain}] of playing.stems.entries()) {
      fade(gain.gain, i === 0 || scene === 'keeper' ? 1 : scene === 'fight' ? .65 : 0, now);
    }
    fade(master.gain, prefs.volume / 100, now);
    if (context.state !== 'running') context.resume().catch(() => {});
  }
  function reserveAudio() {
    if (!Context || unavailable || context) return;
    try {
      context = new Context();
      master = context.createGain();
      scoreBus = context.createGain();
      scoreBus.connect(master);
      master.gain.value = 0;
      master.connect(context.destination);
    } catch {
      unavailable = true;
      localize();
    }
  }

  // Foreground gestures take ownership across tabs of the preview. In opaque
  // embedded frames Web Locks can be unavailable; normal blur/hidden still
  // silence the old surface without sharing any data across origins.
  let owner = 0, unlock, paused = false;
  function release() {
    if (!active) return;
    stopSignal?.();
    active = false;
    owner++;
    unlock?.();
    unlock = null;
    sound();
  }
  function claim() {
    const mine = ++owner;
    try {
      navigator.locks?.request('spire-of-tides.music', {steal:true}, () => {
        if (owner === mine) return new Promise(resolve => { unlock = resolve; });
      }).catch(error => {
        if (error.name === 'AbortError' && owner === mine) release();
      });
    } catch { /* The active frame still owns its local audio context. */ }
  }
  function activate(event) {
    if (paused || !event.isTrusted || !loaded || document.hidden || unavailable || prefs.muted || !prefs.volume) return;
    const gainingFocus = !active;
    if (gainingFocus) {
      active = true;
      claim();
    }
    // Resume in the gesture handler itself for Safari's audio unlock policy.
    reserveAudio();
    if (context && context.state !== 'running') context.resume().catch(() => {});
    if (loaded && (gainingFocus || !playing || context?.state !== 'running')) sound();
  }
  function gameGesture(event) {
    if (element.contains(event.target) || (event.type === 'keydown' && (event.repeat || event.metaKey || event.altKey || event.ctrlKey))) return;
    activate(event);
  }
  document.addEventListener('pointerup',gameGesture,true);
  document.addEventListener('keydown',gameGesture,true);
  window.addEventListener('blur',release);
  window.addEventListener('pagehide',release);
  document.addEventListener('visibilitychange',() => { if (document.hidden) release(); });

  async function reload() {
    const token = ++hydration, current = edits;
    try {
      await pending;
      const value = await read();
      if (edits === current && token === hydration) prefs = settings(value);
    } catch { /* Retain the local choice if storage is briefly unavailable. */ }
    loaded = true;
    localize();
    sound();
  }
  window.addEventListener('focus', reload);
  window.addEventListener('pageshow', event => { if (event.persisted) reload(); });
  function save() {
    const value = {...prefs}, token = ++edits;
    pending = pending.then(() => write(value)).then(() => {
      if (edits === token) saveError = false;
    }, () => {
      if (edits === token) saveError = true;
    }).then(localize);
  }
  toggle.addEventListener('click',event => {
    if (!prefs.volume) prefs = {muted:false,volume:initialVolume};
    else prefs.muted = !prefs.muted;
    if (prefs.muted) release(); else activate(event);
    localize(); sound(); save();
  });
  slider.addEventListener('input',event => {
    prefs.volume = Number(slider.value);
    prefs.muted = !prefs.volume;
    edits++;
    if (prefs.muted) release(); else activate(event);
    localize(); sound();
  });
  slider.addEventListener('change',save);
  localize();
  return {
    ready: reload(),
    setPaused(value) { paused = value; if (paused) release(); },
    localize,
    ringBell(number) {
      if (!active || paused || !loaded || prefs.muted || !prefs.volume || context?.state !== 'running') return;
      stopSignal?.();
      const root = [261.63, 329.63, 392, 440, 523.25][number - 1];
      const now = context.currentTime;
      const voices = new Set();
      const cue = context.createGain();
      cue.connect(master);
      const finish = () => {
        if (stopSignal !== finish) return;
        stopSignal = null;
        fade(scoreBus.gain,1,context.currentTime,.35);
        if (voices.size) {
          fade(cue.gain,0,context.currentTime,.025);
          for (const voice of voices) voice.stop(context.currentTime+.03);
        }
      };
      stopSignal = finish;
      fade(scoreBus.gain,number === 1 ? .22 : .5,now,.12);
      function voice(type,hz,start,length,amplitude,attack,whistle=false) {
        const note=context.createOscillator(), envelope=context.createGain();
        note.type=type;
        note.frequency.setValueAtTime(whistle ? hz*.97 : hz,start);
        if(whistle)note.frequency.linearRampToValueAtTime(hz,start+attack);
        envelope.gain.setValueAtTime(.0001,start);
        envelope.gain.exponentialRampToValueAtTime(amplitude,start+attack);
        if(whistle)envelope.gain.setValueAtTime(amplitude*.86,start+length-.055);
        envelope.gain.exponentialRampToValueAtTime(.0001,start+length);
        note.connect(envelope); envelope.connect(cue); voices.add(note);
        note.onended=()=>{
          note.disconnect();envelope.disconnect();voices.delete(note);
          if(!voices.size){ cue.disconnect();finish(); }
        };
        note.start(start);note.stop(start+length);
      }
      for (const [multiple, amplitude, decay] of [[1,.22,1.8],[2.4,.085,.8],[3,.04,.45]]) {
        voice('sine',root*multiple,now,decay,amplitude,.012);
      }
      if(number===1){
        for(const [offset,length] of [[1.36,.17],[1.68,.17],[2,.17],[2.36,.66]]){
          voice('triangle',392,now+offset,length,.19,.032,true);
          voice('sine',588,now+offset,length,.055,.038,true);
        }
      }
      return finish;
    },
    scene(floor, kind = 'explore') {
      const next = scoreFor(floor, kind);
      if (next === id && kind === scene) return;
      id = next;
      scene = kind;
      localize(); sound();
    }
  };
}
