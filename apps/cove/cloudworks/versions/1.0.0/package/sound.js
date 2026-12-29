// The score is an original local recording. Feedback uses a short resonant
// click like a brass stop, with a second, softer impact on a successful run.
export function sound(prefs, fail) {
  const bg = new Audio('assets/thermal.mp3');
  bg.loop = true;
  let ctx,
    active = false,
    foreground = true;
  function sync() {
    bg.volume = prefs.music * 0.01;
    if (!foreground || document.hidden || !active || prefs.mute || !prefs.music) {
      bg.pause();
      if (ctx && ctx.state === 'running' && (!foreground || document.hidden || prefs.mute))
        ctx.suspend().catch(() => {});
      return;
    }
    if (bg.paused)
      bg.play().catch((e) => {
        if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') fail();
      });
  }
  function tick(action) {
    if (action === 'done' && (!foreground || document.hidden)) return;
    foreground = true;
    active = true;
    sync();
    if (prefs.mute || !prefs.fx || !window.AudioContext) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const strike = (freq, vol, at, duration) => {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain();
        const start = ctx.currentTime + at;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.55, start + duration);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(vol * prefs.fx * 0.001, start + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      strike(action === 'west' || action === 'east' ? 485 : 1220, 1, 0, 0.057);
      if (action === 'done' || action === 'store') strike(1741, 0.78, 0.079, 0.232);
    } catch {
      /* The matching visual cue remains available. */
    }
  }
  window.addEventListener('blur', () => {
    foreground = false;
    sync();
  });
  window.addEventListener('focus', () => {
    foreground = true;
    sync();
  });
  window.addEventListener('pagehide', () => {
    active = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  return { sync, tick };
}
