"use strict";
function download(name, addr) {
  const a = document.createElement("a");
  a.download = name;
  a.href = addr;
  document.body.append(a);
  a.click();
  a.remove();
  if (addr.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(addr), 10000);
}
async function saveText(name, text) {
  if (!host) {
    download(name, URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })));
    return true;
  }
  try {
    const result = await host.files.save({ name, text });
    return notifySave(result);
  } catch {
    say("File unavailable. Allow Save files for Gather in Cove and try again.");
    return false;
  }
}
function notifySave(result) {
  say(result?.downloaded ? "Download started" : "Cancelled. Your event is unchanged.");
  return !!result?.downloaded;
}
async function saveMedia(name, url) {
  if (!host) {
    download(name, url);
    return true;
  }
  if (!can("media.export")) return say("Use the Mac app to export this file.");
  try {
    return notifySave(await host.media.export({ name, dataUrl: url }));
  } catch {
    say("Export unavailable. Check Save files access in Cove or choose a smaller print set.");
    return false;
  }
}
function savePhoto() {
  return saveMedia("Gather-venue.png", threeView.canvas.toDataURL("image/png"));
}
function rosterCSV(p) {
  let data = indexPlan(p);
  const safe = (s) => (/^[\s]*[=+@-]/.test(s) ? "'" + s : s);
  return (
    "\uFEFF" +
    [
      ["Name", "Group", "RSVP", "Meal", "Table", "Seat", "Arrived"],
      ...p.guests.map((g) => {
        let a = data.seated.get(g.id);
        return [
          g.name,
          g.group,
          g.rsvp,
          g.meal,
          a?.t.name || "",
          a ? String(a.j + 1) : "",
          g.arrived ? "Yes" : "No",
        ].map(safe);
      }),
    ]
      .map(csvLine)
      .join("\r\n")
  );
}
function stationery(p, kind, index) {
  const { going, seated, by } = indexPlan(p),
    ink = "#552138",
    gold = "#b79762",
    dark = "#42332d",
    wide = kind === "plan",
    w = wide ? 2106 : 1488,
    h = wide ? 1488 : 2106;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  let c = cv.getContext("2d");
  c.fillStyle = "#fffefa";
  c.fillRect(0, 0, w, h);
  function pageHeader(title) {
    art(c, 3, w / 2, 82, 262, 138);
    letter(c, p.name, w / 2, 192, "italic 85px Display,Georgia", ink, w - 145);
    letter(
      c,
      title + (p.day ? "    ·    " + dateText(p.day) : ""),
      w / 2,
      275,
      "500 27px GatherText",
      dark,
    );
    flourishes(c, w / 2, 330, 170, gold);
  }
  function card(x, y, cw, ch, label, foot) {
    c.save();
    c.translate(x + cw / 2, y + ch / 2);
    rect(c, 0, 0, cw - 3, ch - 3, 0, null, "#c8c1b8", 1);
    rect(c, 0, 0, cw - 36, ch - 36, 0, null, gold, 2);
    art(c, 3, 0, -ch * 0.3, ch * 0.61, ch * 0.3);
    const face = "italic " + Math.round(Math.min(ch * 0.193, 125)) + "px Display,Georgia";
    c.font = face;
    if (c.measureText(label).width > 1.48 * (cw - 105) && Array.from(label).length > 9) {
      const chars = Array.from(label),
        middle = Math.floor(chars.length / 2);
      let at = middle;
      for (let i = 0; i < middle / 2; i++) {
        if (chars[middle + i] === " ") {
          at = middle + i;
          break;
        }
        if (chars[middle - i] === " ") {
          at = middle - i;
          break;
        }
      }
      let smaller = "italic " + Math.round(ch * 0.123) + "px Display,Georgia";
      letter(c, chars.slice(0, at).join("").trim(), 0, -ch * 0.081, smaller, ink, cw - 98);
      letter(c, chars.slice(at).join("").trim(), 0, ch * 0.045, smaller, ink, cw - 98);
    } else letter(c, label, 0, -ch * 0.02, face, ink, cw - 105);
    flourishes(c, 0, ch * 0.15, cw * 0.16, gold);
    letter(c, foot, 0, ch * 0.285, "500 " + Math.round(ch * 0.053) + "px GatherText,Arial", dark, cw - 110);
    c.restore();
  }
  if (kind === "plan") {
    pageHeader("Seating plan");
    let img = mapCanvas(p, Math.min(2.6, 3200 / p.w, 2600 / p.h)),
      ratio = Math.min((w - 100) / img.width, (h - 450) / img.height);
    c.drawImage(img, (w - img.width * ratio) / 2, 377, img.width * ratio, img.height * ratio);
  } else if (kind === "directory") {
    pageHeader("Find your table");
    for (let [j, t] of p.tables.slice(index * 4, index * 4 + 4).entries()) {
      let x = w / 4 + ((j % 2) * w) / 2,
        y = 427 + Math.floor(j / 2) * 822;
      letter(c, t.name, x, y, "italic 59px Display,Georgia", ink, 615);
      for (let [k, id] of t.seats.entries())
        letter(
          c,
          pad(k + 1) + "    " + (by.get(id)?.name || "—"),
          x,
          y + (k + 1) * 51 + 14,
          "28px GatherText,Arial",
          dark,
          617,
        );
    }
  } else if (kind === "signs") {
    for (let [i, t] of p.tables.slice(index * 4, index * 4 + 4).entries())
      card(70 + (i % 2) * 674, 55 + Math.floor(i / 2) * 998, 674, 998, t.name, p.name);
  } else if (kind === "cards") {
    for (let [i, g] of going.slice(index * 10, index * 10 + 10).entries()) {
      let a = seated.get(g.id);
      card(
        70 + (i % 2) * 674,
        55 + Math.floor(i / 2) * 399,
        674,
        399,
        g.name,
        a ? a.t.name + "    ·    Seat " + (a.j + 1) : "Seat pending",
      );
    }
  } else {
    pageHeader("Arrival list");
    function printRow(arr, y, header = false) {
      const xs = [67, 535, 827, 1110, 1320, 1450];
      c.strokeStyle = "#dacdbb";
      c.beginPath();
      c.moveTo(60, y + 30);
      c.lineTo(w - 60, y + 30);
      c.stroke();
      for (let i = 0; i < 5; i++) {
        if (i === 4 && !header) {
          rect(c, xs[i] + 43, y, 32, 32, 4, null, gold, 2);
          if (arr[4]) letter(c, "×", xs[i] + 43, y, "36px Arial", ink);
          continue;
        }
        c.font = (header ? "600 " : "") + "25px GatherText, Arial";
        c.fillStyle = header ? ink : dark;
        c.textBaseline = "middle";
        c.textAlign = "left";
        c.fillText(arr[i], xs[i], y, xs[i + 1] - xs[i] - 28);
      }
    }
    printRow(["Guest", "Table · seat", "Group", "Meal", "Arrived"], 409, true);
    for (let [j, g] of [...going]
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(index * 25, index * 25 + 25)
      .entries())
      printRow([g.name, spot(g), g.group, g.meal, g.arrived], 470 + 61 * j);
  }
  if (!["cards", "signs"].includes(kind))
    letter(c, "Gather    /    " + (index + 1), w / 2, h - 43, "italic 27px Display,Georgia", ink);
  return cv;
}
function printing() {
  const items = [
    ["plan", "Floor plan", 1],
    ["directory", "Seat directory", Math.ceil(p.tables.length / 4)],
    ["signs", "Table signs", Math.ceil(p.tables.length / 4)],
    ["cards", "Place cards", Math.ceil(I.going.length / 10)],
    ["roll", "Check-in list", Math.ceil(I.going.length / 25)],
  ];
  let available = items.filter((x) => x[2]),
    which = 0,
    idx = 0;
  function update() {
    let [kind, label, count] = available[which];
    modal(
      "Print & export",
      options(
        "printmode",
        available.map((a) => a[1]),
        label,
      ) +
        '<div id="proof" style="border-radius:10px;padding:14px;background:var(--soft);text-align:center"></div>' +
        (count > 1
          ? '<div class="row">' +
            ic("prev", "ChevronLeft", "Previous page") +
            "<small>Sheet " +
            (idx + 1) +
            " of " +
            count +
            " · A4</small>" +
            ic("next", "ChevronRight", "Next page") +
            "</div>"
          : "") +
        (I.left.length && kind === "cards"
          ? flag(I.left.length + " place cards will say Seat pending.")
          : "") +
        (issues(p).length
          ? explain("Review " + issues(p).length + " plan warnings before printing.")
          : "") +
        '<div class="line wrap">' +
        btn("csv", "Guest CSV", "FileSpreadsheet") +
        btn("png", "Plan PNG", "Map") +
        "</div>",
      btn("close", "Close") +
        btn(
          "pdf",
          "Save PDF · " + count + (count === 1 ? " page" : " pages"),
          "Download",
          "btn solid push",
        ),
      async (k, v) => {
        if (k === "printmode") {
          which = +v;
          idx = 0;
          update();
        }
        if (k === "prev" || k === "next") {
          idx = (idx + count + (k === "prev" ? -1 : 1)) % count;
          update();
        }
        if (k === "csv") return saveText("Gather-guests.csv", rosterCSV(p));
        if (k === "png")
          return saveMedia(
            "Gather-plan.png",
            mapCanvas(p, Math.min(3.4, 3700 / p.w, 3700 / p.h)).toDataURL(),
          );
        if (k === "pdf") {
          let num = phase,
            el = $("[data-do=pdf]"),
            caption = el.innerHTML;
          el.disabled = true;
          try {
            const doc = await PDFLib.PDFDocument.create();
            for (let i = 0; i < count; i++) {
              if (num !== phase) return;
              el.textContent = "Preparing " + (i + 1) + " / " + count;
              let cv = stationery(p, kind, i),
                img = await doc.embedJpg(cv.toDataURL("image/jpeg", 0.92));
              let page = doc.addPage(kind === "plan" ? [841.89, 595.28] : [595.28, 841.89]);
              page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
              cv.width = cv.height = 1;
              await new Promise((resolve) => setTimeout(resolve, 0));
            }
            let url = await doc.saveAsBase64({ dataUri: true });
            if (phase === num) await saveMedia("Gather-" + kind + ".pdf", url);
          } finally {
            el.disabled = false;
            el.innerHTML = caption;
          }
        }
      },
      645,
    );
    let cv = stationery(p, kind, idx);
    cv.style.cssText = "object-fit:contain;width:100%;max-height:36vh;display:block";
    $("#proof").append(cv);
  }
  update();
}
