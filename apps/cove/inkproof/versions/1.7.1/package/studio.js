"use strict";
const $ = (id) => document.getElementById(id);
let project = Ink.fresh(),
  baseline,
  queue = Promise.resolve(),
  dirty = 0,
  savedChange = 0;
let lastFocus = null,
  toastTimer,
  lifted = -1,
  pendingEdit = null,
  layerDown = false;
const t = (key) => InkLocale.text(project.language, key);
const roles = () => t("roles");
const make = (tag, text, className) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
};
const button = (text, fn, style = "secondary") => {
  const el = make("button", text, style);
  el.type = "button";
  el.addEventListener("click", fn);
  return el;
};
const symbols = {
  edit: '<path d="m4 15-1 4 4-1L18 7l-3-3ZM12.5 6.5l3 3"/>',
  lock: '<rect x="4.5" y="9" width="12" height="10" rx="2"/><path d="M7 9V6a3.5 3.5 0 0 1 7 0v3"/>',
  unlock:
    '<rect x="4.5" y="9" width="12" height="10" rx="2"/><path d="M7 9V6a3.5 3.5 0 0 1 6.5-1.8"/>',
};
function icon(el, key) {
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 21 21" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' +
    symbols[key] +
    "</svg>";
}
function note(message, sticky = false) {
  clearTimeout(toastTimer);
  $("system").textContent = message;
  if (!sticky)
    toastTimer = setTimeout(() => {
      $("system").textContent = "";
    }, 3600);
}
function showError(error) {
  const message = t("failed") + " " + String(error?.message || error);
  if ($("dialog").open) {
    let line = $("dialog-body").querySelector(".feedback");
    if (!line) {
      line = make("p", "", "feedback");
      line.setAttribute("role", "alert");
      $("dialog-body").append(line);
    }
    line.textContent = message;
  } else note(message, true);
}
function adopt(row) {
  const sameDraft = baseline?.id === row.id;
  baseline = row;
  if (sameDraft && Drafts.same(project, row.value)) return;
  project = Ink.record(row.value);
  previousPhotoB = null;
  render();
}
async function saveDraft() {
  while (savedChange !== dirty) {
    const change = dirty,
      local = Ink.record(project),
      original = baseline;
    const row = await Drafts.save(original, local);
    if (change === dirty) {
      adopt(row);
    } else if (row.id === original.id && Drafts.same(row.value, local)) {
      baseline = row;
    } else {
      // More input arrived while a merge was in flight. Rebase those new edits
      // from the exact version the user saw, even if the working palette changed.
      baseline = { id: original.id, value: local, revision: -1 };
    }
    savedChange = change;
    if (row.notice) note(t(row.notice));
  }
}
function changed({ keepPhotoUndo = false } = {}) {
  if (!keepPhotoUndo) previousPhotoB = null;
  dirty++;
  queue = queue.then(saveDraft).catch(showError);
}
async function sync() {
  await queue;
  if (savedChange !== dirty) {
    const retry = queue.then(saveDraft);
    queue = retry.catch(showError);
    await retry;
  }
}
let checking = false;
async function refreshDraft(inTools = false) {
  const idle = () =>
    baseline && savedChange === dirty && (!$("dialog").open || inTools);
  if (!idle()) return;
  const original = baseline,
    change = dirty;
  const [row] = await cove.sql.query("SELECT revision FROM studio WHERE id=1");
  if (row.revision === original.revision) return;
  const latest = await Drafts.read();
  if (idle() && original === baseline && change === dirty) adopt(latest);
}
async function checkOtherViews() {
  if (checking || document.hidden || $("dialog").open) return;
  checking = true;
  try {
    await refreshDraft();
  } catch (error) {
    showError(error);
  } finally {
    checking = false;
  }
}
let switching = false;
async function replaceWorking(value) {
  if (switching) return;
  switching = true;
  $("dialog").inert = true;
  try {
    await sync();
    adopt(await Drafts.replace(value));
    closeSheet();
    note(t("previousSaved"));
  } finally {
    switching = false;
    $("dialog").inert = false;
  }
}
$("dialog").addEventListener("cancel", (event) => {
  if (switching) event.preventDefault();
});
function translate() {
  const locale = InkLocale.languages[project.language];
  document.documentElement.lang = locale.tag;
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = t(el.dataset.t)));
  document.querySelectorAll("[data-title]").forEach((el) => {
    el.title = t(el.dataset.title);
    el.setAttribute("aria-label", el.title);
  });
  $("language").querySelector(".language-name").textContent = locale.name;
  $("language").querySelector(".language-short").textContent = locale.short;
  $("language").setAttribute("aria-label", t("picker") + " · " + locale.name);
  $("language").title = t("picker") + " · " + locale.name;
  $("layouts").setAttribute("aria-label", t("format"));
}
function segments(node, items, selected, choose) {
  node.replaceChildren(
    ...items.map(([key, label]) => {
      const b = button(label, () => choose(key), "");
      b.dataset.key = key;
      b.setAttribute("aria-pressed", String(key === selected));
      return b;
    }),
  );
}
let transitionFrame = 0;
let separation = null;
let sourceUrl = null,
  sourceImage = null;
