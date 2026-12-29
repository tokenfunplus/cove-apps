import { $, words } from "./words.js";
import { markdownOutline } from "./library.js";
import { layoutMap } from "./canvas-layout.js";

const ink = ["#6751ce", "#087f76", "#cc621c", "#bf4575", "#3668b7", "#54812d"];
const edge = { opposes: "#b33464", depends: "#1b71b5", cause: "#b76c10", relates: "#7254ce" };
const escapeXML = (value) =>
  String(value)
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

// Canvas and SVG use the same measured print scene. No document HTML,
// external fonts, scripts or source URLs are copied into the vector output.
export function printMap(map, selected, vector = false, preview = false) {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  ctx.font = "600 15px system-ui";
  const scene = layoutMap(map, {
    layout: "tree",
    collapsed: new Set(),
    route: selected,
    focused: selected !== undefined,
    overview: false,
    width: 1250,
    measure: (s) => Math.ceil(ctx.measureText(s).width),
  });
  const width = Math.ceil(Math.max(620, scene.w + 86)),
    height = Math.ceil(scene.h + 151);
  const scale = Math.min(
    preview ? 850 / Math.max(width, height) : 3,
    Math.sqrt(15_800_000 / width / height),
    12500 / Math.max(width, height),
  );
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      width +
      " " +
      height +
      '" width="' +
      width +
      '" height="' +
      height +
      '"><rect width="100%" height="100%" fill="#fcfcff"/>',
  ];
  if (!vector) {
    if (!preview && scale < 0.46) throw Error("size");
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#fcfcff";
    ctx.fillRect(0, 0, width, height);
  }
  const rect = (x, y, w, h, fill, stroke, r) => {
    if (vector)
      svg.push(
        '<rect x="' +
          x +
          '" y="' +
          y +
          '" width="' +
          w +
          '" height="' +
          h +
          '" rx="' +
          r +
          '" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '"/>',
      );
    else {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };
  const text = (x, y, value, size, color, max, weight = 600) => {
    ctx.font = weight + " " + size + "px system-ui,sans-serif";
    const length = ctx.measureText(value).width;
    if (vector)
      svg.push(
        '<text x="' +
          x +
          '" y="' +
          y +
          '" font-family="system-ui,sans-serif" font-size="' +
          size +
          '" font-weight="' +
          weight +
          '" fill="' +
          color +
          '"' +
          (length > max ? ' textLength="' + max + '" lengthAdjust="spacingAndGlyphs"' : "") +
          ">" +
          escapeXML(value) +
          "</text>",
      );
    else {
      ctx.fillStyle = color;
      ctx.fillText(value, x, y, max);
    }
  };
  function stroke(d, color, x, y, width, dashed = false) {
    if (vector)
      svg.push(
        '<path transform="translate(' +
          x +
          " " +
          y +
          ')" d="' +
          d +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="' +
          width +
          '"' +
          (dashed ? ' stroke-dasharray="5 4"' : "") +
          "/>",
      );
    else {
      ctx.save();
      ctx.translate(x, y);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.stroke(new Path2D(d));
      ctx.restore();
    }
  }
  text(39, 34, "Branchline", 13, ink[0], 200);
  text(39, 65, map.title, 23, "#22223b", width - 78, 700);
  const left = 43 + (scene.margin?.left || 0),
    top = 91 + (scene.margin?.top || 0);
  for (const p of scene.paths)
    stroke(p.d, ink[p.node.i % 6], left + (scene.offset || 0), top, p.node.part === "branch" ? 3 : 1.6);
  for (const e of scene.edges) {
    stroke(e.d, edge[e.type], left, top, 1.4, true);
    stroke(e.arrow, edge[e.type], left, top, 1.8);
  }
  for (const n of scene.nodes) {
    const s = n.part === "idea" ? map.routes[n.i].stops[n.j] : null;
    const color =
      n.i < 0 ? "#27233e" : /^#[a-f0-9]{6}$/i.test(s?.style?.color) ? s.style.color : ink[n.i % 6];
    const bold = n.part === "branch" || n.part === "source";
    const x = 43 + n.x,
      y = 91 + n.y;
    rect(x, y - 19, n.w, 38, bold ? color : "#ffffff", color, s?.style?.shape === "pill" ? 19 : 9);
    const prefix = [
      s?.style?.important ? "★" : "",
      s?.kind === "ai" ? "AI" : "",
      s?.status ? (s.status === "done" ? "✓" : "☐") : "",
      s?.style?.icon,
    ].filter(Boolean);
    text(
      x + 10,
      y + 5,
      [...prefix, n.name].join(" "),
      bold ? 15 : 14,
      bold ? "#ffffff" : "#292944",
      n.w - 20,
      bold ? 700 : 500,
    );
  }
  (scene.legend || []).forEach((type, i) =>
    text(40 + i * 112, height - 23, "● " + type, 12, edge[type], 103),
  );
  return vector ? svg.join("") + "</svg>" : canvas;
}

