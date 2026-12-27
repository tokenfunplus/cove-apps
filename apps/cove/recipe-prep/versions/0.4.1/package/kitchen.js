import { actionButton, bind, byId, element, setValue, value } from "./kit.js";

export function mentioned(ingredients, text) {
  const normalized = text.normalize("NFKC").toLowerCase();
  const words = " " + normalized.replace(/[^\p{L}]+/gu," ") + " ";
  const names = ingredients.map(item => item.name.normalize("NFKC").toLowerCase());
  const tokens = names.map(name => name.split(/\s+/).at(-1));
  return ingredients.filter((item, index) => {
    const name = names[index];
    if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(name)) return normalized.includes(name);
    if (words.includes(" " + name + " ")) return true;
    // "Oil" alone cannot tell olive oil from sesame oil in the same recipe.
    const token = tokens[index];
    return token.length > 2 && tokens.indexOf(token) === tokens.lastIndexOf(token) && words.includes(" " + token + " ");
  });
}

export function suggestedSeconds(text) {
  // Do not guess a number if the instruction gives a range or multiple times.
  const matches = [...text.matchAll(/(\d+)\s*(minutes?\b|mins?\b|seconds?\b|secs?\b|hours?\b|hrs?\b|\u5206\u949f|\u5206|\u79d2|\u5c0f\u65f6)/gi)];
  if (matches.length !== 1 || /[.\d/\u2013-]\s*$|\bto\s*$/i.test(text.slice(0,matches[0].index))) return null;
  const [, quantity, unit] = matches[0];
  const seconds = Number(quantity) * (/^(s|\u79d2)/i.test(unit) ? 1 : /^(h|\u5c0f)/i.test(unit) ? 3600 : 60);
  return seconds > 0 && seconds < 60000 ? seconds : null;
}

export function timerDuration(minutes, seconds) {
  if (!/^\d{1,3}$/.test(minutes) || !/^[0-5]?\d$/.test(seconds) || !(Number(minutes) || Number(seconds))) {
    throw new Error("Enter up to 999 minutes and 59 seconds, with at least one second.");
  }
  return (Number(minutes)*60 + Number(seconds))*1000;
}

export function timerLabel(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2, "0");
}

export function setTimerDefaults(instruction) {
  const suggested = suggestedSeconds(instruction);
  const seconds = suggested ?? 300;
  byId("timer-origin").textContent = (suggested ? "Time from this step." : "Five-minute preset.") + " Visual only while open.";
  setValue("minutes", Math.floor(seconds/60));
  setValue("seconds", String(seconds%60).padStart(2,"0"));
}

export function initTimers(label) {
  const timers = new Set();
  const jump = byId("timer-jump");
  const tray = byId("timer-tray");
  let visible = true;
  function updateJump() {
    const count = [...timers].filter(item => !item.remaining).length;
    jump.hidden = visible || !count;
    jump.textContent = count === 1 ? "Timer finished · View" : count + " timers finished · View";
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateJump();
  }).observe(tray);
  jump.addEventListener("click", () => {
    tray.scrollIntoView({block:"start"});
    tray.querySelector('[data-done="true"] button:last-child')?.focus();
  });
  let handle;
  function tick() {
    const now = Date.now();
    for (const timer of timers) {
      if (!timer.end) continue;
      timer.remaining = Math.max(0, timer.end - now);
      timer.time.textContent = timerLabel(timer.remaining);
      if (!timer.remaining) {
        timer.end = null;
        timer.toggle.hidden = true;
        timer.row.dataset.done = "true";
        timer.time.textContent = "Time’s up";
      }
    }
    const message = [...timers].filter(item => !item.remaining).map(item => item.name + " finished.").join(" ");
    if (byId("timer-alert").textContent !== message) {
      byId("timer-alert").textContent = message;
      updateJump();
    }
    if (![...timers].some(timer => timer.end)) {
      clearInterval(handle);
      handle = undefined;
    } else if (!handle) handle = setInterval(tick, 500);
  }
  bind("start-timer", () => {
    if (timers.size >= 6) throw new Error("Clear a timer before adding another.");
    const remaining = timerDuration(value("minutes"),value("seconds"));
    const name = label();
    const row = element("div", "", "timer");
    const time = element("strong");
    time.setAttribute("role","timer");
    const toggle = actionButton("Pause", () => {
      if (timer.end) {
        timer.remaining = Math.max(0, timer.end - Date.now());
        if (!timer.remaining) return tick();
        timer.end = null;
        time.textContent = timerLabel(timer.remaining);
      } else timer.end = Date.now() + timer.remaining;
      toggle.textContent = timer.end ? "Pause" : "Resume";
      tick();
    });
    const timer = { remaining, name, row, time, toggle, end:Date.now()+remaining };
    const clear = actionButton("Clear", () => {
      timers.delete(timer);
      row.remove();
      byId("timer-tray").hidden = !timers.size;
      tick();
    });
    clear.setAttribute("aria-label", "Clear timer for " + name);
    toggle.dataset.offline = clear.dataset.offline = "";
    row.append(element("span", name), time, toggle, clear);
    byId("timers").append(row);
    byId("timer-tray").hidden = false;
    timers.add(timer);
    tick();
    byId("timer-tray").scrollIntoView({block:"nearest"});
  });
}
