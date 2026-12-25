import { newRun, MONSTERS, DEFENSES, AREA_SPELLS, ENCHANTMENTS, WAVE_COUNT } from "./engine.js";
import { MODES, BLESSINGS, BELLS, EVENTS, SITES, FEATS } from "./expedition.js";
import { BOSSES } from "./bosses.js";
import { PEOPLE } from "./company.js";

const schema = 1;
const active = ["camp", "battle", "paused"];
const owns = (table, key) => typeof key === "string" && Object.hasOwn(table, key);
const count = (n) => Number.isSafeInteger(n) && n >= 0;
const keysIn = (list, table) => Array.isArray(list) && list.every((key) => owns(table, key));
const number = (n) => typeof n === "number" && Number.isFinite(n);

export function snapshot(run) {
  if (!active.includes(run.phase)) return null;
  // The field book is stored in the same transaction. Inputs and transient sound cues
  // should never release an arrow or replay a blast when the player comes back.
  const { book, ...state } = run;
  state.phase = state.phase === "battle" ? "paused" : state.phase;
  state.charge = null;
  state.drawTime = 0;
  state.effects = [];
  return JSON.stringify({ schema, state }, (_, value) => {
    if (value instanceof Set) return [...value];
    if (value === Infinity) return "permanent";
    return value;
  });
}

function validUnit(unit) {
  const spec = DEFENSES[unit.kind];
  return (
    owns(DEFENSES, unit.kind) &&
    (!owns(PEOPLE, unit.kind) || typeof unit.name === "string") &&
    count(unit.slot) &&
    unit.slot < spec.limit &&
    Number.isInteger(unit.rank) &&
    unit.rank >= 1 &&
    unit.rank <= (spec.ranks?.length ?? 1) &&
    number(unit.x) &&
    number(unit.post) &&
    number(unit.cooldown) &&
    (number(unit.hp) || (unit.hp === "permanent" && !spec.ranks?.[unit.rank - 1]?.hp))
  );
}

function validMeeting(m) {
  return (
    m === null ||
    (owns(SITES, m.castle) &&
      count(m.kills) &&
      count(m.fallen) &&
      (!m.fallen || typeof m.last === "string") &&
      ((m.kind === null && m.result === "") ||
        (owns(PEOPLE, m.kind) && ["kept", "broken", "raided", "rested"].includes(m.result))))
  );
}

function validEnemy(e) {
  if (
    !owns(MONSTERS, e.kind) ||
    !count(e.id) ||
    ![e.hp, e.maxHp, e.x, e.speed, e.radius].every(number) ||
    !!e.boss !== !!MONSTERS[e.kind].boss
  )
    return false;
  if (e.boss && ![undefined, 1, 2].includes(e.bossPhase)) return false;
  const cast = e.bossCast;
  if (!cast) return true;
  return (
    BOSSES[e.kind]?.some((action) => action.move === cast.move) &&
    number(cast.left) &&
    number(cast.duration) &&
    cast.zones.length > 0 &&
    cast.zones.every(
      (zone) =>
        number(zone.x) &&
        number(zone.radius) &&
        (zone.shape === "circle" || (["lane", "fan"].includes(zone.shape) && number(zone.toX))),
    )
  );
}

