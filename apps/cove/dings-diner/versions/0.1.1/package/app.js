(() => {
  "use strict";
  const $ = (query) => document.querySelector(query);
  const { plan, apply } = DinerCore;
  const MIN = 60000,
    dialog = $("dialog");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const paths = {
    expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
    shrink: '<path d="M4 8h4V4m12 4h-4V4M4 16h4v4m12-4h-4v4"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 5v7l5 1"/>',
    arrow: '<path d="M2 12h20M16 6l6 6-6 6"/>',
    pen: '<path fill="#ffb62d" stroke-width="1.7" d="M2 22l2-6L17 2Q20 0 23 6L9 20Z M4 16l5 4M14 5l6 4M7 18l10-11"/>',
    sound: '<path fill="currentColor" d="M2 10v5h4l5 4V5L6 10Z"/><path d="M15 8q4 4 0 8m4-12q7 8 0 16"/>',
    cycle: '<path d="M3 10V8Q3 5 6 5H20M17 2l3 3-3 3M21 14v2q0 3-3 3H4M7 16l-3 3 3 3"/>',
    single: '<path d="M3 10V8Q3 5 6 5H20M17 2l3 3-3 3M21 14v2q0 3-3 3H4M7 16l-3 3 3 3M10 11l2-2v6"/>',
    music:
      '<path fill="currentColor" stroke="none" d="M8 5 21 2v14c0 5-8 6-8 2 0-2 3-4 5.5-3.5V8L10 10v8c0 5-8 6-8 2 0-2 3-4 6-3.5Z"/>',
    playMusic:
      '<path stroke-width="1.9" d="M8 18V4l8 1"/><ellipse fill="currentColor" cx="5.5" cy="18.2" rx="3.3" ry="2.6"/><path fill="currentColor" stroke-width="1.3" d="M14 10l8 5-8 5Z"/>',
    mute: '<path fill="currentColor" d="M2 10v5h4l5 4V5L6 10Z"/><path d="M16 9l6 6m0-6-6 6"/>',
    gear: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M10 1h4l.6 3 1.6.7 2.8-1.6 2.5 2.8L20 9l.7 1 2.3.5v4l-3 .5-.6 1.4 1.6 2.7-3 2.5-2.5-1.5-1.1.5L14 23h-4l-.6-3-1.6-.6L5 21l-2.5-2.9L4 15l-.7-1L1 13.5v-4L4 9l.6-1.4L3 5l3-2.6 2.5 1.5 1.1-.5ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0"/>',
    book: '<path d="M5 19V5Q5 2 8 2H20v20H8q-3 0-3-3t3-3h12M9 2v14M13 7h4m-4 4h2"/>',
    plus: '<path d="M12 3v18M3 12h18"/>',
    close: '<path d="M5 5l14 14M19 5L5 19"/>',
    check: '<path d="m3 12 6 6L21 5"/>',
    heart: '<path d="M12 21L3 12C-3 3 8 0 12 7c4-7 15-4 9 5Z"/>',
  };
  const icon = (name) =>
    `<svg class="ico ${name}" aria-hidden="true" viewBox="0 0 24 24">${paths[name]}</svg>`;
  const esc = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );
  const id = () => globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random();
  const pad = (x) => String(x).padStart(2, "0");
  const ceil = (x) => Math.ceil(x / MIN) * MIN;
  const roundTime = (x) => Math.ceil(x / (5 * MIN)) * 5 * MIN;
  const hm = (x) => pad(new Date(x).getHours()) + ":" + pad(new Date(x).getMinutes());
  const day = (x) => {
    const d = new Date(x);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  };
  const time = (x) => {
    const diff = day(x) - day(Date.now());
    return hm(x) + (diff ? (diff > 0 ? " +" : " ") + diff : "");
  };
  const remaining = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return pad(Math.floor(s / 60)) + ":" + pad(s % 60);
  };
  let store,
    data,
    stage,
    focused = false,
    encoreUntil = 0,
    draft,
    pending,
    undo,
    busy = false;
  let nextCue = "",
    toastTimer,
    reminder = "";
  const zh = () => data?.settings.lang === "zh";
  const t = (en, cn) => (zh() ? cn : en);
  const min = (n) => n + t(" min", " 分钟");
  const { templates, byName, keys: dishKeys } = DinerCatalog;
  const stations = {
    "Pan A": "炒锅 A",
    "Pan B": "炒锅 B",
    "Rice cooker": "电饭锅",
    Oven: "烤箱",
    Pot: "汤锅",
    "Prep board": "备菜台",
  };
  const dinners = [
    { id: "home", title: ["Chinese classics", "中式家常"], kinds: ["rice", "eggs", "greens"] },
    {
      id: "japan",
      title: ["Japanese supper", "日式定食"],
      kinds: ["teriyaki", "rice", "miso"],
    },
    {
      id: "west",
      title: ["Western dinner", "西式晚餐"],
      kinds: ["pasta", "roast", "salad"],
    },
  ];
  // Keep the existing card format. New dishes travel as named custom dishes.
  const styleOf = (d) => (d.kind === "custom" ? byName(d.name) || "custom" : d.kind);
  const hasArt = (key) => typeof key === "string" && key !== "custom" && Object.hasOwn(templates, key);
  const artOf = (d) => (hasArt(d.art) ? d.art : DinerOrder.artwork(styleOf(d), d.name));
  const currentRole = (d) => DinerOrder.role(artOf(d), d.name);
  const equipment = (value) => (zh() ? (Object.hasOwn(stations, value) ? stations[value] : value) : value);
  function makeDish(kind) {
    const { en, cn, minutes, station, hands, wait } = templates[kind];
    return {
      id: id(),
      kind: Object.hasOwn(DinerPlates, kind) ? "custom" : kind,
      name: t(en, cn),
      minutes,
      station,
      hands,
      wait,
      cleanup: 0,
    };
  }
  function fresh(dishes) {
    const now = Date.now();
    const meal = {
      id: id(),
      phase: "draft",
      target: now,
      targetPicked: false,
      dishes: dishes.map((d) => {
        const { name, minutes, kind, station, hands, wait, cleanup } = d;
        return {
          id: id(),
          name,
          minutes,
          kind,
          station,
          hands,
          wait,
          cleanup,
          ...(hasArt(d.art) ? { art: d.art } : {}),
        };
      }),
    };
    meal.target = roundTime(plan(meal, now).forecast + (dishes.length ? 3 : 30) * MIN);
    return meal;
  }
  const sample = () => fresh(["rice", "eggs", "greens"].map(makeDish));
  const initial = () => ({
    meal: sample(),
    favorites: [],
    settings: { lang: "en", sound: true, theme: "auto", still: false },
  });
  const dish = (ref) => data.meal.dishes.find((d) => d.id === ref);
  const nowRow = (ref) => plan(data.meal, Date.now()).rows.find((r) => r.id === ref);
  const duplicate = (d) => data.meal.dishes.filter((x) => x.name === d.name).length > 1;
  function label(d, brief = false) {
    const same = duplicate(d);
    const base = brief && d.kind === "eggs" && d.name === "Tomato & eggs" ? "Eggs" : d.name;
    return esc(base) + (same ? " #" + (data.meal.dishes.indexOf(d) + 1) : "");
  }
  // Long dish names remain in full on the ticket. Keep each stove control identifiable.
  const short = (d) => {
    const letters = Array.from(d.name);
    if (letters.length <= 13) return label(d, true);
    return esc(letters.slice(0, 8).join("")) + "… #" + (data.meal.dishes.indexOf(d) + 1);
  };
  const lower = (d) =>
    d.kind !== "custom" && templates[d.kind].en === d.name ? short(d).toLowerCase() : short(d);
  // Use a small, consistently colored china monogram for unrecognized names.
  // Dish text is escaped separately from the trusted, built-in illustrations.
  function monogram(name) {
    const letters = Array.from(name.normalize("NFKC").trim().toUpperCase());
    const seed = letters.reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 0);
    const colors = ["#a83120", "#22685d", "#405581", "#8c3f58", "#825322", "#516821"];
    const color = colors[seed % colors.length];
    const mark = letters.filter((v) => /[\p{L}\p{N}]/u.test(v)).slice(0, 2);
    if (!mark.length) mark.push(letters[0] || "★");
    return `<svg class="plateArt monogram" viewBox="0 0 140 116" aria-hidden="true" stroke-linecap="round">
      <path d="M6 56C6 118 130 129 134 59" fill="#b88054" stroke="#281b16" stroke-width="4"/>
      <ellipse cx="70" cy="55" rx="64" ry="49" fill="#ffe8b9" stroke="#281b16" stroke-width="4"/>
      <ellipse cx="70" cy="55" rx="58" ry="43" fill="${color}"/>
      <ellipse cx="70" cy="55" rx="51" ry="36" fill="#fff0c7" stroke="#ffcd5a" stroke-width="3"/>
      <path d="M21 34Q29 25 39 22M113 79L119 72M106 84l2-1" fill="none" stroke="#ffedbf" stroke-width="3"/>
      <text x="70" y="56" transform="rotate(-5 70 55)" fill="${color}" text-anchor="middle" dominant-baseline="central" font-size="${mark.length === 1 ? 55 : 40}">${esc(mark.join(""))}</text>
    </svg>`;
  }
  const food = (d) => {
    const key = artOf(d);
    if (Object.hasOwn(DinerPlates, key)) return DinerPlates[key];
    if (key === "custom" && d.name?.trim()) return monogram(d.name);
    return `<img src="${Object.hasOwn(templates, key) ? key : "custom"}.webp" alt="">`;
  };
  const artButton = (d) => {
    const title = esc(t("Change illustration", "换插图") + (d.name ? " · " + d.name : ""));
    return `<button class="artButton" type="button" aria-haspopup="dialog" aria-label="${title}" title="${title}">${food(d)}${icon("pen")}</button>`;
  };
  function categories() {
    const labels = { all: ["All", "全部"], ...DinerCatalog.groups };
    return `<div class="foodGroups" role="group" aria-label="${t("Dish category", "菜品分类")}">${Object.entries(
      labels,
    )
      .map(
        ([key, names]) =>
          `<button type="button" data-group="${key}" aria-pressed="${key === "all"}">${t(...names)}</button>`,
      )
      .join("")}</div>`;
  }
  function bindCategories(root, change) {
    root.querySelector(".foodGroups").onclick = (e) => {
      const tab = e.target.closest("[data-group]");
      if (!tab) return;
      for (const b of root.querySelectorAll("[data-group]"))
        b.setAttribute("aria-pressed", String(b === tab));
      change(tab.dataset.group);
    };
  }
  const catalogSearch = () => {
    const prompt = t("Search dishes or ingredients", "搜菜名或食材");
    return `<div class="foodSearch">${icon("search")}<input type="search" placeholder="${prompt}" aria-label="${prompt}" maxlength="100"><span role="status"></span></div>${categories()}`;
  };
  function filterCatalog(root, grid) {
    const field = root.querySelector(".foodSearch input");
    const count = root.querySelector(".foodSearch [role=status]");
    const empty = root.querySelector(".noMatch");
    const tiles = [...grid.children];
    let activeGroup = "all";
    function filter() {
      const query = field.value.trim();
      const exact = byName(query);
      const related = DinerOrder.artwork("custom", query);
      let n = 0;
      for (const tile of tiles) {
        const key = tile.dataset.ref || tile.dataset.art;
        const matches = DinerCatalog.matches(key, query) || key === related;
        tile.hidden = !matches || (activeGroup !== "all" && activeGroup !== templates[key].group);
        tile.classList.toggle("bestMatch", key === exact);
        if (!tile.hidden) n++;
      }
      grid.scrollTop = 0;
      empty.hidden = n > 0;
      count.textContent = n + t(n === 1 ? " dish" : " dishes", " 道");
    }
    field.oninput = filter;
    bindCategories(root, (key) => {
      activeGroup = key;
      filter();
    });
    filter();
  }
  const noMatch = () =>
    `<div class="noMatch" hidden>${t("No matches here. Try another name or category.", "没找到这道菜，试试其他菜名或分类。")}</div>`;
  function pickArt(d, onPick) {
    const picker = document.createElement("dialog");
    picker.className = "artPicker";
    picker.setAttribute("aria-labelledby", "artTitle");
    const options = dishKeys
      .map(
        (key) =>
          `<button type="button" data-art="${key}" aria-pressed="${d.art === key}">${food({ art: key })}<span>${t(templates[key].en, templates[key].cn)}</span></button>`,
      )
      .join("");
    picker.innerHTML = `<div class="sheet">
      <div class="bar"><h2 id="artTitle">${t("Change illustration", "换插图")}</h2>
      <button type="button" class="round" autofocus aria-label="${t("Close", "关闭")}">${icon("close")}</button></div>
      <button type="button" class="autoArt" data-art="" aria-pressed="${!hasArt(d.art)}">${food({ ...d, art: undefined })}<span>${t("Match by name", "按菜名自动匹配")}</span>${icon("check")}</button>
      ${catalogSearch()}<div class="artOptions">${options}</div>${noMatch()}</div>`;
    filterCatalog(picker, picker.querySelector(".artOptions"));
    document.body.append(picker);
    const dismiss = () => picker.close();
    dialog.addEventListener("close", dismiss);
    picker.onclose = () => {
      dialog.removeEventListener("close", dismiss);
      picker.remove();
    };
    picker.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b || b.hasAttribute("data-group")) return;
      picker.close();
      if (b.hasAttribute("data-art")) onPick(b.dataset.art || undefined);
    };
    picker.showModal();
  }
  const button = (action, text, cls = "", ref = "") =>
    `<button type="button" class="${cls === "link" ? "" : "btn "}${cls}" data-act="${action}" data-ref="${esc(ref)}">${text}</button>`;
  const round = (name, action, title) =>
    `<button class="round" data-act="${action}" title="${title}" aria-label="${title}">${icon(name)}</button>`;
  const submit = (text) => `<button class="btn red" type="button" data-submit>${text}</button>`;
  const group = (html) => `<div class="pair">${html}</div>`;
  const hint = (msg) => `<p class="hint">${msg}</p>`;
  const cache = new Map();
  function render(selector, html) {
    if (cache.get(selector) === html) return;
    const node = $(selector);
    const focus =
      node.contains(document.activeElement) && document.activeElement !== node
        ? document.activeElement
        : null;
    const scroll = node.scrollTop;
    node.innerHTML = html;
    node.scrollTop = scroll;
    if (focus)
      [...node.querySelectorAll("button")]
        .find((b) => b.dataset.act === focus.dataset.act && b.dataset.ref === focus.dataset.ref)
        ?.focus({ preventScroll: true });
    cache.set(selector, html);
  }
  function announce(msg) {
    if ($("#voice").textContent !== msg) $("#voice").textContent = msg;
  }
  function note(text = "", action = "", title = "", timeout = 4600) {
    clearTimeout(toastTimer);
    const n = $("#notice");
    n.hidden = !text;
    n.innerHTML = esc(text) + (action ? button(action, title, "link") : "");
    if (text) {
      announce(text);
      if (timeout) toastTimer = setTimeout(() => note(), timeout);
    }
  }
  function error(e) {
    const reason = String(e?.message || e);
    if (dialog.open) $("#error").textContent = reason;
    else note(reason, "", "", 7500);
  }
  function sheet(title, body, onSubmit) {
    $("#title").textContent = title;
    $("#close").innerHTML = icon("close");
    $("#close").ariaLabel = t("Close", "关闭");
    $("#content").innerHTML = body;
    $("#error").textContent = "";
    if (store && !store.canEdit) {
      for (const b of document.querySelectorAll(
        "dialog [data-submit],dialog [data-act=out],dialog [data-act=swap],dialog [data-act=start]",
      ))
        b.disabled = true;
    }
    // Cove sandbox frames disallow native submissions, including the submit event.
    const form = $("dialog form");
    if (form) {
      const save = () => {
        if (busy || (!form.noValidate && !form.reportValidity())) return;
        Promise.resolve()
          .then(() => onSubmit(new FormData(form)))
          .catch(error);
      };
      form.querySelector("[data-submit]").addEventListener("click", save);
      form.addEventListener("keydown", (event) => {
        if (
          event.key === "Enter" &&
          !event.isComposing &&
          event.target.matches("input:not([type=checkbox])")
        ) {
          event.preventDefault();
          save();
        }
      });
    }
    if (!dialog.open) dialog.showModal();
    $(".sheet").scrollTop = 0;
    $("#close").focus({ preventScroll: true });
  }

  const radio = globalThis.DinerRadio;
  function record(track) {
    return `<span class="record" aria-hidden="true" data-record="${track.id}"><b>${pad(radio.tracks.indexOf(track) + 1)}</b></span>`;
  }
  function musicShelf() {
    const title = t("Jukebox", "点歌机");
    const label = title + " · " + esc(t(...radio.track.title));
    return `<button type="button" class="recordKey" data-act="jukebox" aria-label="${label}" title="${label}" aria-haspopup="dialog">${record(radio.track)}<span>${title}</span></button>`;
  }
  function highlightRecord(listening) {
    const box = $(".jukebox");
    if (!box) return;
    for (const button of box.querySelectorAll("[data-song]")) {
      const current = button.dataset.song === radio.track.id;
      button.setAttribute("aria-current", String(current));
      button.classList.toggle("spinning", current && listening);
    }
    for (const button of box.querySelectorAll("[data-mode]")) {
      button.setAttribute(
        "aria-pressed",
        String((button.dataset.mode === "one") === !!data.settings.repeatOne),
      );
    }
  }
  function jukebox() {
    if (data.meal.phase === "served") return;
    const rows = radio.tracks
      .map((track) => {
        const title = esc(t(...track.title));
        return `<button type="button" class="song" data-song="${track.id}" aria-label="${t("Play ", "播放")}${title}">
        ${record(track)}
        <span class="tune"><strong>${title}</strong><small>${t(...track.style)} · ${track.bpm} BPM</small></span>
        <span class="spinMark" aria-hidden="true">${icon("music")}<i></i><i></i><i></i></span>
      </button>`;
      })
      .join("");
    sheet(
      t("Ding’s Jukebox", "点歌机"),
      `<section class="jukebox">
      <div class="modes" role="group" aria-label="${t("Playback mode", "播放模式")}">
        <button type="button" data-mode="all">${icon("cycle")}${t("Play all", "五首轮播")}</button>
        <button type="button" data-mode="one">${icon("single")}${t("Repeat one", "单曲循环")}</button>
      </div>
      <div class="records">${rows}</div></section>`,
    );
    highlightRecord(["playing", "starting"].includes(radio.status));
    $(".jukebox").onclick = async (e) => {
      const button = e.target.closest("button");
      if (!button || busy) return;
      try {
        if (button.dataset.mode) {
          const repeatOne = button.dataset.mode === "one";
          if (repeatOne === !!data.settings.repeatOne) return;
          const next = { ...data.settings, track: radio.track.id, repeatOne };
          if (store.canEdit) await commit({ ...data, settings: next }, { keepOpen: true });
          else {
            data = { ...data, settings: next };
            draw();
          }
          return;
        }
        const track = button.dataset.song;
        radio.choose(track, true);
        await changeAudio({ ...data.settings, sound: true, music: true, track });
        if (!store.canEdit) dialog.close();
        if (!dialog.open && data.settings.dance !== false && data.meal.phase === "draft") dancePreview();
      } catch (e) {
        error(e);
      }
    };
  }
  function dancePreview() {
    if (!data.settings.still && !motion.matches && data.meal.phase !== "served") {
      encoreUntil = performance.now() + 24000;
      draw();
    }
  }
  function changeAudio(next) {
    const old = data.settings;
    if (next.sound) radio.unlock();
    // A pending save may not finish inside the browser's activation window.
    const now = plan(data.meal, Date.now());
    radio.sync(
      next,
      ["ready", "check"].includes(now.next?.status) && data.meal.phase === "live",
      data.meal.phase === "served",
    );
    if (!store.canEdit) {
      data = { ...data, settings: next };
      draw();
      return Promise.resolve();
    }
    return commit({ ...data, settings: next }).finally(() => {
      if (data.settings === old) draw();
    });
  }
  function prefs() {
    const { theme, still, lang } = data.settings;
    const host = document.documentElement.dataset.coveTheme || store.context?.theme;
    const dark = theme === "dark" || (theme === "auto" && (host ? host === "dark" : systemDark.matches));
    document.documentElement.toggleAttribute("data-night", dark);
    document.documentElement.toggleAttribute("data-static", still || motion.matches);
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    return { dark, reduced: still || motion.matches };
  }
  function rowMarkup(r) {
    const d = dish(r.id);
    const right =
      r.status === "running"
        ? '<span class="count"></span>'
        : r.status === "check"
          ? t("Check", "检查")
          : r.status === "done"
            ? time(d.end)
            : time(r.start);
    let detail = t("Start", "开火") + " · " + min(d.minutes);
    if (r.status === "blocked") detail = t("Waiting", "等候") + " · " + esc(equipment(d.station));
    if (r.status === "ready") detail = t("Start now", "现在开火") + " · " + min(d.minutes);
    if (r.status === "done") detail = t("Out", "已出锅") + " · " + time(d.start) + " → " + time(d.end);
    if (r.status === "check") detail = t("Check now", "现在检查") + " · " + time(d.due);
    const name = label(d);
    const meter =
      r.status === "running"
        ? `<span class="track"><i></i></span>`
        : `<span class="details">${detail}${r.status === "planned" ? `<em>→ ${time(r.due)}</em>` : ""}</span>`;
    return `<button class="dish" data-kind="${esc(d.kind)}" data-act="dish" data-ref="${esc(d.id)}">
      ${food(d)}<span class="label">
      <span class="nameLine ${d.name.length > 9 ? "long" : ""}"><span>${name}</span><b>${r.status === "running" ? `<span class="sr">${t("Check in", "距离检查")}</span>` : ""}${right}</b></span>
      ${meter}</span></button>`;
  }
  // Update numbers in place so that a second ticking over never drops a tap or focus.
  let ticketState, ticketKey;
  function ticket(p, now) {
    const key = p.rows.map((r) => [r.id, r.status, time(r.start), time(r.due)].join("/")).join("|");
    if (ticketState !== data || ticketKey !== key) {
      ticketState = data;
      ticketKey = key;
      render(
        "#rows",
        p.rows.map(rowMarkup).join("") ||
          `<div class="empty"><img src="bok.webp" alt="">${t("Add your first dish.", "加一道菜吧。")}</div>`,
      );
    }
    p.rows.forEach((row, i) => {
      if (row.status !== "running") return;
      const element = $("#rows").children[i],
        counter = element.querySelector(".count");
      const value = remaining(row.due - now);
      if (counter.textContent !== value) counter.textContent = value;
      const fraction = (now - row.start) / (row.due - row.start);
      element.querySelector(".track i").style.width =
        Math.max(0, Math.min(100, fraction * 100)).toFixed(1) + "%";
    });
  }
  function handoff(row, p, now) {
    const d = dish(row.id);
    if (!["running", "check"].includes(row.status) || d.cleanup) return;
    const next = p.rows
      .filter(
        (r) =>
          r.blockedBy.includes(d.id) &&
          r.blockedBy.length === 1 &&
          r.start <= Math.max(d.due, now) + 1000 &&
          dish(r.id).station === d.station,
      )
      .sort((a, b) => a.start - b.start)[0];
    return next && dish(next.id);
  }
  function digits(value) {
    const last = $(".digits")?.textContent || "";
    return `<span class="digits" aria-label="${value}">${[...value].map((s, i) => (s === ":" ? "<span>:</span>" : `<i class="${s !== last[i] ? "flip" : ""}">${s}</i>`)).join("")}</span>`;
  }
  function consoleView(p, now, cue) {
    const meal = data.meal,
      r = p.next,
      live = meal.phase === "live";
    const d = r && dish(r.id),
      next = r && handoff(r, p, now);
    let title,
      subtitle = "",
      clock = "",
      buttons = "",
      tag = t("Up next", "接下来");
    if (meal.phase === "served") {
      tag = t("Served", "已开饭");
      title = t("Dinner served!", "开饭啦！");
      clock = hm(meal.servedAt);
      buttons =
        button("saveFav", t("Save meal", "收藏")) + button("again", t("Cook again", "再做一次"), "red");
    } else if (!r) {
      title = live ? t("Ready to serve?", "准备开饭？") : t("What’s cooking?", "今天做什么？");
      buttons = live
        ? button("serve", t("Dinner served", "确认开饭"), "red")
        : button("menu", t("Menus", "换菜单")) + button("add", t("Add dish", "加道菜"), "red");
    } else if (!live) {
      title = t("Start " + lower(d) + " at", "开始做" + short(d));
      clock = hm(r.start);
      if (day(r.start) !== day(now))
        subtitle =
          day(r.start) - day(now) === 1
            ? t("Tomorrow", "明天")
            : new Date(r.start).toLocaleDateString(zh() ? "zh-CN" : "en-US");
      buttons =
        button("menu", icon("book") + " " + t("Menus", "换菜单"), "multi") +
        button("adopt", t("Schedule", "按计划"), "multi") +
        button("now", t("Start " + lower(d), "现在做" + short(d)), "red multi", d.id);
    } else if (r.status === "check") {
      tag = t("Time!", "到点啦");
      title = t("Check " + lower(d), "检查" + short(d));
      const also = p.rows.filter((x) => x.id !== r.id && x.status === "check").map((x) => short(dish(x.id)));
      subtitle = also.length
        ? t("Also check ", "同时检查 ") + also.join(" · ")
        : t("Due ", "到点 ") + time(r.due);
      buttons =
        button("extend", short(d) + t(" +1 min", " +1 分钟"), "multi", d.id) +
        button("out", short(d) + t(next ? " out only" : " out", "出锅"), next ? "multi" : "red", d.id);
      if (next)
        buttons += button(
          "swap",
          t("Plate & start " + lower(next), "出锅并开始做" + short(next)),
          "red multi",
          d.id,
        );
    } else if (r.status === "running") {
      tag = t("Cooking", "烹饪中");
      title = t("Check " + lower(d) + " in", short(d) + "倒计时");
      clock = remaining(d.due - now);
      if (next)
        subtitle = t(short(next) + " next", "下一道 " + short(next)) + " · " + esc(equipment(d.station));
      buttons =
        button("extend", short(d) + t(" +1 min", " +1 分钟"), "multi", d.id) +
        (d.due - now > 60000
          ? button("early", t("Finish early", "提前出锅"), "green multi", d.id)
          : button("out", short(d) + t(" out", "出锅"), "red multi", d.id));
    } else {
      if (r.status === "ready") {
        tag = t("Now", "现在");
        title = t("Start " + lower(d) + " now", "现在做" + short(d));
        subtitle = esc(equipment(d.station)) + " · " + min(d.minutes);
      } else {
        clock = remaining(r.start - now);
        tag = t("Up next", "下一道");
        title = t("Start " + lower(d) + " in", short(d));
        subtitle = esc(equipment(d.station)) + " · " + t(min(d.minutes), "开火倒计时");
      }
      buttons =
        r.status === "blocked"
          ? button("dish", t("Changeover", "换锅时间"), "red", d.id)
          : button("already", t("Log earlier start", "补记开火"), "multi", d.id) +
            button(
              "start",
              r.status === "ready"
                ? t("Start " + lower(d), "开火 · " + short(d))
                : t("Start early", "提前开火"),
              d.name.length > 10 ? "red multi" : "red",
              d.id,
            );
    }
    const showPlate = live && focused && d && !clock;
    const key = [title, subtitle, tag, showPlate ? artOf(d) : ""].join("|");
    if (reminder !== key || ($(".digits")?.textContent || "") !== clock) {
      const caption = `<span class="tag">${tag}</span><span class="instruction ${title.length > 18 ? "long" : ""}">${title}${subtitle ? `<small>${subtitle}</small>` : ""}</span>`;
      render(
        "#next",
        (showPlate ? '<span class="bigDish">' + food(d) + "</span>" : "") +
          caption +
          (clock ? digits(clock) : ""),
      );
      reminder = key;
    }
    render("#actions", buttons);
    const attention = !!cue;
    $("#diner").toggleAttribute("data-check", attention);
    const checkpoint = $("#checkpoint");
    checkpoint.hidden = !attention;
    if (attention) checkpoint.textContent = $(".instruction").textContent;
    if (cue && nextCue !== cue && !document.hidden) {
      announce($(".instruction").textContent);
      // Plating one of two due dishes should not ring for the other twice.
      const previous = nextCue.split("|");
      if (cue.split("|").some((entry) => !previous.includes(entry))) {
        stage?.play("point");
      }
    }
    ring(cue, now);
    if (!document.hidden) nextCue = cue;
  }
  // Only the visible view can ring. Keep separate clocks so removing a
  // plated dish neither resets nor replays another dish's reminder.
  const bells = new Map();
  function ring(cue, now) {
    if (document.hidden) return;
    const entries = cue ? cue.split("|") : [];
    for (const id of bells.keys()) if (!entries.includes(id)) bells.delete(id);
    const enabled = data.settings.sound && data.settings.alerts !== false;
    if (!enabled || !radio.canRing) return;
    let due = false;
    for (const id of entries) {
      const item = bells.get(id) || { since: now, count: 0 };
      const delay = [0, 15000, 45000][item.count];
      if (delay === undefined || now - item.since < delay) continue;
      due = true;
      item.count++;
      bells.set(id, item);
    }
    if (due) radio.play("bell");
  }
  function liveControls(meal, p, now) {
    const live = meal.phase === "live",
      served = meal.phase === "served";
    const focus = live && focused;
    $("#diner").toggleAttribute("data-live", live);
    $("#diner").toggleAttribute("data-focus", focus);
    const mode = $("#focusKey");
    mode.hidden = !live;
    mode.setAttribute("aria-pressed", String(focus));
    render(
      "#focusKey",
      icon(focus ? "shrink" : "expand") + (focus ? t("Menu view", "看菜单") : t("Big timer", "大字计时")),
    );
    const done = live && !p.next;
    const label = served
      ? t("Served", "已开饭")
      : done
        ? t("Ready to serve", "可以开饭")
        : live
          ? t("Dinner", "预计开饭")
          : t("Serve at", "开饭");
    const stamp = served ? meal.servedAt : live ? ceil(p.forecast) : meal.target;
    render(
      "#target",
      icon("clock") +
        (!live && !served ? "<b>" + hm(now) + "</b>" + icon("arrow") : "") +
        "<span>" +
        label +
        (done ? "" : " <b>" + time(stamp) + "</b>") +
        "</span>" +
        (served || done ? "" : icon("pen")),
    );
    const enabled = data.settings.sound && data.settings.alerts !== false;
    const status = $("#alertMode");
    status.hidden = !live || done || (!focus && enabled && radio.canRing);
    if (!status.hidden)
      render(
        "#alertMode",
        icon(enabled ? "sound" : "mute") +
          (!enabled
            ? t("Bell off · Settings", "响铃已关 · 设置")
            : !radio.canRing
              ? t("Tap to enable the bell", "点此启用响铃")
              : t("Keep this view visible for alerts", "保持页面可见，到点响铃")),
      );
  }
  // Let an action settle before the next dish can take the same touch.
  let settleUntil = 0;
  function protectHandoff() {
    settleUntil = performance.now() + 720;
    setTimeout(draw, 740);
  }
  function draw() {
    if (!store || !data) return;
    const now = Date.now(),
      m = data.meal,
      p = plan(m, now),
      s = data.settings;
    const live = m.phase === "live",
      served = m.phase === "served";
    const flags = prefs();
    const attention = live && ["ready", "check"].includes(p.next?.status);
    // A second timer can come due while the first is still waiting for confirmation.
    const cue = attention
      ? p.rows
          .filter((r) => r.status === "ready" || r.status === "check")
          .map((r) => [r.status, r.id, r.status === "check" ? r.due : ""].join("-"))
          .join("|")
      : "";
    if (cue !== nextCue || flags.reduced || document.hidden) encoreUntil = 0;
    const previewing = performance.now() < encoreUntil;
    const working = m.dishes.filter((d) => d.start != null && d.end == null);
    const latest = Math.max(...working.map((d) => d.start));
    const elapsed = (now - latest) / 1000;
    // Give the opening dance a full minute before a 22-second interlude.
    const restTime = working.length && elapsed >= 62 ? (elapsed - 62) % 98 : -1;
    const due = p.next?.status === "running" ? p.next.due : p.next?.start;
    const resting =
      live &&
      working.length > 0 &&
      working.every((d) => !d.hands) &&
      !attention &&
      !previewing &&
      due - now > 45000 &&
      restTime >= 0 &&
      restTime < 22;
    radio.sync(s, attention && !previewing, served, resting);
    liveControls(m, p, now);
    const listening = ["playing", "starting"].includes(radio.status);
    $("#tools").dataset.music = radio.status;
    $("#tools").dataset.track = radio.track.id;
    if (dialog.open) highlightRecord(listening);
    render(
      "#tools",
      (served
        ? ""
        : musicShelf() +
          round(
            listening ? "music" : "playMusic",
            "music",
            listening ? t("Pause music", "暂停音乐") : t("Play music", "播放音乐"),
          )) +
        round(
          s.sound ? "sound" : "mute",
          "sound",
          s.sound ? t("Mute all sounds", "全部静音") : t("Enable sound", "开启声音"),
        ) +
        round("gear", "settings", t("Settings", "设置")),
    );
    render(
      "#headline",
      `<button data-act="menu" title="${t("My meals", "我的菜单")}">${served ? t("Served!", "开饭啦！") : t("Tonight’s order", "今日菜单")}<svg class="swoop" viewBox="0 0 260 24" aria-hidden="true"><use href="#swoop"/></svg></button>`,
    );
    ticket(p, now);
    render(
      "#add",
      (live || served ? button("menu", t("Menus", "换菜单"), "link") : "") +
        (!served && m.dishes.length < 4
          ? `<button data-act="add">${icon("plus")} ${t("Add dish", "加道菜")}</button>`
          : ""),
    );
    const over = p.rows.find((r) => r.excess > 1 / 60);
    let flag = "";
    if (!served && p.next) {
      if (p.forecast > m.target + 1000)
        flag =
          t(m.staggered ? "Last dish " : "Earliest ", m.staggered ? "最后一道 " : "最早 ") +
          time(ceil(p.forecast));
      else if (over && !live)
        flag = short(dish(over.id)) + t(" rests ", "出锅后等 ") + min(Math.ceil(over.wait));
    }
    if (!store.canEdit)
      flag =
        store.context.phone && !store.context.connected
          ? t("Disconnected · Reload", "连接已断开 · 重新加载")
          : t("Read only · Reload", "只读 · 重新加载");
    const slip = $("#slip");
    slip.hidden = !flag;
    render(
      "#slip",
      flag
        ? `<button data-act="${store.canEdit ? "target" : "reload"}">${flag} ${icon("arrow")}</button>`
        : "",
    );
    const cast = DinerOrder.cast(m.dishes, artOf);
    const featuredRole = (d) => d && cast.includes(currentRole(d));
    const solo =
      live &&
      (attention && featuredRole(dish(p.next.id))
        ? dish(p.next.id)
        : working.find(featuredRole) || m.dishes.find((d) => d.end == null && featuredRole(d)));
    const lead = solo
      ? currentRole(solo)
      : cast.find((role) => !["custom", "salad", "miso", "greens"].includes(role)) || cast[0];
    const inPan = (d) => !["Prep board", "Rice cooker", "Oven"].includes(d.station);
    const tossing = working.find(inPan);
    const featured =
      tossing ||
      m.dishes.find((d) => inPan(d) && !["miso", "greens"].includes(artOf(d))) ||
      m.dishes.find(inPan) ||
      m.dishes[0];
    const waiting = resting && s.dance !== false && !flags.reduced;
    $("#diner").toggleAttribute("data-waiting", waiting);
    const dancing =
      !waiting &&
      !flags.reduced &&
      !served &&
      (previewing ||
        (!attention && s.dance !== false && live && p.rows.some((row) => row.status === "running")));
    $("#diner").toggleAttribute("data-dancing", dancing);
    stage?.set({
      ...flags,
      mode: m.phase,
      rice: live
        ? working.some((d) => d.station === "Rice cooker")
        : m.dishes.some((d) => artOf(d) === "rice"),
      pan: live ? !!tossing : !!featured && inPan(featured),
      flavor: featured ? artOf(featured) : "custom",
      company: cast.join(","),
      lead,
      greens: lead === "greens",
      blocked: p.rows.some((r) => r.status === "blocked" && currentRole(dish(r.id)) === lead),
      attention: attention && !previewing,
      track: radio.track.id,
      beat: radio.beat,
      waiting,
      restTime: waiting ? restTime : 0,
      dancing,
    });
    $("#performance").ariaLabel = $("#performance").title = served
      ? t("Replay the celebration", "重播开饭庆典")
      : lead === "greens"
        ? t("Replay Ding and the greens", "重播小金铃拦青菜")
        : t("Replay Ding and friends", "重播小金铃和伙伴们");
    consoleView(p, now, cue);
    for (const button of document.querySelectorAll(
      "#actions button:not([data-act=menu]), #add button[data-act=add], #content [data-submit]",
    )) {
      button.disabled =
        !store.canEdit ||
        (performance.now() < settleUntil &&
          button.closest("#actions") &&
          ["out", "swap", "start", "serve", "early"].includes(button.dataset.act));
    }
  }

  // Commit a complete revision before advancing any visible cooking state.
  async function commit(next, { message, animation, solo, undoable = false, after, keepOpen = false } = {}) {
    if (busy) return;
    plan(next.meal, Date.now());
    busy = true;
    const previous = data;
    const saving = setTimeout(() => note(t("Saving…", "正在保存…")), 160);
    try {
      await store.save(next);
    } catch (e) {
      clearTimeout(saving);
      busy = false;
      const stale = e.name === "DinerConflict" || e.name === "DinerReadOnly";
      const text = stale
        ? t(
            "This copy is read only or out of date. Reload before editing.",
            "此处只读或计划已更新。请重新加载。",
          )
        : t("Could not save. Try again.", "保存失败，请重试。");
      if (dialog.open) {
        $("#error").innerHTML = esc(text) + (stale ? button("reload", t("Reload", "重新加载"), "link") : "");
        note();
      } else {
        pending = stale ? null : () => commit(next, { message, animation, solo, undoable, after });
        note(text, stale ? "reload" : "retry", stale ? t("Reload", "重新加载") : t("Retry", "重试"), 0);
      }
      return;
    }
    clearTimeout(saving);
    busy = false;
    pending = null;
    if (next.meal !== previous.meal)
      undo = undoable ? { meal: previous.meal, until: Date.now() + 12000 } : null;
    if (
      next.meal !== previous.meal &&
      next.meal.phase === "live" &&
      next.meal.dishes.some(
        (d) => d.end != null && previous.meal.dishes.some((old) => old.id === d.id && old.end == null),
      )
    )
      protectHandoff();
    if (next.meal.phase !== "live") focused = false;
    if (next.meal !== previous.meal) encoreUntil = 0;
    data = next;
    if (!keepOpen) dialog.close();
    draw();
    if (animation) stage?.play(animation, solo);
    if (undoable) note(message || t("Saved", "已保存"), "undo", t("Undo", "撤销"), 12000);
    else if (message) note(message);
    else {
      note();
      announce(t("Saved", "已保存"));
    }
    after?.();
  }
  const saveMeal = (meal, options) => commit({ ...data, meal }, options);
  function change(action, options = {}) {
    const now = Date.now();
    const meal = apply(data.meal, action, now);
    if (action.type === "target") meal.targetPicked = true;
    if (action.type === "adopt") {
      options.message = t(
        "Plan ready. Tap Start when cooking begins. Alerts work only while this view is open and visible.",
        "已排好时间，实际开火时点开始。仅在此窗口保持可见时提醒。",
      );
    }
    if (action.type === "extend") {
      const extended = meal.dishes.find((d) => d.id === action.id);
      extended.addedMinutes = (extended.addedMinutes || 0) + (action.minutes ?? 1);
      const target = plan(meal, now).forecast;
      options.message =
        dish(action.id).name +
        " +" +
        min(action.minutes || 1) +
        " · " +
        t("Dinner ", "开饭 ") +
        time(ceil(target));
    }
    if (
      action.type === "swap" ||
      action.type === "out" ||
      action.type === "start" ||
      action.type === "correct"
    ) {
      options.message =
        dish(action.id).name +
        " · " +
        t(
          { swap: "Out. Next dish started", out: "Out", start: "Started", correct: "Start updated" }[
            action.type
          ],
          { swap: "已出锅，下一道已开始", out: "已出锅", start: "已开火", correct: "已修正开始时间" }[
            action.type
          ],
        );
    }
    let celebration;
    if (action.type === "out" || action.type === "swap") {
      celebration = meal.dishes.every((d) => d.end != null) ? "curtain" : "clap";
      options.animation = celebration;
      options.solo = currentRole(dish(action.id));
    }
    const cooked = dish(action.id);
    options.after = () => radio.action(action.type, cooked && styleOf(cooked), celebration);
    if (action.type === "serve" && data.settings.remember !== false)
      return commit({ ...data, meal, lastMeal: DinerMemories.capture(meal) }, options);
    return saveMeal(meal, options);
  }
  function schedule(m, now = Date.now()) {
    const p = plan(m, now);
    return `<div class="section">${p.rows
      .slice()
      .sort((a, b) => a.start - b.start)
      .map((r) => {
        const d = m.dishes.find((d) => d.id === r.id);
        const action =
          d.end != null ? t("Out", "已出锅") : d.start != null ? t("Started", "已开火") : t("Start", "开火");
        const warn =
          r.excess > 1 / 60
            ? `<small class="important">${t("Wait ", "等待 ")}${min(Math.ceil(r.wait))} · ${t("over by ", "超出偏好 ")}${min(Math.ceil(r.excess))}</small>`
            : "";
        return `<div class="key">${food(d)}<strong>${label(d)}<small>${esc(equipment(d.station))} · ${min(d.minutes)}</small>${warn}</strong>
        <b><small>${action}</small>${time(r.start)} → ${time(r.due)}</b></div>`;
      })
      .join("")}</div>`;
  }
  function info() {
    const m = data.meal,
      p = plan(m, Date.now());
    const next = p.next && dish(p.next.id);
    sheet(
      m.phase === "served" ? t("Dinner served", "开饭啦") : t("Dinner plan", "开饭计划"),
      `<div class="key">${t("Serve at", "开饭")} ${time(m.target)} <b>${m.phase === "served" ? t("Served ", "实际 ") + time(m.servedAt) : t("Estimate ", "预计 ") + time(ceil(p.forecast))}</b></div>` +
        schedule(m) +
        hint(
          t(
            "Times assume prep is finished. Timers tell you when to check a dish. Confirm when it’s out.",
            "时间按已备好菜估算。计时结束请检查，出锅后再确认。",
          ),
        ) +
        (next ? button("dish", t("View ", "查看 ") + label(next), "green", next.id) : "") +
        (m.phase !== "served" ? button("target", t("Change serving time", "更改开饭时间")) : "") +
        button("menu", t("Choose next meal", "换菜单"), "link"),
    );
  }
  function targetSheet() {
    const m = data.meal;
    if (m.phase === "served") return info();
    const today = new Date();
    const dateInput = (stamp) => {
      const d = new Date(stamp);
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    };
    sheet(
      t("When should we eat?", "几点开饭？"),
      `<form><div class="pair"><label>${t("Date", "日期")}<input type="date" id="day" min="${dateInput(today)}" required></label>
      <label>${t("Serve at", "开饭时间")}<input type="time" required id="at"></label></div>` +
        group(button("earlier", t("−10 min", "−10 分钟")) + button("later", t("+10 min", "+10 分钟"))) +
        button("earliest", t("As soon as possible", "尽快开饭"), "link") +
        `<label><input type="checkbox" id="separate" ${m.staggered ? "checked" : ""}>${t("Serve late dishes separately", "晚好的菜单独上桌")}</label>
      <div id="preview" class="stack"></div>` +
        (m.dishes.some((d) => d.start != null)
          ? hint(
              t("Existing timers and actual start times stay fixed.", "正在运行的计时和实际开火时间不变。"),
            )
          : "") +
        submit(t("Update plan", "调整计划")) +
        "</form>",
      () => {
        const at = read();
        if (!Number.isFinite(at) || at < Date.now() - MIN)
          throw new Error(t("Choose a future serving time.", "请选择之后的时间。"));
        return change(
          { type: "target", at, staggered: $("#separate").checked },
          { message: t("Serving time updated", "开饭时间已更新") },
        );
      },
    );
    const read = () => new Date($("#day").value + "T" + $("#at").value).getTime();
    const preview = () => {
      const at = read();
      if (!Number.isFinite(at)) return;
      const meal = { ...m, target: at, staggered: $("#separate").checked };
      const now = Date.now(),
        p = plan(meal, now);
      $("#preview").innerHTML =
        (p.forecast > at + 1000
          ? `<p class="important">${t("Last dish estimated at ", "最后一道预计 ")}${time(ceil(p.forecast))}</p>`
          : "") + schedule(meal, now);
    };
    const set = (at) => {
      $("#day").value = dateInput(at);
      $("#at").value = hm(at);
      preview();
    };
    $("#content form").oninput = preview;
    for (const [key, n] of [
      ["earlier", -10],
      ["later", 10],
      ["earliest", 0],
    ]) {
      $("#content [data-act=" + key + "]").onclick = () =>
        set(
          n ? (read() || m.target) + n * MIN : ceil(plan({ ...m, target: Date.now() }, Date.now()).forecast),
        );
    }
    set(m.target);
  }
  const intField = (name, title, n, low = 0, high = 1440) =>
    `<label>${title}<input type="number" inputmode="numeric" min="${low}" max="${high}" required name="${name}" value="${n}"></label>`;
  function select(name, options, selected) {
    return `<select name="${name}">${options.map(([value, label]) => `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
  }
  function equipmentInput(d, i = "") {
    return (
      select(
        "station" + i,
        [
          ...Object.keys(stations).map((s) => [s, equipment(s)]),
          ["other", t("Other equipment…", "自定义厨具…")],
        ],
        Object.hasOwn(stations, d.station) ? d.station : "other",
      ) +
      `<input name="custom${i}" maxlength="64" placeholder="${t("Equipment name", "厨具名称")}" value="${Object.hasOwn(stations, d.station) ? "" : esc(d.station)}">`
    );
  }
  function wireEquipment(i = "") {
    const input = $('[name="custom' + i + '"]'),
      sel = $('[name="station' + i + '"]');
    function update() {
      input.hidden = sel.value !== "other";
      input.required = !input.hidden;
    }
    if (i !== "") sel.setAttribute("aria-label", t("Equipment for dish ", "厨具 · 菜品 ") + (i + 1));
    sel.onchange = update;
    update();
  }
  function getStation(form, i = "") {
    const value = (form.get("station" + i) === "other" ? form.get("custom" + i) : form.get("station" + i))
      .trim()
      .replace(/\s+/g, " ");
    if (!value) throw new Error(t("Name the equipment.", "请填写厨具名称。"));
    return (
      [...Object.keys(stations), ...data.meal.dishes.map((d) => d.station)].find(
        (s) => s.toLowerCase() === value.toLowerCase(),
      ) || value
    );
  }
  function editor(ref, kind = "custom") {
    const m = data.meal,
      d = ref ? dish(ref) : makeDish(kind);
    if (d.start != null || m.phase === "served" || (!ref && m.dishes.length >= 4)) return;
    const i = m.dishes.indexOf(d);
    let art = d.art;
    sheet(
      ref ? t("Edit dish", "编辑菜品") : t("Add dish", "加道菜"),
      '<details class="chooser"><summary>' +
        (ref ? t("Swap dish", "换一道菜") : t("Pick a dish", "从菜库选")) +
        `<span class="dishTotal">${dishKeys.length}${t(" dishes", " 道菜")}</span>` +
        icon("arrow") +
        "</summary>" +
        choices() +
        "</details>" +
        `<form><div class="dishName"><div class="artPreview">${artButton(d)}</div><label>${t("Dish", "菜名")}<input name="dish" required maxlength="100" value="${esc(d.name)}" placeholder="${t("e.g. Garlic noodles", "例如 蒜香面")}"></label></div>` +
        group(
          intField("minutes", t("Minutes", "烹饪分钟"), d.minutes, 1, 240) +
            `<label>${t("Equipment", "厨具")}${equipmentInput(d)}</label>`,
        ) +
        hint(
          t(
            "One cook and one dish per pan. Estimates assume ingredients are ready.",
            "同一口锅不能同时做两道菜，时间从备好菜算起。",
          ),
        ) +
        `<details><summary>${t("Timing details", "时间偏好")}</summary>
      <div class="stack"><label><input type="checkbox" name="hands" ${d.hands ? "checked" : ""}>${t("Needs my hands the whole time", "需要全程照看")}</label>` +
        group(
          intField("wait", t("Max wait (min)", "最多等候（分）"), d.wait) +
            intField("cleanup", t("Cleanup (min)", "换锅清理（分）"), d.cleanup),
        ) +
        hint(
          t(
            "Set how long you’d like this dish to wait before serving and how long you need to reuse the equipment.",
            "设置出锅后愿意等多久，以及同一厨具再次使用前的清理时间。",
          ),
        ) +
        (ref && m.dishes.length > 1
          ? `<label>${t("Ticket position", "菜单顺序")}${select(
              "order",
              m.dishes.map((_, j) => [j, String(j + 1)]),
              i,
            )}</label>`
          : "") +
        `</div></details>` +
        submit(ref ? t("Save changes", "保存修改") : t("Add to order", "加入菜单")) +
        (ref ? button("remove", t("Remove this dish", "移除这道菜"), "link", ref) : "") +
        "</form>",
      (form) => {
        const name = form.get("dish").trim();
        if (!name) throw new Error(t("Enter a dish name.", "请输入菜名。"));
        const next = {
          ...d,
          ...current(),
          minutes: +form.get("minutes"),
          station: getStation(form),
          hands: form.has("hands"),
          wait: +form.get("wait"),
          cleanup: +form.get("cleanup"),
        };
        const dishes = m.dishes.filter((x) => x.id !== ref);
        dishes.splice(form.has("order") ? +form.get("order") : dishes.length, 0, next);
        return saveMeal(
          { ...m, dishes },
          {
            message: name + t(" saved", " 已保存"),
            undoable: true,
            after: () => {
              if (!ref) $("#rows").scrollTop = $("#rows").scrollHeight;
            },
          },
        );
      },
    );
    const input = dialog.querySelector('[name="dish"]');
    const preview = dialog.querySelector(".artPreview");
    let artName = d.name;
    const current = () => {
      const name = input.value.trim();
      return { name, kind: name === d.name ? d.kind : "custom", art: name === artName ? art : undefined };
    };
    const refresh = () => {
      preview.innerHTML = artButton(current());
    };
    // Suggest defaults only while adding a new dish. Each touched control
    // belongs to the cook, even if the name changes again.
    const touched = new Set();
    const fields = input.form.elements;
    input.form.addEventListener("input", ({ target }) => touched.add(target.name));
    input.oninput = () => {
      refresh();
      if (ref) return;
      const preset = templates[byName(input.value) || "custom"];
      for (const field of ["minutes", "station", "wait", "hands"]) {
        if (touched.has(field)) continue;
        if (field === "hands") fields.hands.checked = preset.hands;
        else fields[field].value = preset[field];
      }
    };
    preview.onclick = (e) => {
      if (!e.target.closest(".artButton")) return;
      pickArt(current(), (key) => {
        artName = current().name;
        art = key;
        refresh();
        preview.querySelector("button").focus({ preventScroll: true });
      });
    };
    wireEquipment();
    filterCatalog($(".chooser"), $(".dishGrid"));
    for (const el of dialog.querySelectorAll('[data-act="preset"]')) {
      el.onclick = () => {
        if (busy || !store.canEdit) return;
        const next = makeDish(el.dataset.ref);
        const dishes = m.dishes.slice();
        if (ref) dishes[i] = { ...next, id: ref };
        else dishes.push(next);
        saveMeal(
          { ...m, dishes },
          {
            undoable: true,
            message: next.name + t(" added", " 已加入菜单"),
            after: () => radio.play("tick"),
          },
        ).catch(error);
      };
    }
  }
  function actual(ref) {
    const d = dish(ref),
      now = Date.now();
    const original = d.start ?? now;
    const diff = day(now) - day(original);
    const dates = Array.from({ length: Math.min(Math.max(diff, 1), 7) + 1 }, (_, i) => {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      return [i, i === 0 ? t("Today", "今天") : i === 1 ? t("Yesterday", "昨天") : day.toLocaleDateString()];
    });
    sheet(
      t("Actual start", "实际开火时间"),
      `<form><div class="key">${food(d)}<strong>${label(d)}</strong><b>${min(d.minutes)}</b></div>` +
        group(
          `<label>${t("Day", "日期")}${select("delta", dates, diff)}</label><label>${t("Started at", "开始时间")}<input type="time" required name="at" value="${hm(original)}"></label>`,
        ) +
        hint(
          t(
            "Only record a time when you really started cooking. The check will move with it.",
            "按真实的开火时间填写，检查时间会随之调整。",
          ),
        ) +
        submit(t("Confirm start", "确认开火")) +
        "</form>",
      (form) => {
        const stamp = new Date();
        const [h, m] = form.get("at").split(":").map(Number);
        stamp.setDate(stamp.getDate() - Number(form.get("delta")));
        stamp.setHours(h, m, 0, 0);
        return change(
          { type: d.start != null ? "correct" : "start", id: ref, at: stamp.getTime() },
          { undoable: true },
        );
      },
    );
  }
  function details(ref) {
    const m = data.meal,
      d = dish(ref);
    if (m.phase === "draft") return editor(ref);
    if (m.phase === "served") return info();
    const now = Date.now(),
      p = plan(m, now),
      r = p.rows.find((x) => x.id === ref);
    const running = d.start != null && d.end == null;
    const next = running && r.status === "check" && handoff(r, p, now);
    const subtitle = `<div class="key">${food(d)}<strong>${esc(equipment(d.station))}<small>${min(d.minutes)} · ${d.hands ? t("Hands-on", "全程照看") : t("Unattended", "无需照看")}</small></strong><b>${time(r.start)} → ${time(r.due)}</b></div>`;
    let body = "";
    if (running) {
      body =
        (d.due > now
          ? '<p class="important">' +
            t("Time left ", "还剩 ") +
            remaining(d.due - now) +
            t(" · Confirm only if ready.", " · 确认做好了再出锅。") +
            "</p>"
          : `<p>${t("Check the dish before confirming it’s out.", "先检查这道菜，再确认出锅。")}</p>`) +
        (next
          ? button(
              "swap",
              t(short(d) + " out & start " + lower(next), short(d) + "出锅，开始做" + short(next)),
              "red",
              ref,
            )
          : "") +
        button("out", short(d) + t(next ? " out only" : " out", "出锅"), next ? "green" : "red", ref) +
        `<form>${group(intField("extra", t("Extra minutes", "多加几分钟"), 1, 1, 240) + submit(t("Add time", "增加时间")))}</form>` +
        button("already", t("Correct actual start", "修正开火时间"), "link", ref);
    } else if (d.end != null) {
      body =
        `<p>${t("Confirmed out at ", "已确认出锅 ")}${time(d.end)}</p>` +
        (undo?.meal.id === m.id &&
        undo.meal.dishes.some((old) => old.id === d.id && old.start != null && old.end == null)
          ? button(
              "undoOut",
              undo.meal.dishes.some((old) => old.start == null && dish(old.id)?.start != null)
                ? t("Undo plating and next start", "撤回出锅和下道菜计时")
                : t("Undo plating", "撤回这次出锅"),
              "green",
              ref,
            )
          : "") +
        button("info", t("Dinner plan", "开饭计划"), "green");
    } else {
      if (r.status === "blocked") {
        const working = r.blockedBy.map(dish).filter((x) => x.end == null);
        const message = working.length
          ? t(
              "Wait for " + working.map(short).join(" & ") + " to come out first.",
              "请先等" + working.map(short).join("、") + "出锅。",
            )
          : t(
              "Changeover in progress. Check the plan for the next free time.",
              "正在清理厨具，请查看下次可用时间。",
            );
        body +=
          `<p class="important">${message}</p>` +
          (working.length
            ? button("dish", t("Check ", "检查") + short(working[0]), "green", working[0].id)
            : button("info", t("Dinner plan", "开饭计划"), "green"));
      } else {
        body +=
          button("start", t("Start " + lower(d) + " now", "现在开始" + short(d)), "red", ref) +
          button("already", t("Log earlier start", "补记开火"), "link", ref);
      }
      body += button("edit", t("Edit dish or equipment", "编辑菜品或厨具"), "", ref);
    }
    sheet(d.name, subtitle + body, (form) =>
      change({ type: "extend", id: ref, minutes: +form.get("extra") }, { undoable: true }),
    );
  }

  function settings() {
    const s = data.settings;
    sheet(
      t("Settings", "设置"),
      `<form>${group(
        `<label>Language / 语言${select(
          "lang",
          [
            ["en", "English"],
            ["zh", "简体中文"],
          ],
          s.lang,
        )}</label><label>${t("Kitchen", "厨房")}${select(
          "theme",
          [
            ["auto", t("Automatic", "自动")],
            ["light", t("Day", "日间")],
            ["dark", t("Night", "夜间")],
          ],
          s.theme,
        )}</label>`,
      )}
      <div class="mixer">
      <label><input type="checkbox" name="sound" ${s.sound ? "checked" : ""}>${t("Sound on", "开启声音")}</label>
      <label><input type="checkbox" name="music" ${s.music !== false ? "checked" : ""}>${t("Music", "背景音乐")}</label>
      <label class="mix-volume">${t("Music volume", "音乐音量")} <output>${s.volume ?? 36}%</output><input type="range" min="1" max="100" name="volume" value="${s.volume ?? 36}"></label>
      <label><input type="checkbox" name="effects" ${s.effects !== false ? "checked" : ""}>${t("Kitchen sounds", "厨房音效")}</label>
      <label><input type="checkbox" name="alerts" ${s.alerts !== false ? "checked" : ""}>${t("Timer bell", "到点响铃")}</label></div>
      <label class="keepLast"><input type="checkbox" name="remember" ${s.remember !== false ? "checked" : ""}>${t("Remember the last dinner and extra minutes", "记住上一桌和手动加时建议")}</label>
      <div class="mixer motion">
      <label><input type="checkbox" name="dance" ${s.dance !== false ? "checked" : ""}>${t("Dance while cooking", "烹饪时跳舞")}</label>
      <label><input type="checkbox" name="still" ${s.still ? "checked" : ""}>${t("Still artwork", "静态画面")}</label></div>` +
        hint(
          t(
            "Keep this view open and visible for reminders. On return, times are recalculated from your actual starts.",
            "请保持此窗口打开且可见才能收到提醒。返回时按实际开火时间恢复。",
          ),
        ) +
        submit(t("Save settings", "保存设置")) +
        "</form>" +
        group(button("test", t("Test bell", "试听铃声")) + button("dance", t("Try the dance", "试看舞步"))) +
        button("menu", icon("book") + " " + t("My meals", "我的菜单"), "green") +
        (store.canExpand ? button("expand", t("Open kitchen", "展开厨房")) : "") +
        (data.meal.phase === "live" ? button("blank", t("Cancel dinner", "取消这顿饭"), "link") : ""),
      (form) => {
        const s2 = {
          lang: form.get("lang"),
          theme: form.get("theme"),
          sound: form.has("sound"),
          music: form.has("music"),
          track: s.track,
          repeatOne: !!s.repeatOne,
          effects: form.has("effects"),
          alerts: form.has("alerts"),
          volume: Number(form.get("volume")),
          dance: form.has("dance"),
          remember: form.has("remember"),
          still: form.has("still"),
        };
        if (s2.sound) radio.unlock();
        const dishes = data.meal.dishes.map((d) => {
          const { en, cn } = templates[styleOf(d)] || templates.custom;
          return d.name === t(en, cn) ? { ...d, name: s2.lang === "zh" ? cn : en } : d;
        });
        return commit(
          {
            ...data,
            lastMeal: s2.remember ? data.lastMeal : undefined,
            meal: { ...data.meal, dishes },
            settings: s2,
          },
          { message: s2.lang === "zh" ? "已保存设置" : "Settings saved", after: () => radio.play("pop") },
        );
      },
    );
    const form = $("dialog form");
    form.elements.volume.oninput = () => {
      form.querySelector("output").textContent = form.elements.volume.value + "%";
      form.elements.music.checked = true;
      form.elements.sound.checked = true;
    };
    for (const name of ["music", "effects", "alerts"])
      form.elements[name].onchange = () => {
        if (form.elements[name].checked) form.elements.sound.checked = true;
      };
  }
  function mealCards() {
    return dinners
      .map(({ id, title, kinds }) => {
        const dishes = kinds.map(makeDish);
        const now = Date.now();
        const total = Math.ceil((plan({ ...fresh(dishes), target: now }, now).forecast - now) / MIN);
        const names = dishes.map((d) => esc(d.name)).join(" · ");
        const art = [dishes[1], dishes[2], dishes[0]].map((d) => `<i>${food(d)}</i>`).join("");
        return `<button class="special" data-act="dinner" data-ref="${id}">
        <span class="platter">${art}</span>
        <span class="specialText"><strong>${t(...title)}</strong><small>${names}</small></span>
        <span class="timeTag">${min(total)} ${icon("arrow")}</span>
      </button>`;
      })
      .join("");
  }
  // Edit a private ticket. Choosing a shortcut, entering a name and
  // changing equipment all have identical commit and undo semantics.
  function menu() {
    const current = data.meal;
    const previousDishes = fresh(current.dishes).dishes;
    let picks = [];
    const last = DinerMemories.recall(data.lastMeal);
    const editable = current.phase === "draft" && previousDishes.length;
    const repeat = (source, title, items) =>
      items.length
        ? '<button class="repeatPick" type="button" data-repeat="' +
          source +
          '"><span>' +
          title +
          "</span><small>" +
          items.map((d) => esc(d.name)).join(" · ") +
          "</small>" +
          icon("arrow") +
          "</button>"
        : "";
    const saved = new Map();
    const identity = (name) => byName(name) || "custom:" + name.trim().toLowerCase();
    for (const d of [...previousDishes, ...last, ...data.favorites.flatMap((f) => f.dishes)]) {
      const k = identity(d.name);
      if (!saved.has(k)) saved.set(k, d);
    }
    const quick = new Map([...saved].slice(0, 24));
    for (const k of ["rice", "steak", "greens", "sushi", "pasta", "onigiri", ...dishKeys]) {
      if (!quick.has(k)) quick.set(k, makeDish(k));
    }
    const options = [...quick.values()];
    const favorites = data.favorites
      .map(
        (f, i) =>
          `<div class="key"><strong>${esc(f.name)}<small>${esc(f.dishes.map((d) => d.name).join(" · "))}</small></strong>
        ${button("useFav", t("Use", "使用"), "link", i)}${button("delFav", icon("close") + `<span class="sr">${t("Remove", "移除")}</span>`, "link", i)}</div>`,
      )
      .join("");
    const canSave = !!current.dishes.length;
    const more = button("library", icon("book") + t("Meals & favorites", "套餐与收藏"), "link");
    const prompt = t("Type or paste dishes", "输入或粘贴菜名");
    sheet(
      t("What’s cooking?", "今天吃什么？"),
      `<div class="orderPad">
        <div class="entry">
          <textarea name="order" rows="1" maxlength="12000" enterkeyhint="done" aria-label="${prompt}" placeholder="${t("Rice, steak, tom yum 15 min", "米饭、牛排、冬阴功 15 分钟")}"></textarea>
          ${button("addNames", icon("plus") + t("Add", "加入"), "green")}
        </div>
        <div class="orderLine">${hint(t("Separate dishes with commas or line breaks.", "用顿号、逗号或换行分开。"))}${more}</div>
        <div class="quickFilters" hidden>${categories()}</div>
        <section class="suggestions">
          <div class="shortcuts"></div>
          ${button("browse", "", "link")}
        </section>
        <section class="orderList">
          <div class="orderLine"><strong class="orderCount" role="status"></strong>
          ${button("clearPicks", t("Clear", "清空"), "link")}</div>
          <div class="repeatOrder">${editable ? repeat("current", t("Edit this order", "修改原菜单"), previousDishes) : ""}
          ${repeat("last", t("Last dinner", "再做上次那桌"), last.length ? last : current.phase === "served" ? previousDishes : [])}</div>
          <div class="pickedRows"></div><div class="previewDishes" hidden></div>
        </section>
        <div class="buildBar"><div class="total" aria-live="polite"></div>${button("usePicks", current.phase === "live" ? t("Review order", "查看新计划") : t("Plan only", "只排时间"), current.phase === "live" ? "red" : "")}${current.phase !== "live" ? button("cookNow", t("Cook now", "现在开工"), "red") : ""}</div>
      </div>
      <div class="library" hidden>
        ${button("returnPad", t("← Back to my order", "← 返回点菜"), "link")}
        ${favorites ? `<div class="section">${favorites}</div>` : ""}
        <div class="specials">${mealCards()}</div>
        ${group(button("paste", t("Import list", "导入清单")) + button("blank", t("Blank menu", "空白菜单")))}
        ${canSave ? group(button("info", t("View plan", "查看计划")) + button("saveFav", icon("heart") + t("Save meal", "收藏当前菜单"))) : ""}
        ${canSave && store.canReview ? button("review", t("Review plan for Chat", "预览聊天卡片"), "link") : ""}
        ${store.canExpand ? button("expand", t("Open kitchen", "展开厨房")) : ""}
      </div>`,
    );
    const input = $(".entry textarea");
    const use = $('[data-act="usePicks"]');
    const rows = $(".pickedRows");
    const cook = $('[data-act="cookNow"]');
    $(".repeatOrder").onclick = (e) => {
      const choice = e.target.closest("[data-repeat]");
      if (!choice || busy || !store.canEdit) return;
      picks = fresh(choice.dataset.repeat === "current" || !last.length ? previousDishes : last).dishes;
      paint();
    };
    const shortcuts = $(".shortcuts");
    const add = $('[data-act="addNames"]');
    const browse = $('[data-act="browse"]');
    let expanded = false;
    const toggle = (open) => {
      $(".orderPad").hidden = open;
      $(".library").hidden = !open;
      $("#title").textContent = open
        ? t("Meals & favorites", "套餐与收藏")
        : t("What’s cooking?", "今天吃什么？");
      $(".sheet").scrollTop = 0;
      $(open ? '[data-act="returnPad"]' : '[data-act="library"]').focus({ preventScroll: true });
    };
    $('[data-act="library"]').onclick = () => toggle(true);
    $('[data-act="returnPad"]').onclick = () => toggle(false);
    const sameChoice = (a, b) => identity(a.name) === identity(b.name);
    let activeGroup = "all";
    const groupBar = $(".quickFilters");
    bindCategories(groupBar, (key) => {
      activeGroup = key;
      shortcuts.scrollTop = 0;
      showSuggestions();
    });
    function showSuggestions() {
      const query = input.value.trim();
      const listed = expanded || !!query;
      const key = byName(query);
      const related =
        query && query.length <= 100 && !/[\n、，,；;\d０-９]/.test(query)
          ? DinerOrder.artwork("custom", query)
          : null;
      const scroll = shortcuts.scrollTop;
      const matches = (listed ? options : options.slice(0, 6))
        .map((d, i) => {
          const kind = styleOf(d);
          if (
            query &&
            (related === "custom" || related !== kind) &&
            !DinerCatalog.matches(kind, query, d.name)
          )
            return "";
          if (expanded && !query && activeGroup !== "all" && activeGroup !== templates[kind].group) return "";
          const active = !query && picks.some((p) => sameChoice(p, d));
          return `<button type="button" class="quickDish${kind === key ? " bestMatch" : ""}" data-option="${i}" aria-label="${esc(d.name)} · ${min(d.minutes)}" aria-pressed="${active}" ${!active && picks.length >= 4 ? "disabled" : ""}>
            ${food(d)}<strong>${esc(d.name === "Pan-seared steak" ? "Steak" : d.name)}</strong><small>${min(d.minutes)}</small></button>`;
        })
        .filter(Boolean);
      $(".suggestions").hidden = matches.length === 0;
      shortcuts.classList.toggle("expanded", listed);
      shortcuts.innerHTML = matches.join("");
      shortcuts.scrollTop = query || !listed ? 0 : scroll;
      groupBar.hidden = !expanded || !!query;
      browse.hidden = !!query;
      browse.textContent = expanded ? t("Less", "收起") : t("All dishes", "更多菜");
    }
    function readOrder() {
      if (!input.value.trim()) return { batch: [] };
      const items = DinerOrder.parse(input.value);
      if (items.length + picks.length > 4)
        return { issue: t("Up to four dishes per meal.", "一桌最多四道菜，删掉多出的菜名即可。") };
      if (!items.length || items.some(({ name }) => !name || name.length > 100))
        return { issue: t("Use 1–100 characters per dish.", "每道菜名请填 1 至 100 个字。") };
      if (
        items.some(
          ({ minutes }) => minutes != null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 240),
        )
      )
        return { issue: t("Use a whole number from 1 to 240 minutes.", "请填写 1 到 240 之间的整数分钟。") };
      return {
        batch: items.map(({ name, minutes }) => {
          const preset = byName(name);
          const previous = saved.get(identity(name));
          const d = previous || makeDish(preset || "custom");
          return { ...d, id: id(), name, minutes: minutes ?? (previous || preset ? d.minutes : "") };
        }),
      };
    }
    function summary() {
      const full = picks.length >= 4;
      const typed = !!input.value.trim();
      add.disabled = full || !typed || !store.canEdit;
      input.disabled = full;
      input.placeholder = full
        ? t("Four dishes selected. Remove one to add another.", "已选四道，移除一道就能换菜")
        : t("Rice, steak, tom yum 15 min", "米饭、牛排、冬阴功 15 分钟");
      const { batch = [], issue } = readOrder();
      const all = [...picks, ...batch];
      const valid =
        !issue &&
        all.length &&
        all.every((d) => Number.isInteger(d.minutes) && d.minutes > 0 && d.minutes <= 240);
      use.disabled = !store.canEdit || (!all.length && !typed);
      if (cook) cook.disabled = use.disabled;
      $(".orderCount").textContent = t("Your order", "这一桌") + " · " + all.length + " / 4";
      $('[data-act="clearPicks"]').hidden = !picks.length && !typed;
      $(".repeatOrder").hidden = !!(picks.length || typed || !$(".repeatOrder").childElementCount);
      $(".emptyPad")?.toggleAttribute("hidden", !!typed || !$(".repeatOrder").hidden);
      const preview = $(".previewDishes");
      preview.hidden = !typed;
      preview.innerHTML = issue
        ? '<strong class="important">' + esc(issue) + "</strong>"
        : batch
            .map(
              (d) =>
                "<span>" +
                food(d) +
                "<b>" +
                esc(d.name) +
                "</b><small>" +
                (d.minutes ? min(d.minutes) : t("Set time", "待填用时")) +
                "</small></span>",
            )
            .join("");
      let text = t("Choose 1–4 dishes", "可选 1 至 4 道菜");
      let primary = t("Cook now", "现在开工");
      if (valid) {
        const now = Date.now();
        const p = plan({ phase: "draft", target: now, dishes: all }, now);
        const first = all.find((d) => d.id === p.next.id);
        text = t("About ", "全桌约 ") + min(Math.ceil((p.forecast - now) / MIN));
        primary =
          t("Start ", "开火 · ") +
          esc(
            Array.from(first.name).length <= 10
              ? first.name
              : Array.from(first.name).slice(0, 8).join("") + "…",
          );
      } else if (all.length || typed) {
        text = issue ? t("Check the list", "检查菜名") : t("Set the times", "请补全用时");
        primary = t("Review", "补全用时");
      }
      if (cook) cook.innerHTML = primary;
      $(".total").textContent = text;
      for (const el of rows.querySelectorAll("[data-extra]")) {
        const d = picks[Number(el.dataset.extra)];
        const extra = DinerMemories.suggest(data.lastMeal, d);
        el.hidden = !extra;
        if (extra) el.textContent = t("Last time +", "上次加了 ") + min(extra) + t(" · Use", " · 采用");
      }
    }
    function paint() {
      $("#error").textContent = "";
      rows.innerHTML =
        picks
          .map((d, i) => {
            const title = esc(d.name);
            const choices = Object.keys(stations);
            if (!choices.includes(d.station)) choices.push(d.station);
            return `<div class="picked" data-row="${i}">
          ${artButton(d)}<strong>${title}</strong>
          <label><input aria-label="${title} · ${t("Minutes", "分钟")}" type="number" inputmode="numeric" min="1" max="240" required placeholder="–" value="${d.minutes}">${t("min", "分")}</label>
          <select aria-label="${title} · ${t("Equipment", "厨具")}">${choices.map((k) => `<option value="${esc(k)}" ${k === d.station ? "selected" : ""}>${esc(equipment(k))}</option>`).join("")}</select>
          <button type="button" class="removePick" aria-label="${t("Remove ", "移除")}${title}">${icon("close")}</button>
          <button type="button" class="addExtra" data-extra="${i}" hidden></button>
        </div>`;
          })
          .join("") ||
        `<div class="emptyPad"><img src="bok.webp" alt="">${t("Tap a dish above or type your own.", "点上面的菜，或者写下你的拿手菜。")}</div>`;
      showSuggestions();
      summary();
    }
    function ingest() {
      if (!input.value.trim()) return true;
      const { batch, issue } = readOrder();
      if (issue) {
        error(issue);
        input.focus();
        return false;
      }
      picks.push(...batch);
      input.value = "";
      expanded = false;
      paint();
      return true;
    }
    const firstMissing = () => rows.querySelector("input:invalid");
    function addTyped() {
      if (!store.canEdit || busy || !ingest()) return;
      const focus = firstMissing() || (picks.length === 4 ? use : input);
      focus.focus();
    }
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        addTyped();
      }
    };
    input.oninput = () => {
      $("#error").textContent = "";
      showSuggestions();
      summary();
    };
    add.onclick = addTyped;
    // A preset supplies editable dishes inside this same pad.
    for (const option of dialog.querySelectorAll("[data-act=dinner], [data-act=useFav]")) {
      option.onclick = () => {
        if (busy || !store.canEdit) return;
        const ref = option.dataset.ref;
        picks =
          option.dataset.act === "dinner"
            ? dinners.find((item) => item.id === ref).kinds.map(makeDish)
            : fresh(data.favorites[Number(ref)].dishes).dishes;
        input.value = "";
        expanded = false;
        paint();
        toggle(false);
      };
    }
    browse.onclick = () => {
      expanded = !expanded;
      showSuggestions();
    };
    $('[data-act="clearPicks"]').onclick = () => {
      picks = [];
      input.value = "";
      paint();
      input.focus();
    };
    shortcuts.onclick = (event) => {
      const target = event.target.closest("[data-option]");
      if (!target || !store.canEdit || busy) return;
      const d = options[target.dataset.option];
      const i = picks.findIndex((p) => sameChoice(p, d));
      if (i >= 0 && !input.value.trim()) picks.splice(i, 1);
      else if (picks.length < 4) picks.push({ ...d, id: id() });
      input.value = "";
      paint();
      if (event.detail === 0) shortcuts.querySelector(`[data-option="${target.dataset.option}"]`)?.focus();
    };
    rows.oninput = ({ target }) => {
      const d = picks[Number(target.closest(".picked").dataset.row)];
      if (target.matches("select")) d.station = target.value;
      else d.minutes = target.value ? Number(target.value) : "";
      summary();
    };
    rows.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const index = Number(b.closest(".picked").dataset.row);
      if (b.hasAttribute("data-extra")) {
        const d = picks[index];
        d.minutes += DinerMemories.suggest(data.lastMeal, d);
        paint();
        return;
      }
      if (b.classList.contains("artButton")) {
        const d = picks[index];
        pickArt(d, (art) => {
          d.art = art;
          b.outerHTML = artButton(d);
          rows.querySelectorAll(".artButton")[index]?.focus({ preventScroll: true });
        });
        return;
      }
      picks.splice(index, 1);
      paint();
    };
    const finish = (start) => {
      if (busy || !store.canEdit || !ingest()) return;
      const invalid = firstMissing();
      if (invalid) {
        invalid.focus();
        invalid.reportValidity();
        return;
      }
      if (picks.length) Promise.resolve(choose(picks, start)).catch(error);
    };
    use.onclick = () => finish(false);
    if (cook) cook.onclick = () => finish(true);
    paint();
    if (store.canEdit && !matchMedia("(pointer:coarse)").matches) input.focus({ preventScroll: true });
  }

  function choose(dishes, start = false) {
    const meal = fresh(dishes);
    if (data.meal.phase === "live") return replace(meal);
    if (data.meal.phase === "draft" && data.meal.targetPicked) {
      meal.target = data.meal.target;
      meal.staggered = data.meal.staggered;
      meal.targetPicked = true;
    }
    const starts = new Map(plan(meal, Date.now()).rows.map((r) => [r.id, r.start]));
    meal.dishes.sort((a, b) => starts.get(a.id) - starts.get(b.id));
    if (start) return startNow(meal, plan(meal, Date.now()).next.id);
    return saveMeal(meal, {
      undoable: true,
      message: t("Order planned", "已排好时间"),
      animation: "go",
      after: () => radio.play("tick"),
    });
  }
  function startNow(meal, ref) {
    const now = Date.now();
    const d = meal.dishes.find((x) => x.id === ref);
    if (data.settings.sound) radio.unlock();
    const live = apply(meal, { type: "adopt" }, now);
    if (live.targetPicked === false) live.target = plan({ ...live, target: now }, now).forecast;
    const started = apply(live, { type: "start", id: ref }, now);
    return saveMeal(started, {
      message:
        d.name + t(" started. Keep this view visible for alerts.", "已计时，保持页面可见才能收到提醒。"),
      animation: "go",
      undoable: true,
      after: () => radio.action("start", styleOf(d)),
    });
  }
  function choices() {
    return `${catalogSearch()}<div class="dishGrid">${dishKeys
      .map((k) => {
        const { en, cn, minutes } = templates[k];
        return `<button class="pick" data-act="preset" data-ref="${k}" type="button">
        ${food({ kind: k })}<strong>${t(en, cn)}</strong><small>${min(minutes)}</small></button>`;
      })
      .join("")}</div>${noMatch()}`;
  }
  function favorite(meal) {
    const dishes = fresh(meal.dishes).dishes;
    sheet(
      t("Save this meal", "收藏这顿饭"),
      `<form><label>${t("Meal name", "菜单名称")}<input required maxlength="80" name="name" value="${esc(
        dishes
          .map((d) => d.name)
          .join(" · ")
          .slice(0, 80),
      )}"></label>` +
        hint(t("Save the estimates without any running timers.", "只收藏预计用时，不保留当前计时。")) +
        submit(t("Save meal", "收藏菜单")) +
        "</form>",
      (form) => {
        const name = form.get("name").trim();
        if (!name) throw new Error(t("Name the meal.", "请填写菜单名称。"));
        return commit(
          { ...data, favorites: [{ name, dishes }, ...data.favorites] },
          { message: t("Meal saved", "已收藏菜单") },
        );
      },
    );
  }
  function replace(meal, review = false) {
    if (!review && (data.meal.phase === "served" || !data.meal.dishes.length)) return saveMeal(meal);
    draft = meal;
    const live = data.meal.phase === "live";
    sheet(
      live ? t("Keep cooking?", "继续当前这顿饭？") : t("New order", "更换菜单"),
      (meal.dishes.length ? schedule(meal) : "") +
        (live
          ? `<p class="important">${t("Replacing this dinner ends its timers. It cannot turn off your equipment.", "更换菜单会结束当前计时。应用无法关闭实际厨具。")}</p>` +
            (meal.dishes.length
              ? button("keepFav", t("Save new dishes for later", "收藏新菜单，稍后再做"), "green")
              : "")
          : hint(
              t("This replaces the current order. No timers will start.", "将替换当前菜单，不会启动计时。"),
            )) +
        button(
          "replace",
          live ? t("End dinner and replace", "结束当前计时并更换") : t("Use this draft", "使用这份草稿"),
          "red",
        ) +
        button("close", t("Keep current meal", "保留当前菜单"), "link"),
    );
  }
  function paste(text = "") {
    sheet(
      t("Paste a dish list", "粘贴菜品清单"),
      `<form><label>${t("One dish per line", "每行一道菜")}<textarea name="list" maxlength="12000" rows="6" required placeholder="${t("Rice — 30 min&#10;Greens — 5 min", "米饭 30 分钟&#10;青菜 5 分钟")}">${esc(text)}</textarea></label>` +
        hint(
          t(
            "Add minutes for custom dishes. The menu fills in times it knows.",
            "菜库里的菜会自动填入用时。其他菜可以写成「咖喱饭 20 分钟」。",
          ),
        ) +
        submit(t("Review dishes", "核对菜品")) +
        "</form>",
      (form) => parseList(form.get("list")),
    );
  }
  function parseList(text) {
    const lines = DinerOrder.parse(text);
    if (!lines.length || lines.length > 50)
      throw new Error(t("Choose 1–50 lines.", "请粘贴 1 至 50 行文字。"));
    const dishes = lines.map(({ name, minutes }) => {
      const kind = byName(name) || "custom";
      return {
        ...makeDish(kind),
        name,
        minutes: minutes ?? (kind === "custom" ? "" : templates[kind].minutes),
      };
    });
    sheet(
      t("Review dishes", "核对菜品"),
      hint(
        t(
          "Choose up to four. Check minutes and equipment. New dishes need your hands unless you change this later.",
          "最多选择四道，请核对分钟和厨具。未识别的菜默认全程照看，可稍后修改。",
        ),
      ) +
        `<form>${dishes
          .map(
            (d, i) => `<div class="import">
      <input type="checkbox" name="pick${i}" aria-label="${t("Include dish ", "选择 ")}${i + 1}" ${i < 4 ? "checked" : ""}>
      <input aria-label="${t("Dish", "菜品")}" name="name${i}" value="${esc(d.name)}" maxlength="100">
      <input aria-label="${t("Minutes", "分钟")}" name="min${i}" type="number" placeholder="min" value="${d.minutes}">
      ${equipmentInput(d, i)}</div>`,
          )
          .join("")}${submit(t("Preview order", "预览菜单"))}</form>`,
      (form) => {
        const selected = [];
        dishes.forEach((d, i) => {
          if (!form.has("pick" + i)) return;
          const name = form.get("name" + i).trim(),
            minutes = Number(form.get("min" + i));
          if (!name || name.length > 100 || !Number.isInteger(minutes) || minutes < 1 || minutes > 240)
            throw new Error(
              t(
                "Each selected dish needs a name and 1–240 whole minutes.",
                "每道选中的菜需要菜名和 1 至 240 分钟的整数。",
              ),
            );
          selected.push({
            ...d,
            kind: name === d.name ? d.kind : "custom",
            name,
            minutes,
            station: getStation(form, i),
          });
        });
        if (!selected.length || selected.length > 4)
          throw new Error(t("Select one to four dishes.", "请选择 1 至 4 道菜。"));
        return replace(fresh(selected), true);
      },
    );
    dishes.forEach((_, i) => wireEquipment(i));
    $("dialog form").noValidate = true;
  }
  async function act(key, ref) {
    if (key === "close") return dialog.close();
    if (!store || key === "refresh") return location.reload();
    if (busy) return;
    if (
      !store.canEdit &&
      ![
        "play",
        "info",
        "menu",
        "expand",
        "reload",
        "settings",
        "music",
        "jukebox",
        "focus",
        "bellStatus",
        "sound",
        "test",
        "dance",
        "review",
      ].includes(key)
    ) {
      if (dialog.open) error(t("Read only. Check access on the Mac.", "只读，请在 Mac 上检查编辑权限。"));
      else
        note(
          t("Read only. Check access on the Mac.", "只读，请在 Mac 上检查编辑权限。"),
          "reload",
          t("Reload", "重新加载"),
        );
      return;
    }
    if (!["sound", "music", "jukebox", "test"].includes(key) && data.settings.sound) {
      radio.unlock();
      const m = data.meal;
      radio.sync(data.settings, $("#diner").hasAttribute("data-check"), m.phase === "served");
    }
    switch (key) {
      case "focus":
        focused = !focused;
        draw();
        return;
      case "bellStatus":
        if (!data.settings.sound || data.settings.alerts === false) return settings();
        draw();
        return;
      case "early":
        return details(ref);
      case "reload": {
        const current = await store.reload();
        external(current);
        return;
      }
      case "retry":
        return pending?.();
      case "play":
        dialog.close();
        if (motion.matches || data.settings.still) return note(t("Still artwork enabled", "已启用静态画面"));
        if (data.meal.phase === "served") {
          stage?.play("feast");
          radio.action("serve");
        } else {
          stage?.play("stop");
          radio.action("stop");
        }
        return;
      case "settings":
        return settings();
      case "test":
        radio.unlock();
        radio.play("bell", 0, 1, true);
        return;
      case "dance":
        dialog.close();
        if (data.settings.still || motion.matches) return note(t("Still artwork enabled", "已启用静态画面"));
        if (data.meal.phase === "served")
          return note(t("Start another meal to dance.", "再做一顿就能试跳了。"));
        dancePreview();
        return;
      case "jukebox":
        return jukebox();
      case "music": {
        const on = !["playing", "starting"].includes(radio.status);
        await changeAudio({ ...data.settings, sound: true, music: on });
        if (on && data.settings.dance !== false && data.meal.phase === "draft") dancePreview();
        return;
      }
      case "sound": {
        const sound = !data.settings.sound;
        await changeAudio({ ...data.settings, sound });
        if (sound && data.settings.sound) radio.play("pop");
        return;
      }
      case "target":
        return targetSheet();
      case "info":
        return info();
      case "menu":
        return menu();
      case "paste":
        return paste();
      case "sample":
        return replace(sample());
      case "blank":
        return replace(fresh([]));
      case "again":
        return replace(fresh(data.meal.dishes));
      case "saveFav":
        return favorite(data.meal);
      case "keepFav":
        return favorite(draft);
      case "delFav":
        return sheet(
          t("Remove favorite?", "移除收藏？"),
          `<p>${esc(data.favorites[Number(ref)].name)}</p>` +
            button("forget", t("Remove", "移除"), "red", ref),
        );
      case "forget":
        return commit(
          { ...data, favorites: data.favorites.filter((_, i) => i !== Number(ref)) },
          { after: menu },
        );
      case "replace":
        return saveMeal(draft, { undoable: data.meal.phase === "draft" });
      case "add":
        return editor();
      case "edit":
        return editor(ref);
      case "dish": {
        if (nowRow(ref)?.status === "blocked") {
          stage?.play("stop", currentRole(dish(ref)));
          radio.action("stop");
          const d = dish(ref),
            r = nowRow(ref);
          const blockers = r.blockedBy.map(dish).filter((d) => !d.end);
          if (blockers.length && !dialog.open) {
            note(
              t(
                d.name + " is waiting for " + blockers.map((d) => d.name).join(" & "),
                d.name + "要等" + blockers.map((d) => d.name).join("、") + "出锅",
              ),
              "blocked",
              t("Details", "详情"),
              7000,
            );
            $("#notice button").dataset.ref = ref;
            return;
          }
        }
        return details(ref);
      }
      case "blocked":
        return details(ref);
      case "already":
        return actual(ref);
      case "remove": {
        const dishes = data.meal.dishes.filter((d) => d.id !== ref || d.start != null);
        if (!dishes.length && data.meal.phase === "live") return replace(fresh([]));
        return saveMeal(
          { ...data.meal, dishes },
          { undoable: true, message: t("Dish removed", "已移除菜品") },
        );
      }
      case "now":
        return startNow(data.meal, ref);
      case "adopt":
        return change({ type: key }, { animation: "point" });
      case "swap": {
        const p = plan(data.meal, Date.now()),
          r = p.rows.find((x) => x.id === ref);
        const next = handoff(r, p, Date.now());
        if (!next || r.status !== "check") return details(ref);
        return change({ type: key, id: ref, nextId: next.id }, { undoable: true });
      }
      case "out":
        return change({ type: key, id: ref }, { undoable: true });
      case "start":
      case "extend":
        return change(
          { type: key, id: ref },
          { undoable: true, animation: key === "extend" ? "stop" : "go" },
        );
      case "serve":
        return change({ type: key }, { animation: "feast" });
      case "undoOut":
        if (
          undo?.meal.id === data.meal.id &&
          dish(ref)?.end != null &&
          undo.meal.dishes.some((d) => d.id === ref && d.start != null && d.end == null)
        )
          return saveMeal(undo.meal, { message: t("Timer restored", "已恢复计时") });
        return details(ref);
      case "undo":
        if (undo && undo.until >= Date.now()) return saveMeal(undo.meal, { message: t("Undone", "已撤销") });
        return note();
      case "expand":
        return store.expand();
      case "review":
        if (!store.state) {
          return commit(data, {
            after: () =>
              sheet(
                t("Plan saved", "计划已保存"),
                button("review", t("Review plan for Chat", "预览聊天卡片"), "red"),
              ),
          });
        }
        return store.review().then(() => dialog.close());
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (b && !b.disabled && !b.onclick) act(b.dataset.act, b.dataset.ref).catch(error);
  });
  function external(state) {
    encoreUntil = 0;
    data = state || initial();
    dialog.close();
    pending = undo = null;
    draw();
    note(t("Latest plan loaded", "已加载最新计划"));
  }
  function receive(item) {
    if (!store || !data) return;
    const open = () => {
      if (item.type === "text") return paste(item.text);
      return replace(item.meal, true);
    };
    if (dialog.open) {
      dialog.addEventListener("close", open, { once: true });
    } else open();
  }
  async function init() {
    store = await DinerStore.open({
      onChange: external,
      onContext: draw,
      onHandoff: receive,
      onError: error,
    });
    data = store.state || initial();
    try {
      stage = globalThis.DinerStage?.mount($("#stage"));
    } catch {
      $("#performance").hidden = true;
    }
    draw();
    if (data.meal.phase === "live")
      note(
        t("Dinner resumed. Check your equipment.", "已恢复计时，请核对实际烹饪情况。"),
        "info",
        t("View plan", "查看计划"),
      );
    setInterval(() => {
      if (!document.hidden) draw();
    }, 500);
    motion.addEventListener("change", draw);
    systemDark.addEventListener("change", draw);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) encoreUntil = 0;
      else draw();
    });
    window.addEventListener("pageshow", draw);
  }
  init().catch((e) => sheet("Ding’s Diner", `<p>${esc(e.message)}</p>` + button("refresh", "Reload", "red")));
})();
