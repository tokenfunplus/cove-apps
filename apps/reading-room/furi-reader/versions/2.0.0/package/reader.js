"use strict";

const $ = (id) => document.getElementById(id);
function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function japanese(text, className = "") {
  const node = element("span", text, "jp " + className);
  node.lang = "ja";
  return node;
}

const migration = [
  [
    {
      sql: "CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)",
    },
    {
      sql: "CREATE TABLE notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, passage TEXT NOT NULL, position INTEGER NOT NULL, sentence TEXT NOT NULL, language TEXT NOT NULL, meaning TEXT NOT NULL, body TEXT NOT NULL, revision INTEGER NOT NULL, updated INTEGER NOT NULL, UNIQUE(passage,position,language))",
    },
  ],
];
let passage = passages[0],
  lines = [],
  position = 0;
let language = "",
  readings = true,
  busy = false,
  generating = false,
  cancelled = false;
let ready = false,
  count = 0,
  page = 0;
let picker,
  managedSpeech = false,
  speed = "0.8",
  audioTarget,
  audioState = "idle",
  audioError = "",
  audioRequest = false;
const pageSize = 8;
const drafts = new Map();
let current;

let notice;
function message(text = "", error = false) {
  clearTimeout(notice);
  if (text && !text.includes("Waiting for"))
    notice = setTimeout(() => message(), error ? 9000 : 3200);
  $("status").textContent = text;
  $("status").dataset.error = String(error);
}
function key() {
  return JSON.stringify([passage.text, position, language]);
}
function reference(sentence, meaning) {
  return meaning ? sentence + "\n\n" + meaning : sentence;
}
function savePref(name, value) {
  return cove.sql.execute(
    "INSERT INTO preferences(name,value) VALUES(?,?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",
    [name, value],
  );
}
function setLanguageControls() {
  const preset = languages.includes(language);
  picker.set(preset ? language : "Another language…");
  $("custom-label").hidden = $("custom-language").hidden = preset;
  if (!preset) $("custom-language").value = language;
}

function controls() {
  $("cancel").hidden = !generating;
  $("question").disabled = current?.turns.length >= 8;
  renderAudio();
  updatePaging();
  $("previous").disabled = page === 0;
  $("next").disabled = (page + 1) * pageSize >= count;
  $("bookmark").disabled = !language || (!!current?.id && !current.dirty);
  $("bookmark").textContent = current?.id
    ? current.dirty
      ? "Save changes"
      : "Saved in notebook"
    : "Save sentence";
  $("bookmark").prepend(
    icon(current?.id && !current.dirty ? "check" : "note", 16),
  );
  $("save-guide").disabled = $("bookmark").disabled;
  $("save-guide").textContent = $("bookmark").textContent;
  $("explain").disabled = !language;
  $("ask").disabled = !$("question").value.trim() || current?.turns.length >= 8;
  $("cancel").disabled = cancelled;
}
async function run(action, ai = false) {
  if (busy || audioRequest || !ready) return;
  busy = true;
  generating = ai;
  cancelled = false;
  const disabled = !ai
    ? []
    : [...document.querySelectorAll("button, select, input, textarea")].filter(
        (node) =>
          !node.disabled &&
          node.id !== "cancel" &&
          !node.classList.contains("audio-control"),
      );
  for (const node of disabled) node.disabled = true;
  $("cancel").hidden = !ai;
  $("cancel").disabled = false;
  message(ai ? "Waiting for your Cove model…" : "");
  try {
    await action();
  } catch (error) {
    const stopped =
      ai && (cancelled || /cancelled|canceled/i.test(error.message ?? ""));
    message(
      stopped
        ? "Tutor request cancelled."
        : error.message ||
            "The operation could not finish. Reopen the app and try again.",
      !stopped,
    );
  } finally {
    for (const node of disabled) if (node.isConnected) node.disabled = false;
    busy = generating = cancelled = false;
    controls();
  }
}
function click(id, action, ai = false) {
  $(id).onclick = () => run(action, ai);
}
function button(text, action, className) {
  const node = element("button", text, className);
  node.type = "button";
  node.onclick = () => run(action);
  return node;
}
async function loadCurrent(row) {
  if (!row && drafts.has(key())) {
    current = drafts.get(key());
    return;
  }
  if (!row && language)
    [row] = await cove.sql.query(
      "SELECT id,body,meaning,revision FROM notes WHERE passage=? AND position=? AND language=?",
      [passage.text, position, language],
    );
  current = row
    ? {
        ...JSON.parse(row.body),
        id: row.id,
        meaning: row.meaning,
        revision: row.revision,
        dirty: false,
      }
    : { guide: null, turns: [], id: null, dirty: false };
  drafts.set(key(), current);
}
function dirty() {
  current.dirty = true;
  if (!busy) controls();
}

