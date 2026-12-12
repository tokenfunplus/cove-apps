import { subgroups } from "./maps.js";
import { button, element, routeCode, stationCode } from "./words.js";

const namespace = "http://www.w3.org/2000/svg";

function layer(name, height, lastX, startX = 54) {
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("class", "tracks " + name);
  svg.setAttribute("viewBox", "0 0 1000 " + height);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  const defs = document.createElementNS(namespace, "defs");
  const gradient = document.createElementNS(namespace, "linearGradient");
  gradient.id = "active-path-" + name;
  gradient.setAttribute("gradientUnits", "userSpaceOnUse");
  gradient.setAttribute("x1", String(startX));
  gradient.setAttribute("spreadMethod", "reflect");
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

function wire(layer, path, route, stop, subtopic) {
  const line = document.createElementNS(namespace, "path");
  line.setAttribute("d", path);
  line.dataset.track = route;
  line.dataset.tone = route % 3;
  if (stop !== undefined) line.dataset.terminal = stop;
  if (subtopic) line.dataset.subtopic = subtopic;
  layer.append(line);
}

function position(node, x, y, height) {
  node.style.left = x / 10 + "%";
  node.style.top = (100 * y) / height + "%";
  return node;
}

export function drawNetwork(host, map, lang, pick) {
  const diagram = element("div", "diagram", "");
  const ideaCount = map.routes.reduce(
    (sum, route) => sum + route.stops.length,
    0,
  );
  const nested = map.routes.some((branch) =>
    branch.stops.some((stop) => stop.subtopic),
  );
  diagram.classList.toggle("nested", nested);
  const bilateral =
    map.routes.length > 1 &&
    (nested || ideaCount > 18 || map.routes.length > 6);
  diagram.classList.toggle("bilateral", bilateral);
  const spacing = bilateral ? 39 : 45;
  const groupGap = nested ? 10 : 0;
  const branchGroups = map.routes.map((branch) => subgroups(branch.stops));
  const bands = map.routes.map((branch, i) =>
    Math.max(
      bilateral ? 60 : 94,
      spacing * branch.stops.length +
        16 +
        groupGap * (branchGroups[i].length - 1),
    ),
  );
  const total = bands.reduce((sum, band) => sum + band, 0);
  // Keep consecutive branch numbers together and balance the two column heights.
  let split = 0,
    leftHeight = 0;
  if (bilateral) {
    do {
      leftHeight += bands[split++];
    } while (
      split < bands.length - 1 &&
      Math.abs(total / 2 - leftHeight - bands[split]) <
        Math.abs(total / 2 - leftHeight)
    );
  }
  const columnHeight = Math.max(leftHeight, total - leftHeight);
  const height = 22 + columnHeight;
  const compactHeight = 16 + 32 * bands.length;
  diagram.style.setProperty("--diagram-height", height + "px");
  diagram.style.setProperty("--compact-height", compactHeight + "px");
  const origin = bilateral ? 500 : 54,
    leaf = nested ? (bilateral ? 847 : 766) : bilateral ? 764 : 605,
    fork = bilateral ? 568 : 236,
    subfork = bilateral ? 721 : 537;
  const mainEnd = nested ? (bilateral ? 680 : 431) : bilateral ? 701 : 490;
  const subEnd = bilateral ? 814 : 687;
  const wide = layer("wide", height, leaf, origin);
  const compact = layer("compact", compactHeight, 320);
  diagram.append(wide, compact);
  const center = height / 2;
  let top = bilateral ? (height - leftHeight) / 2 : 11;
  map.routes.forEach((branch, i) => {
    const left = bilateral && i < split;
    if (bilateral && i === split) top = (height - total + leftHeight) / 2;
    const x = (value) => (left ? 1000 - value : value);
    const y = top + bands[i] / 2;
    const cy = 24 + i * 32;
    if (bilateral) {
      wire(
        wide,
        `M500 ${center} C${x(530)} ${center} ${x(530)} ${y} ${x(fork)} ${y} H${x(mainEnd)}`,
        i,
      );
    } else {
      wire(
        wide,
        `M54 ${center} H100 C160 ${center} 162 ${y} 236 ${y} H${mainEnd}`,
        i,
      );
    }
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
    toggle.classList.toggle("on-left", left);
    diagram.append(position(toggle, x(fork), y, height));
    let cursor =
      y -
      (spacing * branch.stops.length +
        groupGap * (branchGroups[i].length - 1)) /
        2;
    for (const group of branchGroups[i]) {
      const gy = cursor + (spacing * group.entries.length) / 2;
      if (group.name) {
        const mid = (mainEnd + subfork) / 2;
        wire(
          wide,
          `M${x(mainEnd)} ${y} C${x(mid)} ${y} ${x(mid)} ${gy} ${x(subfork)} ${gy} H${x(subEnd)}`,
          i,
          undefined,
          group.name,
        );
        const sub = button(
          group.name,
          () => pick(i, group.entries[0].index, "subtopic"),
          "sub-station",
        );
        sub.dataset.subnode = i;
        sub.dataset.subtopic = group.name;
        sub.dataset.tone = i % 3;
        sub.dataset.first = group.entries[0].index;
        sub.title = group.name;
        sub.classList.toggle("on-left", left);
        diagram.append(position(sub, x(subfork), gy, height));
      }
      const start = group.name ? subEnd : mainEnd;
      const edgeY = group.name ? gy : y;
      const mid = (start + leaf) / 2;
      for (const { stop: idea, index: j } of group.entries) {
        const sy = cursor + spacing / 2;
        cursor += spacing;
        wire(
          wide,
          `M${x(start)} ${edgeY} C${x(mid)} ${edgeY} ${x(mid)} ${sy} ${x(leaf)} ${sy}`,
          i,
          j,
        );
        const point = button(
          idea.label,
          () => pick(i, j, "station"),
          "station",
        );
        point.replaceChildren(
          element("small", "terminal-id", stationCode(i, j)),
          element("span", "point-name", idea.label),
        );
        point.dataset.tone = i % 3;
        point.dataset.point = i + "-" + j;
        point.title = idea.label;
        point.classList.toggle("on-left", left);
        diagram.append(position(point, x(leaf), sy, height));
      }
      cursor += groupGap;
    }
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
  if (nested) {
    root.title = map.title;
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", map.title);
  }
  diagram.append(position(root, origin, center, height));
  host.replaceChildren(diagram);
}
