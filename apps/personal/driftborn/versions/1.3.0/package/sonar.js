/* Driftborn · local water, moving pressure fronts and membrane transients. */
(() => {
  'use strict';
  let scene, enabled = true, awake = false, suspendTimer;
  const random = (a,b) => a + Math.random() * (b-a);
  const clamp = n => Math.min(1,Math.max(0,+n || 0));
  const rates = { eat:.047, bite:.08, hurt:.2, dash:.19, pulse:.18, shield:.1,
    chime:.075, warn:.8, discover:.55, evolve:.55, death:1, clear:1, click:.035, boss:1 };

  function build(c) {
    const gain = (amp, to) => {
      const g = c.createGain();
      g.gain.value = amp;
      g.connect(to);
      return g;
    };
    function eq(type, freq, q, to) {
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      f.connect(to);
      return f;
    }
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -15;
    limit.knee.value = 12;
    limit.ratio.value = 5;
    limit.attack.value = .005;
    limit.release.value = .24;
    limit.connect(c.destination);
    const master = gain(0,limit);
    const dry = eq('highpass',45,.63,master);

    // A short, dark reflection with two unequal arrival times.
    for (const [lag,side] of [[.091,-.67],[.143,.72]]) {
      const delay = c.createDelay(.25);
      delay.delayTime.value = lag;
      const f = eq('lowpass',1590,.48,gain(.148,pan(side,master)));
      delay.connect(f);
      f.connect(gain(.22,delay));
      dry.connect(delay);
    }
    function pan(side,to=dry) {
      if (!c.createStereoPanner) return to;
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1,Math.min(1,side));
      p.connect(to);
      return p;
    }

    const water = c.createBuffer(1,Math.ceil(c.sampleRate * 3.41),c.sampleRate);
    const data = water.getChannelData(0);
    for (let i=0;i<data.length;i++) data[i] = random(-1,1);
    function stream(loop) {
      const n = c.createBufferSource();
      n.buffer = water;
      n.loop = loop;
      n.playbackRate.value = random(.74,1.15);
      return n;
    }
    const layers = [-.45,.54,-.68,.84].map(side => {
      const level = gain(0,pan(side)), band = eq('bandpass',420,.85,level);
      const n = stream(true);
      n.connect(band);
      n.start(0,random(0,3));
      return {level:level.gain, freq:band.frequency};
    });
    const shots = new Set(), last = Object.create(null);
    let nextBubble = .55, nextBeat = 0, nextDrift = 3, crowd = 0, paused = false;
    const aim = (p,v,lag=.24) => p.setTargetAtTime(v,c.currentTime,lag);

    // Each excitation sweeps continuously as the air cavity changes size.
    function excitation(air, delay, start, end, span, amp, side, attack=.006, q=1.3) {
      if (shots.size >= 44) return;
      const when = c.currentTime + delay;
      const source = air ? stream(false) : c.createOscillator();
      const pos = pan(side), out = gain(0,pos);
      const filter = air ? eq('bandpass',start,q,out) : null;
      const hz = (filter || source).frequency;
      hz.setValueAtTime(start,when);
      hz.exponentialRampToValueAtTime(end,when + span*.8);
      out.gain.setValueAtTime(0,when);
      out.gain.linearRampToValueAtTime(amp,when+attack);
      out.gain.exponentialRampToValueAtTime(.00001,when+span);
      source.connect(filter || out);
      source.onended = () => {
        shots.delete(source);
        source.disconnect();
        filter?.disconnect();
        out.disconnect();
        if (pos !== dry) pos.disconnect();
      };
      shots.add(source);
      if (air) source.start(when,random(0,1.25));
      else source.start(when);
      source.stop(when+span+.01);
    }
    const bubble = (...args) => excitation(false,...args);
    const rush = (...args) => excitation(true,...args);
    function froth(count, span, size, amount, side) {
      for (let i=0;i<count;i++) {
        const f = random(460,1720) / size;
        bubble(random(.01,span),f,f*random(1.3,2.3),random(.047,.17),
          amount*random(.31,1),side+random(-.55,.55),.004);
      }
    }
    function heart(v) {
      bubble(0,139,51,.24,.11*v,-.16,.023);
      bubble(.126,114,54,.195,.077*v,.14,.018);
      rush(0,292,85,.36,.12*v,0,.036);
    }
    // The lagoon trickles, leaves brush together, the rift creaks, vents exhale.
    function drift(zone) {
      const side = random(-.78,.78), r = random(.86,1.13);
      if (zone < .5) {
        rush(0,1470*r,560,1.08,.051,side,.22);
        froth(4,.52,.85,.012,side);
      } else if (zone < 1.5) {
        rush(0,1250,3030*r,.76,.037,side,.114);
        rush(.18,2700*r,370,1.15,.049,-side,.15);
      } else if (zone < 2.5) {
        rush(0,650*r,280,1.24,.068,side,.18,7);
        rush(.27,380,246*r,.99,.08,-side,.19,4);
      } else {
        rush(0,177,720*r,1.28,.096,side,.37);
        rush(.23,580*r,238,1.22,.097,-side,.31);
        froth(4,.62,2.65,.016,side);
      }
    }
    function mix(zone,danger,speed,stop) {
      const time = c.currentTime, z = clamp(zone/3), d = clamp(danger), v = clamp(speed);
      paused = !!stop;
      const b = paused ? .1 : 1;
      const swell = Math.sin(time*.41)*.2 + Math.sin(time*.87)*.09;
      const set = (i,f,a) => {
        aim(layers[i].freq,f);
        aim(layers[i].level,b*a);
      };
      set(0,146 - 59*z + 41*swell, (.31 + z*.19)*(1+swell));
      set(1,354 - 178*z + v*160, (.14+v*.092)*(1-swell));
      set(2,1100 - z*560 + v*330, .024+v*v*.066 + .008*Math.sin(time*1.8));
      set(3,2220 - 1390*z + 270*Math.sin(time*.38), .008 + .008*(1-z) + v*.023);
      if (paused) return;
      if (time>nextBubble) {
        nextBubble = time + random(1.32,4.95) + z*1.3;
        froth(Math.random()<.35?3:1,.46,.93+z,.015,random(-.68,.68));
      }
      if (time>nextDrift && d<.48) {
        nextDrift = time + random(4.9,9.8);
        drift(z*3+random(-.15,.15));
      }
      if (d>.18 && time>nextBeat) {
        nextBeat = time + 1.16 - d*.68 + random(-.027,.027);
        heart(d);
      }
    }
    function play(name,value) {
      if (!Object.hasOwn(rates,name)) return;
      const t = c.currentTime, v = clamp(value), s = random(-.25,.25);
      const gap = t - (last[name] ?? -10);
      if (gap < rates[name]) return;
      last[name] = t;
      switch (name) {
        case 'chime': {
          // Four distinct resonances let the lyre give the same cue by ear.
          const f=370*Math.pow(1.22,Math.round(v*3));
          bubble(0,f*1.03,f,.61,.095,(v-.5)*.6,.004);
          bubble(.008,f*2.2,f*2.12,.28,.026,(v-.5)*.4,.002);
          break;
        }
        case 'eat': {
          crowd = crowd*Math.exp(-gap*4)+1;
          const a = (.10+.046*v)/Math.sqrt(crowd);
          const f = random(400,560)/(1+.85*v);
          bubble(0,f*.69,f*2.1,.122,a,s);
          bubble(.033,f*1.01,f*.28,.15,a*.63,-s,.009);
          rush(0,1670,448,.082,a*.73,s);
          if (v>.5) froth(2,.097,1,.027,s);
          break;
        }
        case 'bite':
          rush(0,random(1900,2450),250,.16,.34+s*.2,s,.003,.91);
          bubble(.01,random(266,330),67,.22,.14+.033*v,s);
          rush(.031,770,180,.23,.29,-s,.009);
          break;
        case 'dash':
          rush(0,290,1810,.32,.36,s-.45,.065);
          rush(.071,1280,169,.57,.33,s+.45,.078);
          froth(4,.185,1.29,.033,s);
          break;
        case 'pulse':
          bubble(0,132,52,.59,.19,0,.037);
          rush(0,322,2390,.58,.29,-.42,.13,2);
          rush(.059,1720,218,.76,.23,.47,.06);
          break;
        case 'hurt':
          rush(0,1240,114,.39,.42,s,.011,.64);
          bubble(0,250,52,.32,.135+.06*v,s,.004);
          rush(.044,405,120,.45,.31,-s,.035);
          break;
        case 'death':
          rush(0,1120,109,1.43,.32,0,.13,.67);
          bubble(0,253,42,.91,.123,s,.037);
          froth(8,.55,2,.032,-s);
          break;
        case 'boss':
          rush(0,314,78,1.54,.62,0,.22,.72);
          bubble(.028,71,149,.93,.096,-.44,.23);
          rush(.19,122,640,1.37,.44,.41,.16,4);
          break;
        case 'evolve':
        case 'clear': {
          const a = name==='clear'?1.32:1;
          rush(0,180,1870,.81*a,.36,-.32,.21);
          bubble(.09,116,57,.57,.161,.08,.051);
          froth(11,.55*a,.99,.048,s);
          rush(.26,1820,292,1.2*a,.19,.47,.125);
          break;
        }
        case 'shield':
          bubble(0,875,304,.25,.086,s,.004);
          rush(0,3040,940,.34,.157,-s,.018,2.6);
          froth(3,.082,.73,.034,-s);
          break;
        case 'discover':
          froth(4,.132,1.06,.051,s);
          rush(.025,650,2450,.54,.128,s,.095,2.3);
          break;
        case 'warn':
          if (!paused && nextBeat < t+.36) { heart(.9); nextBeat=t+.56; }
          break;
        case 'click':
          bubble(0,690,372,.067,.058,s,.003);
          rush(0,2520,942,.046,.062,-s,.003);
          break;
      }
    }
    function fade(on) {
      aim(master.gain,on ? .83 : 0,.024);
      if (!on) {
        for (const n of shots) {
          try { n.stop(c.currentTime+.09); } catch {}
        }
      }
    }
    return {c,mix,play,fade};
  }
  function refresh() {
    clearTimeout(suspendTimer);
    if (!scene) return;
    const {c,fade} = scene;
    if (!enabled || document.hidden) {
      fade(false);
      suspendTimer = setTimeout(()=>c.suspend().catch(()=>{}),130);
      awake = false;
    } else {
      if (c.state!=='running') c.resume().catch(()=>{});
      if (!awake) { fade(true); awake=true; }
    }
  }
  function start() {
    if (!enabled || document.hidden) return;
    if (!scene) {
      let c;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        c = new Audio();
        scene = build(c);
        scene.mix(0,0,0,false);
      } catch { c?.close().catch(()=>{}); return; }
    }
    refresh();
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',e=>{
    if (e.persisted) return;
    clearTimeout(suspendTimer);
    scene?.c.close().catch(()=>{});
    awake=false;
    scene=null;
  });
  window.Sonar = {
    start,
    enable(on) { enabled=!!on; if (enabled) start(); else refresh(); },
    mix(...args) { if (awake) scene.mix(...args); },
    play(name,value=.5) { if (awake) scene.play(name,value); }
  };
})();
