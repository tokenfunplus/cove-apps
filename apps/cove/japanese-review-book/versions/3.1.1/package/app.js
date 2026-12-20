import { parseReviewCandidates } from "./model-output.js";
import {
  firstDue,
  isRetry,
  gradeCard,
  retryMigration,
} from "./review-queue.js";
import {
  draftLimit,
  byteLength,
  cardSelections,
  selectionSize,
  shareText,
} from "./sharing.js";
import {
  $,
  el,
  t,
  bind,
  button,
  modal,
  notify,
  prefStep,
  initLanguage,
  selectButtons,
  wireDialogs,
} from "./ui.js";
const starters = [
  {
    question: "次の駅はどこですか。",
    kana: "つぎの えきは どこですか。",
    meaning: ["What is the next station?", "下一站是哪里？"],
  },
  {
    question: "海が見えます。",
    kana: "うみが みえます。",
    meaning: ["I can see the sea.", "能看见大海。"],
  },
  {
    question: "窓側の席をお願いします。",
    kana: "まどがわの せきを おねがいします。",
    meaning: ["A window seat, please.", "请给我一个靠窗的座位。"],
  },
];
const migrations = [
  [
    {
      sql: "CREATE TABLE questions(id INTEGER PRIMARY KEY,question TEXT NOT NULL,answer TEXT NOT NULL,due TEXT NOT NULL,reviews INTEGER NOT NULL DEFAULT 0)",
    },
  ],
  [
    {
      sql: "ALTER TABLE questions ADD COLUMN archived INTEGER NOT NULL DEFAULT 0",
    },
  ],
  [
    ...prefStep,
    { sql: "ALTER TABLE questions ADD COLUMN sample INTEGER" },
    { sql: "CREATE UNIQUE INDEX question_sample ON questions(sample)" },
  ],
  retryMigration,
];
let active = null,
  revealed = false,
  editing = null,
  filter = "live",
  page = 0,
  revision = 0,
  count = 3,
  nextDue = "",
  renderedDay = "",
  generating = false,
  generation = 0;
