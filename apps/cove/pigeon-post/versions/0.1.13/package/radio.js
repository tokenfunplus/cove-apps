// Music follows the shift, independently of the puppet and compression clocks.
(() => {
  "use strict";
  const dial = document.getElementById("radio");
  const tracks = new Map();
  let enabled = false, closed = false, current, blocked = false;
  let finished = false;

  function track(name) {
    if (!tracks.has(name)) {
      const audio = new Audio("assets/sounds/" + name + ".mp3");
      audio.loop = name === "on-duty";
      audio.volume = .54;
      audio.onplaying = () => {
        if (audio === current) dial.classList.add("playing");
      };
      audio.onpause = () => {
        if (audio === current && audio.paused) dial.classList.remove("playing");
      };
      audio.onended = () => {
        if (audio !== current || !audio.ended) return;
        finished = true;
        dial.classList.remove("playing");
      };
      tracks.set(name, audio);
    }
    return tracks.get(name);
  }

  function pause() {
    try { current?.pause(); } catch { /* A discarded player cannot delay the next shift. */ }
    dial.classList.remove("playing");
  }
  function play() {
    if (!enabled || finished || document.hidden) return;
    blocked = false;
    dial.title = "Turn off the radio";
    try {
      const audio = current = track(closed ? "clock-out" : "on-duty");
      audio.play().catch(error => {
        if (enabled && audio === current && audio.paused && error.name === "NotAllowedError") {
          blocked = true;
          dial.title = "Resume the radio";
        }
      });
    } catch { /* Audio can be unavailable in a preview. */ }
  }
  function power(on) {
    if (enabled === on) return;
    enabled = on;
    finished = false;
    dial.setAttribute("aria-pressed", String(on));
    dial.title = on ? "Turn off the radio" : "Turn on the radio";
    if (on) play();
    else pause();
  }
  function shift(afterHours) {
    if (closed === afterHours) return;
    closed = afterHours;
    finished = false;
    pause();
    // A failed or unloaded resource may reject a seek in an embedded view.
    if (current) {
      try { current.currentTime = 0; } catch { tracks.delete(afterHours ? "on-duty" : "clock-out"); }
    }
    current = null;
    play();
  }

  // A remembered station may need a new user gesture in a sandboxed window.
  function unlock() {
    if (!enabled || !blocked) return false;
    play();
    return true;
  }
  document.addEventListener("click", unlock);
  document.addEventListener("keydown", event => { if (event.target !== dial) unlock(); });
  document.addEventListener("visibilitychange", () => document.hidden ? pause() : play());
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", event => { if (event.persisted) play(); });
  window.PostRadio = Object.freeze({power, shift, unlock, get enabled() { return enabled; }});
})();
