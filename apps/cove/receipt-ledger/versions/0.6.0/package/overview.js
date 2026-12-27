import { displayTotal } from "./ledger.js";
import { element } from "./kit.js";

const styles = [
  ["grocer|market|food", "M3 10h18l-2 10H5ZM7 10l3-6m7 6-3-6M10 14v2m4-2v2"],
  ["din|coffee|caf|restaurant", "M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6Zm13 1h1a3 3 0 0 1 0 6h-1M7 3v2m4-2v2"],
  ["travel|transport|rail|taxi", "M5 6q0-3 3-3h8q3 0 3 3v9q0 3-3 3H8q-3 0-3-3ZM5 11h14M9 14h.2m5.6 0h.2M6 21l3-3m9 3-3-3"],
  ["book|edu", "M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14"],
  ["suppl|work|service", "M3 8h18v12H3ZM8 8V4h8v4M3 12q9 5 18 0m-9 1v3"],
];
const categoryIndex = label => styles.findIndex(([rule]) => new RegExp(rule,"i").test(label));
export function badge(category) {
  const index = categoryIndex(category);
  const icon = element("i");
  icon.setAttribute("aria-hidden","true");
  icon.dataset.icon = index;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  const path = document.createElementNS(svg.namespaceURI,"path");
  svg.setAttribute("viewBox","0 0 24 24");
  path.setAttribute("d",styles[index]?.[1] ?? "M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6m-6 5h4");
  svg.append(path);
  icon.append(svg);
  return icon;
}

export function renderOverview(count, groups, paid, unit) {
  const section = document.getElementById("overview");
  section.hidden = !count;
  if (!count) return;
  const legend = document.getElementById("legend"), ring = document.getElementById("ring");
  const total = BigInt(unit ? paid : count);
  const slices = groups.slice(0,4).map(item => ({label:item.label,n:BigInt(unit ? item.units : item.n)}));
  const remaining = total - slices.reduce((sum,item) => sum + item.n,0n);
  if (remaining > 0n) {
    const fifth = groups[4];
    const label = fifth && BigInt(unit ? fifth.units : fifth.n) === remaining ? fifth.label : "Other categories";
    slices.push({label,n:remaining});
  }
  const stops = [];
  // Prefer the same hue as the corresponding receipt icon.
  const colors = new Set([0,1,2,3,4]);
  const chosen = slices.map(({label}) => {
    const key = categoryIndex(label);
    return colors.delete(key) ? key : null;
  });
  let used = 0;
  legend.replaceChildren(...slices.map(({label,n},i) => {
    const line = element("div");
    const dot = element("i");
    const key = chosen[i] ?? colors.values().next().value;
    colors.delete(key);
    const color = "var(--c" + key + ")";
    dot.style.background = color;
    const name = element("span",label);
    name.title = label;
    line.append(dot,name,element("b",unit ? displayTotal(n) : n));
    const start = used;
    used += Number(n) * 360 / Number(total);
    const gap = slices.length > 1 ? Math.min(2.5,(used-start)/4) : 0;
    stops.push(color + " " + start + "deg " + (used-gap) + "deg", "transparent " + (used-gap) + "deg " + used + "deg");
    return line;
  }));
  ring.style.setProperty("--arc",total ? "conic-gradient(" + stops.join(",") + ")" : "#ffffff20");
  if (!total) legend.textContent = "No purchases";
  if (unit) {
    const percent = total ? Math.round(Number(slices[0].n) * 100 / Number(total)) : 0;
    ring.replaceChildren(element("b",percent+"%"),element("span",total ? slices[0].label : "Spent"));
    return;
  }
  ring.replaceChildren(element("b",count),element("span",count===1 ? "receipt" : "receipts"));
}
