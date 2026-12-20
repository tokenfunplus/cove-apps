import { subgroups } from "./maps.js";

const palette = ["#a34759", "#93511f", "#635097"];

function textLines(ctx, text, width) {
  const lines = [];
  let line = "";
  for (const char of text.trim().replace(/\s+/g, " ")) {
    if (line && ctx.measureText(line + char).width > width) {
      lines.push(line);
      line = char.trimStart();
    } else line += char;
  }
  if (line) lines.push(line);
  return lines;
}

export async function mapPNG(map, selected) {
  const routes = selected == null ? map.routes : [map.routes[selected]];
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const width = 1180;
  const margin = 44;
  const font = (size, weight = "500") => weight + " " + size + "px system-ui, sans-serif";
  ctx.font = font(20, "650");
  const titleLines = textLines(ctx, map.title, width - 2 * margin);
  const header = margin + 30 * titleLines.length + 18;
  let cursor = header;
  const nodes = [];
  const branches = [];
  const links = [];
  function card(x, top, w, label, depth, color) {
    ctx.font = font(depth === 1 ? 18 : 16, depth === 1 ? "650" : "500");
    const lines = textLines(ctx, label, w - 26);
    const height = Math.max(38, lines.length * 23 + 16);
    const node = {x, top, w, height, lines, depth, color};
    nodes.push(node);
    return node;
  }
  for (const [index, branch] of routes.entries()) {
    const color = palette[index % palette.length], top = cursor;
    for (const group of subgroups(branch.stops)) {
      const anchor = cursor;
      const leaves = [];
      for (const {stop} of group.entries) {
        const node = card(group.name ? 744 : 638, cursor, group.name ? 392 : 498, stop.label, 3, color);
        leaves.push(node);
        cursor += node.height + 12;
      }
      if (group.name) {
        const node = card(498, anchor, 215, group.name, 2, color);
        for (const leaf of leaves) links.push([node, leaf]);
        branches.push(node);
        cursor = Math.max(cursor, anchor + node.height + 12);
      } else branches.push(...leaves);
    }
    const main = card(264, top, 195, branch.name, 1, color);
    for (const child of branches.splice(0)) links.push([main, child]);
    cursor = Math.max(cursor, top + main.height) + 22;
    links.push([null, main]);
  }
  const height = cursor + margin;
  const scale = Math.min(2, Math.sqrt(15_900_000 / (width * height)), 12500 / height);
  if (scale < .65) throw Error("Export a branch of this map instead.");
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#fcfaf7";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#272631";
  ctx.font = font(20, "650");
  for (const [i, line] of titleLines.entries()) ctx.fillText(line, margin, margin + i * 30);
  ctx.lineWidth = 1.7;
  for (const [from, to] of links) {
    const x = from ? from.x + from.w : margin + 30, y = from ? from.top + from.height / 2 : header + 18;
    const endY = to.top + to.height / 2, center = (x + to.x) / 2;
    ctx.strokeStyle = to.color;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.bezierCurveTo(center, y, center, endY, to.x, endY);
    ctx.stroke();
  }
  ctx.fillStyle = "#3c3142";
  ctx.beginPath(); ctx.arc(margin + 30, header + 18, 8, 0, Math.PI * 2); ctx.fill();
  for (const box of nodes) {
    ctx.fillStyle = box.depth === 1 ? box.color : "#fffefd";
    ctx.strokeStyle = box.color;
    ctx.beginPath(); ctx.roundRect(box.x, box.top, box.w, box.height, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = box.depth === 1 ? "#ffffff" : "#272631";
    ctx.font = font(box.depth === 1 ? 18 : 16, box.depth === 1 ? "650" : "500");
    for (const [i, line] of box.lines.entries()) ctx.fillText(line, box.x + 13, box.top + 25 + i * 23);
  }
  return canvas.toDataURL("image/png").split(",")[1];
}
