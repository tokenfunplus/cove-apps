import { durationLabel, routeDuration } from "./route.js";
import { scenes } from "./scenes.js";
import { tr } from "./i18n.js";
import {
  editions,
  routeFor,
  countries,
  countryOf,
  placeCount,
  regions,
  phrase,
  artwork,
} from "./cities.js";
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
export function shelf(node, city, choose, index, compare) {
  const country = countryOf(city);
  node.replaceChildren();
  if (country) {
    node.append(
      control(
        phrase(country.name) + "  /  " + tr("Compare routes", "比较路线"),
        () => compare(country),
        "shelf-country",
      ),
    );
    for (const next of country.routes.filter((e) => e !== city))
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
export function countryView(body, country, choose, back) {
  const nav = control(tr("← World atlas", "← 世界图集"), back, "return-link");
  const summary = el(
    "p",
    "compare-intro",
    tr("Choose a walking edition", "选一张步行折页"),
  );
  const routes = el("div", "compare-routes");
  routes.append(...country.routes.map((e) => routeTile(e, choose)));
  body.append(nav, summary, routes);
}
export function showIndex(body, selected, compare, choose) {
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
  const key = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  function list() {
    const query = key(search.value.trim());
    studies.hidden = Boolean(search.value.trim()) || region !== "all";
    const visible = countries.filter(
      (c) =>
        (region === "all" || c.region === region) &&
        c.routes.some((e) =>
          [
            ...c.name,
            ...e.name,
            ...e.title,
            e.code,
            ...e.stops.flatMap((s) => s.name),
          ].some((v) => key(v).includes(query)),
        ),
    );
    results.replaceChildren();
    for (const c of visible) {
      const b = control("", () => compare(c), "edition-card country-card");
      b.dataset.country = c.name[0];
      b.append(plate(c.routes[0]));
      const details = el("span", "edition-text");
      details.append(
        el("strong", "", phrase(c.name)),
        el(
          "small",
          "",
          Array.from(new Set(c.routes.map((e) => phrase(e.name)))).join(" · "),
        ),
      );
      b.append(
        details,
        el("span", "country-count", String(c.routes.length) + " ↗"),
      );
      results.append(b);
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
  body.append(studies, globe, search, filters, results);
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
  const grid = el("div", "stamp-grid");
  for (const city of editions) {
    const count = stamps.filter((s) => s.city === city.id).length;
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
  body.append(grid);
}
