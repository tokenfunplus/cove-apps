import {
  byId, status, bind, start, element, actionButton, required, generate,
  putEntry, getEntry, savedEntries, download, share, clip,
} from "./kit.js";
import {
  decodeClips, encodeClips, inTranscript, markdown, moveClips, timedText,
} from "./passages.js";
import { reviewDraft } from "./draft.js";
import { initReader, refreshHighlights, resetView, selectedPassage, renderMap } from "./reader.js";

import { initActions } from "./actions.js";
import { actionText, credit, encodeActions, noteSource, readActions, renameSpeaker, turns } from "./references.js";

import { attribution, addPassage, exampleClip, webClip } from "./web-clip.js";

const title = byId("title");
const transcript = byId("transcript");
const notes = byId("notes");
let current = null;
let clips = [];
let sources = [];
let previousText = "";
let dirty = false;
let intervals;
let labels = [];
const actions = initActions(changed, locate);

function changed(updated = true) {
  if (byId("status").dataset.error === "true") status();
  dirty = updated;
  renderDestinations();
  byId("example").hidden = dirty || !!current || !!transcript.value;
  byId("state").textContent = dirty ? "Unsaved changes" : current ? "Saved" : "New interview";
  byId("state").classList.toggle("dirty", dirty);
  byId("state").classList.toggle("saved", !dirty && !!current);
}

function record() {
  if (!title.value.trim()) throw new Error("Give the interview a title first.");
  if (!transcript.value.trim()) throw new Error("Add a transcript first.");
  return {
    title: title.value.trim(), transcript: transcript.value, notes: notes.value,
    quotes: encodeClips(transcript.value, clips),
    actions: encodeActions(transcript.value, actions.values()), intervals, sources,
  };
}

function reference(data) {
  return ["# " + data.title, data.notes, "## Transcript excerpt", clip(data.transcript, 1800)]
    .filter(Boolean).join("\n\n");
}

function locate(start, length) {
  resetView(clips, true, { start, end: start + length });
  byId("reader").querySelector(".hit")?.scrollIntoView({ block: "center" });
}

function renderClips() {
  const container = byId("quotes");
  container.replaceChildren();
  byId("total").textContent = String(clips.length).padStart(2, "0");
  if (!clips.length) {
    container.append(element("p", "Select a passage and choose Clip selection. Each quote links back to the exact words."));
  }
  for (const quote of clips) {
    const figure = element("figure");
    const exact = inTranscript(transcript.value, quote);
    const origin = exact && credit(labels, quote);
    figure.append(element("figcaption", origin || (exact ? "Transcript" : "Unlinked quote")),
      element("blockquote", quote.text));
    const tools = element("div", "", "tools");
    if (exact) {
      tools.append(actionButton("Locate", () => locate(quote.start, quote.text.length)));
      tools.append(actionButton("Add to Chat draft", () => {
        if (!title.value.trim()) throw new Error("Give the interview a title first.");
        if (!inTranscript(transcript.value, quote)) throw new Error("Select this passage again.");
        return share("# " + title.value.trim() + "\n\nTranscript excerpt:\n" + quote.text);
      }, "", "chat.addToDraft"));
    } else {
      tools.append(element("small", "Source changed", "stale"));
    }
    tools.append(actionButton("Remove", () => {
      clips = clips.filter(item => item !== quote);
      changed();
      renderClips();
    }, "remove"));
    figure.append(tools);
    container.append(figure);
  }
  refreshHighlights(clips);
}

const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
function count() {
  labels = turns(transcript.value);
  renderMap(labels, locate, editSpeaker);
  let words = 0;
  for (const item of segmenter.segment(transcript.value)) {
    if (item.isWordLike) words++;
  }
  byId("words").textContent = words ? words.toLocaleString("en-US") + (words === 1 ? " word" : " words") : "";
  transcript.closest(".paper").classList.toggle("empty", !transcript.value);
  byId("count").textContent = transcript.value.length.toLocaleString("en-US") + " / 24,000";
}

