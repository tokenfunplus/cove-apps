import { t, btn, esc, icon, pressed, sideName } from "./ui.js";
export function findRows(v, term, scope, single = false) {
  const q = term.trim(),
    numbers = scope === "line";
  if (!q) return [];
  // A dense log line can contain hundreds of thousands of matches. Store
  // only their offsets and materialize the eight visible results on demand.
  const rows = [];
  let index = 0,
    count = 0;
  const pattern =
    numbers || q.length > 4096
      ? null
      : new RegExp(q.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"), "giu");
  for (const block of v.diff.blocks) {
    const length = Math.max(block.left.length, block.right.length);
    if (scope === "changes" && block.id === undefined) {
      index += length;
      continue;
    }
    for (let k = 0; k < length; k++, index++) {
      // Unified rows display the revised copy of unchanged text. Prefer that
      // side, while retaining matches found only in an ignored original.
      const revisedFirst = numbers || (single && block.id === undefined);
      for (const side of revisedFirst ? [1, 0] : [0, 1]) {
        const s = (side ? block.right : block.left)[k];
        if (s === undefined) continue;
        const number = (side ? block.j : block.i) + k + 1;
        const offsets = [];
        if (numbers) {
          if (String(number) === q) offsets.push(0);
        } else if (!pattern) {
          // Large pasted literals can exceed the engine's pattern limit.
          const value = s.toLowerCase(),
            term = q.toLowerCase();
          for (
            let i = value.indexOf(term);
            i >= 0;
            i = value.indexOf(term, i + term.length)
          )
            offsets.push(i);
        } else {
          let match;
          while ((match = pattern.exec(s)) !== null) offsets.push(match.index);
        }
        if (!offsets.length) continue;
        rows.push({
          start: count,
          offsets,
          index,
          id: block.id,
          k,
          number,
          side,
          text: s,
        });
        count += offsets.length;
        if (!numbers && block.id === undefined) break;
      }
    }
  }
  function at(i) {
    let lo = 0,
      hi = rows.length;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >>> 1;
      if (rows[mid].start > i) hi = mid;
      else lo = mid;
    }
    const { start, offsets, ...row } = rows[lo];
    return { ...row, hit: offsets[i - start], multiple: offsets.length > 1 };
  }
  return { length: count, at };
}
export function searchControls(scope) {
  return (
    '<div class="strip findMode">' +
    [
      ["all", t("All lines", "全文")],
      ["changes", t("Changes", "改动")],
      ["line", t("Line no.", "行号")],
    ]
      .map(([key, label]) =>
        btn("scope-" + key, null, label, "", pressed(key === scope)),
      )
      .join("") +
    '</div><label class="finder">' +
    icon("search") +
    '<input type="search" autocomplete="off" id="findText" aria-label="' +
    t("Find", "搜索") +
    '" placeholder="' +
    (scope === "line"
      ? t("Enter a line number", "输入行号")
      : t("Find in both versions", "搜索两版内容")) +
    '"></label><div id="hits"></div>'
  );
}
export function results(hits, query, selected) {
  if (!query.trim())
    return (
      "<p>" +
      t(
        "Use ↑ ↓ to choose a match and Enter to jump.",
        "用 ↑ ↓ 选择结果，按回车定位。",
      ) +
      "</p>"
    );
  if (!hits.length) return "<p>" + t("No matches", "没有匹配项") + "</p>";
  const start = Math.max(0, Math.min(selected - 3, hits.length - 8));
  return (
    '<p aria-live="polite">' +
    (selected + 1) +
    " / " +
    hits.length +
    "</p>" +
    Array.from({ length: Math.min(8, hits.length - start) }, (_, i) =>
      hits.at(start + i),
    )
      .map(({ text, hit, number, side }, i) => {
        const end = hit + Math.min(70, query.trim().length);
        return (
          '<button type="button" class="hit" data-act="hit-' +
          (start + i) +
          '" ' +
          pressed(start + i === selected) +
          "><small>" +
          sideName(side) +
          " · " +
          number +
          "</small><span>" +
          esc(text.slice(Math.max(0, hit - 18), hit)) +
          "<mark>" +
          esc(text.slice(hit, end)) +
          "</mark>" +
          esc(text.slice(end, end + 88)) +
          "</span></button>"
        );
      })
      .join("")
  );
}
// Use the actual wrapping width, including tabs and wide characters.
export function follow(el, start, end) {
  if (start === undefined) return;
  el.setSelectionRange(start, end);
  const mirror = document.createElement("div");
  const style = getComputedStyle(el);
  mirror.style.cssText =
    "position:fixed;visibility:hidden;top:0;left:0;overflow-wrap:anywhere;white-space:pre-wrap";
  for (const k of [
    "font",
    "lineHeight",
    "letterSpacing",
    "padding",
    "tabSize",
    "wordBreak",
  ])
    mirror.style[k] = style[k];
  mirror.style.width = el.clientWidth + "px";
  mirror.textContent = el.value.slice(0, start) + "\u200b";
  document.body.append(mirror);
  const y = mirror.offsetHeight;
  mirror.remove();
  el.scrollTop = Math.max(0, y - el.clientHeight / 2);
}

// Work with text offsets, including highlighted words split across markup.
// The whole visual row can be thousands of pixels taller than the viewport.
export function revealMatch(row, hit, query, spaces) {
  const scroller = row.closest(".lines");
  const code = row.children[hit.side]?.querySelector("code");
  if (!scroller || !code) return;
  const offset = (n) => {
    const text = hit.text.slice(0, n);
    return spaces ? text.replaceAll("\t", "→   ").length : text.length;
  };
  const start = offset(hit.hit),
    end = offset(hit.hit + query.trim().length);
  const nodes = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let length = 0,
    found = false;
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    const last = length + node.length;
    if (!found && start < last) {
      range.setStart(node, start - length);
      found = true;
    }
    if (found && end <= last) {
      range.setEnd(node, end - length);
      const rect = range.getClientRects()[0];
      if (!rect) return;
      const box = scroller.getBoundingClientRect();
      scroller.scrollTop += rect.top - box.top - (box.height - rect.height) / 2;
      if (CSS.highlights && window.Highlight)
        CSS.highlights.set("diff-hit", new Highlight(range));
      return;
    }
    length = last;
  }
}
