import { $, button, element as el } from "./words.js";
// Read just the Word body. Never resolve resources, relationships or embedded files.
export async function documentText(bytes) {
  const fail = () => {
    throw Error("Unsupported document");
  };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (n) => view.getUint16(n, true),
    u32 = (n) => view.getUint32(n, true);
  let pos = bytes.length - 22;
  for (; pos >= Math.max(0, bytes.length - 65557); pos--) if (u32(pos) === 0x06054b50) break;
  if (pos < 0 || u32(pos) !== 0x06054b50) fail();
  const count = u16(pos + 10),
    decode = (b) => new TextDecoder("utf-8", { fatal: true }).decode(b);
  if (count > 8192) fail();
  pos = u32(pos + 16);
  for (let i = 0; i < count; i++) {
    if (u32(pos) !== 0x02014b50) fail();
    const size = u32(pos + 20),
      expanded = u32(pos + 24),
      type = u16(pos + 10);
    const length = u16(pos + 28),
      file = decode(bytes.subarray(pos + 46, pos + 46 + length));
    if (file === "word/document.xml") {
      if (expanded > 8 * 1024 * 1024 || u16(pos + 8) & 1) fail();
      const at = u32(pos + 42);
      if (u32(at) !== 0x04034b50 || u16(at + 8) !== type) fail();
      const start = at + 30 + u16(at + 26) + u16(at + 28);
      if (start + size > bytes.length) fail();
      let data = bytes.subarray(start, start + size);
      if (type === 8) {
        const reader = new Blob([data])
          .stream()
          .pipeThrough(new DecompressionStream("deflate-raw"))
          .getReader();
        const result = new Uint8Array(expanded);
        let total = 0;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            result.set(value, total);
            total += value.length;
          }
        } finally {
          await reader.cancel();
        }
        if (total !== expanded) fail();
        data = result;
      } else if (type !== 0 || data.length !== expanded) fail();
      const xml = decode(data);
      if (/<!DOCTYPE|<!ENTITY/i.test(xml)) fail();
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      if (doc.querySelector("parsererror")) fail();
      return Array.from(doc.getElementsByTagNameNS("*", "p"), (p) => {
        const line = Array.from(p.getElementsByTagNameNS("*", "t"), (n) => n.textContent)
          .join("")
          .trim();
        const type = p
          .getElementsByTagNameNS("*", "pStyle")[0]
          ?.getAttribute("w:val")
          ?.match(/^Heading([1-6])$/i);
        return type && line ? "#".repeat(Number(type[1])) + " " + line : line;
      })
        .join("\n")
        .trim();
    }
    pos += 46 + length + u16(pos + 30) + u16(pos + 32);
  }
  fail();
}
export function createImport({ get, can, accept }) {
  const dialog = $("importDialog"),
    body = $("importBody");
  let generation = 0;
  dialog.addEventListener("close", () => {
    generation++;
    body.replaceChildren();
  });
  function open() {
    const w = (en, zh) => (get().lang === "zh" ? zh : en);
    $("importHeading").textContent = w("Import material", "\u5bfc\u5165\u8d44\u6599");
    const grid = el("div", "import-grid", ""),
      message = el("p", "fine", "");
    message.setAttribute("role", "status");
    const input = el("input", "", "");
    input.type = "file";
    input.id = "sourceFile";
    input.accept = ".docx,.srt,.vtt,.txt,.md,.csv,.tsv,.json,.markdown";
    input.hidden = true;
    async function read(load) {
      const job = ++generation;
      grid.inert = true;
      message.textContent = w("Reading on this device…", "\u6b63\u5728\u672c\u673a\u8bfb\u53d6…");
      try {
        const file = await load();
        if (job !== generation || !dialog.open) return;
        if (!file) {
          message.textContent = "";
          return;
        }
        if (!file.text?.trim() || file.text.includes("\0")) throw Error("No text");
        const title = el("input", "", "");
        title.id = "importTitle";
        title.maxLength = 90;
        title.value = (file.name || "").replace(/\.[a-z]{2,8}$/i, "").slice(0, 90);
        const area = el("textarea", "", "");
        area.rows = 9;
        area.id = "importReview";
        area.dir = "auto";
        area.value = file.text;
        const use = button(
          w("Use reviewed text", "\u4f7f\u7528\u6838\u5bf9\u540e\u7684\u6587\u672c"),
          () => {
            accept(area.value, title.value);
            dialog.close();
          },
          "primary",
        );
        use.id = "useImport";
        const refresh = () => {
          const size = Array.from(area.value).length;
          use.disabled = !area.value.trim() || size > 12000;
          message.textContent =
            size.toLocaleString() +
            " / 12,000 · " +
            (size > 12000
              ? w("Shorten the selection before importing.", "\u8bf7\u5220\u51cf\u9009\u6bb5\u540e\u518d\u5bfc\u5165。")
              : w("This replaces the editor text.", "\u5c06\u66ff\u6362\u7f16\u8f91\u533a\u4e2d\u7684\u6587\u5b57。"));
        };
        area.oninput = refresh;
        const titleLabel = el("label", "", w("Title", "\u6807\u9898"));
        titleLabel.htmlFor = title.id;
        const bodyLabel = el("label", "", w("Review the text before using it", "\u4f7f\u7528\u524d\u8bf7\u6838\u5bf9\u539f\u6587"));
        bodyLabel.htmlFor = area.id;
        body.replaceChildren(titleLabel, title, bodyLabel, area, message, use);
        refresh();
      } catch {
        if (job === generation)
          message.textContent = w(
            "Could not read this file. Check its format and local tool access.",
            "\u8bfb\u53d6\u5931\u8d25，\u8bf7\u68c0\u67e5\u6587\u4ef6\u683c\u5f0f\u53ca\u672c\u673a\u5de5\u5177\u6388\u6743。",
          );
      } finally {
        grid.inert = false;
      }
    }
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      input.value = "";
      void read(async () => {
        if (file.size > 20 * 1024 * 1024) throw Error("Too large");
        const bytes = new Uint8Array(await file.arrayBuffer());
        return {
          name: file.name,
          text: /\.docx$/i.test(file.name)
            ? await documentText(bytes)
            : new TextDecoder("utf-8", { fatal: true }).decode(bytes),
        };
      });
    };
    const choose = button(
      w("Word (.docx) · Text · Markdown · SRT · VTT", "Word (.docx) · \u6587\u672c · Markdown · \u5b57\u5e55"),
      () => input.click(),
    );
    grid.append(choose);
    for (const [method, name, load] of [
      ["files.open", w("Text file via Cove", "\u901a\u8fc7 Cove \u6253\u5f00\u6587\u672c\u6587\u4ef6"), () => cove.files.open()],
      [
        "images.extractText",
        w("PDF or image · OCR", "PDF \u6216\u56fe\u7247 · \u6587\u5b57\u8bc6\u522b"),
        () => cove.images.extractText(),
      ],
      [
        "speech.transcribe",
        w("Meeting audio · Transcribe", "\u4f1a\u8bae\u5f55\u97f3 · \u8f6c\u5199"),
        () => cove.speech.transcribe(),
      ],
    ]) {
      const enabled = can(method),
        b = button(name + (enabled ? "" : w(" · Unavailable", " · \u4e0d\u53ef\u7528")), () => read(load));
      b.disabled = !enabled;
      b.dataset.method = method;
      grid.append(b);
    }
    body.replaceChildren(
      grid,
      input,
      el(
        "p",
        "fine",
        w(
          "Review text before adding it. OCR and transcription require local tools in the installed Cove app.",
          "\u6838\u5bf9\u540e\u518d\u6dfb\u52a0。\u6587\u5b57\u8bc6\u522b\u548c\u8f6c\u5199\u9700\u8981\u5b89\u88c5\u7248 Cove \u7684\u672c\u673a\u5de5\u5177。",
        ),
      ),
      message,
    );
    dialog.showModal();
  }
  return { open };
}