const speakerDialog = byId("speaker-dialog");
const speakerName = byId("speaker-name");
let originalName;
function editSpeaker(name) {
  originalName = name;
  const amount = labels.filter(turn => turn.kind === "speaker" && turn.name === name).length;
  byId("speaker-change").textContent = "Update " + amount + (amount === 1 ? " label" : " labels") +
    " in this transcript. Field notes and action wording stay as written.";
  speakerName.setCustomValidity("");
  speakerName.value = name;
  speakerDialog.showModal();
  speakerName.select();
}
speakerName.onkeydown = event => {
  if (event.key === "Enter" && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault();
    byId("rename-speaker").click();
  }
};
speakerName.oninput = () => speakerName.setCustomValidity("");
byId("rename-speaker").onclick = () => {
  const name = speakerName.value.trim();
  if (name === originalName) return speakerDialog.close();
  const anchors = [...clips, ...actions.values().map(item => item.source).filter(Boolean)];
  try {
    const {text, offsets} = renameSpeaker(transcript.value, originalName, name, anchors);
    required(text, "Transcript", transcript.maxLength);
    previousText = transcript.value = text;
    anchors.forEach((anchor, i) => { anchor.start = offsets[i]; });
  } catch (error) {
    speakerName.setCustomValidity(error.message);
    speakerName.reportValidity();
    return;
  }
  speakerDialog.close();
  count();
  showNotes(!notes.hidden);
  resetView(clips, true);
  renderClips();
  changed();
  status("Speaker renamed. Review existing notes before saving.");
};

function noteLine(line) {
  const bullet = line.startsWith("- ");
  const text = bullet ? line.slice(2) : line;
  const paragraph = element("p", text, bullet ? "bullet" : "");
  if (noteSource(transcript.value, text, labels)) {
    const link = actionButton("↗", () => {
      const match = noteSource(transcript.value, text, labels);
      if (!match) throw new Error("This note no longer has a unique match in the transcript.");
      locate(match.start, match.text.length);
    }, "jump");
    link.title = "Locate in transcript";
    link.setAttribute("aria-label", "Locate this note in the transcript");
    paragraph.append(link);
  }
  return paragraph;
}

function showNotes(editing = false) {
  actions.render();
  const view = byId("note-view");
  const edit = byId("edit-notes");
  edit.hidden = !notes.value.trim() && !editing;
  notes.hidden = !editing && !!notes.value.trim();
  view.hidden = !notes.hidden;
  edit.textContent = notes.hidden ? "Edit" : "Done";
  edit.setAttribute("aria-label", notes.hidden ? "Edit field notes" : "Finish editing field notes");
  if (view.hidden) return;
  view.replaceChildren();
  for (const line of notes.value.split("\n")) {
    if (!line.trim()) continue;
    if (/^(?:Key points|Open issues|Plans|Follow up)$/i.test(line)) {
      const tone = /^(Plans|Follow up)$/i.test(line) ? "plan" : /^Open issues$/i.test(line) ? "issue" : "";
      view.append(element("h3", line, tone));
    } else {
      view.append(noteLine(line));
    }
  }
}
byId("edit-notes").onclick = () => {
  showNotes(notes.hidden);
  if (!notes.hidden) notes.focus();
};

function load(saved = null, body = saved?.body ?? { title: "", transcript: "", notes: "" }) {
  const savedActions = readActions(body.transcript, body.actions);
  clips = decodeClips(body.transcript, body.quotes);
  intervals = body.intervals;
  sources = (body.sources || []).map(attribution);
  byId("web-sources").open = false;
  renderSources();
  current = saved;
  title.value = body.title;
  previousText = transcript.value = body.transcript;
  notes.value = body.notes;
  byId("draft-hint").hidden = true;
  count();
  actions.load(savedActions);
  showNotes();
  markCurrent();
  resetView(clips, !!body.transcript);
  byId("reader").scrollTop = 0;
  renderClips();
  changed(false);
  window.scrollTo(0, 0);
}

async function confirm(title, message) {
  return (await cove.ui.confirm({ title, message })).confirmed;
}

function mayLeave() {
  return !dirty || confirm("Discard unsaved changes?", "Save this interview first if you want to keep your changes.");
}

async function replaceSource(text, message, timing) {
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!normalized.trim()) throw new Error("No transcript text was shared.");
  required(normalized, "Transcript", transcript.maxLength);
  if ((transcript.value || notes.value || clips.length || actions.values().length) && !await confirm("Replace the transcript?",
    "This also clears the current notes, quotes and actions. The saved interview stays unchanged until you save.")) return false;
  previousText = transcript.value = normalized;
  notes.value = "";
  byId("draft-hint").hidden = true;
  intervals = timing;
  sources = [];
  renderSources();
  clips = [];
  count();
  actions.load();
  showNotes();
  changed();
  resetView(clips, true);
  byId("reader").scrollTop = 0;
  renderClips();
  status(message);
  return true;
}

let pendingWeb;
let lastWebId;
const waitingWeb = [];

