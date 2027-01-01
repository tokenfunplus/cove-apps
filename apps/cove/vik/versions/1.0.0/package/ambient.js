import { at, basins, jetPhase, jetPower, lavaLevel, sea, vent } from './peninsula.js';
import { fallAt, glacier, spillways } from './highlands.js';
import { regionalMusic, musicAt } from './districts.js';
import { basinShift } from './wonders.js';
import { steps, breaks } from './sleeper.js';
import { onBridge, lakeRadius, cascades } from './hinterland.js';
import { jetty, trailDistance, clamp } from './valley.js';
import { bellInReach } from './windbells.js';
import { inLagoon } from './frontier.js';

const vents = basins.map(([u, v, , , y], i) => {
  const [x, z] = at(u, v);
  return { x, z, y, phase: jetPhase(i), height: jetPower[i] };
});

const pools = spillways.map((spill) => {
  const [r, a, y] = fallAt(spill, 1);
  return { x: r * Math.sin(a), z: -70 - r * Math.cos(a), y };
});

// Music and wind use packaged media. Short contact and whistle effects
// follow the animation clock, so a change of pace cannot leave audio behind.
export function soundscape(report, player = { z: 0 }) {
  let muffler, nextBubble=0;
  let nearbyBell = -1, nextChime = 0;
  let ctx, master, music, treble, effects, windGain, score, gust, noise, suspendTimer;
  let active = true,
    paused = false,
    lastWet = false,
    lastStroke = -1,
    lastWhale = -100,
    windBell = -100,
    lastStrike = -100,
    lastRung,
    lastFoot,
    lastState,
    hoofSide = false,
    grounded = true,
    played = -1;
  let lastTread,
    lastPeakAge = -1;
  let scoreLevel = 0.58,
    worldLevel = 0.78;
  const audible = () => active && !paused;
  function gain(parent, amount) {
    const node = ctx.createGain();
    node.gain.value = amount;
    node.connect(parent);
    return node;
  }
  function media(path, out, loop) {
    const clip = new Audio();
    clip.crossOrigin = 'anonymous';
    clip.preload = 'auto';
    clip.loop = loop;
    clip.src = path;
    ctx.createMediaElementSource(clip).connect(out);
    return clip;
  }
  function init() {
    ctx = new AudioContext();
    master = gain(ctx.destination, 0);
    // Keep the melody separate from the much darker underwater effects.
    treble = ctx.createBiquadFilter();
    treble.type = 'highshelf';
    treble.frequency.value = 1500;
    treble.connect(master);
    music = gain(treble, scoreLevel);
    muffler=ctx.createBiquadFilter();
    muffler.type='lowpass';
    muffler.frequency.value=20000;
    muffler.connect(master);
    effects = gain(muffler, worldLevel);
    windGain = gain(effects, 0);
    score = regionalMusic(
      ctx,
      (path) => {
        const level = gain(music, 0);
        return { clip: media(path, level, true), level };
      },
      play,
    );
    gust = media('./breeze.mp3', windGain, false);
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.7), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  function play(clip) {
    clip.play().catch((e) => {
      if (e.name === 'AbortError' || !audible()) return;
      if (e.name !== 'NotAllowedError') report('Could not play a local audio track.');
    });
  }
  function resume() {
    if (!audible()) return;
    if (!ctx) init();
    clearTimeout(suspendTimer);
    if (ctx.state !== 'running') ctx.resume().catch(() => report('Tap to resume sound.'));
    score.resume(musicAt(player));
    master.gain.setTargetAtTime(0.82, ctx.currentTime, 0.08);
  }
  function fade() {
    if (!ctx) return;
    if (audible()) {
      resume();
      return;
    }
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    clearTimeout(suspendTimer);
    suspendTimer = setTimeout(() => {
      if (audible()) return;
      score.pause();
      gust.pause();
      played = -1;
      ctx.suspend().catch(() => {});
    }, 145);
  }
  // Blend the low roar with spray at the foot of a drop. The two
  // channels use separate filtered noise so the shore feels wide.
  let surf;
  function water(p, t) {
    const north = p.z < -1490 && p.z > -2100 && Math.abs(p.x - 435) < 320;
    const nearFalls = p.z < -300 && p.z > -565 && Math.abs(p.x + 245) < 180;
    const volcanic = p.district === 'coast';
    if (!surf && !north && !nearFalls && !volcanic) return;
    if (!surf) {
      surf = [-1, 1].map((side) => {
        const filter = ctx.createBiquadFilter(),
          src = ctx.createBufferSource(),
          pan = ctx.createStereoPanner();
        pan.pan.value = side * 0.62;
        pan.connect(effects);
        const volume = gain(pan, 0);
        filter.type = 'lowpass';
        filter.Q.value = -2;
        src.buffer = noise;
        src.loop = true;
        src.playbackRate.value = side < 0 ? 0.71 : 0.89;
        src.connect(filter);
        filter.connect(volume);
        src.start(t, side < 0 ? 0.26 : 0);
        return { volume, filter, side };
      });
    }
    let falls = 0;
    if (nearFalls)
      for (const pool of pools) {
        const d = Math.hypot(p.x - pool.x, p.z - pool.z, (p.y - pool.y) * 0.54);
        falls = Math.max(falls, clamp(1 - d / 96) ** 1.55);
      }
    if (north)
      for (const spill of cascades) {
        const d = Math.hypot(spill.x - p.x, spill.z + spill.reach * 0.6 - p.z, (p.y - spill.pool) * 0.47);
        falls = Math.max(falls, clamp(1 - d / 132) ** 1.6);
      }
    falls = Math.max(falls, clamp(1 - Math.hypot(p.x - 530, p.z + 1922) / 127) ** 1.5);
    let bank = north && p.y < 145 ? clamp(1 - Math.abs(lakeRadius(p.x, p.z) - 1) * 3) : 0;
    let rumble = 0;
    if (volcanic) {
      bank = clamp(1 - Math.abs(p.y - sea) / 37) * 1.55;
      const d = Math.hypot(p.x - vent[0], p.z - vent[1], p.y - lavaLevel);
      const burst = clamp((Math.sin(p.time * 0.41 + 2.47) - 0.09) / 0.64);
      rumble = clamp(1 - d / 490) ** 2 * (0.56 + 0.44 * burst);
      for (const jet of vents) {
        const distance = Math.hypot(p.x - jet.x, p.z - jet.z, p.y - jet.y);
        if (distance > 96) continue;
        const surge = clamp((Math.sin(p.time * 0.64 + jet.phase - 0.72) - 0.18) / 0.61);
        const steam = (1 - distance / 96) ** 2 * (0.19 + (surge * jet.height) / 37);
        falls = Math.max(falls, steam);
      }
    }
    for (const { volume, filter, side } of surf) {
      const lap = (0.5 + 0.5 * Math.sin(2.4 * t + 0.76 * side + Math.sin(t * 1.19))) ** 2;
      volume.gain.setTargetAtTime(0.44 * rumble + 0.14 * falls + bank * (0.009 + 0.037 * lap), t, 0.21);
      filter.frequency.setTargetAtTime(
        440 - 342 * Math.sqrt(rumble) + 1860 * falls + bank * lap * 1435,
        t,
        0.27,
      );
    }
  }
  let shower,lastThunder,lastBreath,lastDive;
  function whaleSound(dive, distance) {
    const amount = clamp(39/Math.max(1,distance),.13,1);
    // The exhale has a low pressure front, then a long hiss. The tail
    // re-entry carries much less air and more energy in the bass.
    for(const [from,to,level,delay,attack,length] of dive
      ? [[261,58,.42,0,.061,1.54],[1550,327,.098,.08,.09,1.97]]
      : [[182,71,.32,0,.087,1.02],[572,231,.26,.04,.21,1.95],[2720,650,.091,.13,.27,2.32]]){
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=gain(effects,0);
      const at=ctx.currentTime+delay;
      src.buffer=noise;src.loop=true;src.playbackRate.value=.57+.34*Math.random();
      filter.type='bandpass';filter.Q.value=.88;
      filter.frequency.setValueAtTime(from,at);
      filter.frequency.exponentialRampToValueAtTime(to,at+length);
      out.gain.setValueAtTime(0,at);
      out.gain.linearRampToValueAtTime(amount*level,at+attack);
      out.gain.exponentialRampToValueAtTime(.0001,at+length);
      src.connect(filter);filter.connect(out);src.start(at);src.stop(at+length);
    }
  }
  let nextChirp = 0, nextEmber=0;
  function crickets(p, t) {
    const c = p.climate;
    if (!c || p.room || t < nextChirp || p.inVault || p.island || p.onLake || p.bySea || p.y > 131 || !p.grounded) return;
    const warmth = c.night * (1 - c.cold) * (1 - c.wind) * clamp(1 - c.precip * 6);
    if (warmth < .15) return;
    // The short, dry pulses come in loose clusters from opposite banks.
    const side = Math.sin(2.83 * t);
    nextChirp = t + 1.64 + .86 * Math.sin(t * .83);
    const pan = ctx.createStereoPanner();
    pan.pan.value = .68 * side;
    pan.connect(effects);
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    const out = gain(pan, 0);
    filter.type = 'bandpass';
    filter.frequency.value = 4090 + 269 * side;
    filter.Q.value = 38;
    src.buffer = noise;
    src.connect(filter);
    filter.connect(out);
    for (let i = 0; i < (side < 0 ? 4 : 3); i++) {
      const at = t + .064 * i;
      out.gain.setValueAtTime(0, at);
      out.gain.linearRampToValueAtTime(.041 * warmth, at + .009);
      out.gain.exponentialRampToValueAtTime(.0001, at + .047);
    }
    src.start(t);
    src.stop(t + .27);
  }
  function seaSound(p,t){
    if(!p.bySea && !shower && !p.rain && !p.climate?.storm && !(p.climate?.wind>.15))return;
    if (p.whaleBreath!==lastBreath && p.time-p.whaleBreath>=0 && p.time-p.whaleBreath<.25) {
      lastBreath=p.whaleBreath;
      whaleSound(false,p.whaleRange);
    }
    if (p.whaleDive!==lastDive && p.time-p.whaleDive>=0 && p.time-p.whaleDive<.25) {
      lastDive=p.whaleDive;
      whaleSound(true,p.whaleRange);
    }
    if(!shower){
      shower=[3100,980,152].map((hz,i)=>{
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=gain(effects,0);
        source.buffer=noise;source.loop=true;source.playbackRate.value=.68+.17*i;
        filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.62;
        source.connect(filter);filter.connect(out);source.start();
        return out;
      });
    }
    const rain=(p.rain||0)*(p.room?.4:1), gust=p.room||p.inVault||p.depth>1?0:(p.climate?.wind||0);
    shower[0].gain.setTargetAtTime(.044*rain,t,.24);
    shower[1].gain.setTargetAtTime(.066*rain+.023*gust,t,.28);
    shower[2].gain.setTargetAtTime((p.bySea ? .041+.022*Math.sin(p.time*1.57):0)+.105*rain+.022*gust,t,.32);
    if(p.climate?.storm>.38 && !p.inVault && p.thunder!==lastThunder && p.time>=p.thunder && p.time<p.thunder+.35){
      lastThunder=p.thunder;
      for(let i=0;i<4;i++){
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=gain(effects,0);
        source.buffer=noise;source.loop=true;source.playbackRate.value=.26+i*.052;
        filter.type='lowpass';filter.frequency.value=i===0?356:115+i*13;
        const at=t+i*.27;
        out.gain.setValueAtTime(0,at);out.gain.linearRampToValueAtTime(.23/(1+i*.44),at+.058+i*.037);
        out.gain.exponentialRampToValueAtTime(.0001,at+1.4+i*.56);
        source.connect(filter);filter.connect(out);source.start(at);source.stop(at+3.32);
      }
    }
  }
  let slipstream,
    wasOpen = false;
  function windRush(p, t) {
    const wind = p.flight || p.soaring || p.rush > 0 || p.swimming;
    if (!slipstream && !wind) return;
    if (!slipstream) {
      slipstream = [-1, 1].map((side) => {
        const pan = ctx.createStereoPanner(),
          filter = ctx.createBiquadFilter(),
          src = ctx.createBufferSource();
        pan.pan.value = side * 0.76;
        pan.connect(effects);
        const level = gain(pan, 0);
        filter.type = 'lowpass';
        filter.Q.value = -3;
        src.buffer = noise;
        src.loop = true;
        src.playbackRate.value = side > 0 ? 0.71 : 0.56;
        src.connect(filter);
        filter.connect(level);
        src.start(t, side < 0 ? 0.4 : 0);
        return { filter, level, side };
      });
    }
    const speed = clamp(Math.hypot(p.vy, p.speed) / 32);
    for (const { filter, level, side } of slipstream) {
      const intensity = 0.82 + 0.1 * Math.sin(t * 2.6 + side) + 0.22 * side * p.bank;
      const volume = (0.025 + 0.12 * speed + 0.039 * p.lift + 0.036 * p.dive) * intensity;
      const flutter = p.soaring
        ? 1 + 0.52 * Math.sin(6.25 * p.time - 1.15)
        : p.swimming
          ? 0.64 * p.skim
          : p.flight
            ? 1
            : p.rush;
      level.gain.setTargetAtTime(wind ? volume * flutter : 0, t, 0.092);
      filter.frequency.setTargetAtTime(
        220 + 326 * speed + 410 * p.dive + 350 * p.lift + 860 * p.skim,
        t,
        0.11,
      );
    }
    if (p.glide !== wasOpen) {
      // A short rustle sweeps up as the pleats open, down when they close.
      const flap = ctx.createBufferSource(),
        band = ctx.createBiquadFilter(),
        level = gain(effects, 0);
      flap.buffer = noise;
      band.type = 'bandpass';
      band.Q.value = 0.8;
      band.frequency.setValueAtTime(p.glide ? 290 : 1040, t);
      band.frequency.exponentialRampToValueAtTime(p.glide ? 1530 : 225, t + 0.31);
      level.gain.setValueAtTime(0.00001, t);
      level.gain.linearRampToValueAtTime(p.glide ? 0.126 : 0.09, t + 0.08);
      level.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      flap.connect(band);
      band.connect(level);
      flap.start(t);
      wasOpen = p.glide;
    }
  }
  function whistle() {
    // One short puff of air, with a rising pitch that falls away at the end.
    const start = ctx.currentTime + 0.105;
    const breath = ctx.createBufferSource(),
      band = ctx.createBiquadFilter(),
      lip = ctx.createOscillator();
    breath.buffer = noise;
    band.type = 'bandpass';
    band.Q.value = 11;
    const sample = ctx.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, 0.085, 0.022]));
    lip.setPeriodicWave(sample);
    for (const freq of [lip.frequency, band.frequency]) {
      freq.setValueAtTime(1040, start);
      freq.exponentialRampToValueAtTime(1730, start + 0.125);
      freq.exponentialRampToValueAtTime(1660, start + 0.191);
      freq.exponentialRampToValueAtTime(1310, start + 0.306);
    }
    const puff = gain(effects, 0);
    puff.gain.setValueAtTime(0, start);
    puff.gain.linearRampToValueAtTime(0.05, start + 0.068);
    puff.gain.linearRampToValueAtTime(0.039, start + 0.168);
    puff.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
    lip.connect(puff);
    breath.connect(band);
    band.connect(gain(puff, 2.4));
    lip.start(start);
    lip.stop(start + 0.36);
    breath.start(start, 0, 0.355);
  }
  // One clapper impact. Bronze modes decay at different rates, with a
  // slow beat between the two nearly coincident modes of the sound bow.
  // A voiced exhalation following the silhouette through the glacier.
  function whale() {
    for (const band of [1, 2.02, 3.04]) {
      const voice = ctx.createOscillator(),
        level = gain(effects, 0),
        t = ctx.currentTime;
      voice.frequency.setValueAtTime(84 * band, t);
      voice.frequency.exponentialRampToValueAtTime(175 * band, t + 1.28);
      voice.frequency.exponentialRampToValueAtTime(64 * band, t + 5.32);
      level.gain.linearRampToValueAtTime(0.071 / band, t + 0.88);
      level.gain.exponentialRampToValueAtTime(0.0001, t + 5.8);
      voice.connect(level);
      voice.start(t);
      voice.stop(t + 5.85);
    }
  }
  function strike(strength = 1) {
    const t = ctx.currentTime;
    for (const [hz, level, tail] of [
      [127, 0.048, 8.4],
      [254, 0.072, 8.7],
      [254.83, 0.034, 6.7],
      [305.2, 0.058, 5.9],
      [382, 0.029, 4.4],
      [508, 0.041, 4.1],
      [571.1, 0.022, 4.6],
      [678.2, 0.032, 4.25],
      [681.78, 0.019, 3.52],
      [1016.2, 0.031, 2.9],
      [1134.7, 0.018, 1.77],
      [1344.6, 0.019, 1.35],
      [1921, 0.008, 0.61],
      [2248.8, 0.021, 0.62],
      [2780, 0.018, 0.47],
      [3184.9, 0.013, 0.26],
      [4250, 0.006, 0.12],
    ]) {
      const osc = ctx.createOscillator(),
        out = gain(effects, 0);
      osc.frequency.value = hz;
      out.gain.setValueAtTime(0, t);
      out.gain.linearRampToValueAtTime(level * strength, t + 0.008);
      out.gain.exponentialRampToValueAtTime(0.00004, t + tail);
      osc.connect(out);
      osc.start(t);
      osc.stop(t + tail);
    }
  }
  function splash(wet, power) {
    for (const side of [-1, 1]) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = 0.61 * side;
      pan.connect(effects);
      const start = ctx.currentTime + 0.038 * Math.random();
      // Short rising resonances of individual bubbles, scattered over
      // the entry and again as water drips off the lifted blade.
      for (let i = 0; i < (wet ? 10 : 6); i++) {
        const bubble = ctx.createOscillator(),
          out = gain(pan, 0);
        const t = start + Math.random() ** 1.6 * (wet ? 0.19 : 0.38);
        const hz = (wet ? 185 : 445) + Math.random() ** 2 * 1460;
        const length = 0.009 + 14 / hz;
        bubble.frequency.setValueAtTime(hz, t);
        bubble.frequency.exponentialRampToValueAtTime(hz * 1.62, t + length);
        out.gain.setValueAtTime(0, t);
        out.gain.linearRampToValueAtTime(0.013 * power * (0.4 + Math.random()), t + 0.0013);
        out.gain.exponentialRampToValueAtTime(0.00005, t + length);
        bubble.connect(out);
        bubble.start(t);
        bubble.stop(t + length);
      }
      for (const [hz, amount, delay, duration] of [
        [wet ? 158 : 395, wet ? 0.25 : 0.04, 0, 0.33],
        [wet ? 354 : 615, 0.11, 0, 0.5],
        [1370, 0.031, 0.04, 0.56],
        [3600, 0.012, 0.093, 0.32],
      ]) {
        const src = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          env = gain(pan, 0);
        src.buffer = noise;
        filter.type = 'bandpass';
        filter.Q.value = 1.35;
        const t = start + delay;
        filter.frequency.setValueAtTime(hz * (1 + Math.random() * 0.33), t);
        filter.frequency.exponentialRampToValueAtTime(hz * (wet ? 0.45 : 1.9), t + duration);
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(amount * power * (wet ? 1 : 0.56), t + (wet ? 0.016 : 0.047));
        env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        src.connect(filter);
        filter.connect(env);
        src.start(t, Math.random() * 0.099, duration);
      }
    }
  }
  // Short filtered transients share the effects bus with footsteps. A
  // fixed landing time keeps the thud in sync with the telegraphed circle.
  function contactSound(kind, heavy,force=1) {
    const t = ctx.currentTime;
    function noiseSweep(from, to, amp, length, rise = 0.008, delay = 0) {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        out = gain(effects, 0);
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.Q.value = 1.25;
      const start = t + delay;
      filter.frequency.setValueAtTime(from, start);
      filter.frequency.exponentialRampToValueAtTime(to, start + length);
      out.gain.setValueAtTime(0, start);
      out.gain.linearRampToValueAtTime(amp, start + rise);
      out.gain.exponentialRampToValueAtTime(0.0001, start + length);
      src.connect(filter);
      filter.connect(out);
      src.loop=length>noise.duration;
      src.start(start, Math.random() * Math.max(0,noise.duration-length),length);
    }
    function metal(hz, tail, amp, bend = 1) {
      const src = ctx.createOscillator(),
        out = gain(effects, 0);
      src.frequency.setValueAtTime(hz, t);
      src.frequency.exponentialRampToValueAtTime(hz * bend, t + tail * 0.52);
      out.gain.setValueAtTime(0, t);
      out.gain.linearRampToValueAtTime(amp, t + 0.006);
      out.gain.exponentialRampToValueAtTime(0.00005, t + tail);
      src.connect(out);
      src.start(t);
      src.stop(t + tail);
    }
    if (kind === 'earth') {
      metal(71, 2.8, 0.22 * heavy, 0.48);
      metal(112, 1.55, 0.12 * heavy, 0.56);
      for (let i = 0; i < 5; i++) {
        noiseSweep(172 + 55 * i, 42, (0.84 * heavy) / (1 + i * 0.44), 0.68, 0.054 + i * 0.016, 0.312 * i);
        noiseSweep(1420 + i * 334, 102, (0.24 * heavy) / (1 + i * 0.6), 0.57, 0.018, 0.06 + i * 0.175);
      }
    } else if (kind === 'tread') {
      metal(88, 1.72, 0.19 * heavy, 0.39);
      metal(133, 0.75, 0.078 * heavy, 0.49);
      noiseSweep(240, 38, 0.83 * heavy, 0.65, 0.045);
      noiseSweep(680, 100, 0.29 * heavy, 0.59, 0.11, 0.16);
    } else if (kind === 'windbell') {
      // A small bronze shell rings at several slightly inharmonic frequencies.
      metal(1053, 2.2, 0.054 * force);
      metal(1060, 1.9, 0.022 * force);
      metal(2517, 0.81, 0.019 * force);
      metal(4128, 0.36, 0.01 * force);
    }else if(kind==='door'){
      noiseSweep(2450,805,.18,.09,.005);
      noiseSweep(448,117,.39,.24,.014,.064);
      noiseSweep(174,61,.47,.33,.019,.145);
    }else if(kind==='embers'){
      noiseSweep(1320,300,.049*force,.18,.003);
      noiseSweep(3240,930,.029*force,.062,.002,.127);
    }else if(kind==='footfall'){
      noiseSweep(243,54,.58*force,.56);
      noiseSweep(1812,322,.21*force,.34,.014,.04);
      metal(74,.56,.065*force,.58);
    }else if(kind==='bellow'){
      for(let i=0;i<8;i++){
        const body=force*(.76+.22*Math.sin(i*.82));
        noiseSweep(188+76*Math.sin(.59*i),62,.51*body,.67,.092,i*.194);
        noiseSweep(550+146*Math.sin(.67*i),166,.24*body,.59,.087,i*.192);
      }
      metal(87,1.49,.082*force,.51);
      metal(118,1.21,.039*force,.41);
    }else if(kind==='wingbeat'){
      noiseSweep(2160,195,.29*force,.62,.206);
      noiseSweep(507,61,.69*force,.65,.18,.12);
      noiseSweep(274,48,.57*force,.61,.05,.33);
      metal(81,.61,.084*force,.48);
    }else if (kind === 'takeoff'||kind==='alight') {
      for (let i=0;i<3;i++) noiseSweep(510,59,.5*force,.67,.052,i*.24);
      metal(104,.72,.107*force,.38);
      for(let i=0;i<8;i++)noiseSweep(3020-i*168,305,.11*force,.18,.004,.04*i*i);
    } else if (kind === 'growl' || kind === 'roar') {
      const blast = kind === 'roar';
      for (let i = 0; i < 5; i++) {
        noiseSweep(178 + i * 31, 66 + i * 9, blast ? 0.54 : 0.29, 0.61, 0.09, i * 0.14);
        if (blast) noiseSweep(1350 - i * 185, 327, 0.21, 0.6, 0.05, 0.16 * i);
      }
      metal(blast ? 98 : 79, 0.81, 0.075, 0.47);
      metal(blast ? 111 : 96, 0.84, 0.048, 0.48);
    } else if (kind === 'tick') {
      metal(1442, 0.41, 0.061, 0.92);
      noiseSweep(3405, 711, 0.23, 0.14);
    } else if (kind === 'loose') {
      noiseSweep(1920, 152, 0.26, 0.38);
      metal(264, 0.25, 0.055, 0.63);
    } else if (kind === 'swing' || kind === 'dodge') {
      noiseSweep(heavy ? 2570 : 1750, 144, 0.32, 0.32, 0.104);
      noiseSweep(490, 235, 0.47, 0.3, 0.12);
    } else if(kind==='chop'){
      noiseSweep(960,118,.48,.27);
      noiseSweep(2850,470,.18,.12,.004,.12);
      noiseSweep(360,62,.5,.47,.01,1);
    } else if(kind==='hiss'){
      noiseSweep(5400,1550,.11,.47,.022);
    } else if(kind==='cast-fire'){
      noiseSweep(220,1800,.29,.52,.057);
      noiseSweep(800,85,.25,.7,.12);
    } else if(kind==='cast-wind'){
      noiseSweep(300,950,.3,1.2,.25);
    } else if(kind==='cast-ice'){
      metal(2020,.57,.037,.57);
      noiseSweep(4600,620,.15,.33);
    } else if(kind==='cast-water'){
      splash(true,1.12);
    } else if(kind==='cast-spark'){
      noiseSweep(5100,202,.39,.22,.003);
      noiseSweep(710,88,.37,.48,.01,.078);
    } else if (kind === 'hit') {
      noiseSweep(4100, 620, 0.28, 0.19);
      metal(172, 0.13, 0.17, 0.32);
      for (const f of [943, 1716, 2195]) metal(f, 0.29, 0.026);
    } else if (kind === 'slam' || kind === 'hurt' || kind === 'death') {
      metal(133, 0.4, 0.19, 0.31);
      noiseSweep(470, 56, 0.7, 0.49);
      noiseSweep(1750, 512, 0.22, 0.39, 0.019, 0.035);
      if (kind === 'death') for (let i = 0; i < 6; i++) noiseSweep(4760, 810, 0.09, 0.21, 0.005, i * 0.073);
    } else if (kind === 'wake' || kind === 'warn') {
      noiseSweep(127, 615, 0.47, 0.64, 0.23);
      metal(heavy ? 82 : 111, 0.55, 0.074, 1.62);
      metal(heavy ? 89 : 116, 0.55, 0.05, 1.48);
    } else if (kind.startsWith('stone-')) {
      const lit = kind === 'stone-light' || kind === 'stone-unlock';
      noiseSweep(540, 112, 0.18, 0.28, 0.05);
      metal(kind === 'stone-miss' ? 97 : 208, 0.23, 0.082, 1.33);
      if (lit) metal(1192, 1.07, 0.038);
      if (kind === 'stone-unlock') {
        noiseSweep(440, 4300, 0.32, 0.61, 0.17);
        metal(817, 1.78, 0.044);
      }
    } else if (kind === 'horn') {
      noiseSweep(154, 1356, 0.4, 0.67, 0.16);
      metal(138, 0.87, 0.095, 1.18);
      metal(283, 0.79, 0.043, 1.16);
    } else if (kind === 'victory' || kind === 'relic') {
      noiseSweep(970, 6100, 0.09, 0.68, 0.22);
      for (const f of [483, 976, 1530, 2025, 3114]) metal(f, kind === 'victory' ? 3.2 : 1.65, 0.024);
    }
  }
  function step(p, left, landing, hoof = false) {
    const now = ctx.currentTime;
    const wood = !!p.room ||
      onBridge(p.x, p.z) ||
      !!p.deck ||
      (p.x - basinShift(p.x) >= jetty.start &&
        p.x - basinShift(p.x) <= jetty.end &&
        Math.abs(p.z - jetty.z) < jetty.width * 0.5);
    const grass = !wood && trailDistance(p.x, p.z) > 0.94;
    const effort = landing ? 1.46 : 0.54 + 0.46 * clamp(p.speed / (hoof ? 14 : 7.4));
    const weight = effort * (0.86 + Math.random() * 0.26);
    const pan = ctx.createStereoPanner();
    pan.pan.value = hoof && p.kind === 'hart' ? (hoof.front ? 0.055 : -0.055) : left ? -0.14 : 0.14;
    pan.connect(effects);
    function grain(delay, hz, level, duration, q, attack = 0.009) {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.value = hz * (0.88 + 0.24 * Math.random());
      filter.Q.value = q;
      const envelope = gain(pan, 0);
      const t = now + delay;
      envelope.gain.setValueAtTime(0, t);
      envelope.gain.linearRampToValueAtTime(level * weight, t + attack);
      envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      src.connect(filter);
      filter.connect(envelope);
      src.start(t, Math.random() * 0.38, duration);
    }
    if (hoof) {
      const snow = !wood && (p.y >= 165 || glacier(p.x, p.z) > 0.45);
      const hard = wood ? 1.35 : snow ? 0.48 : grass ? 0.76 : 1;
      const scale = (left ? 0.94 : 1.05) * (hoof.front ? 1.08 : 0.96);
      if (p.kind === 'hart') {
        // A pair of split hooves compresses the surface, then clicks apart.
        grain(0, wood ? 255 : 178, 0.75, 0.147, 1.36, 0.008);
        grain(0.005, 1045 * scale, 0.26 * hard, 0.084, 3.2, 0.002);
        grain(0.03, 1520 * scale, 0.185 * hard, 0.071, 4.65, 0.002);
        grain(0.038, snow ? 2930 : 2370, snow ? 0.138 : 0.077, 0.19, 1.08, 0.017);
      } else if (p.kind === 'frost') {
        // Short shoe strikes leave space for all four beats of the gallop.
        grain(0, wood ? 243 : 167, 0.71, 0.137, 1.52, 0.003);
        grain(0.001, (wood ? 895 : 673) * scale, 0.4 * hard, 0.095, 5.4, 0.002);
        grain(0.009, 1580 * scale, 0.145 * hard, 0.075, 4.8, 0.002);
        grain(0.02, 3270, 0.053, 0.119, 1.26, 0.012);
      } else if (p.kind === 'fjord') {
        // Muted, evenly spaced knocks with softer rear shoes.
        grain(0, wood ? 178 : 108, hoof.front ? 0.98 : 0.72, 0.17, 1.52, 0.006);
        grain(0.005, (wood ? 468 : 312) * scale, 0.34 * hard, 0.103, 3.8, 0.005);
        grain(0.022, grass ? 1470 : 945, 0.093, 0.126, 1.61);
      } else if (p.kind === 'ibex') {
        // A hard, close double tap on the tips of the cloven hooves.
        grain(0, wood ? 340 : 261, 0.56, 0.117, 1.81, 0.004);
        grain(0.002, 1430 * scale, 0.33 * hard, 0.064, 4.4, 0.002);
        grain(0.022, 2070 * scale, 0.206 * hard, 0.057, 5, 0.002);
        grain(0.032, snow ? 3200 : 2640, snow ? 0.16 : 0.06, 0.146, 1.24);
      } else if (p.kind === 'sleipnir') {
        // The inner legs strike on a slight delay. Shorten it at full speed.
        const second = 0.066 - 0.026 * p.rush;
        grain(0, wood ? 211 : 123, 0.84, 0.143, 1.34, 0.004);
        grain(0.002, 489 * scale, 0.45 * hard, 0.086, 3.86, 0.002);
        grain(second, 198 * scale, 0.46, 0.115, 1.42, 0.004);
        grain(second + 0.002, 816 * scale, 0.28 * hard, 0.079, 4.2, 0.002);
      } else if (p.kind === 'pegasus') {
        grain(0, wood ? 246 : 167, 0.67, 0.146, 1.41, 0.005);
        grain(0.004, 784 * scale, 0.27 * hard, 0.11, 4.21, 0.002);
        grain(0.017, 2270 * scale, 0.105, 0.177, 3.27, 0.01);
      } else if (p.kind === 'kelpie') {
        grain(0, wood ? 227 : 153, 0.71, 0.17, 1.3, 0.004);
        grain(0.01, 489 * scale, 0.32 * hard, 0.164, 2.63, 0.005);
        grain(0.034, 1360 * scale, 0.094, 0.187, 1.9, 0.012);
      } else if (p.kind === 'unicorn') {
        // A light strike with an airy, glass-like trailing shimmer.
        grain(0, wood ? 258 : 187, 0.61, 0.14, 1.47, 0.004);
        grain(0.003, 742 * scale, 0.295 * hard, 0.104, 4.8, 0.003);
        grain(0.012, 2770 * scale, 0.139, 0.238, 8.4, 0.012);
        grain(0.03, 4910, 0.067, 0.257, 2.9, 0.025);
      } else {
        // The bay lands heavily on the middle beat of a collected canter.
        grain(0, wood ? 196 : 122, hoof.front ? 0.89 : 1.05, 0.226, 1.72, 0.005);
        grain(0.003, (wood ? 571 : 381) * scale, 0.47 * hard, 0.148, 4.16, 0.004);
        grain(0.019, 760 * scale, 0.17 * hard, 0.123, 3.1, 0.005);
        grain(0.027, grass ? 2160 : 1310, 0.059, 0.187, 1.44, 0.016);
      }
      if (landing) grain(0.052, p.kind === 'hart' ? 210 : 151, 0.64, 0.24, 1.64, 0.01);
      return;
    }
    // A padded heel impact, then the softer scrape as the toe bears weight.
    const roll = 0.035 + Math.random() * 0.031;
    grain(0, wood ? 225 : 117, wood ? 0.79 : 0.58, landing ? 0.29 : 0.19, wood ? 2.7 : 1.44, 0.013);
    grain(roll, wood ? 390 : 235, grass ? 0.11 : 0.18, 0.168, 1.72, 0.024);
    if (grass) {
      grain(0.01, 2820, 0.038, 0.25, 1.46, 0.026);
      grain(roll + 0.011, 1850, 0.048, 0.22, 1.38, 0.037);
    } else {
      grain(0.014, wood ? 950 : 1640, wood ? 0.054 : 0.067, 0.159, 1.47);
    }
    if (landing) grain(0.073, 802, 0.09, 0.202, 1.51);
  }
  return {
    get active() {
      return active;
    },
    setActive(value) {
      active = value;
      if (active && !paused) resume();
      else fade();
    },
    levels(musicAmount, ambientAmount) {
      scoreLevel = clamp(musicAmount);
      worldLevel = clamp(ambientAmount);
      if (ctx) {
        music.gain.setTargetAtTime(scoreLevel, ctx.currentTime, 0.054);
        effects.gain.setTargetAtTime(worldLevel, ctx.currentTime, 0.054);
      }
    },
    unlock() {
      if (active && !paused && (!ctx || ctx.state !== 'running' || score.paused)) resume();
    },
    pause(value) {
      if (paused === value) return;
      paused = value;
      fade();
    },
    tick(p, weather, phase, hoof) {
      const call = p.rideState === 'calling' && lastState !== 'calling';
      lastState = p.rideState;
      const foot = phase >= 0.5;
      const landing = p.grounded && !grounded;
      const contact = landing || (p.grounded && p.speed > 0.5 && foot !== lastFoot);
      lastFoot = foot;
      grounded = p.grounded;
      if (!audible() || !ctx || ctx.state !== 'running') return;
      const track = musicAt(p, p.district);
      score.update(track);
      if (p.giant) {
        const g = p.giant;
        const footfall = g.footfall;
        const distance = Math.hypot(p.x - g.x, p.z - g.z);
        if (footfall !== lastTread && distance < 604)
          contactSound(
            'tread',
            ((g.contact > 1 ? 0.58 : 0.89) - 0.32 * (p.onGiant ? 1 : 0)) * (1 - distance / 604) ** 1.27,
          );
        lastTread = footfall;
      } else lastTread = undefined;
      const e = p.peak;
      if (e && e.age > 0) {
        if (e.impact) {
          const f = e.impact,
            d = Math.hypot(p.x - f.x, p.z - f.z),
            at = f.at + d / 1080;
          if (lastPeakAge < at && e.age >= at && e.age - at < 0.3)
            contactSound('earth', (Math.abs(p.onGiant) === 2 ? 0.38 : 0.84) * clamp(1.17 - d / 698));
        }
        for (let i = 0; i < steps.length; i++) {
          const f = breaks[i],
            d = Math.hypot(p.x - f.x, p.z - f.z);
          const at = steps[i] + d / 1080;
          if (e.age >= at && lastPeakAge < at && e.age - at < 0.3)
            contactSound('earth', Math.min(1.26, 0.26 * f.size + 0.43) * clamp(1.4 - d / 765));
        }
      }
      lastPeakAge = e?.age ?? -1;
      const { id, age, rate, strength, gust: amount } = weather;
      if (age >= 0 && age < 7.85 && played !== id) {
        played = id;
        gust.playbackRate = rate;
        gust.currentTime = age;
        play(gust);
      }
      const t = ctx.currentTime;
      for (const e of p.combat.events) contactSound(e.bell ? 'windbell' : e.kind, e.alpha, e.force);
      // Leave a quiet gap when circling the edge of the clearing.
      const bell = bellInReach(p, nearbyBell < 0 ? 12 : 16);
      if (bell >= 0 && bell !== nearbyBell && t >= nextChime) {
        contactSound('windbell', false, 0.32);
        nextChime = t + 7;
      }
      nearbyBell = bell;
      if (p.room && t>nextEmber) {
        nextEmber=t+.67+Math.random()*2.35;
        contactSound('embers',false,clamp(1.32-.17*Math.hypot(Math.abs(p.room.x)-3.7,p.room.z+3.51)));
      }
      const underwater = p.depth > 2.55 || (p.y < -2.55 && inLagoon(p.x, p.z));
      muffler.frequency.setTargetAtTime(underwater ? 580 : p.room ? 4800 : 20000,t,0.085);
      if(underwater && t>=nextBubble){
        nextBubble=t+0.42+Math.random()*1.6;
        for(let i=0;i<4;i++){
          const at=t+0.078*i+Math.random()*0.048;
          const bubble=ctx.createOscillator(), env=gain(effects,0);
          const hz=185+Math.random()*360;
          bubble.frequency.setValueAtTime(hz,at);
          bubble.frequency.exponentialRampToValueAtTime(hz*1.8,at+.073);
          env.gain.setValueAtTime(0,at);
          env.gain.linearRampToValueAtTime(.027,at+.012);
          env.gain.exponentialRampToValueAtTime(.0001,at+.12);
          bubble.connect(env);
          bubble.start(at);
          bubble.stop(at+.14);
        }
      }
      water(p, t);
      windRush(p, t);
      seaSound(p,t);
      crickets(p, t);
      windGain.gain.setTargetAtTime(age < 0 || age >= 8 ? 0 : strength * 1.2, t, 0.12);
      const depth = track === 'ocean' ? p.depth || 0 : 0;
      const deep = clamp(depth / 120);
      treble.gain.setTargetAtTime(-4 * clamp(depth / 6) - 5 * deep, t, 0.28);
      const mix = (1 - 0.22 * deep) * (1 - 0.25 * amount) * (p.combat.active ? 0.63 : 1);
      music.gain.setTargetAtTime(scoreLevel * mix, t, 0.23);
      if (p.helm >= 0 && lastWhale !== p.helm && p.time - p.helm < 0.24) whale();
      lastWhale = p.helm;
      const chapel = Math.hypot(p.x + 890, p.z - 1280);
      if (chapel < 210 && amount > 0.39 && p.time - windBell > 1.82) {
        strike(0.81 * (1 - chapel / 210));
        windBell = p.time;
      }
      if (p.time < windBell) windBell = -100;
      if (p.ringTime !== lastStrike && p.time >= p.ringTime + 0.105) {
        if (p.time - p.ringTime < 0.37) strike();
        lastStrike = p.ringTime;
      }
      if (p.boat.wet !== lastWet && p.boat.power > 0.16) splash(p.boat.wet, p.boat.power);
      lastWet = p.boat.wet;
      if (!underwater && p.swimming && p.speed > 0.7) {
        const stroke = Math.floor((p.time * 7.45) / Math.PI);
        if (lastStroke !== stroke) splash(stroke % 2 === 0, 0.51 + 0.4 * p.skim);
        lastStroke = stroke;
      } else lastStroke = -1;
      const rung = p.climbing ? Math.floor((p.y - 0.74) / 0.38) : null;
      if (p.climbing && lastRung !== rung) step(p, rung % 2, false);
      lastRung = rung;
      if (call) whistle();
      if (hoof || (landing && p.mounted)) {
        hoofSide = hoof?.left ?? !hoofSide;
        step(p.horse, hoofSide, landing, hoof || { front: true, left: hoofSide });
      }
      if (contact && p.rideState === 'foot' && p.boat.mode === 'tied') step(p, foot, landing);
    },
  };
}
