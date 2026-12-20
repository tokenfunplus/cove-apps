import { guides, watchReport } from "./expedition-text.js";
import { checkpointWriter, restore } from "./checkpoint.js";
import { expeditionUI } from "./expedition-ui.js";
import { profile, dayKey } from "./expedition.js";
import "./controls.js";
import {
  WIDTH,
  AREA_SPELLS,
  WAVE_COUNT,
  LEVELS,
  newRun,
  startWave,
  tick,
  ageEffects,
  drawBow,
  loose,
  aimAt,
  castArea,
  purchase,
  enemyY,
} from "./engine.js";
import { scene, icon } from "./art.js";
import { languages, translate } from "./languages.js";
import { soundscape } from "./sound.js";
import { createArmory } from "./armory.js";
import { createTavern } from "./tavern.js";
import { VIEW_HEIGHT, VIEW_TOP } from "./field.js";

const el = (id) => document.getElementById(id);
const field = el("field"),
  paint = scene(field),
  audio = soundscape();
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const held = new Set(),
  sounded = new WeakSet();
let foreground = !document.hidden && document.hasFocus();
const preferences = { language: "en", sound: "on", music: "on", tavernVoice: "on" },
  changed = new Set();
let writes = Promise.resolve(),
  stored = false,
  modelReady = false;
let run = newRun(),
  best = 0,
  pointer = null,
  spellArmed = null,
  selectedEnemy = -1;
let storyId = 0,
  storyPending = false,
  report = null,
  notice = null,
  shopOpen = false,
  tavernOpen = false;
let numbers = new Intl.NumberFormat("en");
const t = (key, args) => translate(preferences.language, key, args);
const guide = () => guides[preferences.language];
let loading = true,
  writer = null,
  lastCheckpoint = 0,
  saveState = "loading",
  restored = false;
function showSaveState(next = saveState) {
  saveState = next;
  const message =
    next !== "saved"
      ? t(next)
      : run.phase === "ready"
        ? ""
        : t(["won", "lost"].includes(run.phase) ? "bookSaved" : "saved");
  text("save-state", message);
  el("save-state").dataset.state = next;
  el("retry-save").hidden = next !== "saveError";
  text("restored", restored ? t("restored", { wave: run.wave }) : "");
}
function saveGame() {
  if (!writer) return;
  lastCheckpoint = run.time;
  writer(run);
}
el("retry-save").addEventListener("click", saveGame);
const tavern = createTavern({
  t,
  language: () => preferences.language,
  wave: () => run.wave,
  memory: () => watchReport(run.meeting, guide(), t),
  canListen: () => !storyPending,
  audio,
  motion,
});
el("retire-confirm").addEventListener("click", () => {
  if (!["camp", "paused"].includes(run.phase)) return;
  resetGame(run.mode, true);
  window.scrollTo(0, 0);
  el("advance").focus();
});
function resetGame(mode, retire = false) {
  if (!retire && !["ready", "won", "lost"].includes(run.phase)) return;
  storyId++;
  report = notice = null;
  clearAim();
  restored = false;
  run = newRun({ mode, book: run.book });
  if (retire) saveGame();
  paintedPhase = "";
  update();
}
const expedition = expeditionUI({
  state: () => run,
  changeMode: resetGame,
  refresh: update,
  save: saveGame,
  guide,
  t,
  format: (n) => numbers.format(n),
});
const spellKinds = Object.keys(AREA_SPELLS);
const keyboardSpells = Object.fromEntries(Object.values(AREA_SPELLS).map((spec) => [spec.code, spec.key]));
function text(id, value) {
  if (el(id).textContent !== value) el(id).textContent = value;
}

icon(el("crest"), "crest");
const armory = createArmory((kind, action) => {
  if (!shopOpen || !purchase(run, kind, action)) return false;
  saveGame();
  if (foreground) {
    const effect = run.effects.at(-1);
    sounded.add(effect);
    audio.play(effect.kind);
  }
  update();
  return true;
});