function paint(animate = false) {
  const url = project.imageSource || null;
  if (url !== sourceUrl) {
    sourceUrl = url;
    sourceImage = null;
    if (url)
      Artwork.decode(url)
        .then((img) => {
          if (sourceUrl === url) {
            sourceImage = img;
            paint();
          }
        })
        .catch(() => {
          if (sourceUrl === url) note(t("imageError"), true);
        });
  }
  Press.draw($("art"), project, {
    image: sourceImage,
    refresh: paint,
    hidden: separation ? -1 : lifted,
    separation,
  });
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("art").animate(
      [
        { opacity: 0.77, transform: "translateX(1px)" },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 165, easing: "ease-out" },
    );
}
function selectProof(key) {
  if (key === project.active) return;
  project.active = key;
  changed({ keepPhotoUndo: true });
  render(true);
}
function lift(index) {
  if (lifted === index) return;
  const ink = index < 0 ? lifted : index;
  const start = separation?.ink === ink ? separation.amount : index < 0 ? 1 : 0;
  const finish = index < 0 ? 0 : 1;
  lifted = index;
  cancelAnimationFrame(transitionFrame);
  separation = null;
  if (
    (ink === 1 || ink === 2) &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const began = performance.now();
    const tick = (now) => {
      const elapsed = Math.min(1, (now - began) / 155);
      separation =
        elapsed < 1
          ? { ink, amount: start + (finish - start) * (1 - (1 - elapsed) ** 3) }
          : null;
      paint();
      if (elapsed < 1) transitionFrame = requestAnimationFrame(tick);
    };
    transitionFrame = requestAnimationFrame(tick);
  } else paint();
  document
    .querySelectorAll(".ink-row")
    .forEach((el, i) => el.classList.toggle("lift", i === index));
}
function release() {
  if (layerDown) {
    layerDown = false;
    lift(-1);
  }
}
function inks() {
  const colors = project.proofs[project.active];
  const rows = colors.map((color, i) => {
    const row = make("div", undefined, "ink-row");
    row.style.backgroundColor = color;
    row.style.color = Ink.labelInk(color);
    const hold = button("", () => {}, "ink-plate");
    hold.setAttribute("aria-label", t("hold").replace("{ink}", roles()[i]));
    const names = make("span"),
      standard = Ink.fresh().proofs.A[i] === color;
    names.append(
      make("strong", standard ? t("inks")[i] : roles()[i]),
      make("small", standard ? roles()[i] : t("custom")),
    );
    hold.append(names, make("code", color));
    hold.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      hold.setPointerCapture(e.pointerId);
      layerDown = true;
      lift(i);
    });
    hold.addEventListener("lostpointercapture", release);
    hold.addEventListener("pointerup", release);
    hold.addEventListener("pointercancel", release);
    hold.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        layerDown = true;
        lift(i);
      }
    });
    hold.addEventListener("keyup", release);
    hold.addEventListener("blur", release);
    const lock = button(
      "",
      () => {
        project.locks[i] = !project.locks[i];
        if (project.locks[i])
          project.proofs[project.active === "A" ? "B" : "A"][i] = color;
        changed();
        render();
        $("inks")
          .children[i].querySelector(".lock")
          .focus({ preventScroll: true });
      },
      "ink-control lock",
    );
    const lockLabel =
      t(project.locks[i] ? "unlock" : "lock") + " " + roles()[i];
    lock.title = lockLabel;
    lock.setAttribute("aria-label", lockLabel);
    lock.setAttribute("aria-pressed", String(project.locks[i]));
    icon(lock, project.locks[i] ? "lock" : "unlock");
    const edit = button("", () => editInk(i), "ink-control edit");
    edit.disabled = project.locks[i];
    edit.title = t("color") + " · " + roles()[i];
    edit.setAttribute("aria-label", edit.title);
    icon(edit, "edit");
    row.append(hold, lock, edit);
    return row;
  });
  $("inks").replaceChildren(...rows);
  const ratio = Ink.contrast(colors[0], colors[2]);
  $("aa").style.color = colors[2];
  $("aa").style.background = colors[0];
  $("ratio").textContent = InkLocale.ratio(project.language, ratio);
  $("contrast-note").textContent = t("readable");
  document
    .querySelectorAll(".registration i")
    .forEach((e, i) => (e.style.background = colors[i]));
}
let previousPhotoB = null;
function setPhotoB(colors) {
  if (colors.some((color, i) => color !== project.proofs.B[i])) {
    previousPhotoB = {
      project,
      colors: project.proofs.B.slice(),
      active: project.active,
    };
  }
  project.proofs.B = colors;
  project.active = "B";
}
$("photo-b").onclick = async () => {
  if (!project.imageSource || project.locks.every(Boolean)) return;
  const target = project,
    crop = target.artwork.crop,
    url = target.imageSource;
  try {
    const img =
      sourceUrl === url && sourceImage
        ? sourceImage
        : await Artwork.decode(url);
    if (
      project !== target ||
      project.imageSource !== url ||
      project.artwork?.crop !== crop
    )
      return;
    setPhotoB(Artwork.paletteFromCrop(img, crop, project));
    changed({ keepPhotoUndo: true });
    render(true);
  } catch (error) {
    showError(error);
  }
};
$("undo-photo-b").onclick = () => {
  if (previousPhotoB?.project !== project) return;
  project.proofs.B = previousPhotoB.colors;
  project.active = previousPhotoB.active;
  previousPhotoB = null;
  changed();
  render(true);
  $("photo-b").focus();
};
function render(animate = false) {
  $("photo-b").hidden = !project.imageSource;
  $("photo-b").disabled = project.locks.every(Boolean);
  $("photo-b").title = t($("photo-b").disabled ? "allLocked" : "photoB");
  $("undo-photo-b").hidden = previousPhotoB?.project !== project;

  translate();
  $("set-name").textContent = project.name;
  $("print-caption").textContent =
    project.title + "   /   " + t(project.layout);
  $("art").parentElement.dataset.format = project.layout;
  $("art").parentElement.dataset.photo = String(Boolean(project.artwork));
  segments(
    $("layouts"),
    Ink.layouts.map((k) => [k, t(k)]),
    project.layout,
    (key) => {
      project.layout = key;
      changed();
      render(true);
      $("layouts")
        .querySelector("[aria-pressed=true]")
        .focus({ preventScroll: true });
    },
  );
  segments(
    $("variants"),
    ["A", "B"].map((k) => [k, t("proof") + " " + k]),
    project.active,
    (key) => {
      selectProof(key);
      $("variants")
        .querySelector("[aria-pressed=true]")
        .focus({ preventScroll: true });
    },
  );
  inks();
  paint(animate);
}
function openSheet(title) {
  const dialog = $("dialog");
  if (!dialog.open) lastFocus = document.activeElement;
  $("dialog-title").textContent = title;
  const body = $("dialog-body");
  body.className = "dialog-stack";
  body.onkeydown = null;
  body.replaceChildren();
  if (!dialog.open) dialog.showModal();
  return body;
}
function closeSheet() {
  if ($("dialog").open) $("dialog").close();
}
$("close").addEventListener("click", closeSheet);
$("dialog").addEventListener("close", () => {
  pendingEdit = null;
  if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
});
function field(parent, label, value, maxLength) {
  const wrap = make("label", label);
  const input = make("input");
  input.type = "text";
  input.maxLength = maxLength;
  input.value = value;
  wrap.append(input);
  parent.append(wrap);
  return input;
}
function issue(body, text) {
  let p = body.querySelector(".feedback");
  if (!p) {
    p = make("p", "", "feedback");
    p.setAttribute("role", "alert");
    body.append(p);
  }
  p.textContent = text;
}
function editInk(index) {
  const body = openSheet(t("color") + " · " + roles()[index]);
  const preview = make("div", undefined, "color-sample");
  body.append(preview);
  const original = project.proofs[project.active][index];
  const input = field(body, t("hex"), original, 7);
  const sliders = t("rgb").map((label, i) => {
    const wrap = make("label", label),
      slider = make("input");
    slider.type = "range";
    slider.min = 0;
    slider.max = 255;
    slider.addEventListener("input", () => {
      const values = sliders.map((el) =>
        (+el.value).toString(16).padStart(2, "0"),
      );
      input.value = "#" + values.join("").toUpperCase();
      preview.style.background = input.value;
    });
    wrap.append(slider);
    body.append(wrap);
    return slider;
  });
  const update = () => {
    const color = Ink.hex(input.value.trim());
    if (color) {
      preview.style.background = color;
      sliders.forEach(
        (s, i) => (s.value = parseInt(color.slice(1 + i * 2, 3 + i * 2), 16)),
      );
    }
  };
  input.addEventListener("input", update);
  update();
  body.append(
    button(
      t("apply"),
      () => {
        const value = Ink.hex(input.value.trim());
        if (!value) return issue(body, t("hexError"));
        project.proofs[project.active][index] = value;
        changed();
        closeSheet();
        render(true);
        $("inks")
          .children[index].querySelector(".edit")
          .focus({ preventScroll: true });
      },
      "primary",
    ),
  );
  input.focus({ preventScroll: true });
  input.select();
}
function editCopy() {
  const body = openSheet(t("editCopy"));
  const original = {
    name: project.name,
    title: project.title,
    caption: project.caption,
  };
  const name = field(body, t("name"), project.name, 48),
    title = field(body, t("title"), project.title, 54),
    caption = field(body, t("caption"), project.caption, 86);
  body.append(
    button(
      t("apply"),
      () => {
        if (!name.value.trim() || !title.value.trim())
          return issue(body, t("required"));
        for (const [key, input] of Object.entries({ name, title, caption })) {
          if (input.value.trim() !== original[key])
            project[key] = input.value.trim();
        }
        changed();
        closeSheet();
        render(true);
      },
      "primary",
    ),
  );
  name.focus({ preventScroll: true });
}
$("copy-edit").onclick = editCopy;
$("name-edit").onclick = editCopy;
$("language").onclick = () => {
  const body = openSheet(t("picker"));
  body.classList.add("language-list");
  for (const [id, locale] of Object.entries(InkLocale.languages)) {
    const selected = project.language === id;
    const option = button(
      locale.name,
      () => {
        if (!selected) {
          project.language = id;
          changed();
          render();
        }
        closeSheet();
      },
      "secondary",
    );
    option.lang = locale.tag;
    option.setAttribute("aria-pressed", String(selected));
    body.append(option);
  }
  body.querySelector('[aria-pressed="true"]').focus();
  body.onkeydown = (event) => {
    const buttons = Array.from(body.children);
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const move = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[
      event.key
    ];
    if (move) {
      event.preventDefault();
      buttons[(index + move + buttons.length) % buttons.length].focus();
    }
  };
};
const remixes = [
  ["#26152D", "#F04F91", "#E4F553", "#F5F0E5"],
  ["#182E32", "#FF895E", "#F7CE82", "#F0EAD8"],
  ["#252450", "#FC6653", "#BDDFF6", "#FFF3DA"],
  ["#28391B", "#E8AD56", "#E9FAAE", "#F3E8C8"],
  ["#351D31", "#B9ADFF", "#FEB9BC", "#F5ECDB"],
];
$("remix").onclick = () => {
  const open = project.locks.flatMap((locked, i) => (locked ? [] : [i]));
  if (!open.length) return note(t("allLocked"));
  const colors = project.proofs[project.active];
  const last = remixes.findIndex((p) => open.every((i) => p[i] === colors[i]));
  const next = remixes[(last + 1) % remixes.length];
  open.forEach((i) => (colors[i] = next[i]));
  changed();
  render(true);
};
async function action(btn, fn) {
  if (btn.disabled) return;
  btn.disabled = true;
  const text = btn.textContent;
  btn.textContent = t("wait");
  try {
    await fn();
  } catch (error) {
    showError(error);
  } finally {
    btn.textContent = text;
    btn.disabled = false;
  }
}
function tool(body, title, fn, kind = "secondary") {
  const btn = button(title, () => action(btn, fn), kind);
  body.append(btn);
  return btn;
}
function strip(colors) {
  const el = make("div", undefined, "swatch-strip");
  colors.forEach((color) => {
    const chip = make("i");
    chip.style.background = color;
    el.append(chip);
  });
  return el;
}
async function writeEdition(value) {
  const { imageSource = null, ...payload } = value;
  await cove.sql.execute(
    "INSERT INTO editions (id,name,payload,updated,image_source) VALUES (?,?,?,?,?)",
    [
      crypto.randomUUID(),
      value.name,
      JSON.stringify(payload),
      Date.now(),
      imageSource,
    ],
  );
}
$("save").onclick = () => {
  const body = openSheet(t("save"));
  const name = field(body, t("name"), project.name, 48);
  body.append(strip(project.proofs[project.active]));
  tool(
    body,
    t("save"),
    async () => {
      if (!name.value.trim()) return issue(body, t("required"));
      const copy = Ink.record({ ...project, name: name.value.trim() });
      await writeEdition(copy);
      project.name = copy.name;
      changed();
      closeSheet();
      render();
      note(t("saved"));
    },
    "primary",
  );
  name.focus({ preventScroll: true });
  name.select();
};
async function library() {
  const body = openSheet(t("library"));
  tool(body, t("newSet"), async () => {
    const lang = project.language;
    const copy = Ink.fresh();
    copy.language = lang;
    copy.name = t("fresh");
    await replaceWorking(copy);
  });
  const search = field(body, t("searchEditions"), "", 48);
  const list = make("div", undefined, "dialog-stack");
  body.append(list);
  async function loadPage(offset = 0) {
    const ticket = Symbol();
    pendingEdit = ticket;
    const rows = await cove.sql.query(
      "SELECT id,name,payload,updated,reason FROM editions WHERE instr(lower(name || ' ' || json_extract(payload,'$.title')),lower(?))>0 ORDER BY updated DESC,id DESC LIMIT 25 OFFSET ?",
      [search.value.trim(), offset],
    );
    if (pendingEdit !== ticket || !list.isConnected || !$("dialog").open)
      return;
    list.replaceChildren(
      make(
        "p",
        rows.length ? t("noEdit") : t(search.value ? "noMatches" : "empty"),
      ),
    );
    for (const row of rows.slice(0, 24)) {
      const value = Ink.record(JSON.parse(row.payload));
      if (!value) continue;
      const entry = make("div", undefined, "library-entry");
      if (row.reason) {
        const date = new Date(row.updated).toLocaleString(
          InkLocale.languages[project.language].tag,
          {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          },
        );
        const label = make(
          "small",
          t(row.reason) + " · " + date + " · " + row.name,
          "draft-origin",
        );
        label.id = "draft-" + row.id;
        entry.append(label);
      }
      const line = make("div", undefined, "item-line");
      const load = button(row.reason ? value.title : row.name, async () => {
        try {
          if (value.artwork) {
            const [stored] = await cove.sql.query(
              "SELECT image_source FROM editions WHERE id=?",
              [row.id],
            );
            if (pendingEdit !== ticket || !load.isConnected) return;
            if (!stored || !Artwork.isSource(stored.image_source))
              throw Error(t("imageError"));
            value.imageSource = stored.image_source;
          }
          value.language = project.language;
          await action(load, () => replaceWorking(value));
        } catch (error) {
          showError(error);
        }
      });
      const del = button(
        t("delete"),
        async () => {
          const confirm = openSheet(t("remove"));
          confirm.append(make("p", row.reason ? value.title : row.name));
          tool(
            confirm,
            t("delete"),
            async () => {
              await cove.sql.execute("DELETE FROM editions WHERE id=?", [
                row.id,
              ]);
              await library();
              note(t("removed"));
            },
            "primary",
          );
          tool(confirm, t("cancel"), library);
        },
        "plain",
      );
      if (row.reason) load.setAttribute("aria-describedby", "draft-" + row.id);
      line.append(load, del);
      entry.append(strip(value.proofs[value.active]), line);
      list.append(entry);
    }
    if (offset)
      tool(list, t("newer"), () => loadPage(Math.max(0, offset - 24)));
    if (rows.length > 24) tool(list, t("older"), () => loadPage(offset + 24));
  }
  search.addEventListener("input", () => loadPage().catch(showError));
  await loadPage();
}
$("library").onclick = () => library().catch(showError);
function reviewColors(value, title, wholeProject = false) {
  const body = openSheet(t(title));
  body.append(
    make("p", value.name),
    strip(value.proofs[value.active]),
    make("p", value.proofs[value.active].join(" · ")),
    make("p", t("verify")),
  );
  body.append(
    button(
      t("apply"),
      async (event) => {
        const lang = project.language;
        if (wholeProject) {
          value.language = lang;
          await action(event.currentTarget, () => replaceWorking(value));
          return;
        }
        project = value;
        project.language = lang;
        changed();
        closeSheet();
        render(true);
      },
      "primary",
    ),
    button(t("cancel"), closeSheet),
  );
}
async function sampleForeground(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 120;
  canvas.height = 120;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, 120, 120);
  const colors = Artwork.swatchCandidates(
    ctx.getImageData(0, 0, 120, 120).data,
  );
  if (!colors.length) throw Error(t("noPixels"));
  return colors;
}

