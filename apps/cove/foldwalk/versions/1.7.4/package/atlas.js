import { durationLabel, routeDuration } from "./route.js";
import { landmarkSeries, landmarkThumb } from "./landmarks.js";
import { scenes } from "./scenes.js";
import { tr } from "./i18n.js";
import {
  editions,
  routeFor,
  countries,
  countryOf,
  cityOf,
  placeCount,
  regions,
  phrase,
  artwork,
} from "./cities.js";
const searchKey = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’'‘-]/g, "")
    .toLowerCase();

export function el(tag, cls, value) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (value !== undefined) e.textContent = value;
  return e;
}
export function control(text, fn, cls) {
  const e = el("button", cls, text);
  e.type = "button";
  e.onclick = fn;
  return e;
}
function plate(city) {
  const img = el("img", "city-thumb");
  img.src = artwork(city);
  img.alt = "";
  img.loading = "lazy";
  return img;
}
function routeTile(city, choose, small = false) {
  const b = control(
    "",
    () => choose(city),
    small ? "edition-tab" : "route-choice",
  );
  b.dataset.edition = city.id;
  b.append(plate(city));
  const text = el("span", "edition-text");
  text.append(
    el("small", "", phrase(city.name)),
    el("strong", "", phrase(city.title)),
  );
  if (!small) {
    const { total, walk } = routeDuration(routeFor(city));
    text.append(
      el(
        "span",
        "route-line",
        city.stops.map((s) => phrase(s.name)).join(" → "),
      ),
      el(
        "span",
        "travel-meta",
        tr(durationLabel(total) + " total", "全程 " + durationLabel(total)) +
          "  ·  " +
          tr(durationLabel(walk) + " walking", "步行 " + durationLabel(walk)),
      ),
    );
  }
  b.append(text);
  return b;
}
function compareTile(edition, choose) {
  const series = landmarkSeries[edition.id];
  const tile = routeTile(edition, choose);
  if (!series) return tile;
  const feature = el("section", "postcard-edition");
  const views = el("div", "along-the-way");
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", tr("Along the way", "沿途四站"));
  for (const [i, photos] of series.entries()) {
    const name = phrase(edition.stops[i].name);
    const button = control("", () => choose(edition, i), "stop-preview");
    button.setAttribute(
      "aria-label",
      tr("View postcard: ", "查看地标明信片 · ") + name,
    );
    button.append(
      landmarkThumb(photos[0]),
      el("span", "preview-number", String(i + 1).padStart(2, "0")),
      el("span", "preview-name", name),
    );
    views.append(button);
  }
  feature.append(tile, views);
  return feature;
}