function renderDestinations() {
  const hasText = Boolean(transcript.value.trim());
  byId("web-append").hidden = !hasText;
  byId("web-choose").hidden = hasText;
  byId("web-hint").textContent = hasText
    ? "Appending keeps your notes, quotes and actions. Save to keep this passage."
    : "Choose a saved interview to append this passage, or start a new one. Nothing is saved yet.";
}

function renderSources() {
  byId("web-sources").hidden = !sources.length;
  byId("web-summary").textContent = sources.length === 1
    ? "Web source · " + sources[0].domain : "Web sources · " + sources.length;
  const list = byId("web-links");
  list.replaceChildren();
  for (const item of sources) {
    const line = element("div");
    line.append(element("span", item.url || item.domain), actionButton("Remove", () => {
      sources = sources.filter(source => source !== item);
      renderSources();
      changed();
    }));
    list.append(line);
  }
}

function stageWeb(clip) {
  if (pendingWeb) {
    waitingWeb.push(clip);
    status("Another passage will be available after this review.");
    return;
  }
  pendingWeb = clip;
  const {practice} = clip;
  byId("web-label").textContent = practice ? "Practice · Ask Cove" : "Ask Cove · Selected text";
  byId("web-origin").textContent = clip.source.domain;
  byId("web-address").hidden = !clip.source.url;
  byId("web-address").textContent = clip.source.url || "";
  byId("web-excerpt").textContent = clip.text;
  byId("web-incoming").hidden = false;
  renderDestinations();
  window.scrollTo(0, 0);
}

export async function practiceWebCapture() {
  if (pendingWeb) {
    status("Review or dismiss the current web passage before practicing.", true);
    window.scrollTo(0, 0);
    return;
  }
  stageWeb({ ...webClip(exampleClip), practice: true });
}

async function browserContext({surface, browserSelection}) {
  if (surface !== "panel" || browserSelection?.format !== "cove.browser-selection/1" ||
      !browserSelection.id || lastWebId === browserSelection.id || !cove.supports("ui.acceptBrowserSelection")) return;
  lastWebId = browserSelection.id;
  try {
    stageWeb(webClip(browserSelection));
  } catch (error) {
    status(error.message, true);
    return;
  }
  // Confirm transfer once the text is held for review. The extension closes
  // unacknowledged views after ten seconds. Saving still needs an explicit action.
  try { await cove.ui.acceptBrowserSelection(browserSelection.id); }
  catch { status("Passage received here. Ask Cove could not confirm receipt. Check before sending again.", true); }
}

function dismissWeb() {
  pendingWeb = null;
  byId("web-incoming").hidden = true;
  byId("web-excerpt").textContent = "";
  byId("web-address").textContent = "";
  if (waitingWeb.length) stageWeb(waitingWeb.shift());
}

async function acceptWeb(append) {
  const clip = pendingWeb;
  if (!clip || (!append && !await mayLeave())) return;
  if (clip !== pendingWeb) return;
  const next = addPassage(append ? transcript.value : "", append ? sources : [], clip);
  if (append) {
    previousText = transcript.value = next.transcript;
    sources = next.sources;
    count();
    renderSources();
    showNotes(!notes.hidden);
    renderClips();
    resetView(clips, true);
    byId("reader").scrollTop = byId("reader").scrollHeight;
  } else {
    load(null, {
      title: clip.practice ? exampleClip.title : clip.source.domain,
      transcript: next.transcript, sources: next.sources, notes: "",
    });
  }
  changed();
  dismissWeb();
  status("Passage added. Review the interview before saving.");
}

bind("web-dismiss", dismissWeb);
bind("web-new", () => acceptWeb(false));
bind("web-append", () => acceptWeb(true));

function reviewIncoming({ surface, suggestedText }) {
  if (surface !== "panel" || !suggestedText?.text?.trim()) return;
  const incoming = byId("incoming");
  incoming.hidden = false;
  byId("origin").textContent = suggestedText.origin === "answer" ? "Answer from Chat" : "Passage from Chat";
  byId("excerpt").textContent = suggestedText.text;
  bind("dismiss", () => { incoming.hidden = true; });
  bind("use", async () => {
    if (await replaceSource(suggestedText.text, "Review the text from Chat against your original source.")) incoming.hidden = true;
  });
}

