const patterns = {
  ease: [["inhale", 4], ["exhale", 6]],
  even: [["inhale", 4], ["exhale", 4]],
  pause: [["inhale", 4], ["hold", 2], ["exhale", 6]],
};

const themes = ["ocean", "aurora", "ember", "mist", "moon", "void"];
const layers = ["ocean", "rain", "forest", "fire", "stream", "night"];
const frequencies = ["off", "light", "standard", "steady"];
const intentions = ["relax", "clear", "sleep", "focus"];
const moods = ["calm", "bright", "neutral", "tired", "restless"];
const presets = {
  reset:   {minutes:1,  pattern:"even",  theme:"mist",   frequency:"light",    intent:"clear", track:"off", ambient:{stream:32}},
  daily:   {minutes:5,  pattern:"ease",  theme:"ocean",  frequency:"standard", intent:"relax", track:"shuffle", ambient:{ocean:30}},
  sleep:   {minutes:10, pattern:"ease",  theme:"moon",   frequency:"light",    intent:"sleep", track:"off", ambient:{night:36, rain:15}},
  morning: {minutes:3,  pattern:"pause", theme:"aurora", frequency:"standard", intent:"focus", track:"off", ambient:{forest:34}},
  free:    {minutes:3,  pattern:"even",  theme:"void",   frequency:"off",      intent:"relax", track:"off", ambient:{}},
};

function breathPhase(pattern, total, elapsed) {
  const phases = patterns[pattern];
  const cycle = phases.reduce((sum, pair) => sum + pair[1], 0);
  const end = total - total % cycle;
  // A partial cycle is quiet time after the final exhale. Never cue an unfinished breath.
  if (elapsed >= end) return {key:"settle", scale:.74, end};
  let offset = elapsed % cycle;
  for (const [key, seconds] of phases) {
    if (offset < seconds) {
      const amount = (1 - Math.cos(Math.PI * offset / seconds)) / 2;
      const scale = key === "inhale" ? .74 + .26 * amount : key === "exhale" ? 1 - .26 * amount : 1;
      return {key, scale, seconds, end, offset};
    }
    offset -= seconds;
  }
}

function parseSettings(raw) {
  try { return JSON.parse(raw) || {}; } catch { return {}; }
}

function resolveSettings(raw = {}, language = "en") {
  const pick = (value, options, fallback) => options.includes(value) ? value : fallback;
  const number = (value, min, max, fallback) => Number.isFinite(value) && value >= min && value <= max ? value : fallback;
  const languages = ["en","zh","ja"];
  const scenes = {};
  for (const [scene, base] of Object.entries(presets)) {
    const saved = raw.scenes?.[scene] ?? {};
    scenes[scene] = {
      minutes: Number.isInteger(saved.minutes) ? number(saved.minutes, 1, 60, base.minutes) : base.minutes,
      pattern: pick(saved.pattern, Object.keys(patterns), base.pattern),
      theme: pick(saved.theme, themes, base.theme),
      intent: pick(saved.intent, intentions, base.intent),
      track: pick(saved.track, ["off","shuffle",...tideTracks], base.track),
      music: number(saved.music, 0, 100, 38),
      cueVolume: number(saved.cueVolume, 0, 100, 55),
      cues: saved.cues === true,
      ambient: Object.fromEntries(layers.map(id => [id, number(saved.ambient?.[id],0,100,base.ambient[id] ?? 0)])),
      frequency: pick(saved.frequency, frequencies, base.frequency)
    };
  }
  return {
    scene: pick(raw.scene, Object.keys(scenes), "daily"), scenes,
    language: pick(raw.language, languages, pick(language, languages, "en")),
    rate: number(raw.rate, .5, 1.5, .8),
    voices: Object.fromEntries(languages.map(id => [id, typeof raw.voices?.[id] === "string" && raw.voices[id] !== "system" ? raw.voices[id] : ""])),
    muted: raw.muted === true, ai: raw.ai === true, voice: raw.voice === true,
    immersive: raw.immersive !== false, timer: raw.timer !== false, power: raw.power === true,
  };
}

function dayKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
}

function monthGrid(date) {
  const year = date.getFullYear(), month = date.getMonth();
  const count = new Date(year, month + 1, 0).getDate();
  const leading = (new Date(year, month, 1).getDay() + 6) % 7;
  return Array.from({length:leading + count}, (_, i) => i < leading ? null : new Date(year,month,i - leading + 1));
}

function summarize(rows) {
  const days = new Map(), feelings = {}, places = {};
  let minutes = 0;
  for (const row of rows) {
    const key = dayKey(new Date(row.finished));
    if (!days.has(key)) days.set(key, []);
    days.get(key).push(row);
    minutes += row.minutes;
    if (moods.includes(row.mood)) feelings[row.mood] = (feelings[row.mood] || 0) + 1;
    if (themes.includes(row.theme)) places[row.theme] = (places[row.theme] || 0) + 1;
  }
  const favorite = Object.keys(places).sort((a,b) => places[b] - places[a])[0];
  return {days, minutes, feelings, favorite};
}
