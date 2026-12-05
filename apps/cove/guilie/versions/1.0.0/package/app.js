const { esc, icon, button, ib, brand, mark, notify } = UI;
const main = document.querySelector("#app"),
  overlay = document.querySelector("#overlay");
const fields = {
  get name() {
    return L("Name", "姓名");
  },
  get people() {
    return L("People", "人数");
  },
  get session() {
    return L("Session", "场次");
  },
};
const supports = (m) => cove.supports(m);
const state = {
  rows: [],
  id: "",
  field: "name",
  filter: "all",
  query: "",
  panel: false,
  busy: false,
  modal: null,
  focusReturn: null,
};
let database;
const drafts = new Map();
const makeID = () => crypto.randomUUID();
let demoField = "people";
const sample = () =>
  L(
    "Maya Chen: Two of us for Saturday morning.\nLeo Ortiz: 1 seat for Sunday afternoon.\nNora Park: Two of us. Either afternoon works.\nAlex Wu: Three people for Saturday afternoon.",
    "林初：周六上午，我和妹妹两个人参加。\n陆舟：报名周日下午，1 位。\n阿宁：我们两个人，下午都行。\n乔木：周六上午场，3 人。",
  );
const rowByID = () => state.rows.find((r) => r.id === state.id);
const visible = () =>
  state.rows.filter(
    (r) =>
      (state.filter === "all" || (state.filter === "done") === !!r.done) &&
      (!state.query ||
        [r.name, r.session, r.source, r.quote].some((v) =>
          v.toLowerCase().includes(state.query.toLowerCase()),
        )),
  );
const picks = () => state.rows.filter((r) => r.picked && r.done);
const tag = (r) =>
  '<span class="tag ' +
  (r.done ? "ok" : "pending") +
  '"><i></i>' +
  (r.done ? L("Verified", "已核对") : L("To review", "待核对")) +
  "</span>";
