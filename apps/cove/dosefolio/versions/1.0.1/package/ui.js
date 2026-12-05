export function html(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
}

const paths = {
  plus: "M12 5v14M5 12h14",
  clock: "M12 8v4l3 2",
  check: "m5 12 4 4 10-10",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  box: "M3 8h18v12H3zM7 8V5h10v3M3 12h18",
  cross: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z",
  chat: "M4 4h16v12H9l-5 4z",
  search: "M15 15l6 6",
  pin: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z",
  bottle: "M9 3h6v4l3 3v11H6V10l3-3zM7 13h10M7 17h10",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  close: "M6 6l12 12M18 6 6 18",
  leaf: "M20 4c-2 1-7-1-12 3-4 3-4 8-1 10s8 1 11-4c2-3 2-6 2-9zM4 21l10-11",
  shelf: "M3 19h18M5 7h4v9H5zM12 5h3v11h-3zM17 8l3-1 2 9-3 1z",
  flag: "M6 21V4q4-3 8 0t6 0v9q-3 3-7 0t-7 0",
};
export function icon(key) {
  const circle =
    key === "clock"
      ? '<circle cx="12" cy="12" r="9"/>'
      : key === "search"
        ? '<circle cx="10" cy="10" r="6.5"/>'
        : key === "sun"
          ? '<circle cx="12" cy="12" r="4"/>'
          : "";
  return `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${circle}<path d="${paths[key]}"/></svg>`;
}
