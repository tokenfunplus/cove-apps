"use strict";
const notes = ["C4","C♯4","D4","D♯4","E4","F4","F♯4","G4","G♯4","A4","A♯4","B4","C5"];
const white = [60,62,64,65,67,69,71,72];
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
const nameOf = midi => notes[midi - 60];

function createSynth() {
  const voices = new Set();
  let audio, output, level = .65;
  function fade() {
    for (const voice of voices) {
      const t = voice.context.currentTime;
      voice.gain.cancelScheduledValues(t);
      voice.gain.setTargetAtTime(0,t,.008);
    }
    voices.clear();
  }
  function volume(value) {
    level = value / 100;
    if (output) output.gain.setTargetAtTime(level,audio.currentTime,.01);
  }
  async function play(midi, timbre = "soft", polyphonic = false) {
    if (!audio || audio.state==="closed") {
      audio = new AudioContext();
      output = audio.createGain();
      output.gain.value = level;
      output.connect(audio.destination);
    }
    if (audio.state!=="running") {
      let timer;
      try {
        await Promise.race([audio.resume(),new Promise((_,reject)=>{timer=setTimeout(reject,1800);})]);
      } finally { clearTimeout(timer); }
    }
    if (audio.state!=="running") throw new Error("Audio unavailable");
    if (!polyphonic || voices.size>=8) fade();
    const t = audio.currentTime;
    const osc = audio.createOscillator(), voice = audio.createGain();
    const harmonics = timbre==="soft" ? [0,1,.23,.09,.05,.01] : [0,1,.54,.2,.15,.12,.05,.04];
    osc.setPeriodicWave(audio.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics)));
    osc.frequency.value = frequency(midi);
    voice.gain.setValueAtTime(0,t);
    voice.gain.linearRampToValueAtTime(.38,t+.012);
    voice.gain.exponentialRampToValueAtTime(.17,t+.28);
    voice.gain.exponentialRampToValueAtTime(.0001,t+1.35);
    osc.connect(voice).connect(output);
    osc.onended = () => { voice.disconnect(); voices.delete(voice); };
    try { osc.start(t); }
    catch (error) { voice.disconnect(); throw error; }
    osc.stop(t+1.4);
    voices.add(voice);
  }
  return {play,volume,fade};
}
