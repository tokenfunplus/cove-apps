"use strict";
const host = window.cove,
  ctx = () => host?.ui?.getContext?.() || {},
  can = (k) => !!host?.supports?.(k),
  editable = () => !ctx().readOnly && (!ctx().phone || (ctx().connected && ctx().phoneCanEdit)),
  $ = (s, d = document) => d.querySelector(s),
  all = (s, d = document) => Array.from(d.querySelectorAll(s)),
  clamp = (n, l, h) => Math.min(h, Math.max(l, n)),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  copy = (x) => JSON.parse(JSON.stringify(x)),
  supported = ["en", "zh", "ja", "ko"],
  preferred = navigator.language.toLowerCase().split("-")[0],
  currentLanguage = () => data?.lang || (supported.includes(preferred) ? preferred : "en"),
  T = (key, a = {}) =>
    (TEXT[currentLanguage()]?.[key] || TEXT.en[key] || key).replace(/\{(\w+)\}/g, (_, k) => a[k] ?? ""),
  digits = (i) => String(i).padStart(2, "0"),
  title = (id) =>
    typeof id === "number"
      ? T("title" + id)
      : T("imported", { n: data.custom.find((c) => c.id === id)?.serial || 1 }),
  loadImage = (src) =>
    new Promise((resolve, reject) => {
      const i = new Image();
      if (!src.startsWith("data:")) i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = () => reject(Error("noimage"));
      i.src = src;
    }),
  localKey = "cutaway.preview.v1",
  inlineFallback = new Map();
let data,
  revision = 0,
  dirty = false,
  writing = null,
  blocked = false,
  busy = false,
  toastTimer,
  reading = false;