async function exportFile(wholeProject) {
  await sync();
  await refreshDraft(true);
  const name = wholeProject
    ? (project.name.replace(/[^\p{L}\p{N}_-]/gu, "-").slice(0, 40) ||
        "palette") + "-project.json"
    : "inkproof-" + project.active + "-tokens.json";
  const data = wholeProject ? Ink.record(project) : Ink.fileFor(project);
  const result = await cove.files.save({
    name,
    text: JSON.stringify(data, null, 2),
  });
  if (result.downloaded) {
    closeSheet();
    note(t(wholeProject ? "projectExported" : "exported"));
  }
}
$("tools").onclick = () => {
  const body = openSheet(t("tools"));
  body.append(make("p", t("toolsTip")));
  if (cove.supports("files.open"))
    tool(body, t("fileIn"), async () => {
      const file = await cove.files.open();
      if (!file) return;
      let value, wholeProject;
      try {
        const data = JSON.parse(file.text.replace(/^\uFEFF/, ""));
        wholeProject = Boolean(
          data?.format === "inkproof/1" ||
            data?.$extensions?.["io.hicove.inkproof"],
        );
        value = Ink.readFile(data, project);
      } catch {}
      if (!value) throw new Error(t("invalid"));
      if (value.artwork) {
        if (!Artwork.isSource(value.imageSource)) throw Error(t("imageError"));
        try {
          await Artwork.decode(value.imageSource);
        } catch {
          throw Error(t("imageError"));
        }
      }
      reviewColors(value, "importReview", wholeProject);
    });
  if (cove.supports("files.save")) {
    tool(body, t("fileOut"), () => exportFile(false), "primary");
    const group = make("div", undefined, "art-cutout");
    const hint = make("p", t("projectNotice"));
    hint.id = "project-export-notice";
    group.append(hint);
    body.append(group);
    const saveProject = tool(group, t("projectOut"), () => exportFile(true));
    saveProject.setAttribute("aria-describedby", hint.id);
  }
  if (cove.supports("images.removeBackground")) {
    const group = make("div", undefined, "art-cutout");
    const notice = make("p", t("modelNotice"));
    notice.id = "sample-model-notice";
    group.append(notice);
    body.append(group);
    const sample = tool(group, t("foreground"), async () => {
      if (project.locks.every(Boolean)) return issue(body, t("allLocked"));
      const result = await cove.images.removeBackground();
      if (!result) return;
      const colors = await sampleForeground(result.dataUrl);
      const copy = Ink.record(project);
      const samples =
        colors.length === 4
          ? [colors[0], colors[1], colors[3], colors[2]]
          : colors;
      let n = 0;
      copy.locks.forEach((locked, i) => {
        if (!locked && n < samples.length)
          copy.proofs[copy.active][i] = samples[n++];
      });
      reviewColors(copy, "photoReview");
    });
    sample.setAttribute("aria-describedby", notice.id);
  }
  if (cove.supports("chat.addToDraft"))
    tool(body, t("draft"), async () => {
      const data = project.proofs[project.active];
      await cove.chat.addToDraft(
        project.name +
          " · " +
          t("proof") +
          " " +
          project.active +
          "\n" +
          data.map((value, i) => roles()[i] + ": " + value).join("\n"),
      );
      closeSheet();
      note(t("added"));
    });
  if (savedChange !== dirty)
    tool(body, t("retry"), async () => {
      await sync();
      closeSheet();
    });
};
function contextItem(value, label, language, preview, native) {
  return {
    label: value.name,
    detail: [
      InkLocale.text(language, label),
      value.title,
      InkLocale.text(language, value.layout),
    ].join(" · "),
    content: Ink.attachment({ ...value, language }, native ? null : preview),
    ...(native && preview ? { thumbnail: preview } : {}),
  };
}
async function contextRecords() {
  await sync();
  const limits = cove.actions.thumbnailLimits;
  // Read images separately so a full library fits the host's per-query limit.
  // Each read returns the source and crop together, including for old editions.
  const [live] = await cove.sql.query(
    "SELECT payload,image_source FROM studio WHERE id=1",
  );
  const ids = await cove.sql.query(
    "SELECT id FROM editions WHERE reason='' ORDER BY updated DESC LIMIT 16",
  );
  const rows = [live];
  for (const { id } of ids) {
    const [row] = await cove.sql.query(
      "SELECT payload,image_source FROM editions WHERE id=?",
      [id],
    );
    if (row) rows.push(row);
  }
  const records = rows
    .map((row) => ({
      value: Ink.record(JSON.parse(row.payload)),
      source: row.image_source,
      label: row === live ? "current" : "savedLabel",
    }))
    .filter((record) => record.value);
  const photos = records.filter((record) => record.value.artwork).length;
  const count = Math.max(1, photos);
  // Older hosts carry the image in the selected text. Leave space for the
  // edition's text and line breaks in the 16 KiB / 64 KiB selection / list.
  const budget = limits
    ? Math.min(
        4 * Math.floor(limits.maxBytes / 3) + 22,
        Math.floor(limits.totalURLBytes / count),
      )
    : Math.min(9200, Math.floor(49000 / count));
  const items = [];
  const language = records[0]?.value.language || project.language;
  const canSavePrints = limits?.maxPreviews >= 2;
  const printBudget = canSavePrints
    ? Math.min(
        4 * Math.floor((limits.maxPreviewBytes ?? limits.maxBytes) / 3) + 22,
        Math.floor(
          (limits.totalPreviewURLBytes ?? limits.totalURLBytes) /
            (records.length * 2),
        ),
      )
    : 0;
  for (const { value, source, label } of records) {
    if (canSavePrints) {
      const image = Artwork.isSource(source)
        ? await Artwork.decode(source).catch(() => null)
        : null;
      const previews = await Press.savedPreviews(
        value,
        image,
        printBudget,
        Math.min(
          limits.maxPreviewSide ?? limits.maxSide,
          Math.floor(Math.sqrt((limits.totalPixels ?? Infinity) / (records.length * 2))),
        ),
      );
      // Preserve the edition language for its printed text and the saved inline view.
      const item = contextItem(value, label, value.language, null, true);
      items.push({ ...item, previews });
      continue;
    }
    let thumbnail = value.artwork?.preview;
    if (thumbnail && Artwork.isSource(source)) {
      try {
        const image = await Artwork.decode(source);
        thumbnail =
          Artwork.cardPreview(
            image,
            value.artwork.crop,
            budget,
            limits?.maxSide || 768,
          ) || thumbnail;
      } catch {
        // The saved small crop still opens if an old source no longer decodes.
      }
    }
    items.push(contextItem(value, label, language, thumbnail, Boolean(limits)));
  }
  return { items };
}
async function boot() {
  await cove.ready;
  await cove.sql.migrate([
    [
      {
        sql: "CREATE TABLE studio (id INTEGER PRIMARY KEY, payload TEXT NOT NULL, revision INTEGER NOT NULL)",
      },
      {
        sql: "CREATE TABLE editions (id TEXT PRIMARY KEY, name TEXT NOT NULL, payload TEXT NOT NULL, updated INTEGER NOT NULL)",
      },
    ],
    [
      { sql: "ALTER TABLE studio ADD COLUMN image_source TEXT" },
      { sql: "ALTER TABLE editions ADD COLUMN image_source TEXT" },
    ],
    [
      {
        sql: "ALTER TABLE studio ADD COLUMN draft_id TEXT NOT NULL DEFAULT 'original'",
      },
      {
        sql: "ALTER TABLE editions ADD COLUMN reason TEXT NOT NULL DEFAULT ''",
      },
    ],
  ]);
  // Keep the editable first-run sample out of the immutable migration checksum.
  await cove.sql.execute(
    "INSERT OR IGNORE INTO studio (id,payload,revision) VALUES (1,?,0)",
    [JSON.stringify(Ink.fresh())],
  );
  baseline = await Drafts.read();
  project = Ink.record(baseline.value);
  cove.actions.register("proofs.list", contextRecords);
  await Press.ready;
  $("desk").hidden = false;
  document.querySelector(".mast nav").inert = false;
  $("system").textContent = "";
  render();
  window.addEventListener("focus", checkOtherViews);
  document.addEventListener("visibilitychange", checkOtherViews);
  window.setInterval(checkOtherViews, 2000);
}
window.addEventListener("blur", release);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) release();
});
boot().catch((error) => {
  translate();
  showError(error);
});
