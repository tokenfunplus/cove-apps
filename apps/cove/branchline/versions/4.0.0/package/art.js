// Original artwork for the map root. Keep all geometry local to the SVG.
const ns = "http://www.w3.org/2000/svg";
function shape(parent, name, attributes) {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent?.append(node);
  return node;
}
// Inspect titles and branch labels only. Never send text out for classification.
const subjects = [
  [
    "travel",
    /\b(travel|trips?|flights?|hotel|tours?|itinerary|holiday|vacation|journey|tourism)\b|\u65c5\u6e38|\u65c5\u884c|\u884c\u7a0b|\u51fa\u6e38|\u9152\u5e97|\u673a\u7968|\u5047\u671f|\u81ea\u9a7e|\u653b\u7565/iu,
  ],
  [
    "reading",
    /\b(reading|books?|novels?|chapters?|bookstore|library|literature)\b|\u4e66\u5c55|\u9605\u8bfb|\u8bfb\u4e66|\u6587\u5b66|\u56fe\u4e66|\u5c0f\u8bf4|\u7ae0\u8282/iu,
  ],
  [
    "meeting",
    /\b(meetings?|minutes|agenda|standup|retrospective|team sync|interview|workshop|discussion)\b|\u4f1a\u8bae|\u7eaa\u8981|\u4f8b\u4f1a|\u5468\u4f1a|\u5927\u4f1a|\u8bbf\u8c08|\u8ba8\u8bba|\u590d\u76d8/iu,
  ],
  [
    "project",
    /\b(projects?|milestones?|planning|plan|roadmap|sprints?|launch|product|release|delivery|deadlines?|backlog|tasks?)\b|\u9879\u76ee|\u4ea7\u54c1|\u8def\u7ebf\u56fe|\u8ba1\u5212|\u5f00\u53d1|\u5de5\u671f|\u9700\u6c42|\u4efb\u52a1|\u53d1\u5e03/iu,
  ],
  [
    "research",
    /\b(research|experiment|paper|lab|biology|course|learning|study|studying|science|data|analysis)\b|\u7814\u7a76|\u8bba\u6587|\u5b9e\u9a8c|\u5b66\u4e60|\u8bfe\u7a0b|\u79d1\u5b66|\u6570\u636e|\u5206\u6790/iu,
  ],
];

export function subjectOf(map) {
  for (const label of [map.title, map.routes?.map((r) => r.name).join(" ")]) {
    const match = label && subjects.find(([, test]) => test.test(label));
    if (match) return match[0];
  }
  return "ideas";
}

function illustration(subject, path) {
  switch (subject) {
    case "travel":
      path("M21 37 49 27 80 40 109 30 118 89 86 102 55 89 24 99Z", "#fff3d9");
      path("M49 27 80 40 86 102 55 89Z", "#ffffff");
      path("M23 66 35 59 43 64 52 54 60 60 52 71 36 76 26 88Z", "#83d5ba");
      path("M82 72 95 55 104 60 112 49 118 89 86 102Z", "#80d9e5");
      path("M95 85q-14-16-23-8t-23 4q-15-6-11-33", "none", { "stroke-dasharray": "3 4" });
      path("M61 69Q39 44 40 30a21 21 0 1 1 42 0Q82 45 61 69Z", "#ff816e");
      path("M61 40a10 10 0 1 1 0-20 10 10 0 0 1 0 20Z", "#fff3d9");
      path("M71 76 105 64 102 99 93 91 86 104 79 100 86 87Z", "#a693fa");
      path("M105 64 86 87", "#8a78df");
      break;
    case "meeting":
      path("M23 52q0-13 13-13h44q14 0 14 13v25q0 13-14 13H55l-20 14 3-14h-2q-13 0-13-13Z", "#7660d5");
      path("M18 46q0-13 13-13h44q14 0 14 13v25q0 13-14 13H50L30 98l3-14h-2q-13 0-13-13Z", "#a99aff");
      path("M30 52h40m-40 9h30m-30 9h19", "none", { "stroke-width": 3, stroke: "#fff8eb" });
      path("M55 25q0-11 11-11h39q11 0 11 11v23q0 11-11 11h-2l2 12-16-12H66q-11 0-11-11Z", "#ffd269");
      path("M70 36h1m14 0h1m14 0h1", "none", { "stroke-width": 6 });
      path("M98 72a18 18 0 1 1 0 36 18 18 0 0 1 0-36Z", "#5ed2b4");
      path("M89 90l6 6 12-13", "none", { "stroke-width": 3 });
      break;
    case "project":
      path("M33 18H84q8 0 8 8v72q0 8-8 8H33q-8 0-8-8V26q0-8 8-8Z", "#7961d5");
      path("M30 15H84q8 0 8 8v70q0 8-8 8H30q-8 0-8-8V23q0-8 8-8Z", "#a693fa");
      path("M30 25H84V93H30Z", "#fff9e9");
      path("M43 27v-8q0-4 4-4h4a6 6 0 0 1 12 0h4q4 0 4 4v8Z", "#ffd06d");
      path("M37 42l4 4 6-9m-10 23 4 4 6-9m-10 24 4 4 6-9", "none", {
        stroke: "#08796a",
        "stroke-width": 3,
      });
      path("M54 42h22M54 60h18M54 79h13", "none", { "stroke-width": 2.5 });
      path("M72 98l1-16 30-51 13 8-30 51Z", "#ffce6b");
      path("M103 31l4-7q2-3 5-1l7 4q3 2 1 5l-4 7Z", "#ff9085");
      path("M72 98l1-16 13 8Z", "#fff5da");
      path("M72 98l1-7 5 3Z", "#292543");
      path("M85 74l17-30", "none", { stroke: "#fff8e9", "stroke-width": 2.2 });
      break;
    case "research":
      path("M32 36h28v7h-4v30l15 21q7 12-6 12H28q-13 0-7-12l15-21V43h-4Z", "#e0fbff");
      path("M31 81q9-4 16 0t14 0l10 13q7 12-6 12H28q-13 0-7-12Z", "#63d4bb");
      path("M37 51h8m-8 8h5m-5 8h8");
      path("M75 18a30 30 0 1 1 0 60 30 30 0 0 1 0-60Z", "#afa0ff");
      path("M75 25a23 23 0 1 1 0 46 23 23 0 0 1 0-46Z", "#f3f3ff");
      path("M95 71l6-5 20 24q4 5-1 9l-4 3q-4 3-8-2L89 76Z", "#ffd36a");
      path("M63 59V47h5v12Zm10 0V37h5v22Zm10 0V42h5v17Z", "#8edbd4");
      path("M65 34Q55 40 57 50", "none", { "stroke-width": 3, stroke: "white" });
      break;
    default:
      path("M49 85C49 69 25 64 25 43a36 33 0 0 1 72 0c0 21-23 26-23 42Z", "#ffcf61");
      path("M37 48Q34 26 54 21", "none", { stroke: "#fff5d1", "stroke-width": 4 });
      path("M56 83 50 55Q48 47 44 51c-3 5 12 12 18 2 6 10 21 3 18-2q-4-4-6 4l-6 28", "none", {
        "stroke-width": 2.4,
      });
      path("M47 84h29v9q0 11-14 14-15-3-15-14Z", "#b8aaf8");
      path("M46 90h31m-29 7h26", "none", { "stroke-width": 3 });
      path("M100 53q0 20 21 22-21 1-21 22-2-21-21-22 19-2 21-22Z", "#6bd6bb");
      path("M103 22l6-9m0 20 12-2m-12 11 11 5");
  }
}

