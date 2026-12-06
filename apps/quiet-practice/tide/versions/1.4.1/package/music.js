const tideTracks = [
  "meditation-01", "meditation-02", "meditation-03", "silver-blue-light", "calmant",
];

function createTideMusic(onError) {
  const audio = new Audio();
  audio.crossOrigin = "anonymous";
  audio.preload = "none";
  const musicVolume = .54;
  const narrationVolume = .24;
  audio.volume = musicVolume;
  let bag = [], last, active = false, playRequest = 0;
  let context, analyser, samples, gain;

  function nextTrack() {
    if (!bag.length) {
      bag = [...tideTracks];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.at(-1) === last) [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]];
    }
    last = bag.pop();
    audio.src = `music/${last}.mp3`;
  }

  function play() {
    const request = ++playRequest;
    audio.play().catch(() => {
      if (active && request === playRequest) onError();
    });
  }

  audio.addEventListener("ended", () => {
    if (!active) return;
    nextTrack();
    play();
  });

  return {
    start() {
      active = true;
      if (!audio.getAttribute("src") || audio.ended || audio.error) nextTrack();
      if (!context && window.AudioContext) {
        context = new AudioContext();
        analyser = context.createAnalyser();
        analyser.fftSize = 512;
        samples = new Float32Array(analyser.fftSize);
        gain = context.createGain();
        gain.gain.value = audio.volume;
        audio.volume = 1;
        analyser.connect(gain).connect(context.destination);
        context.createMediaElementSource(audio).connect(analyser);
      }
      context?.resume().catch(() => {});
      play();
    },
    pause() {
      active = false;
      playRequest++;
      audio.pause();
    },
    stop() {
      this.pause();
      audio.removeAttribute("src");
      audio.load();
    },
    setNarration(active) {
      const volume = active ? narrationVolume : musicVolume;
      if (!gain) {
        audio.volume = volume;
        return;
      }
      gain.gain.setTargetAtTime(volume, context.currentTime, active ? .12 : .28);
    },
    level() {
      if (!active || audio.paused || !analyser) return 0;
      analyser.getFloatTimeDomainData(samples);
      let energy = 0;
      for (const sample of samples) energy += sample * sample;
      return Math.min(1, Math.sqrt(energy / samples.length) * 11);
    },
  };
}
