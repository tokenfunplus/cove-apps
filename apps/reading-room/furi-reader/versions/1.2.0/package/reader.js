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
  lines = sentences(passage.text),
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

function message(text = "", error = false) {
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
  renderAudio();
  $("previous").disabled = page === 0;
  $("next").disabled = (page + 1) * pageSize >= count;
  $("bookmark").disabled = !language || (!!current?.id && !current.dirty);
  $("bookmark").textContent = current?.id
    ? current.dirty
      ? "Save changes"
      : "Saved in notebook"
    : "Save sentence";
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
  const disabled = [
    ...document.querySelectorAll("button, select, input, textarea"),
  ].filter(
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
    for (const node of disabled) node.disabled = false;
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
      "SELECT id,body,revision FROM notes WHERE passage=? AND position=? AND language=?",
      [passage.text, position, language],
    );
  current = row
    ? {
        ...JSON.parse(row.body),
        id: row.id,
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

function renderReading() {
  $("title").textContent = passage.title;
  $("genre").textContent = passage.genre;
  for (const [i, row] of Array.from($("samples").children).entries())
    row.setAttribute("aria-pressed", String(passages[i] === passage));
  $("subtitle").textContent = passage.subtitle || "";
  $("illustration").hidden = passage !== passages[0];
  $("position").textContent =
    "Sentence " + (position + 1) + " / " + lines.length;
  document.documentElement.dataset.readings = readings ? "on" : "off";
  $("furigana").setAttribute("aria-pressed", String(readings));
  $("lines").replaceChildren(
    ...lines.map((text, index) => {
      const line = button(
        "",
        async () => {
          if (index === position) return;
          await leaveAudio();
          position = index;
          await loadCurrent();
          renderReading();
          $("lines").children[index].focus({ preventScroll: true });
        },
        "sentence",
      );
      line.setAttribute("aria-pressed", String(index === position));
      const number = element(
        "span",
        String(index + 1).padStart(2, "0"),
        "line-number",
      );
      number.setAttribute("aria-hidden", "true");
      line.append(number, japanese(text));
      return line;
    }),
  );
  renderGuide();
}
function editorNote() {
  if (passage !== passages[0]) return null;
  const row = editorNotes[language]?.[position];
  return row
    ? Object.fromEntries(fields.map(([field], index) => [field, row[index]]))
    : null;
}

function renderGuide() {
  const guide = current.guide,
    phrase = passage.phrases?.[position];
  $("prestudy").replaceChildren();
  if (phrase && !guide) {
    const pair = element("div", "", "phrase");
    const word = element("span", phrase[0], "plain-phrase");
    word.lang = "ja";
    const kana = element("span", phrase[1], "kana");
    kana.lang = "ja";
    pair.append(word, kana);
    $("prestudy").append(element("p", "Phrase to notice", "meta"), pair);
  }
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
          if ((managedSpeech || cove.supports("speech.speak")) && guide.example) {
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
  passage = next;
  lines = sentences(next.text);
  position = index;
  await loadCurrent(row);
  $("chooser").hidden = true;
  $("choose").setAttribute("aria-expanded", "false");
  $("reader").hidden = false;
  $("notebook").hidden = true;
  $("read-tab").setAttribute("aria-current", "page");
  $("book-tab").removeAttribute("aria-current");
  setLanguageControls();
  renderReading();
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
  const meaning = current.guide?.meaning || "";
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
  current.dirty = false;
  await updateCount();
  message("Saved to your notebook.");
}
async function notebook() {
  await leaveAudio();
  await updateCount();
  page = Math.min(page, Math.max(0, Math.ceil(count / pageSize) - 1));
  const rows = await cove.sql.query(
    "SELECT id,title,sentence,language,revision FROM notes ORDER BY updated DESC,id DESC LIMIT ? OFFSET ?",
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
              if (current.id === row.id) await loadCurrent();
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
  $("notebook").hidden = false;
  $("reader").hidden = true;
  $("read-tab").removeAttribute("aria-current");
  $("book-tab").setAttribute("aria-current", "page");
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
    node.title = state === "failed"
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
      ? (await cove.speech.read({text, rate, controls: "app"})).accepted
      : (await cove.speech.speak({
          text,
          language: "ja-JP",
          rate,
          ...(tracked ? {controls: "app"} : {}),
        })).started;
    if (audioTarget !== id) return;
    const {speechPlayback, speechError} = cove.ui.getContext();
    audioState = !accepted
      ? "idle"
      : tracked
        ? speechPlayback
        : "replay";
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
  for (const sample of passages) {
    const entry = button("", () => choosePassage(sample), "passage-option");
    const subtitle = element("span", sample.subtitle, "passage-subtitle");
    subtitle.lang = "ja";
    entry.append(element("strong", sample.title), subtitle);
    $("samples").append(entry);
  }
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
  await choosePassage(passage);
  ready = true;
  message();
}

click("choose", () => {
  $("chooser").hidden = !$("chooser").hidden;
  $("choose").setAttribute("aria-expanded", String(!$("chooser").hidden));
  if (!$("chooser").hidden)
    requestAnimationFrame(() =>
      (
        $("samples").querySelector('[aria-pressed="true"]') ||
        $("samples").firstElementChild
      ).focus({ preventScroll: true }),
    );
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
click("read-tab", () => {
  $("reader").hidden = false;
  $("notebook").hidden = true;
  $("read-tab").setAttribute("aria-current", "page");
  $("book-tab").removeAttribute("aria-current");
  renderReading();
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
  await cove.chat.addToDraft(
    reference(lines[position], current.guide?.meaning),
  );
  message("Sentence added to your Chat draft.");
});
click("export", async () => {
  const text =
    "# " +
    passage.title +
    "\n\n" +
    noteText(lines[position], language, current);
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