function today(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function checked(question, answer) {
  if (
    typeof question !== "string" ||
    typeof answer !== "string" ||
    !question.trim() ||
    !answer.trim() ||
    question.length > 4096 ||
    answer.length > 4096
  )
    throw Error(
      t(
        "Enter a question and answer, each up to 4096 characters.",
        "请填写问题和答案，每项最多 4096 个字符。",
      ),
    );
  return [question.trim(), answer.trim()];
}
function face() {
  $("count").textContent = count + t(" cards", " 张卡");
  $("generate").textContent = t(
    "Draft " + count + " cards",
    "起草 " + count + " 张卡片",
  );
  $("set").textContent = active?.demo
    ? t("Coastal line · starter deck", "海岸线 · 入门卡组")
    : isRetry(active, renderedDay)
      ? t("Second pass", "本轮再练")
      : t("Scheduled review", "到期复习");
  $("cue").textContent = active
    ? revealed
      ? t("Answer", "答案")
      : active.demo
        ? t("How would you say this in your language?", "用你的语言怎么说？")
        : t("Recall the answer", "回想答案")
    : t("Review complete", "复习完成");
  $("prompt").textContent =
    active?.question || t("All caught up.", "今天复习完了。");
  $("answer-face").textContent = active
    ? revealed
      ? active.answer
      : ""
    : nextDue
      ? t("Next review · ", "下次复习 · ") + nextDue
      : t(
          "Write a card to plan your next review.",
          "写一张卡片，开始下一轮复习。",
        );
  $("flip").hidden = !!active && revealed;
  $("flip").textContent = active
    ? t("Reveal answer", "揭晓答案")
    : t("Write a card", "写一张卡片");
  $("again").hidden = $("known").hidden = !active || !revealed;
}
async function render() {
  const rev = ++revision,
    date = today(),
    term = "%" + $("search").value.trim() + "%";
  const [due, counts, samples, rows] = await Promise.all([
    firstDue(cove.sql, date),
    cove.sql.query(
      "SELECT count(*) AS total, sum(CASE WHEN archived=0 AND due<=? THEN 1 ELSE 0 END) AS due, min(CASE WHEN archived=0 AND due>? THEN due END) AS next_due FROM questions",
      [date, date],
    ),
    cove.sql.query(
      "SELECT sample FROM questions WHERE sample IS NOT NULL LIMIT 3",
    ),
    cove.sql.query(
      "SELECT * FROM questions WHERE archived=? AND (question LIKE ? OR answer LIKE ?) ORDER BY id DESC LIMIT 7 OFFSET ?",
      [filter === "archive" ? 1 : 0, term, term, page * 6],
    ),
  ]);
  if (rev !== revision) return;
  if (!rows.length && page) {
    page--;
    return render();
  }
  renderedDay = date;
  nextDue = counts[0].next_due;
  let card = due[0];
  if ((!card || isRetry(card, date)) && (!counts[0].total || samples.length)) {
    const index = starters.findIndex(
      (_, i) => !samples.some((row) => row.sample === i),
    );
    if (index >= 0) {
      const s = starters[index];
      card = {
        demo: true,
        sample: index,
        question: s.question,
        answer: s.kana + "\n" + t(...s.meaning),
        reviews: 0,
      };
    }
  }
  if (
    !active ||
    !card ||
    active.id !== card.id ||
    active.sample !== card.sample ||
    active.question !== card.question ||
    (!card.demo && active.answer !== card.answer)
  )
    revealed = false;
  active = card;
  $("number").textContent = active?.demo
    ? "0" + (active.sample + 1) + " / 03"
    : (counts[0].due || 0) + t(" due", " 张到期");
  face();
  selectButtons($("filters"), filter);
  $("items").replaceChildren();
  rows.slice(0, 6).forEach((row, i) => {
    const n = button("", () => editor(row), "row"),
      body = el("span");
    n.dataset.record = row.id;
    const summary =
      row.id === active?.id
        ? t("Now reviewing", "正在复习") + " · " + row.due
        : row.answer;
    body.append(el("strong", row.question), el("small", summary));
    n.append(
      el("span", String(page * 6 + i + 1).padStart(2, "0"), "index"),
      body,
      el("span", "↗"),
    );
    $("items").append(n);
  });
  if (!rows.length)
    $("items").append(
      el(
        "p",
        $("search").value
          ? t("No matching cards.", "没有匹配的卡片。")
          : filter === "archive"
            ? t("No archived cards.", "暂无归档卡片。")
            : t(
                "Grade a starter card to add it here, or write your own.",
                "给入门卡评分即可将它收入卡片匣，也可以自己写一张。",
              ),
        "empty",
      ),
    );
  $("pager").hidden = !page && rows.length <= 6;
  $("prev").disabled = !page;
  $("next").disabled = rows.length <= 6;
  $("page").textContent = String(page + 1);
}
async function grade(remembered) {
  const card = active;
  if (!card || !revealed) return;
  const result = await gradeCard(cove.sql, card, remembered, today);
  revealed = false;
  await render();
  $("flip").focus({ preventScroll: true });
  $("face").scrollTop = 0;
  notify(
    result.changes
      ? remembered
        ? t("Remembered. Next review · ", "记住了。下次复习 · ") +
          today([1, 3, 7, 14][Math.min(card.reviews, 3)])
        : t("Queued for another try this round.", "已加入本轮再练。")
      : t("This card was already updated.", "这张卡片已经更新。"),
  );
}
function editor(row = null) {
  editing = row;
  $("question").value = row?.question || "";
  $("answer").value = row?.answer || "";
  $("archive").hidden = $("delete").hidden = !row;
  $("share").hidden = !cove.supports?.("chat.addToDraft");
  $("archive").textContent = row?.archived
    ? t("Restore", "恢复")
    : t("Archive", "归档");
  modal("editor", "question");
}
async function afterEdit(message, id) {
  $("editor").close();
  await render();
  notify(message);
  (document.querySelector('[data-record="' + id + '"]') || $("compose")).focus({
    preventScroll: true,
  });
}
async function insert({ question, answer }) {
  const result = await cove.sql.execute(
    "INSERT INTO questions(question,answer,due) VALUES(?,?,?)",
    [...checked(question, answer), today()],
  );
  return result.lastInsertId;
}
function editorChanged() {
  return (
    !editing ||
    editing.question !== $("question").value.trim() ||
    editing.answer !== $("answer").value.trim()
  );
}
async function saveEditor() {
  const [question, answer] = checked($("question").value, $("answer").value);
  if (editing) {
    const result = await cove.sql.execute(
      "UPDATE questions SET question=?,answer=? WHERE id=? AND question=? AND answer=?",
      [question, answer, editing.id, editing.question, editing.answer],
    );
    if (!result.changes)
      throw Error(
        t(
          "This card changed. Reopen it to edit the latest version.",
          "卡片已变更，请重新打开后编辑。",
        ),
      );
    editing = { ...editing, question, answer };
  } else {
    const id = await insert({ question, answer });
    editing = { id, question, answer, archived: 0 };
    filter = "live";
    page = 0;
    $("search").value = "";
  }
  return editing.id;
}
function updateShareSize() {
  const text = $("share-text").value;
  const size = byteLength(text);
  $("share-size").textContent =
    size.toLocaleString(document.documentElement.lang) +
    t(" / 16,384 bytes", " / 16,384 字节");
  $("share-help").hidden = size <= draftLimit;
  $("share-confirm").disabled = !text.trim() || size > draftLimit;
  $("share-confirm").textContent = editorChanged()
    ? t("Save card & add to draft", "保存卡片并加入草稿")
    : t("Add to draft", "加入草稿");
}
function shareMode(mode) {
  $("share-text").value = shareText(
    $("question").value.trim(),
    $("answer").value.trim(),
    mode,
  );
  selectButtons($("share-modes"), mode);
  updateShareSize();
}
async function selectRecords(dueOnly, { date = today(), limit = 10 } = {}) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  )
    throw Error(
      t(
        "Use a YYYY-MM-DD date and a limit of 1–100.",
        "请填写 YYYY-MM-DD 格式的日期和 1 至 100 的数量。",
      ),
    );
  const records = [];
  for (let offset = 0; offset < limit; offset += 5) {
    const rows = await cove.sql.query(
      "SELECT question,answer,due,reviews FROM questions WHERE archived=0" +
        (dueOnly ? " AND due<=?" : "") +
        " ORDER BY due,id LIMIT ? OFFSET ?",
      [...(dueOnly ? [date] : []), Math.min(5, limit - offset), offset],
    );
    for (const row of rows) {
      const parts = cardSelections(row, document.documentElement.lang);
      if (
        records.length + parts.length > 100 ||
        selectionSize([...records, ...parts]) > 60000
      )
        return { items: records };
      records.push(...parts);
    }
    if (rows.length < 5) break;
  }
  return { items: records };
}
function clearCandidates() {
  $("candidates").replaceChildren();
  $("raw-text").textContent = "";
  $("raw-draft").open = false;
  $("raw-draft").hidden = true;
  $("candidate-source").textContent = "";
  $("candidate-source").hidden = true;
}
async function generate() {
  const material = $("material").value.trim();
  if (!material)
    throw Error(t("Paste a passage first.", "请先粘贴一段学习材料。"));
  const run = ++generation;
  const requested = count;
  const current = () =>
    run === generation && $("material").value.trim() === material;
  clearCandidates();
  generating = true;
  $("count").disabled = true;
  $("generate").disabled = true;
  $("cancel").hidden = false;
  $("ai-status").textContent = t("Drafting cards…", "正在起草卡片…");
  try {
    const prompt = [
      "Write " +
        requested +
        " Japanese study questions and answers using only the passage below.",
      "Use this two-line format for EVERY card. Start each line with the literal Q: or A:.",
      "Q: [a study question]",
      "A: [its answer]",
      "Write the actual question and answer in place of the brackets. Use plain text. Keep Japanese phrases intact. Explain in " +
        t("English", "Simplified Chinese") +
        ".",
      "Passage:",
      material,
    ].join("\n");
    const response = await cove.ai.generate(prompt);
    if (!current()) return;
    $("candidate-source").textContent =
      t("From “", "材料「") +
      Array.from(material).slice(0, 70).join("") +
      (Array.from(material).length > 70 ? "…" : "") +
      t("”", "」");
    $("candidate-source").hidden = false;
    const candidates = parseReviewCandidates(response);
    $("raw-text").textContent = response;
    $("raw-draft").hidden = candidates.length > 0;
    if (!candidates.length) {
      $("raw-draft").open = true;
      $("ai-status").textContent = t(
        "The model did not separate its questions and answers. Review its draft below, then use Write card to save a pair.",
        "模型未将问题和答案分开。请查看下方草稿，再使用“写卡片”保存一组问答。",
      );
      return;
    }
    for (const row of candidates.slice(0, requested)) {
      const card = el("div", undefined, "candidate stack");
      const fields = [
        ["question", t("Question", "问题")],
        ["answer", t("Answer", "答案")],
      ].map(([key, label]) => {
        const wrapper = el("label", label),
          box = el("textarea");
        box.rows = 2;
        box.maxLength = 4096;
        box.value = row[key];
        wrapper.append(box);
        card.append(wrapper);
        return box;
      });
      card.append(
        button(t("Save this card", "保存这张卡片"), async () => {
          if (!current()) return;
          await insert({ question: fields[0].value, answer: fields[1].value });
          card.remove();
          await render();
          if (!current()) return;
          ($("candidates").querySelector("textarea") || $("material")).focus({
            preventScroll: true,
          });
          $("ai-status").textContent = t(
            "Card added to the cabinet.",
            "卡片已收入卡片匣。",
          );
        }),
      );
      $("candidates").append(card);
    }
    $("ai-status").textContent = t(
      "Check each question and answer before saving.",
      "请逐张检查问题和答案，再保存。",
    );
  } catch (e) {
    if (!current()) return;
    $("ai-status").textContent =
      t(
        "Could not finish. Check the app’s model and AI permission in Cove. ",
        "未能完成，请检查 Cove 中的模型与 AI 权限。",
      ) + e.message;
  } finally {
    generating = false;
    $("count").disabled = false;
    $("generate").disabled = false;
    $("cancel").hidden = true;
  }
}
async function start() {
  await cove.ready;
  await cove.sql.migrate(migrations);
  await initLanguage(render);
  wireDialogs();
  cove.actions.register("review.listDue", (input) =>
    selectRecords(true, input),
  );
  cove.actions.register("review.selectCards", () =>
    selectRecords(false, { limit: 50 }),
  );
  cove.actions.register("review.addQuestion", async (input) => {
    await insert(input);
    await render();
    return { text: t("Question saved.", "问题已保存。") };
  });
  bind($("flip"), () => {
    if (!active) return editor();
    revealed = true;
    face();
    $("answer-face").classList.add("change");
    $("known").focus({ preventScroll: true });
    $("answer-face").scrollIntoView({ block: "nearest" });
  });
  bind($("known"), () => grade(true));
  bind($("again"), () => grade(false));
  bind($("compose"), () => editor());
  bind($("save"), async () => {
    const id = await saveEditor();
    await afterEdit(t("Card saved.", "卡片已保存。"), id);
  });
  bind($("archive"), async () => {
    await cove.sql.execute("UPDATE questions SET archived=? WHERE id=?", [
      editing.archived ? 0 : 1,
      editing.id,
    ]);
    await afterEdit(
      editing.archived
        ? t("Card restored.", "卡片已恢复。")
        : t("Card archived.", "卡片已归档。"),
      editing.id,
    );
  });
  bind($("delete"), async () => {
    if (
      !(
        await cove.ui.confirm({
          title: t("Delete study card?", "删除学习卡片？"),
          message: t(
            "Remove this card and its review history?",
            "移除这张卡及其复习记录？",
          ),
        })
      ).confirmed
    )
      return;
    await cove.sql.execute("DELETE FROM questions WHERE id=?", [editing.id]);
    await afterEdit(t("Card deleted.", "卡片已删除。"), editing.id);
  });
  bind($("share"), () => {
    checked($("question").value, $("answer").value);
    shareMode("both");
    modal("share-dialog", "share-text");
  });
  for (const n of $("share-modes").children)
    bind(n, () => shareMode(n.dataset.value));
  $("share-text").oninput = updateShareSize;
  bind($("share-confirm"), async () => {
    const text = $("share-text").value;
    if (!text.trim() || byteLength(text) > draftLimit) return;
    const changed = editorChanged();
    if (changed) await saveEditor();
    updateShareSize();
    try {
      await cove.chat.addToDraft(text);
    } catch (e) {
      notify(
        (changed ? t("Card saved. ", "卡片已保存。") : "") + e.message,
        true,
      );
      return;
    }
    $("share-dialog").close();
    await afterEdit(t("Added to chat draft.", "已加入聊天草稿。"), editing.id);
  });
  $("make").hidden = !cove.supports?.("ai.generate");
  $("cancel").hidden = true;
  bind($("make"), () => modal("generator", "material"));
  bind($("generate"), generate);
  $("material").addEventListener("input", () => {
    generation++;
    clearCandidates();
    $("ai-status").textContent = generating
      ? t(
          "Passage changed. Generate again when this request finishes.",
          "材料已更换，请在本次请求结束后重新生成。",
        )
      : "";
  });
  async function cancelGeneration() {
    if (!generating) return;
    generation++;
    clearCandidates();
    $("ai-status").textContent = t("Generation cancelled.", "已取消生成。");
    await cove.ai.cancel();
  }
  bind($("cancel"), cancelGeneration);
  $("generator").addEventListener("close", () => {
    cancelGeneration().catch((e) => notify(e.message, true));
  });
  const quantity = () => {
    $("count").textContent = count + t(" cards", " 张卡");
  };
  quantity();
  bind($("count"), () => {
    count = count === 3 ? 5 : 3;
    quantity();
    $("generate").textContent = t(
      "Draft " + count + " cards",
      "起草 " + count + " 张卡片",
    );
  });
  for (const n of $("filters").children)
    bind(n, () => {
      filter = n.dataset.value;
      page = 0;
      return render();
    });
  $("search").oninput = () => {
    page = 0;
    render().catch((e) => notify(e.message, true));
  };
  bind($("prev"), () => {
    page = Math.max(0, page - 1);
    return render();
  });
  bind($("next"), () => {
    page++;
    return render();
  });
  function refreshDate() {
    if (!document.hidden && renderedDay && renderedDay !== today())
      render().catch((e) => notify(e.message, true));
  }
  document.addEventListener("visibilitychange", refreshDate);
  window.addEventListener("focus", refreshDate);
  setInterval(refreshDate, 60000);
  await render();
  document.body.dataset.ready = "true";
}
start().catch((e) => notify(e.message, true));