// The PDF contains one high-resolution JPEG image. Byte offsets refer to the
// emitted binary stream, including multibyte glyphs already drawn on canvas.
export function asPDF(canvas) {
  const image = atob(canvas.toDataURL("image/jpeg", 0.96).split(",")[1]);
  const { width: w, height: h } = canvas,
    k = 842 / Math.max(w, h);
  const cw = (w * k).toFixed(2),
    ch = (h * k).toFixed(2);
  const draw = "q " + cw + " 0 0 " + ch + " 0 0 cm /Paper Do Q";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
      cw +
      " " +
      ch +
      "] /Resources << /XObject << /Paper 5 0 R >> >> /Contents 4 0 R >>",
    "<< /Length " + draw.length + " >>\nstream\n" + draw + "\nendstream",
    "<< /Type /XObject /Subtype /Image /Width " +
      w +
      " /Height " +
      h +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
      image.length +
      " >>\nstream\n" +
      image +
      "\nendstream",
  ];
  let pdf = "%PDF-1.4\n%\xD0\xD1\xD2\xD3\n",
    xref = "xref\n0 6\n0000000000 65535 f \n";
  objects.forEach((s, i) => {
    xref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
    pdf += i + 1 + " 0 obj\n" + s + "\nendobj\n";
  });
  return (
    "data:application/pdf;base64," +
    btoa(pdf + xref + "trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n" + pdf.length + "\n%%EOF\n")
  );
}
export function createExports({ get, can }) {
  let svg = false;
  const w = (a, b) => (get().lang === "zh" ? b : a);
  const media = (type) =>
    can("media.export") &&
    (cove.media?.supportsExport?.(type) ??
      cove.ui.getContext()?.mediaExportFormats?.includes(type) ??
      true);
  const status = (message) => ($("exportStatus").textContent = message);
  function sync() {
    $("savePNG").hidden = $("saveBranchPNG").hidden = !media("image/png") && !can("files.savePNG");
    $("saveMarkdown").hidden = !can("files.save");
    $("pdf").hidden = !media("application/pdf");
    $("asMarkdown").textContent = "Markdown";
  }
  function select(isSVG) {
    svg = isSVG;
    $("asMarkdown").setAttribute("aria-pressed", String(!svg));
    $("asSVG").setAttribute("aria-pressed", String(svg));
    $("markdown").value = svg ? printMap(get().map, undefined, true) : markdownOutline(get().map);
    $("exportLabel").textContent = svg
      ? w("SVG source", "SVG \u6e90\u7801")
      : words(get().lang, "exportLabel");
    $("saveMarkdown").textContent = svg
      ? w("Save SVG text", "\u4fdd\u5b58 SVG \u6587\u672c")
      : words(get().lang, "saveMarkdown");
    status(
      svg
        ? w(
            "Copy the SVG or save as text and rename .svg.txt to .svg.",
            "\u590d\u5236 SVG \u6e90\u7801，\u6216\u5c06\u4fdd\u5b58\u7684 .svg.txt \u6539\u540d\u4e3a .svg。",
          )
        : "",
    );
  }
  async function save(btn, format, branch) {
    const { map, lang } = get();
    const stem = (branch === undefined ? map.title : map.routes[branch].name)
      .replace(/[^\p{L}\p{N} _-]/gu, "")
      .trim();
    const name = (Array.from(stem).slice(0, 38).join("") || "Branchline") + "." + format;
    btn.disabled = true;
    status("");
    try {
      let result;
      if (format === "md" || format === "svg.txt")
        result = await cove.files.save({ name, text: $("markdown").value });
      else {
        const canvas = printMap(map, branch);
        const dataUrl = format === "pdf" ? asPDF(canvas) : canvas.toDataURL("image/png");
        result = media(format === "pdf" ? "application/pdf" : "image/png")
          ? await cove.media.export({ name, dataUrl })
          : await cove.files.savePNG({ name, base64: dataUrl.split(",")[1] });
      }
      if (result?.downloaded) status(w("Exported ", "\u5df2\u5bfc\u51fa ") + name);
    } catch (error) {
      status(words(lang, error.message === "size" ? "imageFailed" : "error"));
    } finally {
      btn.disabled = false;
    }
  }
  $("download").onclick = () => {
    sync();
    select(false);
    $("exportDialog").showModal();
  };
  $("asMarkdown").onclick = () => select(false);
  $("asSVG").onclick = () => select(true);
  $("saveMarkdown").onclick = (e) => save(e.currentTarget, svg ? "svg.txt" : "md");
  $("pdf").onclick = (e) => save(e.currentTarget, "pdf");
  $("savePNG").onclick = (e) => save(e.currentTarget, "png");
  $("saveBranchPNG").onclick = (e) => save(e.currentTarget, "png", get().route);
  $("selectMarkdown").onclick = () => {
    $("markdown").select();
    status(words(get().lang, "copyMarkdown"));
  };
  return { sync };
}
