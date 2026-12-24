"use strict";
function saveLayout() {
  dialog(
    tr("Save a layout"),
    `<label>${tr("Layout name")}<input name="title" value="${esc(room.title)}" required maxlength="52"></label><small>${tr("Create a separate snapshot to compare or attach in Chat. The working draft stays private.")}</small>`,
    tr("Save layout"),
    async (f) => {
      const copy = verify({ ...room, title: f.get("title").trim() });
      await save(uid(), copy.title, copy);
      room = copy;
      remember();
      paint();
      say(tr("Saved to Layouts."));
    },
  );
}
async function library(compare = false, page = 0) {
  const rows = await list(13, page * 12);
  const close = dialog(
    compare ? tr("Compare with draft") : tr("Saved layouts"),
    (rows.length
      ? rows
          .slice(0, 12)
          .map(
            (r, i) =>
              `<div class="row recorded"><button type="button" data-open="${i}">${esc(r.title)} <small>${esc(new Date(r.updated).toLocaleString(bayLanguage))}</small></button>${compare ? "" : `<button type="button" class="push edit" data-delete="${i}">${tr("Delete")}</button>`}</div>`,
          )
          .join("")
      : `<p>${tr("Save a layout to keep the current arrangement, move a few pieces, then compare the two.")}</p>`) +
      `<div class="row">${page ? `<button type="button" id="prev">${tr("Previous")}</button>` : ""}${rows.length > 12 ? `<button type="button" id="next">${tr("Next")}</button>` : ""}</div>
 <button type="button" class="outline edit" id="new">${tr("New room")}</button>${compare ? "" : `<button type="button" id="browse">${tr("Browse sample layouts")}</button>`}`,
  );
  bind("#browse", () => {
    close();
    showSamples();
  });
  bind("#prev", () => library(compare, page - 1));
  bind("#next", () => library(compare, page + 1));
  bind("#new", () => measure(true));
  bind("[data-open]", async (b) => {
    const value = await get(rows[Number(b.dataset.open)].id, false);
    if (!value) throw Error(tr("Layout no longer available. Reopen Layouts."));
    preview(
      verify(value),
      compare ? tr("Compare layouts") : tr("Saved layout"),
      tr("Open as draft"),
    );
  });
  bind("[data-delete]", async (b) => {
    const row = rows[Number(b.dataset.delete)];
    if (!(await get(row.id))) throw Error(tr("Layout no longer available."));
    confirmChange(
      tr("Delete layout?"),
      tr(
        "{0} will be removed. The open draft and earlier Chat cards stay intact.",
        row.title,
      ),
      tr("Delete"),
      async () => {
        await remove(row.id);
        await library(false);
      },
    );
  });
}
function preview(next, title, verb, variants = null) {
  const comparable = room.w === next.w && room.d === next.d;
  dialog(
    title,
    `${variants ? `<div class="variantPicker">${variants.map((_, i) => `<button type="button" data-variant="${i}">${tr("Option {0}", i + 1)}</button>`).join("")}</div><small id="variantNote"></small>` : ""}
    <div class="twins"></div>
 <div class="row"><button type="button" id="swap" class="outline">${tr("Switch view")}</button>${comparable ? `<button type="button" id="wipe" class="outline" aria-pressed="false">${tr("Overlay")}</button><button id="sameLens" type="button" class="outline" aria-pressed="false">${tr("Same camera")}</button>` : ""}
 <small>${writable() ? tr("Undo restores your draft.") : tr("Read only")}</small></div>`,
    verb,
    writable() ? () => apply(next, null) : undefined,
  );
  let three = iso,
    overlay = false,
    position = 50,
    lens = false,
    locationName;
  $("#sheet").classList.add("comparison");
  const render = () => {
    const holder = $(".twins");
    if (variants) {
      const changes = next.items.filter((o, i) =>
        ["x", "y", "r"].some((k) => room.items[i][k] !== o[k]),
      );
      for (const b of $$("[data-variant]"))
        b.setAttribute("aria-pressed", variants[+b.dataset.variant] === next);
      $("#variantNote").textContent =
        tr(
          "{0} moved · {1} fixed · {2} gaps under {3} cm",
          changes.length,
          next.items.filter((o) => o.locked).length,
          bayClearances(next, bayGapView.min).length,
          bayGapView.min,
        ) +
        (changes.length
          ? "  /  " + changes.map((o) => o.name).join(" · ")
          : "");
    }
    $("#sameLens")?.setAttribute("aria-pressed", lens);
    if (lens) {
      $("#wipe").setAttribute("aria-pressed", false);
      $("#wipe").textContent = tr("Overlay");
      bayCompare(
        holder,
        room,
        next,
        locationName,
        position,
        (name, split, redraw) => {
          locationName = name;
          position = split;
          if (redraw) render();
        },
      );
      return;
    }
    holder.classList.toggle("overlay", overlay);
    const options = [room, next];
    $("#swap").innerHTML =
      icon(three ? "plan" : "cube") + (three ? tr("Plan") : tr("3D"));
    if ($("#wipe")) {
      $("#wipe").textContent = overlay ? tr("Side by side") : tr("Overlay");
      $("#wipe").setAttribute("aria-pressed", overlay);
    }
    const titleFor = (i) =>
      `<div class="mono">${i ? tr("B · Preview") : tr("A · Draft")}</div><h3>${esc(options[i].title)}</h3>`;
    if (overlay) {
      holder.innerHTML = `<div class="pair">${options.map((r, i) => `<div>${titleFor(i)}</div>`).join("")}</div>
 <div class="wipe" style="--split:${position}%">${scene(room, three)}${scene(next, three)}<span></span><input aria-label="${tr("Reveal the draft on the left")}" type="range" id="reveal" min="0" max="100" value="${position}"></div>`;
      bind(
        "#reveal",
        (b) => {
          position = +b.value;
          $(".wipe").style.setProperty("--split", position + "%");
        },
        "input",
      );
      return;
    }
    holder.innerHTML = options
      .map((r, i) => {
        const stats = issues(r);
        return `<section>${titleFor(i)}${scene(r, three)}<b>${tr("{0} × {1} cm · {2} pieces", r.w, r.d, r.items.length)}</b><small class="${stats.length ? "error" : ""}">${
          stats.length
            ? esc(
                stats
                  .slice(0, 4)
                  .map((v) => v.msg)
                  .join(" "),
              )
            : tr("Clear footprint")
        }</small></section>`;
      })
      .join("");
  };
  render();
  bind("[data-variant]", (b) => {
    next = variants[+b.dataset.variant];
    render();
  });
  bind("#sameLens", () => {
    lens = !lens;
    render();
  });
  bind("#swap", () => {
    lens = false;
    three = !three;
    render();
  });
  bind("#wipe", () => {
    overlay = lens || !overlay;
    lens = false;
    render();
  });
}
function more() {
  const close = dialog(
    tr("Room tools"),
    `<button type="button" class="outline edit" id="new">${tr("New room")}</button><button type="button" class="edit" id="addPlan">${tr("Import floor plan")}</button><button type="button" class="edit" id="partitions">${tr("Interior walls")}</button><button type="button" id="paste" class="edit">${tr("Paste product measurements")}</button>
 <button type="button" id="draft" data-grant="chat.addToDraft">${tr("Add measurements to Chat draft")}</button>
 <button type="button" id="download" data-grant="files.save">${tr("Export layout · JSON without plan image")}</button>
 <button type="button" id="image" data-grant="media.export">${tr("Save current view · PNG")}</button>
 <button type="button" id="import" data-grant="files.open" class="edit">${tr("Open layout file")}</button>
 <button type="button" id="sample">${tr("Browse sample layouts")}</button>
 <small>${tr("Drag to arrange. Arrow keys nudge a focused piece by 1 cm, Shift by 10 cm. Select the dimensions to edit them. R rotates and D toggles distances. Drag empty space when zoomed in.")}</small>`,
  );
  bind("#new", () => measure(true));
  bind("#addPlan", () => {
    close();
    importFloorPlan();
  });
  bind("#partitions", () => {
    close();
    editPartitions();
  });
  bind("#sample", () => {
    close();
    showSamples();
  });
  bind("#download", () =>
    host.files.save({
      name: "Bay.json",
      text: JSON.stringify(
        verify(room),
        (key, value) =>
          key === "trace" || key === "views" ? undefined : value,
        2,
      ),
    }),
  );
  bind("#draft", async () => {
    await draft(summary(room));
    close();
  });
  bind("#import", async () => {
    const file = await host.files.open();
    if (!file) return;
    let r;
    try {
      r = verify(JSON.parse(file.text));
    } catch {
      throw Error(
        tr("Choose a valid Bay JSON file. The open room is unchanged."),
      );
    }
    preview(r, tr("Import layout"), tr("Use file"));
  });
  bind("#image", async () => {
    const svg = scene(room, iso),
      img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement("canvas");
    c.width = 2400;
    c.height = 1800;
    const g = c.getContext("2d"),
      p = projection(room, iso),
      s = Math.min(2220 / p.width, 1470 / p.height);
    g.fillStyle = "#f7f6ef";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#204452";
    g.font = "58px Georgia";
    g.fillText(room.title, 90, 108, 2100);
    g.font = "32px Helvetica";
    g.fillText(
      room.w +
        " × " +
        room.d +
        " cm   /   " +
        (iso ? tr("Isometric") : tr("Plan")),
      90,
      170,
    );
    g.drawImage(
      img,
      (c.width - p.width * s) / 2,
      207 + (1470 - p.height * s) / 2,
      p.width * s,
      p.height * s,
    );
    g.fillText(issues(room)[0]?.msg || tr("Clear footprint"), 90, 1720, 2150);
    await host.media.export({
      name: "Bay.png",
      dataUrl: c.toDataURL("image/png"),
    });
  });
  bind("#paste", () =>
    dialog(
      tr("Product measurements"),
      `<label>${tr("Paste a product listing")}<textarea name="source" required rows="5" placeholder="${tr("Width 140 cm, depth 72 cm")}"></textarea></label><small>${tr("You can also send highlighted dimensions from Ask Cove in your browser.")}</small>`,
      tr("Review size"),
      (f) => receive(f.get("source")),
    ),
  );
  tools();
}
function receive(text, payload) {
  if (payload?.snapshot && text.includes(mark)) {
    const restored = unpackRoom(text);
    preview(restored, tr("Saved Chat selection"), tr("Open as draft"));
    return;
  }
  const [w, d] = parseSize(text);
  editPiece(
    { ...make("box", nextId(), 0, 0), name: "", w: w || "", d: d || "" },
    text,
  );
}
async function reviewItems() {
  const items = [];
  for (const row of await list(32)) {
    const data = await get(row.id, false);
    if (!data) continue;
    const r = verify(data),
      clashes = issues(r).length,
      gap = bayClearances(r)[0];
    const item = {
      label: r.title,
      detail:
        tr("{0} × {1} cm · {2} pieces", r.w, r.d, r.items.length) +
        " · " +
        (clashes ? tr("{0} issues", clashes) : tr("clear footprint")) +
        (gap ? " · " + tr("Clearance") + " " + gap.width + " cm" : ""),
      content: packRoom(r),
    };
    if (bytes(JSON.stringify([...items, item])) > 56000) break;
    items.push(item);
  }
  return items.length
    ? { items }
    : { text: tr("Save a layout to choose it in Chat.") };
}
boot({
  start: async () => {
    await restoreLanguage();
    room = example();
    const draft = await readDraft("board");
    if (draft) {
      room = verify(draft);
      saveState = "Draft saved";
      selected = (room.items.find((o) => o.type !== "rug") || room.items[0])
        ?.id;
    }
    paint();
  },
  receive,
  reviewItems,
}).catch(fail);
