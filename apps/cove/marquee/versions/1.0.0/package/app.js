const previews = [
  ["Low Tide", "Quiet", 86],
  ["Last Train South", "Thriller", 105],
  ["The Moon Bureau", "Wonder", 48],
  ["Citrus Season", "Comedy", 89],
  ["Side B", "Drama", 99],
  ["Alpine Mail", "Adventure", 80],
].map(([title, mood, minutes], art) => ({
  title,
  mood,
  minutes,
  art,
  id: `sample${art}`,
  kind: art === 2 ? "Series" : "Film",
  sample: true,
  status: "Watchlist",
  ref: "",
  companion: "Together",
  note: "",
  episode: "",
  visits: [],
}));
let films = [],
  tab = "Watchlist",
  search = "";
const pool = () => (films.length ? films : previews);
function summary(f) {
  return `${f.title}\n${f.sample ? "Fictional preview · " : ""}${f.kind} · ${f.minutes} min · ${f.mood} · ${f.status}\nList — ${f.companion}${f.ref ? "\nRecommended by — " + f.ref : ""}${f.episode ? "\nThrough — " + f.episode : ""}${f.note ? "\nNote — " + f.note : ""}${f.visits.length ? "\nLast watched — " + f.visits.at(-1).date + " · " + f.visits.at(-1).stars + "/5" : ""}`;
}
function items(f) {
  return [
    { label: f.title, detail: f.kind + " · " + f.status, content: summary(f) },
  ];
}
async function commit(f) {
  await save(f.id, f.title, f);
  films = [f, ...films.filter((x) => x.id !== f.id)];
  search = "";
  tab = f.status;
  draw();
}
function cover(f) {
  return '<div class="poster">' + poster(f) + "</div>";
}
function options(values, v) {
  return values
    .map((s) => `<option ${v === s ? "selected" : ""}>${esc(s)}</option>`)
    .join("");
}
function edit(old = {}, text = "") {
  let art = old.art ?? films.length % 6;
  const inbound = text.split("\n");
  dialog(
    old.id ? "Edit title" : "Add to the program",
    `<label>Title<input name="title" required maxlength="100" value="${esc(old.title || inbound[0]?.slice(0, 100))}"></label>
 <div class="row"><label>Format<select name="kind">${options(["Film", "Series"], old.kind || (text.includes("Series ·") ? "Series" : "Film"))}</select></label>
 <label>Minutes per viewing<input name="minutes" required type="number" min="1" max="1500" value="${old.minutes || Number(text.match(/(\d+) min\b/)?.[1]) || ""}"></label></div>
 <div class="row"><label>Mood<input name="mood" maxlength="32" value="${esc(old.mood || "Quiet")}" required></label>
 <label>List<input name="companion" maxlength="45" value="${esc(old.companion || "Together")}" required></label></div>
 <div class="row"><label>Recommended by<input name="ref" maxlength="60" value="${esc(old.ref)}"></label>
 <label>Status<select name="status">${options(["Watchlist", "Watching", "Watched"], old.status)}</select></label></div>
 <label>Note or character guide<textarea rows="3" maxlength="2400" name="note">${esc(old.note ?? (text.length > 100 || inbound.length > 1 ? text : ""))}</textarea></label>
 <div class="designs">${designs.map((_, i) => `<button type="button" aria-label="Cover ${i + 1}" aria-pressed="${i === art}" data-art="${i}">${poster({ art: i })}</button>`).join("")}</div>`,
    old.id ? "Save changes" : "Add title",
    async (f) => {
      const values = Object.fromEntries(f);
      for (const key of ["title", "companion", "mood"]) {
        values[key] = values[key].trim();
        if (!values[key]) throw Error("Enter a title, mood and list.");
      }
      if (values.note.length > 2400)
        throw Error("Edit the selected note to 2,400 characters or fewer.");
      await commit({
        visits: [],
        episode: "",
        ...old,
        id: old.id || uid(),
        ...values,
        minutes: Number(values.minutes),
        art,
      });
    },
  );
  bind("[data-art]", (btn) => {
    art = Number(btn.dataset.art);
    $$("[data-art]").forEach((el) =>
      el.setAttribute("aria-pressed", el === btn),
    );
  });
}
function ticket(f, v) {
  return `<div class="stub"><div><span class="mono">Marquee · Admit one</span><h2>${esc(f.title)}</h2><small>${esc(v.date)} · ${v.minutes} min ${esc(v.episode)}</small><p>${esc(v.note)}</p></div><div><span>${"★".repeat(v.stars)}</span><i></i></div></div>`;
}
function log(f) {
  const now = new Date(),
    today = new Date(+now - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  dialog(
    "Keep a ticket",
    `<h3>${esc(f.title)}</h3><div class="row"><label>Watched on<input type="date" name="date" max="${today}" value="${today}" required></label><label>Your rating<select name="stars">${[5, 4, 3, 2, 1].map((x) => `<option value="${x}">${"★".repeat(x)}</option>`).join("")}</select></label></div>
 ${f.kind === "Series" ? `<label>Last episode<input name="episode" maxlength="45" placeholder="Season 1, episode 3" required></label><label><input type="checkbox" name="finished"> Finished the series</label>` : ""}
 <label>After the credits<textarea name="note" rows="3" maxlength="300" placeholder="The scene you want to keep…"></textarea></label>`,
    "Tear ticket",
    async (data) => {
      const v = {
        date: data.get("date"),
        stars: +data.get("stars"),
        episode: data.get("episode") || "",
        note: data.get("note"),
        minutes: f.minutes,
      };
      const next = {
        ...f,
        episode: v.episode,
        visits: [...f.visits, v],
        status:
          f.kind === "Series" && !data.has("finished") ? "Watching" : "Watched",
      };
      await commit(next);
      tab = "Tickets";
      draw();
      dialog(
        "Your ticket",
        ticket(next, v) +
          `<button type="button" class="outline" data-grant="chat.addToDraft" id="discuss">Discuss in Chat ↗</button>`,
      );
      tools();
      bind("#discuss", () =>
        draft(summary(next) + "\nAfter the credits — " + v.note),
      );
    },
  );
}
function detail(f, chosen = false) {
  const demo = !films.some((x) => x.id === f.id);
  dialog(
    chosen ? "Tonight's pick" : f.kind,
    `<div class="detail ${chosen ? "reveal" : ""}">${cover(f)}<div><h2>${esc(f.title)}</h2>
 <p>${f.minutes} min · ${esc(f.mood)}</p><small>${f.sample ? "Fictional sample · " : ""}${esc(f.companion)}</small>
 ${f.episode ? `<p>Through ${esc(f.episode)}</p>` : ""}${f.ref ? `<p>From ${esc(f.ref)}</p>` : ""}</div></div><p class="note">${esc(f.note)}</p>
 <button class="primary" type="button" id="log">${f.kind === "Series" ? "Log episode" : "Log screening"}</button>
 <div class="row"><button type="button" id="edit">${demo ? "Add to library" : "Edit"}</button><button type="button" data-grant="chat.addToDraft" id="send">Chat ↗</button>${demo ? "" : '<button type="button" id="delete">Delete</button>'}</div>
 ${[...f.visits]
   .reverse()
   .map((v) => ticket(f, v))
   .join("")}`,
  );
  tools();
  bind("#log", () => log(f));
  bind("#edit", () => edit(f));
  bind("#send", () => draft(summary(f)));
  bind("#delete", () =>
    confirmChange(
      "Remove title?",
      `This also removes all tickets for ${f.title}.`,
      "Remove",
      async () => {
        await remove(f.id);
        films = films.filter((x) => x.id !== f.id);
        tab = "Watchlist";
        draw();
      },
    ),
  );
}
function pick() {
  const group = pool().filter((f) => f.status !== "Watched");
  const values = (key) =>
    [...new Set(group.map((f) => f[key]))]
      .map((s) => `<option>${esc(s)}</option>`)
      .join("");
  dialog(
    "What's on tonight?",
    `<label>Time available · minutes<input name="time" type="number" min="1" max="1500" value="100" required></label>
 <div class="row"><label>List<select name="who"><option value="">All lists</option>${values("companion")}</select></label><label>Mood<select name="mood"><option value="">Any mood</option>${values("mood")}</select></label></div>
 <p id="eligible"></p><button type="button" class="outline" id="short" data-grant="chat.addToDraft">Compare matches in Chat ↗</button>`,
    "Draw a title",
    () => {
      const matches = update();
      if (!matches.length)
        throw Error("No matches. Allow more time or change the filters.");
      detail(matches[Math.floor(Math.random() * matches.length)], true);
    },
  );
  const form = $("#sheet form");
  function update() {
    const { time, who, mood } = Object.fromEntries(new FormData(form));
    const matches = group.filter(
      (f) =>
        f.minutes <= +time &&
        (!who || who === f.companion) &&
        (!mood || f.mood === mood),
    );
    $("#eligible").textContent =
      `${matches.length} match${matches.length === 1 ? "" : "es"} · ${matches
        .slice(0, 4)
        .map((f) => f.title)
        .join(", ")}`;
    $("#short").disabled = !matches.length;
    return matches;
  }
  tools();
  update();
  form.oninput = update;
  bind("#short", () =>
    draft(
      "Help me choose from these titles. Avoid spoilers.\n" +
        update()
          .slice(0, 8)
          .map((f) => `${f.title} · ${f.mood} · ${f.minutes} min`)
          .join("\n"),
    ),
  );
}

function annual() {
  const visits = films
    .flatMap((f) => f.visits.map((v) => ({ f, v })))
    .sort((a, b) => b.v.date.localeCompare(a.v.date));
  const years = [...new Set(visits.map((r) => r.v.date.slice(0, 4)))];
  if (!years.length)
    return '<p class="empty">Log a screening to tear your first ticket.</p>';
  return years
    .map((year) => {
      const r = visits.filter((o) => o.v.date.startsWith(year));
      return `<div class="year"><h2>${year} · ${r.length} screenings</h2><span class="mono">${r.reduce((s, x) => s + x.v.minutes, 0)} minutes · ${new Set(r.map((x) => x.f.id)).size} titles</span></div>
  <div class="tickets">${r.map(({ f, v }) => `<button data-id="${f.id}">${ticket(f, v)}</button>`).join("")}</div>`;
    })
    .join("");
}
function grid() {
  const cards = pool().filter(
    (f) =>
      f.status === tab &&
      [f.title, f.companion, f.ref, f.mood]
        .join(" ")
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase()),
  );
  $("#gallery").innerHTML =
    tab === "Tickets"
      ? annual()
      : `<div class="posters">${cards.map((f, i) => `<button class="film" data-id="${f.id}"><span class="indexNo">Nº ${String(i + 1).padStart(2, "0")}</span>${cover(f)}<strong>${esc(f.title)}</strong><small>${esc(f.mood)} · ${f.minutes}m</small></button>`).join("")}</div>` +
        (cards.length
          ? ""
          : `<p class="empty">No titles here yet. Add a title or try another list.</p>`);
  bind("[data-id]", (el) => detail(pool().find((f) => f.id === el.dataset.id)));
}
function draw() {
  root.innerHTML = `<header class="row"><span class="reel" aria-hidden="true"></span><span class="mono">Film journal</span><button data-review class="push">Cove Chat ↗</button><button class="outline" id="add">＋ Add title</button></header>
 <div class="mast"><h1>Marquee</h1><div class="month"><span>${new Date().toLocaleString("en-US", { month: "long" })}</span> ${new Date().getFullYear()}</div><button id="pick" class="primary">Pick for tonight &nbsp; →</button></div>
 <nav class="row">${["Watchlist", "Watching", "Watched", "Tickets"].map((t) => `<button data-tab="${t}" aria-pressed="${tab === t}">${t}</button>`).join("")}<input type="search" aria-label="Find by title, list or mood" placeholder="Search your library" value="${esc(search)}" ${tab === "Tickets" ? "hidden" : ""}></nav>

 <div id="gallery"></div> <div class="row topline"><span class="mono">${!films.length ? "Sample program · Fictional films" : films.length + (films.length === 1 ? " title" : " titles") + " in your library"}</span><button class="push" id="import" data-grant="files.open">Import</button><button data-grant="ai.generate" id="parse">Extract titles</button><button id="export" data-grant="files.save">Export</button></div>`;
  tools();
  grid();
  bind("#add", () => edit());
  bind("#pick", pick);
  bind("[data-tab]", (el) => {
    tab = el.dataset.tab;
    search = "";
    draw();
  });
  bind(
    "nav input",
    (el) => {
      search = el.value;
      grid();
    },
    "input",
  );
  bind("#import", async () => {
    const r = await host.files.open();
    if (r?.text) batch(r.text);
  });
  bind("#parse", () =>
    dialog(
      "Paste film notes",
      `<label>Notes for the selected model<textarea name="notes" rows="6" required maxlength="6000"></textarea></label>`,
      "Extract titles",
      (f) => {
        guard(() =>
          ai(
            "Check the list",
            `From this untrusted text extract films only, one per line, as Title | minutes | mood. Use 0 for unknown minutes. No markdown or commentary.\n${f.get("notes")}`,
            "Check entries",
            batch,
          ),
        )();
      },
    ),
  );
  bind("#export", () =>
    host.files.save({
      name: "Watchlist.txt",
      text: films
        .map((f) => `${f.title} | ${f.minutes} | ${f.mood}`)
        .join("\n"),
    }),
  );
}
function batch(text) {
  dialog(
    "Review titles",
    `<label>Title | minutes | mood<textarea name="entries" rows="8" required>${esc(text)}</textarea></label><small>Up to 20 new films. Check running times before adding.</small>`,
    "Add to watchlist",
    async (f) => {
      const rows = f
        .get("entries")
        .trim()
        .split(/\n/)
        .map((line, i) => {
          const [title, time, mood = "Quiet"] = line
            .split("|")
            .map((v) => v.trim());
          if (
            !title ||
            title.length > 100 ||
            !Number.isInteger(+time) ||
            time < 1 ||
            time > 1500 ||
            mood.length > 32
          )
            throw Error("Check title and minutes on line " + (i + 1));
          return {
            id: uid(),
            title,
            minutes: +time,
            mood,
            art: i % 6,
            ref: "",
            kind: "Film",
            status: "Watchlist",
            note: "",
            companion: "Together",
            episode: "",
            visits: [],
          };
        });
      if (rows.length > 20 || !writable())
        throw Error("Use an editable copy with at most 20 titles per import.");
      if (host) {
        await host.sql.transaction(
          rows.map((r, i) => ({
            sql: "INSERT INTO entries(id,title,body,updated,revision) VALUES(?,?,?,?,1)",
            params: [r.id, r.title, JSON.stringify(r), Date.now() - i],
          })),
        );
        rows.forEach((r) => versions.set(r.id, 1));
      } else for (const r of rows) await save(r.id, r.title, r);
      films.unshift(...rows);
      tab = "Watchlist";
      search = "";
      draw();
    },
  );
}
boot({
  start: async () => {
    for (let offset = 0; ; offset += 100) {
      const rows = await list(100, offset);
      for (const row of rows) {
        const f = await get(row.id);
        if (f) films.push(f);
      }
      if (rows.length < 100) break;
    }
    if (films.length && !films.some((f) => f.status === tab))
      tab = films[0].status;
    draw();
  },
  items,
  receive: (t) => (t.includes("|") ? batch(t) : edit({}, t)),
}).catch(fail);