let folio,
  vertical = false;
const compact = matchMedia("(max-width: 830px)");
function notesSheet() {
  if (!compact.matches || $("sheet").open) return;
  $("sheet").append($("guide"));
  $("sheet").showModal();
  $("guide").scrollTop = 0;
  $("close-sheet").focus({ preventScroll: true });
}
function restoreAside() {
  $("sheet").after($("guide"));
  $("lines")
    .querySelector('[aria-pressed="true"]')
    ?.focus({ preventScroll: true });
}
$("sheet").onclose = restoreAside;
$("sheet").oncancel = (e) => {
  if (busy || audioRequest) e.preventDefault();
};
$("sheet").onclick = (e) => {
  if (e.target === $("sheet") && !busy && !audioRequest) $("sheet").close();
};
$("close-sheet").onclick = () => {
  $("sheet").close();
};
compact.addEventListener("change", () => {
  if (!compact.matches) $("sheet").close();
});
function isVertical() {
  return vertical && !!passage.chapters;
}
function alignColumn() {
  if (isVertical()) {
    const parent = $("lines"),
      col = parent.querySelector('[aria-pressed="true"]');
    const box = col.getBoundingClientRect(),
      bounds = parent.getBoundingClientRect();
    if (box.left < bounds.left || box.right > bounds.right)
      parent.scrollLeft += box.right - bounds.right;
  }
}
click("vertical", async () => {
  await savePref("vertical", vertical ? "off" : "on");
  vertical = !vertical;
  renderReading();
});
const sourceRuby =
  /[｜]([^《｜]+)《([^》]+)》|([\p{Script=Han}々〆ヶ]+)《([^》]+)》/gu;
