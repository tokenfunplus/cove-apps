"use strict";

window.makePrint = (() => {
  const palettes=[
    ['#362a26','#68584a','#fff9ee','#a63925','#f4e3d3','#fbcec1'],
    ['#283e30','#4c6050','#f2f4e8','#9e372e','#cfe3d0','#fbcdb0'],
    ['#fff4dc','#d5d9d9','#182637','#f1b797','#364969','#763018']
  ]
  // City and stage names are shared with the app. The remaining copy is set
  // for the space available on the printed card, including the three date columns.
  const copy = {
    en: {
      notes:"Field notes", variety:"Somei-yoshino", art:"AI artwork", photo:"Photo",
      first:"First flowering", full:"Full bloom", next:"Second visit", open:"Open",
      gap:"Visit gap", elapsed:"Elapsed", duration:n => n + (n === 1 ? " day" : " days"),
      journal:"FIELD JOURNAL", reference:"JMA REFERENCE", span:"First flowering to full bloom",
      credit:"Dates from JMA   ·   AI artwork"
    },
    zh: {
      notes:"\u89c2\u5bdf\u624b\u8bb0", variety:"\u67d3\u4e95\u5409\u91ce\u6a31", art:"AI \u751f\u6210\u56fe\u50cf", photo:"\u7167\u7247",
      first:"\u521d\u82b1\u65e5", full:"\u76db\u82b1\u65e5", next:"\u7b2c\u4e8c\u6b21\u89c2\u5bdf", open:"\u5f85\u8bb0\u5f55",
      gap:"\u89c2\u5bdf\u95f4\u9694", elapsed:"\u95f4\u9694\u5929\u6570", duration:n => n + "\u5929",
      journal:"\u82b1\u671f\u65e5\u8bb0", reference:"\u65e5\u672c\u6c14\u8c61\u5385\u89c2\u6d4b\u8bb0\u5f55", span:"\u4ece\u521d\u82b1\u5230\u76db\u82b1",
      credit:"\u65e5\u671f\u6765\u81ea\u65e5\u672c\u6c14\u8c61\u5385\uff08JMA\uff09   ·   AI \u751f\u6210\u56fe\u50cf"
    },
    ja: {
      notes:"\u89b3\u5bdf\u8a18\u9332", variety:"\u30bd\u30e1\u30a4\u30e8\u30b7\u30ce", art:"AI\u751f\u6210\u753b\u50cf", photo:"\u5199\u771f",
      first:"\u958b\u82b1\u65e5", full:"\u6e80\u958b\u65e5", next:"2\u56de\u76ee\u306e\u89b3\u5bdf", open:"\u672a\u8a18\u9332",
      gap:"\u89b3\u5bdf\u9593\u9694", elapsed:"\u7d4c\u904e\u65e5\u6570", duration:n => n + "\u65e5\u9593",
      journal:"\u89b3\u5bdf\u65e5\u8a8c", reference:"\u6c17\u8c61\u5e81\u306e\u89b3\u6e2c\u8a18\u9332", span:"\u958b\u82b1\u304b\u3089\u6e80\u958b\u307e\u3067",
      credit:"\u65e5\u4ed8\u306f\u6c17\u8c61\u5e81\u306e\u89b3\u6e2c\u8a18\u9332\u3088\u308a   ·   AI\u751f\u6210\u753b\u50cf"
    },
    es: {
      notes:"Notas de campo", variety:"Somei-yoshino", art:"Imagen generada por IA", photo:"Foto",
      first:"Inicio de floración", full:"Plena floración", next:"Segunda visita", open:"Pendiente",
      gap:"Entre visitas", elapsed:"Intervalo", duration:n => n + (n === 1 ? " día" : " días"),
      journal:"DIARIO DE CAMPO", reference:"DATOS DE LA JMA", span:"Del inicio a la plena floración",
      credit:"Fechas de la JMA   ·   Imagen generada por IA"
    }
  };
  const faces = {
    zh: [
      "Georgia, 'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Noto Serif SC', SimSun, 'PingFang SC', serif",
      "Geist, Arial, 'PingFang SC', 'Noto Sans CJK SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    ],
    ja: [
      "Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', 'Noto Serif JP', 'Hiragino Sans', serif",
      "Geist, Arial, 'Hiragino Sans', 'Yu Gothic', 'Noto Sans CJK JP', 'Noto Sans JP', Meiryo, sans-serif"
    ]
  };
  const latin = ["Georgia, 'Times New Roman', serif", "Geist, Arial, sans-serif"];
  const current = new WeakMap();
  const illustrations = [];

  function stamp(c, x, y, paper, vermilion) {
    c.save();
    c.translate(x, y);
    c.rotate(0.052);
    c.strokeStyle = c.fillStyle = vermilion;
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(-57, -57, 114, 114, 13);
    c.stroke();
    c.beginPath();
    c.roundRect(-49, -49, 98, 98, 8);
    c.fill();
    c.fillStyle = paper;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.moveTo(0, -4);
      c.quadraticCurveTo(-25, -24, -8, -41);
      c.lineTo(0, -34);
      c.lineTo(8, -41);
      c.quadraticCurveTo(25, -24, 0, -4);
      c.fill();
      c.rotate(2 * Math.PI / 5);
    }
    c.restore();
  }

  // A light, repeatable paper texture on the unprinted margins.
  let fibers;
  function paperStock(c) {
    if (!fibers) {
      fibers = document.createElement("canvas");
      fibers.width = fibers.height = 258;
      const g = fibers.getContext('2d');
      let seed = 23;
      const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
      for (let i=0;i<4400;i++) {
        const x=258*rand(), y=258*rand();
        g.strokeStyle=i%2?'rgba(94,60,22,.048)':'rgba(255,255,235,.041)';
        g.beginPath();g.moveTo(x,y);
        g.lineTo(x+5*rand()-2,y+3*rand()-1);g.stroke();
      }
    }
    c.fillStyle=c.createPattern(fibers,'repeat');
    c.fillRect(0,0,1200,1500);
  }

  function printPhoto(c, image, x, width, transparent, halo, fit) {
    const y = 305, h = 750;
    const w0 = image.naturalWidth, h0 = image.naturalHeight;
    // Cutouts retain the full silhouette. A photograph fills the paper window.
    const scale = transparent || fit ? Math.min(width / w0, h / h0) : Math.max(width / w0, h / h0);
    const w = w0 * scale, height = h0 * scale;
    c.save();
    c.beginPath();
    c.rect(x, y, width, h);
    c.clip();
    if (transparent) {
      c.fillStyle = halo;
      c.beginPath();
      c.arc(x + width / 2, y + h / 2, Math.min(width, h) * 0.44, 0, 2 * Math.PI);
      c.fill();
    }
    c.drawImage(image, x + (width - w) / 2, y + (h - height) / 2, w, height);
    c.restore();
    if (!transparent) {
      c.strokeStyle = "#a5ab98";
      c.lineWidth = 2;
      c.strokeRect(x - 9, y - 9, width + 18, h + 18);
    }
  }

  return async function makePrint(canvas, { city, year, first, full, visits = [], edition=0, dedication='', fit=false }) {
    const [ink,quiet,paper,vermilion,halo,highlight]=palettes[edition];
    const job = {};
    current.set(canvas, job);
    const personal = visits.length > 0;
    const [a, b] = visits;
    const shots = [];
    let missing = false;
    for (const visit of visits) {
      if (!visit.photoId) continue;
      try {
        const url = await photos.read(visit.photoId);
        if (url) shots.push({ image: await photos.load(url), png: url.startsWith("data:image/png;"), visit });
        else missing = true;
      } catch {
        missing = true;
      }
    }
    let scene;
    if (!shots.length) {
      illustrations[edition] ??= photos.load(window.EDITIONS[edition]);
      scene = await illustrations[edition];
    }
    // A newer station selection may have rendered during a phone transfer.
    if (current.get(canvas) !== job) return { missing };
    const lang = typeof uiLang === "string" && Object.hasOwn(copy, uiLang) ? uiLang : "en";
    const words = copy[lang];
    const [serif, sans] = faces[lang] || latin;
    const cjk = lang === "zh" || lang === "ja";
    const name = value => lang === "en" ? value : tr(value);
    const yearLabel = value => String(value) + (cjk ? "\u5e74" : "");
    function dateLabel(iso, withYear = true) {
      if (lang === "en") return fmt(iso, withYear);
      if (cjk) {
        const [y,m,d] = iso.split("-");
        return (withYear ? yearLabel(y) : "") + Number(m) + "\u6708" + Number(d) + "\u65e5";
      }
      return new Date(day(iso) * 86400000).toLocaleDateString("es-ES", {
        day:"numeric", month:"short", year:withYear ? "numeric" : undefined, timeZone:"UTC"
      });
    }
    canvas.width = 1200;
    canvas.height = 1500;
    const c = canvas.getContext("2d");
    c.fillStyle = paper;
    c.fillRect(0, 0, 1200, 1500);
    paperStock(c);
    c.imageSmoothingQuality = "high";

    function type(text, x, y, width, size, font = serif, style = "", align = "left", color = ink, tracking = 0) {
      c.textAlign = align;
      c.fillStyle = color;
      c.letterSpacing = tracking + "px";
      c.font = style + " " + size + "px " + font;
      const measured = c.measureText(text).width;
      if (measured > width) c.font = style + " " + Math.floor(size * width / measured) + "px " + font;
      c.fillText(text, x, y, width);
      c.letterSpacing = "0px";
    }

    function rule(x, y, end) {
      c.fillStyle = "#a5ab98";
      c.fillRect(x, y, end - x, 2);
    }

    function label(text, x, y, width, align = "left") {
      type(text.toUpperCase(), x, y, width, 33, sans, "600", align, quiet, 3);
    }

    // Keep a clean paper margin. Preserve the photograph's original aspect ratio.
    if (scene) {
      const y = 283, w = 1088, h = personal ? 794 : 871;
      const k = Math.max(w / scene.naturalWidth, h / scene.naturalHeight);
      const sw = w/k, sh=h/k;
      c.drawImage(scene,(scene.naturalWidth-sw)/2,(scene.naturalHeight-sh)/2,sw,sh,56,y,w,h);
      c.strokeStyle = "#150d0924";
      c.lineWidth=2;
      c.strokeRect(57,y+1,w-2,h-2);
      if (personal) type(words.art, 600, 1123, 920, 32, sans, "500", "center", quiet, 1);
    } else if (shots.length === 2) {
      shots.forEach((shot, i) => printPhoto(c, shot.image, 78 + i * 536, 508, shot.png, halo, fit));
    } else {
      printPhoto(c, shots[0].image, 78, 1044, shots[0].png, halo, fit);
      if (b) type(words.photo + " · " + dateLabel(shots[0].visit.date), 600, 1110, 950, 33, sans, "500", "center", quiet);
    }

    label("Petal Press", 68, 83, 300);
    const section = personal ? words.notes : words.variety;
    let ruleEnd = personal ? 836 : 765;
    if (lang !== "en") {
      c.font = "600 33px " + sans;
      c.letterSpacing = "3px";
      ruleEnd = 1134 - Math.min(358, c.measureText(section.toUpperCase()).width) - 46;
    }
    rule(354, 70, ruleEnd);
    label(section, 1134, 83, 358, "right");
    stamp(c, 1072, 183, "#fff7e9", edition===2 ? "#c94e38" : "#ae3925");

    const heading = personal ? a.tree : name(city);
    const yearText = personal ? a.date.slice(0, 4) : String(year);
    const sameYear = !b || b.date.slice(0, 4) === yearText;
    const showYear = !personal || (sameYear && [...heading].length <= 10);
    const titleWidth = showYear ? 648 : 915;
    const emphasis = cjk ? "" : "italic";
    c.font = emphasis + " 78px " + serif;
    if (personal && c.measureText(heading).width > titleWidth) {
      const parts = [...heading];
      let split = Math.round(parts.length / 2);
      const space = parts.findIndex((char, i) => char === " " && i >= split - 3 && i <= split + 3);
      if (space > 0) split = space;
      type(parts.slice(0, split).join("").trim(), 65, 164, titleWidth, 77, serif, emphasis);
      type(parts.slice(split).join("").trim(), 65, 246, titleWidth, 77, serif, emphasis);
    } else {
      type(heading, 61, cjk ? 230 : 235, titleWidth, cjk ? 138 : 155, serif, personal ? emphasis : "");
    }
    if (showYear) type(yearLabel(yearText), 957, 216, 230, 87, serif, "", "right");

    const dateY = personal ? 1280 : 1336;
    const left = personal ? a.date : first;
    const right = personal ? b?.date : full;
    const days = right ? day(right) - day(left) : null;
    label(personal ? name(a.stage) : words.first, 68, dateY - 94, 373);
    label(personal ? (b?.stage ? name(b.stage) : words.next) : words.full, 1134, dateY - 94, 373, "right");
    type(dateLabel(left, !showYear), 64, dateY, 350, 84);
    if (right) {
      type(dateLabel(right, !showYear), 1135, dateY, 350, 84, serif, "", "right");
      label(personal ? words.gap : words.elapsed, 600, dateY - 94, 275, "center");
      type(words.duration(days), 600, dateY, 277, 77, serif, emphasis, "center", vermilion);
    } else {
      type(words.open, 1134, dateY, 365, 77, serif, emphasis, "right", quiet);
      rule(480, dateY - 40, 720);
    }
    if (personal) {
      c.fillStyle = ink;
      c.fillRect(0, 1342, 1200, 158);
      if (dedication) {
        type(words.journal, 600, 1396, 960, 30, sans, "600", "center", highlight, 3);
        type(dedication, 600, 1465, 1080, 47, serif, emphasis, "center", paper);
        return {missing};
      }
      type(words.reference, 68, 1407, 465, 33, sans, "600", "left", highlight, 3);
      type(name(city) + " " + yearLabel(year), 68, 1466, 478, 46, serif, emphasis, "left", paper);
      type(words.span, 1134, 1407, 548, 34, sans, "500", "right", paper);
      const separator = lang === "ja" ? "\uff5e" : lang === "zh" ? " \u81f3 " : " – ";
      type(dateLabel(first, false) + separator + dateLabel(full, false), 1134, 1466, 530, 46, serif, "", "right", paper);
    } else {
      const width=(days-1)*30;
      rule(68, 1389, 564-width/2);
      rule(636+width/2, 1389, 1132);
      for(let i=0;i<days;i++){
        c.beginPath();
        c.fillStyle=vermilion;
        const px=600-width/2+i*30;
        c.moveTo(px,1400);
        c.bezierCurveTo(px-6,1395,px-12,1386,px-4,1380);
        c.lineTo(px,1384); c.lineTo(px+4,1380);
        c.bezierCurveTo(px+12,1386,px+6,1395,px,1400);
        c.fill();
      }
      type(words.credit, 600, 1455, 1064, 37, sans, "500", "center", quiet, 1.2);
    }
    return { missing };
  };
})();
