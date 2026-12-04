"use strict";
const words = {
  library: ["My palettes", "我的配色"],
  searchEditions: ["Find an edition", "查找版本"],
  noMatches: ["No matching editions.", "没有匹配的版本。"],
  older: ["Older editions", "较早版本"],
  newer: ["Newer editions", "较新版本"],
  language: ["English", "简体中文"],
  working: ["Working palette", "当前配色"],
  editCopy: ["Edit print copy", "编辑印样文字"],
  contrast: ["Headline contrast", "标题对比度"],
  readable: ["Text on background", "文字与底色"],
  hint: [
    "Hold an ink to lift its printing plate.",
    "按住色条，查看移去这层油墨后的效果。",
  ],
  remix: ["↻  Remix unlocked", "↻  重配未锁定色"],
  save: ["Save edition", "保存版本"],
  tools: ["Studio tools", "工作室工具"],
  close: ["Close", "关闭"],
  poster: ["Poster", "海报"],
  ticket: ["Ticket", "门票"],
  card: ["Event card", "活动卡"],
  proof: ["Proof", "打样"],
  name: ["Palette name", "配色名称"],
  title: ["Print headline", "印样标题"],
  caption: ["Event line", "活动说明"],
  apply: ["Apply", "应用"],
  saved: ["Edition saved to My palettes.", "版本已保存到「我的配色」。"],
  cancel: ["Cancel", "取消"],
  fileIn: ["Import palette JSON", "导入配色 JSON"],
  fileOut: ["Export color tokens", "导出颜色变量"],
  foreground: ["Take colors from a photo", "从照片前景取色"],
  draft: ["Add colors to chat draft", "把色值添加到聊天草稿"],
  added: [
    "Colors added to your editable chat draft.",
    "色值已添加到聊天草稿。",
  ],
  exported: ["Color token download started.", "已开始下载颜色变量。"],
  empty: [
    "Your saved editions will appear here.",
    "保存的配色版本会显示在这里。",
  ],
  delete: ["Delete", "删除"],
  remove: ["Delete this saved edition?", "删除这个已存版本？"],
  restored: ["Edition opened in the studio.", "已在工作室打开版本。"],
  removed: ["Edition deleted.", "版本已删除。"],
  color: ["Edit ink", "编辑油墨"],
  lock: ["Lock", "锁定"],
  unlock: ["Unlock", "解锁"],
  roles: [
    ["Background", "Accent", "Headline", "Paper"],
    ["底色", "强调色", "标题色", "纸色"],
  ],
  inks: [
    ["Plum", "Petal", "Pollen", "Ivory"],
    ["梅紫", "花瓣", "花粉", "象牙白"],
  ],
  savedLabel: ["Saved edition", "已存版本"],
  current: ["Working set", "当前打样"],
  invalid: [
    "Use four six-digit hex colors for background, accent, text and paper.",
    "请为 background、accent、text 和 paper 各提供六位十六进制色值。",
  ],
  hexError: [
    "Enter a six-digit hex color, such as #F04F91.",
    "请输入六位十六进制色值，如 #F04F91。",
  ],
  required: ["Enter a palette name and a headline.", "请填写配色名称和标题。"],
  failed: [
    "The request could not finish. Your current work is still here.",
    "操作未完成，当前编辑已保留。",
  ],
  importReview: ["Review imported palette", "确认导入配色"],
  photoReview: ["Review foreground colors", "确认前景取色"],
  photoTip: [
    "Cove will let you choose an image and review its cutout. Locked inks keep their colors.",
    "在 Cove 中选择图片并确认抠图结果。已锁定的油墨会保留原色。",
  ],
  hex: ["Hex color", "十六进制色值"],
  rgb: [
    ["Red", "Green", "Blue"],
    ["红", "绿", "蓝"],
  ],
  wait: ["Working…", "处理中…"],
  custom: ["Custom ink", "自定义油墨"],
  noPixels: [
    "No usable foreground colors were found in this image.",
    "图片中没有找到可用的前景颜色。",
  ],
  allLocked: ["Unlock an ink to change its color.", "请先解锁一种油墨。"],
  noEdit: [
    "Open an edition to use its colors and copy.",
    "打开一个已存版本即可使用它的配色和文字。",
  ],
  format: ["Print format", "印样形式"],
  retry: ["Retry saving", "重试保存"],
  conflict: [
    "A newer edit was saved in another view. Reopen this view to load it, or save your draft as an edition.",
    "其他视图已保存了更新。可重新打开此视图，或将当前草稿另存为版本。",
  ],
  inkNames: ["Ink roles", "油墨用途"],
  toolsTip: [
    "Import or export four named color tokens. Photo sampling uses Cove’s local background removal.",
    "导入或导出四种具名颜色变量。照片取色会使用 Cove 的本机抠图能力。",
  ],
  newSet: ["Start a fresh palette", "新建配色"],
  fresh: ["New palette", "新配色"],
  verify: [
    "Check the selected colors before applying them.",
    "应用前可核对选中的色值。",
  ],
  copied: ["Copy saved", "内容已保存"],
};
const $ = (id) => document.getElementById(id);
let project = Ink.fresh(),
  revision = 0,
  queue = Promise.resolve(),
  dirty = 0,
  savedChange = 0,
  conflict = false;
