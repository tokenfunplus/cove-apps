"use strict";

let category = "All",
  level = "All levels",
  lastRead,
  night,
  textSize,
  gloss,
  progress = {},
  pins = new Set(),
  mastered = new Set(),
  scrollYBeforeRead = 0;
const records = new Map(passages.map((p) => [p.id, p]));
const course = passages.flatMap((p) =>
  p.lines.map((row, i) => ({ p, row, i, id: p.id + "/" + i })),
);
function art(p) {
  return "art/" + (p === featured ? "reader" : p.art || "shop") + ".webp";
}
function inChinese() {
  return gloss === "zh";
}
function textFor(values) {
  return values[inChinese() ? 1 : 0];
}
function translation(row) {
  return row?.[inChinese() ? 2 : 1] || "";
}
function glossFor(row) {
  return row[inChinese() ? 6 : 5];
}
function meaningForNote() {
  if (current.guide) return current.guide.meaning || "";
  if (current.id) return current.meaning || "";
  const row = passage.lines?.[position];
  return (
    (language === "English"
      ? row?.[1]
      : language === "Simplified Chinese"
        ? row?.[2]
        : null) || ""
  );
}
function screen(view) {
  if ($("sheet").open) $("sheet").close();
  for (const name of ["library", "reader", "notebook", "practice"])
    $(name).hidden = name !== view;
  for (const [name, id] of [
    ["library", "read-tab"],
    ["notebook", "book-tab"],
    ["practice", "review-tab"],
  ]) {
    if (name === view || (name === "library" && view === "reader"))
      $(id).setAttribute("aria-current", "page");
    else $(id).removeAttribute("aria-current");
  }
  $("chooser").hidden = true;
  $("choose").setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
}
function sizeLabel(p) {
  if (!p.chapters) return p.lines.length + " sentences";
  return p.length.toLocaleString("en-US") + " characters";
}
function pinState(node, p) {
  const saved = pins.has(p.id);
  node.setAttribute("aria-pressed", String(saved));
  node.title = (saved ? "Remove bookmark for " : "Bookmark ") + p.title;
  node.setAttribute("aria-label", node.title);
}
async function togglePin(p) {
  const next = new Set(pins);
  if (next.has(p.id)) next.delete(p.id);
  else next.add(p.id);
  await savePref("pins", JSON.stringify([...next]));
  pins = next;
  if ($("reader").hidden) {
    for (const node of document.querySelectorAll("[data-pin]")) {
      if (node.dataset.pin === p.id) pinState(node, p);
    }
    pinState($("pin-feature"), featured);
    if (category === "Bookmarked") renderShelf();
  } else pinState($("pin-reader"), p);
}
function openBook(p) {
  return choosePassage(p, progress[p.id]?.index || 0);
}
function renderShelf() {
  const normalize = (s) =>
    s
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const term = normalize($("search").value.trim());
  const matches = passages.filter(
    (p) =>
      (category === "All" ||
        category === p.genre ||
        (category === "Bookmarked" && pins.has(p.id))) &&
      (level === "All levels" || level === p.level) &&
      normalize(
        [p.title, p.subtitle, p.author, p.roman, p.genre].join(" "),
      ).includes(term),
  );
  const omitHero = category === "All" && !term && level === "All levels";
  const listed = matches.filter((p) => !omitHero || p !== featured);
  $("total").textContent = String(matches.length);
  $("no-books").hidden = listed.length > 0;
  $("level").textContent = level;
  for (const el of $("categories").children)
    el.setAttribute("aria-pressed", String(el.textContent === category));
  for (const el of $("levels").children)
    el.setAttribute("aria-pressed", String(el.textContent === level));
  $("shelf").replaceChildren(
    ...listed.map((p) => {
      const card = element("article", "", "volume");
      const open = button("", () => openBook(p), "cover");
      open.title = p.title + " · " + sizeLabel(p);
      const img = element("img");
      img.src = art(p);
      img.alt = "";
      img.loading = "lazy";
      const picture = element("span", "", "picture");
      picture.append(img);
      const jp = element("span", p.subtitle, "book-name");
      jp.lang = "ja";
      const meta = element("span", "", "info");
      const place = progress[p.id];
      if (place) {
        const state = element(
          "span",
          place.done ? "Finished" : place.percent + "%",
          "progress",
        );
        if (place.done) state.prepend(icon("check", 13));
        picture.append(state);
      }
      if (p.chapters) {
        const name = element("span", p.author);
        name.lang = "ja";
        meta.append(name, element("i"), element("span", p.roman));
      } else {
        meta.append(
          element("span", p.level, "badge"),
          element("span", p.genre),
          element("i"),
          element("span", sizeLabel(p)),
        );
      }
      open.append(picture, jp, element("span", p.title, "en-title"), meta);
      const pin = button("", () => togglePin(p), "pin");
      pin.append(icon("bookmark", 17));
      pin.dataset.pin = p.id;
      pinState(pin, p);
      card.append(open, pin);
      return card;
    }),
  );
}
function renderLibrary() {
  const place = progress[featured.id];
  $("start").replaceChildren(
    icon("book"),
    place && !place.done ? "Continue reading" : "Start reading",
  );
  pinState($("pin-feature"), featured);
  const recent = records.get(lastRead);
  $("resume").hidden =
    !recent || recent === featured || progress[lastRead]?.done;
  if (!$("resume").hidden) {
    const resume = button("", () => openBook(recent), "bare");
    const pic = element("img");
    pic.src = art(recent);
    pic.alt = "";
    resume.append(
      pic,
      element("span", "Continue reading", "meta"),
      element("strong", recent.subtitle),
      element("span", progress[lastRead].percent + "%", "meta"),
      icon("arrow"),
    );
    $("resume").replaceChildren(resume);
  }
  renderShelf();
}
async function shelf(restore = false) {
  await leaveAudio();
  screen("library");
  renderLibrary();
  if (restore) window.scrollTo(0, scrollYBeforeRead);
}
function savePlace(done = progress[passage.id]?.done || false) {
  if (!passage.id) return;
  const percent = Math.min(99, Math.floor((position / lines.length) * 100));
  progress[passage.id] = { index: position, done, percent };
  lastRead = passage.id;
  return savePref("locations", JSON.stringify({ lastRead, progress }));
}
function closeLevels() {
  $("levels").hidden = true;
  $("filter").setAttribute("aria-expanded", "false");
}
function updateLook() {
  document.documentElement.dataset.tone = night ? "night" : "day";
  document.documentElement.dataset.size = textSize;
  $("theme").setAttribute(
    "aria-label",
    night ? "Switch to day mode" : "Switch to night mode",
  );
  $("theme").replaceChildren(icon(night ? "sun" : "theme", 20));
  $("size").title = "Text size · " + textSize;
}
function initializeShelf(prefs) {
  ({ lastRead, progress = {} } = JSON.parse(prefs.locations || "{}"));
  pins = new Set(JSON.parse(prefs.pins || "[]"));
  mastered = new Set(JSON.parse(prefs.mastered || "[]"));
  gloss = prefs.gloss || (language.endsWith("Chinese") ? "zh" : "en");
  textSize = prefs.size || "medium";
  night = prefs.tone
    ? prefs.tone === "night"
    : document.documentElement.dataset.coveTheme === "dark";
  updateLook();
  for (const name of [
    "All",
    "Classics",
    "Short stories",
    "Daily life",
    "Dialogue",
    "Bookmarked",
  ]) {
    const choice = button(
      name,
      () => {
        category = name;
        renderShelf();
      },
      "bare",
    );
    if (name === "Bookmarked") choice.prepend(icon("bookmark", 15));
    $("categories").append(choice);
  }
  for (const name of ["All levels", "Native", "N5", "N4", "N3", "N2"]) {
    $("levels").append(
      button(
        name,
        () => {
          level = name;
          closeLevels();
          renderShelf();
          $("filter").focus();
        },
        "bare",
      ),
    );
  }
  $("filter").onclick = () => {
    const open = $("levels").hidden;
    $("levels").hidden = !open;
    $("filter").setAttribute("aria-expanded", String(open));
  };
  document.addEventListener("pointerdown", (e) => {
    if (!$("filter").parentElement.contains(e.target)) closeLevels();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("levels").hidden) {
      closeLevels();
      $("filter").focus();
    }
    if (e.key === "Escape" && !$("chooser").hidden) $("close-chooser").click();
  });
  $("search").oninput = renderShelf;
  click("reset", resetFilters);
  click("home", async () => {
    resetFilters();
    await shelf();
  });
  click("start", () =>
    choosePassage(
      featured,
      progress[featured.id]?.done ? 0 : progress[featured.id]?.index || 0,
    ),
  );
  click("pin-feature", () => togglePin(featured));
  click("pin-reader", () => togglePin(passage));
  click("back", () => shelf(true));
  click("read-tab", () => shelf());
  click("theme", async () => {
    await savePref("tone", night ? "day" : "night");
    night = !night;
    updateLook();
  });
  click("size", async () => {
    const next = { small: "medium", medium: "large", large: "small" }[textSize];
    await savePref("size", next);
    textSize = next;
    updateLook();
  });
  click("review-tab", async () => {
    await leaveAudio();
    screen("practice");
    practiceHome();
  });
}
function resetFilters() {
  category = "All";
  level = "All levels";
  $("search").value = "";
  renderShelf();
}