function displayLine(raw, withRuby) {
  const line = japanese("");
  if (!withRuby || !passage.chapters || !raw.includes("《")) {
    line.textContent = passage.chapters ? plainText(raw) : raw;
    return line;
  }
  // The source's reading has priority over the general dictionary font.
  let start = 0;
  for (const m of raw.matchAll(sourceRuby)) {
    line.append(plainText(raw.slice(start, m.index)));
    const ruby = element("ruby", m[1] || m[3]);
    ruby.append(element("rt", m[2] || m[4]));
    line.append(ruby);
    start = m.index + m[0].length;
  }
  line.append(plainText(raw.slice(start)));
  return line;
}
function updatePaging() {
  if (!folio) return;
  const index = pageAt(folio, position);
  $("prev-line").disabled = position === 0;
  $("next-line").disabled = position === lines.length - 1;
  $("prev-page").disabled = index === 0;
  $("next-page").disabled = index === folio.pages.length - 1;
  $("prev-line").title = "Previous sentence";
  $("next-line").title = "Next sentence";
}
async function selectLine(index, move = false, study = false) {
  if (index < 0 || index >= lines.length) return;
  await leaveAudio();
  const changePage = pageAt(folio, position) !== pageAt(folio, index);
  position = index;
  await loadCurrent();
  closeFind();
  $("contents").hidden = true;
  $("toc").setAttribute("aria-expanded", "false");
  if (changePage) $("quiz").hidden = true;
  renderReading();
  const active = $("lines").querySelector('[aria-pressed="true"]');
  if (move || changePage)
    active.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (!$("sheet").open) active.focus({ preventScroll: true });
  if (study) notesSheet();
  await savePlace();
}
function renderReading() {
  const isBook = !!passage.chapters;
  const index = pageAt(folio, position);
  const { chapter, start } = folio.pages[index];
  const end = folio.pages[index + 1]?.start || lines.length;
  $("vertical").hidden = !isBook;
  $("vertical").setAttribute("aria-pressed", String(isVertical()));
  $("lines").classList.toggle("vertical", isVertical());
  $("furigana").title = isVertical()
    ? "Show original readings from the edition"
    : "Reading hints above Japanese words";
  $("selected-text").replaceChildren(
    displayLine(folio.raw[position], readings),
  );
  $("title").textContent =
    passage.title + (isBook ? "   ·   " + passage.author : "");
  $("genre").textContent = isBook
    ? "Japanese classic"
    : passage.genre + (passage.level ? "  ·  " + passage.level : "");
  $("subtitle").textContent = passage.subtitle || "";
  $("illustration").src = art(passage);
  $("pin-reader").hidden = !passage.id;
  if (passage.id) pinState($("pin-reader"), passage);
  $("position").textContent =
    (position + 1).toLocaleString("en-US") +
    " / " +
    lines.length.toLocaleString("en-US");
  $("chapter-bar").hidden = folio.pages.length === 1;
  $("folio-count").textContent = index + 1 + " / " + folio.pages.length;
  $("toc").replaceChildren(
    icon("list"),
    element("span", folio.contents[chapter]?.heading || "Pages"),
  );
  $("page-number").max = folio.pages.length;
  $("page-number").value = index + 1;
  $("chapters").replaceChildren(
    ...folio.contents.map((ch, i) => {
      const choice = button(ch.heading, () => selectLine(ch.start, true));
      choice.setAttribute("aria-pressed", String(chapter === i));
      return choice;
    }),
  );
  document.documentElement.dataset.readings = readings ? "on" : "off";
  $("furigana").setAttribute("aria-pressed", String(readings));
  const rows = [];
  for (let i = start; i < end; i++) {
    const line = button("", () => selectLine(i, false, true), "sentence");
    line.setAttribute("aria-pressed", String(i === position));
    const number = element(
      "span",
      String(i + 1).padStart(2, "0"),
      "line-number",
    );
    number.setAttribute("aria-hidden", "true");
    line.append(number, displayLine(folio.raw[i], readings));
    rows.push(line);
  }
  $("lines").replaceChildren(...rows);
  alignColumn();
  $("page-end").hidden = !passage.id && folio.pages.length === 1;
  $("read-check").hidden = !passage.quiz;
  $("read-check").replaceChildren(
    icon("check"),
    isBook ? "Opening quiz" : "Reading check",
  );
  $("advance").dataset.end = "no";
  $("advance").replaceChildren(
    index < folio.pages.length - 1
      ? "Next page"
      : passage.id
        ? "Finish reading"
        : "Back to library",
    icon("arrow"),
  );
  $("credits").replaceChildren();
  if (isBook) {
    const source = disclosure("Edition & credits", "source-credits");
    source.body.append(
      element("p", passage.subtitle + "　" + passage.author),
      element("p", passage.source),
      element("p", passage.credits, "prose"),
    );
    $("credits").append(source.root);
  }
  renderGuide();
  $("guide").scrollTop = 0;
}
function renderNotes() {
  const target = $("prestudy"),
    row = passage.lines?.[position];
  target.replaceChildren();
  if (!passage.lines) return;
  const caption = element("div", "", "between");
  caption.append(
    element("span", row ? "Meaning" : "Reading notes", "eyebrow"),
    languageSwitch(() => {
      renderNotes();
      if (!$("quiz").hidden) showQuiz();
    }),
  );
  target.append(caption);
  if (row) {
    const pair = element("div", "", "phrase");
    const word = element("strong", row[3]);
    word.lang = "ja";
    pair.append(
      word,
      element("span", row[4], "kana"),
      element("span", glossFor(row), "gloss"),
    );
    target.append(element("p", translation(row), "meaning"), pair);
  } else {
    const words = new Map();
    const addReadings = (raw) => {
      for (const m of raw.matchAll(sourceRuby)) {
        words.set(m[1] || m[3], m[2] || m[4]);
        if (words.size >= 8) break;
      }
    };
    addReadings(folio.raw[position]);
    const local = words.size > 0;
    if (!local) {
      const n = pageAt(folio, position);
      const stop = folio.pages[n + 1]?.start || lines.length;
      for (let j = folio.pages[n].start; j < stop && words.size < 6; j++)
        addReadings(folio.raw[j]);
    }
    if (words.size) {
      caption.firstChild.textContent = local
        ? "Original readings"
        : "Readings on this page";
      caption.lastChild.remove();
      const entry = element("div", "", "originals");
      entry.lang = "ja";
      for (const [word, kana] of words) {
        const term = element("span", word);
        term.append(element("small", kana));
        entry.append(term);
      }
      target.append(entry);
    } else {
      const excerpt = element("p", lines[position], "echo");
      excerpt.lang = "ja";
      target.append(excerpt);
    }
    target.append(
      element(
        "p",
        "Ask the tutor for a translation or a grammar note about the selected line.",
        "hint",
      ),
    );
  }
  if (position < passage.lines.length) {
    const tip = disclosure("Grammar  ·  " + passage.tip[0], "note-grammar");
    tip.body.append(element("p", passage.tip[inChinese() ? 2 : 1], "prose"));
    target.append(tip.root);
  }
  if (passage.chapters && !position)
    target.append(element("p", textFor(passage.intro), "hint"));
}
function editorNote() {
  if (passage.id !== "classic-1") return null;
  const row = editorNotes[language]?.[position];
  return row
    ? Object.fromEntries(fields.map(([field], index) => [field, row[index]]))
    : null;
}

