import { kitchen, forServings } from "./schedule.js";
import { icon } from "./ui.js";

function duration(ms) {
  const n = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}

export function clockStatus(dishes, session, time = Date.now(), servings) {
  if (session?.phase !== "run" || !session.running.length) return null;
  if (session.batchTiming && servings) dishes = dishes.map((d) => forServings(d, servings));
  const now = session.pausedAt || time;
  const next = session.running.reduce((a, b) => (a.until < b.until ? a : b));
  const wait = next.until - now;
  if (!dishes[next.dish]?.steps[next.step]) return null;
  if (wait > 0 && !session.pausedAt) {
    const { upcoming, first } = kitchen(dishes, session, time);
    if (upcoming && upcoming.start * 60000 < wait)
      return { dish: upcoming.dish, ms: upcoming.start * 60000, next: true };
    if (first && !session.running.some((row) => row.id === first.id))
      return { dish: first.dish, ms: 0, next: true };
  }
  return { dish: next.dish, ms: wait, paused: !!session.pausedAt };
}

// Timers keep absolute deadlines. This compact view survives navigation and
// never takes focus away from an edit or the household inventory.
export function startClock(timer, { app, sheet, state, dishes, title, t, go }) {
  let period,
    last = "";
  timer.innerHTML = icon("clock") + "<span></span>";
  timer.onclick = () => {
    if (app.classList.contains("scene") && !sheet.open) go();
  };
  const tick = () => {
    const hour = new Date().getHours();
    const light = hour < 6 || hour >= 21 ? "night" : hour < 16 ? "day" : "sunset";
    if (period !== light) document.documentElement.dataset.light = period = light;
    const active = state().session;
    const status =
      !app.classList.contains("cook-screen") && clockStatus(dishes(), active, Date.now(), state().servings);
    const target = sheet.open ? sheet : document.body;
    if (timer.parentElement !== target) target.prepend(timer);
    timer.hidden = !status;
    if (!status) {
      last = "";
      return;
    }
    const due = status.ms <= 0 && !status.paused;
    const prefix = status.paused
      ? t("Paused", "暂停")
      : status.next
        ? t("Next", "下一步")
        : due
          ? t("Time's up", "时间到")
          : "";
    const name = title(dishes()[status.dish]);
    const tail = due ? t("Check now", "请查看") : duration(status.ms);
    const text = [prefix, name, tail].filter(Boolean).join(" · ");
    if (text !== last) {
      timer.classList.toggle("due", due);
      timer.disabled = sheet.open || !app.classList.contains("scene");
      timer.setAttribute("aria-live", due ? "assertive" : "off");
      timer.querySelector("span").textContent = text;
      timer.title = text;
      last = text;
    }
    timer.disabled = sheet.open || !app.classList.contains("scene");
  };
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("focus", tick);
  window.setInterval(tick, 1000);
  return tick;
}
