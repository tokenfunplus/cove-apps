import english from "./watch-en.js";
import { LEVELS, MONSTERS } from "./campaign.js";

export const { MODES, EVENTS, BLESSINGS, BELLS, BUILDINGS, FEATS } = english;

// Each fork lasts until the next beacon. The chosen roads also shape the ending.
export const ROADS = [
  { from: 1, sites: ["dusk"] },
  { from: 4, sites: ["reed", "iron"] },
  { from: 7, sites: ["spire", "abbey"] },
  { from: 11, sites: ["forge", "grove"] },
  { from: 16, sites: ["ash"] },
];
export const SITES = {
  dusk: {
    region: "crossing",
    color: "#e9956f",
    crest: "bell",
  },
  reed: {
    region: "fen",
    color: "#8ed6c5",
    crest: "wave",
    enemy: "leech",
  },
  iron: {
    region: "ridge",
    color: "#dfac76",
    crest: "peak",
    enemy: "ram",
  },
  spire: {
    region: "ridge",
    color: "#a4cafa",
    crest: "peak",
    enemy: "harpy",
  },
  abbey: {
    region: "fen",
    color: "#d5aff2",
    crest: "star",
    enemy: "silencer",
  },
  forge: {
    region: "cinder",
    color: "#fe995e",
    crest: "star",
    enemy: "cinderling",
  },
  grove: {
    region: "crossing",
    color: "#bad484",
    crest: "wave",
    enemy: "spore",
  },
  ash: {
    region: "cinder",
    color: "#ffca79",
    crest: "bell",
  },
};

