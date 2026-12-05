const UI = (() => {
  const symbols = {
    scan: "M8 3H4v4m12-4h4v4M4 17v4h4m12-4v4h-4M5 12h14",
    add: "M12 5v14M5 12h14",
    close: "m6 6 12 12M18 6 6 18",
    next: "m9 5 7 7-7 7",
    back: "m15 5-7 7 7 7",
    arrow: "M4 12h15m-6-6 6 6-6 6",
    check: "m4 12 5 5L20 6",
    share: "M9 6h9v9M18 6 8 16M6 8H4v12h13v-2",
    file: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h6",
    grid: "M3 5h18v15H3zM3 10h18M9 5v15",
    quote: "M5 8h6v6H7l-2 4zm10 0h6v6h-4l-2 4z",
    search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-2 5 6 6",
    edit: "m4 16 12-12 4 4L8 20l-5 1z",
    clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-5v6l4 2",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15",
    chat: "M3 4h18v13H9l-6 4z",
    paste: "M8 5H5v16h14V5h-3M9 3h6v5H9z",
    list: "M4 6h3m3 0h10M4 12h3m3 0h10M4 18h3m3 0h10",
    spark: "m12 3 2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1z",
    loop: "M4 9a8 8 0 1 1 0 7M4 3v6h6",
    info: "M12 10v7m0-11v1",
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const icon = (k) =>
    '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    symbols[k] +
    '"/></svg>';
  const button = (action, label, k = "", cls = "", extra = "") =>
    '<button type="button" data-action="' +
    action +
    '" class="btn ' +
    cls +
    '" ' +
    extra +
    ">" +
    (k ? icon(k) : "") +
    esc(label) +
    "</button>";
  const ib = (action, label, k, extra = "") =>
    '<button class="ib" type="button" data-action="' +
    action +
    '" aria-label="' +
    esc(label) +
    '" title="' +
    esc(label) +
    '" ' +
    extra +
    ">" +
    icon(k) +
    "</button>";
  const brand = () =>
    '<div class="brand"><img src="assets/icon.png" width="34" height="34" alt=""><b>' +
    L("Rowmark", "归列") +
    "</b></div>";
  function mark(quote, evidence) {
    if (!evidence || !quote.includes(evidence)) return esc(quote);
    const at = quote.indexOf(evidence);
    return (
      esc(quote.slice(0, at)) +
      "<mark>" +
      esc(evidence) +
      "</mark>" +
      esc(quote.slice(at + evidence.length))
    );
  }
  function notify(message) {
    const t = document.querySelector("#toast");
    t.textContent = message;
    t.classList.add("visible");
    clearTimeout(notify.timeout);
    notify.timeout = setTimeout(() => t.classList.remove("visible"), 4800);
  }
  return { esc, icon, button, ib, brand, mark, notify };
})();