bind("example", () => {
  const quote = "I keep a paper list next to the oven because I can read it with flour on my hands.";
  const text = [
    "Alex: Walk me through the first few minutes after you unlock the bakery.",
    "Mira: I turn on the ovens and check the overnight orders. The first thing I look for is a change in pickup time.",
    "Alex: How does that change reach you?",
    "Mira: Sometimes a note on the counter, sometimes a message. " + quote +
      " By seven, I have usually rewritten it twice.",
  ].join("\n");
  const start = text.indexOf(quote);
  load(null, {
    title: "The morning shift at Juniper",
    transcript: text,
    notes: "The paper list stays within reach during prep. Changes arrive on two different channels.",
    actions: [{ title: "Observe the handoff between shifts", owner: "Alex", due: "", done: false }],
    quotes: [{ start, end: start + quote.length }],
  });
  byId("state").textContent = "Example interview";
});

bind("transcribe", async () => {
  const result = await cove.speech.transcribe();
  if (result) await replaceSource(result.text, "Check the transcription before saving.");
  else status("No transcript shared. Interview unchanged.");
});
bind("timed", async () => {
  const result = await cove.local.segments({ transcribe: true });
  if (!result) {
    status("No timecodes shared." + (cove.supports("speech.transcribe") ? " Use Transcribe audio for plain text." : ""));
    return;
  }
  await replaceSource(timedText(result.segments), "Times are approximate. Check passages against the recording.",
    result.segments.map(({start, end}) => ({start, end})));
});
bind("import-source", async () => {
  const file = await cove.files.open();
  if (file) await replaceSource(file.text, "Transcript imported. Review it before saving.");
});

initReader(() => clips);
for (const field of [title, transcript, notes]) {
  field.onpaste = event => {
    const text = event.clipboardData?.getData("text/plain")?.replace(/\r\n?/g, "\n");
    const available = field.maxLength - field.value.length + field.selectionEnd - field.selectionStart;
    if (text?.length > available) {
      event.preventDefault();
      status("Text too long. Paste up to " + available.toLocaleString("en-US") + " characters here.", true);
    }
  };
}
title.oninput = () => {
  if (title.value.includes("\n")) title.value = title.value.replace(/\n+/g, " ");
  changed();
};
title.onkeydown = event => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    (transcript.hidden ? byId("reader") : transcript).focus();
  }
};
notes.oninput = () => {
  byId("draft-hint").hidden = true;
  byId("edit-notes").hidden = false;
  actions.render();
  changed();
};
transcript.oninput = () => {
  // Text timecodes remain editable. Original interval metadata is only valid for unedited transcripts.
  intervals = undefined;
  actions.move(previousText, transcript.value);
  clips = moveClips(previousText, transcript.value, clips);
  previousText = transcript.value;
  changed();
  count();
  if (clips.length) renderClips();
  actions.render();
};
transcript.onchange = () => {
  if (notes.hidden) showNotes();
};

byId("pick-action").onmousedown = event => event.preventDefault();
byId("pick-action").onclick = () => {
  try { actions.newFrom(selectedPassage()); }
  catch (error) { status(error.message, true); }
};

byId("pick-quote").onmousedown = event => event.preventDefault();
byId("pick-quote").onclick = () => {
  try {
    const quote = selectedPassage();
    if (clips.some(item => item.start === quote.start && item.text === quote.text)) {
      throw new Error("This passage is already in Quotes.");
    }
    if (clips.length >= 24) throw new Error("Remove a quote before adding more than 24.");
    clips.push(quote);
    changed();
    renderClips();
    status("Quote clipped. Save the interview to keep it.");
  } catch (error) {
    status(error.message, true);
  }
};

bind("summarize", async () => {
  const data = record();
  if (data.notes && !await confirm("Replace these notes?", "The generated notes will replace the current text in this editor.")) return;
  const local = cove.supports("ai.generateLocal") && byId("local").checked;
  if (!local && !await confirm("Use the selected model?", "The model will receive the interview title and full transcript. Check the destination before continuing.")) return;
  const draft = await reviewDraft(data,
    (prompt, part, total) => generate(prompt, local, part, total));
  if (draft === null) return;
  if (draft.text.length > notes.maxLength) throw new Error("The selected passages are too long. Shorten the transcript and retry.");
  notes.value = draft.text;
  byId("draft-hint").hidden = !draft.fallback;
  showNotes();
  changed();
  status(draft.fallback ? "Review the automatic excerpts before saving." :
    "Review the selected passages and their headings before saving.");
});

