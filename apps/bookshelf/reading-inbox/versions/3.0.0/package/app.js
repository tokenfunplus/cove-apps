import { formatSlip } from "./slip.js";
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
  fitSelection,
} from "./ui.js";
import { localDate, deferredDate, normalizeEntry } from "./rules.js";

const passages = [
  {
    title: ["The night shelf", "夜读书架"],
    quote: [
      "Some books wait for a quiet room. Others make one, the moment you open them.",
      "有些书在等一间安静的屋子。有些书，在你翻开的那一刻，就给了你这样一间屋子。",
    ],
  },
  {
    title: ["A slower map", "慢行地图"],
    quote: [
      "Take the street with the untrimmed hedge. The quickest route rarely leaves a story in your pocket.",
      "沿着树篱未经修剪的那条街走吧。最快的那条路，很少会在你口袋里留下一段故事。",
    ],
  },
  {
    title: ["In the margin", "写在页边"],
    quote: [
      "A pencil mark is a letter to the next person who opens the book. Sometimes that person is you.",
      "铅笔的痕迹，是给下一个翻开这本书的人的信。有时，收信人就是你。",
    ],
  },
];
const migrations = [
  [
    {
      sql: "CREATE TABLE items(id INTEGER PRIMARY KEY,title TEXT NOT NULL,note TEXT NOT NULL,source TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',revisit TEXT NOT NULL,deferrals INTEGER NOT NULL DEFAULT 0)",
    },
  ],
  [
    ...prefStep,
    { sql: "ALTER TABLE items ADD COLUMN passage TEXT NOT NULL DEFAULT ''" },
    { sql: "ALTER TABLE items ADD COLUMN sample INTEGER" },
    { sql: "CREATE UNIQUE INDEX item_sample ON items(sample)" },
  ],
];
let feature = 0,
  filter = "ready",
  page = 0,
  revision = 0,
  current = null,
  editing = null,
  preview = null;

