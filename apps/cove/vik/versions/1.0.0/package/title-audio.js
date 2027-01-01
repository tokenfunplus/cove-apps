// The game score is paused at the title. Stream the overture only while
// the menu is visible, including on return from a running game.
export function overture(sound, slider, listen) {
  const clip = new Audio();
  clip.loop = true;
  clip.preload = 'none';
  clip.crossOrigin = 'anonymous';
  let scene, tone;
  const effects = document.getElementById('effects');
  let air, rain;
  let visible = false,
    sequence = 0,
    context,
    volume,
    pauseTimer;
  const wanted = () =>
    visible && !document.hidden && sound.getAttribute('aria-pressed') === 'true' && Number(slider.value) > 0;
  function level(value, fade) {
    if (volume) {
      volume.gain.setTargetAtTime(value, context.currentTime, fade);
    } else if (!clip.paused || value > 0) clip.volume = value;
  }
  function update() {
    const ticket = ++sequence;
    clearTimeout(pauseTimer);
    listen.hidden = true;
    if (!wanted()) {
      // Brief handoff to the world score. Silence hidden tabs immediately.
      const pause = () => {
        clip.pause();
        if (!visible && clip.currentTime) clip.currentTime = 0;
        context?.suspend().catch(() => {});
      };
      level(0, 0.055);
      if (!visible && !document.hidden && !clip.paused) pauseTimer = setTimeout(pause, 300);
      else pause();
      return;
    }
    if (!context && window.AudioContext) {
      try {
        context = new AudioContext();
        volume = context.createGain();
        volume.gain.value = 0;
        volume.connect(context.destination);
        tone = context.createBiquadFilter();
        tone.type = 'lowpass';
        tone.Q.value = -0.7;
        tone.connect(volume);
        context.createMediaElementSource(clip).connect(tone);
      } catch {
        context?.close().catch(() => {});
        context = volume = tone = null;
      }
    }
    if (tone) {
      const time = context.currentTime;
      tone.frequency.setTargetAtTime(19000 - 11500 * scene.precip - 2600 * scene.cloud, time, 0.1);
      if (scene.precip || scene.wind > 0.5 || rain) {
        // Layer two bands of filtered air over the score. The shared output
        // follows its fades and mute state, including background suspension.
        if (!rain) {
          const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
          const samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
          const noise = context.createBufferSource();
          noise.buffer = buffer;
          noise.loop = true;
          const band = (frequency) => {
            const filter = context.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = frequency;
            filter.Q.value = 0.6;
            const gain = context.createGain();
            gain.gain.value = 0;
            noise.connect(filter).connect(gain).connect(volume);
            return gain.gain;
          };
          air = band(172);
          rain = band(1650);
          noise.start();
        }
        const amount = Number(effects.value) / 100;
        air.setTargetAtTime(
          amount * (0.095 * Math.max(0, scene.wind - 0.5) + 0.036 * scene.precip),
          time,
          0.18,
        );
        rain.setTargetAtTime(amount * 0.024 * scene.rain, time, 0.18);
      }
    }
    const start = clip.paused;
    const blocked = () => {
      if (ticket !== sequence || !wanted()) return;
      clip.pause();
      listen.hidden = false;
    };
    if (context && context.state !== 'running') {
      context.resume().catch(blocked);
      // Some embedded browsers leave resume() pending until a gesture.
      setTimeout(() => {
        if (context.state === 'suspended') blocked();
      }, 300);
    }
    level(+slider.value * (scene.nocturne ? 0.0059 : 0.0082) * (1 - 0.13 * scene.precip), start ? 0.28 : 0.055);
    if (start)
      clip.play().catch((e) => {
        if (e.name === 'NotAllowedError') blocked();
      });
  }
  // Leave the mute control available even when autoplay needs permission.
  listen.onclick = update;
  const retry = (e) => {
    if (
      !listen.hidden &&
      !listen.contains(e.target) &&
      !e.target.closest?.('#coverSound,#soundBtn,#startTrip,#view')
    )
      update();
  };
  document.addEventListener('click', retry, true);
  document.addEventListener('keydown', retry, true);
  document.addEventListener('visibilitychange', () => {
    if (visible) update();
  });
  for (const input of [slider, effects])
    input.addEventListener('input', () => {
      if (visible) update();
    });
  return (active, next) => {
    if (next) {
      if (next.score !== scene?.score) clip.src = next.score;
      scene = next;
    }
    visible = active;
    update();
  };
}