const n2 = (n) => String(n).padStart(2, "0");
function readable(err) {
  const s = String(err?.message || err);
  if (/declined|cancelled|canceled/i.test(s))
    return L("Canceled. Your input is still here.", "已取消，本次输入已保留。");
  if (/external AI/i.test(s))
    return L(
      "Enable this model in Cove app settings, or use Extract rows.",
      "请在 Cove 的应用设置中启用所选模型，或使用逐行整理。",
    );
  if (
    /permission|denied|grant|not allowed|allow .* in app settings|权限/i.test(s)
  )
    return L(
      "Allow this operation in Cove app permissions, then retry.",
      "此操作需要授权。请在 Cove 的应用权限中开启后重试。",
    );
  if (/model|模型|provider|runtime/i.test(s))
    return L(
      "The model is unavailable. Configure it in Cove, or paste the source and use Extract rows.",
      "宿主模型暂不可用。请在 Cove 配置模型后重试，或用粘贴及逐行整理继续。",
    );
  return s;
}
async function loadRows() {
  const rows = [];
  let last = 0;
  for (;;) {
    const batch = await cove.sql.query(
      "SELECT r.rowid AS pos, r.*, s.title AS source FROM entries r JOIN sources s ON s.id=r.source_id WHERE r.rowid>? ORDER BY r.rowid LIMIT 8",
      [last],
    );
    rows.push(...batch);
    if (batch.length < 8) break;
    last = batch.at(-1).pos;
  }
  state.rows = rows.reverse();
  if (!rowByID()) state.id = state.rows[0]?.id || "";
}
function draftFor(r) {
  return (
    drafts.get(r.id) || {
      id: r.id,
      name: r.name,
      people: r.people,
      session: r.session,
    }
  );
}
function topBar() {
  const hasRows = !!state.rows.length,
    count = picks().length;
  return (
    '<header class="topbar">' +
    brand() +
    '<span class="brand-sub">' +
    L("Signup workspace", "报名工作台") +
    '</span><div class="actions">' +
    langButton() +
    (hasRows && supports("files.save")
      ? ib("export", L("Export verified CSV", "导出已核对的 CSV"), "download")
      : "") +
    (hasRows && supports("chat.addToDraft")
      ? button(
          "share",
          L("Share list", "分享单") + (count ? " · " + count : ""),
          "chat",
          "quiet",
        )
      : "") +
    (hasRows ? button("import", L("Import", "导入"), "add", "primary") : "") +
    "</div></header>"
  );
}
function empty() {
  return (
    '<section class="empty entry-hero"><canvas class="trace" aria-hidden="true"></canvas><div class="empty-copy"><h1>' +
    L(
      "Turn screenshots<br>into a <em>roster.</em>",
      "让报名截图<br><em>归入表格。</em>",
    ) +
    "</h1><p>" +
    L(
      "Extract names, party sizes and sessions. Trace every field back to the words it came from.",
      "提取姓名、人数和场次。点选任一字段，回看它所依据的原话。",
    ) +
    '</p><div class="inline-actions">' +
    (supports("images.extractText")
      ? button(
          "scan-first",
          L("Scan a screenshot", "识别截图"),
          "scan",
          "primary",
        )
      : button(
          "import",
          L("Import signups", "导入报名资料"),
          "add",
          "primary",
        )) +
    button("example", L("Try a sample", "试用示例"), "arrow", "quiet") +
    "</div>" +
    button(
      "import",
      L("Paste or import text", "粘贴或导入文本"),
      "paste",
      "text-link",
    ) +
    "</div>" +
    demoScanner(demoField) +
    "</section>"
  );
}
function filterbar() {
  const filters = [
    ["all", L("All", "全部"), state.rows.length],
    [
      "pending",
      L("To review", "待核对"),
      state.rows.filter((r) => !r.done).length,
    ],
    ["done", L("Verified", "已核对"), state.rows.filter((r) => r.done).length],
  ];
  return (
    '<div class="filters" aria-label="' +
    L("Filter signups", "筛选记录") +
    '">' +
    filters
      .map(([id, label, n]) =>
        button(
          "filter",
          label + " " + n,
          "",
          state.filter === id ? "active" : "",
          'data-filter="' +
            id +
            '" aria-pressed="' +
            (state.filter === id) +
            '"',
        ),
      )
      .join("") +
    "</div>"
  );
}
function summary() {
  const count = state.rows.length,
    done = state.rows.filter((r) => r.done).length,
    sources = new Set(state.rows.map((r) => r.source_id)).size;
  return (
    '<section class="mast"><canvas class="trace" aria-hidden="true"></canvas><div><span class="mast-symbol">' +
    icon("grid") +
    "</span><h1>" +
    L("Signup roster", "报名核对表") +
    "</h1><p>" +
    L(
      count +
        " signups from " +
        sources +
        (sources === 1 ? " source" : " sources"),
      "来自 " + sources + " 份资料，共 " + count + " 条报名记录",
    ) +
    '</p></div><div class="progress"><span>' +
    L("Review progress", "核对进度") +
    "</span><strong>" +
    done +
    "<small> / " +
    count +
    '</small></strong><div class="meter"><i style="width:' +
    Math.round((100 * done) / count) +
    '%"></i></div><small>' +
    L(
      count - done + " left to review",
      "还有 " + (count - done) + " 条待核对",
    ) +
    "</small></div></section>"
  );
}
function list() {
  const rows = visible();
  const td = (r, k) =>
    '<td><button type="button" class="cell ' +
    (r.id === state.id && state.field === k ? "cell-focus" : "") +
    (!r[k] ? " missing" : "") +
    '" data-action="cell" data-id="' +
    r.id +
    '" data-key="' +
    k +
    '" aria-label="' +
    esc((r.name || L("Unnamed", "未命名")) + " · " + fields[k]) +
    '">' +
    esc(
      r[k]
        ? k === "people"
          ? r[k] + L("", " 人")
          : r[k]
        : L("Unspecified", "待补充"),
    ) +
    "</button></td>";
  return (
    '<section class="sheet"><div class="sheet-head"><h2>' +
    icon("list") +
    (L("Roster", "记录") + '</h2><label class="search">') +
    icon("search") +
    ('<input id="search" type="search" placeholder="' +
      L("Find a signup", "搜索记录") +
      '" aria-label="' +
      L("Find a signup", "搜索记录") +
      '" value="') +
    esc(state.query) +
    '"></label></div>' +
    filterbar() +
    (rows.length
      ? '<table><thead><tr><th scope="col">' +
        L("#", "序") +
        '</th><th scope="col">' +
        L("Name", "姓名") +
        '</th><th scope="col">' +
        L("People", "人数") +
        '</th><th scope="col">' +
        L("Session", "场次") +
        '</th><th scope="col">' +
        L("Status", "状态") +
        "</th></tr></thead><tbody>" +
        rows
          .map(
            (r) =>
              '<tr class="' +
              (r.id === state.id ? "chosen" : "") +
              '"><td class="serial">' +
              n2(r.pos) +
              "</td>" +
              td(r, "name") +
              td(r, "people") +
              td(r, "session") +
              "<td>" +
              tag(r) +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table>"
      : '<div class="no-results">' +
        L("No matching signups. ", "没有匹配的记录。") +
        button("reset", L("Show all", "显示全部"), "", "link") +
        "</div>") +
    "</section>"
  );
}
function evidence(r) {
  const e = Guilie.parse(r.quote).evidence,
    k = state.field;
  const draft = draftFor(r),
    original = Guilie.parse(r.quote);
  const token =
    draft[k] === original[k]
      ? e[k]
      : draft[k] && r.quote.includes(draft[k])
        ? draft[k]
        : "";
  const message = token
    ? L("Matched to the source", "已定位原文依据")
    : draft[k]
      ? L(
          "Manually entered. Check against the source.",
          "人工填写，请对照原句核实。",
        )
      : L("The source leaves this field open.", "原句没有明确这一项。");
  return (
    '<div class="evidence"><div class="eyeline">' +
    icon("quote") +
    (L("Source excerpt", "来源原句") + "<span>") +
    esc(r.source) +
    "</span></div><blockquote>" +
    mark(r.quote, token) +
    "</blockquote><small>" +
    icon(token ? "check" : "info") +
    esc(message) +
    "</small></div>"
  );
}
function editor(r) {
  if (!r)
    return (
      '<aside class="review empty-review"><h2>' +
      L("Source review", "原文核对") +
      "</h2><p>" +
      L(
        "Choose a matching row to see its source.",
        "选择一条匹配的记录查看原句。",
      ) +
      "</p></aside>"
    );
  const v = draftFor(r),
    rows = visible(),
    idx = rows.findIndex((x) => x.id === r.id);
  const pagination = state.panel
    ? '<div class="pager">' +
      ib(
        "prev",
        L("Previous row", "上一条"),
        "back",
        idx <= 0 ? "disabled" : "",
      ) +
      "<span>" +
      Math.max(0, idx + 1) +
      " / " +
      rows.length +
      "</span>" +
      ib(
        "next",
        L("Next row", "下一条"),
        "next",
        idx === rows.length - 1 ? "disabled" : "",
      ) +
      "</div>"
    : tag(r);
  return (
    '<aside class="review"><div class="review-top"><h2>' +
    icon("scan") +
    (L("Review row", "逐条核对") + "</h2>") +
    pagination +
    "</div>" +
    evidence(r) +
    '<div class="form-fields">' +
    Object.entries(fields)
      .map(
        ([k, label]) =>
          '<label class="fld f-' +
          k +
          '"><span>' +
          label +
          '</span><input data-field="' +
          k +
          '" value="' +
          esc(v[k]) +
          '" ' +
          (k === "people"
            ? 'inputmode="numeric" maxlength="3"'
            : 'maxlength="' + (k === "name" ? 30 : 48) + '"') +
          ' placeholder="' +
          (k === "session"
            ? L("Unspecified", "未指定")
            : k === "people"
              ? L("People", "人数")
              : L("Enter a name", "填写姓名")) +
          '"></label>',
      )
      .join("") +
    "</div>" +
    '<div class="review-actions">' +
    button(
      "save",
      r.done ? L("Save changes", "保存修改") : L("Verify row", "确认这条记录"),
      "check",
      "primary",
    ) +
    (r.done && supports("chat.addToDraft")
      ? button(
          "pick",
          r.picked
            ? L("Unstage row", "移出分享单")
            : L("Stage for chat", "加入分享单"),
          r.picked ? "check" : "add",
          r.picked ? "selected" : "quiet",
        )
      : "") +
    ib("delete", L("Delete this row", "删除这条记录"), "trash") +
    "</div></aside>"
  );
}
function paint() {
  main.setAttribute("aria-busy", "false");
  const rows = visible(),
    r = rowByID();
  const panelHead =
    '<section class="panel-heading"><span class="panel-glyph">' +
    icon("scan") +
    "</span><div><h1>" +
    L("Review queue", "核对队列") +
    "</h1><p>" +
    L(
      state.rows.length +
        " signups · " +
        state.rows.filter((r) => !r.done).length +
        " to review",
      state.rows.length +
        " 条记录 · " +
        state.rows.filter((r) => !r.done).length +
        " 条待核对",
    ) +
    "</p></div></section>";
  document.body.classList.toggle("welcome", !state.rows.length);
  document.body.classList.toggle("compact", state.panel);
  main.innerHTML =
    topBar() +
    (!state.rows.length
      ? empty()
      : state.panel
        ? panelHead +
          filterbar() +
          (rows.length
            ? editor(rows.find((x) => x.id === state.id) || rows[0])
            : '<p class="no-results">' +
              L("No signups in this view.", "这里暂时没有记录。") +
              "</p>")
        : summary() +
          '<div class="workspace">' +
          list() +
          editor(r) +
          "</div>");
  scheduleTrace();
}
function focusEvidence(k) {
  state.field = k;
  const r = rowByID(),
    el = document.querySelector(".evidence");
  if (r && el) {
    el.outerHTML = evidence(r);
    document
      .querySelectorAll(".cell-focus")
      .forEach((e) => e.classList.remove("cell-focus"));
    document
      .querySelector('.cell[data-id="' + r.id + '"][data-key="' + k + '"]')
      ?.classList.add("cell-focus");
  }
}
function choose(id, k = "name") {
  state.id = id;
  state.field = k;
  paint();
}
function openModal(m) {
  state.focusReturn = document.activeElement?.dataset.action || "import";
  state.modal = m;
  drawModal();
  overlay.querySelector('textarea, input, [data-action="close"]')?.focus();
}
function closeModal() {
  state.modal = null;
  overlay.innerHTML = "";
  main.inert = false;
  main.querySelector('[data-action="' + state.focusReturn + '"]')?.focus();
}
function modalStatus(s) {
  const el = overlay.querySelector(".modal-status");
  if (el) el.textContent = s;
  else notify(s);
}
function drawModal() {
  const m = state.modal;
  if (!m) return;
  let content = "",
    heading = "";
  if (m.type === "import") {
    heading = L("Import signups", "导入报名资料");
    const options =
      (supports("images.extractText")
        ? button(
            "ocr",
            L("Scan image / PDF", "识别截图 / PDF"),
            "scan",
            "option",
          )
        : "") +
      (supports("files.open")
        ? button("file", L("Open text file", "读取文本文件"), "file", "option")
        : "");
    content =
      '<div class="import-options">' +
      options +
      ('</div><label class="fld"><span>' +
        L("Source name", "资料名称") +
        '</span><input id="source-name" maxlength="60" value="') +
      esc(m.title) +
      ('" placeholder="' +
        L("e.g. Weekend print workshop", "例如：周末版画工作坊") +
        '"></label><label class="fld"><span>' +
        L("Source text", "报名原文") +
        '</span><textarea id="source-text" rows="6" maxlength="7000" placeholder="' +
        L(
          "Paste signup messages, or import a file above. Separate entries with a blank line.",
          "粘贴消息，或从上方导入。保留姓名和原句，每条报名可用空行分隔。",
        ) +
        '">') +
      esc(m.text) +
      "</textarea></label>" +
      (m.rows
        ? '<div class="preview"><h3>' +
          L("Rows to import", "待加入的记录") +
          " · " +
          m.rows.length +
          "</h3>" +
          m.rows
            .map(
              (r) =>
                "<div><b>" +
                esc(r.name || L("Name missing", "姓名待补")) +
                "</b><span>" +
                esc(
                  r.people
                    ? r.people + L("", " 人")
                    : L("Count missing", "人数待补"),
                ) +
                "</span><span>" +
                esc(r.session || L("Check session", "场次待核对")) +
                "</span></div>",
            )
            .join("") +
          "</div>"
        : "") +
      '<div class="dialog-actions">' +
      (m.rows
        ? button("commit", L("Add to roster", "加入核对表"), "check", "primary")
        : button("parse", L("Extract rows", "逐行整理"), "grid", "primary")) +
      (supports("ai.generate")
        ? button("model", L("Group with AI", "模型辅助整理"), "spark", "quiet")
        : "") +
      "</div>";
  } else if (m.type === "share") {
    heading = L("Share list", "分享单");
    const selected = picks();
    content =
      '<p class="help">' +
      L(
        "Stage verified rows here. In Cove Chat, type @Rowmark, load the records and attach your selection. Open the roster card in the reply.",
        "勾选已核对的记录。在 Cove 聊天输入 @归列，加载并审阅记录后附加到消息。发送后可在回答中打开名单卡片。",
      ) +
      "</p>" +
      '<div class="share-list">' +
      (state.rows.some((r) => r.done)
        ? state.rows
            .filter((r) => r.done)
            .map(
              (r) =>
                '<label><input type="checkbox" data-pick="' +
                r.id +
                '" ' +
                (r.picked ? "checked" : "") +
                "><span><b>" +
                esc(r.name) +
                "</b><small>" +
                esc(r.source) +
                "</small></span><span>" +
                esc(r.people) +
                L(" attending · ", " 人 · ") +
                esc(r.session || L("Unspecified", "未指定")) +
                "</span></label>",
            )
            .join("")
        : "<p>" +
          L(
            "Verify a signup first to stage it for chat.",
            "先核对并确认一条记录，即可加入分享单。",
          ) +
          "</p>") +
      '</div><div class="dialog-actions">' +
      button(
        "close",
        L("Done", "完成选择") + " · " + selected.length,
        "check",
        "primary",
      ) +
      "</div>";
  } else {
    heading = L("Delete this signup?", "删除这条记录？");
    content =
      '<p class="help">' +
      L("“", "「") +
      esc(rowByID()?.name || L("Unnamed", "未命名")) +
      (L(
        "” and its verified fields will be removed from this roster.",
        "」和这条记录的核对结果将从本表移除。",
      ) +
        '</p><div class="dialog-actions">') +
      button("close", L("Keep row", "保留记录"), "", "quiet") +
      button("remove", L("Delete row", "删除记录"), "trash", "danger") +
      "</div>";
  }
  overlay.innerHTML =
    '<div class="veil"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><header><h2 id="dialog-title">' +
    heading +
    "</h2>" +
    ib("close", L("Close", "关闭"), "close") +
    "</header>" +
    content +
    '<p class="modal-status" role="status">' +
    esc(m.status || "") +
    "</p></section></div>";
  main.inert = true;
}
function syncImport() {
  const m = state.modal;
  if (m?.type === "import") {
    m.title = document.querySelector("#source-name").value.trim();
    m.text = document.querySelector("#source-text").value;
  }
}
function candidates(m) {
  m.batch = null;
  const text = m.text.trim();
  if (!text)
    throw Error(
      L("Paste or import a signup first.", "请先粘贴或导入报名原文。"),
    );
  if (text.length > 7000)
    throw Error(
      L(
        "Split this source into sections of up to 7,000 characters.",
        "请将资料分成每份 7000 字以内再整理。",
      ),
    );
  const parts = Guilie.parts(text);
  if (parts.length > 36)
    throw Error(
      L(
        "Import up to 36 rows at a time. Split this source into smaller batches.",
        "每次最多整理 36 条，请分批导入。",
      ),
    );
  return parts.map(Guilie.parse);
}
async function importAction(action) {
  syncImport();
  const m = state.modal;
  if (action === "ocr" || action === "file") {
    const result =
      action === "ocr"
        ? await cove.images.extractText()
        : await cove.files.open();
    if (!result) {
      modalStatus(
        L("Canceled. Your input is still here.", "已取消，本次输入已保留。"),
      );
      return;
    }
    if (!result.text.trim())
      throw Error(
        L(
          "No text was found. Try a clearer screenshot or paste the original.",
          "没有可整理的文字，请换一张清晰截图或粘贴原文。",
        ),
      );
    if ((m.text + result.text).length + 2 > 7000)
      throw Error(
        L(
          "This would exceed 7,000 characters. Please split the source into batches.",
          "加上已输入内容会超过 7000 字，请分批整理。",
        ),
      );
    m.text = [m.text.trim(), result.text.trim()].filter(Boolean).join("\n\n");
    if (!m.title) m.title = result.name || L("Signup screenshot", "报名截图");
    m.rows = null;
    m.status = L(
      "Text received. Correct any recognition errors before extracting rows.",
      "已读取文字，可先校正原文，再整理。",
    );
    drawModal();
    return;
  }
  if (action === "parse" || action === "model") {
    m.rows = candidates(m);
    m.status = "";
    if (action === "model") {
      try {
        const numbered = m.text
          .trim()
          .split("\n")
          .map((line, i) => i + 1 + " | " + line)
          .join("\n");
        const prompt =
          "Input lines:\n" +
          numbered +
          '\n\nReturn the names and inclusive line numbers from these signup messages in JSON. Only fill in the values. Use this shape: [{"name":"","start":0,"end":0}].';
        if (new TextEncoder().encode(prompt).length > 32000)
          throw Error(
            L(
              "This source is too large for one model request. Use the local grouping below.",
              "资料超过单次模型请求的大小，可以使用下方逐行结果。",
            ),
          );
        m.rows = Guilie.modelRows(
          await cove.ai.generate(prompt),
          m.text.trim(),
        );
        m.status = L(
          "AI grouping is ready. Check the rows against the source.",
          "模型分组已准备好，请对照原文核实。",
        );
      } catch (e) {
        m.status = readable(e);
      }
    }
    drawModal();
    return;
  }
  if (!m.rows?.length) return;
  const title = m.title || L("Signup source", "报名资料");
  m.batch ??= {
    sid: makeID(),
    rows: m.rows.map((r) => ({ ...r, id: makeID() })),
  };
  const { sid, rows } = m.batch;
  await cove.sql.transaction([
    {
      sql: "INSERT OR IGNORE INTO sources(id,title) VALUES(?,?)",
      params: [sid, title],
    },
    ...rows
      .slice()
      .reverse()
      .map((r) => ({
        sql: "INSERT OR IGNORE INTO entries(id,source_id,name,people,session,quote) VALUES(?,?,?,?,?,?)",
        params: [r.id, sid, r.name, r.people, r.session, r.quote],
      })),
  ]);
  state.filter = "all";
  state.query = "";
  await loadRows();
  if (!rows.every((row) => state.rows.some((stored) => stored.id === row.id))) {
    throw Error(
      L(
        "The roster could not be verified. Your source is still here. Retry the import.",
        "未确认记录已写入。原文已保留，可以重试导入。",
      ),
    );
  }
  state.id = rows[0].id;
  state.field = "name";
  closeModal();
  paint();
  notify(
    L(
      rows.length === 1
        ? "Added one row for review."
        : "Added " + rows.length + " rows for review.",
      "已加入 " + rows.length + " 条记录，等你核对。",
    ),
  );
}
async function storeRow() {
  const r = rowByID();
  if (!r) return;
  const v = draftFor(r),
    name = v.name.trim(),
    session = v.session.trim(),
    people = v.people.trim();
  if (!name || !/^[1-9]\d{0,2}$/.test(people)) {
    notify(
      L(
        "Enter a name and a whole-number party size from 1 to 999.",
        "请填写姓名和 1–999 之间的整数人数。",
      ),
    );
    document
      .querySelector('[data-field="' + (!name ? "name" : "people") + '"]')
      .focus();
    return;
  }
  const write = await cove.sql.execute(
    "UPDATE entries SET name=?,people=?,session=?,done=1 WHERE id=? AND name=? AND people=? AND session=?",
    [name, people, session, r.id, r.name, r.people, r.session],
  );
  if (write?.changes === 0) {
    await loadRows();
    paint();
    throw Error(
      L(
        "This row changed in another view. Your input is still here; check it before saving again.",
        "这条记录已在其他视角更改。当前输入已保留，请重新核对后保存。",
      ),
    );
  }
  if (drafts.get(r.id) === v) drafts.delete(r.id);
  await loadRows();
  if (!visible().some((x) => x.id === state.id))
    state.id = visible()[0]?.id || "";
  paint();
  notify(L("Verified changes saved.", "核对结果已保存。"));
}
async function setPick(id, value) {
  const result = await cove.sql.execute(
    "UPDATE entries SET picked=? WHERE id=? AND done=1 AND (?=0 OR picked=1 OR (SELECT COUNT(*) FROM entries WHERE picked=1)<12)",
    [value ? 1 : 0, id, value ? 1 : 0],
  );
  if (result?.changes === 0)
    throw Error(
      L(
        "Verify the row and keep your share list to 12 rows.",
        "请核对记录，并将分享单控制在 12 条以内。",
      ),
    );
  await loadRows();
  if (state.modal) drawModal();
  paint();
}
async function run(action, el) {
  if (state.busy) return;
  if (action === "close") return closeModal();
  if (action === "demo-field") {
    demoField = el.dataset.key;
    const box = main.querySelector(".scanner");
    box.outerHTML = demoScanner(demoField);
    main
      .querySelector('[data-action="demo-field"][data-key="' + demoField + '"]')
      .focus({ preventScroll: true });
    return;
  }
  if (action === "scan-first") {
    openModal({ type: "import", title: "", text: "", rows: null });
    return run("ocr", overlay.querySelector('[data-action="ocr"]'));
  }
  if (action === "import" || action === "example")
    return openModal({
      type: "import",
      title:
        action === "example"
          ? L("Print workshop · sample", "版画工作坊 · 示例")
          : "",
      text: action === "example" ? sample() : "",
      rows: null,
    });
  if (action === "share" || action === "delete")
    return openModal({ type: action });
  if (action === "cell") return choose(el.dataset.id, el.dataset.key);
  if (action === "filter" || action === "reset") {
    state.filter = el.dataset.filter || "all";
    if (action === "reset") state.query = "";
    return choose(visible()[0]?.id || "");
  }
  if (action === "prev" || action === "next") {
    const rows = visible(),
      i = rows.findIndex((r) => r.id === state.id);
    const r = rows[i + (action === "next" ? 1 : -1)];
    if (r) choose(r.id);
    return;
  }
  state.busy = true;
  el.disabled = true;
  main.setAttribute("aria-busy", "true");
  if (state.modal) {
    overlay
      .querySelectorAll("button,input,textarea")
      .forEach((x) => (x.disabled = true));
    modalStatus(
      action === "ocr"
        ? L(
            "Waiting for Cove to scan and share the text…",
            "等待 Cove 识别并分享文字…",
          )
        : action === "model"
          ? L("Grouping candidate rows…", "正在整理候选记录…")
          : L("Working…", "处理中…"),
    );
  }
  try {
    if (["ocr", "file", "parse", "model", "commit"].includes(action))
      await importAction(action);
    if (action === "language") {
      const value = Language.value === "en" ? "zh" : "en";
      await cove.sql.execute(
        "INSERT OR REPLACE INTO preferences(key,value) VALUES('language',?)",
        [value],
      );
      Language.set(value);
      paint();
      main.querySelector('[data-action="language"]').focus();
    }
    if (action === "save") await storeRow();
    if (action === "remove") {
      const r = rowByID();
      drafts.delete(r.id);
      await cove.sql.transaction([
        { sql: "DELETE FROM entries WHERE id=?", params: [r.id] },
        {
          sql: "DELETE FROM sources WHERE id=? AND NOT EXISTS(SELECT 1 FROM entries WHERE source_id=?)",
          params: [r.source_id, r.source_id],
        },
      ]);
      await loadRows();
      closeModal();
      paint();
      notify(L("Signup deleted.", "记录已删除。"));
    }
    if (action === "pick" || action === "toggle")
      await setPick(
        el.dataset.pick || state.id,
        action === "toggle" ? el.checked : !rowByID().picked,
      );
    if (action === "export") {
      const rows = state.rows.filter((r) => r.done);
      if (!rows.length)
        throw Error(
          L(
            "Verify at least one signup before exporting a CSV.",
            "请先确认至少一条记录，再导出 CSV。",
          ),
        );
      const result = await cove.files.save({
        name: L("Rowmark-roster.csv", "归列-报名名单.csv"),
        text: Guilie.csv(rows),
      });
      notify(
        result.downloaded
          ? L("CSV download started.", "已发起 CSV 下载。")
          : L("Export canceled.", "已取消导出。"),
      );
    }
  } catch (e) {
    if (state.modal) {
      if (action === "toggle") el.checked = !el.checked;
      modalStatus(readable(e));
    } else notify(readable(e));
  } finally {
    state.busy = false;
    el.disabled = false;
    main.setAttribute("aria-busy", "false");
    overlay.querySelectorAll("[disabled]").forEach((x) => (x.disabled = false));
  }
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (el) run(el.dataset.action, el);
});
document.addEventListener("change", (e) => {
  if (e.target.matches("[data-pick]")) run("toggle", e.target);
});
document.addEventListener("focusin", (e) => {
  if (e.target.dataset.field) focusEvidence(e.target.dataset.field);
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.field) {
    const r = rowByID();
    drafts.set(r.id, {
      ...draftFor(r),
      [e.target.dataset.field]: e.target.value,
    });
    focusEvidence(e.target.dataset.field);
  }
  if (e.target.id === "source-text" && state.modal?.rows) {
    syncImport();
    state.modal.rows = null;
    state.modal.status = L(
      "Source changed. Extract the rows again.",
      "原文已修改，请重新整理。",
    );
    drawModal();
    document.querySelector("#source-text").focus();
  }
  if (e.target.id === "search") {
    state.query = e.target.value;
    const matches = visible();
    if (!matches.some((r) => r.id === state.id))
      state.id = matches[0]?.id || "";
    const fresh = document.createElement("template");
    fresh.innerHTML = list();
    const slot = ".sheet table, .sheet .no-results";
    document.querySelector(slot).replaceWith(fresh.content.querySelector(slot));
    document.querySelector(".review").outerHTML = editor(rowByID());
  }
});
document.addEventListener("keydown", (e) => {
  if (!state.modal) return;
  if (e.key === "Escape" && !state.busy) {
    e.preventDefault();
    closeModal();
    return;
  }
  if (e.key !== "Tab") return;
  const focusable = [
    ...overlay.querySelectorAll("button,input,textarea"),
  ].filter((x) => !x.disabled);
  if (!focusable.length) {
    e.preventDefault();
    return;
  }
  if (e.shiftKey && document.activeElement === focusable[0]) {
    e.preventDefault();
    focusable.at(-1).focus();
  } else if (!e.shiftKey && document.activeElement === focusable.at(-1)) {
    e.preventDefault();
    focusable[0].focus();
  }
});
function surface(ctx) {
  const panel = ctx.surface === "panel" || (ctx.width > 0 && ctx.width < 660);
  if (state.panel !== panel) {
    state.panel = panel;
    if (!visible().some((r) => r.id === state.id))
      state.id = visible()[0]?.id || "";
    paint();
  }
}
async function start() {
  await cove.ready;
  database = cove.sql.migrate([
    [
      { sql: "CREATE TABLE sources(id TEXT PRIMARY KEY,title TEXT NOT NULL)" },
      {
        sql: "CREATE TABLE entries(id TEXT PRIMARY KEY,source_id TEXT NOT NULL,name TEXT NOT NULL,people TEXT NOT NULL,session TEXT NOT NULL,quote TEXT NOT NULL,done INTEGER NOT NULL DEFAULT 0,picked INTEGER NOT NULL DEFAULT 0)",
      },
    ],
    [
      {
        sql: "CREATE TABLE preferences(key TEXT PRIMARY KEY,value TEXT NOT NULL)",
      },
    ],
  ]);
  cove.actions.register("rows.selected", async () => {
    await database;
    const rows = await cove.sql.query(
      "SELECT r.*,s.title AS source FROM entries r JOIN sources s ON s.id=r.source_id WHERE r.done=1 AND r.picked=1 ORDER BY r.rowid DESC LIMIT 12",
    );
    const items = rows.map(Guilie.asItem);
    if (new TextEncoder().encode(JSON.stringify({ items })).length > 60000)
      throw Error(
        L(
          "These excerpts are long. Remove some rows from the share list.",
          "原句较长，请减少分享单中的记录。",
        ),
      );
    return { items };
  });
  await database;
  const pref = await cove.sql.query(
    "SELECT value FROM preferences WHERE key='language'",
  );
  Language.set(pref[0]?.value);
  await loadRows();
  surface(cove.ui.getContext());
  cove.ui.onContextChange(surface);
  paint();
}
start().catch((e) => {
  main.setAttribute("aria-busy", "false");
  main.innerHTML =
    '<section class="boot"><h2>' +
    L("The roster could not open", "暂时无法打开核对表") +
    "</h2><p>" +
    esc(readable(e)) +
    "</p>" +
    button("reload", L("Try again", "重新打开"), "loop") +
    "</section>";
  document.querySelector('[data-action="reload"]').onclick = () =>
    location.reload();
});
