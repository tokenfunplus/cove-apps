import { SITES as siteRules, built, build, ending, levelFor, selectRoad, bless } from "./expedition.js";
import { PEOPLE, ORDERS, order, ring, speak } from "./company.js";

import { soldier, watchReport } from "./expedition-text.js";
import { MONSTERS } from "./campaign.js";
import { drawRoad } from "./road-art.js";
import { portrait } from "./art.js";
const el = (id) => document.getElementById(id);
function node(tag, copy = "", style = "") {
  const item = document.createElement(tag);
  item.className = style;
  item.textContent = copy;
  return item;
}
function button(title, action, selected) {
  const b = node("keep-control", title);
  b.addEventListener("click", action);
  if (selected !== undefined) b.setAttribute("aria-pressed", String(selected));
  return b;
}
function option(title, detail, action) {
  const item = action ? button("", action) : node("article");
  item.className = "option";
  item.append(node("strong", title), node("span", detail));
  return item;
}
function row(...items) {
  const div = node("div", "", "row");
  div.append(...items);
  return div;
}
function group(...items) {
  const div = node("div", "", "options");
  div.append(...items);
  return div;
}
function image(kind) {
  const canvas = node("canvas");
  canvas.width = 60;
  canvas.height = 42;
  portrait(canvas, kind);
  return canvas;
}
function fieldBook(run, page, redraw, guide, t, format) {
  const { entries, BUILDINGS, MODES, FEATS } = guide;
  const { book } = run,
    list = el("entries");
  const soldierLabel = (u) => [soldier(guide, u.name), t(u.kind + "Name")].join(" · ");
  list.replaceChildren();
  if (page === "Bestiary") {
    const count = Object.values(book.kills).filter(Boolean).length;
    list.append(
      node("p", t("known", { n: count, total: Object.keys(entries).length })),
      group(
        ...Object.entries(entries).map(([kind, [title, hint]]) => {
          const item = option(title + " × " + format(book.kills[kind]), hint);
          item.prepend(image(kind));
          if (!book.kills[kind]) item.classList.add("unknown");
          return item;
        }),
      ),
    );
  } else if (page === "Company") {
    list.append(node("p", t("veterans")));
    const active = run.defenses.filter((u) => u.name && !u.spirit);
    list.append(
      group(
        ...active.map((u) =>
          option(
            (u.veteran ? "★ " : "") + soldierLabel(u),
            [
              t("watches", { n: u.watches }),
              u.maxHp ? t("healthValue", { hp: Math.ceil(u.hp), max: u.maxHp }) : "",
            ]
              .filter(Boolean)
              .join(" · "),
          ),
        ),
      ),
    );
    if (!active.length) list.append(node("p", t("recruitHelp")));
    list.append(
      node("h2", t("memorial", { n: run.losses })),
      node(
        "p",
        run.fallen
          .slice()
          .reverse()
          .map((u) =>
            [soldierLabel(u), t("fallenWave", { wave: u.wave }), u.revived ? t("returned") : ""]
              .filter(Boolean)
              .join(" · "),
          )
          .join(" / ") || t("noDeaths"),
      ),
    );
  } else if (page === "Stronghold") {
    list.append(
      node("p", t("seals", { n: book.seals })),
      group(
        ...Object.entries(BUILDINGS).map(([key, [name, hint]]) => {
          const owned = book.buildings.includes(key);
          const buy = option(name + " · " + t(owned ? "built" : "price"), hint, () => {
            if (build(book, key)) redraw();
          });
          buy.disabled = owned || book.seals < 3 || run.phase === "paused";
          return buy;
        }),
      ),
    );
  } else {
    list.append(
      node("p", t("overview", { n: book.longest, k: book.visited.length })),
      group(
        ...Object.entries(MODES).map(([k, [name]]) =>
          option(name + (k === "daily" ? " " + book.daily : ""), t("points", { n: format(book.records[k]) })),
        ),
      ),
      node("h2", t("achievements") + " · " + book.achievements.length + " / " + Object.keys(FEATS).length),
      group(
        ...Object.entries(FEATS).map(([key, [name, hint]]) => {
          const earned = book.achievements.includes(key);
          const tile = option((earned ? "★ " : "◇ ") + name, hint);
          if (earned) tile.classList.add("earned");
          return tile;
        }),
      ),
    );
  }
}
function council(run, selected, choose, refresh, guide, t) {
  const { PEOPLE, memories } = guide;
  const box = el("company");
  box.replaceChildren(node("p", watchReport(run.meeting, guide, t) || t("sit")));
  box.append(
    row(
      ...Object.entries(PEOPLE).map(([kind, [name]]) =>
        button(name + " · " + (run.bonds[kind] ?? 0) + "/3", () => choose(kind), kind === selected),
      ),
    ),
  );
  const [name, story, goal, skill] = PEOPLE[selected];
  const bond = run.bonds[selected] ?? 0,
    role = t(selected + "Name");
  const line = bond ? memories[selected][bond - 1] : story;
  box.append(
    node("p", name + " · " + role + "    “" + line + "”", "quote"),
    node("p", t(bond === 3 ? "bond" : "trust") + " · " + skill),
  );
  if (run.phase !== "camp") return;
  if (run.promise) {
    const [who, , task] = PEOPLE[run.promise.kind];
    const key = { promise: "goal", rest: "offDuty", raid: "raiding" }[run.promise.answer];
    box.append(node("p", who + " · " + t(key, { goal: task }), "pledged"));
    return;
  }
  const reply = (answer) => {
    if (speak(run, selected, answer)) refresh();
  };
  const other = PEOPLE[selected === "priest" ? "cavalry" : "priest"][0];
  box.append(
    group(
      option(t("pledge"), t("pledgeInfo", { goal }), () => reply("promise")),
      option(t("leave"), t("leaveInfo", { role }), () => reply("rest")),
      option(t("raid"), t("raidInfo", { name, other }), () => reply("raid")),
    ),
  );
}

