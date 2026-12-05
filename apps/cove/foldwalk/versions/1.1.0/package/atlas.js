import { tr } from "./i18n.js";
import { cities, regions, phrase, artwork } from "./cities.js";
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
function cityTile(city, choose, small = false) {
  const b = control(
    "",
    () => choose(city),
    small ? "edition-tab" : "edition-card",
  );
  b.append(plate(city));
  const text = el("span", "edition-text");
  text.append(
    el("strong", "", phrase(city.name)),
    el("small", "", phrase(city.country)),
  );
  b.append(text);
  return b;
}
export function shelf(node, city, choose, index) {
  node.replaceChildren();
  const start = Math.max(0, cities.indexOf(city));
  for (let j = 1; j <= 3; j++)
    node.append(cityTile(cities[(start + j) % cities.length], choose, true));
  node.append(
    control(tr("All 12 cities ↗", "全部 12 座城市 ↗"), index, "all-cities"),
  );
}
export function showIndex(body, selected, choose) {
  const globe = el("div", "world-map");
  const search = el("input", "atlas-search");
  search.type = "search";
  search.placeholder = tr("Find a city or country", "搜索城市或国家");
  search.setAttribute("aria-label", search.placeholder);
  const filters = el("div", "region-tabs"),
    results = el("div", "city-grid");
  let region = "all";
  function matches(city) {
    const needle = search.value.trim().toLocaleLowerCase();
    return (
      (region === "all" || region === city.region) &&
      [...city.name, ...city.country, city.code].some((s) =>
        s.toLocaleLowerCase().includes(needle),
      )
    );
  }
  function list() {
    const visible = cities.filter(matches);
    results.replaceChildren(...visible.map((c) => cityTile(c, choose)));
    if (!visible.length)
      results.append(
        el("p", "empty", tr("No matching city.", "没有找到匹配的城市。")),
      );
    for (const b of filters.children)
      b.setAttribute("aria-pressed", String(b.dataset.region === region));
    for (const dot of globe.children)
      dot.hidden = !visible.some((c) => c.id === dot.dataset.city);
  }
  for (const city of cities) {
    const b = control("", () => choose(city), "world-dot");
    b.dataset.city = city.id;
    b.style.left = ((city.coord[0] + 180) / 360) * 100 + "%";
    b.style.top = ((80 - city.coord[1]) / 140) * 100 + "%";
    b.setAttribute("aria-label", phrase(city.name));
    b.title = phrase(city.name);
    if (selected?.id === city.id) b.classList.add("here");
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
  body.append(globe, search, filters, results);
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
export function passportView(body, stamps, choose) {
  const collected = stamps.length;
  body.append(
    el(
      "p",
      "passport-count",
      tr(
        collected + " of 48 place stamps",
        "已收集 " + collected + " / 48 枚地点印章",
      ),
    ),
  );
  const grid = el("div", "stamp-grid");
  for (const city of cities) {
    const count = stamps.filter((s) => s.city === city.id).length;
    const b = control(
      "",
      () => choose(city),
      "stamp-cell" + (count ? " inked" : ""),
    );
    b.setAttribute(
      "aria-label",
      phrase(city.name) + " " + count + " / " + city.stops.length,
    );
    b.append(stampSeal(city, count, city.stops.length));
    grid.append(b);
  }
  body.append(grid);
}