bind("share", () => {
  const data = record();
  const parts = [
    ["notes", data.notes.trim() ? data.notes : ""],
    ["actions", actionText(data.actions)],
    ["quotes", clips.length ? "## Quotes\n\n" + clips.map(item => item.text.replace(/^/gm, "> ")).join("\n\n") : ""],
    ["transcript", "## Transcript excerpt\n\n" + data.transcript],
  ].map(([key, text]) => ({box: byId("include-" + key), text}));
  function preview() {
    const selected = parts.filter(part => part.text && part.box.checked).map(part => part.text);
    const text = ["# " + data.title, ...selected].join("\n\n");
    byId("preview").textContent = selected.length ? clip(text, 3300) : "Choose a section to share.";
    byId("share-limit").hidden = text.length <= 3300;
    byId("send").hidden = selected.length === 0;
  }
  let first = true;
  for (const {box, text} of parts) {
    box.parentElement.hidden = !text;
    box.checked = first && !!text;
    if (box.checked) first = false;
    box.onchange = preview;
  }
  preview();
  byId("share-dialog").showModal();
});
bind("send", async () => {
  if (!byId("share-fields").querySelector(":checked")) return;
  byId("share-dialog").close();
  await share(byId("preview").textContent);
});
bind("save", async () => {
  const data = record();
  current = await putEntry(data.title, data, reference(data), current);
  title.value = data.title;
  changed(false);
  showNotes();
  await refreshRecent();
  status("Interview saved on this Mac.");
});
bind("new", async () => {
  if (!await mayLeave()) return;
  load();
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) title.focus();
  });
});
bind("export", () => download("interview-notes.md", markdown(record())));

for (const shortcut of document.querySelectorAll("[data-open]")) {
  shortcut.onclick = () => byId(shortcut.dataset.open).click();
}
bind("shortcuts", () => byId("shortcut-dialog").showModal());
document.addEventListener("keydown", event => {
  if (event.isComposing || event.repeat || !(event.metaKey || event.ctrlKey) ||
      event.altKey || event.shiftKey || document.querySelector("dialog[open]")) return;
  const id = ({ s: "save", k: "library", f: "query", enter: "pick-quote" })[event.key.toLowerCase()];
  const target = id && byId(id);
  if (!target || target.disabled || !target.getClientRects().length) return;
  event.preventDefault();
  if (id === "query") target.focus();
  else target.click();
});

function markCurrent() {
  for (const button of byId("recent").querySelectorAll("button")) {
    button.setAttribute("aria-current", String(button.dataset.id === current?.id));
  }
}

async function openEntry(id) {
  if (await mayLeave()) load(await getEntry(id));
}

async function refreshRecent() {
  const list = byId("recent");
  try {
    const rows = await savedEntries("");
    list.replaceChildren();
    for (const row of rows.slice(0, 5)) {
      const button = actionButton("", () => openEntry(row.id));
      button.dataset.id = row.id;
      button.title = row.title;
      button.append(element("span", row.title),
        element("small", new Date(row.saved_at).toLocaleDateString(undefined, {dateStyle: "medium"})));
      list.append(button);
    }
    if (!rows.length) list.append(element("p", "Save an interview to see it here."));
    markCurrent();
  } catch {
    list.replaceChildren(element("p", "Open the library to retry."));
  }
}

const library = byId("library-dialog");
const filter = byId("filter");
let cursor;
let query;
async function renderLibrary(more = false) {
  if (!more) {
    query = filter.value.trim();
    cursor = null;
    byId("saved").replaceChildren();
  }
  const rows = await savedEntries(query, cursor);
  for (const entry of rows.slice(0, 24)) {
    const button = actionButton(entry.title, async () => {
      library.close();
      await openEntry(entry.id);
    }, "entry");
    button.append(element("small", new Date(entry.saved_at).toLocaleDateString(undefined, { dateStyle: "medium" })));
    byId("saved").append(button);
  }
  cursor = rows[23];
  byId("more").hidden = rows.length <= 24;
  if (!rows.length && !more) byId("saved").append(element("p", query ? "No matching interviews." : "Your saved interviews will appear here."));
}
bind("library", async () => {
  filter.value = "";
  await renderLibrary();
  library.showModal();
  void refreshRecent();
});
bind("more", () => renderLibrary(true));
bind("search-library", () => renderLibrary());
filter.onkeydown = event => {
  if (event.key !== "Enter" || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  byId("search-library").click();
};
for (const control of document.querySelectorAll("[data-close]")) {
  control.onclick = () => control.closest("dialog").close();
}

void start(context => {
  load();
  reviewIncoming(context);
  void refreshRecent();
}, browserContext);