function toggleArmory(open) {
  if (shopOpen === open || (open && (run.phase === "battle" || tavernOpen))) return;
  clearAim();
  setPicker(false);
  shopOpen = open;
  armory.clearNotice();
  el("watch-page").hidden = open;
  el("armory-page").hidden = !open;
  el("open-armory").setAttribute("aria-expanded", String(open));
  update();
  window.scrollTo(0, 0);
  el(open ? "close-armory" : "open-armory").focus({ preventScroll: true });
}

el("open-armory").addEventListener("click", () => toggleArmory(true));
el("close-armory").addEventListener("click", () => toggleArmory(false));

function toggleTavern(open) {
  if (tavernOpen === open || (open && (shopOpen || !["camp", "won"].includes(run.phase)))) return;
  clearAim();
  setPicker(false);
  tavernOpen = open;
  el("watch-page").hidden = open;
  el("tavern-page").hidden = !open;
  if (open) {
    audio.unlock();
    expedition.companions();
    tavern.open();
  } else tavern.close();
  update();
  window.scrollTo(0, 0);
  el(open ? "close-tavern" : "open-tavern").focus({ preventScroll: true });
}

el("open-tavern").addEventListener("click", () => toggleTavern(true));
el("close-tavern").addEventListener("click", () => toggleTavern(false));

function setPicker(open) {
  el("languages").hidden = !open;
  el("language").setAttribute("aria-expanded", String(open));
}
for (const [code, name] of Object.entries(languages)) {
  const button = document.createElement("keep-control");
  button.lang = code;
  button.textContent = name;
  el("languages").append(button);
  button.addEventListener("click", () => {
    changePreference("language", code);
    setPicker(false);
    (run.phase === "battle" ? field : el("language")).focus({ preventScroll: true });
  });
}
el("language").addEventListener("click", () => {
  const open = el("languages").hidden;
  setPicker(open);
  if (open) el("languages").querySelector('[aria-pressed="true"]').focus();
});
document.addEventListener(
  "pointerdown",
  (e) => {
    if (!e.target.closest(".picker")) setPicker(false);
    audio.unlock();
  },
  { capture: true },
);
document.addEventListener(
  "keydown",
  (e) => {
    audio.unlock();
    if (e.key === "Escape" && !el("ledger").hidden) {
      e.preventDefault();
      el("return-ledger").click();
    } else if (e.key === "Escape" && tavernOpen) {
      e.preventDefault();
      toggleTavern(false);
    } else if (e.key === "Escape" && shopOpen) {
      e.preventDefault();
      toggleArmory(false);
    } else if (e.key === "Escape" && !el("languages").hidden) {
      setPicker(false);
      el("language").focus();
    }
  },
  { capture: true },
);
el("languages").parentElement.addEventListener("focusout", (e) => {
  if (!e.currentTarget.contains(e.relatedTarget)) setPicker(false);
});
for (const key of ["sound", "music"]) {
  el(key).addEventListener("click", () => {
    changePreference(key, preferences[key] === "on" ? "off" : "on");
    if (preferences[key] === "on") {
      audio.unlock();
      if (key === "sound") audio.play("clear");
    }
  });
}

el("tavern-voice").addEventListener("click", () => {
  const next = preferences.tavernVoice === "on" ? "off" : "on";
  changePreference("tavernVoice", next);
  if (next === "on") {
    audio.unlock();
    tavern.replaySound();
  }
});

