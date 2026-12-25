"use strict";
const bayBriefs = ["Clear paths", "Work by daylight", "Host friends"];
function bayPrompt(layout, priority, goal, min) {
  const { w, d, door, offset, win, window, partitions = [] } = layout;
  const facts = {
    w,
    d,
    door,
    offset,
    win,
    window,
    partitions,
    items: layout.items.map(({ id, type, x, y, w, d, r, locked }) => ({
      id,
      type,
      x,
      y,
      w,
      d,
      r,
      fixed: !!locked,
    })),
  };
  return `Propose three distinct furniture arrangements. Reply only with JSON {"plans":[{"moves":[{"id":1,"x":0,"y":0,"r":0}]}]}. In each plan include only changed IDs. Never move fixed items. Integer cm from back left, x right, y forward. r=0,1,2,3 clockwise quarter turns. At r=1 or 3 swap w,d. The anchor x,y is top left after rotation. Stay inside w by d. No overlapping furniture except rugs. No piece may cross partitions. Keep x from offset to offset+door and y from d-door to d free. Window is on the left from win to win+window. Aim for ${min} cm paths. Priority: ${priority}. Furniture and room data: ${JSON.stringify(facts)}. Goal: ${goal}`;
}
function bayAlternatives(layout, answer) {
  let data;
  try {
    data = JSON.parse(
      answer
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/```$/, ""),
    );
  } catch {}
  const plans = Array.isArray(data?.plans)
    ? data.plans
    : Array.isArray(data?.[0])
      ? data
      : [data];
  const seen = new Set(),
    results = [];
  let rejected;
  for (const p of plans.slice(0, 3)) {
    try {
      let list = p;
      if (Array.isArray(p?.moves)) {
        if (!p.moves.length || p.moves.length > layout.items.length) continue;
        const changes = new Map();
        for (const move of p.moves) {
          if (
            changes.has(move?.id) ||
            !layout.items.some((o) => o.id === move?.id)
          )
            throw Error(
              tr("The proposal is missing a piece. No changes were made."),
            );
          changes.set(move.id, move);
        }
        list = layout.items.map((o) => changes.get(o.id) || o);
      }
      const valid = proposed(layout, JSON.stringify(list)),
        key = JSON.stringify(valid.items);
      if (!seen.has(key)) {
        results.push(valid);
        seen.add(key);
      }
    } catch (error) {
      rejected = error;
    }
  }
  if (!results.length)
    throw (
      rejected ||
      Error(
        tr(
          "No valid arrangement. Try a different request or release a fixed piece.",
        ),
      )
    );
  return results;
}
// Local alternatives are deterministic. Score real clearances and human-scale
// distances to daylight, seating or the room centre after each legal move.
function bayLocalLayouts(layout, priority, min) {
  const movable = layout.items.filter((o) => !o.locked && o.type !== "rug");
  const center = (o) => ({
    x: o.x + footprint(o).w / 2,
    z: o.y + footprint(o).d / 2,
  });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const middle = { x: layout.w / 2, z: layout.d / 2 };
  const focal = layout.items.find((o) => o.type === "sofa");
  const options = [];
  for (const item of movable) {
    const from = center(item),
      type = item.type;
    const working = ["desk", "chair", "table"].includes(type);
    const social = ["chair", "table", "dining"].includes(type);
    const favored = (priority === 1 && working) || (priority === 2 && social);
    const { w, d } = footprint(item),
      maxX = layout.w - w,
      maxY = layout.d - d;
    const window = { x: 0, z: layout.win + layout.window / 2 };
    const targets = [
      [8, window.z - d / 2],
      [maxX - 8, window.z - d / 2],
      [8, 8],
      [8, maxY - 8],
      [maxX - 8, 8],
      [maxX - 8, maxY - 8],
      [item.x, 8],
      [item.x, maxY - 8],
      [8, item.y],
      [maxX - 8, item.y],
      [maxX / 2, maxY / 2],
    ];
    if (focal && social) {
      const a = center(focal),
        size = footprint(focal);
      targets.push(
        [a.x - w / 2, a.z + size.d / 2 + min],
        [focal.x + size.w + min, a.z - d / 2],
        [focal.x - w - min, a.z - d / 2],
      );
    }
    const tried = new Set();
    for (const [x, y] of targets) {
      const piece = { ...item, x: Math.round(x), y: Math.round(y) };
      if (!relocate(layout, piece)) continue;
      const to = center(piece),
        shift = dist(from, to),
        key = piece.x + "," + piece.y;
      if (
        shift < 24 ||
        tried.has(key) ||
        bayWallBetween(from, to, layout.partitions)
      )
        continue;
      tried.add(key);
      const candidate = {
        ...layout,
        items: layout.items.map((o) => (o === item ? piece : o)),
      };
      if (issues(candidate).length) continue;
      const gaps = bayClearances(candidate, min);
      const pathCost = gaps.reduce((t, g) => t + min - g.width, 0);
      let score = -pathCost * (priority === 0 ? 4 : 1) - shift * 0.06;
      if (priority === 0) score += dist(to, middle) - dist(from, middle);
      if (favored)
        score +=
          200 -
          (priority === 1
            ? dist(to, window)
            : Math.abs(dist(to, focal ? center(focal) : middle) - 165));
      if (["plant", "lamp"].includes(type)) score -= 60;
      options.push({ score, candidate, id: item.id });
    }
  }
  options.sort((a, b) => b.score - a.score);
  const used = new Set(),
    results = [];
  for (const unique of [true, false])
    for (const choice of options) {
      if ((unique && used.has(choice.id)) || results.includes(choice.candidate))
        continue;
      used.add(choice.id);
      results.push(choice.candidate);
      if (results.length === 3) return results;
    }
  if (!results.length)
    throw Error(
      tr(
        "No valid arrangement. Try a different request or release a fixed piece.",
      ),
    );
  return results;
}
function suggest() {
  if (!room.items.length) throw Error(tr("Place at least one piece first."));
  const model = can("ai.generate") || can("ai.generateLocal"),
    min = bayGapView.min;
  const input = () => new FormData($("#sheet form"));
  const fixed = (f) =>
    verify({
      ...room,
      items: room.items.map((o) => ({ ...o, locked: f.has("fix" + o.id) })),
    });
  const options = (arr) =>
    preview(arr[0], tr("Proposed layout"), tr("Use arrangement"), arr);
  dialog(
    tr("Rearrange this room"),
    `<label>${tr("Priority")}<select name="priority">${bayBriefs.map((k, i) => `<option value="${i}">${tr(k)}</option>`).join("")}</select></label>
      ${model ? `<label>${tr("What would you like to change?")}<textarea rows="2" name="goal" maxlength="350" placeholder="${tr("Move the chair near the window.")}"></textarea></label>` : ""}
      <details id="lockList"><summary>${tr("Fixed pieces")} · <span></span></summary><div>${room.items.map((o) => `<label><input name="fix${o.id}" type="checkbox" ${o.locked || ["kitchen", "bath", "vanity"].includes(o.type) ? "checked" : ""}>${esc(o.name)} · ${o.id}</label>`).join("")}</div></details>
      <small>${tr("Check up to three options against a {0} cm path. Apply one to keep the new positions and locks.", min)}</small>
      ${model ? `<button type="button" class="outline" id="localVariants">${tr("Try local rules using the priority only")}</button><small>${tr("Only dimensions, types, positions, locks and your request go to the model. Review before running.")}</small>` : ""}`,
    model ? tr("Choose model") : tr("Try local layouts"),
    (f) => {
      const plan = fixed(f),
        priority = +f.get("priority");
      if (!model) {
        options(bayLocalLayouts(plan, priority, min));
        return false;
      }
      const prompt = bayPrompt(
        plan,
        bayBriefs[priority],
        f.get("goal").trim(),
        min,
      );
      const restore = rememberEditor();
      ai(
        tr("Rearrange this room"),
        prompt,
        tr("Review layout"),
        (answer) => options(bayAlternatives(plan, answer)),
        undefined,
        true,
        restore,
      );
      return false;
    },
  );
  const count = () =>
    ($("#lockList summary span").textContent = $$(
      "#lockList input:checked",
    ).length);
  count();
  bind("#lockList input", count, "change");
  bind("#localVariants", () => {
    const f = input();
    options(bayLocalLayouts(fixed(f), +f.get("priority"), min));
  });
}
function bayCompare(holder, a, b, loc, split, onChange) {
  const routes = [bayRoute(a), bayRoute(b)];
  const valid = (v) =>
    v.orbit || routes.every((r) => r.clear(v.pos.x, v.pos.z));
  const positions = [
    ...(a.views || []),
    ...bayRooms(a).map((s) => ({ ...bayStanding(s), name: s.name })),
    { orbit: true, tilt: 1.04, distance: 1, spin: 0.32, name: tr("Orbit") },
  ].filter(valid);
  const selected = Math.max(
    0,
    positions.findIndex((v) => v.name === loc),
  );
  holder.classList.add("overlay");
  holder.innerHTML = `<div class="sameLens"><b>${tr("A · Draft")}</b><select id="lensPosition" aria-label="${tr("View name")}">${positions.map((v, i) => `<option value="${i}" ${i === selected ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select><b>${tr("B · Preview")}</b></div>
    <div class="wipe renderPair" style="--split:${split}%"><canvas></canvas><canvas></canvas><span></span><input aria-label="${tr("Reveal the draft on the left")}" type="range" id="reveal" min="0" max="100" value="${split}"></div>
    <small role="status">${tr("Preparing the room…")}</small>`;
  const wipe = holder.querySelector(".wipe"),
    status = holder.querySelector("small");
  const v = positions[selected];
  bind(
    "#reveal",
    (el) => {
      wipe.style.setProperty("--split", el.value + "%");
      onChange(v.name, +el.value, false);
    },
    "input",
  );
  bind(
    "#lensPosition",
    (el) => onChange(positions[+el.value].name, +$("#reveal").value, true),
    "change",
  );
  async function render() {
    try {
      const environment = v.environment || a.environment || "bay";
      const images =
        a.window || b.window ? await bayExteriorImages(environment) : null;
      const destinations = wipe.querySelectorAll("canvas");
      const w = 1480,
        h = Math.round(
          w /
            range(wipe.clientWidth / Math.max(1, wipe.clientHeight), 0.75, 2.4),
        );
      for (const [i, plan] of [a, b].entries()) {
        await new Promise((resolve) => requestAnimationFrame(() => resolve()));
        if (!wipe.isConnected) return;
        const canvas = document.createElement("canvas");
        const engine = bayRender(
          BayEngine,
          canvas,
          { ...plan, environment, weatherTime: 0 },
          images,
        );
        try {
          engine.light(
            v.lighting || a.lighting || lightingPresets.Daylight,
            v.lights || a.lights || {},
          );
          engine.frame(v, 1, { w, h });
          const dest = destinations[i];
          dest.width = w;
          dest.height = h;
          dest.getContext("2d").drawImage(canvas, 0, 0);
        } finally {
          engine.dispose();
        }
      }
      wipe.classList.add("ready");
      status.textContent = tr(
        "Both sides use the same camera, light and scenery.",
      );
    } catch {
      status.textContent = tr("3D view unavailable");
    }
  }
  render();
}
