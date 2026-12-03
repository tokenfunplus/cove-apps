import {
  byId, value, setValue, textInput, optional, status, bind, start,
  generate, putEntry, getEntry, renderEntries, download, share, clip,
} from "./kit.js";
import { importText } from "./import-text.js";

let current = null;

function record() {
  return {
    title: textInput("title", "Interview title"),
    transcript: textInput("transcript", "Transcript"),
    notes: optional(value("notes"), "Summary and next steps", 7000),
  };
}

function reference(data) {
  return "# " + data.title + (data.notes ? "\n\n" + data.notes : "") +
    "\n\n## Transcript excerpt\n\n" + clip(data.transcript, 1800);
}

async function open(id) {
  const saved = await getEntry(id);
  current = saved;
  for (const key of ["title", "transcript", "notes"]) setValue(key, saved.body[key]);
  setValue("quote");
  status("Opened a saved interview.");
}

const refresh = () => renderEntries(open, "Saved interviews will appear here.");

bind("transcribe", async () => {
  if (value("transcript") && !(await cove.ui.confirm({
    title: "Replace the transcript?", message: "Save the current interview first if you want to keep this transcript.",
  })).confirmed) return;
  const result = await cove.speech.transcribe();
  if (!result) return;
  if (result.text.length > byId("transcript").maxLength) {
    throw new Error("The transcript is too long. Share a shorter selection from Cove.");
  }
  setValue("transcript", result.text);
  setValue("notes");
  setValue("quote");
  status("Transcript received from Cove. Review the wording before saving.");
});
bind("import-source", async () => {
  if (value("transcript") && !(await cove.ui.confirm({
    title: "Replace the transcript?", message: "Save the current interview first if you want to keep this transcript.",
  })).confirmed) return;
  if (await importText("transcript")) {
    setValue("notes");
    setValue("quote");
  }
});
bind("summarize", async () => {
  const data = record();
  if (data.notes && !(await cove.ui.confirm({
    title: "Replace these notes?", message: "The generated notes will replace the current text in this editor.",
  })).confirmed) return;
  const result = await generate(
    "Write brief interview notes in the transcript's language. Use sections for key findings, open questions and follow-up actions. Use only details supported by the transcript. Mark an action owner or due date as unspecified if it was not stated. Avoid invented quotes.",
    { title: data.title, transcript: data.transcript },
  );
  setValue("notes", clip(result, 7000));
  status("Notes drafted. Review them against the transcript before saving.");
});
bind("pick-quote", () => {
  const transcript = byId("transcript");
  const selection = transcript.value.slice(transcript.selectionStart, transcript.selectionEnd).trim();
  if (!selection) throw new Error("Select a passage in the transcript first.");
  if (selection.length > 1400) throw new Error("Select a passage shorter than 1,400 characters.");
  setValue("quote", selection);
  status("Selected passage ready for Chat.");
});
bind("send-quote", async () => {
  const quote = textInput("quote", "Selected passage");
  if (!byId("transcript").value.includes(quote)) throw new Error("Select the passage again from the current transcript.");
  await share("# " + textInput("title", "Interview title") + "\n\nTranscript excerpt:\n" + quote);
});
bind("send", () => share(clip(reference(record()), 3300)));
bind("save", async () => {
  const data = record();
  current = await putEntry(data.title, data, reference(data), current);
  await refresh();
  status("Interview saved on this Mac.");
});
bind("new", () => {
  current = null;
  for (const key of ["title", "transcript", "notes", "quote"]) setValue(key);
  byId("title").focus();
});
bind("export", () => {
  const data = record();
  return download("interview-notes.md", "# " + data.title + "\n\n" + data.notes +
    "\n\n## Transcript\n\n" + data.transcript);
});
void start(refresh);