function applyPreferences() {
  const { language, sound, music, tavernVoice } = preferences;
  document.documentElement.lang = language;
  numbers = new Intl.NumberFormat(language);
  document.title = guide().SITES.dusk.name;
  text("game-name", document.title);
  showSaveState();
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = t(node.dataset.text);
  for (const node of document.querySelectorAll("[data-label]"))
    node.setAttribute("aria-label", t(node.dataset.label));
  for (const button of el("languages").children)
    button.setAttribute("aria-pressed", String(button.lang === language));
  text("language-text", languages[language]);
  el("language").setAttribute("aria-label", t("language") + " · " + languages[language]);
  for (const [key, value] of [
    ["sound", sound],
    ["music", music],
  ]) {
    text(key + "-text", t(key + (value === "on" ? "On" : "Off")));
    el(key).setAttribute("aria-label", t(key));
    el(key).setAttribute("aria-pressed", String(value === "on"));
  }
  text("tavern-voice-text", t(tavernVoice === "on" ? "tavernVoiceOn" : "tavernVoiceOff"));
  el("tavern-voice").setAttribute("aria-pressed", String(tavernVoice === "on"));
  el("tavern-voice").setAttribute("aria-label", t("tavernVoice"));
  audio.setSpeech(tavernVoice === "on");
  audio.setEffects(sound === "on");
  audio.setMusic(music === "on");
  update();
}
function savePreference(key) {
  const value = preferences[key];
  writes = writes
    .then(() =>
      cove.sql.execute(
        "INSERT INTO preferences (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",
        [key, value],
      ),
    )
    .catch(() => {
      notice = { key: "localOnly" };
      update();
    });
}
function changePreference(key, value) {
  changed.add(key);
  if (key === "language" && value !== preferences.language) {
    storyId++;
    report = null;
  }
  preferences[key] = value;
  applyPreferences();
  if (stored) savePreference(key);
}

