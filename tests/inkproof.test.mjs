import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = new URL(
  "../apps/cove/inkproof/versions/1.0.0/package/proof.js",
  import.meta.url,
);
const ink = runInNewContext(readFileSync(source, "utf8") + "\nInk;");
test("a reviewed human-readable selection reproduces its original two proofs", () => {
  const project = ink.fresh();
  Object.assign(project, {
    language: "zh",
    layout: "ticket",
    active: "B",
    caption: "",
    name: "初夏",
    title: "MARÉ · 夏",
  });
  project.locks[2] = true;
  const item = { label: project.name, content: ink.attachment(project) };
  const snapshot = ink.fromAttachment(item);
  assert.deepEqual(snapshot, project);
  project.proofs.B[1] = "#000000";
  assert.notEqual(snapshot.proofs.B[1], project.proofs.B[1]);
  assert.equal(
    ink.fromAttachment({
      ...item,
      content: item.content.replace("#FF895E", "invalid"),
    }),
    null,
  );
});
test("exported semantic colors can be edited in another tool and reimported without losing the alternate proof", () => {
  const p = ink.fresh();
  p.active = "B";
  p.locks[0] = true;
  const tokens = ink.fileFor(p);
  tokens.accent.$value = "#aabbcc";
  tokens.background.$value = "#FFCCDD";
  const restored = ink.readFile(tokens, p);
  assert.equal(restored.proofs.B[1], "#AABBCC");
  assert.equal(restored.proofs.A[1], p.proofs.A[1]);
  assert.equal(restored.proofs.A[0], "#FFCCDD");
  assert.equal(p.proofs.A[0], "#26152D");
  assert.equal(ink.readFile({ ...tokens, text: "bad" }, p), null);
  assert.equal(
    ink.readFile(
      {
        background: "#000000",
        accent: "#101010",
        text: "#ffffff",
        paper: "#eeeeee",
      },
      p,
    ).proofs.B[2],
    "#FFFFFF",
  );
});
test("contrast uses the ordered sRGB luminances regardless of ink order", () => {
  assert.equal(ink.contrast("#FFFFFF", "#000000"), 21);
  assert.equal(ink.contrast("#CCCCCC", "#CCCCCC"), 1);
  const p = ink.fresh();
  assert.equal(ink.contrast(p.proofs.A[0], p.proofs.A[2]).toFixed(2), "14.24");
});