export function expeditionUI({ state, changeMode, refresh, save, guide, t, format }) {
  let orderNote = null;
  let page = "Records",
    selected = "archer",
    lastRun,
    lastWatch = -1;
  const field = el("field");
  const fire = () => {
    if (ring(state())) {
      refresh();
      save();
    }
    field.focus({ preventScroll: true });
  };
  const issue = (key) => {
    const run = state();
    if (order(run, key)) {
      orderNote = key;
      save();
      refresh();
    }
    field.focus({ preventScroll: true });
  };
  for (const [key, [name]] of Object.entries(guide().BELLS)) {
    const b = button(name, () => {
      const run = state();
      if ((run.phase === "battle" || run.phase === "paused") && !built(run, "belfry")) return;
      run.bell = key;
      if (run.phase !== "ready") save();
      refresh();
      if (run.phase === "battle") field.focus({ preventScroll: true });
    });
    b.id = "bell-" + key;
    el("bells").append(b);
  }
  const actions = Object.keys(ORDERS);
  el("ring").addEventListener("click", fire);
  field.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || state().phase !== "battle") return;
    if (e.code === "KeyB") fire();
    if (/^Digit[1-5]$/.test(e.code)) issue(actions[Number(e.code.at(-1)) - 1]);
  });
  for (const [i, key] of actions.entries()) {
    const b = button(i + 1 + " " + ORDERS[key][0], () => issue(key));
    b.title = ORDERS[key][1];
    b.id = "order-" + key;
    el("orders").append(b);
  }
  for (const [key, [name]] of Object.entries(guide().MODES)) {
    const b = button(name, () => changeMode(key));
    b.id = "mode-" + key;
    el("modes").append(b);
  }
  function book() {
    el("pages").replaceChildren(
      ...["Records", "Bestiary", "Company", "Stronghold"].map((k) =>
        button(
          t(k),
          () => {
            page = k;
            book();
          },
          page === k,
        ),
      ),
    );
    fieldBook(
      state(),
      page,
      () => {
        save();
        book();
      },
      guide(),
      t,
      format,
    );
  }
  function companions() {
    const run = state();
    if (lastWatch !== run.wave || lastRun !== run) {
      selected = Object.keys(PEOPLE)[(run.wave - 1) % 5] ?? "archer";
      lastWatch = run.wave;
      lastRun = run;
    }
    council(
      run,
      selected,
      (kind) => {
        selected = kind;
        companions();
      },
      () => {
        save();
        refresh();
        companions();
      },
      guide(),
      t,
    );
  }
  el("journal").addEventListener("click", () => {
    if (state().phase === "battle") return;
    el("watch-page").hidden = true;
    el("ledger").hidden = false;
    book();
    el("return-ledger").focus();
    window.scrollTo(0, 0);
  });
  el("return-ledger").addEventListener("click", () => {
    el("ledger").hidden = true;
    el("watch-page").hidden = false;
    refresh();
    el("journal").focus();
  });
  function updateCombat(run) {
    const { BELLS, ORDERS } = guide();
    const silent = run.enemies.some((e) => e.kind === "silencer" && !e.slow && e.x > 30);
    const label =
      run.bell === "souls" && !run.fallen.some((u) => !u.revived)
        ? t("noSouls")
        : BELLS[run.bell][0] + " · " + run.resonance + "/100";
    const toll = el("ring");
    toll.disabled = run.resonance < 100 || (run.bell === "souls" && !run.fallen.some((u) => !u.revived));
    toll.textContent = toll.disabled ? label : t("ringBell", { bell: BELLS[run.bell][0] });
    toll.classList.toggle("primary", !toll.disabled);
    const status = [
      t("combo", { n: run.streak }),
      t("perfectHits", { n: run.perfect }),
      run.fury > 0 ? t("fury", { n: Math.ceil(run.fury) }) : "",
      silent ? t("hushed") : "",
      run.ammo ? t("ammo", { n: run.ammo }) : "",
    ];
    el("streak").textContent = status.filter(Boolean).join(" · ");
    for (const [i, k] of actions.entries()) {
      const b = el("order-" + k);
      b.setAttribute("aria-pressed", String(run.orders[k]));
      b.textContent = i + 1 + " " + ORDERS[k][0];
      b.title = ORDERS[k][1];
    }
    el("order-help").textContent = orderNote
      ? run.orders[orderNote]
        ? ORDERS[orderNote][1]
        : t("released", { order: ORDERS[orderNote][0] })
      : "";
  }
  function render(run) {
    const { phase, mode, wave, castle, stage, forks, draft } = run;
    const { SITES, MODES, EVENTS, entries, PEOPLE, BELLS, BLESSINGS, FEATS } = guide();
    for (const key in MODES) el("mode-" + key).textContent = MODES[key][0];
    for (const key in BELLS) el("bell-" + key).textContent = BELLS[key][0];
    const battle = phase === "battle",
      ready = phase === "ready",
      rest = phase === "camp";
    const living = battle || phase === "paused";
    const site = SITES[castle];
    const modeName = MODES[mode][0];
    const changeable = ready || phase === "won" || phase === "lost";
    el("journal").hidden = battle;
    el("retire").hidden = phase !== "paused" && !rest;
    if (el("retire").hidden) el("retire").open = false;
    el("modes").hidden = !changeable;
    el("journey").hidden = changeable;
    el("journey").textContent = [modeName, site.name, site.perk].join("  /  ");
    el("mode-help").hidden = !changeable;
    el("mode-help").textContent =
      MODES[mode][1] + (mode === "daily" ? "  " + run.date + " · " + EVENTS[run.curse][0] : "");
    for (const key in MODES) el("mode-" + key).setAttribute("aria-pressed", String(key === mode));
    el("combat-bar").hidden = !battle;
    el("camp").hidden = living && !built(run, "belfry");
    el("camp").classList.toggle("compact", living);
    el("choices").hidden = !draft.length && !forks.length;
    if (!el("choices").hidden) {
      el("advance").textContent = t(forks.length ? "roadPrompt" : "draftPrompt");
    }
    el("advance").disabled = !el("choices").hidden;
    const next = rest && !forks.length ? levelFor(run, wave + 1) : living ? stage : null;
    const event = [...new Set([next?.weather, next?.event].filter(Boolean))]
      .map((k) => EVENTS[k].join(" · "))
      .join(" / ");
    const boss = next?.threat;
    const warnings = [
      event,
      boss && MONSTERS[boss].boss ? entries[boss][1] : "",
      run.promise?.answer === "promise" ? PEOPLE[run.promise.kind][2] : "",
    ];
    if (next) {
      if (boss && MONSTERS[boss].boss) el("briefing").textContent = "";
      el("briefing").textContent = [...warnings, el("briefing").textContent].filter(Boolean).join("  /  ");
      el("briefing").hidden = !el("briefing").textContent;
    }
    el("result").hidden = living;
    if (battle) updateCombat(run);
    if (living && !built(run, "belfry")) return;
    for (const k in BELLS) el("bell-" + k).setAttribute("aria-pressed", String(k === run.bell));
    el("bell-help").textContent = BELLS[run.bell][1];
    if (living) return;
    orderNote = null;
    el("order-help").textContent = "";
    el("site").textContent = site.name;
    const lastSite = run.path.at(-2);
    const message = lastSite && lastSite !== "dusk" ? SITES[lastSite].ending + " " : "";
    el("chapter").textContent = phase === "won" ? ending(run, guide()) : message + site.story;
    el("perk").textContent = site.perk;
    el("path").textContent = run.path.map((k) => SITES[k].name).join("  →  ");
    drawRoad(el("road"), run, SITES);
    el("road").setAttribute("aria-label", t("route") + " · " + el("path").textContent);
    el("blessings").replaceChildren(...run.blessings.map((k) => node("p", BLESSINGS[k].join(" · "))));
    const choices = el("choices");
    choices.replaceChildren();
    function decide(action) {
      if (!action()) return;
      save();
      refresh();
      const target = choices.querySelector("keep-control") ?? el("advance");
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest" });
    }
    if (forks.length)
      choices.append(
        node("h2", t("beacon")),
        group(
          ...forks.map((k) => {
            const site = SITES[k];
            return option(
              site.name + " · " + site.perk,
              site.story + " " + t("expect", { enemy: entries[siteRules[k].enemy][0] }),
              () => decide(() => selectRoad(run, k)),
            );
          }),
        ),
      );
    if (draft.length)
      choices.append(
        node("h2", t("chooseBlessing")),
        group(...draft.map((k) => option(...BLESSINGS[k], () => decide(() => bless(run, k))))),
      );
    el("result").textContent = [
      run.eventLog ? t(run.eventLog) : "",
      watchReport(run.meeting, guide(), t),
      ...run.feats.map((k) => "★ " + FEATS[k].join(" · ")),
    ]
      .filter(Boolean)
      .join("   /   ");
    if (!el("ledger").hidden) book();
  }
  const resize = new ResizeObserver(() => {
    if (el("road").clientWidth) drawRoad(el("road"), state(), guide().SITES);
  });
  resize.observe(el("road"));
  return { render, companions };
}
