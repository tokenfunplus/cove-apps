"use strict";
(() => {
  const { t, icon, esc, localISO, checked, setValue } = PourUI;
  const activePanel = () => document.querySelector("pour-panel[open]");
  const focus = (el) => el?.focus({ preventScroll: true });
  const emit = (el) => {
    for (const type of ["input", "change"]) el.dispatchEvent(new Event(type, { bubbles: true }));
  };
  let popup = null;
  function dismiss(restore = false) {
    if (!popup) return;
    const { box, owner } = popup;
    popup = null;
    box.remove();
    owner.setAttribute("aria-expanded", "false");
    owner.removeAttribute("aria-controls");
    owner.removeAttribute("aria-activedescendant");
    if (restore) focus(owner);
  }
  class PourPanel extends HTMLElement {
    get open() {
      return this.hasAttribute("open");
    }
    present() {
      if (this.open) return;
      dismiss();
      this.previous = document.activeElement;
      const toast = document.getElementById("toast");
      if (toast && !toast.querySelector("button")) toast.hidden = true;
      this.blocked = [];
      for (let el = this; el && el !== document.body; el = el.parentElement) {
        for (const sibling of el.parentElement.children) {
          if (sibling !== el && !sibling.inert && sibling.id !== "toast") {
            sibling.inert = true;
            this.blocked.push(sibling);
          }
        }
      }
      this.shade = document.createElement("div");
      this.shade.className = "pc-shade";
      this.before(this.shade);
      if (this.hasAttribute("data-dismissible")) this.shade.onclick = () => this.close();
      this.setAttribute("open", "");
      this.scrollTop = 0;
      focus(this.querySelector("[autofocus]") || this.querySelector("button:enabled") || this);
    }
    close() {
      if (!this.open) return;
      dismiss();
      this.removeAttribute("open");
      this.shade.remove();
      for (const el of this.blocked) el.inert = false;
      this.blocked = [];
      focus(this.previous);
      this.previous = null;
      this.dispatchEvent(new Event("close"));
    }
    disconnectedCallback() {
      if (this.open) this.close();
    }
  }
  customElements.define("pour-panel", PourPanel);
  class PourFold extends HTMLElement {
    get open() {
      return this.hasAttribute("open");
    }
    set open(value) {
      this.toggleAttribute("open", !!value);
      this.querySelector(".pc-summary")?.setAttribute("aria-expanded", String(!!value));
    }
  }
  customElements.define("pour-fold", PourFold);

  function place() {
    if (!popup) return;
    const { box, owner } = popup;
    if (!owner.isConnected || !owner.getClientRects().length) return dismiss();
    const r = owner.getBoundingClientRect();
    const vv = window.visualViewport;
    const top = vv?.offsetTop || 0,
      left = vv?.offsetLeft || 0,
      width = vv?.width || innerWidth,
      height = vv?.height || innerHeight;
    const below = top + height - r.bottom - 16,
      above = r.top - top - 16;
    box.style.width = Math.min(width - 20, popup.calendar ? 328 : Math.max(r.width, 224)) + "px";
    const target = popup.calendar ? box.scrollHeight + 4 : Math.min(box.scrollHeight + 4, 340);
    const centered = Math.max(below, above) < (popup.calendar ? target : 120);
    box.classList.toggle("pc-centered", centered);
    const up = below < target && above > below;
    box.style.maxHeight =
      (centered ? height - 20 : Math.min(popup.calendar ? height - 20 : 420, up ? above : below)) + "px";
    box.style.left =
      (centered
        ? left + (width - box.offsetWidth) / 2
        : Math.max(left + 10, Math.min(r.left, left + width - box.offsetWidth - 10))) + "px";
    box.style.top =
      (centered ? top + (height - box.offsetHeight) / 2 : up ? r.top - box.offsetHeight - 6 : r.bottom + 6) +
      "px";
  }
  function openBox(owner, calendar = false) {
    dismiss();
    const box = document.createElement("div");
    box.id = "pc-popup";
    box.className = "pc-popup " + (calendar ? "pc-calendar" : "pc-menu");
    box.setAttribute("role", calendar ? "dialog" : "listbox");
    box.setAttribute(
      "aria-label",
      owner.getAttribute("aria-label") ||
        owner.labels?.[0]?.querySelector("span")?.textContent ||
        t("Options", "可选项", "選択肢"),
    );
    (activePanel() || document.body).append(box);
    owner.setAttribute("aria-expanded", "true");
    owner.setAttribute("aria-controls", box.id);
    popup = { box, owner, calendar };
    return popup;
  }
  function choose(value) {
    const { owner } = popup;
    setValue(owner, value);
    dismiss(true);
    emit(owner);
  }
  const norm = (text) => text.normalize("NFKC").toLocaleLowerCase().trim();
  function menu(owner, filter = false) {
    const q = filter ? norm(owner.value) : "";
    const rows = JSON.parse(owner.dataset.rows).filter((row) => norm(row.join(" ")).includes(q));
    if (!rows.length) return dismiss();
    const state = openBox(owner),
      { box } = state;
    box.innerHTML = rows
      .map(
        ([value, title, subtitle], i) =>
          `<div role="option" id="pc-item-${i}" data-value="${esc(value)}" aria-selected="${String(value) === owner.value}"><span>${esc(title)}${subtitle && title !== subtitle ? `<small>${esc(subtitle)}</small>` : ""}</span>${icon("check")}</div>`,
      )
      .join("");
    box.onmousedown = (e) => e.preventDefault();
    box.onclick = (e) => {
      const row = e.target.closest("[role=option]");
      if (row) choose(row.dataset.value);
    };
    focus(owner);
    place();
    const options = [...box.children];
    let index = -1,
      prefix = "",
      last = 0;
    function highlight(i) {
      options[index]?.classList.remove("pc-current");
      index = i;
      const item = options[index];
      if (!item) return;
      item.classList.add("pc-current");
      owner.setAttribute("aria-activedescendant", item.id);
      if (
        item.offsetTop < box.scrollTop ||
        item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight
      )
        box.scrollTop = item.offsetTop - (box.clientHeight - item.offsetHeight) / 2;
    }
    const selected = rows.findIndex(([id]) => String(id) === owner.value);
    highlight(filter ? -1 : Math.max(0, selected));
    state.key = (e) => {
      const k = e.key,
        text = owner.matches("input");
      if (k === "ArrowDown") highlight((index + 1) % rows.length);
      else if (k === "ArrowUp") highlight(index < 1 ? rows.length - 1 : index - 1);
      else if (!text && k === "Home") highlight(0);
      else if (!text && k === "End") highlight(rows.length - 1);
      else if (k === "Enter" || (!text && k === " ")) {
        if (index >= 0) choose(rows[index][0]);
        else dismiss();
      } else if (!text && k.length === 1 && !e.ctrlKey && !e.metaKey) {
        prefix = (Date.now() - last > 700 ? "" : prefix) + norm(k);
        last = Date.now();
        const i = rows.findIndex((row) => norm(String(row[1])).startsWith(prefix));
        if (i >= 0) highlight(i);
      } else return false;
      return true;
    };
  }

  const dayKey = (date) => localISO(date).slice(0, 10);
  const mid = (key) => new Date(key + "T12:00:00");
  const pad = (n) => String(n).padStart(2, "0");
  function calendar(owner) {
    const state = openBox(owner, true),
      { box } = state;
    const now = localISO(new Date()),
      today = now.slice(0, 10),
      max = owner.getAttribute("max"),
      time = owner.dataset.time === "true";
    let selected = owner.value.slice(0, 10);
    let cursor = mid(selected);
    if (!Number.isFinite(+cursor) || (max && selected > max)) cursor = mid(today);
    const locale = document.documentElement.lang;
    const fmt = (opts) => new Intl.DateTimeFormat(locale, opts);
    const month = fmt({ year: "numeric", month: "long" }),
      weekday = fmt({ weekday: "short" }),
      full = fmt({ dateStyle: "full" });
    const [hour, minute] = (owner.value.slice(11) || now.slice(11)).split(":");
    const button = (name, text, body) =>
      `<button type="button" data-cal="${name}" aria-label="${text}">${body}</button>`;
    box.innerHTML = `<div class="pc-month">${button("prev", t("Previous month", "上月", "前月"), icon("back"))}<strong aria-live="polite"></strong>${button("next", t("Next month", "下月", "翌月"), icon("arrow-right"))}</div>
      <div class="pc-week">${Array.from({ length: 7 }, (_, i) => `<span>${weekday.format(new Date(2024, 0, 1 + i))}</span>`).join("")}</div><div class="pc-days"></div>
      ${time ? `<div class="pc-time">${icon("clock")}<input type="text" inputmode="numeric" autocomplete="off" aria-label="${t("Hour", "小时", "時")}" maxlength="2" value="${esc(hour)}"><b>:</b><input type="text" inputmode="numeric" autocomplete="off" aria-label="${t("Minute", "分钟", "分")}" maxlength="2" value="${esc(minute)}"></div>` : ""}
      <div class="pc-bottom"><button type="button" data-cal="today">${t("Today", "今天", "今日")}</button><button type="button" data-cal="cancel">${t("Cancel", "取消", "キャンセル")}</button>${time ? `<button type="button" class="btn primary" data-cal="apply">${t("Apply", "确定", "決定")}</button>` : `<button type="button" data-cal="clear">${t("Clear", "清除", "クリア")}</button>`}</div>`;
    const grid = box.querySelector(".pc-days");
    const next = box.querySelector("[data-cal=next]");
    function draw(move = true) {
      const y = cursor.getFullYear(),
        m = cursor.getMonth(),
        first = new Date(y, m, 1, 12);
      box.querySelector("strong").textContent = month.format(first);
      next.disabled = !!max && dayKey(new Date(y, m + 1, 1, 12)) > max;
      grid.innerHTML =
        "<span></span>".repeat((first.getDay() + 6) % 7) +
        Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
          const day = new Date(y, m, i + 1, 12),
            key = dayKey(day);
          return `<button type="button" data-day="${key}" aria-label="${esc(full.format(day))}" aria-pressed="${key === selected}" tabindex="${key === dayKey(cursor) ? 0 : -1}" ${max && key > max ? "disabled" : ""} ${key === today ? 'aria-current="date"' : ""}>${i + 1}</button>`;
        }).join("");
      place();
      if (move) grid.querySelector('[tabindex="0"]')?.focus();
    }
    function shift(n, byMonth) {
      if (byMonth) {
        const d = cursor.getDate();
        cursor.setDate(1);
        cursor.setMonth(cursor.getMonth() + n);
        cursor.setDate(Math.min(d, new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()));
      } else cursor.setDate(cursor.getDate() + n);
      if (max && dayKey(cursor) > max) cursor = mid(max);
      draw();
    }
    function pick(key) {
      if (!time) return choose(key);
      selected = key;
      cursor = mid(key);
      draw();
    }
    box.onclick = (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.dataset.day) return pick(btn.dataset.day);
      switch (btn.dataset.cal) {
        case "prev":
          shift(-1, true);
          break;
        case "next":
          shift(1, true);
          break;
        case "today":
          pick(today);
          break;
        case "cancel":
          dismiss(true);
          break;
        case "clear":
          choose("");
          break;
        case "apply": {
          const fields = [...box.querySelectorAll("input")];
          for (const [i, el] of fields.entries()) {
            if (!/^\d{1,2}$/.test(el.value) || Number(el.value) > (i ? 59 : 23)) {
              el.setAttribute("aria-invalid", "true");
              el.select();
              return;
            }
          }
          choose(selected + "T" + fields.map((el) => pad(el.value)).join(":"));
        }
      }
    };
    box.oninput = (e) => e.target.removeAttribute("aria-invalid");
    state.key = (e) => {
      if (e.target.matches("input") && e.key === "Enter") {
        box.querySelector("[data-cal=apply]").click();
        return true;
      }
      if (!e.target.dataset.day) return false;
      const delta = { ArrowUp: -7, ArrowDown: 7, ArrowRight: 1, ArrowLeft: -1, PageUp: -1, PageDown: 1 }[
        e.key
      ];
      if (!delta) return false;
      shift(delta, e.key.startsWith("Page"));
      return true;
    };
    draw();
  }

  function trap(container, e) {
    const nodes = [
      ...container.querySelectorAll("button:enabled,input:enabled,textarea:enabled,a[href],[tabindex]"),
    ].filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
    const first = nodes[0],
      last = nodes.at(-1);
    if (!first) return e.preventDefault();
    if (!nodes.includes(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }
  function score(item) {
    const group = item.parentElement;
    group.dataset.value = item.dataset.step;
    for (const el of group.children) {
      checked(el, el === item);
      el.tabIndex = el === item ? 0 : -1;
    }
    focus(item);
    emit(group);
  }
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.isComposing) return;
      const el = e.target,
        k = e.key;
      const stop = () => {
        e.preventDefault();
        e.stopPropagation();
      };
      if (popup) {
        if (k === "Escape") {
          dismiss(true);
          return stop();
        }
        if (k === "Tab" && popup.calendar) return trap(popup.box, e);
        if (k === "Tab") dismiss();
        else if (popup.key(e)) return stop();
      }
      if (k === "Escape" && activePanel()) {
        activePanel().close();
        return stop();
      }
      if (k === "Tab" && activePanel()) return trap(activePanel(), e);
      if (el.matches("[data-rows]") && (k === "ArrowDown" || k === "ArrowUp")) {
        menu(el);
        return stop();
      }
      if (el.matches(".pc-steps button")) {
        const items = [...el.parentElement.children];
        const n = items.indexOf(el),
          len = items.length;
        const targets = {
          Home: 0,
          End: len - 1,
          ArrowLeft: (n + len - 1) % len,
          ArrowRight: (n + 1) % len,
          ArrowUp: (n + len - 1) % len,
          ArrowDown: (n + 1) % len,
        };
        if (Object.hasOwn(targets, k)) {
          score(items[targets[k]]);
          stop();
        }
      }
      if (el.matches("[role=searchbox]") && k === "Escape" && el.value) {
        el.value = "";
        emit(el);
        stop();
      }
    },
    true,
  );
  let hint, delay;
  function clearHint() {
    clearTimeout(delay);
    hint?.remove();
    hint = null;
  }
  function showHint(e) {
    const el = e.target.closest("[data-hint]");
    if (!el || el.contains(e.relatedTarget) || e.pointerType === "touch") return;
    clearHint();
    delay = setTimeout(() => {
      if (!el.isConnected || popup || !(el.matches(":hover") || el.matches(":focus-visible"))) return;
      hint = document.createElement("div");
      hint.className = "pc-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = el.dataset.hint;
      document.body.append(hint);
      const r = el.getBoundingClientRect();
      hint.style.left =
        Math.max(8, Math.min(innerWidth - hint.offsetWidth - 8, r.left + (r.width - hint.offsetWidth) / 2)) +
        "px";
      hint.style.top = (r.top > hint.offsetHeight + 12 ? r.top - hint.offsetHeight - 6 : r.bottom + 6) + "px";
    }, 450);
  }
  document.addEventListener("pointerover", showHint);
  document.addEventListener("focusin", showHint);
  for (const type of ["pointerout", "focusout", "pointerdown", "keydown", "scroll"])
    document.addEventListener(type, clearHint, true);
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (
        popup &&
        !popup.box.contains(e.target) &&
        !popup.owner.contains(e.target) &&
        !e.target.closest(".pc-expand")
      )
        dismiss();
    },
    true,
  );
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || el.disabled) return;
    if (el.matches(".pc-toggle")) {
      checked(el, !checked(el));
      emit(el);
    } else if (el.matches(".pc-summary")) {
      const fold = el.closest("pour-fold");
      fold.open = !fold.open;
    } else if (el.matches(".pc-choice,.pc-expand")) {
      const owner = el.matches(".pc-expand") ? el.previousElementSibling : el;
      if (popup?.owner === owner) dismiss(true);
      else menu(owner);
    } else if (el.matches(".pc-date")) calendar(el);
    else if (el.matches(".pc-steps button")) score(el);
    else if (el.matches(".pc-clear")) {
      const input = el.previousElementSibling;
      input.value = "";
      focus(input);
      emit(input);
    }
  });
  document.addEventListener("input", (e) => {
    if (!e.isComposing && e.target.matches("input[data-rows]") && e.isTrusted) menu(e.target, true);
  });
  document.addEventListener("compositionend", (e) => {
    if (e.target.matches("input[data-rows]")) menu(e.target, true);
  });
  document.addEventListener("focusin", (e) => {
    if (popup && popup.owner !== e.target && !popup.box.contains(e.target) && !e.target.closest(".pc-expand"))
      dismiss();
  });
  function updateMeter(el) {
    const ratio = Number(el.getAttribute("aria-valuenow")) / Number(el.getAttribute("aria-valuemax"));
    el.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio || 0))})`;
  }
  new MutationObserver((changes) => {
    if (popup && (!popup.owner.isConnected || !popup.box.isConnected)) dismiss();
    for (const change of changes) {
      if (change.type === "attributes" && change.target.matches(".pc-meter")) updateMeter(change.target);
      for (const node of change.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(".pc-meter")) updateMeter(node);
        else node.querySelectorAll(".pc-meter").forEach(updateMeter);
      }
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    attributeFilter: ["aria-valuenow", "aria-valuemax"],
  });
  document.addEventListener(
    "scroll",
    (e) => {
      if (!popup || popup.box.contains(e.target)) return;
      place();
    },
    true,
  );
  window.addEventListener("resize", place);
  window.visualViewport?.addEventListener("resize", place);
  window.visualViewport?.addEventListener("scroll", place);
})();
