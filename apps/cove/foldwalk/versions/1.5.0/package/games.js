import { el, control } from "./atlas.js";
import { artwork, streetMap, phrase, routeFor } from "./cities.js";
import { trailPoints } from "./trail.js";
import { tr } from "./i18n.js";

export function shuffledStops(size, random = Math.random) {
  const list = Array.from({ length: size }, (_, i) => i);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  if (list.length > 1 && list.every((v, i) => v === i)) list.push(list.shift());
  return list;
}
export function correctPrefix(items) {
  const miss = items.findIndex((value, i) => value !== i);
  return miss < 0 ? items.length : miss;
}
export const foundMark = (i) => "find-" + i;
export const earned = (city, marks) =>
  marks.has("order") && city.stops.every((_, i) => marks.has(foundMark(i)));

export function fieldGames(body, city, marks, saveMark, initial = "hunt") {
  const route = routeFor(city),
    n = route.stops.length;
  const letters = shuffledStops(n),
    clueOrder = shuffledStops(n);
  let mode = initial,
    found = new Set(clueOrder.filter((i) => marks.has(foundMark(i)))),
    picked = [],
    hand = shuffledStops(n),
    sorted = marks.has("order"),
    hint = false,
    turned = false,
    locked = false;
  const app = el("div", "game-book");
  body.append(app);
  const tabs = el("nav", "game-tabs"),
    stage = el("section", "game-stage"),
    live = el("div", "play-feedback");
  live.setAttribute("role", "status");
  const modes = {
    hunt: tr("Map hunt", "地图寻踪"),
    order: tr("Route shuffle", "路线重排"),
    post: tr("Postcard", "明信片"),
  };
  const title = el("div", "game-imprint");
  title.append(
    el("span", "", phrase(city.country) + "  /  " + city.code),
    el("b", "", route.title),
  );
  app.append(title, tabs, stage, live);
  function switchTo(v) {
    mode = v;
    hint = false;
    live.textContent = "";
    draw();
    tabs.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }
  function feedback(message) {
    live.textContent = message;
    live.classList.remove("ink-feedback");
    void live.offsetWidth;
    live.classList.add("ink-feedback");
  }
  function animate(element, keyframes, duration) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      element.animate(keyframes, {
        duration,
        easing: "cubic-bezier(.2,.75,.25,1)",
      });
  }
  async function record(key, apply) {
    locked = true;
    try {
      await saveMark(key);
      marks.add(key);
      apply();
      if (app.isConnected) draw();
    } catch {
      if (app.isConnected)
        feedback(
          tr(
            "Could not save this mark. Try again.",
            "未能保存这项进度，请重试。",
          ),
        );
    } finally {
      locked = false;
    }
  }
  function draw() {
    tabs.replaceChildren();
    for (const [key, label] of Object.entries(modes)) {
      const b = control(label, () => {
        if (!locked) switchTo(key);
      });
      b.dataset.game = key;
      b.setAttribute("aria-pressed", String(key === mode));
      tabs.append(b);
    }
    stage.replaceChildren();
    if (mode === "hunt") hunt();
    else if (mode === "order") order();
    else postcard();
  }
  function nextButton(label, run) {
    return control(label, run, "game-action");
  }
  function completion(label, description, continueLabel, go, replay) {
    const box = el("div", "game-complete");
    box.append(
      el("span", "award-seal", "✓"),
      el("h3", "", label),
      el("p", "", description),
      nextButton(continueLabel, go),
      control(tr("Play again", "再玩一次"), replay, "return-link"),
    );
    stage.append(box);
  }
  function hunt() {
    const target = clueOrder.find((i) => !found.has(i));
    if (target === undefined) {
      completion(
        tr("All places found", "四处地标已找到"),
        route.title,
        sorted
          ? tr("See postcard →", "看明信片 →")
          : tr("Play route shuffle →", "玩路线重排 →"),
        () => switchTo(sorted ? "post" : "order"),
        () => {
          found.clear();
          live.textContent = "";
          draw();
        },
      );
      return;
    }
    const lead = el("div", "clue");
    lead.append(
      el(
        "small",
        "game-kicker",
        tr("FIELD CLUE", "实地线索") + "   " + (found.size + 1) + " / " + n,
      ),
      el("h3", "", route.stops[target].note),
    );
    const toggleHint = control(
      hint ? tr("Hide hint", "收起提示") : tr("Show a hint", "看提示"),
      () => {
        hint = !hint;
        draw();
        stage.querySelector(".clue button")?.focus();
      },
      "return-link",
    );
    lead.append(toggleHint);
    if (hint)
      lead.append(
        el(
          "span",
          "clue-hint",
          tr("Look for a name beginning with “", "寻找名字开头为「") +
            Array.from(route.stops[target].name).slice(0, 2).join("") +
            tr("”.", "」的地点。"),
        ),
      );
    stage.append(lead);
    const map = el("div", "hunt-map");
    map.style.backgroundImage = 'url("' + streetMap(city) + '")';
    const key = el("div", "hunt-legend"),
      points = trailPoints(city, route.stops).points;
    async function guess(i, b) {
      if (locked || found.has(i)) return;
      if (i !== target) {
        feedback(
          tr(
            "Look again. That place belongs to another field note.",
            "再看看。这个地点对应另一条线索。",
          ),
        );
        animate(
          b,
          [
            { translate: "-4px 0" },
            { translate: "4px 0" },
            { translate: "0 0" },
          ],
          260,
        );
        return;
      }
      hint = false;
      await record(foundMark(i), () => {
        found.add(i);
        feedback(tr("Located · ", "已找到 · ") + route.stops[i].name);
      });
      if (app.isConnected)
        stage
          .querySelector(".hunt-legend button:not(:disabled), .game-action")
          ?.focus({ preventScroll: true });
    }
    for (const [letterIdx, i] of letters.entries()) {
      const label = String.fromCharCode(65 + letterIdx),
        name = route.stops[i].name;
      const pin = control(
        found.has(i) ? "✓" : label,
        () => guess(i, pin),
        "hunt-pin",
      );
      pin.style.left = points[i][0] + "%";
      pin.style.top = points[i][1] + "%";
      pin.disabled = found.has(i);
      pin.setAttribute("aria-label", label + " · " + name);
      map.append(pin);
      const b = control("", () => guess(i, b), "hunt-choice");
      b.dataset.stop = i;
      b.disabled = found.has(i);
      b.append(el("i", "", found.has(i) ? "✓" : label), el("span", "", name));
      key.append(b);
    }
    stage.append(
      map,
      el(
        "small",
        "hunt-credit",
        "OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors · openstreetmap.org/copyright",
      ),
      key,
    );
  }
  function order() {
    if (sorted) {
      completion(
        tr("Route reconstructed", "路线已还原"),
        route.stops.map((s) => s.name).join(" → "),
        earned(city, marks)
          ? tr("Turn over your postcard →", "翻开你的明信片 →")
          : tr("Play map hunt →", "玩地图寻踪 →"),
        () => switchTo(earned(city, marks) ? "post" : "hunt"),
        () => {
          sorted = false;
          picked = [];
          hand = shuffledStops(n);
          live.textContent = "";
          draw();
        },
      );
      return;
    }
    stage.append(
      el(
        "p",
        "game-kicker",
        tr("ROUTE SHUFFLE", "路线重排") + "   " + picked.length + " / " + n,
      ),
      el(
        "h3",
        "shuffle-title",
        tr(
          "Rebuild the walk, from first stop to last.",
          "按游览顺序，把站点逐一放回路线上。",
        ),
      ),
    );
    const slots = el("div", "order-track"),
      deck = el("div", "stop-deck");
    const redrawMove = (i, old) => {
      const before = old.getBoundingClientRect();
      draw();
      const b = stage.querySelector('[data-ticket="' + i + '"]');
      if (!b) return;
      const after = b.getBoundingClientRect();
      animate(
        b,
        [
          {
            transform:
              "translate(" +
              (before.x - after.x) +
              "px," +
              (before.y - after.y) +
              "px) rotate(-4deg)",
          },
          { transform: "translate(0,0) rotate(0)" },
        ],
        380,
      );
      b.focus({ preventScroll: true });
    };
    for (let pos = 0; pos < n; pos++) {
      const i = picked[pos];
      const slot =
        i === undefined
          ? el("div", "empty-slot")
          : control(
              "",
              () => {
                if (locked) return;
                picked.splice(pos, 1);
                live.textContent = "";
                redrawMove(i, slot);
              },
              "placed-ticket",
            );
      slot.append(
        el("i", "", String(pos + 1).padStart(2, "0")),
        el("span", "", i === undefined ? "· · ·" : route.stops[i].name),
      );
      if (i !== undefined) {
        slot.dataset.ticket = i;
        slot.setAttribute(
          "aria-label",
          tr("Remove ", "移出 ") + route.stops[i].name,
        );
      }
      slots.append(slot);
    }
    for (const i of hand.filter((i) => !picked.includes(i))) {
      const b = control(
        route.stops[i].name,
        () => {
          if (locked) return;
          picked.push(i);
          live.textContent = "";
          redrawMove(i, b);
        },
        "hand-ticket",
      );
      b.dataset.ticket = i;
      deck.append(b);
    }
    const verify = nextButton(tr("Check sequence", "核对路线"), async () => {
      if (locked) return;
      const prefix = correctPrefix(picked);
      if (prefix < n) {
        const stop = route.stops[prefix];
        feedback(
          tr(
            "Check stop " + (prefix + 1) + ". ",
            "再看看第 " + (prefix + 1) + " 站。",
          ) + stop.note,
        );
        slots.children[prefix].classList.add("misplaced");
        return;
      }
      await record("order", () => {
        sorted = true;
        feedback(tr("The whole route is in order.", "整条路线已复原。"));
      });
      stage.querySelector(".game-action")?.focus({ preventScroll: true });
    });
    verify.disabled = picked.length !== n;
    stage.append(slots, deck, verify);
  }
  function postcard() {
    if (!earned(city, marks)) {
      const box = el("div", "post-locked");
      box.append(
        el("span", "perforated", "✉"),
        el(
          "h3",
          "",
          tr("A postcard from ", "来自") +
            phrase(city.name) +
            tr("", "的明信片"),
        ),
        el(
          "p",
          "",
          tr(
            "Collect this print by finishing both games.",
            "完成两项游戏，即可收藏此张版画。",
          ),
        ),
      );
      for (const [label, done] of [
        [modes.hunt, city.stops.every((_, i) => marks.has(foundMark(i)))],
        [modes.order, marks.has("order")],
      ])
        box.append(el("div", "lock-line", (done ? "✓  " : "○  ") + label));
      stage.append(box);
      return;
    }
    const card = control(
      "",
      () => {
        turned = !turned;
        card.classList.toggle("turned", turned);
        sync();
      },
      "souvenir-card",
    );
    const faces = el("span", "post-faces"),
      front = el("span", "post-front"),
      back = el("span", "post-back");
    front.style.backgroundImage =
      'linear-gradient(0deg,#172723d9,transparent 58%),url("' +
      artwork(city) +
      '")';
    front.append(
      el("small", "", tr("GREETINGS FROM", "寄自")),
      el("strong", "", phrase(city.name)),
      el("i", "", city.code),
    );
    back.append(
      el("small", "", tr("POST CARD", "旅行明信片") + "  ◌ " + city.code),
      el("strong", "", route.title),
      el("span", "", route.stops.map((s) => s.name).join("  →  ")),
      el("em", "", phrase(city.country)),
    );
    faces.append(front, back);
    card.append(faces);
    function sync() {
      card.setAttribute("aria-pressed", String(turned));
      card.setAttribute("aria-label", tr("Turn postcard over", "翻转明信片"));
      front.setAttribute("aria-hidden", String(turned));
      back.setAttribute("aria-hidden", String(!turned));
    }
    card.classList.toggle("turned", turned);
    sync();
    stage.append(
      card,
      el(
        "p",
        "post-caption",
        tr("Tap the postcard to turn it over.", "点明信片即可翻面。"),
      ),
    );
  }
  draw();
}
