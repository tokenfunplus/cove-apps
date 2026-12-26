import { label } from "./references.js";

// A small model can invent a date or paste a transcript into a free-form
// summary. Ask it for IDs and use only the original passages in the draft.
export const instructions = [
  "Select the most useful sentences in this interview for a short set of notes.",
  "Include important findings, unresolved issues and explicit promises or plans. Preserve deadlines.",
  "Skip greetings, repetitions and answered interview questions. Select at most eight IDs.",
  'Return one JSON object with key "ids" containing only an array of integer sentence IDs. No prose.',
].join("\n");

const greeting = /^(?:good (?:morning|evening|afternoon)|hello|hi|thanks|thank you(?: for (?:your|making the|taking the) time(?: today)?)?)[.!\s]*$/iu;
const question = /[?\uFF1F]$/u;

export function sentences(transcript) {
  const splitter = new Intl.Segmenter(undefined, {granularity: "sentence"});
  const rows = [];
  for (const paragraph of transcript.split("\n")) {
    let speaker = "";
    for (const { segment } of splitter.segment(paragraph)) {
      const text = segment.trim();
      const tag = text.match(label)?.[0];
      if (tag) speaker = tag;
      const body = tag ? text.slice(tag.length).trim() : text;
      if (!body || greeting.test(body)) continue;
      const prefix = tag || !speaker ? "" : speaker + (speaker.endsWith("\uFF1A") ? "" : " ");
      rows.push({ text: prefix + text, body });
    }
  }
  // Avoid filling a short selection with interviewer prompts instead of answers.
  const statements = rows.filter(row => !question.test(row.body));
  return (statements.length ? statements : rows).map((row, i) => ({ ...row, id: i + 1 }));
}

// Only use specific headings for explicit cues. Other material stays in Key points.
const openIssue = /(?:\b(?:undecided|unresolved|unknown|unclear|pending|not sure)|(?:\bnot|n['’]t) (?:yet )?(?:decided|determined|confirmed|resolved|agreed))\b|(?:\u672a|\u6ca1|\u6ca1\u6709|\u4e0d)(?:\u51b3\u5b9a|\u786e\u5b9a|\u786e\u8ba4|\u89e3\u51b3)|\u5f85\u5b9a/iu;
const plan = /\b(?:will|shall|plans? to|agreed to|going to|intends? to|committed to)\b(?!\s+not\b)|['’]ll\b|(?:\u6211|\u4ed6|\u5979)\u4eec?\u4f1a(?!\u4e0d)|\u5c06\u4f1a|\u8ba1\u5212|\u6253\u7b97/iu;

function section({body}) {
  if (question.test(body)) return "Open issues";
  if (openIssue.test(body)) return "Open issues";
  if (plan.test(body)) return "Plans";
  return "Key points";
}

export function draftNotes(rows, answer) {
  const invalid = "The model did not select usable passages. Your notes are unchanged.";
  let selected;
  try {
    selected = JSON.parse(answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1));
  } catch {
    throw new Error(invalid);
  }
  if (!Array.isArray(selected?.ids)) throw new Error(invalid);
  const picked = new Set();
  for (const item of selected.ids) {
    const id = typeof item === "string" && /^\d+$/.test(item) ? Number(item) : item;
    if (Number.isInteger(id) && rows[id - 1]) picked.add(id);
    if (picked.size >= 8) break;
  }
  if (!picked.size) throw new Error(invalid);

  // Preserve room for late commitments if the model picked only the opening turns.
  const keep = new Set(rows.filter(row => section(row) !== "Key points").slice(-3).map(row => row.id));
  for (const id of picked) {
    if (keep.size === 8) break;
    keep.add(id);
  }
  const sections = { "Key points": [], "Open issues": [], "Plans": [] };
  for (const row of rows) {
    if (keep.has(row.id)) sections[section(row)].push("- " + row.text);
  }
  return Object.entries(sections).filter(([, lines]) => lines.length)
    .map(([heading, lines]) => [heading, ...lines].join("\n")).join("\n\n");
}