function renderGuide() {
  const guide = current.guide;
  renderNotes();
  $("editor-guide").hidden = !!guide || !editorNote();
  $("save-guide").hidden = !guide;
  $("model-help").hidden = !!guide;
  $("explain").textContent = guide
    ? "Generate a new guide"
    : "Explain sentence";
  $("lesson").replaceChildren();
  if (guide) {
    $("lesson").append(
      element(
        "p",
        current.origin === "editor" ? "Editor’s guide" : "Model guide",
        "guide-origin",
      ),
    );
    if (current.review)
      $("lesson").append(element("p", current.review, "hint"));
    if (guide.raw !== undefined) {
      const section = element("section", "");
      section.append(
        element("h4", "Tutor response"),
        element("p", guide.raw, "prose"),
      );
      $("lesson").append(section);
    } else {
      for (const [key, title] of [
        ["meaning", "Meaning"],
        ["usage", "Usage"],
        ["example", "Example"],
      ]) {
        const section = element("section", "");
        section.append(element("h4", title));
        if (key === "example") {
          section.append(
            japanese(guide.example),
            element("p", guide.translation, "prose"),
          );
          if (
            (managedSpeech || cove.supports("speech.speak")) &&
            guide.example
          ) {
            const exampleAudio = element(
              "button",
              "Listen to example",
              "audio-control",
            );
            exampleAudio.id = "listen-example";
            exampleAudio.type = "button";
            exampleAudio.onclick = () =>
              playOrStop("listen-example", guide.example);
            section.append(exampleAudio);
          }
        } else section.append(element("p", guide[key], "prose"));
        $("lesson").append(section);
      }
    }
    const referenceGuide = editorNote();
    if (referenceGuide && current.origin !== "editor") {
      const comparison = disclosure(
        "Compare with the editor’s guide",
        "guide-comparison",
      );
      comparison.body.append(
        element("p", referenceGuide.meaning, "prose"),
        element("p", referenceGuide.usage, "prose"),
        japanese(referenceGuide.example),
        element("p", referenceGuide.translation, "prose"),
      );
      $("lesson").append(comparison.root);
    }
    const editor = disclosure("Edit guide", "guide-editor", () => {
      if (current.guide === guide && current.dirty) {
        renderGuide();
        $("guide-editor")?.previousElementSibling?.focus({
          preventScroll: true,
        });
      }
    });
    const editFields =
      guide.raw !== undefined ? [["raw", "Tutor response", 4500]] : fields;
    for (const [key, title, limit] of editFields) {
      const input = document.createElement("textarea");
      input.id = "edit-" + key;
      input.value = guide[key];
      input.maxLength = limit;
      input.rows = 2;
      if (key === "example") input.lang = "ja";
      const label = element("label", title);
      label.htmlFor = input.id;
      input.oninput = () => {
        guide[key] = input.value;
        dirty();
      };
      editor.body.append(label, input);
    }
    $("lesson").append(editor.root);
  }
  $("follow").hidden = !guide;
  $("thread").replaceChildren(
    ...current.turns.map((turn) => {
      const block = element("div", "", "turn");
      block.append(
        element("strong", "You"),
        element("p", turn.question),
        element("strong", "Tutor"),
        element("p", turn.answer),
      );
      return block;
    }),
  );
  $("suggestion").textContent = guide?.question || "";
  $("suggestion").hidden = !guide?.question || current.turns.length >= 8;
  $("quick-questions").hidden = current.turns.length >= 8;
  $("question").value = current.pending || "";
  $("question").disabled = current.turns.length >= 8;
  $("question").placeholder =
    current.turns.length >= 8
      ? "This note has eight follow-ups."
      : "Ask about a word, a reading or a grammar point";
  controls();
}

