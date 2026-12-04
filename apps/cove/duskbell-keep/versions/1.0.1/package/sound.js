// Short plucked, struck and bowed voices share one mixer and carry no sample assets.
const cues = {
  draw:    [["triangle", 130, 205, 0, .16, .13], ["sine", 260, 325, .04, .12, .05]],
  loose:   [["triangle", 640, 95, 0, .095, .25], ["sine", 165, 72, .012, .09, .18]],
  hit:     [["triangle", 220, 53, 0, .065, .28]],
  kill:    [["triangle", 315, 140, 0, .09, .17], ["sine", 659, 659, .04, .18, .13]],
  breach:  [["sine", 115, 39, 0, .3, .45], ["triangle", 156, 63, .045, .16, .17]],
  frost:   [["sine", 932, 330, 0, .28, .23], ["sine", 1397, 699, .07, .36, .17], ["triangle", 1760, 880, .16, .39, .08]],
  forge:   [["triangle", 225, 110, 0, .08, .28], ["sine", 988, 981, 0, .36, .16], ["sine", 1480, 1470, .1, .32, .08]],
  watch:   [["triangle", 196, 196, 0, .22, .21], ["triangle", 294, 294, .17, .35, .18]],
  clear:   [["triangle", 294, 294, 0, .22, .16], ["triangle", 370, 370, .13, .24, .17], ["sine", 440, 440, .27, .52, .23]],
  won:     [["triangle", 294, 294, 0, .22, .19], ["triangle", 392, 392, .17, .25, .17], ["triangle", 494, 494, .34, .25, .18], ["sine", 587, 587, .52, .72, .25]],
  lost:    [["triangle", 196, 196, 0, .38, .17], ["triangle", 165, 165, .28, .42, .17], ["sine", 110, 108, .62, .7, .25]],
};

export function soundscape(createContext = () => new AudioContext()) {
  let context, master, enabled = true;
  const voices = new Set();
  const last = new Map();

  function quiet() {
    for (const voice of voices) voice.stop();
    voices.clear();
    last.clear();
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!context) {
        context = createContext();
        master = context.createGain();
        master.gain.value = .38;
        master.connect(context.destination);
      }
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch { /* The game is also playable on hosts without audio output. */ }
  }
  function play(cue) {
    if (!enabled || !master || context.state === "closed") return;
    const now = context.currentTime;
    if (now - (last.get(cue) ?? -1) < .055) return;
    last.set(cue, now);
    for (const [type, from, to, delay, length, volume] of cues[cue]) {
      if (voices.size >= 20) break;
      const voice = context.createOscillator(), gain = context.createGain();
      const start = now + delay, end = start + length;
      voice.type = type;
      voice.frequency.setValueAtTime(from, start);
      voice.frequency.exponentialRampToValueAtTime(to, end);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + .007);
      gain.gain.exponentialRampToValueAtTime(.0001, end);
      voice.connect(gain); gain.connect(master); voices.add(voice);
      voice.onended = () => { voices.delete(voice); voice.disconnect(); gain.disconnect(); };
      voice.start(start); voice.stop(end + .01);
    }
  }
  return { unlock, play, quiet, setEnabled(value) { enabled = value; if (!value) quiet(); } };
}