export function profile(data = {}) {
  const counts = (keys, source) =>
    Object.fromEntries(
      Object.keys(keys).map((k) => [k, Number.isSafeInteger(source?.[k]) && source[k] > 0 ? source[k] : 0]),
    );
  const list = (keys, value) => Object.keys(keys).filter((k) => Array.isArray(value) && value.includes(k));
  return {
    kills: counts(MONSTERS, data?.kills),
    records: counts(MODES, data?.records),
    visited: list(SITES, data?.visited),
    achievements: list(FEATS, data?.achievements),
    buildings: list(BUILDINGS, data?.buildings),
    seals: counts({ seals: 0 }, data).seals,
    daily: typeof data?.daily === "string" ? data.daily : "",
    longest: counts({ longest: 0 }, data).longest,
  };
}
export function build(book, key) {
  if (!Object.hasOwn(BUILDINGS, key) || book.buildings.includes(key) || book.seals < 3) return false;
  book.seals -= 3;
  book.buildings.push(key);
  return true;
}
export function built(run, key) {
  return run.mode !== "daily" && run.book.buildings.includes(key);
}
export function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
function roll(seed, index) {
  let x = (seed + Math.imul(index, 0x9e3779b9)) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
function choose(keys, run, salt) {
  return keys[Math.floor(roll(run.seed, salt) * keys.length)];
}
export function journey({ mode = "expedition", date = dayKey(), seed, book = profile() } = {}) {
  const daily = mode === "daily";
  seed = daily ? Number(date.replaceAll("-", "")) : (seed ?? Math.floor(Math.random() * 2 ** 32));
  return {
    mode,
    date,
    seed,
    book,
    path: ["dusk"],
    castle: "dusk",
    forks: [],
    blessings: [],
    draft: [],
    curse: daily ? choose(["rain", "blood", "mist"], { seed }, 0) : null,
    stage: null,
    weather: null,
    event: null,
    escort: null,
    feats: [],
    rescues: 0,
    resonance: 0,
    bell: "war",
    tolls: 0,
    fury: 0,
    bellFlash: 0,
    ammo: 0,
    streak: 0,
    longest: 0,
    perfect: 0,
    deflections: 0,
    wounds: 0,
    recruits: 0,
    casts: 0,
    losses: 0,
    fallen: [],
    veteranId: 0,
    bonds: {},
    promise: null,
    meeting: null,
    orders: { retreat: false, shields: false, reserve: false, skies: false, shelter: false },
  };
}
export function levelFor(run, wave) {
  const index = Math.min(16, wave);
  const base = LEVELS[index - 1];
  const endless = wave > 16;
  const roster = endless ? [...LEVELS[11 + (wave % 5)].roster] : [...base.roster];
  const site = SITES[run.castle];
  const hard = run.mode === "nightmare";
  const pool = Object.keys(EVENTS).filter((key) => !run.curse || !["rain", "blood", "mist"].includes(key));
  const event = wave === 1 ? null : choose(pool, run, 50 + wave);
  const weather = ["rain", "mist", "blood"].includes(event) ? event : run.curse;
  const extra = ["ram", "leech", "silencer", "harpy", "spore", "cinderling", "burrower", "banner"];
  if (site.enemy) roster.splice(2, 0, site.enemy);
  if (wave >= 3) roster.push(extra[(wave - 3) % extra.length]);
  if (hard || endless) roster.splice(1, 0, choose(extra, run, 1000 + wave));
  if (hard && wave >= 4) roster.splice(5, 0, "burrower", "silencer");
  if (hard && wave >= 9) roster.push("harpy", "banner", "ram");
  if (event === "hunt") roster.push("harpy", "harpy");
  if (event === "tunnel") roster.splice(2, 0, "burrower", "burrower");
  if (endless && !roster.some((k) => MONSTERS[k].boss) && wave % 3 === 0)
    roster.splice(4, 0, choose(["king", "herald", "titan", "wyrm"], run, wave + 300));
  const boss = roster.find((k) => MONSTERS[k].boss);
  return {
    ...base,
    roster,
    event,
    weather,
    threat: boss ?? (endless ? null : base.threat),
    gap: Math.max(
      0.6,
      ((base.gap ?? 2.7 - 0.22 * index) * (hard ? 0.76 : 1)) / (1 + Math.max(0, wave - 16) * 0.04),
    ),
  };
}
export function selectRoad(run, key) {
  if (run.phase !== "camp" || !run.forks.includes(key)) return false;
  run.forks = [];
  run.castle = key;
  run.path.push(key);
  return true;
}
export function bless(run, key) {
  if (run.phase !== "camp" || !run.draft.includes(key)) return false;
  run.blessings.push(key);
  run.draft = [];
  if (key === "arc" && !run.enchantments.includes("lightning")) run.enchantments.push("lightning");
  return true;
}
export function has(run, key) {
  return run.blessings.includes(key);
}
export function settle(run) {
  const { book, wave, mode, phase } = run;
  if (!book.visited.includes(run.castle)) book.visited.push(run.castle);
  if (mode === "daily" && book.daily !== run.date) {
    book.daily = run.date;
    book.records.daily = 0;
  }
  book.records[mode] = Math.max(book.records[mode], run.score);
  book.longest = Math.max(book.longest, phase === "lost" ? wave - 1 : wave);
  const win = phase === "won" || (mode === "endless" && wave === 16 && phase !== "lost");
  const checks = {
    dawn: win,
    flawless: win && !run.wounds,
    lonely: win && !run.recruits && !run.casts && !run.tolls,
    marksman: run.longest >= 10,
    mercy: win && !run.losses,
    storm: run.deflections,
    keeper: run.tolls >= 4,
    night: win && mode === "nightmare",
    pilgrim: book.visited.length === 8,
    rescue: run.rescues,
    oath: Object.values(run.bonds).includes(3),
    beyond: wave >= 20 && phase !== "lost",
  };
  run.feats = Object.keys(checks).filter((k) => checks[k] && !book.achievements.includes(k));
  book.achievements.push(...run.feats);
  book.seals += run.feats.length;
  if (phase === "lost") return;
  if (run.castle === "abbey") run.hp = Math.min(run.maxHp, run.hp + 8);
  if (run.stage.threat && MONSTERS[run.stage.threat].boss) book.seals++;
  if (phase !== "camp") return;
  const fork = ROADS.find((s) => s.from === wave + 1);
  if (fork?.sites.length === 1) {
    run.castle = fork.sites[0];
    run.path.push(run.castle);
  } else if (fork) run.forks = [...fork.sites];
  if (mode === "endless" && wave >= 16 && (wave - 16) % 4 === 0) {
    run.forks = [...ROADS[1 + (((wave - 16) / 4) % 3)].sites];
  }
  if (wave % 3 === 0) {
    const pool = Object.keys(BLESSINGS).filter((k) => !has(run, k));
    while (pool.length && run.draft.length < 3) {
      const key = choose(pool, run, wave * 10 + run.draft.length);
      pool.splice(pool.indexOf(key), 1);
      run.draft.push(key);
    }
  }
}
export function ending(run, guide = english) {
  const { labels, SITES } = guide;
  return [
    run.rescues ? labels.survivors : labels.valley,
    ...run.path.map((key) => SITES[key].ending),
    run.losses ? labels.emptySeats : labels.chorus,
  ]
    .filter(Boolean)
    .join(" ");
}
