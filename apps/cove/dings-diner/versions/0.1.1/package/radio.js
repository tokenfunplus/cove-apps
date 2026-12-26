// One unlocked player supplies the dance clock. The meal always follows wall time.
globalThis.DinerRadio = (() => {
  "use strict";
  const playing = new Set();
  const levels = { bell: 0.78, pop: 0.32, applause: 0.95, bravo: 0.36, ovation: 0.43, fanfare: 0.56 };
  const tracks = [
    {
      id: "swing",
      file: "swing.mp3",
      bpm: 160,
      title: ["Brass on Toast", "吐司铜管乐"],
      style: ["Brass swing", "铜管摇摆"],
    },
    {
      id: "keys",
      file: "keys.mp3",
      bpm: 128,
      title: ["Sunny Side Stride", "煎蛋小步舞"],
      style: ["Stride piano", "轻快钢琴"],
    },
    {
      id: "strings",
      file: "strings.mp3",
      bpm: 144,
      title: ["Fiddle & Fries", "薯条弦舞"],
      style: ["Violin swing", "提琴摇摆"],
    },
    {
      id: "mambo",
      file: "mambo.mp3",
      bpm: 112,
      title: ["Mango Mambo", "芒果曼波"],
      style: ["Marimba mambo", "木琴曼波"],
    },
    {
      id: "midnight",
      file: "midnight.mp3",
      bpm: 100,
      title: ["Neon After Hours", "午夜霓虹"],
      style: ["Late-night sax", "夜色萨克斯"],
    },
  ];
  const findTrack = (id) => tracks.find((track) => track.id === id) || tracks[0];
  let track = tracks[0],
    preferred = track.id,
    loaded;
  let encore = 0;
  let music,
    context,
    samples,
    loading,
    lastCue = 0,
    activated = false;
  let starting = false,
    started = false,
    failed = false,
    request = 0;
  let settings = {},
    quiet = false,
    resting = false,
    finished = false,
    fade;
  let clock = 0,
    anchor = performance.now();

  function beat() {
    const beatMs = 60000 / track.bpm;
    if (started && !music.paused) {
      clock = (music.currentTime * 1000) / beatMs;
      anchor = performance.now();
    }
    return clock + (performance.now() - anchor) / beatMs;
  }

  function cancelSounds() {
    lastCue++;
    for (const node of playing) {
      try {
        node.stop();
      } catch {}
    }
    playing.clear();
  }
  function pause() {
    if (started) beat();
    request++;
    starting = started = false;
    clearInterval(fade);
    music?.pause();
  }
  function fadeTo(target) {
    clearInterval(fade);
    if (!music || music.volume === target) return;
    const from = music.volume,
      begin = performance.now();
    const duration = target < from ? 110 : 460;
    fade = setInterval(() => {
      const t = Math.min(1, (performance.now() - begin) / duration);
      music.volume = Math.max(0, Math.min(1, from + t * (target - from)));
      if (t >= 1) clearInterval(fade);
    }, 25);
  }
  function switchTrack(next) {
    if (next === track) return;
    pause();
    track = next;
    failed = false;
    clock = 0;
    anchor = performance.now();
  }
  // Only explicit choices are saved. Automatic changes never write to a
  // running meal or rewind the queue during a periodic UI refresh.
  function choose(id, restart = false) {
    const next = findTrack(id);
    preferred = next.id;
    switchTrack(next);
    if (restart && loaded === next && music) music.currentTime = 0;
  }
  function advance() {
    if (!music?.ended || !started || loaded !== track || settings.repeatOne) return;
    switchTrack(tracks[(tracks.indexOf(track) + 1) % tracks.length]);
    sync(settings, quiet, finished);
  }
  function sync(prefs, attention, served, relaxed = resting) {
    resting = relaxed;
    settings = prefs;
    if ((prefs.track || tracks[0].id) !== preferred) choose(prefs.track);
    if (music) music.loop = !!prefs.repeatOne;
    quiet = attention;
    if (finished && !served) cancelSounds();
    finished = served;
    if (!settings.sound || document.hidden) cancelSounds();
    if (!activated || !settings.sound || settings.music === false || document.hidden || finished) {
      if (started || starting) pause();
      return;
    }
    const volume =
      Math.max(0, Math.min(1, (settings.volume ?? 36) / 100)) * (quiet ? 0.17 : resting ? 0.52 : 1);
    if (started) {
      if (music.ended && !settings.repeatOne) return advance();
      if (!music.paused) {
        fadeTo(volume);
        return;
      }
      started = false;
      failed = true;
    }
    if (starting || failed) return;
    const current = ++request;
    const failure = () => {
      if (current !== request) return;
      starting = started = false;
      failed = true;
    };
    try {
      if (!music) {
        music = new Audio();
        music.onended = advance;
      }
      music.loop = !!prefs.repeatOne;
      if (loaded !== track) {
        music.src = track.file;
        loaded = track;
      }
      music.volume = volume;
      starting = true;
      Promise.resolve(music.play()).then(() => {
        if (current !== request) return;
        starting = false;
        started = true;
        sync(settings, quiet, finished);
      }, failure);
    } catch {
      failure();
    }
  }
  // Only call this on an interaction, before awaiting any app storage.
  function unlock() {
    activated = true;
    failed = false;
    if (!window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state !== "running") context.resume().catch(() => {});
      if (!loading && globalThis.DinerCues) {
        const bytes = Uint8Array.from(atob(DinerCues.mp3), (c) => c.charCodeAt(0));
        loading = context.decodeAudioData(bytes.buffer).then(
          (decoded) => {
            samples = decoded;
          },
          () => {},
        );
      }
    } catch {
      /* Silent mode must leave all stove controls usable. */
    }
  }
  function run(source, volume, at, offset, duration) {
    const level = context.createGain();
    const end = at + duration;
    level.gain.setValueAtTime(volume, at);
    level.gain.setValueAtTime(volume, end - 0.025);
    level.gain.exponentialRampToValueAtTime(0.0001, end);
    source.connect(level).connect(context.destination);
    playing.add(source);
    source.onended = () => {
      playing.delete(source);
      source.disconnect();
      level.disconnect();
    };
    source.start(at, offset);
    source.stop(end);
  }
  function fallbackBell() {
    // Retain the original lightweight desk bell if the MP3 decoder is unavailable.
    for (const frequency of [1210, 3198, 4893]) {
      const osc = context.createOscillator(),
        gain = context.createGain(),
        at = context.currentTime;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(frequency === 1210 ? 0.1 : 0.03, at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.85);
      osc.connect(gain).connect(context.destination);
      playing.add(osc);
      osc.onended = () => playing.delete(osc);
      osc.start(at);
      osc.stop(at + 0.9);
    }
  }
  async function cue(name, delay = 0, rate = 1, preview = false) {
    const isBell = name === "bell";
    const enabled = isBell ? settings.alerts : name === "fanfare" ? settings.music : settings.effects;
    if (!context || document.hidden || (!preview && (!settings.sound || enabled === false))) return;
    const token = lastCue,
      when = context.currentTime + delay;
    if (!samples) await loading;
    if (token !== lastCue || document.hidden) return;
    if (!samples) return isBell && fallbackBell();
    const [offset, length] = DinerCues.offsets[name];
    const source = context.createBufferSource();
    source.buffer = samples;
    source.playbackRate.value = rate;
    run(
      source,
      (levels[name] ?? 0.5) *
        (quiet && !isBell ? 0.45 : 1) *
        (name === "fanfare" ? Math.min(1.3, (settings.volume ?? 36) / 36) : 1),
      Math.max(context.currentTime, when),
      offset,
      length / rate,
    );
  }
  const play = (...args) => {
    cue(...args).catch(() => {});
  };
  function action(type, kind, celebration) {
    if (celebration === "curtain") play("bravo", 0.22);
    else if (celebration === "clap") {
      play(encore++ % 2 ? "bravo" : "applause", quiet ? 0.46 : 0.24);
    }
    switch (type) {
      case "adopt":
      case "correct":
        play("tick");
        break;
      case "start":
        play("fire");
        if (["eggs", "greens", "steak", "teriyaki", "tamagoyaki"].includes(kind)) play("fry", 0.31);
        break;
      case "extend":
        play("tick", 0, 1.15);
        play("pop", 0.17, 1.12);
        break;
      case "swap":
        play("plate");
        play("fry", 0.32);
        break;
      case "out":
        play("plate");
        break;
      case "serve":
        cancelSounds();
        play("fanfare");
        play("pop", 1.02, 1.18);
        play("ovation", 1.09, 1.08);
        play("cheer", 3.65, 1.12);
        break;
      case "stop":
        play("pop", 0.48, 0.8);
        play("tick", 0.59, 1.36);
        break;
    }
  }
  function hide() {
    pause();
    cancelSounds();
  }
  window.addEventListener("pagehide", hide);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hide();
  });
  return Object.freeze({
    tracks,
    choose,
    get track() {
      return track;
    },
    unlock,
    sync,
    play,
    action,
    beat,
    get canRing() {
      return !!context && context.state === "running";
    },
    get status() {
      return failed ? "error" : started ? "playing" : starting ? "starting" : "paused";
    },
  });
})();