export function sourceArt(map) {
  const svg = shape(null, "svg", {
    viewBox: "0 0 136 128",
    fill: "none",
    "aria-hidden": true,
    stroke: "#292543",
    "stroke-width": 1.8,
    "stroke-linejoin": "round",
    "stroke-linecap": "round",
  });
  const path = (d, fill = "none", other = {}) => shape(svg, "path", { d, fill, ...other });
  shape(svg, "ellipse", {
    cx: 68,
    cy: 105,
    rx: 52,
    ry: 10,
    stroke: "none",
    fill: "#52459D",
    "fill-opacity": 0.13,
  });
  path("M28 71Q9 54 19 32Q33 41 32 64M26 66Q14 47 8 52Q6 63 26 70", "#60CDB3");
  path("M28 70L22 45M22 64L14 56", "none", { "stroke-width": 1.2 });
  path("M95 58Q102 23 117 24Q122 40 100 57M99 63Q114 39 129 43Q129 56 99 63", "#86D6A2");
  path("M100 57L113 33M103 59L120 48", "none", { "stroke-width": 1.2 });
  const subject = subjectOf(map);
  svg.dataset.subject = subject;
  if (subject !== "reading") {
    illustration(subject, path);
    path("M14 79v10m-5-5h10M123 17v8m-4-4h8", "none", { stroke: "#8874e3", "stroke-width": 2.5 });
    return svg;
  }
  function book(x, y, w, cover, spine, tab) {
    const group = shape(svg, "g", {
      transform: "translate(" + x + " " + y + ") scale(" + w / 94 + " 1)",
    });
    const line = (d, fill = "none", extra = {}) => shape(group, "path", { d, fill, ...extra });
    line("M4 13L40 0L93 11Q96 13 93 16L91 17V28Q96 28 94 31L55 46L5 35Q-2 34 0 21Q0 15 4 13Z", cover);
    line("M54 25L93 11Q96 13 93 16L91 17V28Q96 28 94 31L55 46L4 35Q-2 33 0 21Q0 15 4 13Z", spine);
    line("M56 28L92 15Q88 21 92 28L56 42Q53 36 56 28Z", "#FFF9DF");
    line("M62 31L81 24M68 34L88 26", "none", { stroke: "#BC9D77", "stroke-width": 1 });
    line("M6 18L48 27", "none", { stroke: "white", "stroke-width": 1.25, opacity: 0.6 });
    line("M10 20L10 32M14 21L14 33M43 28L43 38", "none", { "stroke-width": 1.35 });
    if (tab) line("M68 26L77 22L80 40L75 38L71 44Z", tab, { "stroke-width": 1.5 });
  }
  book(20, 66, 99, "#56C5B0", "#32A990");
  book(14, 48, 97, "#FFDA80", "#FFAE51", "#E9785E");
  book(24, 29, 94, "#A997FB", "#7962DC", "#FFD874");
  path("M36 43L65 33L106 42L78 52Z", "none", { stroke: "#E8E1FF", "stroke-width": 1.2 });
  path("M52 43L66 38L89 43L75 48Z", "#FFF5DF", { "stroke-width": 1.4 });
  path("M41 7Q42 19 52 20Q42 22 41 32Q39 22 29 20Q39 18 41 7Z", "#FFD15D");
  path("M90 6Q90 13 97 14Q90 15 90 22Q89 15 83 14Q89 13 90 6Z", "#FF966D");
  path("M8 76V85M4 80H12M119 86V96M114 91H124", "none", { stroke: "#8874E3", "stroke-width": 2.5 });
  if (map.sources?.length > 1) path("M100 39L107 12L113 6L116 15L108 41Z", "#FFD15D");
  return svg;
}
