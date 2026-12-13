import { browserClippingAction, clippingMigration, articleMigration } from "./browser-clippings.js";
import { draftLimit, byteCount, draftText, snapshotItems } from "./sharing.js";
import {
  $,
  el,
  t,
  bind,
  button,
  modal,
  closeSheet,
  closeSheets,
  isOpen,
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
  clippingMigration,
  articleMigration,
];
let feature = 0,
  filter = "ready",
  page = 0,
  revision = 0,
  current = null,
  editing = null,
  preview = null,
  personalDesk = null,
  featured = null,
  featureCount = passages.length,
  lastDay = localDate();

function labelFeature() {
  const sample = passages[feature];
  $("desk-label").textContent = featured
    ? featured.revisit > localDate()
      ? t("Next on your shelf", "下次回访")
      : t("Back on your desk", "今日回访")
    : t("The marginalia desk", "摘录书桌");
  $("feature-title").textContent = featured ? featured.title : t(...sample.title);
  $("excerpt").textContent = featured
    ? featured.passage || featured.note || featured.source || t("Open this clipping to add a margin note.", "打开这条摘录，写下你的旁注。")
    : t(...sample.quote);
  $("folio").textContent = feature + 1 + " / " + featureCount;
  $("back").disabled = $("forward").disabled = featureCount <= 1;
  $("back").ariaLabel = t("Previous passage", "上一篇");
  $("forward").ariaLabel = t("Next passage", "下一篇");

}
function pulse(n) {
  n.classList.remove("change");
  void n.offsetWidth;
  n.classList.add("change");
}
async function context(readyOnly, search = "") {
  const term = "%" + search.trim() + "%";
  const records = [];
  const date = localDate();
  for (let offset = 0; offset < 100; offset += 5) {
    const rows = await cove.sql.query(
      "SELECT title,passage,note,source,revisit FROM items WHERE " +
        (readyOnly ? "status='queued' AND revisit<=? AND " : "") +
        "(title LIKE ? OR passage LIKE ? OR note LIKE ? OR source LIKE ?) " +
        "ORDER BY CASE WHEN status='archived' THEN 2 WHEN revisit>? THEN 1 ELSE 0 END,id DESC LIMIT 5 OFFSET ?",
      [...(readyOnly ? [date] : []), term, term, term, term, date, offset],
    );
    for (const row of rows) records.push(...snapshotItems(row, document.documentElement.lang));
    const bounded = fitSelection(records.slice(0, 100));
    if (bounded.items.length < records.length || bounded.items.length === 100 || rows.length < 5) return bounded;
  }
  return fitSelection(records);
}
async function render() {
  const rev = ++revision;
  const date = localDate();
  const rule = {
    ready: "status='queued' AND revisit<=?",
    upcoming: "status='queued' AND revisit>?",
    archived: "status='archived'",
    all: "1=1",
  }[filter];
  $("clear-search").hidden = !$("search").value;
  const term = "%" + $("search").value.trim() + "%";
  const params = ["ready", "upcoming"].includes(filter) ? [localDate()] : [];
  const [rows, countRows] = await Promise.all([
    cove.sql.query(
      "SELECT * FROM items WHERE " +
        rule +
        " AND (title LIKE ? OR note LIKE ? OR passage LIKE ? OR source LIKE ? OR clip_tags LIKE ?) ORDER BY id DESC LIMIT 7 OFFSET ?",
      [...params, term, term, term, term, term, page * 6],
    ),
    cove.sql.query("SELECT count(*) AS total FROM items WHERE status='queued'"),
  ]);
  if (rev !== revision) return;
  if (!rows.length && page) {
    page--;
    return render();
  }
  const queued = countRows[0].total;
  personalDesk ??= Boolean(queued);
  if (!queued) personalDesk = false;
  featureCount = personalDesk ? queued : passages.length;
  feature = Math.min(feature, featureCount - 1);
  const result = personalDesk
    ? await cove.sql.query(
        "SELECT * FROM items WHERE status='queued' ORDER BY CASE WHEN revisit<=? THEN 0 ELSE 1 END,CASE WHEN sample IS NULL THEN 0 ELSE 1 END,revisit,id DESC LIMIT 1 OFFSET ?",
        [date, feature],
      )
    : await cove.sql.query("SELECT id FROM items WHERE sample=?", [feature]);
  if (rev !== revision) return;
  // Another surface can archive the entry between the count and the lookup.
  if (personalDesk && !result.length) return render();
  featured = personalDesk ? result[0] : null;
  labelFeature();
  $("clip").textContent = featured
    ? t("Revisit clipping", "回看摘录")
    : result.length
      ? t("Open clipping", "查看摘录")
      : t("Clip this passage", "收藏这段摘录");
  selectButtons($("filters"), filter);
  $("items").replaceChildren();
  rows.slice(0, 6).forEach(row => {
    const n = button("", () => detail(row.id), "row");
    const body = el("span");
    body.append(
      el("strong", row.title),
      el("small", [row.clip_tags, row.note || row.passage || row.source || row.revisit].filter(Boolean).join(" · ")),
    );
    n.dataset.record = row.id;
    const marker = el("span", "", "spine");
    marker.dataset.color = row.clip_key ? row.clip_color : "plain";
    marker.setAttribute("aria-hidden", "true");
    const arrow = el("span", "›", "row-arrow");
    arrow.setAttribute("aria-hidden", "true");
    n.append(marker, body, arrow);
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
                "Save a passage or add a new clipping.",
                "收藏一段文字，或新建摘录。",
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
  if (isOpen("detail")) closeSheet();
  for (const [id, key] of [
    ["title", "title"],
    ["url", "source"],
    ["quote", "passage"],
    ["note", "note"],
  ])
    $(id).value = row?.[key] || "";
  $("url").readOnly = Boolean(row?.clip_key);
  $("quote").readOnly = Boolean(row?.clip_key);
  $("read").hidden = Boolean(row?.clip_key) || !cove.supports?.("web.readPage");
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
  $("source-preview").hidden = !current.source || !cove.supports?.("web.readPage");
  const meta = JSON.parse(current.clip_meta || "{}");
  $("article-cover").hidden=!meta.thumbnail;
  if(meta.thumbnail)$("article-cover").src=meta.thumbnail;
  else $("article-cover").removeAttribute("src");
  $("record-tags").textContent = [meta.author,meta.minutes && (meta.minutes+" min read"), current.clip_tags, meta.cover].filter(Boolean).join(" · ");
  $("record-quote").textContent = current.passage;
  if (meta.parts) {
    const parts = [];
    for (let part = 0; part < meta.parts; part++) {
      const [saved] = await cove.sql.query("SELECT body FROM article_parts WHERE item_key=? AND part=?", [rows[0].clip_key, part]);
      if (current !== rows[0]) return;
      if (saved) parts.push(saved.body);
    }
    $("record-quote").textContent = parts.length === meta.parts ? parts.join("") : current.passage + "\n\nSync pending";
  }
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
  closeSheets();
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
  if (typeof (input.passage ?? "") !== "string" || (input.passage ?? "").length > 2400)
    throw Error(t("Use a passage up to 2400 characters.", "摘录最多 2400 个字符。"));
  await cove.sql.execute(
    "INSERT INTO items(title,note,source,revisit,passage) VALUES(?,?,?,?,?)",
    [row.title, row.note, row.url, localDate(), (input.passage || "").trim()],
  );
  personalDesk = true;
  feature = 0;
  await readyShelf();
  return { text: t("Saved clipping", "已保存摘录") + " · " + row.title };
}
function updateShare() {
  const parts = [$("share-title").value];
  for (const key of ["passage", "note", "source"]) {
    const box = $("share-" + key);
    box.disabled = $("include-" + key).getAttribute("aria-checked") !== "true";
    if (!box.disabled) parts.push(box.value);
  }
  const text = draftText(parts);
  const size = byteCount(text);
  const lang = document.documentElement.lang;
  $("share-bytes").textContent = size.toLocaleString(lang) + " / 16,384 " + t("bytes", "字节");
  $("share-warning").hidden = size <= draftLimit;
  $("share-send").disabled = !text || size > draftLimit;
  return text;
}
async function start() {
  await cove.ready;
  await cove.sql.migrate(migrations);
  await initLanguage(render);
  wireDialogs();
  cove.actions.register("inbox.add", addEntry);
  cove.actions.register("inbox.browserClippings", browserClippingAction(cove.sql, render));
  cove.actions.register("inbox.queue", () => context(true));
  cove.actions.register("inbox.shelf", (input = {}) => context(false, input.search || $("search").value));
  bind($("back"), () => {
    feature = (feature + featureCount - 1) % featureCount;
    pulse($("excerpt"));
    return render();
  });
  bind($("forward"), () => {
    feature = (feature + 1) % featureCount;
    pulse($("excerpt"));
    return render();
  });
  bind($("clip"), async () => {
    if (featured) return detail(featured.id);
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
  bind($("discard"), () => closeSheet());
  bind($("read"), async () => {
    const url = normalizeEntry({ title: "Web", url: $("url").value }).url;
    if (!url)
      throw Error(
        t("Enter a public source URL first.", "请先填写公开网页的网址。"),
      );
    const result = await cove.web.readPage({ url });
    if (!result || !isOpen("editor") || $("url").value.trim() !== url) return;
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
      personalDesk = true;
      feature = 0;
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
    await cove.sql.transaction([
      { sql: "DELETE FROM article_parts WHERE item_key=(SELECT clip_key FROM items WHERE id=?)", params: [current.id] },
      { sql: "DELETE FROM items WHERE id=?", params: [current.id] },
    ]);
    await finish(t("Clipping deleted.", "摘录已删除。"), current.id);
  });
  bind($("source-preview"), async () => {
    const selected = current;
    const result = await cove.web.readPage({ url: selected.source });
    if (!result || !isOpen("detail") || current !== selected) return;
    $("source-heading").textContent = result.title || selected.title;
    $("source-address").textContent = result.url;
    $("source-text").textContent = result.text;
    modal("source-dialog", "source-close");
    $("source-dialog").scrollTop = 0;
  });
  bind($("share"), () => {
    $("share-title").value = current.title;
    for (const key of ["passage", "note", "source"]) {
      const box = $("share-" + key);
      const include = $("include-" + key);
      box.value = current[key];
      include.setAttribute("aria-checked", String(Boolean(current[key])));
      box.disabled = !current[key];
      include.closest(".share-field").hidden = !current[key];
    }
    updateShare();
    modal("share-dialog", $("share-send").disabled ? "share-heading" : "share-send");
    $("share-dialog").scrollTop = 0;
  });
  for (const toggle of $("share-dialog").querySelectorAll('[role="switch"]')) {
    bind(toggle, () => {
      toggle.setAttribute("aria-checked", String(toggle.getAttribute("aria-checked") !== "true"));
      updateShare();
    });
  }
  for (const input of $("share-dialog").querySelectorAll("input, textarea"))
    input.addEventListener("input", updateShare);
  bind($("share-send"), async () => {
    const text = updateShare();
    if ($("share-send").disabled) return;
    await cove.chat.addToDraft(text);
    closeSheet();
    closeSheet();
    notify(t("Added to your unsent chat draft.", "已加入聊天草稿。"));
  });
  for (const n of $("filters").children)
    bind(n, () => {
      filter = n.dataset.value;
      page = 0;
      return render();
    });
  bind($("clear-search"), () => {
    $("search").value = "";
    $("search").focus();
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
  function refreshDay() {
    if (document.visibilityState === "hidden" || localDate() === lastDay) return;
    lastDay = localDate();
    render().catch((e) => notify(e.message, true));
  }
  document.addEventListener("visibilitychange", refreshDay);
  const scheduleDay = () => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 50);
    setTimeout(() => { refreshDay(); scheduleDay(); }, midnight.getTime() - Date.now());
  };
  scheduleDay();
  document.body.dataset.ready = "true";
}
start().catch((e) => notify(e.message, true));
