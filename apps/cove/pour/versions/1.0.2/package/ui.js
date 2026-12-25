"use strict";

window.PourUI = (() => {
  const paths = {
    fan: "M12 21 2 7Q12-1 22 7L12 21Zm-4-6q4-3 8 0M7 5l4 9m1-10v10m5-9-4 9",
    leaf: "M3 21 16 8M5 19C1 8 10 5 21 3c-1 11-5 19-16 16ZM10 14l.5-5m2.5 2 4-.5",
    coffee: "M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h1.5a3 3 0 1 1 0 6H17M6 2v2m4-2v2m4-2v2",
    dripper: "M2 4h18L14 15H8ZM5 15h12M11 19v1M19 6h1a2 2 0 0 1 0 4h-3M7 7l2 5m3-5-.5 5",
    book: "M5 19V5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1 0-4h12M9 3v14",
    recipes: "M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1zM12 6v14",
    bean: "M18.7 17.2C14.8 22 8.9 22.7 5.3 19S2.4 9.7 6.5 5.6C10.8 1.2 16 1.5 19 4.9c3.1 3.6 3.2 8.2-.3 12.3ZM5.3 19c.4-4.2 2.9-6.5 6.7-7 4.4-.5 6.6-3.1 7-7",
    plus: "M5 12h14M12 5v14",
    minus: "M5 12h14",
    close: "M6 6l12 12M6 18 18 6",
    calendar: "M4 5h16v16H4zM4 10h16M8 3v4m8-4v4",
    check: "m4 12 5 5L20 6",
    bookmark: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z",
    clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
    timer: "M20 13.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 3V2m6 6 2-2m-8 8 3-4",
    droplet: "M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0C19 10 14 6 12 2ZM8.5 14q.5 2.5 2.5 3",
    thermometer: "M9.5 13V5a2.5 2.5 0 0 1 5 0v8a4.5 4.5 0 1 1-5 0ZM12 10v7m5-11h2m-2 4h2",
    grind: "M5 7H3v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7H5ZM3 12h13M9.5 7V3H21v2M7 16h5",
    scale:
      "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm3 5q5-4 10 0l-2 4q-3-2-6 0ZM12 12l1-3",
    play: "M6 4.8a1 1 0 0 1 1.5-.9l12 7.2a1 1 0 0 1 0 1.8l-12 7.2a1 1 0 0 1-1.5-.9Z",
    pause: "M6 4h4v16H6ZM14 4h4v16h-4Z",
    "chevron-down": "m6 9 6 6 6-6",
    "arrow-right": "M4 12h16m-7-7 7 7-7 7",
    back: "M20 12H4m7 7-7-7 7-7",
    search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
    edit: "m16 4 4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15z",
    trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    repeat: "M20 10V9a4 4 0 0 0-4-4H4l3-3M4 5l3 3M4 14v1a4 4 0 0 0 4 4h12l-3 3m3-3-3-3",
    share: "M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3",
    download: "M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4",
    compare: "M3 7h18l-4-4M21 17H3l4 4",
    filter: "M3 5h18l-7 8v7l-4-2v-5Z",
    heart: "M12 20C9 17 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-7 9-10 12Z",
    star: "m12 2 3 6.4 7 .9-5.1 4.9 1.3 7-6.2-3.4-6.2 3.4 1.3-7L2 9.3l7-.9Z",
    adjust:
      "M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19",
    moon: "M20.5 14A9 9 0 0 1 10 3a9 9 0 1 0 10.5 11Z",
    globe: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z",
    light: "M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 4h4",
  };
  // Decorative glyphs stay out of the accessible names and take their inks from the current theme.
  const wave = `<path d="M1 28C7 29 10 25 13 17 17 7 27 4 32 14 28 11 24 12 24 16q0 4 5 3-1 3-5 3C31 30 39 21 47 26q-5 0-9 4c-4 4-10 6-18 4L7 31Z" fill="currentColor"/>
      <path d="M3 30C18 29 12 11 26 10M8 30C18 29 16 18 19 17Q18 31 37 29M6 30Q12 28 20 31T40 30" fill="none" stroke="var(--paper)" stroke-width="1.6"/>
      <path d="M3 33C16 30 20 42 40 33Q30 40 18 37T3 33ZM6 21l2-3q3 2-2 3ZM13 10l2-4q3 2-2 4Z" fill="currentColor"/>`;
  const print = {
    logo: `<svg viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="15" r="12" fill="var(--sun)"/>
        <path fill="currentColor" stroke="var(--bg)" stroke-width="1.5" d="M4 15h44L32 36H20Z"/>
        <g fill="none" stroke="var(--bg)" stroke-width="1.8">
          <path d="M14 19l9 13m-.4-13 3 13m6-13-2.4 13m8.4-13-6.7 13"/>
        </g>
        <path fill="currentColor" d="M1 38q7-7 16-2t18 0 16 2q-6-2-13 1t-12 3-12-3-13-1Zm4 5q5-4 13 0t16 0 13 0q-4-1-11 3t-10 3-10-3-11-3Z"/>
      </svg>`,
    fan: `<svg class="crest" viewBox="0 0 48 40" aria-hidden="true">
      <path d="M2 12Q24 -7 46 12L32 30Q24 23 16 30Z" fill="var(--straw)" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="24" cy="15" r="6.8" fill="var(--sun)"/>
      <path d="M10 7L24 36 38 7M17 4L24 36 31 4M24 3v33" stroke="currentColor" opacity=".55" stroke-width="1" fill="none"/>
      <path d="M2 12Q24 -7 46 12M16 30Q24 23 32 30M16 29L26 38M32 29L22 38" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="24" cy="35" r="1.6" fill="var(--straw)"/>
    </svg>`,
    tide: `<svg class="crest" viewBox="0 0 48 40" aria-hidden="true">
      <circle cx="36" cy="11" r="7.6" fill="var(--sun)"/>
      ${wave}
    </svg>`,
    dial: `<circle cx="120" cy="120" r="117" stroke="var(--rule)" stroke-width="1.2" fill="var(--paper)"/>
          <circle cx="120" cy="120" r="106" stroke="var(--gilt)" stroke-width=".7" fill="none"/>
          <circle cx="120" cy="120" r="102" pathLength="120" stroke="var(--gilt)" stroke-width="3" stroke-dasharray=".22 1.78" fill="none"/>
          <circle cx="120" cy="120" r="101" pathLength="120" stroke="var(--green)" stroke-width="6" stroke-dasharray=".33 9.67" fill="none"/>
          <g transform="translate(120 48)">
            <circle r="10" fill="var(--sun)"/>
            <path fill="var(--gilt)" d="M-34 1h20l-4-3h-8l4-3h13l6 6h6l5 3h-47ZM10 -5h7l3 2h12l5 3H8l-4-2h9Z"/>
            <path fill="var(--green)" d="M-27 8q7-4 15-1t15-1 20 0q-6-1-18 3t-19 0-13-1Z"/>
          </g>
          <g transform="translate(93 174) scale(1.12)" color="var(--green)">
            ${wave}
          </g>`,
  };
  const icon = (name) =>
    `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="${["play", "pause"].includes(name) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.bookmark}"/></svg>`;
  const esc = (str) =>
    String(str ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const language = () => document.documentElement.lang?.split("-")[0] || "en";
  function japanese(en) {
    const dict = globalThis.PourJapanese;
    if (typeof en !== "string" || !dict) return en;
    if (Object.hasOwn(dict, en)) return dict[en];
    return en
      .replace(/^Pour (\d+)$/, "$1投目")
      .replace(
        /^The pours add up to ([\d.]+) g\. Match the total water of ([\d.]+) g\.$/,
        "各投の合計は$1gです。総湯量$2gに合わせてください。",
      )
      .replace(
        /^Check the two different values for (\w+)\.$/,
        (_, k) => japanese(k) + "の値が2つあります。確認してください。",
      );
  }
  const t = (en, zh, ja) => (language() === "zh" ? zh : language() === "ja" ? (ja ?? japanese(en)) : en);
  const zhLabels = {
    ...globalThis.PourMethods?.translations,
    "Classic V60": "经典 V60",
    "Gentle Wave": "柔和波浪",
    "Bright Origami": "明亮折纸",
    "Slow Sunday": "悠闲周日",
    "Easy Morning": "轻松早晨",
    "Five Pour": "五段注水",
    "Flat-bottom": "平底滤杯",
    Other: "其他",
    "Medium-fine": "中细",
    Medium: "中等",
    "Medium-coarse": "中粗",
    Bloom: "闷蒸",
    "Final pour": "最后一段",
    "Single pour": "一段注水",
    Floral: "花香",
    Bright: "明亮果酸",
    Rich: "醇厚",
    Clean: "干净",
    Citrus: "柑橘",
    Berry: "莓果",
    Honey: "蜂蜜",
    Chocolate: "巧克力",
    Nutty: "坚果",
    Sweet: "甜感",
    Sour: "偏酸",
    Bitter: "偏苦",
    Dry: "干涩",
    Balanced: "平衡",
    Light: "浅烘",
    "Medium light": "中浅烘",
    Dark: "深烘",
    Washed: "水洗",
    Natural: "日晒",
    Anaerobic: "厌氧",
  };
  const descriptions = [
    "闷蒸时均匀润湿粉层，再分两段缓慢绕圈注水。",
    "壶嘴贴近粉床，闷蒸后分三次等量注水。",
    "使用锥形滤纸，先绕大圈，再向中心收水。",
    "适合两人分享。注意留出壶嘴的排气通道。",
    "闷蒸后一次平稳注完，适合尝试较深的烘焙。",
    "含闷蒸共五段等量注水，练习稳定水流。",
  ];
  PourCore.presets.forEach((p, i) => {
    zhLabels[p.description] = descriptions[i];
  });
  function label(str, locale) {
    const lang = typeof locale === "string" ? locale : language();
    if (lang === "ja") return Object.hasOwn(zhLabels, str) || /^Pour \d+$/.test(str) ? japanese(str) : str;
    if (lang !== "zh" || !str) return str;
    if (/^Pour \d+$/.test(str)) return "第 " + str.slice(5) + " 段";
    return Object.hasOwn(zhLabels, str) ? zhLabels[str] : str;
  }
  const btn = (action, text, cls = "", symbol = "", extra = "") =>
    `<button type="button" class="btn ${cls}" data-act="${action}" ${extra}>${symbol ? icon(symbol) : ""}${esc(text)}</button>`;
  const ib = (action, symbol, text, extra = "", cls = "") =>
    btn(action, "", "icon " + cls, symbol, `aria-label="${esc(text)}" data-hint="${esc(text)}" ${extra}`);
  const ratio = (r) => +(r.water / r.dose).toFixed(2);
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const localISO = (date) =>
    new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const uid = () =>
    crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint32Array(4)), (v) => v.toString(16)).join("-");
  function choice(rows, key, attrs = "", placeholder = "") {
    const value = String(key ?? "");
    const current = rows.find(([id]) => String(id) === value);
    return `<button type="button" role="combobox" class="pc-field pc-choice" aria-expanded="false" aria-haspopup="listbox" data-rows="${esc(JSON.stringify(rows))}" value="${esc(value)}" ${attrs}>
    <span class="pc-caption">${esc(current?.[1] ?? placeholder)}</span>${icon("chevron-down")}</button>`;
  }
  const toggle = (active, attrs) =>
    `<button type="button" class="pc-toggle" role="checkbox" aria-checked="${!!active}" ${attrs}>${icon("check")}</button>`;
  function checked(el, state) {
    if (el && state !== undefined)
      el.setAttribute("aria-checked", state === "mixed" ? state : String(!!state));
    return el?.getAttribute("aria-checked") === "true";
  }
  const dateText = (value) => (value ? value.replace("T", "  ") : t("Choose date", "选择日期", "日付を選択"));
  const calendar = (value, attrs, time = false) =>
    `<button type="button" class="pc-field pc-date" aria-haspopup="dialog" aria-expanded="false" value="${esc(value || "")}" data-time="${time}" ${attrs}><span class="pc-caption">${esc(dateText(value))}</span>${icon(time ? "clock" : "calendar")}</button>`;
  const suggest = (key, value, hint, rows) =>
    `<span class="pc-suggest"><input type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-haspopup="listbox" data-rows="${esc(JSON.stringify(rows))}" name="${key}" value="${esc(value)}" placeholder="${esc(hint)}" autocomplete="off" maxlength="100">${rows.length ? `<button type="button" tabindex="-1" class="pc-expand" aria-label="${t("Show options", "展开选项", "候補を表示")}">${icon("chevron-down")}</button>` : ""}</span>`;
  function setValue(el, value) {
    el.value = value ?? "";
    const caption = el.querySelector(".pc-caption");
    if (!caption) return;
    caption.textContent = el.dataset.rows
      ? (JSON.parse(el.dataset.rows).find(([id]) => String(id) === el.value)?.[1] ?? el.value)
      : dateText(el.value);
  }
  function validNumber(el) {
    const v = el.value.trim(),
      n = Number(v),
      step = Number(el.step);
    if (!v) return !el.required && !el.value;
    return (
      /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v) &&
      Number.isFinite(n) &&
      (!el.min || n >= Number(el.min)) &&
      (!el.max || n <= Number(el.max)) &&
      (!step || Math.abs(n / step - Math.round(n / step)) < 1e-7)
    );
  }
  function validDate(el) {
    const v = el.value,
      max = el.getAttribute("max");
    if (!v) return true;
    const date = new Date(v + "T12:00:00");
    return Number.isFinite(+date) && localISO(date).slice(0, 10) === v && (!max || v <= max);
  }
  function steps(value, max, title, attrs = "") {
    return `<div class="pc-steps" role="radiogroup" aria-label="${esc(title)}" data-value="${esc(value)}" ${attrs}>${Array.from({ length: max }, (_, i) => `<button type="button" role="radio" data-step="${i + 1}" aria-checked="${value === i + 1}" tabindex="${value === i + 1 ? 0 : -1}">${i + 1}</button>`).join("")}</div>`;
  }
  function meter(max, value, attrs) {
    return `<div role="progressbar" class="pc-meter" aria-valuemin="0" aria-valuemax="${esc(max)}" aria-valuenow="${esc(value)}" ${attrs}><span></span></div>`;
  }
  return {
    choice,
    toggle,
    checked,
    calendar,
    suggest,
    setValue,
    validNumber,
    validDate,
    steps,
    meter,
    icon,
    print,
    esc,
    t,
    language,
    label,
    btn,
    ib,
    ratio,
    copy,
    uid,
    localISO,
  };
})();