function labelFeature() {
  const entry = passages[feature];
  $("feature-title").textContent = t(...entry.title);
  $("excerpt").textContent = t(...entry.quote);
  $("folio").textContent = feature + 1 + " / " + passages.length;
  $("back").ariaLabel = t("Previous passage", "上一篇");
  $("forward").ariaLabel = t("Next passage", "下一篇");
}
function pulse(n) {
  n.classList.remove("change");
  void n.offsetWidth;
  n.classList.add("change");
}
function content(row) {
  return formatSlip(row, document.documentElement.lang);
}
async function context() {
  const rows = await cove.sql.query(
    "SELECT title,passage,note,source,revisit FROM items WHERE status='queued' AND revisit<=? ORDER BY id DESC LIMIT 10",
    [localDate()],
  );
  return fitSelection(
    rows.map((row) => ({
      label: row.title,
      detail: t("Reading slip", "阅读笺") + " · " + row.revisit,
      content: content(row),
    })),
  );
}
async function render() {
  const rev = ++revision;
  labelFeature();
  const rule = {
    ready: "status='queued' AND revisit<=?",
    upcoming: "status='queued' AND revisit>?",
    archived: "status='archived'",
    all: "1=1",
  }[filter];
  const term = "%" + $("search").value.trim() + "%";
  const params = ["ready", "upcoming"].includes(filter) ? [localDate()] : [];
  const [rows, saved] = await Promise.all([
    cove.sql.query(
      "SELECT * FROM items WHERE " +
        rule +
        " AND (title LIKE ? OR note LIKE ? OR passage LIKE ?) ORDER BY id DESC LIMIT 7 OFFSET ?",
      [...params, term, term, term, page * 6],
    ),
    cove.sql.query("SELECT id FROM items WHERE sample=?", [feature]),
  ]);
  if (rev !== revision) return;
  if (!rows.length && page) {
    page--;
    return render();
  }
  $("clip").textContent = saved.length
    ? t("Open clipping", "查看摘录")
    : t("Clip this passage", "收藏这段摘录");
  selectButtons($("filters"), filter);
  $("items").replaceChildren();
  rows.slice(0, 6).forEach((row, i) => {
    const n = button("", () => detail(row.id), "row");
    const body = el("span");
    body.append(
      el("strong", row.title),
      el("small", row.note || row.passage || row.source || row.revisit),
    );
    n.dataset.record = row.id;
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
          ? t("No matching clippings.", "没有匹配的摘录。")
          : filter === "ready"
            ? t(
                "Clip a passage above or add something of your own.",
                "收藏上面的段落，也可以新建自己的摘录。",
              )
            : t("No clippings on this shelf.", "这个书架上还没有摘录。"),
        "empty",
      ),
    );
  $("pager").hidden = !page && rows.length <= 6;
  $("prev").disabled = page === 0;
  $("next").disabled = rows.length <= 6;
  $("page").textContent = String(page + 1);
}
function fieldValues() {
  const entry = normalizeEntry({
    title: $("title").value,
    note: $("note").value,
    url: $("url").value,
  });
  return [entry.title, entry.note, entry.url, $("quote").value.trim()];
}
function editor(row = null) {
  editing = row;
  preview = null;
  $("web-preview").hidden = true;
  if ($("detail").open) $("detail").close();
  for (const [id, key] of [
    ["title", "title"],
    ["url", "source"],
    ["quote", "passage"],
    ["note", "note"],
  ])
    $(id).value = row?.[key] || "";
  $("read").hidden = !cove.supports?.("web.readPage");
  modal("editor", "title");
}
async function detail(id) {
  const rows = await cove.sql.query("SELECT * FROM items WHERE id=?", [id]);
  if (!rows.length) {
    await render();
    return;
  }
  current = rows[0];
  $("record-title").textContent = current.title;
  $("record-note").textContent = current.note;
  $("record-source").textContent = current.source;
  $("record-quote").textContent = current.passage;
  $("record-date").textContent =
    current.status === "archived"
      ? t("Archived", "已归档")
      : t("Revisit", "回访") + " · " + current.revisit;
  $("archive").textContent =
    current.status === "archived" ? t("Restore", "恢复") : t("Archive", "归档");
  $("later").hidden = current.status === "archived";
  $("share").hidden = !cove.supports?.("chat.addToDraft");
  modal("detail", "edit");
}
async function finish(message, id) {
  for (const d of document.querySelectorAll("dialog[open]")) d.close();
  await render();
  notify(message);
  (document.querySelector('[data-record="' + id + '"]') || $("new")).focus({
    preventScroll: true,
  });
}
async function readyShelf() {
  page = 0;
  filter = "ready";
  $("search").value = "";
  await render();
}
async function addEntry(input) {
  const row = normalizeEntry(input);
  await cove.sql.execute(
    "INSERT INTO items(title,note,source,revisit) VALUES(?,?,?,?)",
    [row.title, row.note, row.url, localDate()],
  );
  await readyShelf();
  return { text: t("Saved clipping", "已保存摘录") + " · " + row.title };
}
async function start() {
  await cove.ready;
  await cove.sql.migrate(migrations);
  await initLanguage(render);
  wireDialogs();
  cove.actions.register("inbox.add", addEntry);
  cove.actions.register("inbox.queue", context);
  bind($("back"), () => {
    feature = (feature + 2) % 3;
    pulse($("excerpt"));
    return render();
  });
  bind($("forward"), () => {
    feature = (feature + 1) % 3;
    pulse($("excerpt"));
    return render();
  });
  bind($("clip"), async () => {
    const chosen = feature,
      entry = passages[chosen];
    const rows = await cove.sql.query("SELECT id FROM items WHERE sample=?", [
      chosen,
    ]);
    if (rows.length) return detail(rows[0].id);
    await cove.sql.execute(
      "INSERT OR IGNORE INTO items(title,note,source,revisit,passage,sample) VALUES(?,'','',?,?,?)",
      [t(...entry.title), localDate(), t(...entry.quote), chosen],
    );
    await readyShelf();
    pulse($("items"));
    notify(t("Clipped to your reading shelf.", "已收藏到书架。"));
  });
  bind($("new"), () => editor());
  bind($("edit"), () => editor(current));
  bind($("discard"), () => $("editor").close());
  bind($("read"), async () => {
    const url = normalizeEntry({ title: "Web", url: $("url").value }).url;
    if (!url)
      throw Error(
        t("Enter a public source URL first.", "请先填写公开网页的网址。"),
      );
    const result = await cove.web.readPage({ url });
    if (!result || !$("editor").open || $("url").value.trim() !== url) return;
    preview = result;
    $("web-text").textContent = result.text;
    $("web-preview").hidden = false;
    $("use-web").focus();
  });
  bind($("use-web"), () => {
    if (!preview) return;
    if (!$("title").value.trim())
      $("title").value = preview.title.slice(0, 180);
    $("url").value = preview.url;
    $("quote").value = preview.text.slice(0, 2400);
    $("web-preview").hidden = true;
    $("quote").focus();
  });
  bind($("save"), async () => {
    const [title, note, source, passage] = fieldValues();
    if (editing) {
      const result = await cove.sql.execute(
        "UPDATE items SET title=?,note=?,source=?,passage=? WHERE id=? AND title=? AND note=? AND source=? AND passage=?",
        [
          title,
          note,
          source,
          passage,
          editing.id,
          editing.title,
          editing.note,
          editing.source,
          editing.passage,
        ],
      );
      if (!result.changes)
        throw Error(
          t(
            "This clipping changed. Reopen it to edit the latest version.",
            "摘录已变更，请重新打开后编辑。",
          ),
        );
      await finish(t("Changes saved.", "修改已保存。"), editing.id);
    } else {
      const result = await cove.sql.execute(
        "INSERT INTO items(title,note,source,passage,revisit) VALUES(?,?,?,?,?)",
        [title, note, source, passage, localDate()],
      );
      page = 0;
      filter = "ready";
      $("search").value = "";
      await finish(t("Clipping saved.", "摘录已保存。"), result.lastInsertId);
    }
  });
  bind($("later"), async () => {
    const date = deferredDate(current.deferrals);
    await cove.sql.execute(
      "UPDATE items SET revisit=?,deferrals=deferrals+1 WHERE id=?",
      [date, current.id],
    );
    await finish(t("Revisit on ", "下次回访：") + date, current.id);
  });
  bind($("archive"), async () => {
    const restore = current.status === "archived";
    if (restore)
      await cove.sql.execute(
        "UPDATE items SET status='queued',revisit=?,deferrals=0 WHERE id=?",
        [localDate(), current.id],
      );
    else
      await cove.sql.execute("UPDATE items SET status='archived' WHERE id=?", [
        current.id,
      ]);
    await finish(
      restore
        ? t("Restored to your shelf.", "已恢复到书架。")
        : t("Clipping archived.", "摘录已归档。"),
      current.id,
    );
  });
  bind($("delete"), async () => {
    if (
      !(
        await cove.ui.confirm({
          title: t("Delete clipping?", "删除这条摘录？"),
          message: current.title,
        })
      ).confirmed
    )
      return;
    await cove.sql.execute("DELETE FROM items WHERE id=?", [current.id]);
    await finish(t("Clipping deleted.", "摘录已删除。"), current.id);
  });
  bind($("share"), async () => {
    await cove.chat.addToDraft(
      [current.title, current.passage, current.note, current.source]
        .filter(Boolean)
        .join("\n\n"),
    );
    $("detail").close();
    notify(t("Added to your unsent chat draft.", "已加入聊天草稿。"));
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
  bind($("next"), () => {
    page++;
    return render();
  });
  bind($("prev"), () => {
    page = Math.max(0, page - 1);
    return render();
  });
  await render();
  document.body.dataset.ready = "true";
}
start().catch((e) => notify(e.message, true));
