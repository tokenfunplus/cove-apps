import { button, element, routeCode, stationCode } from "./words.js";

const namespace = "http://www.w3.org/2000/svg";

function layer(name, height, lastX) {
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("class", "tracks " + name);
  svg.setAttribute("viewBox", "0 0 1000 " + height);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  const defs = document.createElementNS(namespace, "defs");
  const gradient = document.createElementNS(namespace, "linearGradient");
  gradient.id = "active-path-" + name;
  gradient.setAttribute("gradientUnits", "userSpaceOnUse");
  gradient.setAttribute("x1", "54");
  gradient.setAttribute("x2", String(lastX));
  // Shared diagram coordinates keep the color continuous across adjoining paths.
  for (const [offset, color] of [
    [0, "coral"],
    [0.38, "orange"],
    [0.69, "orchid"],
    [1, "violet"],
  ]) {
    const stop = document.createElementNS(namespace, "stop");
    stop.setAttribute("offset", String(offset));
    stop.setAttribute("stop-color", "var(--flow-" + color + ")");
    gradient.append(stop);
  }
  defs.append(gradient);
  svg.append(defs);
  svg.style.setProperty("--active-stroke", "url(#" + gradient.id + ")");
  return svg;
}

function wire(layer, path, route, stop) {
  const line = document.createElementNS(namespace, "path");
  line.setAttribute("d", path);
  line.dataset.track = route;
  line.dataset.tone = route % 3;
  if (stop !== undefined) line.dataset.terminal = stop;
  layer.append(line);
}

function position(node, x, y, height) {
  node.style.left = x / 10 + "%";
  node.style.top = (100 * y) / height + "%";
  return node;
}

export function drawNetwork(host, map, lang, pick) {
  const diagram = element("div", "diagram", "");
  const bands = map.routes.map((r) => Math.max(94, 45 * r.stops.length + 16));
  const height = 22 + bands.reduce((sum, size) => sum + size, 0);
  const compactHeight = 16 + 32 * bands.length;
  diagram.style.setProperty("--diagram-height", height + "px");
  diagram.style.setProperty("--compact-height", compactHeight + "px");
  const wide = layer("wide", height, 605);
  const compact = layer("compact", compactHeight, 320);
  diagram.append(wide, compact);
  const center = height / 2;
  let top = 11;
  map.routes.forEach((branch, i) => {
    const y = top + bands[i] / 2;
    const cy = 24 + i * 32;
    wire(wide, `M54 ${center} H100 C160 ${center} 162 ${y} 236 ${y} H495`, i);
    wire(
      compact,
      `M54 ${compactHeight / 2} H97 C175 ${compactHeight / 2} 177 ${cy} 263 ${cy} H320`,
      i,
    );
    const toggle = button(
      branch.name,
      () => pick(i, 0, "route"),
      "route-station",
    );
    toggle.replaceChildren(
      element("small", "route-id", routeCode(i)),
      element("span", "branch-name", branch.name),
    );
    toggle.title = branch.name;
    toggle.dataset.route = i;
    toggle.dataset.tone = i % 3;
    diagram.append(position(toggle, 236, y, height));
    branch.stops.forEach((s, j) => {
      const sy = y + (j - (branch.stops.length - 1) / 2) * 45;
      wire(wide, `M490 ${y} H512 C550 ${y} 550 ${sy} 590 ${sy} H605`, i, j);
      const point = button(s.label, () => pick(i, j, "station"), "station");
      point.replaceChildren(
        element("small", "terminal-id", stationCode(i, j)),
        element("span", "point-name", s.label),
      );
      point.dataset.tone = i % 3;
      point.dataset.point = i + "-" + j;
      point.title = s.label;
      diagram.append(position(point, 605, sy, height));
    });
    const mini = button(branch.name, () => pick(i, 0, "mini"), "mini-route");
    mini.replaceChildren(
      element("small", "route-id", routeCode(i)),
      element("span", "branch-name", branch.name),
    );
    mini.dataset.mini = i;
    mini.dataset.tone = i % 3;
    mini.title = branch.name;
    diagram.append(position(mini, 320, cy, compactHeight));
    top += bands[i];
  });
  const root = element("span", "root-stop", "");
  root.dataset.label = lang === "zh" ? "原文" : "Source";
  diagram.append(position(root, 54, center, height));
  host.replaceChildren(diagram);
}