async function choosePassage(next, index = 0, row) {
  await leaveAudio();
  if (!$("library").hidden) scrollYBeforeRead = window.scrollY;
  passage = next;
  folio = paginate(next);
  lines = folio.clean;
  position = Math.min(Math.max(0, index), lines.length - 1);
  await loadCurrent(row);
  screen("reader");
  closeFind();
  $("term").value = "";
  $("contents").hidden = $("quiz").hidden = true;
  $("toc").setAttribute("aria-expanded", "false");
  setLanguageControls();
  renderReading();
  if (position && position !== folio.pages[pageAt(folio, position)].start) {
    $("lines")
      .querySelector('[aria-pressed="true"]')
      .scrollIntoView({ block: "nearest" });
  }
  await savePlace();
}
async function updateCount() {
  const [row] = await cove.sql.query("SELECT COUNT(*) AS total FROM notes");
  count = row.total;
  $("count").textContent = count ? String(count) : "";
}
async function saveNote() {
  const body = JSON.stringify({
    guide: current.guide,
    turns: current.turns,
    origin: current.origin,
    review: current.review,
  });
  const meaning = meaningForNote();
  if (current.id) {
    const saved = await cove.sql.execute(
      "UPDATE notes SET meaning=?,body=?,revision=revision+1,updated=? WHERE id=? AND revision=?",
      [meaning, body, Date.now(), current.id, current.revision],
    );
    if (!saved.changes)
      throw new Error(
        "This note changed in another window. Reopen it from the notebook before editing.",
      );
    current.revision++;
  } else {
    const saved = await cove.sql.execute(
      "INSERT INTO notes(title,passage,position,sentence,language,meaning,body,revision,updated) VALUES(?,?,?,?,?,?,?,1,?) ON CONFLICT(passage,position,language) DO NOTHING",
      [
        passage.title,
        passage.text,
        position,
        lines[position],
        language,
        meaning,
        body,
        Date.now(),
      ],
    );
    if (!saved.changes)
      throw new Error(
        "This sentence is already saved. Open its notebook entry to continue.",
      );
    current.id = saved.lastInsertId;
    current.revision = 1;
  }
  current.meaning = meaning;
  current.dirty = false;
  await updateCount();
  message("Saved to your notebook.");
}
async function notebook() {
  await leaveAudio();
  await updateCount();
  page = Math.min(page, Math.max(0, Math.ceil(count / pageSize) - 1));
  const rows = await cove.sql.query(
    "SELECT id,title,sentence,meaning,language,revision FROM notes ORDER BY updated DESC,id DESC LIMIT ? OFFSET ?",
    [pageSize, page * pageSize],
  );
  $("saved").replaceChildren(
    ...rows.map((row) => {
      const item = element("div", "", "saved-row");
      const open = button(
        "",
        async () => {
          const [record] = await cove.sql.query(
            "SELECT * FROM notes WHERE id=?",
            [row.id],
          );
          if (!record)
            throw new Error("This note was removed. Reopen the notebook.");
          language = record.language;
          if (language === "English" || language === "Simplified Chinese")
            gloss = language === "English" ? "en" : "zh";
          const original = passages.find(
            (sample) => sample.text === record.passage,
          ) || {
            title: record.title,
            text: record.passage,
            genre: "Personal passage",
          };
          const cached = drafts.get(
            JSON.stringify([record.passage, record.position, record.language]),
          );
          await choosePassage(
            original,
            record.position,
            cached?.dirty && cached.revision === record.revision
              ? undefined
              : record,
          );
        },
        "saved-open",
      );
      open.append(
        japanese(row.sentence, "saved-title"),
        element("span", row.meaning, "saved-meaning"),
        element("span", row.title + " · " + row.language, "meta"),
      );
      item.append(open);
      if (cove.supports("ui.confirm"))
        item.append(
          button(
            "Remove",
            async () => {
              if (
                !(
                  await cove.ui.confirm({
                    title: "Remove saved sentence?",
                    message:
                      "This will remove the sentence and its saved study guide from this notebook.",
                  })
                ).confirmed
              )
                return;
              const deleted = await cove.sql.execute(
                "DELETE FROM notes WHERE id=? AND revision=?",
                [row.id, row.revision],
              );
              if (!deleted.changes)
                throw new Error(
                  "This note changed. Reopen the notebook before removing it.",
                );
              for (const [id, draft] of drafts)
                if (draft.id === row.id) drafts.delete(id);
              if (current?.id === row.id) await loadCurrent();
              await notebook();
              message("Sentence removed.");
            },
            "quiet",
          ),
        );
      return item;
    }),
  );
  $("book-hint").textContent = count
    ? "Open a saved sentence to resume studying."
    : "Save a sentence from the reader to start your notebook.";
  $("page").textContent = page + 1 + " / " + Math.ceil(count / pageSize);
  $("pager").hidden = count <= pageSize;
  screen("notebook");
}
async function contextItems() {
  const rows = await cove.sql.query(
    "SELECT title,sentence,language,meaning FROM notes ORDER BY updated DESC,id DESC LIMIT 16",
  );
  const items = [],
    encoder = new TextEncoder();
  for (const row of rows) {
    const item = {
      label: Array.from(row.sentence).slice(0, 48).join(""),
      detail: row.title + " · " + row.language,
      content: reference(row.sentence, row.meaning),
    };
    if (
      encoder.encode(JSON.stringify({ items: [...items, item] })).length >
      60 * 1024
    )
      break;
    items.push(item);
  }
  return { items };
}

