import { photo, prop } from "./photo.js";
import { ingredientName, measuredAmount } from "./core.js";

export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const paths = {
  book: "M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14",
  sparkle: "M10 3C11 10 12 11 19 12Q11 13 10 21C9 14 8 13 1 12Q9 11 10 3ZM19 2v6M16 5h6",
  gear: "M9 4l1-2h4l1 2 2 1 2-.3 2.3 3.6L20 10v4l1.3 1.7-2.3 3.6-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2.3-3.6L4 14v-4L2.7 8.3 5 4.7 7 5z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  x: "M5 5l14 14M5 19L19 5",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3M12 15v2",
  unlock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0M12 15v2",
  arrow: "M3 12h18M14 5l7 7-7 7",
  back: "M21 12H3M10 5l-7 7 7 7",
  swap: "M3 10a9 9 0 0 1 15-4l3 3m0-6v6h-6M21 14a9 9 0 0 1-15 4l-3-3m0 6v-6h6",
  shuffle: "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5M14 9c1-2 2-3 4-3h3m-3-3 3 3-3 3",
  pot: "M3 10h18l-2 10H5z M2 14h2m16 0h2 M3 7h18M10 4h4",
  heart: "M12 21 3.8 12.5C-2 5.8 7 0 12 6.7 17 0 26 5.8 20.2 12.5Z",
  check: "M3 12l6 6L21 5",
  chat: "M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 10h10m-10 4h6",
  edit: "M4 15 17 2l5 5L9 20l-6 1zM14 5l5 5",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2",
  undo: "M10 4 3 11l7 7M4 11h10q7 0 7 8",
  chef: "M6 16c-6 0-6-10 0-10a6.5 6.5 0 0 1 12 0c6 0 6 10 0 10v5H6z M6 17h12",
  camera: "M3 6h4l2-3h6l2 3h4v14H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  mic: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10a7 7 0 0 0 14 0M12 17v5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M16 16l6 6",
  down: "m5 9 7 7 7-7",
  list: "M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1",
};
export const icon = (name) =>
  `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
export const btn = (action, content, label, cls = "", id = "") =>
  `<button type="button" class="${cls}" data-action="${action}" data-id="${esc(id)}" title="${esc(label)}" aria-label="${esc(label)}">${content}</button>`;
export const key = (action, glyph, label, cls, id) => btn(action, icon(glyph), label, cls, id);
export const dishImg = (dish) =>
  `<img alt="" draggable="false" src="${esc(photo(dish))}"${dish.photo ? ` data-media="${esc(dish.photo)}"` : ""}>`;
export const veggie = (k, lang) =>
  prop(k)
    ? `<img src="${prop(k)}" draggable="false" alt="${esc(ingredientName(k, lang))}">`
    : `<span class="bag">${esc(ingredientName(k, lang))}</span>`;
export const quantity = (item, lang) =>
  item.qty == null ? (lang === "zh" ? "适量" : "as needed") : measuredAmount(item, lang);
export const clamp = (val, min, max) => Math.max(min, Math.min(max, Math.round(Number(val) || min)));
