"use strict";
const Editor = (() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function number(el, value) {
    if (el.textContent === value) return;
    if (el.textContent && value && !motion.matches) {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 0.72, transform: "translateY(1px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 150, easing: "ease-out" },
      );
    }
    el.textContent = value;
  }
  const key = (s) => s.toLowerCase().trim().replace(/ +/g, " ");
  function candidates(rows, index, prefix) {
    if (/^\s*[#\uFF03]/.test(prefix)) return [];
    const typed = prefix
      .split(/[=+*/,(^<>×÷−\uFF1D-]/)
      .pop()
      .trimStart();
    const q = key(typed);
    if (!q) return [];
    return rows
      .slice(0, index)
      .filter((r) => r.name && key(r.name).startsWith(q) && key(r.name) !== q)
      .slice(0, 5)
      .map((r) => ({ ...r, start: prefix.length - typed.length }));
  }
  let current = [],
    active = 0,
    owner = null;
  function hide() {
    $("#completions")?.remove();
    owner?.removeAttribute("aria-activedescendant");
    owner?.removeAttribute("aria-controls");
    current = [];
    owner = null;
  }
  function position() {
    const list = $("#completions");
    if (!list || !owner?.isConnected) return;
    const box = owner.getBoundingClientRect();
    const below = innerHeight - box.bottom,
      above = box.top;
    list.style.maxHeight = Math.max(40, Math.max(above, below) - 14) + "px";
    list.style.left =
      Math.max(6, Math.min(innerWidth - list.offsetWidth - 6, box.left)) + "px";
    list.style.top =
      (below >= list.offsetHeight + 6 || below >= above
        ? box.bottom + 4
        : box.top - list.offsetHeight - 4) + "px";
  }
  function mark() {
    const list = $("#completions");
    Array.from(list.children).forEach((el, i) =>
      el.setAttribute("aria-selected", String(active === i)),
    );
    owner.setAttribute("aria-activedescendant", list.children[active].id);
    list.children[active].scrollIntoView({ block: "nearest" });
  }
  function accept(i) {
    const input = owner,
      { start, name } = current[i];
    if (input.value.length + name.length - (input.selectionEnd - start) > 160) {
      hide();
      return notice("Line too long");
    }
    hide();
    input.setRangeText(name, start, input.selectionEnd, "end");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    hide();
  }
  function refs(i, rows) {
    document.querySelectorAll(".line").forEach((line, j) => {
      line.classList.toggle(
        "referenced",
        Boolean(rows[i]?.refs?.includes(key(rows[j]?.name || ""))),
      );
    });
  }
  function suggest(input, i, rows) {
    hide();
    if (
      document.activeElement !== input ||
      input.selectionStart !== input.selectionEnd ||
      input.selectionEnd !== input.value.length
    )
      return;
    current = candidates(rows, i, input.value);
    if (!current.length) return;
    owner = input;
    active = 0;
    const list = document.createElement("div");
    list.id = "completions";
    list.role = "listbox";
    list.innerHTML = current
      .map(
        (r, k) =>
          '<div role="option" id="completion-' +
          k +
          '"><span>' +
          esc(r.name) +
          "</span><small>" +
          esc(r.display) +
          "</small></div>",
      )
      .join("");
    [...list.children].forEach(
      (el, k) =>
        (el.onpointerdown = (e) => {
          e.preventDefault();
          accept(k);
        }),
    );
    document.body.append(list);
    input.setAttribute("aria-controls", list.id);
    position();
    mark();
  }
  function bind(input, i) {
    input.setAttribute("aria-autocomplete", "list");
    input.onfocus = () => refs(i, CalcaMath.run(lines()));
    input.onblur = () => {
      hide();
      refs(-1, []);
    };
    input.onpointerdown = hide;
    input.oncompositionend = () => suggest(input, i, CalcaMath.run(lines()));
  }
  function keydown(e) {
    if (!current.length) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      active =
        (current.length + active + (e.key === "ArrowDown" ? 1 : -1)) %
        current.length;
      mark();
    } else if ((e.key === "Tab" && !e.shiftKey) || e.key === "Enter")
      accept(active);
    else if (e.key === "Escape") hide();
    else {
      hide();
      return false;
    }
    e.preventDefault();
    return true;
  }
  function update(rows) {
    const valid = rows.every((r) => !r.error);
    const last = result(rows);
    const total = $("#dock");
    total.hidden = !last || !valid;
    if (!total.hidden) {
      total.querySelector("span").textContent = last.name || t("Result");
      number(total.querySelector("strong"), last.display);
      total.classList.toggle("lengthy", last.display.length > 17);
    }
    $("#starter").hidden = !!lines().some((v) => v.trim());
    const focused = document.activeElement.closest(".line");
    if (focused)
      refs([...document.querySelectorAll(".line")].indexOf(focused), rows);
  }
  const seeds = [
    ["20% off $85"],
    ["2 h + 45 min to min"],
    ["Hours = 6", "Rate = $85", "Quote = Hours × Rate"],
  ];
  function starter() {
    return (
      '<section id="starter" hidden><h3>' +
      t("Start with a calculation") +
      "</h3><p>" +
      t("Write one expression per line or try an example.") +
      "</p>" +
      seeds
        .map((lines, i) =>
          button("seed-" + i, "plus", localizeExample(lines.at(-1))),
        )
        .join("") +
      "<div>" +
      button("draft", "spark", "Draft with AI") +
      button("templates", "stack", "Templates") +
      "</div></section>"
    );
  }
  function seed(index) {
    if (lines().some((v) => v.trim())) return;
    beforeEdit();
    sheet().lines = seeds[index].map(localizeExample);
    changed(lines().length - 1);
  }
  window.addEventListener("resize", position);
  window.addEventListener("scroll", position);
  return {
    number,
    suggest,
    bind,
    keydown,
    hide,
    update,
    starter,
    seed,
    candidates,
  };
})();