function renderReport() {
  if (report) return report.prose ?? t(report.key);
  if (!run.wave) return t("intro");
  const level = LEVELS[run.wave - 1];
  if (level && ["battle", "paused"].includes(run.phase) && !level?.monster && !level?.threat)
    return t("story" + run.wave);
  const stats = { kills: run.kills, hits: run.hits, shots: run.shots };
  const summary = t("stats", stats);
  return atRest(run.phase) ? summary + " " + t(run.phase === "camp" ? "rest" : "ended") : summary;
}
const activeBoss = () => run.enemies.find((enemy) => enemy.boss && enemy.hp > 0);
const atRest = (phase) => ["camp", "won", "lost"].includes(phase);
function update() {
  const { phase, wave } = run;
  const total = run.mode === "endless" ? "∞" : WAVE_COUNT;
  text("wave", wave + " / " + total);
  text("health", run.hp + " / " + run.maxHp);
  el("bar").style.width = (100 * run.hp) / run.maxHp + "%";
  text("score", numbers.format(run.score));
  text("coins", numbers.format(run.coins));
  text("best", numbers.format(best));
  text("phase", t(phase, { wave, total }));
  text(
    "title",
    phase === "battle" && wave > 16
      ? t("longNight", { n: wave - 16 })
      : t(phase === "battle" ? "wave" + wave : phase + "Title"),
  );
  const preview = phase === "camp",
    current = phase === "battle" || phase === "paused";
  const stage = preview ? wave + 1 : wave;
  const level = LEVELS[stage - 1];
  const story = current && level?.monster ? t("story" + stage) : "";
  const threat =
    level?.threat && (current || preview)
      ? t("threatLine", { name: t(level.threat + "Name") }) + " · " + t(level.threat + "Hint")
      : "";
  const briefing =
    preview && (level?.monster || level?.threat)
      ? t("upcoming", { name: t("wave" + stage) }) + " · " + (threat || t("story" + stage))
      : threat || story;
  el("open-armory").hidden = phase === "battle";
  el("open-tavern").hidden = phase !== "camp" && phase !== "won";
  const enchantment = el("active-enchantment");
  enchantment.hidden = run.enchantment === "plain";
  enchantment.dataset.element = run.enchantment;
  text("active-enchantment", t(run.enchantment + "Name"));
  const boss = activeBoss(),
    bar = el("boss-health");
  el("boss").hidden = !boss;
  if (boss) {
    const name = t(boss.kind + "Name");
    text("boss-name", name);
    const armor = boss.crowned
      ? t("crown")
      : boss.plate
        ? t("plates", { n: boss.plate })
        : boss.lame
          ? t("crippled")
          : boss.wings
            ? t("wings", { n: boss.wings })
            : boss.kind === "wyrm"
              ? t("grounded")
              : boss.cloud
                ? t("cloud")
                : "";
    text("boss-phase", [t("bossPhase", { n: boss.bossPhase ?? 1 }), armor].filter(Boolean).join(" · "));
    const skill = boss.bossCast?.move;
    text("boss-cue", skill ? t("bossCue", { skill: t(skill) }) : "");
    el("boss").classList.toggle("boss-charging", Boolean(skill));
    bar.setAttribute("aria-valuenow", boss.hp);
    bar.setAttribute("aria-valuemax", boss.maxHp);
    bar.setAttribute("aria-label", t("bossHealth", { name, hp: boss.hp, max: boss.maxHp }));
    el("boss-fill").style.width = (100 * boss.hp) / boss.maxHp + "%";
  }
  text("briefing", briefing);
  el("briefing").hidden = !briefing;
  el("advance").hidden = phase === "battle";
  text(
    "advance",
    t({ camp: "next", paused: "resume", won: "again", lost: "retry" }[phase] || "start", { wave: wave + 1 }),
  );
  el("pause").hidden = phase !== "battle";
  for (const kind of spellKinds) {
    const control = el(kind),
      sec = Math.ceil(run.areaWait[kind]),
      spell = t(kind);
    control.hidden = phase !== "battle";
    control.disabled = sec > 0;
    control.setAttribute("aria-pressed", String(spellArmed === kind));
    text(kind, sec ? t("spellWait", { spell, sec }) : spellArmed === kind ? t("spellArmed", { spell }) : spell);
  }
  field.classList.toggle("live", phase === "battle");
  if (shopOpen) armory.render(run, t, (value) => numbers.format(value));
  text(
    "notice",
    spellArmed
      ? t("spellTarget", { spell: t(spellArmed) })
      : notice
        ? t(notice.key, notice.item ? { item: t(notice.item + "Name") } : {})
        : "",
  );
  text("report", renderReport());
  expedition.render(run);
  if (loading) el("advance").disabled = true;
  if (restored && phase === "paused") text("advance", t("resumeBattle"));
  text("restored", restored ? t("restored", { wave }) : "");
  el("scribe").disabled = !atRest(phase) || !modelReady || storyPending;
}
function cancelDraw() {
  const id = pointer;
  pointer = null;
  if (id !== null && field.hasPointerCapture(id)) field.releasePointerCapture(id);
  held.clear();
  run.charge = null;
}
function clearAim() {
  cancelDraw();
  spellArmed = null;
}
function pause() {
  audio.quiet();
  if (run.phase !== "battle") return;
  clearAim();
  run.phase = "paused";
  saveGame();
  update();
}
async function connect() {
  if (!window.cove) {
    loading = false;
    showSaveState("unavailable");
    update();
    return;
  }
  try {
    await cove.ready;
    modelReady = cove.supports("ai.generate");
    await cove.sql.migrate([
      [{ sql: "CREATE TABLE scores (score INTEGER PRIMARY KEY)" }],
      [{ sql: "CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)" }],
    ]);
    const [row] = await cove.sql.query("SELECT MAX(score) AS best FROM scores");
    const prefs = await cove.sql.query("SELECT name, value FROM preferences");
    const savedRun = prefs.find((item) => item.name === "expedition");
    for (const { name, value } of prefs) {
      if (changed.has(name)) continue;
      if (name === "fieldBook") {
        try {
          const saved = profile(JSON.parse(value));

          run.book = saved;
        } catch {
          notice = { key: "localOnly" };
        }
      }
      if (name === "language" && Object.hasOwn(languages, value)) preferences.language = value;
      if (["sound", "music", "tavernVoice"].includes(name) && ["off", "on"].includes(value))
        preferences[name] = value;
    }
    if (!changed.has("music") && !prefs.some(({ name }) => name === "music")) {
      const legacySound = prefs.find(({ name }) => name === "sound")?.value;
      if (legacySound === "off") {
        preferences.music = "off";
        changed.add("music");
      }
    }
    if (savedRun) {
      const recovered = restore(savedRun.value, run.book);
      if (recovered) {
        run = recovered;
        restored = true;
        lastCheckpoint = run.time;
        paintedPhase = "";
      }
    }
    const unreadable = Boolean(savedRun && !restored);
    writer = checkpointWriter(cove.sql, showSaveState, unreadable);
    saveState = unreadable ? "badSave" : "saved";
    stored = true;
    for (const name of changed) savePreference(name);
    best = Math.max(best, Number(row?.best) || 0);
  } catch {
    saveState = "unavailable";
  }
  loading = false;
  applyPreferences();
}

