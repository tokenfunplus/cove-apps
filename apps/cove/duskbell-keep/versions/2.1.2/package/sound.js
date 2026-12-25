import { arrange, themeFor } from "./music.js";
import { renderChirp } from "./tavern-chirp.js";

// Short plucked, struck and bowed voices share one mixer and carry no sample assets.
const cues = {
  toll: [["sine",196,195,0,2.7,.4],["sine",393,391,0,2.1,.25],["sine",588,587,.015,1.8,.19],["triangle",790,771,.01,.72,.14]],
  perfect: [["sine",987,1245,0,.19,.13]],
  bossWarn: [["triangle", 170, 124, 0, .37, .25],["sine", 246, 198, .23, .33, .2]],
  bossShift: [["triangle", 114, 72, 0, .45, .31],["sine", 280, 92, .18, .45, .22]],
  judgment: [["triangle", 130, 42, 0, .38, .25]],
  bossSummon: [["sine", 587, 330, 0, .37, .18]],
  thunderMark: [["triangle", 410, 94, 0, .22, .26]],
  stormFront: [["triangle", 310, 77, 0, .32, .23],["sine", 114, 58, .1, .38, .24]],
  faultLine: [["sine", 82, 39, 0, .4, .33]],
  vault: [["triangle", 91, 37, 0, .36, .31]],
  dragonBreath: [["triangle", 152, 56, 0, .38, .3]],
  meteorShower: [["sine", 106, 47, 0, .32, .28]],
  hurricane: [["triangle", 276, 126, 0, .5, .14],["sine", 610, 242, .12, .46, .12]],
  storm: [["sine", 137, 46, 0, .45, .25]],
  stormStrike: [["triangle", 597, 115, 0, .16, .23],["sine", 186, 55, .046, .26, .19]],
  flameImpact: [["triangle", 260, 86, 0, .19, .17]],
  frostImpact: [["sine", 1120, 720, 0, .21, .15],["triangle", 1420, 960, .04, .12, .1]],
  lightningImpact: [["triangle", 710, 134, 0, .13, .19]],
  draw:    [["triangle", 130, 205, 0, .16, .13], ["sine", 260, 325, .04, .12, .05]],
  loose:   [["triangle", 640, 95, 0, .095, .25], ["sine", 165, 72, .012, .09, .18]],
  hit:     [["triangle", 220, 53, 0, .065, .28]],
  kill:    [["triangle", 315, 140, 0, .09, .17], ["sine", 659, 659, .04, .18, .13]],
  breach:  [["sine", 115, 39, 0, .3, .45], ["triangle", 156, 63, .045, .16, .17]],
  frost:   [["sine", 932, 330, 0, .28, .23], ["sine", 1397, 699, .07, .36, .17], ["triangle", 1760, 880, .16, .39, .08]],
  forge:   [["triangle", 225, 110, 0, .08, .28], ["sine", 988, 981, 0, .36, .16], ["sine", 1480, 1470, .1, .32, .08]],
  flame:   [["triangle", 180, 78, 0, .13, .12]],
  iceArrow:[["sine", 970, 618, 0, .2, .13]],
  lightning:[["triangle", 470, 125, 0, .12, .23], ["sine", 913, 455, .025, .19, .13]],
  arcane:  [["sine", 392, 660, 0, .23, .16], ["sine", 784, 650, .04, .19, .08]],
  ward:    [["sine", 523, 523, 0, .24, .14], ["sine", 784, 784, .06, .27, .12]],
  warning: [["triangle", 250, 306, 0, .22, .12]],
  enemySpell:[["triangle", 240, 77, 0, .22, .2], ["sine", 106, 43, .07, .21, .24]],
  fire:    [["triangle", 120, 37, 0, .23, .29], ["sine", 99, 57, .07, .17, .13]],
  clash:   [["triangle", 420, 95, 0, .09, .14]],
  charge:  [["triangle", 146, 61, 0, .17, .22]],
  hex:     [["sine", 391, 523, 0, .3, .12], ["sine", 587, 698, .08, .31, .13]],
  launch:  [["triangle", 190, 79, 0, .24, .16]],
  stone:   [["sine", 90, 37, 0, .3, .34], ["triangle", 201, 47, .03, .19, .16]],
  watch:   [["triangle", 196, 196, 0, .22, .21], ["triangle", 294, 294, .17, .35, .18]],
  clear:   [["triangle", 294, 294, 0, .22, .16], ["triangle", 370, 370, .13, .24, .17], ["sine", 440, 440, .27, .52, .23]],
  won:     [["triangle", 294, 294, 0, .22, .19], ["triangle", 392, 392, .17, .25, .17], ["triangle", 494, 494, .34, .25, .18], ["sine", 587, 587, .52, .72, .25]],
  lost:    [["triangle", 196, 196, 0, .38, .17], ["triangle", 165, 165, .28, .42, .17], ["sine", 110, 108, .62, .7, .25]],
};