function validState(r) {
  if (
    !r ||
    !["paused", "camp"].includes(r.phase) ||
    !owns(MODES, r.mode) ||
    !count(r.wave) ||
    !r.wave ||
    (r.mode !== "endless" && (r.wave > WAVE_COUNT || (r.wave === WAVE_COUNT && r.phase === "camp"))) ||
    !count(r.seed) ||
    !/^\d{4}-\d\d-\d\d$/.test(r.date) ||
    !owns(SITES, r.castle) ||
    !owns(BELLS, r.bell) ||
    !(r.hp > 0 && r.hp <= r.maxHp) ||
    !number(r.aim.x) ||
    !number(r.aim.y)
  )
    return false;
  const defaults = newRun({ seed: 0 });
  for (const [key, initial] of Object.entries(defaults)) {
    if (key === "book") continue;
    if (
      !owns(r, key) ||
      (typeof initial === "number" && !number(r[key])) ||
      (Array.isArray(initial) && !Array.isArray(r[key]))
    )
      return false;
  }
  if (
    !keysIn(r.path, SITES) ||
    r.path.at(-1) !== r.castle ||
    !keysIn(r.forks, SITES) ||
    !keysIn(r.draft, BLESSINGS) ||
    !keysIn(r.blessings, BLESSINGS) ||
    !keysIn(r.feats, FEATS) ||
    !keysIn(r.enchantments, ENCHANTMENTS) ||
    !keysIn(Object.keys(r.bonds), PEOPLE) ||
    !Object.values(r.bonds).every((n) => count(n) && n <= 3) ||
    (r.enchantment !== "plain" && !r.enchantments.includes(r.enchantment)) ||
    (r.promise && (!owns(PEOPLE, r.promise.kind) || !["promise", "raid", "rest"].includes(r.promise.answer))) ||
    !validMeeting(r.meeting) ||
    !["", "roadLost", "wagonSaved", "peopleSaved"].includes(r.eventLog) ||
    [r.curse, r.event, r.weather].some((key) => key !== null && !owns(EVENTS, key))
  )
    return false;
  if (
    !keysIn(r.stage.roster, MONSTERS) ||
    !r.stage.roster.length ||
    !number(r.stage.gap) ||
    !count(r.spawned) ||
    r.spawned > r.stage.roster.length ||
    !number(r.elapsed) ||
    (r.stage.threat != null && !owns(MONSTERS, r.stage.threat)) ||
    ![r.watch.hp, r.watch.kills, r.watch.perfect, r.watch.losses].every(count) ||
    (r.escort && ![r.escort.x, r.escort.wait, r.escort.hp].every(number)) ||
    (r.phase === "paused" && (r.forks.length || r.draft.length)) ||
    !Object.keys(defaults.levels).every((k) => count(r.levels[k]) && r.levels[k] >= 1 && r.levels[k] <= 5) ||
    !Object.keys(defaults.orders).every((k) => typeof r.orders[k] === "boolean") ||
    !Object.keys(AREA_SPELLS).every((k) => number(r.areaWait[k])) ||
    !Object.entries(r.defenseRanks).every(([k, n]) => owns(DEFENSES, k) && count(n) && n > 0 && n <= 3)
  )
    return false;
  return (
    r.defenses.every(validUnit) &&
    r.fallen.every((u) => validUnit(u) && owns(PEOPLE, u.kind)) &&
    r.enemies.every(validEnemy) &&
    r.stones.every((s) => [s.x, s.target, s.age, s.duration, s.damage, s.radius].every(number)) &&
    r.spells.every((s) => [s.x, s.y, s.toX, s.toY, s.age, s.duration, s.damage, s.radius].every(number)) &&
    r.storms.every((s) => [s.x, s.y, s.wait, s.radius, s.strikes].every(number)) &&
    r.arrows.every(
      (a) => number(a.x) && number(a.y) && number(a.vx) && number(a.vy) && a.struck.every(count),
    ) &&
    keysIn(r.watch.used, AREA_SPELLS) &&
    r.arcedVolleys.every(count)
  );
}

export function restore(raw, book) {
  try {
    const { schema: version, state } = JSON.parse(raw);
    if (version !== schema || !validState(state)) return null;
    for (const unit of [...state.defenses, ...state.fallen]) if (unit.hp === "permanent") unit.hp = Infinity;
    for (const a of state.arrows) a.struck = new Set(a.struck);
    state.arcedVolleys = new Set(state.arcedVolleys);
    state.watch.used = new Set(state.watch.used);
    return { ...state, book, charge: null, effects: [] };
  } catch {
    return null;
  }
}

const put = (name, value) => ({
  sql: "INSERT INTO preferences (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",
  params: [name, value],
});

function completedScore(run) {
  return ["camp", "won", "lost"].includes(run.phase) ? run.score : -1;
}

export function saveStatements(run, preserveUnreadable = false, score = completedScore(run)) {
  const checkpoint = snapshot(run);
  const batch = [put("fieldBook", JSON.stringify(run.book))];
  if (checkpoint) batch.push(put("expedition", checkpoint));
  else if (!preserveUnreadable)
    batch.push({ sql: "DELETE FROM preferences WHERE name = ?", params: ["expedition"] });
  if (score >= 0) {
    batch.push({
      sql: "INSERT INTO scores (score) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM scores WHERE score >= ?)",
      params: [score, score],
    });
  }
  return batch;
}

// At most one write in flight and one pending snapshot. A slow save cannot
// overwrite a more recent purchase, a completed run or an explicit retirement.
export function checkpointWriter(sql, onChange, preserveUnreadable = false) {
  let writing = false,
    pending = null,
    pendingScore = -1;
  async function drain() {
    writing = true;
    while (pending) {
      const batch = pending;
      pending = null;
      try {
        await sql.transaction(batch);
        if (!pending) {
          pendingScore = -1;
          onChange(preserveUnreadable ? "badSave" : "saved");
        }
      } catch {
        if (!pending) onChange("saveError");
      }
    }
    writing = false;
  }
  return (run) => {
    // A building purchase from the title screen must leave an unreadable save alone.
    if (run.phase !== "ready") preserveUnreadable = false;
    // The player may leave camp or retire before its high score reaches SQLite.
    pendingScore = Math.max(pendingScore, completedScore(run));
    pending = saveStatements(run, preserveUnreadable, pendingScore);
    onChange("saving");
    if (!writing) void drain();
  };
}