function renderAudio() {
  for (const id of ["listen", "listen-example"]) {
    const node = $(id);
    if (!node) continue;
    const active = audioTarget === id;
    const state = active ? audioState : "idle";
    node.dataset.audio = state;
    const reading = state === "preparing" || state === "playing";
    node.disabled = audioRequest || (busy && !reading);
    node.setAttribute("aria-live", "polite");
    node.setAttribute("aria-pressed", String(reading));
    node.title =
      state === "failed"
        ? audioError
        : managedSpeech
          ? "Cove local speech · Supertonic 3"
          : "Mac system voice";
    node.textContent =
      {
        pending: "Starting…",
        preparing: "Preparing audio · Stop",
        playing: "Reading · Stop",
        stopping: "Stopping…",
        failed: "Retry reading",
        replay: "Replay",
      }[state] || (id === "listen" ? "Listen" : "Listen to example");
    node.prepend(icon(reading ? "stop" : "sound", 16));
  }
}

async function leaveAudio() {
  if (!audioTarget) return;
  if (["pending", "preparing", "playing", "replay"].includes(audioState))
    await cove.speech.stop();
  audioTarget = undefined;
  audioState = "idle";
  renderAudio();
}

async function playOrStop(id, text) {
  const reading = audioState === "preparing" || audioState === "playing";
  const stopOnly = audioTarget === id && reading;
  if (!ready || audioRequest || (busy && !stopOnly)) return;
  audioRequest = true;
  try {
    if (reading || audioState === "replay") {
      audioState = "stopping";
      renderAudio();
      await cove.speech.stop();
    }
    if (stopOnly) {
      audioState = "idle";
      audioTarget = undefined;
      return;
    }
    audioTarget = id;
    audioState = "pending";
    if (audioError && $("status").textContent === audioError) message();
    audioError = "";
    renderAudio();
    const tracked = cove.ui.getContext().speechPlayback !== undefined;
    const rate = Number(speed);
    const accepted = managedSpeech
      ? (await cove.speech.read({ text, rate, controls: "app" })).accepted
      : (
          await cove.speech.speak({
            text,
            language: "ja-JP",
            rate,
            ...(tracked ? { controls: "app" } : {}),
          })
        ).started;
    if (audioTarget !== id) return;
    const { speechPlayback, speechError } = cove.ui.getContext();
    audioState = !accepted ? "idle" : tracked ? speechPlayback : "replay";
    if (audioState === "failed") showAudioError(speechError);
    if (audioState === "idle") audioTarget = undefined;
  } catch (error) {
    audioTarget = id;
    audioState = "failed";
    showAudioError(error.message);
  } finally {
    audioRequest = false;
    renderAudio();
  }
}
function showAudioError(error) {
  audioError = error || "Reading was interrupted. Try again.";
  message(audioError, true);
}
async function explain() {
  if (current.guide && cove.supports("ui.confirm")) {
    const { confirmed } = await cove.ui.confirm({
      title: "Generate a new guide?",
      message:
        "A new explanation will replace this working guide and its follow-ups. Your notebook changes only when you save.",
    });
    if (!confirmed || cancelled) {
      message("Kept the current guide.");
      return;
    }
  }
  if (audioTarget === "listen-example") await leaveAudio();
  const value = await cove.ai.generate(
    studyPrompt(lines, position, language, editorNote()),
  );
  if (cancelled) {
    message("Tutor request cancelled.");
    return;
  }
  const result = reviewGuide(
    readGuide(value),
    lines[position],
    language,
    editorNote(),
  );
  current.guide = result.guide;
  current.review = result.review;
  current.origin = "model";
  current.turns = [];
  current.pending = "";
  dirty();
  renderGuide();
  message("Guide ready. Review it before saving.");
}
async function followUp(preset) {
  const question = preset || $("question").value.trim();
  if (!question || current.turns.length >= 8) return;
  const prompt = followPrompt(lines, position, language, current, question);
  if (new TextEncoder().encode(prompt).length > 32 * 1024)
    throw new Error(
      "This guide is too long for another model request. Shorten the guide in Edit guide.",
    );
  const answer = cleanResponse(await cove.ai.generate(prompt));
  if (cancelled) {
    message("Tutor request cancelled.");
    return;
  }
  if (answer.length > 4500)
    throw new Error(
      "This reply is too long for a study note. Ask a narrower question. The result is available in Cove's app settings.",
    );
  current.turns.push({ question, answer });
  current.pending = "";
  dirty();
  renderGuide();
  message("Follow-up added. Save the sentence to keep it.");
}
async function changeLanguage(value) {
  if (audioTarget === "listen-example") await leaveAudio();
  language = value.trim();
  await loadCurrent();
  if (language) await savePref("language", language);
  if (language === "English" || language === "Simplified Chinese") {
    gloss = language === "English" ? "en" : "zh";
    await savePref("gloss", gloss);
  }
  setLanguageControls();
  renderGuide();
}

