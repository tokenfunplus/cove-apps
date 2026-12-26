"use strict";

window.reportPdf = (() => {
  const navy = "#242c26", muted = "#535c51", amber = "#eab982";
  const paper = "#faf7ef", edge = "#d5d3c5", warning = "#804511";
  const width = 1800, height = 2546, margin = 64, col = 524, space = 24;
  const limit = 32 * 1024 * 1024;
  const phrase = (en, zh, ja, es) => typeof localized === "function" ? localized(en, zh, ja, es) : en;
  const translate = value => typeof tr === "function" ? tr(value) : value;
  const tooLarge = () => phrase(
    "This PDF exceeds the 32 MiB limit. Use Photos ZIP to export the available photos separately.",
    "PDF \u8d85\u8fc7 32 MiB\u3002\u8bf7\u4f7f\u7528\u7167\u7247 ZIP \u5355\u72ec\u5bfc\u51fa\u53ef\u7528\u7167\u7247\u3002",
    "PDF \u304c 32 MiB \u3092\u8d85\u3048\u3066\u3044\u307e\u3059\u3002\u5199\u771f\u306f ZIP \u3067\u5225\u9014\u66f8\u304d\u51fa\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
    "El PDF supera los 32 MiB. Exporta las fotos disponibles por separado en un ZIP.");
  const number = n => String(n).padStart(2, "0");
  const latin = 'Geist, system-ui, "PingFang SC", "Hiragino Sans GB", "Hiragino Sans", sans-serif';
  const families = {
    zh:'Geist, "PingFang SC", "Noto Sans CJK SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif',
    ja:'Geist, "Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", Meiryo, system-ui, sans-serif'
  };
  // Keep the bundled values separate from any notes written during practice.
  // app.js defines the sample after this script and before DOMContentLoaded.
  const originals = new Map();
  function rememberSample() {
    if (typeof demo === "undefined" || !Array.isArray(demo)) return;
    for (const r of demo) originals.set(r.id, {
      room:r.room, name:r.name, first:r.first?.note, later:r.later?.note, note:r.note
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rememberSample, {once:true});
  else rememberSample();

  // PDF syntax is ASCII. Each atob result is a binary string with one code
  // unit per byte, so offsets include the unmodified JPEG stream lengths.
  function makeFile(pages) {
    const offsets = [0];
    let body = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";
    function object(content) {
      const id = offsets.length;
      offsets.push(body.length);
      body += id + " 0 obj\n" + content + "\nendobj\n";
    }
    object("<< /Type /Catalog /Pages 2 0 R >>");
    const kids = pages.map((_, i) => (3 + i * 3) + " 0 R").join(" ");
    object(`<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>`);
    for (const image of pages) {
      const id = offsets.length;
      const paint = "q\n595.276 0 0 841.89 0 0 cm\n/Sheet Do\nQ\n";
      object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89]
        /Resources << /XObject << /Sheet ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
      object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height}
        /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode
        /Length ${image.length} >>\nstream\n${image}\nendstream`);
      object(`<< /Length ${paint.length} >>\nstream\n${paint}endstream`);
    }
    const xref = body.length;
    body += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (const offset of offsets.slice(1)) body += String(offset).padStart(10, "0") + " 00000 n \n";
    body += `trailer\n<< /Root 1 0 R /Size ${offsets.length} >>\nstartxref\n${xref}\n%%EOF\n`;
    must(body.length <= limit, tooLarge());
    return "data:application/pdf;base64," + btoa(body);
  }

  return async function reportPdf(room, items, load, demo = false) {
    must(items?.length, phrase("Choose at least one spot for the room report.",
      "\u8bf7\u4e3a\u623f\u95f4\u62a5\u544a\u9009\u62e9\u81f3\u5c11\u4e00\u4e2a\u62cd\u6444\u4f4d\u7f6e\u3002", "\u90e8\u5c4b\u306e\u8a18\u9332\u306b\u542b\u3081\u308b\u64ae\u5f71\u7b87\u6240\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002",
      "Elige al menos un punto para el informe de la habitación."));
    const family = typeof uiLang === "string" && families[uiLang] || latin;
    const font = (size, weight) => 100 * Math.round(weight / 100) + " " + size + "px " + family;
    const supplied = (value, original) => demo && value && value === original ? translate(value) : value;
    const title = supplied(room, originals.get(items[0].id)?.room);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const c = canvas.getContext("2d", { alpha: false });
    must(c, phrase("Could not prepare the report. Reopen Same Angle on your Mac.",
      "\u65e0\u6cd5\u751f\u6210\u62a5\u544a\u3002\u8bf7\u5728 Mac \u4e0a\u91cd\u65b0\u6253\u5f00 Same Angle\u3002", "\u8a18\u9332\u3092\u4f5c\u6210\u3067\u304d\u307e\u305b\u3093\u3002Mac \u3067 Same Angle \u3092\u958b\u304d\u76f4\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
      "No se pudo preparar el informe. Vuelve a abrir Same Angle en tu Mac."));
    c.scale(width / 1200, height / 1697);
    c.imageSmoothingQuality = "high";
    const segmenter = typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
    const pages = [], count = Math.ceil(items.length / 2);
    let totalBytes = 0;

    function box(x, y, w, h, color, radius = 0) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x, y, w, h, radius);
      c.fill();
    }
    function text(value, x, y, max, size, weight = 500, color = navy, align = "left") {
      c.font = font(size, weight);
      c.fillStyle = color;
      c.textAlign = align;
      c.fillText(String(value), x, y, max);
    }
    function heading(value, x, y, max, size, weight, color) {
      c.font = font(size, weight);
      const ratio = Math.min(1, max / (c.measureText(value).width || 1));
      const fitted = Math.max(20, Math.floor(size * ratio));
      text(value, x, y - (size - fitted) * 0.35, max, fitted, weight, color);
    }
    function ring(x, y, radius, stroke) {
      c.save();
      c.beginPath();
      c.arc(x, y, radius, 0, 2 * Math.PI);
      c.lineWidth = stroke + 3;
      c.strokeStyle = "#111418";
      c.stroke();
      c.lineWidth = stroke;
      c.strokeStyle = amber;
      c.stroke();
      c.restore();
    }
    // Wrap prose by word, then by grapheme for long words and unspaced scripts.
    // The maximum note is 200 code points. Give longer notes more space by
    // shortening the photo window, keeping the entire frame visible.
    function layout(value, w, maxHeight) {
      const words = String(value || "").trim().split(/\s+/);
      for (let size = 22; size >= 16; size--) {
        c.font = font(size, 450);
        const lines = [];
        let line = "";
        const fits = s => c.measureText(s).width <= w;
        for (const word of words) {
          const next = line ? line + " " + word : word;
          if (fits(next)) { line = next; continue; }
          if (line) lines.push(line);
          if (fits(word)) { line = word; continue; }
          line = "";
          const letters = segmenter ? Array.from(segmenter.segment(word), item => item.segment) : Array.from(word);
          for (const letter of letters) {
            if (line && !fits(line + letter)) { lines.push(line); line = ""; }
            line += letter;
          }
        }
        lines.push(line);
        const lineHeight = Math.ceil(size * 1.25);
        if (lines.length * lineHeight <= maxHeight) {
          return {
            height: lines.length * lineHeight,
            draw(x, y) {
              lines.forEach((s, i) => text(s, x, y + size + lineHeight * i, w, size, 450));
            }
          };
        }
      }
      must(false, phrase("A note is too long for this report. Shorten it before exporting.",
        "\u5907\u6ce8\u8fc7\u957f\uff0c\u8bf7\u7f29\u77ed\u540e\u518d\u5bfc\u51fa\u3002", "\u30e1\u30e2\u304c\u9577\u3059\u304e\u307e\u3059\u3002\u77ed\u304f\u3057\u3066\u304b\u3089\u66f8\u304d\u51fa\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
        "Una nota es demasiado larga. Acórtala antes de exportar."));
    }
    function header(page) {
      box(0, 0, 1200, 1697, paper);
      box(0, 0, 1200, 178, navy);
      box(margin, 36, 36, 28, amber, 4);
      box(margin + 5, 41, 26, 18, navy, 2);
      box(margin + 15, 32, 6, 36, navy);
      text("Same Angle", 115, 60, 360, 27, 640, paper);
      text(demo ? phrase("AI SAMPLE", "AI \u751f\u6210\u793a\u4f8b", "AI\u751f\u6210\u30b5\u30f3\u30d7\u30eb", "EJEMPLO GENERADO POR IA")
        : phrase("ROOM RECORD", "\u623f\u95f4\u8bb0\u5f55", "\u90e8\u5c4b\u306e\u8a18\u9332", "REGISTRO DE LA HABITACIÓN"), 1136, 58, 540, 21, 650, amber, "right");
      heading(title, margin, 139, 870, 57, 580, paper);
      text(number(page) + "  /  " + number(count), 1136, 135, 180, 27, 550, paper, "right");
    }
    function placeholder(x, y, h, reason) {
      box(x, y, col, h, "#f7f2e8");
      c.save();
      c.strokeStyle = "#b5a587";
      c.lineWidth = 2;
      c.setLineDash([10, 7]);
      c.strokeRect(x + 1, y + 1, col - 2, h - 2);
      c.restore();
      const cx = x + col / 2, cy = y + h / 2;
      box(cx - 21, cy - 49, 42, 42, "#ffdda2", 21);
      text("!", cx, cy - 17, 30, 30, 720, warning, "center");
      text(reason, cx, cy + 34, col - 25, 23, 550, warning, "center");
    }
    async function visitFrame(visit, label, x, y, h, note, pin) {
      const date = visit?.date ? (typeof localDates === "function" ? localDates(fmt(visit.date)) : fmt(visit.date))
        : phrase("No date", "\u65e0\u65e5\u671f", "\u65e5\u4ed8\u306a\u3057", "Sin fecha");
      text(label, x, y - 18, 180, 20, 650, muted);
      text(date, x + col, y - 18, 315, 23, 600, navy, "right");
      note.draw(x, y + h + 10);
      let problem = !visit ? phrase("Visit not recorded", "\u672a\u8bb0\u5f55\u6b64\u6b21\u5230\u8bbf", "\u8a2a\u554f\u8a18\u9332\u306a\u3057", "Visita sin registrar")
        : !visit.photoId ? phrase("No photo attached", "\u672a\u9644\u7167\u7247", "\u5199\u771f\u306e\u6dfb\u4ed8\u306a\u3057", "Sin foto adjunta") : "";
      if (!problem) {
        try {
          const image = await load(visit.photoId);
          const w0 = image?.naturalWidth || image?.width, h0 = image?.naturalHeight || image?.height;
          if (!image) problem = phrase("Photo missing", "\u7167\u7247\u7f3a\u5931", "\u5199\u771f\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093", "Falta la foto");
          else if (!(w0 > 0 && h0 > 0)) problem = phrase("Photo unreadable", "\u65e0\u6cd5\u8bfb\u53d6\u7167\u7247", "\u5199\u771f\u3092\u8aad\u307f\u8fbc\u3081\u307e\u305b\u3093", "Foto ilegible");
          else {
            const scale = Math.min(col / w0, h / h0);
            const w = w0 * scale, height = h0 * scale;
            const left = x + (col - w) / 2, top = y + (h - height) / 2;
            box(x, y, col, h, "#ebece8");
            c.drawImage(image, left, top, w, height);
            if (pin) {
              // Use the contained photo bounds. At a corner shrink the ring
              // instead of nudging its center or covering the adjacent visit.
              const px = pin.x * w, py = pin.y * height;
              const inset = Math.min(px, w - px, py, height - py);
              ring(left + px, top + py, Math.min(15, 8 + inset), 4);
            }
          }
        } catch {
          problem = phrase("Photo unavailable or damaged", "\u7167\u7247\u4e0d\u53ef\u7528\u6216\u5df2\u635f\u574f", "\u5199\u771f\u304c\u898b\u3064\u304b\u3089\u306a\u3044\u304b\u3001\u7834\u640d\u3057\u3066\u3044\u307e\u3059", "Foto no disponible o dañada");
        }
      }
      if (problem) placeholder(x, y, h, problem);
      return !!problem;
    }
    async function spot(item, index, y, available) {
      const { first, later, decision } = item;
      const pin = item.pin && [item.pin.x, item.pin.y].every(v => Number.isFinite(v) && v >= 0 && v <= 1)
        ? item.pin : null;
      const original = demo ? originals.get(item.id) : null;
      const noVisitNote = phrase("No visit note", "\u65e0\u5230\u8bbf\u5907\u6ce8", "\u8a2a\u554f\u30e1\u30e2\u306a\u3057", "Sin nota de visita");
      const notes = [first, later].map((v,i) => layout(v ?
        supplied(v.note, i ? original?.later : original?.first) || noVisitNote : "", col, 188));
      const pair = layout(supplied(item.note, original?.note) ||
        phrase("No comparison note", "\u65e0\u5bf9\u6bd4\u5907\u6ce8", "\u6bd4\u8f03\u30e1\u30e2\u306a\u3057", "Sin nota de comparación"), 1026, 122);
      const band = 59 + pair.height;
      const h = available - 102 - 10 - Math.max(...notes.map(n => n.height)) - 20 - band;
      const missingFirst = await visitFrame(first, phrase("FIRST VISIT", "\u9996\u6b21\u5230\u8bbf", "\u521d\u56de\u306e\u8a2a\u554f", "PRIMERA VISITA"),
        margin, y + 102, h, notes[0], pin);
      const missingLater = await visitFrame(later, phrase("LATER VISIT", "\u518d\u6b21\u5230\u8bbf", "\u518d\u8a2a\u6642", "VISITA POSTERIOR"),
        margin + col + space, y + 102, h, notes[1], pin);
      const missing = missingFirst || missingLater;
      const retake = decision === "Retake";
      const lacksNote = !String(item.note || "").trim();
      const open = missing || retake || !decision || decision === "Unclear" || lacksNote;
      const label = missing && retake ? phrase("Open · retake and missing photo", "\u5f85\u5904\u7406 · \u7f3a\u5c11\u7167\u7247\uff0c\u9700\u91cd\u62cd", "\u672a\u5b8c\u4e86 · \u5199\u771f\u306a\u3057\u3001\u8981\u518d\u64ae\u5f71", "Pendiente · falta foto y hay que repetirla")
        : missing ? phrase("Open · missing photo", "\u5f85\u5904\u7406 · \u7f3a\u5c11\u7167\u7247", "\u672a\u5b8c\u4e86 · \u5199\u771f\u306a\u3057", "Pendiente · falta la foto")
        : retake ? phrase("Open · retake needed", "\u5f85\u5904\u7406 · \u9700\u91cd\u62cd", "\u672a\u5b8c\u4e86 · \u8981\u518d\u64ae\u5f71", "Pendiente · repetir foto")
        : decision === "Unclear" ? phrase("Unclear · unresolved", "\u4e0d\u660e\u786e · \u5f85\u786e\u8ba4", "\u4e0d\u660e · \u8981\u78ba\u8a8d", "Sin resolver · no se distingue")
        : !decision ? phrase("Open · review needed", "\u5f85\u5904\u7406 · \u9700\u590d\u6838", "\u672a\u5b8c\u4e86 · \u8981\u78ba\u8a8d", "Pendiente · revisar")
        : lacksNote ? phrase("Open · add note", "\u5f85\u5904\u7406 · \u9700\u8865\u5145\u5907\u6ce8", "\u672a\u5b8c\u4e86 · \u8981\u30e1\u30e2", "Pendiente · añadir nota")
        : translate(decision);
      c.font = font(21, 620);
      const pill = Math.ceil(c.measureText(label).width) + 34;
      box(margin, y, 51, 42, navy, 6);
      text(number(index + 1), 89.5, y + 30, 45, 24, 650, amber, "center");
      heading(supplied(item.name, original?.name), 131, y + 32, 982 - pill, 34, 620, navy);
      box(1136 - pill, y, pill, 42, open ? "#ffe4b2" : "#e2eaf2", 21);
      text(label, 1136 - pill / 2, y + 29, pill - 12, 21, 620, open ? warning : navy, "center");
      const top = y + available - band;
      box(margin, top, 1072, band, "#f3efe4", 6);
      box(margin, top, 6, band, amber, 3);
      text(phrase("COMPARISON NOTE", "\u5bf9\u6bd4\u5907\u6ce8", "\u6bd4\u8f03\u30e1\u30e2", "NOTA DE COMPARACIÓN"), 86, top + 30, 280, 18, 660, muted);
      if ((missing || lacksNote) && decision) {
        text(phrase("Previous review", "\u4e0a\u6b21\u590d\u6838", "\u524d\u56de\u306e\u78ba\u8a8d", "Revisión anterior") + " · " + translate(decision),
          1110, top + 30, 690, 20, 600, warning, "right");
      }
      pair.draw(86, top + 40);
      return { open, marked: !!pin && !(missingFirst && missingLater) };
    }
    try {
      if (document.fonts?.load) {
        await Promise.all([450, 620].map(weight => document.fonts.load(font(22, weight)).catch(() => [])));
      }
      for (let i = 0; i < items.length; i += 2) {
        header(1 + i / 2);
        const spots = items.slice(i, i + 2), badges = [];
        let marked = false;
        for (let j = 0; j < spots.length; j++) {
          const status = await spot(spots[j], i + j, 210 + j * 700, spots.length === 1 ? 1347 : 647);
          if (status.open) badges.push(number(i + j + 1));
          if (status.marked) marked = true;
          if (j === 0 && spots.length === 2) box(margin, 881, 1072, 2, edge);
        }
        box(margin, 1592, 1072, 2, edge);
        text(demo ? phrase("AI images. Dates and notes are fictional.", "\u56fe\u7247\u7531 AI \u751f\u6210\u3002\u65e5\u671f\u548c\u5907\u6ce8\u5747\u4e3a\u865a\u6784\u3002",
          "\u753b\u50cf\u306fAI\u751f\u6210\u3067\u3059\u3002\u65e5\u4ed8\u3068\u30e1\u30e2\u306f\u67b6\u7a7a\u306e\u3082\u306e\u3067\u3059\u3002", "Imágenes generadas por IA. Fechas y notas ficticias.")
          : phrase("Dates and assessments are supplied by the recorder.", "\u65e5\u671f\u548c\u5224\u65ad\u7531\u8bb0\u5f55\u4eba\u63d0\u4f9b\u3002",
          "\u65e5\u4ed8\u3068\u5224\u65ad\u306f\u8a18\u9332\u8005\u304c\u5165\u529b\u3057\u305f\u3082\u306e\u3067\u3059\u3002", "Quien registró las visitas aportó las fechas y valoraciones."),
          margin, marked ? 1627 : 1640, 705, 19, 475, muted);
        if (marked) {
          ring(margin + 10, 1653, 7, 3);
          text(phrase("Manual reference only. Original photos are unchanged.", "\u624b\u52a8\u6807\u8bb0\u4ec5\u4f9b\u53c2\u8003\uff0c\u539f\u59cb\u7167\u7247\u672a\u4fee\u6539\u3002",
            "\u624b\u52d5\u306e\u76ee\u5370\u306f\u53c2\u8003\u7528\u3067\u3059\u3002\u5143\u306e\u5199\u771f\u306f\u5909\u66f4\u3057\u3066\u3044\u307e\u305b\u3093\u3002", "Marca manual de referencia. Las fotos originales no cambian."),
            margin + 32, 1660, 695, 19, 520, muted);
        }
        text(badges.length ? phrase("Open on this sheet", "\u672c\u9875\u5f85\u5904\u7406", "\u3053\u306e\u30daー\u30b8\u306e\u672a\u5b8c\u4e86\u7b87\u6240", "Pendientes aquí") + " · " + badges.join(", ")
          : phrase("Reviews recorded", "\u5df2\u8bb0\u5f55\u590d\u6838\u7ed3\u679c", "\u78ba\u8a8d\u7d50\u679c\u3092\u8a18\u9332\u6e08\u307f", "Revisiones registradas"),
          1136, 1640, 346, 20, 600, badges.length ? warning : muted, "right");
        const encoded = canvas.toDataURL("image/jpeg", 0.93);
        must(encoded.startsWith("data:image/jpeg;base64,"), phrase("Could not encode this page. Try again on Mac.",
          "\u65e0\u6cd5\u751f\u6210\u6b64\u9875\u3002\u8bf7\u5728 Mac \u4e0a\u91cd\u8bd5\u3002", "\u30daー\u30b8\u3092\u4f5c\u6210\u3067\u304d\u307e\u305b\u3093\u3002Mac \u3067\u3082\u3046\u4e00\u5ea6\u304a\u8a66\u3057\u304f\u3060\u3055\u3044\u3002",
          "No se pudo generar esta página. Inténtalo de nuevo en el Mac."));
        const page = atob(encoded.slice(encoded.indexOf(",") + 1));
        totalBytes += page.length;
        must(totalBytes <= limit, tooLarge());
        pages.push(page);
      }
      return makeFile(pages);
    } catch (error) {
      if (error?.friendly) throw error;
      must(false, phrase("Could not prepare the PDF. Check the photos and reopen Same Angle on your Mac.",
        "\u65e0\u6cd5\u751f\u6210 PDF\u3002\u8bf7\u68c0\u67e5\u7167\u7247\u5e76\u5728 Mac \u4e0a\u91cd\u65b0\u6253\u5f00 Same Angle\u3002",
        "PDF \u3092\u4f5c\u6210\u3067\u304d\u307e\u305b\u3093\u3002\u5199\u771f\u3092\u78ba\u8a8d\u3057\u3001Mac \u3067 Same Angle \u3092\u958b\u304d\u76f4\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
        "No se pudo crear el PDF. Revisa las fotos y vuelve a abrir Same Angle en tu Mac."));
    } finally {
      canvas.width = canvas.height = 0;
    }
  };
})();