export function shelf(node, city, choose, index, compare) {
  const country = countryOf(city);
  node.replaceChildren();
  const local = cityOf(city);
  if (local) {
    node.append(
      control(
        phrase(local.name) +
          "  /  " +
          tr(
            "Compare " + local.routes.length + " walks",
            "比较 " + local.routes.length + " 条路线",
          ),
        () => compare(country, local),
        "shelf-country",
      ),
    );
    for (const next of local.routes.filter((e) => e !== city).slice(0, 2))
      node.append(routeTile(next, choose, true));
  }
  node.append(
    control(
      tr(
        "All " + countries.length + " countries ↗",
        "全部 " + countries.length + " 个国家 ↗",
      ),
      index,
      "all-cities",
    ),
  );
}
function directoryTile(name, description, cover, open, kind) {
  const b = control("", open, "edition-card country-card");
  b.dataset[kind] = name[0];
  const details = el("span", "edition-text");
  details.append(el("strong", "", phrase(name)), el("small", "", description));
  b.append(plate(cover), details);
  return b;
}
function cityTile(country, city, open) {
  return directoryTile(
    city.name,
    tr(
      city.routes.length + " walking editions ↗",
      city.routes.length + " 条步行路线 ↗",
    ),
    city.routes[0],
    () => open(country, city),
    "city",
  );
}
export function countryView(body, country, open, back) {
  const grid = el("div", "city-grid");
  grid.classList.toggle("paired-cities", country.cities.length === 4);
  grid.append(...country.cities.map((city) => cityTile(country, city, open)));
  body.append(
    control(tr("← World atlas", "← 世界图集"), back, "return-link"),
    el(
      "p",
      "compare-intro",
      tr(
        country.cities.length +
          " cities · " +
          country.routes.length +
          " walking editions",
        country.cities.length +
          " 座城市 · " +
          country.routes.length +
          " 条路线",
      ),
    ),
    grid,
  );
}
export function cityView(body, country, city, choose, back) {
  const routes = el("div", "compare-routes");
  body.append(control("← " + phrase(country.name), back, "return-link"));
  const intro = el("p", "compare-intro");
  intro.setAttribute("aria-live", "polite");
  body.append(intro);
  const search = el("input", "atlas-search");
  search.type = "search";
  search.placeholder = tr("Find a walk or landmark", "搜索路线或地标");
  search.setAttribute("aria-label", search.placeholder);
  const sort = el("select", "walk-sort");
  sort.setAttribute("aria-label", tr("Sort walks", "路线排序"));
  for (const [value, label] of [
    ["printed", tr("Book order", "折页原序")],
    ["total", tr("Shortest visit", "全程最短")],
    ["walk", tr("Least walking", "步行最短")],
  ]) {
    const option = el("option", "", label);
    option.value = value;
    sort.append(option);
  }
  function list() {
    const query = searchKey(search.value.trim());
    const matches = city.routes.filter((e) =>
      [...e.title, ...e.stops.flatMap((s) => s.name)].some((v) =>
        searchKey(v).includes(query),
      ),
    );
    if (sort.value !== "printed") {
      const times = new Map(
        matches.map((e) => [e, routeDuration(routeFor(e))[sort.value]]),
      );
      matches.sort((a, b) => times.get(a) - times.get(b));
    }
    const count = query
      ? matches.length + " / " + city.routes.length
      : city.routes.length;
    intro.textContent = tr(
      "Compare " + count + " walks · Total time includes stops",
      "比较 " + count + " 条路线 · 预计全程含停留时间",
    );
    routes.replaceChildren(...matches.map((e) => compareTile(e, choose)));
    if (!matches.length)
      routes.append(
        el("p", "empty", tr("No matching walk.", "没有找到匹配的路线。")),
      );
  }
  if (city.routes.length > 5) {
    const tools = el("div", "walk-tools");
    tools.append(search, sort);
    body.append(tools);
    search.oninput = list;
    sort.onchange = list;
  }
  body.append(routes);
  list();
}
export function showIndex(body, selected, compare, openCity, choose) {
  const studies = el("div", "study-index");
  studies.setAttribute("aria-label", tr("Play on the print", "版画里的游戏"));
  for (const id of Object.keys(scenes)) {
    const e = editions.find((item) => item.id === id);
    const b = control("", () => choose(e), "print-preview");
    const label = el("span", "");
    label.append(
      el("small", "", id === "laboca" ? tr("La Boca", "博卡") : phrase(e.name)),
      el("b", "", phrase(scenes[id].start)),
    );
    b.append(plate(e), label);
    b.dataset.study = id;
    studies.append(b);
  }
  const globe = el("div", "world-map"),
    search = el("input", "atlas-search");
  search.type = "search";
  search.placeholder = tr(
    "Find a country, city or landmark",
    "搜索国家、城市或地标",
  );
  search.setAttribute("aria-label", search.placeholder);
  const filters = el("div", "region-tabs"),
    results = el("div", "city-grid");
  let region = "all";
  function list() {
    const query = searchKey(search.value.trim());
    studies.hidden = Boolean(search.value.trim()) || region !== "all";
    const visible = [];
    results.replaceChildren();
    const match = (words) => words.some((v) => searchKey(v).includes(query));
    for (const c of countries) {
      if (region !== "all" && c.region !== region) continue;
      const before = results.childElementCount;
      if (!query || match(c.name)) {
        results.append(
          directoryTile(
            c.name,
            c.cities.map((city) => phrase(city.name)).join(" · "),
            c.routes[0],
            () => compare(c),
            "country",
          ),
        );
      } else {
        for (const city of c.cities) {
          if (match([...city.name, city.routes[0].code]))
            results.append(cityTile(c, city, openCity));
          else
            for (const e of city.routes) {
              if (match([...e.title, ...e.stops.flatMap((s) => s.name)]))
                results.append(routeTile(e, choose, true));
            }
        }
      }
      if (results.childElementCount > before) visible.push(c);
    }
    if (!visible.length)
      results.append(
        el("p", "empty", tr("No matching route.", "没有找到匹配的路线。")),
      );
    for (const b of filters.children)
      b.setAttribute("aria-pressed", String(b.dataset.region === region));
    for (const dot of globe.children)
      dot.hidden = !visible.some((c) => c.name[0] === dot.dataset.country);
  }
  for (const c of countries) {
    const city = c.routes[0],
      b = control("", () => compare(c), "world-dot");
    b.dataset.country = c.name[0];
    b.style.left = ((city.coord[0] + 180) / 360) * 100 + "%";
    b.style.top = ((80 - city.coord[1]) / 140) * 100 + "%";
    b.setAttribute("aria-label", phrase(c.name));
    b.title = phrase(c.name);
    if (c === countryOf(selected)) b.classList.add("here");
    globe.append(b);
  }
  for (const [key, label] of [
    ["all", ["All", "全部"]],
    ...Object.entries(regions),
  ]) {
    const b = control(phrase(label), () => {
      region = key;
      list();
    });
    b.dataset.region = key;
    filters.append(b);
  }
  search.oninput = list;
  const cityCount = countries.reduce((sum, c) => sum + c.cities.length, 0);
  body.append(
    el(
      "p",
      "atlas-extent",
      tr(
        countries.length +
          " countries · " +
          cityCount +
          " cities · " +
          editions.length +
          " walks",
        countries.length +
          " 个国家 · " +
          cityCount +
          " 座城市 · " +
          editions.length +
          " 条路线",
      ),
    ),
    studies,
    globe,
    search,
    filters,
    results,
  );
  list();
}
export function stampSeal(city, count, total) {
  const seal = el("div", "stamp-seal" + (count === total ? " complete" : ""));
  seal.append(
    el("span", "", city.code),
    el("b", "", phrase(city.name)),
    el("small", "", count + " / " + total),
  );
  return seal;
}
export function passportView(
  body,
  stamps,
  choose,
  cards,
  openCard,
  prints,
  openPrint,
) {
  if (prints.length) {
    const book = el("section", "souvenirs print-collection");
    book.append(
      el(
        "h3",
        "",
        tr("Print studies", "版画印样") +
          " · " +
          prints.length +
          " / " +
          Object.keys(scenes).length,
      ),
    );
    for (const edition of prints)
      book.append(
        control(
          phrase(scenes[edition.id].reward) + " ↗",
          () => openPrint(edition),
          "print-link",
        ),
      );
    body.append(book);
  }
  const postcards = el("section", "souvenirs");
  postcards.append(
    el(
      "h3",
      "",
      tr("Postcards", "旅行明信片") +
        " · " +
        cards.length +
        " / " +
        editions.length,
    ),
  );
  if (!cards.length)
    postcards.append(
      el(
        "p",
        "",
        tr(
          "Finish both field games on a walk to collect its illustrated postcard.",
          "完成同一条路线的两项游戏，收藏它的版画明信片。",
        ),
      ),
    );
  for (const e of cards) postcards.append(routeTile(e, openCard, true));
  body.append(postcards);
  const collected = stamps.length;
  body.append(
    el(
      "p",
      "passport-count",
      tr(
        collected + " of " + placeCount + " place stamps",
        "已收集 " + collected + " / " + placeCount + " 枚地点印章",
      ),
    ),
  );
  for (const country of countries) {
    const section = el("details", "passport-country");
    const localStamps = stamps.filter((s) =>
      country.routes.some((r) => r.id === s.city),
    );
    section.append(
      el(
        "summary",
        "",
        phrase(country.name) +
          " · " +
          localStamps.length +
          " / " +
          country.routes.reduce((n, r) => n + r.stops.length, 0),
      ),
    );
    section.ontoggle = () => {
      if (!section.open || section.childElementCount > 1) return;
      const grid = el("div", "stamp-grid");
      for (const city of country.routes) {
        const count = localStamps.filter((s) => s.city === city.id).length;
        const b = control(
          "",
          () => choose(city),
          "stamp-cell" + (count ? " inked" : ""),
        );
        b.setAttribute(
          "aria-label",
          phrase(city.title) + " " + count + " / " + city.stops.length,
        );
        b.append(
          stampSeal(city, count, city.stops.length),
          el("small", "stamp-caption", phrase(city.title)),
        );
        grid.append(b);
      }
      section.append(grid);
    };
    body.append(section);
  }
}