el("advance").addEventListener("click", () => {
  if (loading || shopOpen || tavernOpen) return;
  const phase = run.phase;
  if (
    phase === "won" ||
    phase === "lost" ||
    (run.mode === "daily" && phase === "ready" && run.date !== dayKey())
  )
    resetGame(run.mode);
  clearAim();
  selectedEnemy = -1;
  notice = null;
  if (phase === "paused") run.phase = "battle";
  else {
    if (!startWave(run)) return;
    storyId++;
    report = null;
  }
  restored = false;
  saveGame();
  field.focus({ preventScroll: true });
  update();
  document.querySelector(".arena").scrollIntoView({ block: "nearest" });
});
el("pause").addEventListener("click", pause);
for (const kind of spellKinds) {
  el(kind).addEventListener("click", () => {
    if (run.phase !== "battle" || run.areaWait[kind] > 0) return;
    spellArmed = spellArmed === kind ? null : kind;
    cancelDraw();
    field.focus({ preventScroll: true });
    update();
  });
}
el("scribe").addEventListener("click", async () => {
  if (el("scribe").disabled) return;
  const id = ++storyId;
  storyPending = true;
  report = { key: "waiting" };
  update();
  const summary = {
    wave: run.wave,
    outcome: run.phase,
    score: run.score,
    kills: run.kills,
    arrows: run.shots,
    hits: run.hits,
    keepHealth: run.hp,
    upgrades: run.levels,
    route: run.path.map((key) => guide().SITES[key].name),
    blessings: run.blessings.map((key) => guide().BLESSINGS[key][0]),
    losses: run.losses,
    watch: watchReport(run.meeting, guide(), t),
  };
  try {
    const result = await cove.ai.generate(
      "Write a playful medieval chronicle for Duskbell Keep. Write two short sentences entirely in " +
        languages[preferences.language] +
        " (" +
        preferences.language +
        "). Use only these game statistics: " +
        JSON.stringify(summary),
    );
    const prose = String(result || "").trim();
    if (id === storyId) report = prose ? { prose: prose.slice(0, 650) } : { key: "blank" };
  } catch {
    if (id === storyId) report = { key: "failed" };
  } finally {
    storyPending = false;
    update();
  }
});

