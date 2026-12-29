import { $, button, element as el } from "./words.js";
import { sourceArt } from "./art.js";
import { thumbnail } from "./extras.js";
import { printMap } from "./output.js";
import { documentText } from "./input.js";

export const spaceMigration = [
  {
    sql: "CREATE TABLE board_items (id TEXT PRIMARY KEY, value TEXT NOT NULL, version INTEGER NOT NULL)",
  },
];

export function boardStore(sql) {
  return {
    async load() {
      const records = [];
      for (;;) {
        const rows = await sql.query(
          "SELECT id,value,version FROM board_items ORDER BY id LIMIT 2 OFFSET ?",
          [records.length],
        );
        records.push(...rows.map((r) => ({ id: r.id, ...JSON.parse(r.value), version: r.version })));
        if (rows.length < 2) return records;
      }
    },
    async put(row) {
      const { id, version = 0, ...data } = row;
      const value = JSON.stringify(data);
      if (new TextEncoder().encode(value).length > 64000) throw Error("Too large");
      const write = version
        ? await sql.execute(
            "UPDATE board_items SET value=?,version=version+1 WHERE id=? AND version=?",
            [value, id, version],
          )
        : await sql.execute("INSERT INTO board_items(id,value,version) VALUES(?,?,1)", [id, value]);
      if (!write?.changes) throw Error("Stale whiteboard");
      return { ...row, version: version + 1 };
    },
    async remove(row) {
      const result = await sql.execute("DELETE FROM board_items WHERE id=? AND version=?", [
        row.id,
        row.version,
      ]);
      if (!result?.changes) throw Error("Stale whiteboard");
    },
  };
}
export function createSpace({ get, shelf, open }) {
  const dialog = $("spaceDialog");
  const w = (a, b) => (get().lang === "zh" ? b : a);
  let cam = { x: 0, y: 0, z: 1 },
    session = 0;
  async function launch() {
    if (get().frozen || get().busy || dialog.open) return;
    const job = ++session,
      store = boardStore(cove.sql);
    const top = el("div", "space-head", ""),
      title = el("h2", "", ""),
      stage = el("div", "space-view", ""),
      world = el("div", "space-world", ""),
      nav = el("div", "space-nav", ""),
      footer = el("div", "space-foot", ""),
      msg = el("span", "fine", "");
    title.id = "spaceTitle";
    title.textContent = w("Whiteboard", "\u65e0\u9650\u767d\u677f");
    const close = button("×", () => dialog.close(), "close");
    close.setAttribute("aria-label", w("Close", "\u5173\u95ed"));
    const meter = el("strong", "", ""),
      pointers = new Map();
    const empty = el("div", "space-empty", "");
    empty.append(
      sourceArt(get().map),
      el("strong", "", w("Start your whiteboard", "\u521b\u5efa\u4f60\u7684\u767d\u677f")),
      el(
        "p",
        "",
        w(
          "Collect maps, images and notes in one place.",
          "\u628a\u5bfc\u56fe、\u56fe\u7247\u4e0e\u7b14\u8bb0\u653e\u5728\u4e00\u8d77。",
        ),
      ),
      button(w("Add a note", "\u6dfb\u52a0\u4fbf\u7b7e"), () => edit(newItem("note", {})), "primary"),
    );
    empty.hidden = true;
    stage.append(empty);
    let rows = [],
      drag,
      pinch,
      saving = false,
      history = [];
    top.append(title, nav, close);
    stage.append(world);
    msg.setAttribute("role", "status");
    const zoom = (factor, x = stage.clientWidth / 2, y = stage.clientHeight / 2) => {
      const z = Math.max(0.03, Math.min(3, cam.z * factor));
      cam = { x: x - ((x - cam.x) * z) / cam.z, y: y - ((y - cam.y) * z) / cam.z, z };
      paint();
    };
    function paint() {
      world.style.transform = "translate(" + cam.x + "px," + cam.y + "px) scale(" + cam.z + ")";
      stage.style.backgroundPosition = cam.x + "px " + cam.y + "px";
      stage.style.backgroundSize = 24 * cam.z + "px " + 24 * cam.z + "px";
      meter.textContent = Math.round(cam.z * 100) + "%";
    }
    function fit() {
      if (!rows.length) {
        cam = { x: 0, y: 0, z: 1 };
        paint();
        return;
      }
      const left = Math.min(...rows.map((r) => r.x)),
        right = Math.max(...rows.map((r) => r.x + width(r))),
        y = Math.min(...rows.map((r) => r.y)),
        bottom = Math.max(...rows.map((r) => r.y + 276));
      const z = Math.max(
        0.03,
        Math.min(
          1.1,
          (stage.clientWidth - 36) / (right - left),
          (stage.clientHeight - 30) / (bottom - y),
        ),
      );
      cam = {
        x: (stage.clientWidth - (left + right) * z) / 2,
        y: (stage.clientHeight - (y + bottom) * z) / 2,
        z,
      };
      paint();
    }
    function width(row) {
      return row.type === "map" ? 348 : 234;
    }
    const undo = button("↶ " + w("Undo", "\u64a4\u9500"), async () => {
      const entry = history.at(-1);
      if (!entry || saving) return;
      const live = rows.find((a) => a.id === entry.id);
      if (
        await write(entry.old ? { ...entry.old, version: live?.version || 0 } : live, !entry.old, true)
      )
        history.pop();
      undo.disabled = !history.length;
    });
    footer.append(
      msg,
      undo,
      button("−", () => zoom(0.8)),
      meter,
      button("+", () => zoom(1.25)),
      button(w("Fit", "\u9002\u5e94"), fit),
    );
    dialog.replaceChildren(top, stage, footer);
    dialog.showModal();
    dialog.onclose = () => {
      session++;
    };
    paint();
    async function load() {
      try {
        rows = await store.load();
        if (session === job) render();
        return true;
      } catch {
        msg.textContent = w("Unable to load the board.", "\u65e0\u6cd5\u8bfb\u53d6\u767d\u677f。");
        return false;
      }
    }
    async function write(row, remove = false, back = false) {
      if (saving || session !== job || !row) return false;
      const old = rows.find((a) => a.id === row.id);
      saving = true;
      try {
        if (remove) {
          await store.remove(row);
          rows = rows.filter((x) => x.id !== row.id);
        } else {
          const updated = await store.put(row);
          if (old) rows[rows.indexOf(old)] = updated;
          else rows.push(updated);
        }
        if (!back) {
          history.push({ id: row.id, old });
          if (history.length > 30) history.shift();
        }
        if (session === job) {
          render();
          if (
            !old &&
            !back &&
            (row.y * cam.z + cam.y < 0 ||
              row.x * cam.z + cam.x < 0 ||
              (row.x + width(row)) * cam.z + cam.x > stage.clientWidth ||
              (row.y + 276) * cam.z + cam.y > stage.clientHeight)
          )
            fit();
          msg.textContent = w("Saved on this device", "\u5df2\u4fdd\u5b58\u5728\u672c\u673a");
        }
        return true;
      } catch {
        await load();
        history = [];
        undo.disabled = true;
        msg.textContent = w(
          "Could not save. The latest board was reloaded.",
          "\u672a\u80fd\u4fdd\u5b58，\u5df2\u91cd\u65b0\u8f7d\u5165\u767d\u677f。",
        );
        return false;
      } finally {
        saving = false;
      }
    }
    function newItem(type, data, at) {
      const row = { id: crypto.randomUUID(), version: 0, type, ...data };
      row.x = at?.x ?? (stage.clientWidth / 2 - cam.x) / cam.z - width(row) / 2;
      row.y = at?.y ?? (stage.clientHeight / 2 - cam.y) / cam.z - 95;
      if (!at) {
        const offsets = [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ];
        let fallback;
        const available = (x, y) =>
          rows.every(
            (r) => r.x + width(r) + 12 < x || x + width(row) + 12 < r.x || Math.abs(y - r.y) > 277,
          );
        for (const [dx, dy] of offsets) {
          const x = row.x + dx * (width(row) + 82),
            y = row.y + dy * 284;
          if (!available(x, y)) continue;
          fallback ??= { x, y };
          if (
            (x + width(row)) * cam.z + cam.x > stage.clientWidth - 6 ||
            x * cam.z + cam.x < 6 ||
            y * cam.z + cam.y < 6 ||
            (y + 260) * cam.z + cam.y > stage.clientHeight
          )
            continue;
          row.x = x;
          row.y = y;
          return row;
        }
        if (fallback) return { ...row, ...fallback };
        while (!available(row.x, row.y)) row.y += 284;
      }
      return row;
    }
    function panel(label) {
      const popup = el("dialog", "space-edit", ""),
        heading = el("div", "dialoghead", "");
      const x = button("×", () => popup.close(), "close");
      x.setAttribute("aria-label", w("Close", "\u5173\u95ed"));
      heading.append(el("h2", "", label), x);
      popup.append(heading);
      dialog.append(popup);
      popup.onclose = () => popup.remove();
      popup.showModal();
      return popup;
    }
    function edit(row) {
      const popup = panel(
        row.type === "note" ? w("Sticky note", "\u4fbf\u7b7e") : w("Document", "\u6587\u6863"),
      );
      const name = el("input", "", ""),
        area = el("textarea", "", "");
      name.value = row.name || "";
      name.maxLength = 90;
      name.placeholder = w("Title", "\u6807\u9898");
      area.maxLength = 12000;
      area.rows = row.type === "note" ? 6 : 14;
      area.value = row.text || "";
      area.placeholder = w("Write here…", "\u8f93\u5165\u5185\u5bb9…");
      area.id = "spaceText";
      const warning = el("div", "fine", "");
      warning.setAttribute("role", "alert");
      const save = button(
        w("Save", "\u4fdd\u5b58"),
        async () => {
          if (!area.value.trim()) return area.focus();
          save.disabled = true;
          if (await write({ ...row, name: name.value.trim(), text: area.value.trim() })) popup.close();
          else {
            warning.textContent = w(
              "The board changed or the write failed. Keep your edits in a separate copy.",
              "\u767d\u677f\u5df2\u66f4\u65b0\u6216\u5199\u5165\u5931\u8d25，\u53ef\u5c06\u4fee\u6539\u53e6\u5b58\u4e3a\u526f\u672c。",
            );
            row = newItem(row.type, {});
            save.textContent = w("Save a copy", "\u53e6\u5b58\u4e3a\u526f\u672c");
            save.disabled = false;
          }
        },
        "primary",
      );
      save.id = "spaceSave";
      popup.append(name, area, warning, save);
      area.focus();
    }
    const choice = async () => {
      const popup = panel(w("Insert saved map", "\u63d2\u5165\u56fe\u5e93\u5bfc\u56fe"));
      try {
        const all = await shelf().listMaps();
        for (const m of all)
          popup.append(
            button(m.title, async () => {
              if (await write(newItem("map", { mapID: m.id }))) popup.close();
            }),
          );
        if (!all.length)
          popup.append(
            el(
              "p",
              "fine",
              w(
                "Save a map to your library first.",
                "\u8bf7\u5148\u5c06\u5bfc\u56fe\u4fdd\u5b58\u5230\u56fe\u5e93。",
              ),
            ),
          );
      } catch {
        popup.append(el("p", "fine", w("Maps unavailable", "\u65e0\u6cd5\u8bfb\u53d6\u5bfc\u56fe")));
      }
    };
    const input = el("input", "", "");
    input.type = "file";
    input.hidden = true;
    input.id = "spaceFile";
    input.accept = ".md,.txt,.docx,.csv,.json,image/png,image/jpeg,image/webp";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      input.value = "";
      try {
        if (f.size > 12 * 1024 * 1024) throw Error();
        if (f.type.startsWith("image/"))
          await write(newItem("image", { name: f.name.slice(0, 90), data: await thumbnail(f, 600) }));
        else {
          const text = /\.docx$/i.test(f.name)
            ? await documentText(new Uint8Array(await f.arrayBuffer()))
            : await f.text();
          if (!text.trim() || text.length > 12000 || text.includes("\0")) throw Error();
          if (job === session) edit(newItem("doc", { name: f.name, text }));
        }
      } catch {
        msg.textContent = w(
          "Use a supported file up to 12 MiB or 12,000 characters.",
          "\u6587\u4ef6\u9700\u5c0f\u4e8e 12 MiB，\u6587\u6863\u6700\u591a 12,000 \u5b57。",
        );
      }
    };
    nav.append(
      button("+ " + w("Map", "\u5bfc\u56fe"), choice),
      button("+ " + w("Note", "\u4fbf\u7b7e"), () => edit(newItem("note", {}))),
      button("+ " + w("Image / file", "\u56fe\u7247\u6216\u6587\u6863"), () => input.click()),
      input,
    );
    async function drawMap(row, card, header) {
      try {
        const map = await shelf().readMap(row.mapID);
        if (!map || !card.isConnected) throw Error();
        header.textContent = map.title;
        const image = printMap(map, undefined, false, true);
        image.style.width = "100%";
        image.style.height = "165px";
        image.style.objectFit = "contain";
        card.append(image);
        card.append(
          button(w("Open map ↗", "\u6253\u5f00\u5bfc\u56fe ↗"), () => {
            dialog.close();
            void open(row.mapID);
          }),
        );
      } catch {
        header.textContent = w("Map unavailable", "\u5bfc\u56fe\u4e0d\u53ef\u7528");
      }
    }
    function render() {
      undo.disabled = !history.length;
      world.replaceChildren();
      empty.hidden = !!rows.length;
      for (const row of rows) {
        const card = el("article", "space-item", ""),
          head = el("div", "space-grab", ""),
          name = el("strong", "", row.name || w("Note", "\u4fbf\u7b7e"));
        const remove = button("×", () => write(row, true));
        remove.setAttribute("aria-label", w("Remove from board", "\u79fb\u51fa\u767d\u677f"));
        card.dataset.type = row.type;
        card.style.width = width(row) + "px";
        card.style.left = row.x + "px";
        card.style.top = row.y + "px";
        card.dataset.id = row.id;
        head.append(name, remove);
        card.append(head);
        world.append(card);
        if (row.type === "map") void drawMap(row, card, name);
        else if (row.type === "image") {
          const img = el("img", "", "");
          img.alt = row.name;
          img.src = row.data;
          card.append(img);
        } else {
          const text = button(row.text, () => edit(row), "space-text");
          card.append(text);
        }
      }
      msg.textContent = rows.length
        ? w("Drag a title to move", "\u62d6\u52a8\u6807\u9898\u79fb\u52a8")
        : w(
            "Add your first map, image or note",
            "\u63d2\u5165\u5bfc\u56fe、\u56fe\u7247\u6216\u4fbf\u7b7e",
          );
    }
    stage.onwheel = (e) => {
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.002), e.clientX - r.left, e.clientY - r.top);
    };
    stage.ondblclick = (e) => {
      if (!e.target.closest(".space-item,button")) {
        const r = stage.getBoundingClientRect();
        edit(
          newItem(
            "note",
            {},
            { x: (e.clientX - r.left - cam.x) / cam.z, y: (e.clientY - r.top - cam.y) / cam.z },
          ),
        );
      }
    };
    const distance = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    stage.onpointerdown = (e) => {
      if (e.target.closest("button") || e.button !== 0 || saving) return;
      const x = e.clientX,
        y = e.clientY;
      pointers.set(e.pointerId, { x, y });
      stage.setPointerCapture(e.pointerId);
      const card = e.target.closest(".space-item");
      if (pointers.size === 2) {
        pinch = distance();
        if (drag?.next) render();
        drag = null;
        return;
      }
      drag = { x, y, card, row: rows.find((r) => r.id === card?.dataset.id), cam: { ...cam } };
    };
    stage.onpointermove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const d = distance();
        if (pinch && d) zoom(d / pinch);
        pinch = d;
        return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (drag.row) {
        drag.next = { ...drag.row, x: drag.row.x + dx / cam.z, y: drag.row.y + dy / cam.z };
        drag.card.style.left = drag.next.x + "px";
        drag.card.style.top = drag.next.y + "px";
      } else {
        cam.x = drag.cam.x + dx;
        cam.y = drag.cam.y + dy;
        paint();
      }
    };
    stage.onpointerup = stage.onpointercancel = (e) => {
      pointers.delete(e.pointerId);
      if (drag?.next) {
        if (e.type === "pointerup") void write(drag.next);
        else render();
      }
      drag = null;
    };
    if ((await load()) && job === session) fit();
  }
  return { open: launch };
}
