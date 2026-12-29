import { $, element, button } from "./words.js";

// These are workspace preferences. A shared record never carries them.
const palettes = [
  [
    "studio",
    "Studio",
    "\u7ecf\u5178",
    ["#6751ce", "#087f76", "#cc621c"],
    ["#b9a6ff", "#63dac6", "#ffae71"],
  ],
  [
    "tidal",
    "Tide",
    "\u6d77\u5cb8",
    ["#2560bd", "#078399", "#5652ac"],
    ["#80b8ff", "#56d0ec", "#b3aaff"],
  ],
  [
    "garden",
    "Garden",
    "\u82b1\u56ed",
    ["#397741", "#c14373", "#a96b11"],
    ["#9fd780", "#ff95bd", "#f9bd66"],
  ],
  [
    "sunset",
    "Sunset",
    "\u843d\u65e5",
    ["#bc4256", "#b76122", "#8b4ba5"],
    ["#ff92a5", "#ffb370", "#de9afc"],
  ],
];
const patterns = [
  ["dots", "Dots", "\u70b9\u9635"],
  ["grid", "Grid", "\u7f51\u683c"],
  ["plain", "Plain", "\u7559\u767d"],
];
export const appearances = [
  ["cards", "Cards", "\u5f69\u8272\u5361\u7247"],
  ["minimal", "Minimal", "\u6781\u7b80"],
  ["sketch", "Sketch", "\u624b\u7ed8"],
  ["editorial", "Editorial", "\u6742\u5fd7"],
  ["forest", "Forest", "\u68ee\u6797"],
  ["blueprint", "Blueprint", "\u84dd\u56fe"],
  ["sticky", "Sticky", "\u4fbf\u7b7e"],
  ["neon", "Neon", "\u9713\u8679"],
];

function preview(style) {
  const image = element("span", "bl-style-preview", "");
  image.dataset.look = style;
  image.setAttribute("aria-hidden", "true");
  image.append(element("i", "", ""), element("i", "", ""), element("i", "", ""));
  return image;
}

export function createAppearance(save) {
  const trigger = $("appearance"),
    menu = $("paletteMenu");
  const root = document.querySelector(".shell");
  let color = palettes[0],
    pattern = patterns[0],
    style = appearances[0];
  function apply() {
    root.dataset.style = style[0];
    root.dataset.palette = color[0];
    root.dataset.pattern = pattern[0];
    color[3].forEach((c, i) =>
      root.style.setProperty("--branch-" + i, "light-dark(" + c + "," + color[4][i] + ")"),
    );
    for (const b of menu.querySelectorAll("button")) {
      b.setAttribute(
        "aria-pressed",
        String(b.value === color[0] || b.value === pattern[0] || b.value === style[0]),
      );
    }
  }
  function group(title, items, lang) {
    menu.append(element("h3", "", title));
    const row = element(
      "div",
      items === palettes ? "swatches" : items === patterns ? "patterns" : "bl-styles",
      "",
    );
    for (const item of items) {
      const pick = button("", () => {
        if (items === palettes) color = item;
        else if (items === patterns) pattern = item;
        else style = item;
        apply();
        save([color[0], pattern[0], style[0]].join("/"));
      });
      pick.value = item[0];
      if (items === appearances) pick.append(preview(item[0]));
      if (items === palettes) {
        const chips = element("span", "chips", "");
        item[3].forEach((c, i) => {
          const dot = element("i", "", "");
          dot.style.background = "light-dark(" + c + "," + item[4][i] + ")";
          chips.append(dot);
        });
        pick.append(chips);
      }
      pick.append(element("span", "", item[lang === "zh" ? 2 : 1]));
      row.append(pick);
    }
    menu.append(row);
  }
  function position() {
    const anchor = trigger.getBoundingClientRect();
    menu.style.left = Math.max(7, Math.min(anchor.left, innerWidth - menu.offsetWidth - 7)) + "px";
    const top = anchor.bottom + 6;
    menu.style.top =
      Math.max(
        7,
        Math.min(
          innerHeight - menu.offsetHeight - 7,
          top + menu.offsetHeight > innerHeight ? anchor.top - menu.offsetHeight - 6 : top,
        ),
      ) + "px";
  }
  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") {
      const lang = document.documentElement.lang === "zh-CN" ? "zh" : "en";
      menu.replaceChildren();
      group(lang === "zh" ? "\u5bfc\u56fe\u98ce\u683c" : "Map style", appearances, lang);
      group(lang === "zh" ? "\u5206\u652f\u914d\u8272" : "Branch colors", palettes, lang);
      group(lang === "zh" ? "\u753b\u5e03\u5e95\u7eb9" : "Canvas pattern", patterns, lang);
      apply();
      requestAnimationFrame(position);
    }
  });
  window.addEventListener("resize", () => {
    if (menu.matches(":popover-open")) position();
  });
  return {
    style: () => style[0],
    settings: () => ({ style: style[0], color: color[0], pattern: pattern[0] }),
    choose(value) {
      style = appearances.find((r) => r[0] === value.style) || style;
      color = palettes.find((r) => r[0] === value.color) || color;
      pattern = patterns.find((r) => r[0] === value.pattern) || pattern;
      apply();
      save([color[0], pattern[0], style[0]].join("/"));
    },
    restore(value) {
      const [a, b, c] = String(value).split("/");
      style = appearances.find((row) => row[0] === c) || appearances[0];
      color = palettes.find((row) => row[0] === a) || palettes[0];
      pattern = patterns.find((row) => row[0] === b) || patterns[0];
      apply();
    },
  };
}