async function boot() {
  await cove.ready;
  managedSpeech = cove.supports("speech.read");
  await cove.sql.migrate(migration);
  const prefs = Object.fromEntries(
    (await cove.sql.query("SELECT name,value FROM preferences")).map((row) => [
      row.name,
      row.value,
    ]),
  );
  language = prefs.language || defaultLanguage(navigator.language);
  readings = prefs.readings !== "off";
  speed = prefs.speed === "1" ? "1" : "0.8";
  for (const node of $("speed").children) {
    node.setAttribute("aria-pressed", String(node.dataset.rate === speed));
    node.onclick = () =>
      run(async () => {
        await savePref("speed", node.dataset.rate);
        speed = node.dataset.rate;
        for (const option of $("speed").children)
          option.setAttribute("aria-pressed", String(option === node));
      });
  }
  picker = languagePicker(
    $("language"),
    $("language-options"),
    [...languages, "Another language…"],
    (name) =>
      run(() => changeLanguage(name === "Another language…" ? "" : name)).then(
        () => {
          if (name === "Another language…") $("custom-language").focus();
        },
      ),
  );
  cove.ui.onContextChange(({ speechPlayback, speechError }) => {
    if (!audioTarget || !speechPlayback) return;
    if (speechPlayback === "preparing" || speechPlayback === "playing") {
      audioState = speechPlayback;
    } else if (audioState === "preparing" || audioState === "playing") {
      audioState = speechPlayback;
      if (speechPlayback === "idle") audioTarget = undefined;
      if (speechPlayback === "failed") showAudioError(speechError);
    }
    renderAudio();
  });
  vertical = prefs.vertical === "on";
  initializeShelf(prefs);
  cove.actions.register("reader.notebook", contextItems);
  $("listen").hidden = $("speed").hidden =
    !managedSpeech && !cove.supports("speech.speak");
  for (const [id, method] of [
    ["import", "files.open"],
    ["export", "files.save"],
    ["share", "chat.addToDraft"],
  ])
    $(id).hidden = !cove.supports(method);
  await updateCount();
  screen("library");
  renderLibrary();
  ready = true;
  message();
}

click("choose", () => {
  $("chooser").hidden = !$("chooser").hidden;
  $("choose").setAttribute("aria-expanded", String(!$("chooser").hidden));
  if (!$("chooser").hidden) requestAnimationFrame(() => $("source").focus());
});
let results = [],
  firstHit = 0;
const batch = 6;
function closeFind() {
  $("in-book").hidden = true;
  $("search-book").setAttribute("aria-expanded", "false");
}
function renderHits() {
  const term = $("term").value.trim();
  const end = Math.min(results.length, firstHit + batch);
  $("matches").textContent = !term
    ? ""
    : !results.length
      ? "No matches"
      : firstHit + 1 + "–" + end + " of " + results.length;
  $("prev-hit").hidden = $("next-hit").hidden = results.length <= batch;
  $("prev-hit").disabled = firstHit === 0;
  $("next-hit").disabled = end >= results.length;
  $("hits").replaceChildren(
    ...results.slice(firstHit, end).map((i) => {
      const hit = button("", () => selectLine(i, true), "bare");
      const start = lines[i].indexOf(term);
      const sample = element("span", "");
      sample.lang = "ja";
      sample.append(
        lines[i].slice(Math.max(start - 16, 0), start),
        element("mark", term),
        lines[i].slice(start + term.length, start + term.length + 18),
      );
      hit.append(
        element("span", "p. " + (pageAt(folio, i) + 1), "meta"),
        sample,
      );
      return hit;
    }),
  );
}
function findText() {
  const term = $("term").value.trim();
  results = [];
  if (term)
    lines.forEach((line, i) => {
      if (line.includes(term)) results.push(i);
    });
  firstHit = 0;
  renderHits();
}
$("term").oninput = findText;
$("term").onkeydown = (e) => {
  if (e.key === "Enter" && results.length)
    run(() => selectLine(results[firstHit], true));
  if (e.key === "Escape") closeFind();
};
click("prev-hit", () => {
  firstHit -= batch;
  renderHits();
});
click("next-hit", () => {
  firstHit += batch;
  renderHits();
});
click("search-book", () => {
  if (!$("in-book").hidden) return closeFind();
  $("contents").hidden = true;
  $("toc").setAttribute("aria-expanded", "false");
  $("in-book").hidden = false;
  $("search-book").setAttribute("aria-expanded", "true");
  findText();
  $("term").focus();
});
click("toc", () => {
  closeFind();
  $("contents").hidden = !$("contents").hidden;
  $("toc").setAttribute("aria-expanded", String(!$("contents").hidden));
  if (!$("contents").hidden)
    requestAnimationFrame(() => $("page-number").focus());
});
click("goto-page", () => {
  const page = folio.pages[Number($("page-number").value) - 1];
  if (!page)
    throw new Error("Choose a page from 1 to " + folio.pages.length + ".");
  return selectLine(page.start, true);
});
$("page-number").onkeydown = (e) => {
  if (e.key === "Enter") $("goto-page").click();
};
click("prev-line", () => selectLine(position - 1, true));
click("next-line", () => selectLine(position + 1, true));
async function turnPage(offset) {
  const next = folio.pages[pageAt(folio, position) + offset];
  if (!next) return;
  await selectLine(next.start, true);
  $("chapter-bar").scrollIntoView({ block: "start" });
}
click("prev-page", () => turnPage(-1));
click("next-page", () => turnPage(1));
click("advance", async () => {
  if ($("advance").dataset.end === "yes") return shelf(true);
  if (pageAt(folio, position) + 1 < folio.pages.length) return turnPage(1);
  if (passage.id) {
    await savePlace(true);
    if ($("quiz").hidden) showQuiz();
    message("Finished reading " + passage.title + ".");
    $("advance").replaceChildren("Back to library", icon("arrow"));
    $("advance").dataset.end = "yes";
  } else return shelf(true);
});
click("read-check", () => {
  if ($("quiz").hidden) showQuiz();
  else $("quiz").hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (
    $("reader").hidden ||
    busy ||
    e.target.closest("textarea,input,[role=listbox]") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    run(() =>
      selectLine(
        position + ((e.key === "ArrowRight") !== isVertical() ? 1 : -1),
        true,
      ),
    );
  }
});
click("close-chooser", () => {
  $("chooser").hidden = true;
  $("choose").setAttribute("aria-expanded", "false");
});
click("use-text", async () => {
  const text = $("source").value.trim();
  if (
    !text ||
    !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
  )
    throw new Error("Enter a passage containing Japanese text.");
  await choosePassage({
    title: "Your passage",
    text,
    genre: "Personal passage",
  });
});
click("import", async () => {
  const file = await cove.files.open();
  if (!file) return;
  const text = file.text.replace(/^\uFEFF/u, "").trim();
  if (!text || text.length > 2400)
    throw new Error("Choose a nonempty text file of up to 2,400 characters.");
  $("source").value = text;
  message("Text imported. Review it, then choose Read this text.");
});
click("furigana", async () => {
  await savePref("readings", readings ? "off" : "on");
  readings = !readings;
  renderReading();
});
$("custom-language").onchange = () =>
  run(() => changeLanguage($("custom-language").value));
