// Labels come from the transcript. These are neither inferred speakers nor audio duration estimates.
export const label = /^(?:\[\d{1,3}:\d\d(?::\d\d)?(?:\.\d+)?(?:–\d{1,3}:\d\d(?:\.\d+)?)?\]|[\p{L}][\p{L}\p{M} '\d.-]{0,34}(?::(?=\s)|\uFF1A))/u;

export function turns(text) {
  const matches = Array.from(text.matchAll(new RegExp(label.source, "gmu")));
  const speakers = new Map();
  return matches.map(([tag], index) => {
    const start = matches[index].index;
    const end = matches[index + 1]?.index ?? text.length;
    const stamp = tag.startsWith("[");
    const name = stamp ? tag.slice(1, -1) : tag.slice(0, -1);
    if (!speakers.has(name)) speakers.set(name, speakers.size);
    return {start, end: start + tag.length, stop: end, name, kind: stamp ? "stamp" : "speaker",
      tag, tone: speakers.get(name) % 4, number: index + 1};
  });
}

// Later sentences in draft notes can repeat the turn's speaker label.
// Only link a contiguous, unambiguous match with the same attribution.
export function noteSource(text, line, labels) {
  if (line.length < 5) return null;
  const tag = line.match(label)?.[0];
  if (!tag) {
    const start = text.indexOf(line);
    return start >= 0 && text.lastIndexOf(line) === start ? {start, text:line} : null;
  }
  const body = line.slice(tag.length).trim();
  if (!body) return null;
  let result = null;
  for (const turn of labels) {
    if (turn.tag !== tag) continue;
    const passage = text.slice(turn.end, turn.stop);
    const index = passage.indexOf(body);
    if (index === -1) continue;
    if (result || passage.lastIndexOf(body) !== index) return null;
    result = {start: turn.end + index, text: body};
  }
  return result;
}

export function credit(labels, source) {
  const label = labels.find(turn => source.start >= turn.start && source.start < turn.stop);
  if (!label || source.start + source.text.trimEnd().length > label.stop) return "";
  return label.kind === "speaker" ? label.name + " · Turn " + label.number : label.name;
}

export function suggestions(notes, text, labels) {
  let plans = false;
  const result = [];
  for (const line of notes.split("\n")) {
    if (/^(?:Key points|Open issues|Plans|Follow up)$/i.test(line)) {
      plans = /^(?:Plans|Follow up)$/i.test(line);
    } else if (plans && line.startsWith("- ")) {
      const title = line.slice(2).trim();
      const source = noteSource(text, title, labels);
      if (source && title.length <= 500 && !result.some(item => item.source.start === source.start)) {
        result.push({ title, owner: "", due: "", source });
      }
    }
  }
  return result;
}

export function encodeActions(text, items) {
  return items.map(({source, ...data}) => {
    if (!source) return data;
    if (source.start < 0 || !text.startsWith(source.text, source.start)) {
      throw new Error("An action source changed. Restore its original wording or edit the action and unlink the passage.");
    }
    return {...data, source: {start: source.start, end: source.start + source.text.length}};
  });
}

export function readActions(text, items = []) {
  if (!Array.isArray(items) || items.length > 24 || !items.every(item =>
    item && typeof item.title === "string" && item.title.trim() && item.title.length <= 500 &&
    typeof item.owner === "string" && item.owner.length <= 80 &&
    typeof item.due === "string" && item.due.length <= 80 &&
    typeof item.done === "boolean" &&
    (!item.source || (Number.isInteger(item.source.start) && item.source.start >= 0 &&
      Number.isInteger(item.source.end) && item.source.end <= text.length &&
      item.source.end > item.source.start && item.source.end - item.source.start <= 500)))) {
    throw new Error("This interview has invalid action items.");
  }
  return items.map(({source, ...data}) => {
    if (!source) return data;
    return {...data, source: {start: source.start, text: text.slice(source.start, source.end)}};
  });
}

export function actionText(items = []) {
  if (!items.length) return "";
  return "## Action items\n\n" + items.map(({ title, done, owner, due }) => [
    "- [" + (done ? "x" : " ") + "] " + title,
    owner && "Owner: " + owner, due && "Due: " + due,
  ].filter(Boolean).join(" · ")).join("\n");
}

// Update labels only. A quote or linked action containing the name itself
// needs explicit review before that passage can be changed.
export function renameSpeaker(text, from, to, anchors) {
  const labels = turns(text).filter(turn => turn.kind === "speaker");
  const before = labels.filter(turn => turn.name === from);
  if (!before.length) throw new Error("That speaker was removed from the transcript.");
  if ((to + ": ").match(label)?.[0] !== to + ":") throw new Error("Enter a speaker name starting with a letter.");
  if (from !== to && labels.some(turn => turn.name === to)) throw new Error("Another speaker uses this name.");
  const offsets = anchors.map(anchor => {
    let start = anchor.start;
    for (const turn of before) {
      if (turn.start >= anchor.start + anchor.text.length) break;
      if (turn.start + from.length > anchor.start) {
        throw new Error("A quote or action includes this name. Remove the linked item before renaming.");
      }
      start += to.length - from.length;
    }
    return start;
  });
  const parts = [];
  let pos = 0;
  for (const turn of before) {
    parts.push(text.slice(pos, turn.start), to);
    pos = turn.start + from.length;
  }
  return { text: parts.join("") + text.slice(pos), offsets };
}
