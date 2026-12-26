(() => {
  "use strict";

  const pad = n => String(n).padStart(2, "0");

  function timeText(minute, h12) {
    const hour = Math.floor(minute / 60);
    const suffix = h12 ? (hour < 12 ? " AM" : " PM") : "";
    return (h12 ? hour % 12 || 12 : pad(hour)) + ":" + pad(minute % 60) + suffix;
  }

  function parseTime(text) {
    const parts = /^(\d{1,2})(?::?(\d\d))?\s*(am|pm)?$/i.exec(text.normalize("NFKC").trim());
    if (!parts) return null;
    let hour = Number(parts[1]);
    const minute = Number(parts[2] || 0);
    if (minute > 59 || hour > 23) return null;
    if (parts[3]) {
      if (hour < 1 || hour > 12) return null;
      hour = hour % 12 + (parts[3].toLowerCase() === "pm" ? 12 : 0);
    }
    return hour * 60 + minute;
  }

  function offsetText(offset) {
    const n = Math.abs(offset);
    return "UTC" + (offset < 0 ? "−" : "+") + Math.floor(n / 60) + (n % 60 ? ":" + pad(n % 60) : "");
  }

  function el(tag, name, text) {
    const node = document.createElement(tag);
    if (name) node.className = "hw-pick-" + name;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(label, name, run) {
    const b = el("button", name, label);
    b.type = "button";
    b.addEventListener("click", run);
    return b;
  }

  function open({cities, anchor, index, lang, h12, ms, onApply, onNewGroup}) {
    const t = (en, zh) => lang === "zh" ? zh : en;
    const plain = cities.map(({id, alias, hours}) => ({id, alias: alias || "", hours: hours || null}));
    const taken = new Set(plain.map(c => c.id));
    const date = HourTime.parts(ms, cities[anchor]?.zone || "UTC").date;
    const dialog = el("dialog", "dialog");
    const stack = [];
    const close = () => dialog.close();
    let portraits;
    dialog.addEventListener("keydown", event => {
      event.stopPropagation();
      if (event.key === "Escape" && !event.isComposing) {
        event.preventDefault();
        if (stack.length) back();
        else close();
      }
    });
    dialog.setAttribute("aria-labelledby", "hw-pick-title");
    dialog.lang = t("en", "zh-CN");
    dialog.addEventListener("close", () => {
      portraits?.disconnect();
      dialog.remove();
    }, {once: true});
    dialog.addEventListener("cancel", e => {
      if (stack.length) {
        e.preventDefault();
        back();
      }
    });
    dialog.addEventListener("click", e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    document.body.append(dialog);

    function commit(rows, base = anchor) {
      close();
      onApply(rows, base);
    }

    function back() {
      const previous = stack.pop();
      dialog.replaceChildren(previous.page);
      previous.focus?.focus();
    }

    function view(title, setup) {
      if (dialog.firstElementChild) stack.push({page: dialog.firstElementChild, focus: document.activeElement});
      const page = el("div", "page");
      const header = el("div", "head");
      const heading = el("h2", "title", title);
      heading.id = "hw-pick-title";
      if (stack.length) {
        const prev = button("←", "icon", back);
        prev.setAttribute("aria-label", t("Back", "返回"));
        header.append(prev);
      }
      const cancel = button("×", "icon", close);
      cancel.setAttribute("aria-label", t("Close", "关闭"));
      header.append(heading, cancel);
      page.append(header);
      const focus = setup(page);
      dialog.replaceChildren(page);
      if (!dialog.open) dialog.showModal();
      (focus || cancel).focus({preventScroll: true});
    }

    function confirmChange(title, action, run) {
      view(title, page => {
        const message = t("The current nickname and call hours will be removed.", "当前昵称和通话时段将被移除。");
        const row = el("div", "actions");
        const cancel = button(t("Cancel", "取消"), "secondary", back);
        row.append(cancel, button(action, "primary", run));
        page.append(el("p", "note", message), row);
        return cancel;
      });
    }

    function pick(city, target) {
      const record = {id: city.id, alias: "", hours: null};
      if (target == null) return commit([...plain, record]);
      const from = cities[target][lang];
      const to = city[lang];
      confirmChange(t("Replace " + from + " with " + to + "?", "用" + to + "替换" + from + "？"),
        t("Replace", "替换"), () => {
          plain[target] = record;
          commit(plain);
        });
    }

    function item(city) {
      const {minute, offset, date: localDate} = HourTime.parts(ms, city.zone);
      const row = el("div", "row");
      const name = el("div", "city", city[lang]);
      const data = HourCities.get(city.id);
      name.append(el("small", "", data[t("country", "countryZh")]));
      const time = el("div", "clock", timeText(minute, h12));
      const delta = (Date.parse(localDate) - Date.parse(date)) / 86400000;
      const day = delta ? (delta > 0 ? "+" : "−") + Math.abs(delta) : "";
      if (day) time.append(el("sup", "", day));
      time.append(el("small", "", offsetText(offset)));
      row.append(name, time);
      return row;
    }

    function search(target) {
      const title = target == null ? t("Add city", "添加城市") : t("Replace ", "替换") + cities[target][lang];
      view(title, page => {
        const input = el("input", "query");
        input.type = "search";
        input.placeholder = t("Search cities and countries", "搜索城市或国家");
        input.setAttribute("aria-label", input.placeholder);
        input.autocomplete = "off";
        input.spellcheck = false;
        input.setAttribute("role", "combobox");
        input.setAttribute("aria-controls", "hw-pick-list");
        input.setAttribute("aria-autocomplete", "list");
        input.setAttribute("aria-expanded", "true");
        const tools = el("div", "tools");
        const label = el("p", "caption");
        label.setAttribute("role", "status");
        let landmarksOnly = false;
        const filter = button(t("Landmarks", "专属地标"), "landmarks", () => {
          landmarksOnly = !landmarksOnly;
          update();
          input.focus({preventScroll: true});
        });
        filter.setAttribute("aria-controls", "hw-pick-list");
        filter.setAttribute("aria-label", t("Landmarks", "专属地标"));
        const count = el("span", "count");
        filter.append(count);
        tools.append(label, filter);
        const list = el("div", "list");
        list.id = "hw-pick-list";
        list.setAttribute("role", "listbox");
        list.setAttribute("aria-label", t("Cities", "城市"));
        page.append(input, tools, list);

        // Defer canvas allocation and atlas decoding until a vignette is visible.
        portraits?.disconnect();
        portraits = new IntersectionObserver((entries, observer) => {
          for (const {target, isIntersecting} of entries) {
            if (!isIntersecting || !target.isConnected) continue;
            observer.unobserve(target);
            const canvas = el("canvas");
            target.append(canvas);
            HourSky.paintPortrait(canvas, HourCities.get(target.dataset.city), ms);
          }
        }, {root: list});

        let available = [], current = -1;
        function highlight(i, scroll) {
          if (current !== -1) available[current].setAttribute("aria-selected", "false");
          current = i;
          if (current === -1) {
            input.removeAttribute("aria-activedescendant");
            return;
          }
          const option = available[i];
          option.setAttribute("aria-selected", "true");
          input.setAttribute("aria-activedescendant", option.id);
          if (scroll) option.scrollIntoView({block: "nearest"});
        }

        function update() {
          const q = input.value.trim();
          const all = HourCities.list;
          let matches = HourCities.search(q, all.length);
          if (!q) {
            const popular = new Set(matches);
            const rest = all.filter(c => !popular.has(c));
            rest.sort((a, b) => a.en.localeCompare(b.en));
            matches.push(...rest);
          }
          const illustrated = new Set(matches.filter(city => HourSky.hasLandmark(city)));
          count.textContent = illustrated.size;
          filter.setAttribute("aria-pressed", String(landmarksOnly));
          if (landmarksOnly) matches = [...illustrated];
          label.textContent = q || landmarksOnly
            ? t(matches.length + (matches.length === 1 ? " result" : " results"), matches.length + " 个结果")
            : t("All cities · " + matches.length, "全部城市 · " + matches.length);
          portraits.disconnect();
          const fragment = document.createDocumentFragment();
          current = -1;
          available = [];
          for (const city of matches) {
            const option = item(city);
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", "false");
            option.id = "hw-pick-" + city.id;
            if (taken.has(city.id)) {
              option.setAttribute("aria-disabled", "true");
              option.firstChild.prepend("✓ ");
            } else {
              const i = available.push(option) - 1;
              option.addEventListener("pointermove", e => {
                if (e.pointerType === "mouse" && i !== current) highlight(i);
              });
              option.addEventListener("click", () => pick(city, target));
            }
            if (illustrated.has(city)) {
              const art = el("span", "portrait");
              art.dataset.city = city.id;
              art.setAttribute("aria-hidden", "true");
              option.lastChild.before(art);
              portraits.observe(art);
            }
            fragment.append(option);
          }
          list.replaceChildren(fragment);
          list.scrollTop = 0;
          if (!matches.length) list.append(el("p", "note", landmarksOnly ? t(
            "No landmarks found. Turn off Landmarks to search all cities.",
            "没有匹配的专属地标。关闭「专属地标」即可搜索全部城市。") : t(
            "Try a different spelling or a nearby city in the same time zone.",
            "请尝试其他拼写，或搜索同时区的附近城市。")));
          highlight(available.length ? 0 : -1);
        }
        input.addEventListener("input", update);
        input.addEventListener("keydown", e => {
          if (e.isComposing || !available.length) return;
          if (e.key === "Enter") {
            e.preventDefault();
            available[current].click();
          } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            const delta = e.key === "ArrowUp" ? -1 : 1;
            highlight((current + delta + available.length) % available.length, true);
          }
        });
        update();
        return input;
      });
    }

    function replaceOne() {
      view(t("Choose a city to replace", "选择要替换的城市"), page => {
        page.append(el("p", "note", t("Each group has room for four cities.", "每组最多可以展示四座城市。")));
        const list = el("div", "list");
        cities.forEach((city, i) => {
          const b = button(null, "slot", () => search(i));
          b.append(item(city));
          list.append(b);
        });
        page.append(list);
        if (onNewGroup) page.append(button(t("New group", "新建组"), "secondary", () => {
          close();
          onNewGroup();
        }));
        return list.firstChild;
      });
    }

    function toggle(text, enabled) {
      const label = el("label", "toggle", text);
      const input = el("input");
      input.type = "checkbox";
      input.checked = enabled;
      label.append(input);
      return label;
    }

    function edit(i) {
      const city = cities[i];
      const name = city[lang];
      view(name, page => {
        const fields = el("div", "fields");
        const info = item(city);
        info.firstChild.firstChild.textContent = city.zone.replace(/_/g, " ");
        const nickname = el("label", "label", t("Private nickname", "私人昵称"));
        const alias = el("input", "input");
        alias.type = "text";
        alias.value = city.alias || "";
        alias.placeholder = t("Optional", "可选");
        alias.maxLength = 24;
        alias.autocomplete = "off";
        nickname.append(alias);

        const reference = toggle(t("Use as dial reference", "设为表盘基准"), anchor === i);
        reference.lastChild.disabled = anchor === i;
        const callHours = toggle(t("Daily call hours", "每天方便通话的时段"), !!city.hours);
        const openHours = callHours.lastChild;
        const hours = el("div", "hours");
        const hint = el("p", "note");
        hint.setAttribute("role", "status");

        function endpoint(label, minute) {
          const field = el("label", "label", label);
          const input = el("input", "input");
          input.type = "text";
          input.maxLength = 9;
          input.autocomplete = "off";
          input.value = timeText(minute, h12);
          input.addEventListener("input", validate);
          input.addEventListener("blur", () => {
            const value = parseTime(input.value);
            if (value !== null) input.value = timeText(value, h12);
          });
          input.addEventListener("keydown", event => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            const value = parseTime(input.value) ?? minute;
            input.value = timeText((value + (event.key === "ArrowUp" ? 15 : -15) + 1440) % 1440, h12);
            validate();
          });
          field.append(input);
          hours.append(field);
          return input;
        }
        const start = endpoint(t("From", "开始"), city.hours?.[0] ?? 540);
        const end = endpoint(t("Until", "结束"), city.hours?.[1] ?? 1080);
        function validate() {
          const a = parseTime(start.value), b = parseTime(end.value);
          const empty = a === null || b === null;
          hours.hidden = !openHours.checked;
          apply.disabled = openHours.checked && (empty || a === b);
          hint.classList.toggle("hw-pick-error", apply.disabled);
          if (hours.hidden) hint.textContent = t("No preferred hours set.", "未设置偏好时段。");
          else if (empty) hint.textContent = t("Enter a time such as 09:30 or 3:15 PM.", "请输入时间，如 09:30 或 3:15 PM。");
          else if (a === b) hint.textContent = t("Choose different start and end times.", "开始与结束时间不能相同。");
          else if (b < a) hint.textContent = t("Overnight · Ends the next day in " + name + ".", "跨夜 · 按" + name + "当地时间于次日结束。");
          else hint.textContent = t("Local time in " + name + " · Repeats daily", name + "当地时间 · 每天重复");
        }
        openHours.addEventListener("change", validate);
        fields.append(info, nickname, reference, callHours, hours, hint);
        const row = el("div", "actions");
        row.append(button(t("Replace", "替换"), "secondary", () => search(i)));
        if (cities.length > 1) {
          row.append(button(t("Remove", "移除"), "remove", () => {
            confirmChange(t("Remove " + name + "?", "移除" + name + "？"), t("Remove", "移除"), () => {
              const base = anchor === i ? 0 : anchor > i ? anchor - 1 : anchor;
              commit(plain.filter((_, n) => n !== i), base);
            });
          }));
        }
        const apply = button(t("Save", "保存"), "primary", () => {
          plain[i].alias = alias.value.trim();
          plain[i].hours = openHours.checked ? [parseTime(start.value), parseTime(end.value)] : null;
          commit(plain, reference.lastChild.checked ? i : anchor);
        });
        fields.addEventListener("keydown", event => {
          if (event.key === "Enter" && !event.isComposing && event.target.type === "text") {
            event.preventDefault();
            apply.click();
          }
        });
        row.append(apply);
        page.append(fields, row);
        validate();
      });
    }

    if (index != null) edit(index);
    else if (cities.length >= 4) replaceOne();
    else search(null);
    return dialog;
  }

  globalThis.HourPicker = Object.freeze({open});
})();
