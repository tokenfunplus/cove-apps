import { button, element } from "./words.js";

const svgNS = "http://www.w3.org/2000/svg";
const clamp = (n, min, max) => Math.min(Math.max(min, n), Math.max(min, max));
const byId = (id) =>
  Array.from(document.querySelectorAll("#network .bl-idea")).find((el) => el.dataset.uid === id);
const box = (cls) => element("div", cls, "");

export function clearCitations() {
  for (const el of document.querySelectorAll(".ai-evidence")) el.classList.remove("ai-evidence");
}
export function markCitations(rows) {
  clearCitations();
  for (const row of rows) byId(row.idea.uid)?.classList.add("ai-evidence");
}

// The preview belongs to the viewport, not the map model or the export.
// Only the accepted candidate enters the undo stack.
export function showGhosts({ target, items, get, accept, w, notify, reveal, onClose }) {
  const canvas = document.getElementById("network"),
    board = canvas.closest(".board");
  const layer = box("ai-overlay"),
    stack = box("ai-stack"),
    head = box("ai-caption");
  layer.id = "aiSuggestions";
  layer.setAttribute("role", "region");
  layer.setAttribute("aria-label", w("Review suggested children", "\u6838\u5bf9\u5efa\u8bae\u7684\u5b50\u8282\u70b9"));
  const wires = document.createElementNS(svgNS, "svg");
  wires.setAttribute("aria-hidden", "true");
  const anchor = button(target.label, recenter, "ai-parent");
  anchor.title = w("Locate selected idea", "\u5b9a\u4f4d\u9009\u4e2d\u8282\u70b9");
  const msg = element("span", "ai-count", "");
  const dismiss = button("×", () => close(), "ai-dismiss");
  dismiss.setAttribute("aria-label", w("Close suggestions", "\u5173\u95ed\u5168\u90e8\u5efa\u8bae"));
  const previous = button("‹", () => turn(-1), "ai-step"),
    next = button("›", () => turn(1), "ai-step");
  previous.setAttribute("aria-label", w("Previous suggestion", "\u4e0a\u4e00\u6761\u5efa\u8bae"));
  next.setAttribute("aria-label", w("Next suggestion", "\u4e0b\u4e00\u6761\u5efa\u8bae"));
  head.append(anchor, previous, msg, next, dismiss);
  const group = box("ai-proposals"),
    summary = box("ai-preview-detail");
  summary.setAttribute("role", "status");
  stack.append(head, group, summary);
  layer.append(wires, stack);
  board.append(layer);
  let paged = false,
    page = 0,
    running = true,
    written = get().map,
    mutating = false,
    frame,
    until = 0;
  function recenter() {
    const node = byId(target.uid);
    if (node) node.querySelector(".bl-label")?.click();
    reveal();
    track();
  }
  function current() {
    const { map, frozen } = get();
    return running && !frozen && map === written && !canvas.hidden;
  }
  function layout() {
    if (!running) return;
    if (!current()) {
      close();
      return;
    }
    const rect = canvas.getBoundingClientRect(),
      bounds = board.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const root = byId(target.uid);
    layer.style.left = rect.left - bounds.left - board.clientLeft + "px";
    layer.style.top = rect.top - bounds.top - board.clientTop + "px";
    layer.style.width = rect.width + "px";
    layer.style.height = rect.height + "px";
    const box = root?.getBoundingClientRect();
    const left = box ? box.left - rect.left : 0,
      right = box ? box.right - rect.left : 0;
    const y = box ? box.top + box.height / 2 - rect.top : 0;
    const pinned = box && right > 0 && left < rect.width && y > 0 && y < rect.height;
    const roomRight = rect.width - right,
      roomLeft = left;
    const side = roomRight >= roomLeft ? 1 : -1;
    const compact = !pinned || Math.max(roomRight, roomLeft) < 295;
    layer.classList.toggle("ai-compact", compact);
    const width = Math.min(
      rect.width - 16,
      compact ? 346 : Math.min(325, Math.max(roomRight, roomLeft) - 34),
    );
    stack.style.width = width + "px";
    const above = y > rect.height / 2;
    const freeHeight =
      compact && pinned ? (above ? y : rect.height - y) - box.height / 2 - 24 : rect.height - 20;
    const single = compact && freeHeight < 240;
    if (single !== paged) {
      paged = single;
      turn(0);
    }
    stack.style.maxHeight = Math.min(rect.height - 16, Math.max(freeHeight, paged ? 157 : 128)) + "px";
    const h = stack.offsetHeight;
    const x = compact
      ? (rect.width - width) / 2
      : clamp(side > 0 ? right + 45 : left - width - 45, 8, rect.width - width - 8);
    const top = compact ? (above ? 8 : rect.height - h - 8) : clamp(y - h / 2, 8, rect.height - h - 8);
    stack.style.left = x + "px";
    stack.style.top = top + "px";
    wires.replaceChildren();
    if (!pinned) return;
    const startX = compact ? (left + right) / 2 : side > 0 ? right : left;
    const startY = compact ? y + ((above ? -1 : 1) * box.height) / 2 : y;
    const endX = compact ? x + width / 2 : side > 0 ? x : x + width;
    const groupBox = group.getBoundingClientRect();
    for (const card of compact ? [stack] : group.children) {
      const bounds = card.getBoundingClientRect();
      const center = bounds.top + bounds.height / 2;
      if (!compact && (center < groupBox.top || center > groupBox.bottom)) continue;
      const endY = compact ? (above ? top + h : top) : center - rect.top;
      const mid = (startX + endX) / 2;
      const line = document.createElementNS(svgNS, "path");
      line.setAttribute("d", ["M", startX, startY, "C", mid, startY, mid, endY, endX, endY].join(" "));
      wires.append(line);
    }
  }
  function tick() {
    frame = undefined;
    layout();
    if (running && performance.now() < until) frame = requestAnimationFrame(tick);
  }
  function track() {
    if (!running) return;
    until = performance.now() + 325;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(track),
    changes = new MutationObserver(track);
  observer.observe(canvas);
  observer.observe(stack);
  changes.observe(canvas, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["style", "hidden"],
  });
  group.addEventListener("scroll", track, { passive: true });
  function close() {
    if (!running) return;
    running = false;
    if (frame) cancelAnimationFrame(frame);
    observer.disconnect();
    changes.disconnect();
    layer.remove();
    onClose();
  }
  function hint(item) {
    const refs = item.refs.map((r) => r.idea.label).join(" · ");
    summary.textContent = item.ai
      ? [item.note, refs && w("Based on ", "\u53c2\u8003 ") + refs].filter(Boolean).join(" · ")
      : w("Edit a suggestion, then select ✓.", "\u7f16\u8f91\u5efa\u8bae\uff0c\u70b9\u51fb ✓ \u6dfb\u52a0\u3002");
    summary.title = summary.textContent;
  }
  function turn(step) {
    const count = group.childElementCount;
    if (!count) {
      close();
      return;
    }
    page = (Math.min(page, count - 1) + step + count) % count;
    previous.hidden = next.hidden = !paged || count < 2;
    msg.textContent =
      (items[0].ai ? "✦ AI" : "✦ " + w("Ideas", "\u542f\u53d1")) +
      " · " +
      (paged ? page + 1 + " / " : "") +
      count;
    for (const [i, child] of [...group.children].entries()) child.hidden = paged && page !== i;
    group.children[page].dispatchEvent(new Event("pointerenter"));
    track();
  }
  for (const item of items.slice(0, 5)) {
    const card = box("ai-ghost");
    const name = element("input", "", "");
    name.value = item.label;
    name.maxLength = 80;
    name.setAttribute("aria-label", w("Edit suggestion", "\u7f16\u8f91\u5efa\u8bae"));
    const skip = button(
      "×",
      () => {
        card.remove();
        turn(0);
      },
      "ai-skip",
    );
    skip.setAttribute("aria-label", w("Dismiss suggestion", "\u5ffd\u7565\u5efa\u8bae"));
    const add = button(
      "✓",
      () => {
        if (!current()) {
          close();
          return;
        }
        if (mutating || !name.value.trim()) {
          name.focus();
          return;
        }
        mutating = true;
        try {
          accept({ ...item, label: name.value.trim() });
          written = get().map;
          card.remove();
          turn(0);
          if (!running) reveal();
          else notify(w("Added. Undo to remove the last change.", "\u5df2\u6dfb\u52a0\uff0c\u53ef\u64a4\u9500\u4e0a\u4e00\u6b65\u3002"));
        } catch (e) {
          summary.textContent = e.message;
        } finally {
          mutating = false;
        }
      },
      "assistant-accept",
    );
    add.setAttribute("aria-label", w("Add to map", "\u52a0\u5165\u5bfc\u56fe"));
    for (const el of [skip, add, name]) el.title = el.getAttribute("aria-label");
    name.oninput = () => {
      add.disabled = !name.value.trim();
    };
    name.onkeydown = (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter") {
        e.preventDefault();
        add.click();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        name.value = item.label;
        name.oninput();
        name.blur();
      }
    };
    card.onpointerenter = card.onfocusin = () => hint(item);
    card.append(name, add, skip);
    group.append(card);
  }
  turn(0);
  layout();
  return {
    close,
    sync() {
      if (!mutating && !current()) close();
      else track();
    },
  };
}
