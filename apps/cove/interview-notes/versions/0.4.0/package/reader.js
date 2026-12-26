import { turns } from "./references.js";
import { byId, element, actionButton } from "./kit.js";
import { findMatches, inTranscript, selection } from "./passages.js";

const source = byId("transcript");
const reader = byId("reader");
const query = byId("query");
let matches = [];
let index = 0;

export function selectedPassage() {
  if (reader.hidden) return selection(source.value, source.selectionStart, source.selectionEnd);
  const selected = window.getSelection();
  if (!selected?.rangeCount || selected.isCollapsed) throw new Error("Select a passage in the transcript first.");
  const range = selected.getRangeAt(0);
  if (!reader.contains(range.commonAncestorContainer)) throw new Error("Select text only within the transcript.");
  const prefix = document.createRange();
  prefix.selectNodeContents(reader);
  prefix.setEnd(range.startContainer, range.startOffset);
  const start = prefix.toString().length;
  return selection(source.value, start, start + range.toString().length);
}

// The reader's textContent must equal the textarea value, including newlines.
// Split only at label and highlight boundaries so DOM selections map back exactly.
function render(clips, hit) {
  const text = source.value;
  const spans = clips.filter(clip => inTranscript(text, clip)).map(clip =>
    ({ start: clip.start, end: clip.start + clip.text.length }));
  const labels = turns(text);
  const numbered = new Map();
  reader.classList.toggle("plain", !labels.length);
  if (!labels.length) {
    // Preserve source offsets. Sentence numbers live only in the margin.
    const splitter = new Intl.Segmenter(undefined, { granularity: "sentence" });
    for (const { index, segment } of splitter.segment(text)) {
      if (segment.trim()) numbered.set(index, { end: index + segment.length, number: numbered.size + 1 });
    }
  }
  const boundaries = new Set([0, text.length, ...numbered.keys()]);
  for (const range of [...labels, ...spans, ...(hit ? [hit] : [])]) {
    boundaries.add(range.start);
    boundaries.add(range.end);
  }

  const fragment = document.createDocumentFragment();
  let start = 0;
  let label = 0;
  let target = fragment;
  for (const end of Array.from(boundaries).sort((a, b) => a - b)) {
    if (end === start) continue;
    if (start === labels[label]?.start) {
      target = element("span", "", labels[label].kind);
      const turn = labels[label];
      target.dataset.initial = turn.kind === "stamp" ? "#" : Array.from(turn.name)[0].toUpperCase();
      target.dataset.tone = String(turn.tone);
      target.dataset.turn = String(turn.number);
      fragment.append(target);
    }
    if (numbered.has(start)) {
      const line = numbered.get(start);
      const marker = element("span", "", "line-start");
      marker.setAttribute("aria-hidden", "true");
      marker.dataset.initial = String(line.number).padStart(2, "0");
      marker.classList.toggle("clipped", spans.some(span => start < span.end && line.end > span.start));
      fragment.append(marker);
    }
    const part = text.slice(start, end);
    if (hit && start >= hit.start && start < hit.end) target.append(element("mark", part, "hit"));
    else if (spans.some(span => start >= span.start && start < span.end)) target.append(element("mark", part));
    else if (labels.length && text[end] && labels[label]?.start === end && /\n+$/.test(part)) {
      const body = part.trimEnd();
      target.append(body, element("span", part.slice(body.length), "turn-gap"));
    } else target.append(part);
    if (end === labels[label]?.end) {
      label++;
      target = fragment;
    }
    start = end;
  }
  reader.replaceChildren(fragment);
  if (hit) reader.querySelector(".hit")?.scrollIntoView({ block: "nearest" });
}

function mode(reading) {
  reader.hidden = !reading;
  source.hidden = reading;
  byId("read").setAttribute("aria-pressed", String(reading));
  byId("edit").setAttribute("aria-pressed", String(!reading));
}

export function resetView(clips, reading, hit) {
  query.value = "";
  matches = [];
  index = 0;
  byId("match").textContent = "";
  mode(reading);
  if (reading) render(clips, hit);
}

export function refreshHighlights(clips) {
  if (!reader.hidden) render(clips, matches[index]);
}

function focusMode(value) {
  document.body.classList.toggle("focused", value);
  const button = byId("focus-reader");
  button.setAttribute("aria-pressed", String(value));
  button.querySelector("span").textContent = value ? "Exit focus" : "Focus";
  button.title = value ? "Exit focus (Esc)" : "Focus on transcript";
}

export function initReader(getClips) {
  byId("focus-reader").onclick = () => {
    const entering = !document.body.classList.contains("focused");
    if (entering && reader.hidden) resetView(getClips(), true);
    focusMode(entering);
    if (entering) reader.focus({preventScroll:true});
    window.scrollTo(0, 0);
  };
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || document.querySelector("dialog[open]") ||
        (event.target === query && query.value) || !document.body.classList.contains("focused")) return;
    focusMode(false);
    byId("focus-reader").focus();
  });
  source.addEventListener("input", () => {
    if (!source.value) focusMode(false);
  });
  byId("read").onclick = () => {
    if (!source.value.trim()) { source.focus(); return; }
    resetView(getClips(), true);
  };
  byId("edit").onclick = () => {
    focusMode(false);
    const hit = matches[index];
    resetView(getClips(), false);
    source.focus();
    if (hit) source.setSelectionRange(hit.start, hit.end);
  };
  function search(step) {
    if (!query.value) { query.focus(); return; }
    if (!step) matches = findMatches(source.value, query.value);
    index = matches.length && step ? (index + step + matches.length) % matches.length : 0;
    byId("match").textContent = matches.length ? (index + 1) + "/" + matches.length : "No match";
    mode(true);
    render(getClips(), matches[index]);
  }
  query.oninput = () => query.value ? search(0) : resetView(getClips(), !!source.value);
  query.onkeydown = event => {
    if (event.key === "Enter" && !event.isComposing && !event.metaKey && !event.ctrlKey) search(event.shiftKey ? -1 : 1);
  };
  byId("prev").onclick = () => search(-1);
  byId("next").onclick = () => search(1);
}

// Strip width reflects characters in each turn, never invented recording times.
// Group long transcripts into a bounded number of navigation targets.
export function renderMap(labels, locate, rename) {
  const map = byId("turn-map");
  const track = byId("turn-track");
  const key = byId("turn-key");
  map.hidden = labels.length < 2;
  track.replaceChildren();
  key.replaceChildren();
  if (map.hidden) return;
  const group = Math.ceil(labels.length / 32);
  const names = new Map(labels.filter(turn => turn.kind === "speaker").map(turn => [turn.name, turn.tone]));
  for (let i = 0; i < labels.length; i += group) {
    const turn = labels[i];
    const last = labels[Math.min(i + group, labels.length) - 1];
    const jump = actionButton("", () => locate(turn.start, turn.end - turn.start));
    jump.title = "Turn " + turn.number + " · " + turn.name;
    jump.setAttribute("aria-label", jump.title);
    jump.dataset.tone = String(turn.tone);
    jump.style.flexGrow = String(last.stop - turn.start);
    track.append(jump);
  }
  if (names.size <= 4) {
    for (const [name, tone] of names) {
      const tag = actionButton(name, () => rename(name));
      tag.title = "Rename " + name;
      tag.setAttribute("aria-label", tag.title);
      tag.dataset.tone = String(tone);
      key.append(tag);
    }
  }
  key.append(element("small", labels.length + (labels.every(turn => turn.kind === "stamp") ? " intervals" : " turns")));
}
