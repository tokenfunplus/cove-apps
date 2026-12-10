import { button, element } from "./words.js";
export function drawNetwork(host, map, lang, pick) {
  const diagram = element("div", "diagram", "");
  const rowHeights = map.routes.map((r) =>
    Math.max(78, r.stops.length * 31 + 13),
  );
  const height = rowHeights.reduce((a, b) => a + b, 0) + 18;
  diagram.style.height = height + "px";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "tracks");
  svg.setAttribute("viewBox", "0 0 1000 " + height);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  diagram.append(svg);
  function track(d, color, thick = false) {
    const p = document.createElementNS(svg.namespaceURI, "path");
    p.setAttribute("d", d);
    p.dataset.track = color;
    p.setAttribute("pathLength", "1");
    if (thick) p.style.strokeWidth = "3.5px";
    svg.append(p);
  }
  function place(node, x, y) {
    node.style.left = x / 10 + "%";
    node.style.top = (y / height) * 100 + "%";
    diagram.append(node);
  }
  const center = height / 2;
  let top = 9;
  if (map.routes.length > 4) diagram.classList.add("many");
  map.routes.forEach((route, i) => {
    const color = i,
      y = top + rowHeights[i] / 2;
    track(
      "M65 " +
        center +
        " H130 C210 " +
        center +
        " 208 " +
        y +
        " 295 " +
        y +
        " H500",
      color,
      true,
    );
    const routeBtn = button(
      route.name,
      () => pick(i, 0, "route"),
      "route-station",
    );
    routeBtn.replaceChildren(element("span", "", route.name));
    routeBtn.style.maxWidth = "31%";
    routeBtn.dataset.route = i;
    place(routeBtn, 298, y);
    route.stops.forEach((s, j) => {
      const sy = y + (j - (route.stops.length - 1) / 2) * 30;
      track(
        "M490 " + y + " C551 " + y + " 559 " + sy + " 617 " + sy + " H646",
        color,
      );
      const btn = button(s.label, () => pick(i, j, "station"), "station");
      btn.replaceChildren(element("span", "", s.label));
      btn.style.width = "35%";
      btn.dataset.point = i + "-" + j;
      btn.title = s.label;
      place(btn, 646, sy);
    });
    const mini = button(
      String(i + 1).padStart(2, "0") + " · " + route.name,
      () => pick(i, 0, "mini"),
      "mini-route",
    );
    mini.dataset.mini = i;
    mini.style.maxWidth = "35%";
    mini.style.overflow = "hidden";
    mini.style.whiteSpace = "nowrap";
    mini.style.textOverflow = "ellipsis";
    place(mini, 650, y);
    top += rowHeights[i];
  });
  const root = element("span", "root-stop", "");
  root.dataset.label = lang === "zh" ? "起点" : "Origin";
  place(root, 65, center);
  host.replaceChildren(diagram);
}
