import { parseSlip } from "./slip.js";
import { $, t, bind, applyLanguage } from "./ui.js";
const reading = document.body.dataset.kind === "reading";
let records = [],
  index = 0,
  reverse = false,
  manualLanguage = false,
  lastSnapshot;
function record(item) {
  if (!item) return null;
  const parsed = parseSlip(item.content);
  if (parsed) return parsed;
  if (!reading && item.content.includes("\nAnswer: ")) {
    const at = item.content.indexOf("\nAnswer: ");
    return {
      question: item.content.slice(0, at),
      answer: item.content.slice(at + 9),
    };
  }
  return reading
    ? { title: item.label, passage: item.content }
    : { question: item.label, answer: item.content };
}
function render() {
  const row = record(records[index]);
  if (!manualLanguage) applyLanguage(row?.language);
  $("position").textContent = records.length
    ? index + 1 + " / " + records.length
    : "0 / 0";
  $("previous").disabled = index === 0;
  $("next").disabled = index >= records.length - 1;
  $("previous").ariaLabel = t("Previous saved record", "上一条已保存记录");
  $("next").ariaLabel = t("Next saved record", "下一条已保存记录");
  $("kind").textContent = reading
    ? reverse
      ? t("Saved margin note", "已保存的旁注")
      : t("Saved passage", "已保存的摘录")
    : reverse
      ? t("Saved answer", "已保存的答案")
      : t("Saved study card", "已保存的学习卡");
  $("companion").textContent =
    reading && reverse && row?.passage ? "“" + row.passage + "”" : "";
  $("previous").hidden = $("next").hidden = records.length < 2;
  $("position").hidden = records.length < 2;
  $("name").textContent =
    row?.[reading ? "title" : "question"] ||
    t("No saved selection", "没有已保存的选择");
  $("turn").hidden = !row || (reading && !row.note);
  $("turn").ariaPressed = String(reverse);
  $("turn").textContent = reading
    ? reverse
      ? t("Passage", "摘录原文")
      : t("Margin note", "旁注")
    : reverse
      ? t("Hide answer", "隐藏答案")
      : t("Reveal answer", "揭晓答案");
  $("body").textContent = row
    ? reading
      ? reverse
        ? row.note
        : row.passage || row.note || ""
      : reverse
        ? row.answer
        : t("Recall your answer, then turn the card.", "先回想答案，然后翻卡。")
    : "";
  $("source").textContent = reading
    ? row?.source || ""
    : row?.due
      ? t("Due at sharing · ", "分享时的复习日 · ") + row.due
      : "";
  if (row?.portion) {
    $("kind").textContent = t("Saved excerpt", "已保存的节选");
    $("name").textContent = row.title;
    $("body").textContent = row.excerpt;
    $("source").textContent = row.portion;
    $("turn").hidden = true;
  }
  document.querySelector(".saved-body").scrollTop = 0;
}
function update(context) {
  const snapshot = context.snapshot;
  if (JSON.stringify(snapshot) === lastSnapshot) return;
  lastSnapshot = JSON.stringify(snapshot);
  records =
    snapshot?.items ??
    (snapshot?.text
      ? [{ label: t("Saved reference", "已保存引用"), content: snapshot.text }]
      : []);
  index = 0;
  reverse = false;
  render();
}
await cove.ready;
bind($("language"), () => {
  manualLanguage = true;
  applyLanguage(t("zh-CN", "en"));
  render();
});
for (const [id, delta] of [
  ["previous", -1],
  ["next", 1],
])
  bind($(id), () => {
    index = Math.max(0, Math.min(records.length - 1, index + delta));
    reverse = false;
    render();
    if ($(id).disabled)
      $(delta > 0 ? "previous" : "next").focus({ preventScroll: true });
  });
bind($("turn"), () => {
  reverse = !reverse;
  render();
});
bind($("open"), () => cove.ui.openPanel());
$("open").hidden = !cove.supports?.("ui.openPanel");
render();
update(cove.ui.getContext());
cove.ui.onContextChange(update);
