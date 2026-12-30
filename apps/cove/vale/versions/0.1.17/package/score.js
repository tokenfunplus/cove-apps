// Media elements work offline and inside the Cove sandbox, with no network fetch.
export function createScore() {
  const theme = document.getElementById('oath');
  const battle = document.getElementById('crossing');
  const rally = document.getElementById('rally');
  const endings = ['victory', 'defeat'].map((id) => document.getElementById(id));
  const tracks = [theme, battle];
  // Keep the active copy of each cue across combat transitions.
  const cues = [theme, battle];
  let volume = 55,
    unlocked = false,
    combat = false,
    active = theme,
    dim = false;
  let hold = 0,
    timer,
    lastTick,
    pending = false;
  function play(track) {
    if (pending || !track.paused || !unlocked || !volume || document.hidden) return;
    pending = true;
    track
      .play()
      .catch((error) => {
        if (error.name !== 'AbortError') {
          unlocked = false;
          stop();
        }
      })
      .finally(() => {
        pending = false;
      });
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    for (const track of tracks) {
      track.pause();
      track.volume = 0;
    }
  }
  function tick() {
    const now = performance.now();
    const dt = Math.min(0.25, (now - lastTick) / 1000);
    lastTick = now;
    const index = Number(combat);
    active = cues[index];
    const tail = active.duration - active.currentTime;
    // Fade through the natural reverb instead of looping at the last sample.
    if (tail < 2.4 || active.ended) {
      let next = tracks.find((track) => track !== active && track.id === active.id);
      if (!next) {
        next = active.cloneNode();
        next.volume = 0;
        tracks.push(next);
      }
      next.currentTime = 0;
      cues[index] = active = next;
    }
    play(active);
    // Leave room for the horn. Crossfade back underneath its natural echo.
    const calling = rally && !rally.paused && !rally.ended && rally.currentTime < 2.3;
    // Clear both music tracks for the result, then return under the last echo.
    const ending = endings.some(
      (cue) => cue && !cue.paused && !cue.ended && !(cue.duration - cue.currentTime < 1.4),
    );
    const level = ending ? 0 : (volume / 100) * (combat ? 0.94 : 0.67) * (dim ? 0.4 : calling ? 0.46 : 1);
    for (const track of tracks) {
      const target = active === track ? level : 0;
      const step = dt * (ending ? 2 : combat ? 0.42 : 0.31);
      track.volume += Math.max(-step, Math.min(step, target - track.volume));
      if (track !== active && track.volume < 0.001) track.pause();
    }
  }
  function refresh() {
    if (document.hidden || !volume || !unlocked) return stop();
    if (!timer) {
      lastTick = performance.now();
      timer = setInterval(tick, 80);
    }
    tick();
  }
  function wake() {
    if (!unlocked) {
      unlocked = true;
      refresh();
    }
  }
  for (const t of tracks) t.volume = 0;
  for (const event of ['pointerdown', 'keydown', 'click']) document.addEventListener(event, wake, true);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', refresh);
  return {
    get volume() {
      return volume;
    },
    set volume(value) {
      volume = Math.max(0, Math.min(100, Number(value) || 0));
      refresh();
    },
    dim(value) {
      dim = value;
    },
    rest() {
      combat = false;
      hold = 0;
      dim = false;
    },
    watch(g) {
      const recent = (e) => e.hitTime > 0 && g.time - e.hitTime < 3;
      const raid = g.ai.incoming;
      let battleNow = raid && raid.until > g.time && g.entities.some((e) => raid.ids.includes(e.id));
      if (!battleNow)
        battleNow = g.entities.some(
          (e) =>
            (e.team === 0 &&
              recent(e) &&
              (e.kind === 'keep' || (e.kind === 'hero' && e.hp < 0.6 * e.maxHp))) ||
            (e.kind === 'ashwing' && e.engaged && g.objectives.boss.damage[0] > 0) ||
            (e.team === 1 &&
              recent(e) &&
              (e.kind === 'keep' ||
                (e.kind === 'hero' &&
                  e.hp < 0.7 * e.maxHp &&
                  g.entities.some((u) => u.team === 0 && Math.hypot(u.x - e.x, u.z - e.z) < 13)))),
        );
      if (battleNow) hold = g.time + 18;
      combat = g.time < hold;
    },
  };
}