function languageSwitch(render) {
  const group = element("div", "", "segments");
  group.setAttribute("aria-label", "Language of printed notes");
  for (const code of ["en", "zh"]) {
    const choice = button(code === "en" ? "EN" : "中文", async () => {
      await savePref("gloss", code);
      gloss = code;
      if (
        !$("reader").hidden &&
        ["English", "Simplified Chinese"].includes(language)
      ) {
        await changeLanguage(inChinese() ? "Simplified Chinese" : "English");
      }
      render();
    });
    choice.setAttribute("aria-pressed", String(code === gloss));
    group.append(choice);
  }
  return group;
}
function activityHeader(title) {
  const head = element("div", "", "between");
  head.append(element("h2", title), languageSwitch(practiceHome));
  return head;
}
function practiceHome() {
  const root = $("practice");
  root.replaceChildren(activityHeader("Vocabulary practice"));
  const stats = element(
    "p",
    mastered.size + " of " + course.length + " expressions learned",
    "hint",
  );
  root.append(stats);
  const all = [
    ["Mixed practice", course, "train"],
    ["Japanese classics", course.filter((x) => x.p.chapters), "43737"],
    ["Graded reading", course.filter((x) => !x.p.chapters), "garden"],
    ["Bookmarked titles", course.filter((x) => pins.has(x.p.id)), "shop"],
  ];
  if (records.has(lastRead))
    all.unshift([
      records.get(lastRead).title,
      course.filter((x) => x.p.id === lastRead),
      art(records.get(lastRead)).split("/")[1].split(".")[0],
    ]);
  const grid = element("div", "", "packs");
  for (const [label, rows, key] of all) {
    const todo = rows.filter((r) => !mastered.has(r.id));
    const tile = button(
      "",
      () => drill(shuffled(todo.length ? todo : rows).slice(0, 10)),
      "pack",
    );
    const img = element("img");
    img.src = "art/" + key + ".webp";
    img.alt = "";
    const copy = element("span");
    copy.append(
      element("strong", label),
      element(
        "span",
        !rows.length
          ? "Bookmark a title to build this deck"
          : todo.length
            ? todo.length + " left · Up to 10 per round"
            : "All learned · Review again",
        "meta",
      ),
    );
    tile.append(img, copy, icon("arrow"));
    tile.disabled = !rows.length;
    grid.append(tile);
  }
  root.append(grid);
}
function drill(deck) {
  let index = 0,
    repeat = [];
  const root = $("practice");
  function card() {
    const exit = button("All decks", practiceHome, "bare");
    exit.prepend(icon("back"));
    const box = element("section", "", "paper flash");
    root.replaceChildren(exit, box);
    if (index === deck.length) {
      box.append(
        element("p", "Round complete", "eyebrow"),
        element(
          "h2",
          deck.length - repeat.length + " / " + deck.length + " learned",
        ),
      );
      if (repeat.length)
        box.append(
          button(
            "Try " + repeat.length + " again",
            () => drill(shuffled(repeat)),
            "primary",
          ),
        );
      box.append(button("Choose another deck", practiceHome));
      return;
    }
    const item = deck[index],
      { row, p } = item;
    const title = element(
      "p",
      p.title + "  ·  " + (index + 1) + " / " + deck.length,
      "eyebrow",
    );
    const word = element("h2", row[3]);
    word.lang = "ja";
    const line = element("p", row[0], "context");
    line.lang = "ja";
    const reveal = button(
      "Reveal answer",
      () => {
        const answers = element("div", "", "tools");
        for (const known of [false, true])
          answers.append(
            button(
              known ? "Got it" : "Again",
              async () => {
                const next = new Set(mastered);
                if (known) next.add(item.id);
                else next.delete(item.id);
                await savePref("mastered", JSON.stringify([...next]));
                mastered = next;
                if (!known) repeat.push(item);
                index++;
                card();
              },
              known ? "primary" : "",
            ),
          );
        word.after(
          element("p", row[4] + "  ·  " + glossFor(row), "definition"),
        );
        reveal.replaceWith(element("p", translation(row), "hint"), answers);
      },
      "primary",
    );
    box.append(title, word, line, reveal);
  }
  card();
}
function showQuiz() {
  const section = $("quiz");
  const quiz = passage.quiz;
  section.hidden = false;
  section.replaceChildren(
    element(
      "p",
      passage.chapters ? "Opening question" : "Reading check",
      "eyebrow",
    ),
    element("h3", textFor(quiz)),
  );
  const feedback = element("p", "", "hint");
  feedback.setAttribute("role", "status");
  const options = quiz[inChinese() ? 3 : 2];
  for (const i of shuffled([0, 1, 2])) {
    const option = button(
      options[i],
      () => {
        if (!i) {
          feedback.textContent = "Correct!";
          option.classList.add("correct");
          for (const choice of section.querySelectorAll("button"))
            choice.disabled = true;
          section.append(
            button(
              "Practice vocabulary",
              async () => {
                await leaveAudio();
                screen("practice");
                drill(
                  shuffled(course.filter((item) => item.p === passage)).slice(
                    0,
                    10,
                  ),
                );
              },
              "primary",
            ),
          );
        } else {
          option.classList.add("incorrect");
          option.disabled = true;
          feedback.textContent = "Try another answer.";
        }
      },
      "option",
    );
    section.append(option);
  }
  section.append(feedback);
  section.scrollIntoView({ block: "nearest" });
}
