// One sheet, one slit. The front and back covers meet at the third crease.
(() => {
  "use strict";

  const layout = Object.freeze([4, 3, 2, 1, 5, 6, 7, 0].map((i, slot) =>
    Object.freeze({ i, turn: slot < 4 })
  ));
  const points = mm => mm * 72 / 25.4;
  function paperSize(size) {
    if (size === "A4") return [points(297), points(210)];
    if (size === "Letter") return [792, 612];
    throw new RangeError("Unsupported paper size");
  }

  // Draw on the actual folds. The solid line spans only the two inner panels.
  // A white keyline keeps the same marks visible on black ink and white paper.
  function marks(w, h, line) {
    const x = w / 4, y = h / 2;
    for (const pos of [x, x * 2, x * 3]) line(pos, 0, pos, h, false);
    line(0, y, x, y, false);
    line(3 * x, y, w, y, false);
    line(x, y, 3 * x, y, true);
    for (const pos of [x, 3 * x]) line(pos, y - 4, pos, y + 4, true);
  }

  function strokes(w, h, draw, pixel = 0) {
    for (const halo of [true, false]) {
      marks(w, h, (x, y, u, v, cut) => {
        const tone = halo ? 1 : cut ? 0.05 : 0.34;
        const width = cut ? Math.max(0.8, pixel * 2) : Math.max(0.38, pixel);
        const weight = width + (halo ? Math.max(0.64, pixel * 2) : 0);
        draw(x, y, u, v, tone, weight, cut ? [] : [4, 3]);
      });
    }
  }

  function sheet(pages, size = "A4", guides = true, width = 1400) {
    if (pages.length !== 8 || !Number.isFinite(width) || width < 4) {
      throw new RangeError("Expected eight pages and a positive sheet width");
    }
    const [w, h] = paperSize(size);
    const canvas = document.createElement("canvas");
    // Integer page boundaries avoid a pale seam between adjacent black panels.
    const dx = Math.round(width / 4), dy = Math.round(dx * 2 * h / w);
    canvas.width = dx * 4;
    canvas.height = dy * 2;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    layout.forEach(({ i, turn }, slot) => {
      const x = dx * (slot % 4), y = slot < 4 ? 0 : dy;
      ctx.save();
      if (turn) ctx.setTransform(-1, 0, 0, -1, x + dx, y + dy);
      else ctx.translate(x, y);
      ctx.drawImage(pages[i], 0, 0, dx, dy);
      ctx.restore();
    });
    if (guides) {
      ctx.save();
      ctx.scale(canvas.width / w, canvas.height / h);
      strokes(w, h, (x, y, u, v, tone, weight, dash) => {
        const t = Math.round(tone * 255);
        ctx.strokeStyle = `rgb(${t},${t},${t})`;
        ctx.lineWidth = weight;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(u, v);
        ctx.stroke();
      }, w / canvas.width);
      ctx.restore();
    }
    return canvas;
  }

  // Keep the art at native resolution and the guides as vector strokes in points.
  async function pdf(pages, size = "A4", guides = true) {
    const [w, h] = paperSize(size);
    const width = Math.max(880, Math.min(1100, ...pages.map(page => page.width)));
    const canvas = sheet(pages, size, false, width * 4);
    const image = await new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob?.type === "image/jpeg") resolve(blob);
        else reject(new Error("Could not encode the print sheet"));
      }, "image/jpeg", 0.97);
    });
    const dimensions = `/Width ${canvas.width} /Height ${canvas.height}`;
    canvas.width = canvas.height = 1;
    const n = x => Number(x.toFixed(4));
    let content = `q ${n(w)} 0 0 ${n(h)} 0 0 cm /Art Do Q\n`;
    if (guides) {
      strokes(w, h, (x, y, u, v, tone, weight, dash) => {
        content += `${tone} G ${n(weight)} w [${dash.join(" ")}] 0 d `;
        content += `${n(x)} ${n(h - y)} m ${n(u)} ${n(h - v)} l S\n`;
      });
    }
    // Build the cross-reference table from byte lengths without copying the JPEG
    // through a binary string. All text in this PDF is ASCII.
    const parts = [], offsets = [];
    let bytes = 0;
    function append(part) {
      parts.push(part);
      bytes += typeof part === "string" ? part.length : part.size;
    }
    function object(...body) {
      offsets.push(bytes);
      append(`${offsets.length} 0 obj\n`);
      body.forEach(append);
      append("\nendobj\n");
    }
    append("%PDF-1.7\n");
    append(new Blob([new Uint8Array([37, 226, 227, 207, 211, 10])]));
    object("<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None /Duplex /Simplex >> >>");
    object("<< /Type /Pages /Count 1 /Kids [3 0 R] >>");
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(w)} ${n(h)}] ` +
      "/Resources << /XObject << /Art 5 0 R >> >> /Contents 4 0 R >>");
    object(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
    object(`<< /Type /XObject /Subtype /Image ${dimensions} /ColorSpace /DeviceRGB ` +
      `/BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>\nstream\n`, image, "\nendstream");
    const start = bytes, count = offsets.length + 1;
    append(`xref\n0 ${count}\n0000000000 65535 f \n`);
    for (const offset of offsets) append(String(offset).padStart(10, "0") + " 00000 n \n");
    append(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
    return new Blob(parts, { type: "application/pdf" });
  }

  // Printed faces use local coordinates 72 x 102. The same cover appears on the
  // flat sheet, folded strip, open diamond and bound book to aid orientation.
  const ink = "#1b1819", pink = "#ff2982", yellow = "#fff124", stock = "#fff6dc";
  const path = (d, fill = "none", width = 3, color = ink) =>
    `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
  const group = (transform, children) => `<g transform="${transform}">${children}</g>`;
  const crease = d => `<g stroke-dasharray="5 5">${path(d, "none", 2)}</g>`;
  const circle = (x, y, r, fill, stroke = 2) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="${stroke}"/>`;
  function number(i, x, y, size = 27) {
    return `<text x="${x}" y="${y}" fill="${ink}" font-family="Impact,Arial Black,system-ui,sans-serif" ` +
      `font-weight="900" font-size="${size}" text-anchor="middle">${i}</text>`;
  }
  function arrow(d, x, y, rotation) {
    return path(d, "none", 9) + path(d, "none", 4, pink) +
      group(`translate(${x} ${y}) rotate(${rotation})`, path("M3 0 -16 -12 -12 0 -16 12Z", pink));
  }
  const lightning = path("M0 0 12 -27 15 -16 34 -43 22 -5 17 -13Z", yellow);
  const face = path("M9 52 7 29 23 39 Q36 33 48 39 L64 28 62 53 C75 89 1 89 9 52Z", ink, 2) +
    path("M14 66 Q18 58 32 57 L36 48 40 57 Q57 58 59 66 C57 83 16 83 14 66", stock, 0) +
    circle(24, 52, 8, stock, 0) + circle(48, 52, 8, stock, 0) +
    circle(26, 52, 3, ink, 0) + circle(46, 52, 3, ink, 0) +
    path("M36 65 32 61H40Z", pink, 1) + path("M36 65 32 69M36 65 40 69M18 64 4 62M17 68 4 70M54 64 68 62M55 68 68 70", "none", 1.5);
  function panel(i) {
    const color = i === 1 ? yellow : i === 8 ? pink : stock;
    return path("M0 0H72V102H0Z", color, 1.8) +
      (i === 1
        ? face + circle(16, 15, 11, pink) + number(1, 16, 22, 19) +
          path("M46 27 53 9 56 16 65 6 59 25 55 20Z", pink, 1.5) +
          path("M12 91 57 85M20 96 51 92", "none", 3.5)
        : path("M28 23 36 14 44 23", "none", 4) + number(i, 36, 66, 36) +
          path("M23 83H49", "none", 3));
  }
  function flat() {
    return layout.map(({ i, turn }, slot) =>
      group(`translate(${slot % 4 * 72} ${turn ? 0 : 102})${turn ? " rotate(180 36 51)" : ""}`, panel(i + 1))
    ).join("") + path("M0 0H288V204H0Z", "none", 4);
  }

  function creases() {
    const frame = path("M6 7H170V123H6Z", ink) + path("M0 0H164V116H0Z", stock);
    const center = crease("M82 0V116M0 58H164");
    return group("translate(13 63)", frame + center +
      arrow("M36 29Q85 -19 139 29", 139, 29, 34) +
      arrow("M18 34Q-8 75 48 98", 48, 98, 24)) +
      group("translate(200 119)", path("M-12 -19 6 0 -12 19Z", yellow)) +
      group("translate(219 63)", frame + center + crease("M41 0V116M123 0V116") +
        arrow("M0 45Q32 -3 74 36", 74, 36, 35) +
        arrow("M164 74Q129 122 90 79", 90, 79, -138));
  }
  function cut() {
    // Fold the left half behind the right so the printed line remains visible.
    const scissors = path("M-46 22 -21 0 31 -14 -20 8Z", stock) +
      path("M-46 -22 -20 -8 31 14 -21 0Z", stock) +
      circle(-50, -23, 14, yellow, 5) + circle(-50, 23, 14, yellow, 5) +
      circle(-22, 0, 4, pink);
    return group("translate(91 18)",
      path("M0 5H149V209H3Z", ink) +
      group("rotate(180 36 51)", panel(3)) + group("translate(72 0) rotate(180 36 51)", panel(2)) +
      group("translate(0 102)", panel(8)) + group("translate(72 102)", panel(1)) +
      path("M0 0H144V204H0Z", "none", 4) + crease("M72 0V204") +
      path("M0 102H72", "none", 9, stock) + path("M0 102H72", "none", 5, pink) +
      path("M72 92V112", "none", 5) + group("translate(-8 102)", scissors)) +
      group("translate(267 82) scale(.696)", path("M5 6H169V122H5Z", ink) +
        path("M0 0H164V116H0Z", stock, 4) + crease("M41 0V116 M82 0V116 M123 0V116 M0 58H164") +
        path("M41 58H123", "none", 7, pink) + path("M41 51V65M123 51V65", "none", 4)) +
      path("M279 68 271 53 M289 65 290 46 M301 67 308 56", "none", 4);
  }
  function strip() {
    const row = [6, 7, 8, 1].map((i, col) => group(`translate(${col * 72} 0)`, panel(i))).join("");
    return group("translate(42 104) skewY(3)",
      group("matrix(1 0 -0.411765 0.901961 42 -92)", [5, 4, 3, 2].map((i, col) =>
        group(`translate(${col * 72} 0) rotate(180 36 51)`, panel(i))).join("")) +
      path("M8 6H296V108H8Z", ink) + row + path("M0 0H288V102H0Z", "none", 4) +
      path("M72 0H216", "none", 7, pink) + path("M72 -5V5M216 -5V5", "none", 3)) +
      arrow("M103 21Q43 19 19 140", 19, 140, 104) +
      arrow("M357 46Q388 82 359 159", 359, 159, 111);
  }
  function diamond() {
    const points = [[42, 48], [129, 68], [173, 122], [269, 74], [356, 94]];
    const faces = [6, 7, 8, 1].map((i, col) => {
      const [x, y] = points[col], [u, v] = points[col + 1];
      return group(`matrix(${(u - x) / 72} ${(v - y) / 72} 0 1 ${x} ${y})`, panel(i));
    }).join("");
    return path("M42 155 129 175 173 229 269 181 356 201", "none", 7) +
      path("M129 68 225 20 269 74 173 122Z", stock) +
      path("M129 68 225 20V96L173 122Z", "#e0cab7", 2) +
      faces + path("M129 68 225 20 269 74 173 122Z", "none", 4, pink) +
      path("M42 48 129 68M269 74 356 94", "none", 3) +
      arrow("M8 97 58 108", 58, 108, 13) + arrow("M391 151 341 140", 341, 140, 193) +
      path("M138 35 129 22 M151 32 148 17 M278 42 286 24 M290 53 306 40", "none", 4);
  }
  function closeBook() {
    // From above, the three non-cover leaves sweep clockwise round the spine.
    return group("translate(102 124)",
      path("M-80 0H80M0 -80V80", "none", 8) +
      path("M0 0H80", "none", 5, yellow) + path("M0 0V80", "none", 5, pink) +
      arrow("M-17 76 Q-78 66 -76 18", -76, 18, -87) +
      arrow("M-76 -17 Q-63 -77 -18 -76", -18, -76, 3) +
      arrow("M17 -76 Q67 -74 76 -18", 76, -18, 76) +
      circle(61, 24, 16, yellow) + number(1, 61, 31, 21) +
      circle(23, 65, 16, pink) + number(8, 23, 72, 21)) +
      group("translate(204 120)", path("M-13 -18 10 0 -13 18Z", yellow)) +
      group("translate(224 46) rotate(-8) scale(1.72)",
        path("M1 2 78 -4V102L4 108Z", ink) +
        path("M0 0 76 -2V99L3 105Z", stock, 1.5) + panel(1) +
        path("M0 0H72V102H0Z", "none", 2.5)) +
      group("translate(218 65) rotate(-44)", lightning) +
      path("M370 66 389 58 M373 78 391 79 M377 91 387 96", "none", 4);
  }
  function diagram(step) {
    const draw = [
      () => group("translate(54 19)",
        path("M7 7H295V211H7Z", ink) + flat() +
        group("translate(297 154) rotate(-8)", lightning) +
        path("M-10 69 -27 57M-12 80 -34 78M-11 93 -29 103", "none", 4)),
      creases, cut, strip, diamond, closeBook
    ][step];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 246" width="100%" aria-hidden="true" ' +
      'stroke-linejoin="round" stroke-linecap="round">' + draw() + '</svg>';
  }

  window.Paper = Object.freeze({ layout, sheet, pdf, diagram });
})();