let lastFocus = null,
  toastTimer,
  lifted = -1,
  pendingEdit = null,
  layerDown = false;
const t = (key) => words[key][project.language === "zh" ? 1 : 0];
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
async function saveDraft() {
  if (conflict || savedChange === dirty) return;
  const change = dirty,
    content = JSON.stringify(project);
  const result = await cove.sql.execute(
    "UPDATE studio SET payload=?, revision=revision+1 WHERE id=1 AND revision=?",
    [content, revision],
  );
  if (!result.changes) {
    conflict = true;
    note(t("conflict"), true);
    return;
  }
  revision++;
  savedChange = change;
}
function changed() {
  dirty++;
  queue = queue.then(saveDraft).catch((error) => {
    showError(error);
  });
}
async function sync() {
  await queue;
  if (!conflict && savedChange !== dirty) await saveDraft();
}
function translate() {
  document.documentElement.lang = project.language === "zh" ? "zh-CN" : "en";
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = t(el.dataset.t)));
  document.querySelectorAll("[data-title]").forEach((el) => {
    el.title = t(el.dataset.title);
    el.setAttribute("aria-label", el.title);
  });
  $("language").textContent = t("language") + " ⌄";
  $("language").setAttribute("aria-label", t("language") + " / Language");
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
function paint(animate = false) {
  Press.draw($("art"), project, {
    hidden: separation ? -1 : lifted,
    separation,
    compact: cove.ui.getContext().surface === "panel" && innerWidth <= 690,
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
  changed();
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
    hold.setAttribute(
      "aria-label",
      (project.language === "zh" ? "按住移去 " : "Hold to lift ") + roles()[i],
    );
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
  $("ratio").textContent = ratio.toFixed(2) + ":1";
  $("contrast-note").textContent = t("readable");
  document
    .querySelectorAll(".registration i")
    .forEach((e, i) => (e.style.background = colors[i]));
}
function render(animate = false) {
  translate();
  $("set-name").textContent = project.name;
  $("print-caption").textContent =
    project.title + "   /   " + t(project.layout);
  $("art").parentElement.dataset.format = project.layout;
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
  const name = field(body, t("name"), project.name, 48),
    title = field(body, t("title"), project.title, 54),
    caption = field(body, t("caption"), project.caption, 86);
  body.append(
    button(
      t("apply"),
      () => {
        if (!name.value.trim() || !title.value.trim())
          return issue(body, t("required"));
        Object.assign(project, {
          name: name.value.trim(),
          title: title.value.trim(),
          caption: caption.value.trim(),
        });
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
  const body = openSheet("Language / 语言");
  for (const [key, label] of [
    ["en", "English"],
    ["zh", "简体中文"],
  ])
    body.append(
      button(
        label,
        () => {
          project.language = key;
          changed();
          closeSheet();
          render();
        },
        project.language === key ? "primary" : "secondary",
      ),
    );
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
  await cove.sql.execute(
    "INSERT INTO editions (id,name,payload,updated) VALUES (?,?,?,?)",
    [crypto.randomUUID(), value.name, JSON.stringify(value), Date.now()],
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
    project = copy;
    changed();
    closeSheet();
    render(true);
  });
  const search = field(body, t("searchEditions"), "", 48);
  const list = make("div", undefined, "dialog-stack");
  body.append(list);
  async function loadPage(offset = 0) {
    const ticket = Symbol();
    pendingEdit = ticket;
    const rows = await cove.sql.query(
      "SELECT id,name,payload FROM editions WHERE instr(lower(name),lower(?))>0 ORDER BY updated DESC,id DESC LIMIT 25 OFFSET ?",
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
      const line = make("div", undefined, "item-line");
      const load = button(row.name, () => {
        const lang = project.language;
        project = value;
        project.language = lang;
        changed();
        closeSheet();
        render(true);
        note(t("restored"));
      });
      const del = button(
        t("delete"),
        async () => {
          const confirm = openSheet(t("remove"));
          confirm.append(make("p", row.name));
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
      line.append(load, del);
      list.append(strip(value.proofs[value.active]), line);
    }
    if (offset)
      tool(list, t("newer"), () => loadPage(Math.max(0, offset - 24)));
    if (rows.length > 24) tool(list, t("older"), () => loadPage(offset + 24));
  }
  search.addEventListener("input", () => loadPage().catch(showError));
  await loadPage();
}
$("library").onclick = () => library().catch(showError);
function reviewColors(value, title) {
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
      () => {
        const lang = project.language;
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
  const data = ctx.getImageData(0, 0, 120, 120).data,
    bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 160) continue;
    const key =
      (data[i] >> 5) * 64 + (data[i + 1] >> 5) * 8 + (data[i + 2] >> 5);
    const bin = bins.get(key) || [0, 0, 0, 0];
    bin[0]++;
    for (let c = 0; c < 3; c++) bin[c + 1] += data[i + c];
    bins.set(key, bin);
  }
  const toHex = (rgb) =>
    "#" +
    rgb
      .map((v) => Math.round(v).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  const candidates = [...bins.values()]
    .sort((a, b) => b[0] - a[0])
    .slice(0, 42)
    .map((bin) => bin.slice(1).map((v) => v / bin[0]));
  const selected = [];
  for (const rgb of candidates) {
    if (
      selected.every(
        (other) => Math.hypot(...rgb.map((n, i) => n - other[i])) > 43,
      )
    )
      selected.push(rgb);
    if (selected.length === 4) break;
  }
  if (!selected.length) throw new Error(t("noPixels"));
  return selected
    .map(toHex)
    .sort((a, b) => Ink.contrast(a, "#000000") - Ink.contrast(b, "#000000"));
}
$("tools").onclick = () => {
  const body = openSheet(t("tools"));
  body.append(make("p", t("toolsTip")));
  if (cove.supports("files.open"))
    tool(body, t("fileIn"), async () => {
      const file = await cove.files.open();
      if (!file) return;
      let value;
      try {
        value = Ink.readFile(
          JSON.parse(file.text.replace(/^\uFEFF/, "")),
          project,
        );
      } catch {}
      if (!value) throw new Error(t("invalid"));
      reviewColors(value, "importReview");
    });
  if (cove.supports("files.save"))
    tool(body, t("fileOut"), async () => {
      const name =
        project.name.replace(/[^\p{L}\p{N}_-]/gu, "-").slice(0, 40) ||
        "palette";
      const result = await cove.files.save({
        name: name + "-tokens.json",
        text: JSON.stringify(Ink.fileFor(project), null, 2),
      });
      if (result.downloaded) {
        closeSheet();
        note(t("exported"));
      }
    });
  if (cove.supports("images.removeBackground"))
    tool(body, t("foreground"), async () => {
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
  if (savedChange !== dirty && !conflict)
    tool(body, t("retry"), async () => {
      await sync();
      closeSheet();
    });
};
function contextItem(value, label) {
  return {
    label: value.name,
    detail: label + " · " + value.title,
    content: Ink.attachment(value),
  };
}
async function contextRecords() {
  await sync();
  const stored = await cove.sql.query("SELECT payload FROM studio WHERE id=1");
  const live = Ink.record(JSON.parse(stored[0].payload));
  const rows = await cove.sql.query(
    "SELECT payload FROM editions ORDER BY updated DESC LIMIT 16",
  );
  return {
    items: [
      contextItem(live, t("current")),
      ...rows
        .map((row) => Ink.record(JSON.parse(row.payload)))
        .filter(Boolean)
        .map((v) => contextItem(v, t("savedLabel"))),
    ],
  };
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
  ]);
  // Keep the editable first-run sample out of the immutable migration checksum.
  await cove.sql.execute(
    "INSERT OR IGNORE INTO studio (id,payload,revision) VALUES (1,?,0)",
    [JSON.stringify(Ink.fresh())],
  );
  const [row] = await cove.sql.query(
    "SELECT payload,revision FROM studio WHERE id=1",
  );
  project = Ink.record(JSON.parse(row.payload)) || Ink.fresh();
  revision = row.revision;
  cove.actions.register("proofs.list", contextRecords);
  await Press.ready;
  $("desk").hidden = false;
  document.querySelector(".mast nav").inert = false;
  $("system").textContent = "";
  render();
  let compact = innerWidth <= 690;
  cove.ui.onContextChange(() => {
    const next = innerWidth <= 690;
    if (next !== compact) {
      compact = next;
      paint();
    }
  });
}
window.addEventListener("blur", release);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) release();
});
boot().catch((error) => {
  translate();
  showError(error);
});
