// Eight-bar themes over modal bass lines. Each entry is a MIDI note or a rest.
const watch = {
  bpm: 71,
  bass: [38, 38, 34, 36, 38, 41, 36, 38],
  lead: [
    [62, 69, 65, null], [64, 62, null, 57], [58, 65, 62, null], [60, 67, 64, 60],
    [62, 65, 69, null], [67, 65, 60, 57], [60, 64, 67, null], [65, 64, 62, null],
  ],
};
const siege = {
  bpm: 101,
  bass: [38, 38, 36, 38, 34, 36, 38, 33],
  lead: [
    [62, null, 65, 64], [62, 57, 60, 62], [67, 64, 60, null], [62, 65, 69, 65],
    [70, null, 65, 62], [67, 64, 60, 64], [65, 64, 62, 60], [61, 64, 57, 61],
  ],
};
const wilds = {
  bpm: 110,
  bass: [35, 35, 31, 33, 35, 38, 33, 30],
  lead: [
    [59, 66, 62, 61], [59, null, 57, 59], [55, 62, 67, 66], [64, null, 61, 57],
    [59, 62, 66, 71], [69, 66, 62, 57], [57, 61, 64, 66], [63, null, 66, 63],
  ],
};
const cinders = {
  bpm: 119,
  bass: [36, 36, 32, 34, 36, 39, 34, 31],
  lead: [
    [60, 67, 63, 61], [60, 72, 70, 67], [68, 63, 60, 56], [58, 65, 62, 58],
    [60, 63, 67, 72], [75, 74, 70, 67], [70, 65, 62, 58], [59, 62, 67, 71],
  ],
};

const tavern = {
  bpm: 87,
  beats: 3,
  bass: [43,45,41,43,38,41,43,43],
  lead: [
    [67,71,74],[76,72,69],[65,69,72],[74,71,67],
    [62,66,69],[72,69,65],[67,71,74],[71,69,67],
  ],
};

export function themeFor(phase, wave) {
  if (phase === "tavern") return tavern;
  if (phase === "paused" || phase === "won" || phase === "lost") return null;
  if (phase !== "battle") return watch;
  if (wave >= 13) return cinders;
  return wave >= 7 ? wilds : siege;
}

const pitch = midi => 440 * 2 ** ((midi - 69) / 12);
export function arrange(theme, beat, emit) {
  const beats = theme.beats ?? 4;
  const bar = Math.floor(beat / beats) % theme.bass.length;
  const pulse = beat % beats, root = theme.bass[bar], length = 60 / theme.bpm;
  const lead = theme.lead[bar][pulse];
  if (theme === tavern) {
    emit("triangle",pitch(pulse===0 ? root : root+(pulse===1 ? 19 : 12)),length*.88,.089,.009);
    emit("triangle",pitch(lead),length*.72,.076,.012);
    emit("sine",pitch(lead+12),length*.34,.037,.009);
    return;
  }
  if (lead !== null) emit("triangle", pitch(lead), length * .8, .085, .015);
  if (pulse === 0) {
    emit("sine", pitch(root), length * 3.8, .14, .17);
    emit("triangle", pitch(root + 19), length * 3.6, .036, .28);
  }
  if (pulse === 2) emit("sine", pitch(root + 7), length * 1.65, .065, .09);
  if (theme !== watch && pulse % 2 === 0) emit("sine", 66, length * .36, .18, .014, 36);
}
