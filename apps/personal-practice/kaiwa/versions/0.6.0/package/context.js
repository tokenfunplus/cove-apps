"use strict";

addWords(`
Practice line|연습 문장|练习原句|Frase de práctica
Saved expression|저장한 표현|收藏表达|Expresión guardada
`);

async function practiceContext() {
  const recentLimit = 12;
  const [recent, favorites] = await Promise.all([
    host.sql.query("SELECT scene,answer,note FROM turns ORDER BY id DESC LIMIT ?", [recentLimit]),
    host.sql.query("SELECT scene,phrase,meaning FROM notebook ORDER BY id DESC LIMIT ?", [recentLimit]),
  ]);
  const turns = recent.map(turn => ({...turn, note: parseNote(turn.note)}));
  if (turns.length < recentLimit) {
    for (const turn of state.legacy.slice(-(recentLimit - turns.length)).reverse()) {
      turns.push({scene: "shop", answer: turn.answer, note: null});
    }
  }

  const items = [];
  const encoder = new TextEncoder();
  let bytesLeft = 60 * 1024;
  function addRecord(label, sceneId, content) {
    if (!content.trim()) return;
    const scene = scenes.find(scene => scene.id === sceneId);
    const item = {label: t(label), content};
    if (scene) item.detail = t(scene.title);
    // Account for the host's escaped JSON before applying the result limits.
    const encoded = JSON.stringify(item).replace(/[<>&\u2028\u2029]/g, char =>
      "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"));
    const bytes = encoder.encode(encoded).length + 1;
    if (bytes > 15 * 1024 || bytes > bytesLeft) return;
    items.push(item);
    bytesLeft -= bytes;
  }

  for (const turn of turns) {
    addRecord("Practice line", turn.scene, turn.answer);
    if (!turn.note) continue;
    const more = Array.isArray(turn.note.more) ? turn.note.more : [];
    const points = [turn.note, ...more].filter(note =>
      typeof note?.original === "string" && typeof note.fix === "string");
    const content = points.map(note => {
      const label = {grammar: "Grammar", word: "Word choice", style: "Another way to say it"}[note.kind] || "Grammar";
      return [t(label), note.original + " → " + note.fix, note.reason].filter(Boolean).join("\n");
    }).join("\n\n");
    addRecord("Field notes", turn.scene, content);
  }
  for (const saved of favorites) {
    addRecord("Saved expression", saved.scene, [saved.phrase, saved.meaning].filter(Boolean).join("\n"));
  }
  return {items};
}
