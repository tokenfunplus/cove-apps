(() => {
  "use strict";
  const $ = (sel) => document.querySelector(sel),
    $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const P = SaltPhoto,
    store = SaltStore,
    { catalog, group, photos, picks } = SaltCatalog;
  const baseLang = navigator.language.slice(0, 2);
  const s = {
    lang: ["zh", "ja"].includes(baseLang) ? baseLang : "en",
    view: "hall",
    other: 5,
    tab: 0,
    favs: [],
    photo: 0,
    grid: false,
    desk: 0,
    count: 0,
    split: 50,
    recipe: null,
    caption: "",
    note: "",
    frame: 0,
    ink: 0,
    ratio: 0,
  };
  const knobs = [
    ["Exposure", -2, 2, 0.1],
    ["Warmth", -40, 40, 1],
    ["Contrast", -40, 40, 1],
    ["Grain", -30, 45, 1],
    ["Shadows", -60, 60, 1],
    ["Highlights", -60, 60, 1],
  ];
  const ui = SaltControls,
    tracks = [],
    languages = { en: "EN", zh: "\u4e2d\u6587", ja: "\u65e5\u672c\u8a9e" };
  const crops = ["Original", "1:1", "3:2", "4:3", "6:7", "2.35:1"];
  let divider,
    dial,
    burst = false;
  function choose(title, items, selected, onSelect) {
    const menu = element("div", "", "choices");
    items.forEach(([id, name]) => {
      const button = action(
        name,
        () => {
          ui.close();
          onSelect(id);
          draw();
        },
        "option",
      );
      button.setAttribute("aria-pressed", id === selected);
      if (id === selected) button.append(element("span", "✓"));
      menu.append(button);
    });
    modal(title, menu);
    menu.querySelector("[aria-pressed=true]")?.focus();
  }
  const apps = $$(".sc-app"),
    popup = $("#popup"),
    body = $("#popup-body");
  const model = (i) => catalog[i][0] + " " + catalog[i][1],
    pad = (x) => String(x).padStart(2, "0");
  const context = () => cove.ui.getContext(),
    phoneView = () => !!context().phone;
  const tr = (k) => SaltPhrases[k]?.[{ zh: 0, ja: 1 }[s.lang]] ?? k;
  const press = (sel, key, value) =>
    $$(sel).forEach((el) =>
      el.setAttribute("aria-pressed", el.dataset[key] === String(value)),
    );
  const active = (key, on) =>
    $('[data-go="' + key + '"]').setAttribute("aria-pressed", on);
  const fresh = (model) => ({
    model,
    mode: Number(model % 6 === 5),
    style: -1,
    ev: 0,
    zoom: 1,
    date: model % 6 === 5,
    adjust: knobs.map(() => 0),
    curves: [0, 0, 0, 0],
    lab: P.lab(),
  });
  const number = (n, min, max, alt = 0) =>
    Number.isFinite(n) && n >= min && n <= max ? n : alt;
  const index = (n, max, alt = 0) =>
    Number.isInteger(n) ? number(n, 0, max, alt) : alt;
  function recipe(r) {
    const mode = index(r.mode, 1),
      style = index(r.style, 3 + mode, -1);
    return {
      model: index(r.model, 35, 2),
      mode,
      style,
      ev: number(r.ev, -2, 2),
      zoom: number(r.zoom, 1, 3, 1),
      lab: P.lab(r.lab),
      date: r.date === true,
      adjust: knobs.map(([, min, max], i) => number(r.adjust?.[i], min, max)),
      curves: [0, 1, 2, 3].map((i) => number(r.curves?.[i], -50, 50)),
    };
  }
  Object.assign(s, fresh(2));
  let roll = [],
    strip = [],
    proofs = [],
    revision,
    ready = false,
    raw = false,
    zebra = false,
    rgb = false,
    busy = false,
    info;
  let noticeTimer,
    writing = false,
    lastPrefs,
    session = null,
    frameRequest;
  const photo = () => roll[s.photo];
  const label = (i) =>
    roll[i].sample >= 0
      ? tr(photos[roll[i].sample])
      : tr("Photo") + " " + pad(i - 3);
  const frames = () =>
    s.frame === 3
      ? [s.photo, ...strip.filter((i) => i !== s.photo)].slice(0, 3)
      : [s.photo];
  const profile = () => ({
    ...recipe(s),
    frame: s.frame,
    ink: s.ink,
    ratio: s.ratio,
    caption: s.caption,
    note: s.note,
    time: photo().time,
  });
  function element(tag, content = "", className = "") {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = content;
    return el;
  }
  function action(title, fn, cls = "cc-soft") {
    const b = element("button", tr(title), cls);
    b.onclick = () => run(fn);
    return b;
  }
  function thumb(url, title = "") {
    const img = new Image();
    img.src = url;
    img.alt = title;
    return img;
  }
  function notice(key) {
    const el = $(".cc-notice");
    el.hidden = false;
    el.textContent = tr(key);
    if (!popup.hidden) popup.append(el);
    else $("#sl-club").append(el);
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => (el.hidden = true), 4300);
  }
  function modal(title, ...nodes) {
    $(".popup-title h2").textContent = tr(title);
    body.replaceChildren(...nodes);
    ui.show();
    popup.scrollTop = 0;
  }
  function run(fn) {
    try {
      Promise.resolve(fn()).catch(failed);
    } catch (e) {
      failed(e);
    }
  }
  function failed(e) {
    notice(
      [
        "Salt storage is full. Remove photos on your Mac and try again.",
        "Transfer interrupted. Check Salt on your Mac before trying again.",
        "Pair again with Add photos and edit records enabled for Salt.",
      ].includes(e?.message)
        ? e.message
        : "Action unavailable. Check access and try again.",
    );
  }
  function prefs() {
    return JSON.stringify({
      lang: s.lang,
      favs: s.favs,
      model: s.model,
      count: s.count,
      recipe: s.recipe,
    });
  }
  async function remember() {
    if (!ready || writing || phoneView() || context().readOnly) return;
    writing = true;
    try {
      while (lastPrefs !== prefs()) {
        const snapshot = prefs();
        await store.savePrefs(JSON.parse(snapshot));
        lastPrefs = snapshot;
      }
    } catch {
      notice("Preferences could not be saved.");
    } finally {
      writing = false;
    }
  }
  const originals = [];
  function initUI() {
    const walker = document.createTreeWalker(
      $("#sl-club"),
      NodeFilter.SHOW_TEXT,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode,
        text = node.data,
        key = text.trim();
      if (key && Object.hasOwn(SaltPhrases, key))
        originals.push(() => (node.data = text.replace(key, tr(key))));
    }
    for (const el of $$("[aria-label],[title]")) {
      for (const attr of ["aria-label", "title"]) {
        const key = el.getAttribute(attr);
        if (key) originals.push(() => el.setAttribute(attr, tr(key)));
      }
    }

    knobs.forEach(([, min, max, step], i) => {
      const l = element("div"),
        input = element("div");
      l.className = "tuning";
      tracks.push(
        ui.track(input, min, max, step, (v) => {
          s.adjust[i] = v;
          repaint();
        }),
      );
      input.dataset.tune = i;
      l.append(element("span"), element("output"), input);
      $(".cc-knobs").append(l);
    });
    P.papers.forEach((color, i) => {
      const b = element("button");
      b.dataset.ink = i;
      b.style.background = color;
      $(".cc-papers").append(b);
    });
    localize();
  }
  function localize() {
    document.documentElement.lang = $("#sl-club").lang = s.lang;
    $("#cc-lang").textContent = languages[s.lang];
    originals.forEach((fn) => fn());
    $(".cc-tabs").replaceChildren(
      ...["All", ...group, "Saved"].map((v, i) => {
        const b = element("button", (i === 7 ? "★ " : "") + tr(v));
        b.dataset.filter = i;
        return b;
      }),
    );
    $$(".cc-knobs .tuning span").forEach((e, i) => {
      e.textContent = tr(knobs[i][0]);
      e.parentElement
        .querySelector(".track")
        .setAttribute("aria-label", e.textContent);
    });
    $$("[data-ink]").forEach((b, i) =>
      b.setAttribute(
        "aria-label",
        tr(["Ivory", "Blush", "Sea blue", "Ink"][i]),
      ),
    );
  }
  function selectPhoto(i) {
    if (!roll[i] || (album.wait && i >= 4)) return;
    if (i !== s.photo) {
      syncEdit();
      s.photo = i;
      s.note = photo().note || "";
      s.caption = photo().caption || "";
      if (photo().edit) restoreEdit(photo());
      saveRoll();
      raw = false;
      $("#analysis").replaceChildren();
    }
    if (!strip.includes(i)) strip = [i, ...strip].slice(0, 3);
  }
  function photoButtons() {
    for (const row of $$(
      "#sl-" + s.view + " .cc-picks, #sl-" + s.view + " .cc-dots",
    )) {
      const dots = row.classList.contains("cc-dots");
      row.replaceChildren(
        ...(album.wait ? roll.slice(0, 4) : roll).map((p, i) => {
          const b = element("button");
          b.dataset.pic = i;
          b.setAttribute("aria-label", label(i));
          b.setAttribute("aria-pressed", i === s.photo);
          if (!dots) b.append(thumb(p.thumb));
          return b;
        }),
      );
      const active = row.querySelector("[aria-pressed=true]");
      if (active && row.scrollWidth > row.clientWidth) {
        const box = row.getBoundingClientRect(),
          child = active.getBoundingClientRect();
        if (child.left < box.left || child.right > box.right)
          row.scrollLeft +=
            child.left - box.left - (box.width - child.width) / 2;
      }
    }
  }
  function photoTo(target, model, i, settings = fresh(model)) {
    P.drawTo(target, P.render(roll[i].preview, settings).canvas);
  }
  function pick(i) {
    if (i === s.model) return;
    $("#analysis").replaceChildren();
    if (s.other === i) s.other = s.model;
    Object.assign(s, fresh(i));
    raw = false;
  }

  function art(i) {
    const pack = i < 6 ? 0 : i < 18 ? 1 : i < 30 ? 2 : 3;
    const n = i - [0, 6, 18, 30][pack],
      cols = pack === 0 || pack === 3 ? 3 : 4,
      rows = cols - 1;
    return (
      '<span aria-hidden="true" class="cc-product" style="--printimage:var(--p' +
      pack +
      ");--sx:" +
      cols * 100 +
      "%;--sy:" +
      rows * 100 +
      "%;--px:" +
      ((n % cols) * 100) / (cols - 1) +
      "%;--py:" +
      (Math.floor(n / cols) * 100) / (rows - 1) +
      '%"></span>'
    );
  }
  function list() {
    return catalog
      .map((_, i) => i)
      .filter(
        (i) =>
          !s.tab || (s.tab === 7 ? s.favs.includes(i) : i % 6 === s.tab - 1),
      );
  }
  let page = 0;
  function hall() {
    const ids = list(),
      ix = ids.indexOf(s.model);
    if (ix >= 0) page = Math.floor(ix / 6);
    else page = 0;
    $("#cc-total").textContent = ids.length;
    press("[data-filter]", "filter", s.tab);
    $$(".cc-shelf").forEach((row, j) => {
      const focus = document.activeElement?.dataset?.cameraid;
      const begin = page * 6 + j * 3;
      row.innerHTML = ids
        .slice(begin, begin + 3)
        .map((i) => {
          const short = [
            "M3",
            "F3",
            "T2",
            "2.8 F",
            "SX-70",
            "DSC-T1",
            "M6",
            "AE-1",
            "35",
            "500C",
            "OneStep",
            "IXY",
            "G-III 17",
            "K1000",
            "XA",
            "7",
            "No. 95",
            "FD5",
            "35 SP",
            "OM-1",
            "GR1",
            "67",
            "Spectra",
            "950",
            "C35",
            "F",
            "µ-II",
            "GW690",
            "mini 10",
            "F10",
            "Electro",
            "A-1",
            "35Ti",
            "RB67",
            "100",
            "GR D",
          ][i];
          const name = [3, 4].includes(i)
            ? ["Rolleiflex", "Polaroid"][i - 3] + " " + short
            : ["Canon", "Olympus", "Fujifilm", "Polaroid"].includes(
                  catalog[i][0],
                ) && short.length > 4
              ? short
              : catalog[i][0] + " " + short;
          return (
            '<button data-starred="' +
            s.favs.includes(i) +
            '" data-cameraid="' +
            i +
            '" aria-pressed="' +
            (s.model === i) +
            '" aria-label="' +
            model(i) +
            '"><span class="cc-year">' +
            catalog[i][2] +
            (s.favs.includes(i) ? " ★" : "") +
            "</span>" +
            art(i) +
            '<span class="cc-num">' +
            name +
            "</span></button>"
          );
        })
        .join("");
      if (focus !== undefined)
        row
          .querySelector('[data-cameraid="' + focus + '"]')
          ?.focus({ preventScroll: true });
    });
    $(".cc-empty").hidden = ids.length > 0;
    $(".cc-pages span").textContent =
      page + 1 + " / " + Math.ceil(ids.length / 6);
    $('.cc-pages [data-go="back"]').disabled = page === 0;
    $('.cc-pages [data-go="next"]').disabled = (page + 1) * 6 >= ids.length;
    const c = catalog[s.model],
      star = $("[data-go=save]");
    $("#cc-name").textContent = model(s.model);
    $("#cc-name").className =
      model(s.model).length >= 17
        ? "longer"
        : model(s.model).length >= 13
          ? "long"
          : "";
    $(".cc-portrait").innerHTML = art(s.model);
    $(".cc-portrait .cc-product").classList.add(
      [1, 3, 4, 9, 10, 16, 21, 27, 28, 33, 34].includes(s.model)
        ? "tall"
        : [0, 6, 7, 12, 13, 15, 17, 18, 19, 23, 24, 25, 30, 31].includes(
              s.model,
            )
          ? "mid"
          : "wide",
    );
    $(".cc-foot span").textContent =
      "CAMERA ARCHIVE　/　" + pad(s.model + 1) + " — 36";
    $("#cc-origin").textContent =
      c[2] + "　/　" + tr(group[s.model % 6]) + "　·　" + tr(c[3]);
    star.setAttribute("aria-pressed", String(s.favs.includes(s.model)));
    star.textContent = s.favs.includes(s.model) ? "★" : "☆";
    $("#cc-history").textContent = tr(c[4]);
    $$(".cc-pros dd").forEach((e, j) => (e.textContent = tr(c[5 + j])));
    $("#cc-photo span").textContent = tr("Simulation") + " · " + label(s.photo);
    $(".cc-caption span").textContent = tr(c[7]);
    photoTo($("#cc-photo canvas"), s.model, s.photo);
  }
  function compare() {
    $$(".cc-selectors .choice").forEach((e, j) => {
      let i = j ? s.other : s.model;
      e.textContent = model(i);
      e.nextElementSibling.nextElementSibling.textContent =
        tr(catalog[i][3]) + " · " + tr(catalog[i][7]);
      photoTo(j ? $(".b-side") : $(".a-side"), i, s.photo);
    });
    divider(s.split);
    $(".cc-comparison").style.setProperty("--split", s.split + "%");
  }
  function camera() {
    const cam = apps[s.mode];
    apps.forEach((a, i) => (a.parentNode.hidden = s.mode !== i));
    $("#sl-camera .cc-link").textContent = "‹　" + model(s.model);
    press("[data-mode]", "mode", s.mode);
    $$(".sc-app [data-style]").forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(s.style === +b.dataset.style && cam.contains(b)),
      ),
    );
    cam.querySelector(".evnum").textContent =
      (s.ev > 0 ? "+" : "") + s.ev.toFixed(1);
    cam.querySelector(".datestamp").hidden = !s.date;
    cam.querySelector(".gridlines").hidden = !s.grid;
    cam.querySelector("[data-act=stamp]").setAttribute("aria-pressed", s.date);
    cam.querySelector("[data-act=grid]").setAttribute("aria-pressed", s.grid);
    cam.querySelector("[data-count]").textContent = pad(real().length);
    P.drawTo(
      cam.querySelector(".miniprint canvas,.dgal canvas"),
      (album.wait ? roll[0] : photo()).preview,
    );
    cam.querySelector(".datestamp").textContent = P.dateString(photo().time);

    if (s.mode) {
      cam.querySelector(".zoom").textContent = s.zoom + "×";
      dial(s.ev);
      cam.querySelector(".digitype strong").textContent =
        "S-" + pad(s.model + 1);
      cam.querySelector(".digitype div").innerHTML =
        "<i></i> SALT <span>· DIGITAL</span>";
    } else {
      cam.style.setProperty("--deg", s.ev * 54 + "deg");
      cam.querySelector(".isoval").textContent =
        P.stocks[s.lab.stock].iso || [200, 400, 160, 400][s.style] || "—";
    }
    cameraBar();
    $("#film-limit").textContent = "/" + album.limit;
    photoTo(
      cam.querySelector(".mainpic canvas"),
      s.model,
      album.wait ? 0 : s.photo,
      s,
    );
  }

  function room() {
    press("[data-desk]", "desk", s.desk);
    press("[data-frameid]", "frameid", s.frame);
    press("[data-ink]", "ink", s.ink);
    $$(".cc-tools").forEach((el, i) => (el.hidden = i !== s.desk));
    $("[data-go=apply]").disabled = !s.recipe;
    $("#crop").textContent = tr(
      crops[s.frame ? [0, 1, 5, 2][s.frame] : s.ratio],
    );
    $("#crop").disabled = s.frame !== 0;
    $("[data-go=arrange]").hidden = s.frame !== 3;
    $(".cc-material").hidden = !s.frame;
    $("#cc-handwrite").value = s.caption;
    $("#notes").value = s.note;
    $("#cc-stamped").setAttribute("aria-pressed", s.date);
    const save = $("[data-go=print]");
    save.textContent = tr(phoneView() ? "Send to Mac" : "Save proof");
    updateButtons();
    $("[data-go=shotlist] span").textContent = proofs.length;
    tracks.forEach((set, i) => set(s.adjust[i]));
    $(".cc-negative").textContent = pad(s.model + 1) + "  /  " + model(s.model);
    film();
    if (s.desk === 2 && !$("#analysis").children.length) suggest();
  }
  function film() {
    const result = P.print(
      frames().map((i) => roll[i].preview),
      profile(),
      zebra && !raw,
    );
    info = result;
    P.drawTo($("#cc-print"), raw ? photo().preview : result.print);
    P.histogram($(".cc-hist canvas"), result, rgb);
    $(".cc-hist small").textContent =
      "Y ≤2 " +
      (result.under * 100).toFixed(1) +
      "%   ≥253 " +
      (result.over * 100).toFixed(1) +
      "%   " +
      tr(zebra ? "Alerts on" : "Alerts off");
    $$(".cc-knobs output").forEach(
      (e, i) => (e.textContent = s.adjust[i] + (i ? "" : " EV")),
    );
    active("original", raw);
    active("zebra", zebra);
    active("channels", rgb);
  }
  function repaint() {
    raw = false;
    syncEdit(false);
    cancelAnimationFrame(frameRequest);
    frameRequest = requestAnimationFrame(() => {
      if (s.view === "room") film();
    });
  }
  function curves() {
    const chart = element("canvas");
    chart.width = 480;
    chart.height = 196;
    const controls = element("div", "", "curve-controls");
    function graph() {
      const ctx = chart.getContext("2d");
      ctx.clearRect(0, 0, 480, 196);
      s.curves.forEach((v, i) => {
        ctx.strokeStyle = ["#857d72", "#c6351f", "#34985a", "#3866cc"][i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= 480; x++) {
          const p = x / 480;
          ctx.lineTo(x, 194 - 192 * (p + (4 * p * (1 - p) * v) / 255));
        }
        ctx.stroke();
      });
    }
    ["Y", "R", "G", "B"].forEach((key, i) => {
      const l = element("label", key),
        slider = element("div"),
        out = element("output", s.curves[i]);
      slider.setAttribute("aria-label", key);
      ui.track(slider, -50, 50, 1, (v) => {
        out.textContent = v;
        s.curves[i] = v;
        repaint();
        graph();
      })(s.curves[i]);
      l.append(slider, out);
      controls.append(l);
    });
    graph();
    modal(
      "Tone curve",
      chart,
      controls,
      action("Done", () => ui.close(), "cc-hot"),
    );
  }
  function rollGrid(items, fn) {
    const row = element("div", "", "contact-sheet");
    items.forEach((i) => {
      const button = action(label(i), () => fn(i), "contact");
      button.prepend(thumb(roll[i].thumb));
      button.setAttribute("aria-pressed", s.photo === i);
      row.append(button);
    });
    return row;
  }

  function arrange() {
    let order = frames();
    function update() {
      const row = rollGrid(
        roll.map((_, i) => i),
        (i) => {
          if (order.includes(i)) order = order.filter((x) => x !== i);
          else if (order.length < 3) order.push(i);
          else return;
          update();
        },
      );
      [...row.children].forEach((b, i) => {
        b.setAttribute("aria-pressed", order.includes(i));
        if (order.includes(i)) b.append(element("b", order.indexOf(i) + 1));
      });
      const done = action(
        "Done",
        () => {
          const look = configFor(s);
          selectPhoto(order[0]);
          Object.assign(s, look, { frame: 3 });
          strip = order;
          ui.close();
          draw();
        },
        "cc-hot",
      );
      done.disabled = order.length !== 3;
      modal(
        "Arrange strip",
        element(
          "p",
          tr("Choose three frames in print order. Tap again to remove."),
        ),
        row,
        action("Reset", () => {
          order = [];
          update();
        }),
        done,
      );
    }
    update();
  }

  function proofCard(proof) {
    const { model: id } = recipe(proof.profile);
    const box = element("article", "", "proof-card");
    const button = action(model(id), () => reopen(proof.id), "contact");
    button.prepend(thumb(proof.thumb));
    button.append(
      element(
        "small",
        new Date(proof.created).toLocaleString(s.lang, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      ),
    );
    box.append(button);
    if (!phoneView() && cove.supports("local.embed"))
      box.append(indexButton(proof));
    const p = proof.profile;
    if (p.caption) box.append(element("p", String(p.caption).slice(0, 30)));
    if (!phoneView() && !context().readOnly)
      box.append(
        action(
          "Delete",
          () => {
            modal(
              "Delete proof?",
              element("p", tr("This deletes the saved photo and its recipe.")),
              action(
                "Delete",
                async () => {
                  await store.remove(proof.id);
                  await N.flush();
                  await N.release(proof.profile.assetIds || []);
                  vectors.delete(proof.id);
                  await refresh(true);
                  shotlist();
                },
                "cc-hot",
              ),
            );
          },
          "cc-link",
        ),
      );
    return box;
  }
  function proofGrid(parent, items) {
    parent.replaceChildren(...items.map(proofCard));
    if (!items.length) parent.append(element("p", tr("No proofs yet.")));
  }
  function shotlist() {
    const row = element("div", "", "contact-sheet"),
      input = element("input");
    input.type = "text";
    input.placeholder = tr("Camera, caption or notes");
    input.maxLength = 120;
    const filter = () => {
      const q = input.value.trim().toLowerCase();
      proofGrid(
        row,
        proofs.filter(({ profile: p }) =>
          [model(recipe(p).model), p.caption, p.note]
            .join(" ")
            .toLowerCase()
            .includes(q),
        ),
      );
    };
    input.oninput = filter;
    filter();
    const options = [input];
    if (!phoneView() && cove.supports("local.embed"))
      options.push(
        action("Find by image content", () => search(row, input.value.trim())),
      );
    if (vectors.size)
      options.push(
        action("Clear index", () => {
          vectors.clear();
          shotlist();
        }),
      );
    modal("Proofs", ...options, row);
  }
  async function refresh(force = false) {
    if (!ready || (phoneView() && context().connected === false)) return;
    const version = await store.version();
    if (!force && version === revision) return;
    const rows = await store.list();
    proofs = rows;
    revision = version;
    $("[data-go=shotlist] span").textContent = proofs.length;
    if (s.view === "phone") phone();
  }
  async function reopen(id) {
    if (busy) return;
    busy = true;
    try {
      const proof = await store.get(id);
      if (!proof) {
        notice("No proofs yet.");
        return;
      }
      const source = [proof.dataUrl, ...proof.extraUrls];
      if (source.length > available() || album.wait) {
        createRoll();
        return;
      }
      const list = await Promise.all(source.map((url) => P.load(url)));
      const p = proof.profile;
      const time = number(p.time, 1, 8640000000000000, proof.created);
      list.forEach((e, i) => {
        e.time = time;
        e.asset = p.assetIds?.[i];
        e.edit = configFor(p);
        if (e.asset && N.enabled()) e.fullUrl = null;
      });
      const count = s.count;
      addRoll(list);
      s.count = count;
      Object.assign(s, recipe(p), {
        frame: index(p.frame, 3),
        ink: index(p.ink, 3),
        ratio: index(p.ratio, 5),
      });
      photo().note = s.note = String(p.note || "").slice(0, 400);
      photo().caption = s.caption = String(p.caption || "").slice(0, 30);
      syncEdit(true, true);
      ui.close();
      go("room");
    } finally {
      busy = false;
      $("[data-go=print]").disabled = false;
    }
  }
  function saveProof() {
    syncEdit();
    if (busy) return;
    if (!ready) {
      notice("Storage unavailable. Open Salt on your Mac first.");
      return;
    }
    if (s.frame === 3 && frames().length < 3) {
      arrange();
      return;
    }
    if (!phoneView()) return publish();
    if (!context().connected || !context().phoneCanEdit) {
      notice("Pair again with Add photos and edit records enabled for Salt.");
      return;
    }
    const row = element("div", "", "contact-sheet");
    frames().forEach((i) => row.append(thumb(roll[i].thumb, label(i))));
    modal(
      "Send to Mac",
      row,
      element(
        "p",
        tr(
          "Send the selected photos, recipe, caption and notes to Salt on the paired Mac?",
        ),
      ),
      action(
        "Send to Mac",
        () => {
          ui.close();
          return publish();
        },
        "cc-hot",
      ),
    );
  }

  function phone() {
    const mobile = phoneView(),
      conn = $("#connection"),
      inbox = $("#inbox");
    conn.replaceChildren(
      element("small", "SALT  /  35 MM   +   DIGITAL", "cc-kicker"),
      element("h2", tr("Shoot on phone. Print on Mac.")),
    );
    if (mobile) {
      conn.append(
        element(
          "p",
          tr(context().connected ? "Paired" : "Offline") +
            " · " +
            tr(
              context().phoneCanEdit ? "Send to Mac" : "Preview on phone only",
            ),
        ),
        element(
          "p",
          tr(
            "Review the photo, then choose Send to Mac to bring it to Studio.",
          ),
        ),
        action("Camera", () => go("camera"), "cc-hot"),
        action("Open in Studio", () => go("room")),
      );
    } else {
      for (const [i, t] of [
        "Open Pair a Phone on your Mac and choose Local HTTPS.",
        "Scan and verify the code. Select Salt, Phone camera and Add photos and edit records.",
        "Take a photo in Salt. Review it and choose Send to Mac.",
      ].entries()) {
        const line = element("p", tr(t));
        line.prepend(element("b", pad(i + 1)));
        conn.append(line);
      }
    }
    conn.append(
      element(
        "p",
        tr(
          "Transfers stop when disconnected. Grant access again after pairing. Nothing is resent automatically.",
        ),
        "hint",
      ),
    );
    const grid = element("div", "", "contact-sheet");
    proofGrid(
      grid,
      proofs.filter((p) => p.source === "phone"),
    );
    inbox.replaceChildren(
      element("h3", tr("From phone")),
      action("Refresh", () => refresh(true), "cc-link"),
      grid,
    );
  }

  function suggest() {
    const tools = $("#analysis"),
      quality = photo().quality;
    const ev = info.over > 0.03 || quality.light > 158 ? -0.3 : 0.3;
    const hint = element(
      "p",
      tr("Exposure") +
        "  " +
        (ev > 0 ? "+" : "") +
        ev +
        " EV · " +
        tr("Luminance") +
        " " +
        Math.round(quality.light) +
        "/255",
    );
    const apply = action("Preview", () => {
      const original = s.adjust[0];
      s.adjust[0] = Math.round(P.clamp(original + ev, -2, 2) * 10) / 10;
      raw = false;
      room();
      const restore = action("Undo", () => {
        s.adjust[0] = original;
        room();
        suggest();
      });
      const accept = action(
        "Keep",
        () => {
          suggest();
          s.desk = 0;
          room();
        },
        "cc-hot",
      );
      tray.replaceChildren(restore, accept);
    });
    const tray = element("div", "", "review-group");
    tray.append(apply);
    tools.replaceChildren(hint, tray);
  }
  const vectors = new Map();
  async function search(row, query) {
    if (!query) {
      notice("Enter a description.");
      return;
    }
    await localTask("local.embed", async (current) => {
      const keys = proofs.filter((p) => vectors.has(p.id));
      if (!keys.length) {
        notice("Index a photo first.");
        return;
      }
      const result = await cove.local.embed({ query });
      if (!result || !current()) return;
      const score = (p) =>
        vectors.get(p.id).reduce((sum, x, i) => sum + x * result.vector[i], 0);
      proofGrid(
        row,
        keys.sort((a, b) => score(b) - score(a)),
      );
    });
  }
  function indexButton(proof) {
    const b = action(
      vectors.has(proof.id) ? "Remove index" : "Index photo",
      () => {
        if (vectors.delete(proof.id)) {
          b.textContent = tr("Index photo");
          return;
        }
        return localTask("local.embed", async (current) => {
          const item = await store.get(proof.id);
          if (!current() || !item) return;
          const input = await P.decode(item.dataUrl);
          const result = await cove.local.embed({
            image: P.jpeg(P.scale(input, 1024), 1048576),
          });
          if (current() && result) {
            vectors.set(proof.id, result.vector);
            b.textContent = tr("Remove index");
          }
        });
      },
      "cc-link",
    );
    return b;
  }
  function cancel() {
    if (!session) return;
    const method = session.method;
    session.panel.remove();
    session = null;
    if (method === "ai.generateLocal") cove.ai.cancel().catch(() => {});
  }
  async function localTask(method, fn) {
    if (session || !cove.supports(method)) {
      notice("Enable the local tool in Cove first.");
      return;
    }
    const panel = element("div", tr("Working locally…"), "progress");
    panel.append(action("Cancel", cancel, "cc-link"));
    (!popup.hidden ? popup : $("#sl-club")).append(panel);
    const job = (session = { method, panel }),
      current = () => session === job;
    try {
      await fn(current);
    } catch {
      if (current()) notice("Enable the local tool in Cove first.");
    } finally {
      if (current()) session = null;
      panel.remove();
    }
  }
  function guide(choice = 0) {
    const scenes = element("div", "", "review-group"),
      result = element("div", "", "suggestions"),
      prompt = element("textarea");
    prompt.rows = 2;
    prompt.maxLength = 180;
    prompt.placeholder = tr("Describe your scene");
    const display = ([a, b]) => {
      result.replaceChildren();
      for (const [id, reason] of [a, b]) {
        const article = element("article"),
          image = element("div");
        image.innerHTML = art(id);
        article.append(
          image,
          action(
            model(id),
            () => {
              pick(id);
              s.tab = 0;
              ui.close();
              go("hall");
            },
            "cc-link",
          ),
          element("p", tr(reason)),
          element("small", tr("Limits") + " · " + tr(catalog[id][6])),
        );
        result.append(article);
      }
      result.append(
        action(
          "Compare on one photo",
          () => {
            pick(a[0]);
            s.other = b[0];
            ui.close();
            go("compare");
          },
          "cc-hot",
        ),
      );
    };
    picks.forEach(([name], i) => {
      const b = action(name, () => guide(i));
      b.setAttribute("aria-pressed", choice === i);
      scenes.append(b);
    });
    display(picks[choice].slice(1));
    const request = action("Ask local AI", () =>
      localTask("ai.generateLocal", async (current) => {
        const options = catalog.map((c, id) => [id, model(id), c[5], c[7]]);
        const answer = await cove.ai.generateLocal(
          'Recommend two contrasting looks for this scene. Return only JSON [[id,"reason"],[id,"reason"]], with numeric IDs from the catalog and short reasons in ' +
            s.lang +
            ". Catalog: " +
            JSON.stringify(options) +
            " Scene: " +
            JSON.stringify(prompt.value.trim() || picks[choice][0]),
        );
        if (!current()) return;
        let pair;
        try {
          pair = JSON.parse(
            answer.slice(answer.indexOf("[["), answer.lastIndexOf("]]") + 2),
          );
        } catch {}
        if (
          !Array.isArray(pair) ||
          pair.length !== 2 ||
          !pair.every(
            (x) =>
              Array.isArray(x) &&
              index(x[0], 35, -1) >= 0 &&
              typeof x[1] === "string" &&
              x[1].length < 500,
          ) ||
          pair[0][0] === pair[1][0]
        ) {
          notice("No matching pair. Try another scene.");
          return;
        }
        display(pair);
      }),
    );
    modal("Find a camera", scenes, result, prompt, request);
  }

  function transcribe(voice) {
    return localTask(
      voice ? "speech.transcribe" : "images.extractText",
      async (current) => {
        const result = voice
          ? await cove.speech.transcribe()
          : await cove.images.extractText(
              phoneView()
                ? { image: P.jpeg(photo().preview, 740000) }
                : undefined,
            );
        if (!current() || !result?.text) return;
        const text = result.text.slice(0, 400);
        modal(
          "Field notes",
          element("p", text),
          action(
            "Add to notes",
            () => {
              s.note = photo().note = [s.note, text]
                .filter(Boolean)
                .join("\n")
                .slice(0, 400);
              ui.close();
              room();
            },
            "cc-hot",
          ),
        );
      },
    );
  }

  function draw() {
    syncEdit();
    press("[data-view]", "view", s.view);
    $$(".cc-main>section").forEach((e) => (e.hidden = e.id !== "sl-" + s.view));
    photoButtons();
    ({ hall, compare, camera, room, phone, journal: edition.render })[s.view]();
    remember();
  }
  function go(view) {
    cancel();
    syncEdit();
    if (album.wait && real().length && view !== "camera" && view !== "phone")
      return developDialog();
    if (
      view === "room" &&
      s.view !== "room" &&
      photo()?.sample < 0 &&
      photo().edit
    )
      restoreEdit(photo());
    s.view = view;
    raw = false;

    draw();
    window.scrollTo(0, 0);
  }
  function take(id) {
    pick(id);
    go("camera");
  }
  function pageBy(delta) {
    const ids = list(),
      i = ids[(page + delta) * 6];
    if (i !== undefined) pick(i);
  }
  function details() {
    const c = catalog[s.model],
      header = element("div", "", "archive");
    const image = element("div");
    image.innerHTML = art(s.model);
    const dl = element("dl");
    ["Saturation", "Contrast", "Warmth", "Grain", "Fade", "Vignette"].forEach(
      (key, i) => {
        dl.append(element("dt", tr(key)), element("dd", String(c[8 + i])));
      },
    );
    header.append(image, dl);
    const row = element("div", "", "cc-photo-grid");
    photos.forEach((key, i) => {
      const b = action(
        "",
        () => {
          selectPhoto(i);
          ui.close();
          draw();
        },
        "sample-frame",
      );
      b.setAttribute("aria-label", tr(key));
      b.append(P.render(roll[i].preview, fresh(s.model)).canvas);
      row.append(b);
    });
    modal(
      model(s.model) + " · " + c[2],
      header,
      museum.dossier(s.model),
      element("p", tr(c[3]) + " · " + tr(c[7])),
      row,
      element(
        "p",
        tr(
          "Illustrated camera and simulated samples. Values describe the Salt recipe.",
        ),
      ),
      action("Compare", () => {
        ui.close();
        go("compare");
      }),
      action(
        "Use camera",
        () => {
          ui.close();
          take(s.model);
        },
        "cc-hot",
      ),
    );
  }

  const N = SaltNegatives;
  const lab = SaltDarkroom({
    s,
    tr,
    modal,
    action,
    element,
    notice,
    localTask,
    phoneView,
    previews: () =>
      album.wait ? [roll[0].preview] : frames().map((i) => roll[i].preview),
    apply: (patch) => {
      Object.assign(s, patch);
      raw = false;
      draw();
    },
  });
  const configFor = (p) => ({
    ...recipe(p),
    frame: index(p.frame, 3),
    ink: index(p.ink, 3),
    ratio: index(p.ratio, 5),
    caption: String(p.caption || "").slice(0, 30),
    note: String(p.note || "").slice(0, 400),
  });
  const shortDate = (t) =>
    new Date(t).toLocaleDateString(s.lang, { month: "short", day: "numeric" });
  function grouped(...nodes) {
    const row = element("div", "", "salt-row");
    row.append(...nodes);
    return row;
  }
  function field(hint, value, maxLength = 44) {
    const input = element("input");
    Object.assign(input, {
      type: "text",
      placeholder: tr(hint),
      value,
      maxLength,
    });
    input.setAttribute("aria-label", tr(hint));
    return input;
  }
  function textBlock(t) {
    return element("p", tr(t), "salt-help");
  }
  function buttonState(button, pressed) {
    button.setAttribute("aria-pressed", String(pressed));
    return button;
  }
  function optionButton(name, val, fn) {
    const btn = action(
      name,
      () => {
        val = !val;
        fn(val);
        buttonState(btn, val);
      },
      "switch",
    );
    return buttonState(btn, val);
  }
  function newRoll(limit = 36, wait = false, title = "") {
    return {
      id: crypto.randomUUID(),
      title,
      limit,
      wait,
      started: Date.now(),
      due: 0,
    };
  }
  let album = newRoll(),
    shelf = [],
    sound = true,
    continuous = false,
    timerSeconds = 0;
  const memoryRolls = new Map(),
    rollsById = new Map(),
    draftWarnings = new Set();
  const real = () => roll.slice(4);
  const available = () => album.limit - real().length;
  const privacy = () =>
    phoneView() && (!context().connected || !context().phoneCanEdit);
  const cameraLooks = () => context().cameraLooks === true;
  function rollTitle(r = album) {
    return (
      r.title ||
      tr("Roll") +
        " · " +
        shortDate(r.started) +
        " / " +
        r.id.slice(0, 4).toUpperCase()
    );
  }
  function stateOf(p) {
    if (p.sample >= 0) return tr("Sample");
    if (p.published === JSON.stringify([p.edit, p.order || [p.id]]))
      return tr(phoneView() ? "Sent to Mac" : "Proof saved for editing");
    if (p.pending) return tr("Pending transfer");
    if (phoneView()) return tr("On phone");
    return tr(p.durable ? "Draft saved" : "Unsaved");
  }
  function metadata(p) {
    return {
      album,
      edit: p.edit,
      star: p.star === true,
      published: p.published || "",
      names: p.names || [],
      order: p.order || [],
    };
  }
  function saveRoll() {
    if (!ready || phoneView() || context().readOnly) return;
    N.entry("currentRoll", {
      album,
      active: photo()?.id,
      timerSeconds,
      sound,
      continuous,
    }).catch(() => notice("Preferences could not be saved."));
  }
  function archive(p) {
    if (!ready || phoneView() || p.sample >= 0 || p.removed) return;
    if (!N.enabled()) {
      if (!draftWarnings.has("host")) {
        draftWarnings.add("host");
        notice("Keep this view open until you save a proof.");
      }
      return;
    }
    p.album = album.id;
    const revision = (p.sequence = (p.sequence || 0) + 1);
    N.draft(p, metadata(p))
      .then(() => {
        if (revision === p.sequence && photo() === p) updateStatus();
      })
      .catch(() => {
        p.durable = false;
        notice("Draft not saved. Export this photo before leaving.");
      });
  }
  let historyTimer;
  function syncEdit(now = true, force = false) {
    const p = photo();
    if (!p || p.removed) return;
    // Browsing a different camera or loading the next film must leave saved negatives alone.
    if (!force && p.sample < 0 && s.view !== "room") return;
    const next = configFor(s);
    const order = frames().map((i) => roll[i].id);
    const key = JSON.stringify([next, order]);
    if (key !== p.current) {
      const previous = p.edit;
      if (previous && JSON.stringify([previous, p.order || [p.id]]) !== key) {
        p.undo ??= [];
        p.redo = [];
        if (now || !p.moving) p.undo.push({ edit: previous, order: p.order });
        p.undo = p.undo.slice(-40);
      }
      p.current = key;
      p.edit = next;
      p.order = order;
      p.moving = !now;
      clearTimeout(historyTimer);
      if (now) archive(p);
      else
        historyTimer = setTimeout(() => {
          p.moving = false;
          archive(p);
        }, 340);
    } else if (now && p.moving) {
      clearTimeout(historyTimer);
      p.moving = false;
      archive(p);
    }
    updateStatus();
  }
  function updateStatus() {
    const p = photo();
    if (!p) return;
    $("#undo").disabled = !p.undo?.length;
    $("#redo").disabled = !p.redo?.length;
    $("#photo-state").textContent =
      stateOf(p) +
      "   /   " +
      (p.width || p.preview.width) +
      " × " +
      (p.height || p.preview.height);
  }
  function snapshot(p) {
    const edit = p.edit || configFor(s);
    return { ...configFor(edit), time: p.time };
  }
  function restoreEdit(item) {
    Object.assign(s, configFor(item.edit));
    raw = false;
    strip = (item.order || [])
      .map((id) => roll.findIndex((p) => p.id === id))
      .filter((i) => i >= 0);
    if (!strip.includes(s.photo)) strip.unshift(s.photo);
    if (strip.length < 3 && s.frame === 3) s.frame = 0;
    const p = photo();
    p.edit = configFor(s);
    p.order = frames().map((i) => roll[i].id);
    p.current = JSON.stringify([p.edit, p.order]);
  }
  function undo(direction) {
    syncEdit();
    const p = photo(),
      q = direction === "undo" ? "redo" : "undo";
    if (!p[direction]?.length) return;
    (p[q] ??= []).push({ edit: p.edit, order: p.order });
    restoreEdit(p[direction].pop());
    archive(p);
    draw();
  }
  function savedPrint(v) {
    const cfg = configFor(v.edit),
      inputs = (v.order || [photo().id])
        .map((id) => roll.find((x) => x.id === id)?.preview)
        .filter(Boolean);
    if (cfg.frame === 3 && inputs.length !== 3) cfg.frame = 0;
    return P.print(inputs.length ? inputs : [photo().preview], {
      ...cfg,
      time: photo().time,
    }).print;
  }
  function useVersion(v) {
    const cfg = configFor(v.edit);
    if (cfg.frame === 3) {
      const order = (v.order || []).map((id) =>
        roll.findIndex((x) => x.id === id),
      );
      if (order.length !== 3 || order.includes(-1))
        return notice("Select three available photos.");
      strip = order;
    }
    Object.assign(s, cfg);
    ui.close();
    draw();
  }
  function versions() {
    syncEdit();
    const p = photo();
    const title = field(
      "Name this version",
      model(s.model) + " / " + pad((p.names?.length || 0) + 1),
      30,
    );
    const row = element("div", "", "versions");
    for (const [i, v] of (p.names || []).entries()) {
      const img = savedPrint(v);
      const card = element("article");
      card.append(
        img,
        element("b", v.name),
        grouped(
          action("Compare", () => versionCompare(v)),
          action("Apply", () => useVersion(v)),
          action(
            "Delete",
            () => {
              p.names.splice(i, 1);
              archive(p);
              versions();
            },
            "cc-link",
          ),
        ),
      );
      row.append(card);
    }
    modal(
      "Versions",
      title,
      action(
        "Save version",
        () => {
          if (!title.value.trim()) return;
          if ((p.names?.length || 0) >= 5) {
            notice("Keep up to five versions per frame.");
            return;
          }
          (p.names ??= []).push({
            name: title.value.trim(),
            edit: configFor(s),
            order: p.order,
          });
          archive(p);
          versions();
        },
        "cc-hot",
      ),
      row,
    );
  }
  function versionCompare(v) {
    const p = photo(),
      box = element("div", "", "version-check");
    const make = (name, edit) => {
      const col = element("div");
      col.append(savedPrint(edit), element("strong", name));
      return col;
    };
    box.append(make(tr("Current"), p), make(v.name, v));
    modal(
      "Compare",
      box,
      action("Versions", versions),
      action("Apply", () => useVersion(v), "cc-hot"),
    );
  }
  function saveShelf() {
    if (ready && !phoneView() && !context().readOnly)
      N.entry("recipes", shelf).catch(() =>
        notice("Preferences could not be saved."),
      );
  }
  function recipes() {
    const grid = element("div", "", "recipe-box"),
      title = field(
        "Recipe name",
        model(s.model) + " / " + pad(shelf.length + 1),
      );
    const add = (edit, name) => {
      if (!name.trim() || shelf.length >= 30) {
        notice("Enter a name and keep up to 30 recipes.");
        return;
      }
      shelf.push({ name: name.trim().slice(0, 44), edit: recipe(edit) });
      saveShelf();
      recipes();
    };
    shelf.forEach(({ edit, name }, i) => {
      const view = P.render(P.scale(photo().preview, 208), recipe(edit)).canvas;
      const b = action(
        name,
        () => {
          Object.assign(s, recipe(edit));
          s.recipe = recipe(edit);
          raw = false;
          ui.close();
          draw();
        },
        "recipe-name",
      );
      b.prepend(view);
      grid.append(
        grouped(
          b,
          action(
            "Share",
            () => {
              const code = element("textarea");
              code.value = JSON.stringify({ salt: 2, name, edit });
              code.readOnly = true;
              code.rows = 5;
              modal(
                "Share",
                textBlock("Copy this recipe without sharing your photos."),
                code,
                action("Select code", () => {
                  code.focus();
                  code.select();
                }),
                action("Recipes", recipes),
              );
            },
            "cc-link",
          ),
          action(
            "Delete",
            () => {
              shelf.splice(i, 1);
              saveShelf();
              recipes();
            },
            "cc-link",
          ),
        ),
      );
    });
    const code = element("textarea");
    code.placeholder = tr("Paste recipe");
    code.maxLength = 6000;
    code.rows = 2;
    modal(
      "Recipes",
      title,
      action("Save recipe", () => add(s, title.value), "cc-hot"),
      grid,
      code,
      action("Import", () => {
        try {
          const value = JSON.parse(code.value);
          if (value.salt !== 2 || !value.edit || typeof value.name !== "string")
            throw Error();
          add(value.edit, value.name);
        } catch {
          notice("Invalid recipe.");
        }
      }),
    );
  }
  function createRoll() {
    syncEdit();
    let limit = 36,
      wait = false;
    const name = field("Roll name", "", 30);
    const opts = [24, 36].map((n) =>
      buttonState(
        action(n + " EXP", () => {
          limit = n;
          opts.forEach((b, i) => buttonState(b, [24, 36][i] === n));
        }),
        n === limit,
      ),
    );
    modal(
      "Load film",
      name,
      grouped(...opts),
      optionButton("Develop later", false, (v) => (wait = v)),
      textBlock(
        "Your roll stays in the lightbox. Phone rolls last until this page closes.",
      ),
      action(
        "Load film",
        () => {
          stash();
          album = newRoll(limit, wait, name.value.trim());
          swapRoll([]);
          ui.close();
          go("camera");
          animate("load");
        },
        "cc-hot",
      ),
    );
  }
  function stash() {
    syncEdit();
    if (real().length) {
      rollsById.set(album.id, album);
      if (!N.enabled() || real().some((p) => !p.durable))
        memoryRolls.set(album.id, real());
      else memoryRolls.delete(album.id);
    }
  }
  function swapRoll(items, activeId) {
    marked.clear();
    roll = roll.slice(0, 4).concat(items);
    const selected = items.findIndex((p) => p.id === activeId);
    s.photo = items.length ? 4 + Math.max(0, selected) : 0;
    strip = [s.photo];
    if (!items.length) strip = [0, 1, 2];
    s.frame = 0;
    s.note = s.caption = "";
    s.count = items.length;
    if (photo().edit) restoreEdit(photo());
    $("#analysis").replaceChildren();
    saveRoll();
  }
  async function loadRoll(id, activeId) {
    if (id !== album.id) stash();
    let items = memoryRolls.get(id),
      target = rollsById.get(id);
    if (!items) {
      const rows = await N.list(id);
      items = [];
      for (const r of rows) {
        let p;
        try {
          p = await P.load(await N.bytes(r));
        } catch {
          notice("Could not reopen the last roll.");
          continue;
        }
        const d = r.data;
        Object.assign(p, {
          id: r.id,
          album: id,
          time: r.created,
          star: d.star,
          edit: configFor(d.edit),
          order: d.order,
          asset: r.asset,
          durable: true,
          published: d.published,
          fullUrl: null,
          names: d.names || [],
        });
        items.push(p);
        target = target || d.album;
      }
    }
    if (!target) return;
    album = target;
    swapRoll(items, activeId);
    if (album.due) runDevelopment();
  }
  async function restoreLibrary() {
    if (!ready || phoneView() || context().readOnly) return;
    const previous = await N.entry("currentRoll");
    const recipes = await N.entry("recipes");
    if (Array.isArray(recipes))
      shelf = recipes
        .filter((v) => v?.edit && typeof v.name === "string")
        .slice(0, 30);
    if (!previous?.album) return;
    const r = previous.album;
    if (typeof r.id !== "string" || ![24, 36].includes(r.limit)) return;
    album = r;
    sound = previous.sound !== false;
    continuous = !!previous.continuous;
    timerSeconds = [0, 3, 10].includes(previous.timerSeconds)
      ? previous.timerSeconds
      : 0;
    if (N.enabled()) await loadRoll(album.id, previous.active);
    if (album.due) runDevelopment();
  }
  function toggleStar(p) {
    p.star = !p.star;
    archive(p);
  }
  const marked = new Set();
  function currentSelection() {
    return real().filter((p) => marked.has(p.id));
  }
  function removeFrame(p) {
    modal(
      "Remove frame?",
      textBlock(
        p.durable
          ? "You can restore this negative from Trash. Saved proofs are kept."
          : "Unsaved shots will be lost. Saved proofs are kept.",
      ),
      action(
        "Remove",
        async () => {
          if (p.sample >= 0) return;
          syncEdit();
          await N.flush();
          if (p.durable) await N.mark(p.id, true);
          marked.delete(p.id);
          p.removed = true;
          const items = real().filter((x) => x !== p);
          swapRoll(items, photo() !== p ? photo().id : null);
          draw();
          library();
        },
        "cc-hot",
      ),
    );
  }
  async function trash() {
    const items = await N.list("", true),
      grid = element("div", "", "trash-list");
    items.forEach((row) => {
      grid.append(
        grouped(
          element(
            "b",
            shortDate(row.created) + " · " + model(recipe(row.data.edit).model),
          ),
          action("Restore", async () => {
            if (available() <= 0) {
              notice("Load a new roll first.");
              return;
            }
            const p = await P.load(await N.bytes(row));
            Object.assign(p, {
              id: row.id,
              time: row.created,
              edit: configFor(row.data.edit),
              names: row.data.names || [],
              asset: row.asset,
              durable: true,
              fullUrl: null,
              star: !!row.data.star,
              order: row.data.order,
              published: row.data.published,
            });
            await N.mark(row.id, false);
            roll.push(p);
            archive(p);
            saveRoll();
            library();
          }),
          action(
            "Delete",
            () =>
              modal(
                "Delete permanently?",
                textBlock("This cannot be undone."),
                action(
                  "Delete",
                  async () => {
                    await N.purge(row);
                    trash();
                  },
                  "cc-hot",
                ),
              ),
            "cc-link",
          ),
        ),
      );
    });
    modal(
      "Trash",
      items.length ? grid : textBlock("No photos here."),
      action("Roll", library),
    );
  }
  async function otherRolls() {
    stash();
    const records = await N.albums(),
      grid = element("div", "", "roll-list");
    const ids = new Set([
      ...memoryRolls.keys(),
      ...records.map((r) => r.album),
    ]);
    for (const id of ids) {
      const local = rollsById.get(id);
      const r = local || (await N.list(id))[0]?.data?.album;
      if (!r) continue;
      const n =
        memoryRolls.get(id)?.length ||
        records.find((v) => v.album === id)?.total;
      grid.append(
        buttonState(
          action(rollTitle(r) + " · " + n + " / " + r.limit, async () => {
            await loadRoll(id);
            if (album.wait) s.view = "camera";
            draw();
            library();
          }),
          id === album.id,
        ),
      );
    }
    modal("All rolls", grid, action("Load film", createRoll, "cc-hot"));
  }
  function library(stars = false) {
    syncEdit();
    const items = real(),
      row = element("div", "", "negatives"),
      bar = element("div", "", "roll-bar");
    const status = element("small", "", "capacity");
    const counter = element("b", "", "selected-count");
    const update = () =>
      (counter.textContent =
        tr("Selected") + " · " + currentSelection().length);
    const all = action("Select all", () => {
      const next = currentSelection().length !== items.length;
      for (const p of items)
        if (next) marked.add(p.id);
        else marked.delete(p.id);
      library(stars);
    });
    bar.append(
      action("All rolls", otherRolls),
      action("Load film", createRoll),
      buttonState(
        action("★", () => library(!stars)),
        stars,
      ),
    );
    if (N.enabled()) bar.append(action("Trash", trash, "cc-link"));
    if (items.length && !album.wait) bar.append(all);
    if (album.wait && items.length)
      bar.append(action("Develop film", developDialog, "cc-hot"));
    items.forEach((p, index) => {
      if (stars && !p.star) return;
      const card = element("article");
      const shot = action(
        pad(index + 1),
        () => {
          if (album.wait) return developDialog();
          selectPhoto(index + 4);
          ui.close();
          go("room");
        },
        "thumb-shot",
      );
      if (!album.wait) shot.prepend(thumb(p.thumb));
      const controls = grouped(
        buttonState(
          action(
            "★",
            () => {
              toggleStar(p);
              library(stars);
            },
            "cc-link",
          ),
          !!p.star,
        ),
        action("×", () => removeFrame(p), "cc-link"),
      );
      controls.children[0].setAttribute("aria-label", tr("Favorite"));
      controls.children[1].setAttribute("aria-label", tr("Remove"));
      if (!album.wait) {
        const mark = action(
          "✓",
          () => {
            if (marked.has(p.id)) marked.delete(p.id);
            else marked.add(p.id);
            buttonState(mark, marked.has(p.id));
            update();
          },
          "check-frame",
        );
        buttonState(mark, marked.has(p.id));
        mark.setAttribute("aria-label", tr("Select frame"));
        controls.prepend(mark);
      }
      card.append(shot, element("small", stateOf(p)), controls);
      row.append(card);
    });
    const foot = grouped(
      action("Import", () => {
        ui.close();
        $("#photos").click();
      }),
      action("Proofs", shotlist),
    );
    if (items.length && !album.wait) {
      foot.append(action("Batch export", batchExport));
      foot.append(
        action(
          phoneView() ? "Send to Mac" : "Save selected",
          batchConfirm,
          "cc-hot",
        ),
      );
      foot.append(
        action("Contact sheet", () => {
          ui.close();
          edition.open("contact");
        }),
      );
    }
    if (items.length && !album.wait) bar.append(counter);
    update();
    modal(
      rollTitle() + "   " + real().length + " / " + album.limit,
      status,
      bar,
      items.length
        ? row
        : rollGrid([0, 1, 2, 3], (i) => {
            selectPhoto(i);
            ui.close();
            draw();
          }),
      foot,
    );
    status.textContent =
      tr("Remaining") +
      " " +
      available() +
      " · " +
      (phoneView() ? tr("On phone") : tr("Local library"));
    if (cove.supports("media.usage"))
      cove.media
        .usage()
        .then(
          (v) =>
            (status.textContent +=
              " · " + Math.round((v.limit - v.used) / 1048576) + " MiB"),
        )
        .catch(() => {});
  }

  let audio, developTick;
  function soundEffect(phase) {
    if (!sound) return;
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
      const start = audio.currentTime,
        mode = s.model % 6;
      const n = phase === "advance" ? 2 : phase === "print" ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const t = start + i * (phase === "advance" ? 0.045 : 0.09);
        const osc = audio.createOscillator(),
          gain = audio.createGain();
        const high = mode === 5 && phase === "advance";
        osc.type = high ? "sine" : "triangle";
        osc.frequency.setValueAtTime(high ? 1440 : 165 + mode * 26 + i * 45, t);
        osc.frequency.exponentialRampToValueAtTime(high ? 900 : 54, t + 0.045);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(high ? 0.032 : 0.09, t + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      }
    } catch {}
  }
  function animate(phase) {
    soundEffect(phase);
    const el = $("#film-motion");
    el.hidden = false;
    el.dataset.transport = phase;
    el.textContent = tr(
      {
        load: "Load film",
        advance: "Film advance",
        wind: "Rewind",
        print: "Develop film",
      }[phase],
    );
    el.getAnimations?.().forEach((a) => a.cancel());
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
    clearTimeout(animate.timeout);
    animate.timeout = setTimeout(
      () => (el.hidden = true),
      phase === "advance" ? 540 : 1300,
    );
  }
  function developDialog() {
    if (!album.wait || !real().length) return;
    if (album.due) return notice("Developing…");
    modal(
      "Develop film",
      textBlock("Rewind to see your contact sheet now or set a timer."),
      grouped(
        ...[0, 60, 600].map((secs) =>
          action(
            secs ? secs / 60 + " min" : "Develop now",
            () => {
              ui.close();
              animate("wind");
              album.due = Date.now() + Math.max(1, secs) * 1000;
              real().forEach(archive);
              saveRoll();
              runDevelopment();
            },
            secs ? "cc-soft" : "cc-hot",
          ),
        ),
      ),
    );
  }
  function runDevelopment() {
    clearInterval(developTick);
    const tick = () => {
      if (!album.due) return clearInterval(developTick);
      const remain = Math.ceil((album.due - Date.now()) / 1000);
      if (remain > 0) {
        $("#shoot-note").textContent = tr("Developing…") + " " + remain + "s";
        return;
      }
      clearInterval(developTick);
      album.wait = false;
      album.due = 0;
      real().forEach(archive);
      saveRoll();
      animate("print");
      draw();
      library();
    };
    developTick = setInterval(tick, 1000);
    tick();
  }
  function cameraBar() {
    const count = real().length;
    $("#burst").hidden = phoneView() && !cameraLooks();
    buttonState($("#burst"), burst);
    buttonState($("#continuous"), continuous);
    $("#countdown").hidden = !cameraLooks();
    $("#countdown").textContent = timerSeconds
      ? timerSeconds + "s"
      : tr("Timer");
    $("#shoot-note").textContent = album.due
      ? tr("Developing…")
      : (phoneView()
          ? tr(privacy() ? "Preview on phone only" : "Send to Mac")
          : tr("Local library")) +
        " · " +
        tr("Remaining") +
        " " +
        available();
    if (!cove.supports("camera.capture"))
      $("#shoot-note").textContent = tr("Camera access required.");
    $("#stock-summary").textContent = lab.summary();
    $("#film-counter").textContent = pad(count) + " / " + album.limit;
    $("#film-control").textContent = tr(
      album.wait ? "Develop film" : "Load film",
    );
    $("#film-control").onclick =
      album.wait && count ? developDialog : createRoll;
    $("#sound").textContent = tr(sound ? "Sound on" : "Sound off");
    const strip = $("#last-shots");
    strip.replaceChildren();
    if (!album.wait)
      real()
        .slice(-5)
        .forEach((p) => {
          const b = action(
            "",
            () => {
              selectPhoto(roll.indexOf(p));
              go("room");
            },
            "small-shot",
          );
          b.append(thumb(p.thumb, label(roll.indexOf(p))));
          strip.append(b);
        });
  }
  function addRoll(exposures) {
    syncEdit();
    const start = roll.length;
    for (const p of exposures) {
      Object.assign(p, { album: album.id });
      p.edit ??= { ...configFor(s), frame: 0, caption: "", note: "" };
      roll.push(p);
    }
    s.photo = start;
    strip = exposures.map((_, i) => start + i);
    Object.assign(s, configFor(exposures[0].edit));
    raw = false;
    if (exposures.length === 3 && !continuous && !album.wait) s.frame = 3;
    s.count = real().length;
    $("#analysis").replaceChildren();
    syncEdit(true, true);
    for (const p of exposures.slice(1)) archive(p);
    saveRoll();
  }
  async function acquire(files) {
    if (busy) return;
    const count = files
      ? files.length
      : burst && (!phoneView() || cameraLooks())
        ? 3
        : 1;
    if (!count) return;
    if (album.due) return notice("Developing…");
    if (count > available()) {
      if (album.wait && real().length) return developDialog();
      return modal(
        "Roll",
        textBlock("Load a new roll first."),
        action("Roll", library),
        action("Load film", createRoll, "cc-hot"),
      );
    }
    if (!files && !cove.supports("camera.capture"))
      return notice("Camera access required.");
    busy = true;
    try {
      const look = P.liveLook(s);
      const options = cameraLooks()
        ? { count, look, timerSeconds, highResolution: true }
        : count === 3
          ? { count, intervalMs: 1200 }
          : { count: 1 };
      const result = files ? null : await cove.camera.capture(options);
      if (!files && !result) return;
      const batch = [];
      for (const src of files || result.photos)
        batch.push(
          await P.load(files ? await P.readFile(src) : src.dataUrl, !!files),
        );
      if (!batch.length) return;
      if (result?.look) {
        const updated = result.look;
        const params = recipe(s);
        if (Number.isFinite(updated.warmth))
          params.adjust[1] = P.clamp(
            s.adjust[1] + updated.warmth - look.warmth,
            -40,
            40,
          );
        if (Number.isFinite(updated.exposure))
          params.ev = P.clamp(s.ev + updated.exposure - look.exposure, -2, 2);
        if (Number.isFinite(updated.zoom))
          params.zoom = P.clamp(
            (s.zoom * updated.zoom) / Math.max(1, look.zoom),
            1,
            3,
          );
        for (const p of batch)
          p.edit = { ...params, frame: 0, caption: "", note: "" };
      }
      addRoll(batch);
      animate("advance");
      go(album.wait || (continuous && !files) ? "camera" : "room");
      if (album.wait && available() === 0) developDialog();
      else if (batch.some((p) => p.limited))
        notice("Reduced to the available canvas size.");
      else if (phoneView()) notice("Captured · Not sent");
    } catch {
      notice(
        files
          ? "Use a JPEG, PNG or WebP under 24 MiB."
          : "Camera access required.",
      );
    } finally {
      busy = false;
      updateButtons();
    }
  }
  function updateButtons() {
    const send = $("[data-go=print]");
    send.disabled = busy || privacy();
    send.textContent = tr(
      privacy()
        ? "Preview on phone only"
        : phoneView()
          ? "Send to Mac"
          : "Save proof",
    );
  }
  async function openBytes(p) {
    const input = await P.decode(await N.bytes(p));
    return input;
  }
  async function fullPrint(items, config) {
    const inputs = [];
    for (const item of items) inputs.push(await openBytes(item));
    return P.print(inputs, config).print;
  }
  async function deliver(name, dataUrl, files) {
    if (!cove.supports("media.export")) {
      notice("Enable file export in Cove.");
      return;
    }
    const result = await cove.media.export(
      files ? { name, files } : { name, dataUrl },
    );
    if (result?.downloaded) notice("Export started");
  }
  async function exportPhoto(pixels = false) {
    syncEdit();
    if (s.frame === 3 && frames().length < 3) return arrange();
    const config = profile(),
      items = frames().map((i) => roll[i]);
    const original = await N.bytes(items[0]),
      canvas = await fullPrint(items, config);
    let mode = "jpeg";
    const pic = thumb("", tr("Print")),
      box = element("div", "", pixels ? "pixels" : "print-export"),
      caption = textBlock(""),
      format = element("div", "", "salt-row");
    const save = action(
      "Save image",
      () =>
        deliver(
          "Salt-" +
            items[0].id.slice(0, 8) +
            (mode === "original" ? "-source" : "") +
            (pic.src.startsWith("data:image/png") ? ".png" : ".jpg"),
          pic.src,
        ),
      "cc-hot",
    );
    function show() {
      format.replaceChildren(
        ...["jpeg", "png", "original"].map((m, i) =>
          buttonState(
            action(["JPEG", "PNG", "Original"][i], () => {
              mode = m;
              show();
            }),
            m === mode,
          ),
        ),
      );
      pic.onload = () =>
        (caption.textContent =
          pic.naturalWidth +
          " × " +
          pic.naturalHeight +
          " px · " +
          ((pic.src.length * 0.75) / 1048576).toFixed(2) +
          " MiB");
      pic.src =
        mode === "original"
          ? original
          : canvas.toDataURL("image/" + mode, 0.96);
      save.disabled =
        !pic.src.startsWith("data:image/") || pic.src.length > 44739265;
    }
    box.append(pic);
    show();
    modal(
      pixels ? "1:1 view" : "Export",
      box,
      caption,
      format,
      save,
      textBlock("Right-click or hold the photo to save it."),
    );
  }
  function selected() {
    const list = currentSelection();
    if (!list.length) notice("Select at least one frame.");
    return list;
  }
  function batchExport() {
    const items = selected();
    if (!items.length) return;
    let originals = false,
      captions = true;
    modal(
      "Batch export",
      textBlock(tr("Selected") + " · " + items.length),
      optionButton("Original", false, (v) => (originals = v)),
      optionButton(
        "Include frame, caption and date",
        true,
        (v) => (captions = v),
      ),
      action(
        "Export ZIP",
        async () => {
          const files = [];
          let bytes = 0;
          for (const [i, p] of items.entries()) {
            const cfg = snapshot(p);
            if (!captions) {
              cfg.frame = 0;
              cfg.date = false;
            }
            const dataUrl = originals
              ? await N.bytes(p)
              : (
                  await fullPrint([p], {
                    ...cfg,
                    frame: cfg.frame === 3 ? 0 : cfg.frame,
                  })
                ).toDataURL("image/jpeg", 0.95);
            bytes += dataUrl.length * 0.75;
            if (bytes > 96 * 1048576)
              return notice("Choose fewer photos for this export.");
            files.push({ name: "Salt-" + pad(i + 1) + ".jpg", dataUrl });
          }
          const name = "Salt-" + album.id.slice(0, 6) + ".zip";
          modal(
            "Batch export",
            textBlock(name + "  /  " + (bytes / 1048576).toFixed(1) + " MiB"),
            action("Save ZIP", () => deliver(name, null, files), "cc-hot"),
          );
        },
        "cc-hot",
      ),
    );
  }
  function batchConfirm() {
    if (privacy())
      return notice(
        "Pair again with Add photos and edit records enabled for Salt.",
      );
    const items = selected();
    if (!items.length) return;
    const sheet = element("div", "", "contact-sheet");
    items.forEach((p) => sheet.append(thumb(p.thumb)));
    const approve = action(
      phoneView() ? "Send to Mac" : "Save selected",
      async () => {
        if (busy) return;
        busy = true;
        approve.disabled = true;
        try {
          for (const [n, p] of items.entries()) {
            approve.textContent = n + 1 + " / " + items.length;
            await publishOne([p], {
              ...snapshot(p),
              frame: p.edit.frame === 3 ? 0 : p.edit.frame,
            });
            marked.delete(p.id);
          }
          await refresh(true);
          library();
          notice(phoneView() ? "Sent to Mac" : "Proof saved for editing");
        } finally {
          busy = false;
          approve.disabled = false;
          updateButtons();
        }
      },
      "cc-hot",
    );
    modal(
      tr("Selected") + " · " + items.length,
      sheet,
      textBlock(
        phoneView()
          ? "Send the selected photos, recipe, caption and notes to Salt on the paired Mac?"
          : "Save selected",
      ),
      approve,
    );
  }
  async function publishOne(items, config) {
    const p = items[0],
      signature = JSON.stringify([items.map((p) => p.id), config]);
    if (p.pending?.signature !== signature)
      p.pending = { signature, id: crypto.randomUUID() };
    const preview = P.print(
      items.map((p) => p.preview),
      config,
    ).print;
    const data = {
      id: p.pending.id,
      source: phoneView() ? "phone" : "mac",
      profile: config,
      thumb: P.jpeg(P.scale(preview, 152), 22000),
    };
    if (cove.supports("media.put")) {
      await N.flush();
      const assetIds = [];
      for (const item of items) assetIds.push(await N.persist(item));
      await store.publishAssets({
        ...data,
        profile: { ...config, assetIds, album: album.id },
      });
    } else {
      if (phoneView() && cameraLooks())
        throw Error(
          "Transfer interrupted. Check Salt on your Mac before trying again.",
        );
      await store.save({
        ...data,
        dataUrl: p.dataUrl,
        extraUrls: items.slice(1).map((i) => i.dataUrl),
      });
    }
    p.pending = null;
    p.published = JSON.stringify([configFor(config), items.map((x) => x.id)]);
    archive(p);
  }
  async function publish() {
    if (busy) return;
    busy = true;
    updateButtons();
    try {
      await publishOne(
        frames().map((i) => roll[i]),
        profile(),
      );
      await refresh(true);
      notice(phoneView() ? "Sent to Mac" : "Proof saved for editing");
    } finally {
      busy = false;
      updateButtons();
      updateStatus();
    }
  }

  const shared = {
    details,
    s,
    ui,
    profile,
    recipe,
    art,
    model,
    photo,
    tr,
    run,
    modal,
    action,
    element,
    grouped,
    field,
    notice,
    pick,
    go,
    localTask,
    phoneView,
    configFor,
    selectPhoto,
    draw,
    buttonState,
    real,
    shortDate,
    snapshot,
    deliver,
    rollTitle,
    marked,
    currentSelection,
    getRoll: () => roll,
    getAlbum: () => album,
    apply: (patch) => {
      Object.assign(s, patch);
      raw = false;
      draw();
    },
    commit: syncEdit,
  };
  const assistant = SaltAssistant(shared),
    museum = SaltMuseum(shared),
    edition = SaltEdition(shared);
  const actions = {
    details,
    timeline: museum.timeline,
    blind: museum.blind,
    cabinet: lab.cabinet,
    develop: lab.develop,
    match: lab.match,
    reframe: lab.reframe,
    undo: () => undo("undo"),
    redo: () => undo("redo"),
    recipes,
    versions,
    inspire: assistant.inspire,
    close: () => ui.close(),
    save: () =>
      (s.favs = s.favs.includes(s.model)
        ? s.favs.filter((i) => i !== s.model)
        : s.favs.concat(s.model)),
    guide: () => guide(),
    back: () => pageBy(-1),
    next: () => pageBy(1),
    cycle: () => selectPhoto((s.photo + 1) % roll.length),
    versus: () => go("compare"),
    swap: () => {
      const a = s.model;
      pick(s.other);
      s.other = a;
    },
    take: () => take(s.model),
    takeA: () => take(s.model),
    takeB: () => take(s.other),
    choose: () => go("hall"),
    proof: () => go("room"),
    import: () => $("#photos").click(),
    shoot: () => acquire(),
    album: library,
    library,
    minus: () => (s.ev = Math.max(-2, s.ev - 0.5)),
    plus: () => (s.ev = Math.min(2, s.ev + 0.5)),
    grid: () => (s.grid = !s.grid),
    stamp: () => (s.date = !s.date),
    zoom: () => (s.zoom = s.zoom === 1 ? 1.5 : s.zoom === 1.5 ? 2 : 1),
    original: () => (raw = !raw),
    shotlist,
    zebra: () => {
      zebra = !zebra;
      raw = false;
    },
    channels: () => (rgb = !rgb),
    curves,
    pixels: () => exportPhoto(true),
    memorize: () => {
      s.recipe = recipe(s);
      notice("Recipe saved");
    },
    apply: () => {
      if (s.recipe) {
        Object.assign(s, recipe(s.recipe));
        raw = false;
        notice("Recipe applied");
      }
    },
    reset: () => {
      Object.assign(s, fresh(s.model));
      s.ink = s.ratio = 0;
      s.frame = 0;
      raw = zebra = false;
      $("#analysis").replaceChildren();
    },
    arrange,
    export: () => exportPhoto(),
    print: saveProof,
    review: assistant.review,
    rank: assistant.rank,
    voice: () => transcribe(true),
    ocr: () => transcribe(false),
  };
  function click(e) {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const d = b.dataset,
      k = d.go || d.act;
    if (k) {
      const result = actions[k]();
      if (
        ![
          "save",
          "back",
          "next",
          "cycle",
          "swap",
          "minus",
          "plus",
          "grid",
          "stamp",
          "zoom",
          "original",
          "zebra",
          "channels",
          "memorize",
          "apply",
          "reset",
        ].includes(k)
      )
        return result;
    } else if (d.view) return go(d.view);
    else if (d.cameraid) pick(+d.cameraid);
    else if (d.filter) {
      s.tab = +d.filter;
      if (list().length && !list().includes(s.model)) pick(list()[0]);
    } else if (d.pic) {
      cancel();
      selectPhoto(+d.pic);
    } else if (d.mode) {
      s.mode = +d.mode;
      s.style = -1;
      s.lab.stock = 0;
      s.zoom = 1;
    } else if (d.style) {
      s.lab.stock = 0;
      s.style = s.style === +d.style ? -1 : +d.style;
    } else if (d.desk) {
      s.desk = +d.desk;
    } else if (d.frameid) {
      s.frame = +d.frameid;
      raw = false;
      if (s.frame === 3 && frames().length < 3) arrange();
    } else if (d.ink) {
      s.ink = +d.ink;
      raw = false;
    } else return;
    draw();
  }
  function listeners() {
    document.addEventListener("click", (e) => run(() => click(e)));
    $("#photos").onchange = (e) => {
      const files = Array.from(e.target.files);
      e.target.value = "";
      run(() => acquire(files));
    };
    ui.onClose(cancel);
    $("#cc-lang").onclick = () =>
      choose("Language", Object.entries(languages), s.lang, (id) => {
        s.lang = id;
        localize();
      });
    $$(".cc-selectors .choice").forEach(
      (el, j) =>
        (el.onclick = () =>
          choose(
            j ? "Right camera" : "Left camera",
            catalog.map((_, i) => [i, model(i)]),
            j ? s.other : s.model,
            (id) => {
              if (j) s.other = id;
              else pick(id);
            },
          )),
    );
    divider = ui.track($(".divider"), 0, 100, 1, (v) => {
      s.split = v;
      $(".cc-comparison").style.setProperty("--split", s.split + "%");
    });
    dial = ui.track(
      $(".evslide"),
      -2,
      2,
      0.5,
      (v) => {
        s.ev = v;
        camera();
      },
      true,
    );
    $("#continuous").onclick = () => {
      continuous = !continuous;
      saveRoll();
      cameraBar();
    };
    $("#sound").onclick = () => {
      sound = !sound;
      saveRoll();
      soundEffect("advance");
      cameraBar();
    };
    $("#countdown").onclick = () =>
      choose(
        "Timer",
        [
          [0, "Off"],
          [3, "3s"],
          [10, "10s"],
        ],
        timerSeconds,
        (v) => {
          timerSeconds = v;
          saveRoll();
        },
      );
    $("#burst").onclick = (e) => {
      burst = !burst;
      e.currentTarget.setAttribute("aria-pressed", burst);
    };
    $("#cc-handwrite").oninput = (e) => {
      s.caption = photo().caption = e.target.value;
      repaint();
    };
    $("#notes").oninput = (e) => {
      s.note = photo().note = e.target.value;
      syncEdit(false);
    };
    $("#cc-stamped").onclick = (e) => {
      s.date = !s.date;
      e.currentTarget.setAttribute("aria-pressed", s.date);
      repaint();
    };
    $("#crop").onclick = () =>
      choose(
        "Crop",
        crops.map((v, i) => [i, v]),
        s.ratio,
        (i) => {
          s.ratio = i;
          raw = false;
        },
      );
    let start;
    let swiped = false;
    $(".cc-cover").onpointerdown = (e) => {
      start = e.clientX;
      swiped = false;
    };
    $(".cc-cover").addEventListener(
      "click",
      (e) => {
        if (swiped && e.detail) {
          swiped = false;
          e.stopPropagation();
        }
      },
      true,
    );
    $(".cc-cover").onpointerup = (e) => {
      if (start === undefined || Math.abs(e.clientX - start) < 45) return;
      swiped = true;
      const ids = list(),
        i = ids[ids.indexOf(s.model) + (e.clientX < start ? 1 : -1)];
      if (i !== undefined) {
        pick(i);
        draw();
      }
      start = undefined;
    };
    cove.ui.onContextChange(() => {
      if (s.view === "phone") phone();
      if (s.view === "camera") camera();
      if (s.view === "room") updateButtons();
    });
  }
  async function init() {
    roll = await P.samples();
    strip = [0, 1, 2];
    await cove.ready;
    try {
      await store.init();
      ready = true;
      const p = await store.loadPrefs();
      if (p) {
        if (["zh", "en", "ja"].includes(p.lang)) s.lang = p.lang;
        if (Array.isArray(p.favs))
          s.favs = p.favs.filter((i) => index(i, 35, -1) >= 0);
        s.recipe = p.recipe ? recipe(p.recipe) : null;
        s.count = index(p.count, 999999);
        pick(index(p.model, 35, 2));
      }
      await refresh(true);
    } catch {
      notice("Storage unavailable. Open Salt on your Mac first.");
    }
    try {
      await restoreLibrary();
    } catch {
      notice("Could not reopen the last roll.");
    }
    lastPrefs = prefs();
    initUI();
    listeners();
    draw();
    setInterval(() => {
      if (!document.hidden && !busy && ready && !phoneView())
        refresh().catch(() => {});
    }, 4500);
  }
  init().catch(failed);
})();