click("explain", explain, true);
click("ask", followUp, true);
click(
  "ask-example",
  () =>
    followUp(
      language.endsWith("Chinese")
        ? "请用原句中的表达另造一个简短的日语句子，并用中文翻译。"
        : "Give me another short Japanese example using this expression, with a translation in " +
            language +
            ".",
    ),
  true,
);
click(
  "ask-usage",
  () =>
    followUp(
      language.endsWith("Chinese")
        ? "请选出原句中的一个语法点，用简单的中文解释它是怎么用的。"
        : "Explain one grammar point in this sentence in simple " +
            language +
            ".",
    ),
  true,
);
$("question").oninput = () => {
  current.pending = $("question").value;
  controls();
};
$("suggestion").onclick = () => {
  $("question").value = current.pending = current.guide.question;
  controls();
  $("question").focus();
};
$("cancel").onclick = async () => {
  if (!generating || cancelled) return;
  cancelled = true;
  $("cancel").disabled = true;
  try {
    await cove.ai.cancel();
  } catch (error) {
    message(error.message, true);
  }
};
$("listen").onclick = () => playOrStop("listen", lines[position]);
click("bookmark", saveNote);
click("save-guide", saveNote);
click("editor-guide", () => {
  current.guide = editorNote();
  current.origin = "editor";
  dirty();
  renderGuide();
  message("Editor’s guide opened. You can ask the tutor a follow-up.");
});
click("book-tab", async () => {
  page = 0;
  await notebook();
});
click("previous", async () => {
  page--;
  await notebook();
});
click("next", async () => {
  page++;
  await notebook();
});
click("share", async () => {
  await cove.chat.addToDraft(reference(lines[position], meaningForNote()));
  message("Sentence added to your Chat draft.");
});
click("export", async () => {
  const text =
    "# " +
    passage.title +
    "\n\n" +
    noteText(lines[position], language, current) +
    (!current.guide && meaningForNote()
      ? "\n\nMeaning\n" + meaningForNote()
      : "");
  const result = await cove.files.save({ name: "furi-reader-note.md", text });
  message(
    result.downloaded ? "Study note download started." : "Export cancelled.",
  );
});
boot().catch((error) =>
  message(
    (error.message || "Reader could not start.") + " Reopen this app in Cove.",
    true,
  ),
);
