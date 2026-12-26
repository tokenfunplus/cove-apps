"use strict";

const marks = {
  library: "M4 4v16m4-16v16m4-15v15m3-16 5 15",
  book: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
  note: "M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m4-13h4m-4 4h3",
  practice: "m3 10 9 5 9-5-9-5-9 5Zm0 4 9 5 9-5M3 18l9 5 9-5",
  bookmark: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z",
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21",
  next: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  down: "m6 9 6 6 6-6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  check: "m4 12 5 5L20 6",
  plus: "M12 4v16M4 12h16",
  close: "m6 6 12 12M6 18 18 6",
  theme: "M20.5 14A9 9 0 0 1 10 3.5 8.8 8.8 0 1 0 20.5 14Z",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1",
  sound: "M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12",
  stop: "M5 5h14v14H5Z",
  star: "M12 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9Z",
  pen: "m5 15-1 5 5-1L21 7l-4-4L5 15Zm9-9 4 4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  filter: "M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7ZM13 15h4v4h-4Z",
  shuffle:
    "m16 3 3 3-3 3m0 6 3 3-3 3M3 6h2c6 0 6 12 12 12h2M3 18h2c2 0 3-1 4-3m4-6c1-2 2-3 4-3h2",
};
function icon(name, size = 18) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  for (const [k, v] of Object.entries({
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.75",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  }))
    svg.setAttribute(k, v);
  path.setAttribute("d", marks[name]);
  svg.append(path);
  return svg;
}
for (const el of document.querySelectorAll("[data-icon]"))
  el.prepend(icon(el.dataset.icon));