export function soundscape(createContext = () => new AudioContext()) {
  let context, master, musicBus, speechSource, speechRequest, effectsOn = true, musicOn = true, speechOn = true, theme, nextBeat = 0, beat = 0;
  const effects = new Set(), music = new Set();
  const last = new Map();

  function stop(voices) {
    for (const voice of voices) voice.stop();
    voices.clear();
  }

  function quietEffects() {
    stop(effects);
    last.clear();
  }

  function stopMusic() {
    stop(music);
    theme = null;
  }

  function unlock() {
    if (!effectsOn && !musicOn && !speechOn) return;
    try {
      if (!context) {
        context = createContext();
        master = context.createGain();
        master.gain.value = .42;
        master.connect(context.destination);
        musicBus = context.createGain();
        musicBus.connect(master);
      }
      if (context.state === "suspended") return context.resume().catch(() => {});
    } catch { /* Audio is optional on hosts without output. */ }
  }

  function note(voices, type, from, to, start, length, volume, attack) {
    if (voices.size >= 20) return;
    const voice = context.createOscillator(), gain = context.createGain();
    const end = start + length;
    voice.type = type;
    voice.frequency.setValueAtTime(from, start);
    voice.frequency.exponentialRampToValueAtTime(to, end);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(length / 2, attack));
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    voice.connect(gain);
    gain.connect(voices === music ? musicBus : master);
    voices.add(voice);
    voice.onended = () => { voices.delete(voice); voice.disconnect(); gain.disconnect(); };
    voice.start(start);
    voice.stop(end + .01);
  }

  function play(cue) {
    if (!effectsOn || !master || context.state !== "running" || !Object.hasOwn(cues, cue)) return;
    const now = context.currentTime;
    if (now - (last.get(cue) ?? -1) < .055) return;
    last.set(cue, now);
    for (const [type, from, to, delay, length, volume] of cues[cue]) {
      note(effects, type, from, to, now + delay, length, volume, .007);
    }
  }

  function updateMusic(phase, wave) {
    if (!musicOn || !master || context.state !== "running") return;
    const wanted = themeFor(phase, wave), now = context.currentTime;
    if (wanted !== theme) {
      stopMusic();
      theme = wanted;
      nextBeat = now + .04;
      beat = 0;
    }
    if (!theme) return;
    const duration = 60 / theme.bpm;
    if (nextBeat < now - duration) nextBeat = now + .04;
    while (nextBeat < now + .15) {
      const start = Math.max(nextBeat, now);
      arrange(theme, beat++, (type, pitch, length, volume, attack, end = pitch) => {
        note(music, type, pitch, end, start, length, volume, attack);
      });
      nextBeat += duration;
    }
  }

  function stopSpeech() {
    speechRequest = null;
    if (speechSource) speechSource.stop();
    speechSource = null;
    if (musicBus) musicBus.gain.setTargetAtTime(1,context.currentTime,.065);
  }

  function speak(score,speaker,offset = 0) {
    stopSpeech();
    if (!speechOn || offset >= score.duration || !score.cues.length) return;
    const resumed = unlock(), request = {};
    speechRequest = request;
    const playVoice = () => {
      if (speechRequest !== request || !master || context.state !== "running") return;
      const {samples,sampleRate} = renderChirp(score,speaker);
      const buffer = context.createBuffer(1,samples.length,sampleRate);
      buffer.copyToChannel(samples,0);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(master);
      musicBus.gain.setTargetAtTime(.4,context.currentTime,.05);
      speechSource = source;
      source.onended = () => {
        source.disconnect();
        if (speechSource !== source) return;
        speechSource = null;
        musicBus.gain.setTargetAtTime(1,context.currentTime,.065);
      };
      source.start(0,offset);
    };
    if (resumed) void resumed.then(playVoice);
    else playVoice();
  }

  return {
    unlock, play, updateMusic, speak, stopSpeech,
    quiet() { quietEffects(); stopMusic(); stopSpeech(); },
    setEffects(value) { effectsOn = value; if (!value) quietEffects(); },
    setSpeech(value) { speechOn = value; if (!value) stopSpeech(); },
    setMusic(value) { musicOn = value; if (!value) stopMusic(); },
  };
}