function point(e) {
  const b = field.getBoundingClientRect();
  aimAt(
    run,
    ((e.clientX - b.left) * WIDTH) / b.width,
    VIEW_TOP + ((e.clientY - b.top) * VIEW_HEIGHT) / b.height,
  );
}
function beginDraw() {
  if (drawBow(run)) audio.play("draw");
}
function releaseSpell(kind) {
  if (castArea(run, kind)) saveGame();
  spellArmed = null;
  notice = null;
  update();
}
field.addEventListener("pointerdown", (e) => {
  if (run.phase !== "battle" || !e.isPrimary || e.button !== 0 || pointer !== null) return;
  field.focus({ preventScroll: true });
  point(e);
  e.preventDefault();
  if (spellArmed) {
    releaseSpell(spellArmed);
    return;
  }
  pointer = e.pointerId;
  field.setPointerCapture(pointer);
  beginDraw();
});
field.addEventListener("pointermove", (e) => {
  if (run.phase === "battle" && e.isPrimary && (pointer === e.pointerId || e.pointerType === "mouse")) point(e);
});
field.addEventListener("pointerup", (e) => {
  if (pointer !== e.pointerId) return;
  point(e);
  loose(run);
  cancelDraw();
});
field.addEventListener("lostpointercapture", (e) => {
  if (pointer === e.pointerId) cancelDraw();
});
field.addEventListener("pointercancel", (e) => {
  if (pointer === e.pointerId) cancelDraw();
});
field.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === "KeyP" && !e.repeat) {
    if (run.phase === "paused") el("advance").click();
    else pause();
    return;
  }
  if (run.phase !== "battle") return;
  if (e.code.startsWith("Arrow")) {
    e.preventDefault();
    held.add(e.code);
    return;
  }
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) beginDraw();
  }
  const kind = keyboardSpells[e.code];
  if (kind && !e.repeat) {
    e.preventDefault();
    releaseSpell(kind);
  }
  if (e.code === "KeyA" && !e.repeat && run.enemies.length) {
    const list = run.enemies;
    const next = list[(list.findIndex((e) => e.id === selectedEnemy) + 1) % list.length];
    selectedEnemy = next.id;
    aimAt(run, next.x, enemyY(next, run.time));
  }
});
field.addEventListener("keyup", (e) => {
  held.delete(e.code);
  if (e.code === "Space") {
    e.preventDefault();
    if (pointer === null) loose(run);
  }
});
field.addEventListener("blur", cancelDraw);
function updateFocus() {
  foreground = !document.hidden && document.hasFocus();
  if (!foreground) pause();
}
document.addEventListener("visibilitychange", updateFocus);
window.addEventListener("blur", updateFocus);
window.addEventListener("pagehide", pause);
window.addEventListener("focus", updateFocus);
let last = 0,
  hud = "",
  paintedCastle = "",
  idleTime = 0,
  lastPaint = -Infinity,
  paintedPhase = "";
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (run.phase === "battle") {
    const dx = Number(held.has("ArrowRight")) - Number(held.has("ArrowLeft"));
    const dy = Number(held.has("ArrowDown")) - Number(held.has("ArrowUp"));
    if (dx || dy) aimAt(run, run.aim.x + dx * dt * 155, run.aim.y + dy * dt * 110);
    tick(run, dt);
    if (run.phase === "battle" && run.time - lastCheckpoint >= 1) saveGame();
    if (run.phase !== "battle") {
      clearAim();
      storyId++;
      report = null;
      best = Math.max(best, run.score);
      saveGame();
      if (run.draft.length || run.forks.length) {
        requestAnimationFrame(() => {
          if (el("choices").hidden || el("watch-page").hidden) return;
          el("choices").scrollIntoView({ block: "nearest" });
          el("choices").querySelector("keep-control")?.focus({ preventScroll: true });
        });
      }
    }
  } else if (run.phase !== "paused") {
    ageEffects(run, dt);
    idleTime += dt;
  }
  if (foreground && run.phase !== "paused") {
    for (const fx of run.effects) {
      if (!sounded.has(fx)) {
        sounded.add(fx);
        audio.play(fx.kind);
      }
    }
  }
  if (foreground) audio.updateMusic(tavernOpen ? "tavern" : run.phase, run.wave);
  const boss = activeBoss();
  const next = [
    run.phase,
    run.score,
    run.hp,
    run.resonance,
    run.streak,
    Math.ceil(run.fury),
    run.ammo,
    run.enemies.some((e) => e.kind === "silencer" && e.x > 30 && !e.slow),
    run.defenses.length,
    boss?.id,
    boss?.hp,
    boss?.wings,
    boss?.lame,
    boss?.plate,
    boss?.bossPhase,
    boss?.bossCast?.move,
    ...spellKinds.map((kind) => Math.ceil(run.areaWait[kind])),
  ].join("|");
  if (next !== hud) {
    hud = next;
    update();
  }
  const still =
    run.phase === "paused" || (motion.matches && run.phase !== "battle" && run.effects.length === 0);
  if (
    el("ledger").hidden &&
    !shopOpen &&
    !tavernOpen &&
    (run.phase === "battle" ||
      run.phase !== paintedPhase ||
      run.castle !== paintedCastle ||
      (!still && (lastPaint === Infinity || now - lastPaint >= 32)) ||
      (still && lastPaint !== Infinity))
  ) {
    if (paintedPhase !== run.phase && !motion.matches) {
      el("title").animate(
        [
          { opacity: 0.45, transform: "translateY(3px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 210 },
      );
    }
    const ambientTime = run.phase === "battle" || run.phase === "paused" ? run.time : run.time + idleTime;
    paint(run, still && run.phase === "ready" ? 0 : ambientTime, motion.matches);
    paintedCastle = run.castle;
    paintedPhase = run.phase;
    lastPaint = still ? Infinity : now;
  }
  requestAnimationFrame(frame);
}
applyPreferences();
const main = document.querySelector("main");
main.inert = true;
void connect().finally(() => {
  main.inert = false;
});
requestAnimationFrame(frame);