const active = () => data.books[data.current];
const count = (p) => (p.style === "inlay" ? [6, 12, 20, 30][p.level] : [12, 24, 48, 80][p.level]);
const keyOf = (p) => [p.art, p.style, p.level, Number(p.rot)].join("-");
const finished = (p) => p.placed.length === count(p);
function blank(art = 0, style = "inlay", level = 0, rot = false) {
  let p = { art, style, level, rot, seed: ((art + 1) * 113 || 871) + level * 33, placed: [], turns: [], clues: 0 };
  const rand = randomFrom(p.seed + 180);
  p.turns = Array.from({ length: count(p) }, () => (rot ? Math.floor(rand() * 4) : 0));
  return p;
}
function fresh() {
  const p = blank(),
    current = keyOf(p);
  return {
    current,
    books: { [current]: p },
    awards: {},
    lang: "",
    sound: true,
    frame: "walnut",
    guide: true,
    custom: [],
    next: 1,
    hints: 0,
  };
}
function toast(text, ms = 2400) {
  const n = $("#notice");
  clearTimeout(toastTimer);
  n.textContent = text;
  n.classList.toggle("show", !!text);
  toastTimer = setTimeout(() => n.classList.remove("show"), ms);
}
const hintsUsed = (n) => (currentLanguage() === "en" && n === 1 ? "1 hint" : T("hints", { n }));
const puzzleText = () => {
  const p = active();
  return [
    typeof p.art === "number" ? title(p.art) : T("custom"),
    T(p.style),
    T("progressLine", { a: p.placed.length, b: count(p) }),
    hintsUsed(p.clues),
  ].join(" · ");
};
function noticeError(err) {
  const msg = String(err?.message || err || "");
  const key = Object.hasOwn(TEXT.en, msg)
    ? msg
    : /grant|denied|permission|not allowed|allow .* in app settings|chat\.attach/i.test(msg)
      ? "deny"
      : "error";
  toast(T(key), 4800);
}
function badge() {
  if (!data) return;
  const label = !editable() ? T("readOnly") : blocked ? T("unsaved") : dirty ? T("saving") : T("saved");
  const mark = $("#saveMark");
  if (mark) {
    mark.title = label;
    mark.setAttribute("aria-label", label);
    mark.className = blocked || !editable() ? "problem" : dirty ? "pending" : "";
  }
  document.body.classList.toggle("readonly", !editable());
}
async function fetchRow() {
  if (host) return (await host.sql.query("SELECT body,revision FROM studio WHERE id=1"))[0];
  return JSON.parse(localStorage.getItem(localKey) || "null");
}
function persist() {
  if (!editable()) return toast(T("readOnly"));
  dirty = true;
  badge();
  if (!blocked) return flush();
}
function flush() {
  if (writing) return writing;
  writing = (async () => {
    while (dirty) {
      if (!editable()) throw Error("readOnly");
      const body = JSON.stringify(data);
      if (new TextEncoder().encode(body).length > 195000) throw Error("limit");
      let ok;
      if (host)
        ok = (
          await host.sql.execute(
            revision
              ? "UPDATE studio SET body=?,revision=revision+1 WHERE id=1 AND revision=?"
              : "INSERT INTO studio(id,body,revision) VALUES(1,?,1) ON CONFLICT(id) DO NOTHING",
            revision ? [body, revision] : [body],
          )
        ).changes;
      else {
        const row = await fetchRow();
        ok = (row?.revision || 0) === revision;
        if (ok) localStorage.setItem(localKey, JSON.stringify({ body, revision: revision + 1 }));
      }
      if (!ok) {
        blocked = true;
        conflict();
        return;
      }
      revision++;
      dirty = JSON.stringify(data) !== body;
    }
    blocked = false;
  })()
    .catch((e) => {
      blocked = true;
      toast(T(e.message === "limit" ? "limit" : "fail"), 5000);
    })
    .finally(() => {
      writing = null;
      badge();
      if (dirty && !blocked) flush();
    });
  return writing;
}
async function refresh(force = false) {
  if (reading || (!force && (dirty || writing || busy || drag || $("#layer").firstChild || document.hidden)))
    return;
  reading = true;
  try {
    const r = await fetchRow();
    if (r && r.revision !== revision && (force || (!dirty && !busy && !drag && !$("#layer").firstChild))) {
      revision = r.revision;
      data = JSON.parse(r.body);
      dirty = blocked = false;
      closePanel();
      await mount();
    }
  } finally {
    reading = false;
  }
}
function picture(id) {
  if (typeof id === "number") return Promise.resolve(ART[id]);
  if (inlineFallback.has(id)) return Promise.resolve(inlineFallback.get(id));
  const info = data.custom.find((x) => x.id === id);
  if (!info) throw Error("noimage");
  return Promise.resolve(
    host ? host.media.get({ id: info.file }).then((x) => x?.dataUrl) : localStorage.getItem(localKey + "." + id),
  ).then((src) => {
    if (!src) throw Error("noimage");
    inlineFallback.set(id, src);
    return src;
  });
}
async function storePicture(jpeg) {
  if (data.custom.length >= 12) throw Error("limit");
  const id = "x" + Date.now().toString(36);
  let file;
  if (host) {
    if (!can("media.put")) throw Error("unsupported");
    file = (await host.media.put({ dataUrl: jpeg })).id;
  } else {
    try {
      localStorage.setItem(localKey + "." + id, jpeg);
    } catch {
      throw Error("limit");
    }
  }
  data.custom.push({ id, file, serial: data.next++ });
  inlineFallback.set(id, jpeg);
  return id;
}
async function removeArt(id) {
  const old = data.custom.find((c) => c.id === id);
  if (!old || ctx().phone) return;
  for (const [key, entry] of Object.entries(data.books))
    if (entry.art === id) {
      delete data.books[key];
      delete data.awards[key];
    }
  data.custom = data.custom.filter((c) => c.id !== id);
  inlineFallback.delete(id);
  if (!active()) data.current = keyOf(blank());
  closePanel();
  await persist();
  if (!blocked && !dirty && !data.custom.some((c) => c.file === old.file)) {
    if (host && can("media.remove")) await host.media.remove({ id: old.file });
    else if (!host) localStorage.removeItem(localKey + "." + id);
  }
  await mount();
  library();
}
async function startWorkshop() {
  try {
    if (host) {
      await host.ready;
      if (!ctx().phone && editable()) await host.sql.migrate(MIGRATION);
    }
    const row = await fetchRow();
    revision = row?.revision || 0;
    data = row ? JSON.parse(row.body) : fresh();
    if (!row && editable()) await persist();
    await mount();
    if (host) {
      host.actions?.register("studio.review", async () => ({
        items: [{ label: "Cutaway", detail: T("puzzle"), content: puzzleText() }],
      }));
      const show = () => {
        badge();
        if (!editable()) {
          endDrag();
          toast(T("readOnly"));
        }
        const c = ctx(),
          request = c.handoff?.text || c.suggestedText?.text;
        if (request && request !== last && editable() && !busy && !$("#layer").firstChild) {
          last = request;
          maker(request.slice(0, 500));
        }
      };
      let last;
      host.ui.onContextChange?.(show);
      show();
    }
    setInterval(() => refresh().catch(() => {}), 5000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh().catch(() => {});
    });
    if (!host) addEventListener("storage", () => refresh().catch(() => {}));
  } catch (err) {
    toast(T("fail"), 7000);
    $("#edition").innerHTML = btn("reloadAll", "retry", "RefreshCw");
  }
}
