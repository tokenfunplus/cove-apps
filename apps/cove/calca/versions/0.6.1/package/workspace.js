"use strict";
const Workspace = (() => {
  const motifs = [
    "mountain",
    "pen",
    "stack",
    "food",
    "sale",
    "chart",
    "ruler",
    "sheet",
    "spark",
  ];
  const colors = ["Blue", "Jade", "Plum", "Amber"];
  const action = (id, label, img = null, style = "") =>
    button("ws-" + id, img, label, style);
  const selected = (id) => modal.querySelector('[data-do="ws-' + id + '"]');
  const icons = (s) => (motifs.includes(s) ? s : "sheet");
  function navigation() {
    const items = sheets
      .map((data, i) => ({ data, i }))
      .sort(
        (a, b) =>
          Number(!!b.data.pinned) - Number(!!a.data.pinned) ||
          (b.data.recent || 0) - (a.data.recent || 0),
      );
    return (
      '<label class="search">' +
      icon("search") +
      '<input type="search" placeholder="' +
      t("Find a sheet") +
      '" aria-label="' +
      t("Find a sheet") +
      '"></label><nav>' +
      items
        .map(({ data, i }) =>
          button(
            "pick-" + i,
            icons(data.symbol),
            data.title.trim() || t("Untitled"),
            (i === active ? "selected " : "") + (data.pinned ? "pinned" : ""),
          ),
        )
        .join("") +
      '<p class="no-match" hidden>' +
      t("No matching sheets") +
      "</p></nav>"
    );
  }
  document.addEventListener("input", (event) => {
    if (!event.target.matches(".search input")) return;
    const query = event.target.value.trim().toLowerCase();
    const nav = event.target.parentElement.nextElementSibling;
    for (const b of nav.querySelectorAll("button"))
      b.hidden = !b.textContent.toLowerCase().includes(query);
    nav.querySelector("p").hidden = !!nav.querySelector("button:not([hidden])");
  });
  function options() {
    return (
      '<div class="tools">' +
      action("pin", sheet().pinned ? "Unpin" : "Pin sheet", "pin") +
      action("style", "Appearance", "pen") +
      action("template", "Save as template", "stack") +
      action(
        "focus",
        root.classList.contains("focus-mode") ? "Exit focus" : "Focus mode",
        "focus",
      ) +
      action("import", "Import", "import") +
      action("export", "Export", "arrow") +
      "</div>"
    );
  }
  function style() {
    const data = sheet();
    const fields = (id, items, initial) =>
      '<div class="choices">' +
      items
        .map((value, i) =>
          action(
            id + i,
            value,
            id === "motif" ? value : "tick",
            "square choice " + (initial === value ? "selected " : "") + value,
          ),
        )
        .join("") +
      "</div>";
    popup(
      "Appearance",
      "<p>" +
        t("Cover") +
        "</p>" +
        fields("motif", motifs, data.symbol) +
        "<p>" +
        t("Icon") +
        "</p>" +
        fields("symbol", motifs, data.badge || data.symbol) +
        "<p>" +
        t("Color") +
        "</p>" +
        fields("color", colors, data.color || colors[0]) +
        action("done", "Done", "tick", "primary"),
    );
    for (const [id, key, items] of [
      ["motif", "symbol", motifs],
      ["symbol", "badge", motifs],
      ["color", "color", colors],
    ]) {
      items.forEach((value, i) => {
        const b = selected(id + i);
        if (id !== "color") b.innerHTML = icon(value);
        b.onclick = () => {
          if (!data.badge) data.badge = data.symbol;
          data[key] = value;
          b.parentElement
            .querySelectorAll("button")
            .forEach((o) => o.classList.toggle("selected", o === b));
          render();
          save();
        };
      });
    }
    selected("done").onclick = () => modal.close();
  }
  function template() {
    if (custom.length >= 12) {
      modal.close();
      return notice("Remove a template first.");
    }
    popup(
      "Save as template",
      "<p>" +
        t("This saves a separate copy, including the values.") +
        '</p><input id="template-title" maxlength="45" aria-label="' +
        t("Sheet name") +
        '" value="' +
        esc(title()) +
        '">' +
        action("store", "Save copy", "tick", "primary"),
    );
    const input = $("#template-title");
    input.select();
    selected("store").onclick = () => {
      if (!input.value.trim()) return input.focus();
      const copy = portable(sheet());
      copy.title = input.value.trim();
      if (!fits(sheets, [...custom, copy])) {
        modal.close();
        return notice("Notebook full.");
      }
      custom.push(copy);
      save();
      modal.close();
      notice("Template saved");
    };
  }
  function gallery() {
    if (!custom.length) return "";
    return (
      "<h3>" +
      t("My templates") +
      '</h3><div class="gallery personal">' +
      custom
        .map(
          (c, i) =>
            "<div>" +
            button("pick-template-" + i, c.badge || c.symbol, c.title) +
            action("discard-" + i, "Delete template", "trash", "square") +
            "</div>",
        )
        .join("") +
      "</div><h3>" +
      t("Templates") +
      "</h3>"
    );
  }
  function portable(data) {
    return {
      title: data.title.trim() || t("Untitled"),
      lines: [...data.lines],
      symbol: icons(data.symbol),
      badge: icons(data.badge || data.symbol),
      color: colors.includes(data.color) ? data.color : colors[0],
      knobs: Array.isArray(data.knobs)
        ? data.knobs
            .filter((name) => typeof name === "string" && name.length <= 160)
            .slice(0, 2)
        : [],
    };
  }
  function add(data) {
    if (sheets.length >= 20) {
      modal.close();
      return notice("Remove a sheet before adding another.");
    }
    const copy = portable(data);
    if (!fits([...sheets, copy], custom)) {
      modal.close();
      return notice("Notebook full.");
    }
    sheets.unshift(copy);
    select(0);
  }
  function encode(data, kind) {
    const clean = portable(data);
    if (kind === "json")
      return JSON.stringify({ format: "calca/1", sheet: clean }, null, 2);
    if (kind === "csv") {
      // Quoted, single-column formula records. Protect spreadsheet formula prefixes.
      return [
        "Calca expression",
        ...clean.lines.map(
          (s) =>
            '"' +
            (/^[\s']*[=+@\-']/.test(s) ? "'" : "") +
            s.replaceAll('"', '""') +
            '"',
        ),
      ].join("\r\n");
    }
    return clean.lines.join("\n");
  }
  function decode(text, name = "") {
    if (typeof text !== "string" || text.length > 100000)
      throw Error("Invalid sheet");
    text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    let data;
    if (text.trim().startsWith("{") || /\.json$/i.test(name)) {
      const parsed = JSON.parse(text);
      if (parsed?.format !== "calca/1") throw Error("Invalid sheet");
      data = parsed.sheet;
    } else {
      const lines = text.replace(/\n$/, "").split("\n");
      if (lines[0] === "Calca expression") {
        lines.shift();
        for (let i = 0; i < lines.length; i++) {
          if (!/^"(?:[^"]|"")*"$/.test(lines[i])) throw Error("Invalid sheet");
          lines[i] = lines[i]
            .slice(1, -1)
            .replaceAll('""', '"')
            .replace(/^'/, "");
        }
      } else if (/\.csv$/i.test(name)) throw Error("Use a Calca CSV");
      data = {
        title: name.replace(/\.[^.]+$/, "").slice(0, 45) || t("Imported sheet"),
        lines,
      };
    }
    if (
      !Plans.isSheet(data) ||
      data.title.length > 45 ||
      /[\r\n\0]/.test(data.title)
    )
      throw Error("Invalid sheet");
    return portable(data);
  }
  function files(importing) {
    popup(
      importing ? "Import" : "Export",
      (importing
        ? action("browse", "Open file", "import")
        : '<div class="types">' +
          ["txt", "csv", "json"]
            .map((k) => action(k, k.toUpperCase()))
            .join("") +
          "</div>") +
        "<p>" +
        t(
          importing
            ? "Paste calculations or choose a TXT, Calca CSV or Calca JSON file."
            : "TXT and CSV contain formulas. JSON includes the title and appearance.",
        ) +
        "</p>" +
        '<textarea id="exchange" rows="7" spellcheck="false" aria-label="' +
        t("Calculations") +
        '" ' +
        (importing ? "" : "readonly") +
        '></textarea><p role="status" id="file-note"></p>' +
        (importing
          ? action("create", "Create sheet", "tick", "primary")
          : action("download", "Save file", "arrow", "primary")),
    );
    const box = $("#exchange"),
      msg = $("#file-note");
    let name = "",
      kind = "txt";
    if (importing) {
      const update = () => {
        selected("create").disabled = true;
        msg.textContent = "";
        if (!box.value.trim()) return;
        try {
          const data = decode(box.value, name);
          const { last, error } = Plans.inspect(data);
          msg.textContent = error
            ? t(error)
            : data.title + " · " + last.display;
          selected("create").disabled = !!error;
          selected("create").onclick = () => {
            if (!error) add(data);
          };
        } catch (e) {
          msg.textContent = t(
            e instanceof SyntaxError ? "Invalid sheet" : e.message,
          );
        }
      };
      box.oninput = () => {
        name = "";
        update();
      };
      update();
      selected("browse").onclick = async () => {
        try {
          const file = await cove.files.open();
          if (!file || !box.isConnected) return;
          name = file.name;
          box.value = file.text;
          update();
        } catch {
          msg.textContent = t("File access unavailable. Paste text instead.");
        }
      };
    } else {
      for (const key of ["txt", "csv", "json"])
        selected(key).onclick = () => {
          selected(kind).classList.remove("selected");
          kind = key;
          selected(key).classList.add("selected");
          box.value = encode(sheet(), kind);
          box.select();
          msg.textContent = "";
        };
      selected("txt").click();
      selected("download").onclick = async () => {
        try {
          const file = await cove.files.save({
            name: "Calca." + kind,
            text: box.value,
          });
          if (file?.downloaded) msg.textContent = t("Download started");
        } catch {
          msg.textContent = t(
            "File access unavailable. Copy the text instead.",
          );
          box.select();
        }
      };
    }
  }
  function move(from, to) {
    if (to < 0 || to >= lines().length || from === to) return;
    const next = [...lines()];
    next.splice(to, 0, next.splice(from, 1)[0]);
    if (
      CalcaMath.run(next).some((r) => r.error) &&
      !CalcaMath.run(lines()).some((r) => r.error)
    )
      return notice("Keep variables before their formulas.");
    beforeEdit();
    sheet().lines = next;
    changed(to);
  }
  function row(i) {
    const r = CalcaMath.run(lines())[i];
    popup(
      t("Line ") + (i + 1),
      (r.name
        ? action("rename", "Rename variable", "pen") +
          action("reference", "Reference on new line", "arrow")
        : "") +
        action("before", "Insert above", "plus") +
        action("after", "Insert below", "plus") +
        action("dup", "Duplicate line", "copy") +
        action("up", "Move up", "up") +
        action("down", "Move down", "down") +
        action("remove", "Delete line", "trash", "danger"),
    );
    selected("up").disabled = i === 0;
    selected("down").disabled = i === lines().length - 1;
    const ops = {
      before: () => insert(i),
      after: () => insert(i + 1),
      up: () => move(i, i - 1),
      down: () => move(i, i + 1),
      dup: () =>
        append(i + 1, r.name ? unique(r.name) + " = " + r.expr : lines()[i]),
      reference: () => append(lines().length, r.name),
      remove: () => {
        beforeEdit();
        lines().splice(i, 1);
        if (!lines().length) lines().push("");
        changed(Math.min(i, lines().length - 1));
      },
      rename: () => {
        popup(
          "Rename variable",
          "<p>" +
            t("References in this sheet will update together.") +
            '</p><input maxlength="120" id="rename" aria-label="' +
            t("Rename variable") +
            '" value="' +
            esc(r.name) +
            '"><p role="alert"></p>' +
            action("commit", "Rename", "tick", "primary"),
        );
        const field = $("#rename");
        field.select();
        field.onkeydown = (e) => {
          if (!e.isComposing && e.key === "Enter") selected("commit").click();
        };
        selected("commit").onclick = () => {
          try {
            const name = field.value.trim(),
              next = CalcaMath.rename(lines(), i, name);
            beforeEdit();
            sheet().lines = next;
            sheet().knobs = sheet().knobs?.map((k) =>
              k === r.name ? name : k,
            );
            modal.close();
            changed(i);
          } catch (e) {
            modal.querySelector("[role=alert]").textContent = t(e.message);
          }
        };
      },
    };
    for (const [id, fn] of Object.entries(ops)) {
      const b = selected(id);
      if (b)
        b.onclick = () => {
          modal.close();
          fn();
        };
    }
  }
  function unique(name) {
    const names = CalcaMath.run(lines()).map((r) => r.name?.toLowerCase());
    let n = 2;
    while (names.includes((name + " " + n).toLowerCase())) n++;
    return name + " " + n;
  }
  function append(i, text) {
    if (lines().length >= 60 || text.length > 160)
      return notice("Use up to 60 lines and 160 characters per line.");
    beforeEdit();
    lines().splice(i, 0, text);
    changed(i);
  }
  let drag = null;
  const folds = new WeakMap();
  function groups(rows) {
    const collapsed = folds.get(sheet()) || new Set();
    let hidden = false;
    const els = [...document.querySelectorAll(".line")];
    for (const [i, el] of els.entries()) {
      const heading = rows[i].note && lines()[i].trim();
      let fold = el.querySelector(".fold");
      if (heading) {
        const end = rows.findIndex(
          (r, k) => k > i && r.note && lines()[k].trim(),
        );
        hidden =
          collapsed.has(i) &&
          !rows.slice(i + 1, end < 0 ? undefined : end).some((r) => r.error);
        if (!fold) {
          el.insertAdjacentHTML(
            "beforeend",
            action("fold-" + i, "Toggle section", "down", "square fold"),
          );
          fold = el.querySelector(".fold");
        }
        fold.setAttribute("aria-expanded", String(!hidden));
      } else fold?.remove();
      el.hidden = !!(!heading && hidden);
    }
  }
  function expand() {
    folds.delete(sheet());
    groups(CalcaMath.run(lines()));
  }
  function bindRows() {
    folds.delete(sheet());
    const rows = [...document.querySelectorAll(".line")];
    rows.forEach((el, i) => {
      const handle = el.querySelector(".handle");
      handle.ondragstart = (e) => {
        drag = i;
        e.dataTransfer.setData("text/plain", String(i + 1));
        e.dataTransfer.effectAllowed = "move";
      };
      handle.ondragend = () => {
        drag = null;
        rows.forEach((r) => r.classList.remove("drop"));
      };
      el.ondragover = (e) => {
        if (drag !== null) {
          e.preventDefault();
          el.classList.add("drop");
        }
      };
      el.ondragleave = () => el.classList.remove("drop");
      el.ondrop = (e) => {
        if (drag !== null) {
          e.preventDefault();
          const from = drag;
          drag = null;
          el.classList.remove("drop");
          move(from, i);
        }
      };
    });
  }
  function run(id) {
    if (id.startsWith("fold-")) {
      const i = Number(id.slice(5)),
        set = folds.get(sheet()) || new Set();
      if (set.has(i)) set.delete(i);
      else set.add(i);
      folds.set(sheet(), set);
      groups(CalcaMath.run(lines()));
      return;
    }
    if (id.startsWith("row-")) return row(Number(id.slice(4)));
    if (id.startsWith("discard-")) {
      const i = Number(id.slice(8));
      popup(
        "Delete template?",
        "<p>" +
          esc(custom[i].title) +
          "</p>" +
          action("erase", "Delete template", "trash", "danger") +
          button("close", null, "Cancel"),
      );
      selected("erase").onclick = () => {
        custom.splice(i, 1);
        save();
        modal.close();
        notice("Template removed");
      };
      return;
    }
    switch (id) {
      case "pin":
        sheet().pinned = !sheet().pinned;
        modal.close();
        render();
        save();
        break;
      case "style":
        style();
        break;
      case "template":
        template();
        break;
      case "focus":
        root.classList.toggle("focus-mode");
        modal.close();
        break;
      case "import":
      case "export":
        files(id === "import");
        break;
    }
  }
  return {
    run,
    bindRows,
    move,
    groups,
    expand,
    reference: (name) => append(lines().length, name),
    navigation,
    options,
    gallery,
    add,
    encode,
    decode,
  };
})();
