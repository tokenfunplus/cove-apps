(() => {
  "use strict";

  const pad = n => String(n).padStart(2, "0");
  const dateMs = date => Date.parse(date + "T00:00Z");
  const firstDay = "1901-01-01", lastDay = "2099-12-31";
  const valid = date => /^\d{4}-\d\d-\d\d$/.test(date) && date >= firstDay && date <= lastDay;

  function moveMonth(date, delta) {
    const target = new Date(dateMs(date));
    const day = target.getUTCDate();
    target.setUTCMonth(target.getUTCMonth() + delta + 1, 0);
    target.setUTCDate(Math.min(day, target.getUTCDate()));
    const result = target.toISOString().slice(0, 10);
    return valid(result) ? result : date;
  }

  function open({ ms, cities, anchor, index = anchor, lang, h12, focusTime = false, onApply }) {
    const { parts, addDays, resolve, nextValid } = HourTime;
    const zh = lang === "zh";
    const tr = (en, cn) => zh ? cn : en;
    const target = cities[index];
    const name = city => city.alias || city[lang] || city.en;
    const local = parts(ms, target.zone);
    const today = parts(Date.now(), target.zone).date;
    const format = options => new Intl.DateTimeFormat(zh ? "zh-CN" : "en-US", { timeZone: "UTC", ...options });
    const month = format({ year: "numeric", month: "short" });
    const full = format({ dateStyle: "full" });
    const brief = format({ month: "short", day: "numeric", weekday: "short" });
    const hourValue = minute => h12 ? Math.floor(minute / 60) % 12 || 12 : Math.floor(minute / 60);
    const period = pm => tr(pm ? "PM" : "AM", pm ? "下午" : "上午");
    const clock = minute => pad(hourValue(minute)) + ":" + pad(minute % 60) +
      (h12 ? " " + period(minute >= 720) : "");
    const offsetText = offset => "UTC" + (offset < 0 ? "−" : "+") +
      pad(Math.floor(Math.abs(offset) / 60)) + ":" + pad(Math.abs(offset) % 60);

    const dialog = document.createElement("dialog");
    dialog.className = "hd-dialog";
    dialog.setAttribute("aria-labelledby", "hd-title");
    dialog.innerHTML = `
      <div class="hd-heading">
        <h2 id="hd-title">${tr("Date & time", "日期和时间")}</h2>
        <button class="hd-close" aria-label="${tr("Close", "关闭")}">×</button>
      </div>
      <div class="hd-body">
        <div class="hd-calendar">
          <div class="hd-nav">
            <button data-month="-12" aria-label="${tr("Previous year", "上一年")}">«</button>
            <button data-month="-1" aria-label="${tr("Previous month", "上个月")}">‹</button>
            <strong id="hd-month" aria-live="polite"></strong>
            <button data-month="1" aria-label="${tr("Next month", "下个月")}">›</button>
            <button data-month="12" aria-label="${tr("Next year", "下一年")}">»</button>
          </div>
          <div class="hd-week" aria-hidden="true"></div>
          <div class="hd-days" role="group" aria-labelledby="hd-month"></div>
        </div>
        <div class="hd-local">
          <strong class="hd-city"></strong>
          <div class="hd-date"></div>
          <div class="hd-clock">
            <input class="hd-hour" type="text" inputmode="numeric" maxlength="2" autocomplete="off"
              role="spinbutton" aria-valuemin="${h12 ? 1 : 0}" aria-valuemax="${h12 ? 12 : 23}"
              aria-label="${tr("Hour", "小时")}">
            <span>:</span>
            <input class="hd-minute" type="text" inputmode="numeric" maxlength="2" autocomplete="off"
              role="spinbutton" aria-valuemin="0" aria-valuemax="59" aria-label="${tr("Minute", "分钟")}">
            <button class="hd-period" title="${tr("Switch AM / PM", "切换上午或下午")}" hidden></button>
          </div>
          <div class="hd-status" role="status"></div>
          <div class="hd-options"></div>
          <div class="hd-preview"></div>
        </div>
      </div>
      <div class="hd-actions">
        <button class="hd-today">${tr("Today", "今天")}</button>
        <button class="hd-cancel">${tr("Cancel", "取消")}</button>
        <button class="hd-apply">${tr("Apply", "应用")}</button>
      </div>`;
    const find = selector => dialog.querySelector(selector);
    const days = find(".hd-days"), hours = find(".hd-hour"), minutes = find(".hd-minute");
    const meridiem = find(".hd-period"), status = find(".hd-status"), apply = find(".hd-apply");
    const choices = find(".hd-options"), preview = find(".hd-preview");
    let date = valid(local.date) ? local.date : local.date < firstDay ? firstDay : lastDay, pm, instant = null, occurrence = Math.floor(ms / 60000) * 60000;

    const label = (parent, tag, value) => {
      const element = document.createElement(tag);
      element.textContent = value;
      parent.append(element);
      return element;
    };
    find(".hd-city").textContent = target.alias ? target.alias + " · " + target[lang] : name(target);
    meridiem.hidden = !h12;
    for (const day of zh ? "一二三四五六日" : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]) {
      label(find(".hd-week"), "span", day);
    }

    function showTimes() {
      apply.disabled = instant == null;
      preview.replaceChildren();
      if (instant == null) return;
      cities.forEach((city, i) => {
        if (i === index) return;
        const at = parts(instant, city.zone);
        const row = document.createElement("div");
        const place = label(row, "strong", name(city));
        place.title = name(city);
        label(row, "small", brief.format(dateMs(at.date)));
        label(row, "b", clock(at.minute));
        preview.append(row);
      });
    }

    function update() {
      choices.replaceChildren();
      instant = null;
      find(".hd-date").textContent = full.format(dateMs(date));
      const validHour = /^\d{1,2}$/.test(hours.value) && +hours.value >= (h12 ? 1 : 0) &&
        +hours.value <= (h12 ? 12 : 23);
      const validMinute = /^\d{1,2}$/.test(minutes.value) && +minutes.value < 60;
      for (const [field, ok] of [[hours, validHour], [minutes, validMinute]]) {
        field.setAttribute("aria-invalid", !ok);
        if (ok) field.setAttribute("aria-valuenow", +field.value);
        else field.removeAttribute("aria-valuenow");
      }
      if (!validHour || !validMinute) {
        status.textContent = !validHour ? tr("Enter an hour from ", "小时范围 ") + (h12 ? "1–12" : "00–23")
          : tr("Enter a minute from 00–59", "分钟范围 00–59");
        return showTimes();
      }
      const minute = (h12 ? +hours.value % 12 + (pm ? 12 : 0) : +hours.value) * 60 + +minutes.value;
      const candidates = resolve(date, minute, target.zone);
      if (candidates.length === 0) {
        status.textContent = tr("The clock skips this time.", "当地时钟会跳过这个时间。");
        const next = parts(nextValid(date, minute, target.zone), target.zone);
        const dateLabel = next.date === date ? "" : brief.format(dateMs(next.date)) + " ";
        label(choices, "button", tr("Try ", "试用 ") + dateLabel + clock(next.minute)).onclick = () => {
          setTime(next.minute);
          selectDay(next.date);
          hours.focus();
        };
      } else if (candidates.length === 1) {
        instant = candidates[0];
        status.textContent = offsetText(parts(instant, target.zone).offset);
      } else {
        status.textContent = tr("This time occurs twice. Choose an offset.", "这个时间出现两次。请选择时差。");
        if (candidates.includes(occurrence)) instant = occurrence;
        for (const candidate of candidates) {
          const button = label(choices, "button", offsetText(parts(candidate, target.zone).offset));
          button.setAttribute("aria-pressed", instant === candidate);
          button.onclick = () => {
            occurrence = instant = candidate;
            for (const b of choices.children) b.setAttribute("aria-pressed", b === button);
            showTimes();
          };
        }
      }
      showTimes();
    }

    function setTime(minute) {
      hours.value = pad(hourValue(minute));
      minutes.value = pad(minute % 60);
      pm = minute >= 720;
      meridiem.textContent = period(pm);
    }

    function calendar(focus, moveFocus = false) {
      const first = focus.slice(0, 8) + "01";
      find("#hd-month").textContent = month.format(dateMs(first));
      for (const button of dialog.querySelectorAll("[data-month]")) {
        button.disabled = moveMonth(focus, +button.dataset.month) === focus;
      }
      const skip = (new Date(dateMs(first)).getUTCDay() + (zh ? 6 : 0)) % 7;
      days.replaceChildren();
      for (let i = 0; i < 42; i++) {
        const d = addDays(first, i - skip);
        if (!valid(d)) {
          label(days, "span", "");
          continue;
        }
        const button = label(days, "button", +d.slice(-2));
        button.dataset.day = d;
        button.setAttribute("aria-label", full.format(dateMs(d)));
        button.setAttribute("aria-pressed", d === date);
        if (d === today) button.setAttribute("aria-current", "date");
        if (d.slice(0, 7) !== focus.slice(0, 7)) button.className = "hd-outside";
        button.tabIndex = d === focus ? 0 : -1;
      }
      if (moveFocus) find(".hd-days [tabindex='0']").focus();
    }

    function selectDay(d, moveFocus = false) {
      date = d;
      calendar(d, moveFocus);
      update();
    }
    const cursor = () => find(".hd-days [tabindex='0']").dataset.day;
    for (const button of dialog.querySelectorAll("[data-month]")) {
      button.onclick = () => calendar(moveMonth(cursor(), +button.dataset.month));
    }
    days.onclick = event => {
      if (event.target.dataset.day) selectDay(event.target.dataset.day, true);
    };
    days.onkeydown = event => {
      const d = event.target.dataset.day;
      if (!d) return;
      const col = Array.from(days.children).indexOf(event.target) % 7;
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -col, End: 6 - col };
      let next;
      if (Object.hasOwn(moves, event.key)) next = addDays(d, moves[event.key]);
      else if (event.key === "PageUp" || event.key === "PageDown")
        next = moveMonth(d, (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1));
      else return;
      event.preventDefault();
      if (valid(next)) calendar(next, true);
    };

    meridiem.onclick = () => {
      pm = !pm;
      meridiem.textContent = period(pm);
      update();
    };
    for (const field of [hours, minutes]) {
      field.onfocus = field.onclick = () => field.select();
      field.oninput = () => {
        field.value = field.value.normalize("NFKC").replace(/\D/g, "");
        update();
      };
      field.onblur = () => { if (field.value) field.value = pad(field.value); };
      field.onkeydown = event => {
        if (event.key === "Enter") {
          event.preventDefault();
          apply.click();
        } else if (event.key === ":" && field === hours) {
          event.preventDefault();
          minutes.focus();
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          const step = field === minutes && event.shiftKey ? 15 : 1;
          const unit = field === minutes ? 60 : h12 ? 12 : 24;
          const n = (+field.value + (event.key === "ArrowUp" ? step : -step) + unit) % unit;
          field.value = pad(field === hours && h12 && !n ? 12 : n);
          field.select();
          update();
        }
      };
    }
    find(".hd-today").onclick = () => selectDay(today);
    find(".hd-close").onclick = find(".hd-cancel").onclick = () => dialog.close();
    apply.onclick = () => {
      if (instant == null) return;
      dialog.close();
      onApply(instant);
    };
    dialog.onkeydown = event => event.stopPropagation();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    setTime(local.minute);
    selectDay(date);
    if (focusTime) find(".hd-body").prepend(find(".hd-local"));
    (focusTime ? hours : find(".hd-days [tabindex='0']")).autofocus = true;
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
  }

  globalThis.HourDate = Object.freeze({ open });
})();
