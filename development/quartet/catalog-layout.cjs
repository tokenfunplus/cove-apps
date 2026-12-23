"use strict";
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");

const specs = {
  split: {
    name: "Split",
    ready: ".slip",
    size: [1170, 920],
    color: "#245645",
    paper: "#e5e6da",
    headline: "See who owes what.",
    cover: [
      "Share the bill",
      "An itemized restaurant receipt with colored initials beside a large green Split wordmark.",
    ],
    page: [
      "Assign each dish",
      "An example supper in Split with four diners, itemized shares and a ledger of proposed transfers.",
    ],
    detail: [
      "Check one person’s total",
      "A personal receipt for Flynn’s Saturday lunch with item shares, fees and the amount due.",
    ],
    chat: [
      "Review a settlement in Chat",
      "A lunch receipt in the Split panel beside a saved Chat card with the amounts owed.",
    ],
  },
  "second-take": {
    name: "Second Take",
    ready: ".studio",
    size: [1160, 795],
    color: "#373936",
    paper: "#e8e5df",
    headline: "Try a different pace.",
    cover: ["Rehearse a talk", "A silver recorder with two reels and an LCD next to the Second Take title."],
    page: [
      "Practice an opening line",
      "The opening exercise in Second Take, with the recorder, target time and practice list.",
    ],
    detail: [
      "Review two takes",
      "A rehearsal review showing two versions of the same introduction and their timing.",
    ],
    chat: [
      "Try a new pace in Chat",
      "A practice session beside a saved transcript with an adjustable pace estimate.",
    ],
  },
  lumi: {
    name: "Lumi",
    ready: ".coast",
    size: [1220, 750],
    color: "#294f68",
    paper: "#e1e8e9",
    headline: "Return to a passage.",
    cover: [
      "Read at your own pace",
      "A lighthouse on the edge of a pale blue coastline beside the Lumi title.",
    ],
    page: [
      "Follow the text",
      "A seaside essay in Lumi with the current passage highlighted and reading controls below.",
    ],
    detail: [
      "Keep a thought in the margin",
      "A reader’s note on the distinctive rhythm of a lighthouse in a dark reading view.",
    ],
    chat: [
      "Enlarge a passage in Chat",
      "A narrow reading panel alongside a saved passage enlarged in a Chat card.",
    ],
  },
  marquee: {
    name: "Marquee",
    ready: ".film",
    size: [1210, 795],
    color: "#992f20",
    paper: "#ebe3d7",
    headline: "Keep the ticket.",
    cover: ["Your film journal", "Red Marquee masthead over a strip of six illustrated film posters."],
    page: [
      "Choose an evening film",
      "The Marquee program with six fictional posters, running times and moods.",
    ],
    detail: [
      "Write after the credits",
      "A dated ticket for Low Tide with a rating and a short reflection after the film.",
    ],
    chat: ["Revisit a film in Chat", "A film journal panel alongside an opened Chat card for Low Tide."],
  },
};
function image(data, mime = "png") {
  return "data:image/" + mime + ";base64," + data.toString("base64");
}
function shell(color, paper, content, css = "") {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{width:1280px;height:720px;overflow:hidden;margin:0;background:${paper};color:${color};font:19px system-ui}h1,p{margin:0}img{display:block}section{position:absolute}small{font:500 14px Menlo,monospace;letter-spacing:.1em;text-transform:uppercase}h1{font-weight:400;line-height:.96;letter-spacing:-.055em}p{font-size:29px;letter-spacing:-.025em}${css}</style><body>${content}</body></html>`;
}
async function composeCover(app, frame, source) {
  if (app === "split") {
    const slip = await frame.locator(".slip").screenshot({ animations: "disabled" });
    return shell(
      "#f7f4df",
      "#1f4c3d",
      `
      <section class="print"><div class="dots"><i></i><i></i><i></i><i></i></div>
        <h1>Split</h1><p>Share the bill.</p></section>
      <section class="slip"><img src="${image(slip)}"></section>`,
      `.print{left:96px;top:158px}.dots{display:flex;gap:9px}.dots i{width:26px;height:26px;border-radius:50%;background:#d9a683}.dots i:nth-child(2){background:#91b7af}.dots i:nth-child(3){background:#e5c675}.dots i:nth-child(4){background:#a8b9cb}
      h1{font:italic bold 198px/1 Georgia;letter-spacing:-.037em;margin:43px 0 40px -17px}p{font:38px Georgia}
      .slip{left:648px;top:50%;transform:translateY(-50%) rotate(5deg);filter:drop-shadow(24px 24px 30px #102c2566)}.slip img{width:503px}.slip:before,.slip:after{content:"";display:block;height:9px;background:linear-gradient(-45deg,#fffef9 6px,transparent 0) 0 0/16px 100%,linear-gradient(45deg,#fffef9 6px,transparent 0) 0 0/16px 100%}.slip:after{transform:rotate(180deg)}`,
    );
  }
  if (app === "second-take") {
    const deck = await frame.locator(".studio").screenshot({ animations: "disabled" });
    return shell(
      "#232620",
      "#ebeae3",
      `
      <section class="print"><b></b><h1>Second<br>Take</h1><p>Speech practice</p></section>
      <section class="deck"><img src="${image(deck)}"></section>`,
      `.print{left:73px;top:136px}b{display:block;width:95px;height:38px;background:repeating-linear-gradient(to right,#242522 0 4px,transparent 4px 10px)}
      h1{font:600 115px/.96 system-ui;letter-spacing:-.045em;margin:58px 0 50px -6px}
      p{display:flex;align-items:center;gap:15px}p:before{content:"";width:16px;height:16px;border-radius:50%;background:#cc4627}
      .deck{right:68px;top:50%;transform:translateY(-50%);box-shadow:1px 9px 9px #1f24172f,4px 50px 80px #443e3129;border-radius:21px;overflow:hidden}.deck img{width:699px}`,
    );
  }
  if (app === "marquee") {
    const art = image(await readFile(join(source, "program.webp")), "webp");
    const strip = Array.from(
      { length: 6 },
      (_, i) =>
        `<div style="background-image:url(${art});background-position:${(i % 3) * 50}% ${i < 3 ? 0 : 100}%"></div>`,
    ).join("");
    return shell(
      "#a33421",
      "#f8f3e8",
      `
      <section><p>Film journal</p><h1>Marquee</h1><div class="strip">${strip}</div></section>`,
      `section{inset:56px 97px 60px;text-align:center}p{color:#292723;font:italic 30px Georgia}h1{font:250px/.9 'Times New Roman';letter-spacing:-.045em;margin:-4px 14px 72px 0}
      .strip{display:flex;gap:38px;justify-content:center;padding:28px 0;border-block:1px solid #9e9586}
      .strip div{width:137px;height:206px;background-size:302% 201.5%}`,
    );
  }
  const art = image(await readFile(join(source, "coast.webp")), "webp");
  return shell(
    "#294f68",
    "#fcfaf1",
    `
     <section><h1>Lumi</h1><p>A quiet place to read.</p></section>
     <div><img src="${art}"></div>`,
    `section{left:94px;top:220px}h1{font:157px/1.14 Georgia;letter-spacing:-.04em;margin-left:-7px}p{font:italic 29px Georgia;letter-spacing:-.02em;margin-top:19px}
     div{position:absolute;top:50%;right:84px;transform:translateY(-50%);padding-block:50px;border-block:1px solid #9fadb0}img{width:688px;mix-blend-mode:multiply}`,
  );
}
function composePair(app, panel, card) {
  const s = specs[app];
  return shell(
    s.color,
    s.paper,
    `
    <section class="left"><small>${s.name} &nbsp; / &nbsp; Chat card</small>
    <h1>${s.headline}</h1><img src="${image(card)}" alt=""></section>
    <section class="right"><small>Chat panel</small><img src="${image(panel)}" alt=""></section>`,
    `.left{top:50%;transform:translateY(-50%);left:80px;width:624px}
    h1{font:54px/1.1 Georgia;letter-spacing:-.05em;margin:15px 0 36px}
    .right{top:26px;right:84px;width:390px}
    .right img{margin-top:12px}img{width:100%;border-radius:11px;box-shadow:0 0 0 1px #24231d14,0 12px 26px #25231a10,0 1px 2px #24231d09}`,
  );
}
function gallery(entries) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mini Apps · Catalog</title><style>
    *{box-sizing:border-box}body{margin:0 auto;color:#242921;background:#faf9f4;font:16px/1.5 system-ui;max-width:1640px;padding:36px 5vw}h1,h2{font:clamp(38px,5vw,68px)/1 Georgia;letter-spacing:-.06em;margin:40px 0 18px}h2{font-size:clamp(31px,4vw,52px)}
    nav{display:flex;gap:22px;flex-wrap:wrap;margin-top:26px}a{color:inherit;text-underline-offset:4px}main{margin-top:50px}article{padding-bottom:54px;border-top:1px solid #dddcd3}article>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 26px}
    figure{margin:0}img{display:block;width:100%;height:auto;outline:1px solid #15161016;outline-offset:-1px}figcaption{display:flex;justify-content:space-between;gap:9px;align-items:baseline;padding-top:9px}small{font-size:13px;color:#596151}figure small{display:block;margin-top:4px}p{max-width:77ch}a:focus-visible{outline:3px solid #276358;outline-offset:5px}@media(max-width:720px){article>div{grid-template-columns:1fr}body{padding:15px 5vw}nav{gap:16px}}
  </style></head><body><header><small>Cove &nbsp; / &nbsp; Mini Apps &nbsp; / &nbsp; 1.1.0</small><h1>Catalog images</h1>
    <p>Each original is a 3840 × 2160 WebP. Covers use the apps’ artwork and interface details. Page and panel captures use the Cove developer preview with fictional data. Cards run the packaged inline view with a simulated read-only Chat context.</p>
    <nav>${entries.map((e) => `<a href="#${e.app}">${e.name}</a>`).join("")}</nav></header>
    <main>${entries
      .map(
        (e) =>
          `<article id="${e.app}"><h2>${e.name}</h2><div>${e.images
            .map(
              (r) => `<figure>
      <a href="${e.app}/${r.file}"><img loading="lazy" width="3840" height="2160" src="${e.app}/${r.file}" alt="${r.alt}"></a>
      <figcaption><div>${r.caption}<small>${{ "cover.webp": "Cover", "page.webp": "Page · Light", "detail.webp": "Page · Dark", "chat.webp": "Chat card and panel" }[r.file]} &nbsp;·&nbsp; ${Math.round(r.bytes / 1000)} KB</small></div><a href="${e.app}/${r.file}" aria-label="Full size · ${e.name} · ${r.caption}">Full size</a></figcaption></figure>`,
            )
            .join("")}</div></article>`,
      )
      .join("")}</main></body></html>`;
}
module.exports = { specs, composeCover, composePair, gallery };
