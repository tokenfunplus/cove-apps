const paths = {
  commands:
    "M4 12h.4m7.6 0h.4m7.6 0h.4M5 12a1 1 0 1 0-2 0 1 1 0 0 0 2 0ZM13 12a1 1 0 1 0-2 0 1 1 0 0 0 2 0ZM21 12a1 1 0 1 0-2 0 1 1 0 0 0 2 0Z",
  panelToggle: "M3 4h18v16H3zM15 4v16",
  whiteboard: "M3 3h12v12H3zM18 9h3v12H9v-3M7 9h4m-2-2v4",
  presets: "M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z",
  panelHide: "M6 6l12 12M6 18 18 6",
  redo: "M15 5l6 6-6 6m6-6H10q-6 0-6 6v2",
  blank: "M5 3h14v18H5zM9 12h6m-3-3v6",
  import: "M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5",
  appearance:
    "M12 2a10 10 0 1 0 0 20q2.7 0 1.2-3.2c-1.4-3 1.1-4.3 3.4-4.3q5.4 0 5.4-4.3C22 6 17.9 2 12 2ZM7 10h.4M11 6.8h.4M16.3 8.4h.4M7.6 15h.4",
  new: "M12 5v14M5 12h14",
  append: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M12 11v7M8.5 14.5h7",
  pageSource:
    "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M12 2.5Q4 12 12 21.5Q20 12 12 2.5",
  keep: "M5 20.5V4q0-1.5 1.5-1.5h11Q19 2.5 19 4v16.5l-7-4.7Z",
  saved: "m4 12 5 5 11-11",
  origin: "M5 3H18a1 1 0 0 1 1 1v17H6a2 2 0 0 1-2-2V4Q4 3 5 3ZM4 19q0-2 2-2h13M8 7h7M8 11h5",
  count: "M5 15V6h4M5 10h10q3 0 3-3M5 14v3M8 4h4v4H8zM16 3h4v4h-4zM3 17h4v4H3z",
  library: "M3 4h4v16H3zM7 4h4v16H7zM13 5l4-1 4 15-4 1zM3 16h8M16 16l4-1",
  related:
    "M10 13a5 5 0 0 0 7.5.4l2.3-2.3a5 5 0 1 0-7-7l-1.4 1.4M14 11a5 5 0 0 0-7.5-.4l-2.3 2.3a5 5 0 1 0 7 7l1.4-1.4",
  language: "M2 6h12M8 3v3M5 9q2 5 7 7M12 6Q10 15 3 18M12 21l5-13 5 13M14 16h6",
  resume: "M4 5v6h6M4 11a8 8 0 1 1 2 7M12 8v5l3 2",
  find: "M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5.5 5.5",
  overview: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 10h8v4H8z",
  undo: "M9 5 3 11l6 6M3 11h11q6 0 6 6v2",
  download: "M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 3v13m-5-5 5 5 5-5",
  share: "M10 19H5q-2 0-2-2V6q0-2 2-2h14q2 0 2 2v11q0 2-2 2h-3l-6 3zM8 9h8M8 13h5",
  branchTab:
    "M7 16V7M7 14q0-2 5-2t5-5M5 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM5 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM15 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
  sourcesTab: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zv14",
  aiTab: "M10 5q1 8 8 8-7 1-8 9-1-8-8-9 7 0 8-8ZM18 2q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4Z",
  source: "M5 16 17 4q1.3-1.3 3 0t0 3L8 19l-5 2zM15 6l3 3",
  removeIdea: "M3 6h18M9 6V3h6v3M5 6l1.5 15h11L19 6M10 10v7M14 10v7",
  draft: "M21 3 3 10l7 4 4 7zM10 14 21 3",
  addIdea: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 8v8M8 12h8",
  legend:
    "M9 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v6a7.5 7.5 0 0 1-13 5L3 12q0-3 3-2l3 3",
};
paths.assistant = paths.template = paths.aiTab;
paths.editIdea = paths.editBranch = paths.source;
export function decorate() {
  for (const [id, d] of Object.entries(paths)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const path =
      id === "keep" && document.getElementById("mapKind").dataset.kind === "stored" ? paths.saved : d;
    if (el.firstElementChild?.classList.contains("line-icon")) {
      if (id === "keep") el.firstElementChild.firstElementChild.setAttribute("d", path);
      continue;
    }
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    for (const [attr, value] of Object.entries({
      class: "line-icon",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-width": 1.8,
      "aria-hidden": "true",
    }))
      svg.setAttribute(attr, value);
    const shape = document.createElementNS(ns, "path");
    shape.setAttribute("d", path);
    svg.append(shape);
    if (
      [
        "commands",
        "whiteboard",
        "panelToggle",
        "panelHide",
        "append",
        "keep",
        "share",
        "resume",
        "presets",
        "appearance",
        "assistant",
        "redo",
        "source",
        "editIdea",
        "removeIdea",
        "find",
        "overview",
        "undo",
        "download",
        "language",
        "related",
        "library",
        "pageSource",
        "new",
      ].includes(id)
    ) {
      if (id !== "language" && id !== "library") el.setAttribute("aria-label", el.textContent);
      el.title = el.getAttribute("aria-label");
    }
    el.prepend(svg);
  }
}
