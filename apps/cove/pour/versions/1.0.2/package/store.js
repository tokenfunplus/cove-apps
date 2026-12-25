(() => {
  "use strict";

  const cove = window.cove;
  const standalone =
    !cove && (location.protocol === "file:" || document.documentElement.dataset.standalone === "true");
  const encoder = new TextEncoder();
  const bytes = (text) => encoder.encode(text).length;
  // The host JSON encoder also escapes HTML-sensitive characters.
  const encodedSize = (data) => bytes(JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, "\\u0000"));
  const migrations = [
    [
      {
        sql: `CREATE TABLE pour_entries (
      seq INTEGER PRIMARY KEY, kind TEXT NOT NULL, id TEXT NOT NULL,
      stamp INTEGER NOT NULL, body TEXT NOT NULL, UNIQUE(kind, id)
    )`,
      },
      { sql: "CREATE INDEX pour_recent ON pour_entries (kind, stamp DESC, seq DESC)" },
    ],
  ];
  let initializing;

  async function open() {
    if (standalone) {
      // Only the separately opened demo uses browser storage.
      localStorage.getItem("pour.v1.brews");
      return;
    }
    if (!cove?.sql) throw new Error("Cove storage is unavailable. Reopen Pour in Cove.");
    await cove.ready;
    // On a paired phone this verifies the installed history before any queries.
    await cove.sql.migrate(migrations);
    if (!cove.ui?.getContext().phone) {
      cove.actions.register("brews.recent", recent);
    }
  }

  function init() {
    if (!initializing) {
      initializing = open().catch((error) => {
        initializing = undefined;
        throw error;
      });
    }
    return initializing;
  }

  function key(kind) {
    if (!["brews", "recipes", "beans", "settings"].includes(kind))
      throw new Error("Unknown journal collection.");
    return "pour.v1." + kind;
  }

  function checkId(id) {
    if (typeof id !== "string" || !id.trim()) throw new Error("This entry has no ID.");
  }

  function browserRows(kind) {
    const rows = JSON.parse(localStorage.getItem(key(kind)) ?? "[]");
    if (!Array.isArray(rows)) throw new Error("This browser could not read your Pour journal.");
    return rows;
  }

  function timestamp(item) {
    return Date.parse(item.date) || 0;
  }

  async function read(kind, count = Infinity) {
    key(kind);
    await init();
    if (standalone) {
      return browserRows(kind)
        .sort((a, b) => timestamp(b) - timestamp(a))
        .slice(0, count);
    }
    const entries = [];
    let cursor;
    let size = 100;
    while (entries.length < count) {
      const limit = Math.min(size, count - entries.length);
      const after = cursor ? " AND (stamp, seq) < (?, ?)" : "";
      const params = cursor ? [kind, cursor.stamp, cursor.seq, limit] : [kind, limit];
      let rows;
      try {
        rows = await cove.sql.query(
          `SELECT seq, stamp, body FROM pour_entries WHERE kind = ?${after}
           ORDER BY stamp DESC, seq DESC LIMIT ?`,
          params,
        );
      } catch (error) {
        // A page of large notes may exceed Cove's 256 KiB response budget.
        if (limit <= 1 || !/query result is too large/i.test(error.message)) throw error;
        size = Math.floor(limit / 2);
        continue;
      }
      for (const row of rows) entries.push(JSON.parse(row.body));
      if (rows.length < limit) break;
      cursor = rows.at(-1);
    }
    return entries;
  }

  function conflict() {
    const error = new Error(
      document.documentElement.lang.startsWith("ja")
        ? "別のウィンドウでこの記録が変更または削除されました。編集内容をコピーし、閉じて最新の記録を確認してください。"
        : document.documentElement.lang.startsWith("zh")
          ? "其他窗口已更改或移除这条记录。请先复制需要保留的内容，再关闭对话框查看最新记录。"
          : "This entry changed or was removed in another window. Copy any edits before closing this dialog to review the latest records.",
    );
    error.name = "PourConflict";
    throw error;
  }

  // Serialize the standalone demo's read-modify-write cycle across tabs.
  function browserWrite(kind, update) {
    const name = key(kind);
    const commit = () => {
      const rows = browserRows(kind);
      update(rows);
      localStorage.setItem(name, JSON.stringify(rows));
    };
    return window.navigator?.locks ? window.navigator.locks.request(name, commit) : commit();
  }

  // A null snapshot means create only. An existing snapshot must still match at write time.
  // Omitting it keeps the original upsert API. Preferences are merged field by field.
  function ensureWritable() {
    const ctx = cove?.ui?.getContext?.();
    if (ctx?.phone && (!ctx.connected || !ctx.phoneCanEdit))
      throw Error("Allow editing on your paired Mac and reconnect.");
  }
  async function put(kind, item, expected) {
    ensureWritable();
    key(kind);
    checkId(item?.id);
    const body = JSON.stringify(item);
    if (encodedSize({ body }) > 255 * 1024)
      throw new Error("This entry is too large. Shorten the notes and try again.");
    await init();
    if (standalone) {
      await browserWrite(kind, (rows) => {
        const index = rows.findIndex((row) => row.id === item.id);
        if (expected !== undefined && JSON.stringify(rows[index] ?? null) !== JSON.stringify(expected))
          conflict();
        if (
          kind === "beans" &&
          rows.some((b) => b.id !== item.id && b.name.trim().toLowerCase() === item.name.trim().toLowerCase())
        )
          conflict();
        if (index < 0) rows.unshift(item);
        else rows[index] = kind === "settings" && expected === undefined ? { ...rows[index], ...item } : item;
      });
    } else {
      const params = [timestamp(item), body, kind, item.id];
      let sql;
      if (expected) {
        sql = "UPDATE pour_entries SET stamp = ?, body = ? WHERE kind = ? AND id = ? AND body = ?";
        params.push(JSON.stringify(expected));
      } else {
        sql = "INSERT INTO pour_entries (stamp, body, kind, id) SELECT ?, ?, ?, ? WHERE 1";
      }
      if (kind === "beans") {
        sql += ` AND NOT EXISTS (SELECT 1 FROM pour_entries WHERE kind = 'beans' AND id <> ?
          AND lower(trim(json_extract(body, '$.name'))) = ?)`;
        params.push(item.id, item.name.trim().toLowerCase());
      }
      if (expected === null) sql += " ON CONFLICT(kind, id) DO NOTHING";
      if (expected === undefined) {
        sql += " ON CONFLICT(kind, id) DO UPDATE SET stamp = excluded.stamp, body = ";
        sql += kind === "settings" ? "json_patch(body, excluded.body)" : "excluded.body";
      }
      const result = await cove.sql.execute(sql, params);
      if (result.changes === 0) conflict();
    }
    return item;
  }

  async function remove(kind, id, expected) {
    ensureWritable();
    key(kind);
    checkId(id);
    await init();
    if (standalone) {
      await browserWrite(kind, (rows) => {
        const index = rows.findIndex((row) => row.id === id);
        if (expected && JSON.stringify(rows[index]) !== JSON.stringify(expected)) conflict();
        if (index >= 0) rows.splice(index, 1);
      });
    } else {
      const result = await cove.sql.execute(
        "DELETE FROM pour_entries WHERE kind = ? AND id = ?" + (expected ? " AND body = ?" : ""),
        expected ? [kind, id, JSON.stringify(expected)] : [kind, id],
      );
      if (expected && result.changes === 0) conflict();
    }
  }

  const time = (seconds) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const singleLine = (text) =>
    String(text || "")
      .replace(/\s+/g, " ")
      .trim();

  // Match the journal's local calendar day and distinguish cups logged on the same day.
  function localStamp(value) {
    if (!value || /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    const pad = (number) => String(number).padStart(2, "0");
    const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
    return day + " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
  }

  function reference(brew) {
    const {
      dose,
      water,
      temp,
      stages = [],
      bean,
      name,
      brewer,
      date,
      grind,
      duration,
      notes,
      next,
      tags,
      rating,
    } = brew;
    const count = stages.length || brew.count;
    const zh = brew.lang === "zh",
      ja = brew.lang === "ja";
    const display = (value) => ((zh || ja) && window.PourUI ? window.PourUI.label(value, brew.lang) : value);
    const label =
      singleLine(bean || display(name || brewer)) || (ja ? "ハンドドリップ" : zh ? "手冲咖啡" : "Pour-over");
    const when = [singleLine(display(brewer)), localStamp(date)].filter(Boolean).join(" · ");
    const detail = [when, dose + " g"].filter(Boolean).join(" · ");
    const lines = [
      ja
        ? `${dose} g コーヒー粉 · ${water} g お湯 · ${temp} °C · ${count} 投`
        : zh
          ? `${dose} g 咖啡粉 · ${water} g 水 · ${temp} °C · ${count} 段`
          : `${dose} g coffee · ${water} g water · ${temp} °C · ${count} pour${count === 1 ? "" : "s"}`,
    ];
    let total = 0;
    for (const stage of stages) {
      total += stage.water;
      lines.push(
        `${time(stage.at)}  +${stage.water} g → ${+total.toFixed(2)} g` +
          (ja ? " スケール表示" : zh ? " 秤上读数" : " on scale") +
          (stage.name ? " · " + singleLine(display(stage.name)) : ""),
      );
    }
    lines.push(
      when,
      brew.yieldMl &&
        (brew.method === "matsuya"
          ? ja
            ? "濃縮液 · "
            : zh
              ? "原液量 · "
              : "Concentrate · "
          : ja
            ? "抽出量 · "
            : zh
              ? "出液量 · "
              : "Coffee yield · ") +
          brew.yieldMl +
          " mL",
      brew.method === "matsuya" &&
        brew.bypassMl != null &&
        (ja ? "カップに足した湯量 · " : zh ? "杯中兑热水 · " : "Water added to cup · ") +
          brew.bypassMl +
          " mL",
      duration && (ja ? "抽出時間 · " : zh ? "总用时 · " : "Brew time · ") + time(duration),
      bean && (ja ? "豆 · " : zh ? "咖啡豆 · " : "Beans · ") + bean,
      name && (ja ? "レシピ · " : zh ? "配方 · " : "Recipe · ") + display(name),
      grind && (ja ? "挽き目 · " : zh ? "研磨 · " : "Grind · ") + display(grind),
      rating && (ja ? "評価 · " : zh ? "评分 · " : "Rating · ") + rating + "/5",
      tags?.length &&
        (ja ? "味わい · " : zh ? "风味 · " : "Taste · ") + tags.map(display).join(ja || zh ? "、" : ", "),
      notes && (ja ? "メモ · " : zh ? "笔记 · " : "Notes · ") + notes,
      next && (ja ? "次回 · " : zh ? "下次 · " : "Next time · ") + next,
    );
    return { label, detail, content: lines.filter(Boolean).join("\n") };
  }

  async function recent() {
    const items = [];
    const brews = await read("brews", 20);
    for (const brew of brews) {
      const item = reference(brew);
      if (encodedSize({ items: [item] }) > 16 * 1024) continue;
      if (encodedSize({ items: [...items, item] }) > 60 * 1024) break;
      items.push(item);
    }
    if (brews.length && !items.length) {
      throw new Error(
        brews[0].lang === "ja"
          ? "最近の抽出はいずれもチャットの上限16KiBを超えています。"
          : brews[0].lang === "zh"
            ? "近期冲煮记录都超过了聊天上下文的 16 KiB 限制。"
            : "Each recent brew exceeds the 16 KiB Chat context limit.",
      );
    }
    return { items };
  }

  const canAttach = () => Boolean(cove?.supports("chat.addToDraft"));
  const canExport = () => standalone || Boolean(cove?.supports("files.save"));

  async function attach(item) {
    const zh = item.lang === "zh";
    if (!canAttach())
      throw new Error(
        item.lang === "ja"
          ? "CoveでPourを開くと抽出をチャットに追加できます。"
          : zh
            ? "请在 Cove 中打开 Pour，将冲煮记录添加到聊天。"
            : "Open Pour in Cove to add a brew to Chat.",
      );
    const { content } = reference(item);
    if (bytes(content) > 16 * 1024)
      throw new Error(
        item.lang === "ja"
          ? "この抽出はチャットの上限16KiBを超えています。"
          : zh
            ? "此记录超过了聊天的 16 KiB 限制。"
            : "This brew exceeds the 16 KiB Chat limit.",
      );
    const result = await cove.chat.addToDraft(content);
    if (!result.ok)
      throw new Error(
        item.lang === "ja"
          ? "抽出を追加できませんでした。チャットからPourを開き直してください。"
          : zh
            ? "未能添加这杯的记录。请从聊天重新打开 Pour。"
            : "Cove could not add the brew. Reopen Pour from Chat.",
      );
    return result;
  }

  async function exportText(filename, content) {
    if (!canExport()) throw new Error("Open Pour on your Mac to export your journal.");
    if (!standalone) {
      if (bytes(content) > 1024 * 1024) throw new Error("This export exceeds Cove’s 1 MiB text file limit.");
      const result = await cove.files.save({ name: filename, text: content });
      if (!result.downloaded) throw new Error("Cove did not start the download.");
      return result;
    }
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { downloaded: true };
  }

  window.PourStore = Object.freeze({
    init,
    all: (kind) => read(kind),
    put,
    remove,
    attach,
    canAttach,
    exportText,
    canExport,
  });
})();
