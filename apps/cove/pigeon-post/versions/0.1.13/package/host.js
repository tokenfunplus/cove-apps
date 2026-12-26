(() => {
  "use strict";

  const limits = Object.freeze({ count: 36, each: 32 * 1048576, total: 96 * 1048576 });
  const zipName = "Pigeon Post.zip";
  const utf8 = new TextEncoder();
  const isHosted = Boolean(window.cove || window.covePhonePort ||
    /^\/(?:browser-)?app-assets\//.test(location.pathname));

  // Older Cove windows do not advertise file dialogs. Only adapt the UI
  // for the embedded Mac WebKit view. Safari and other browsers own downloads.
  function legacyMacWindow() {
    const context = window.cove?.ui?.getContext?.();
    return isHosted && context?.surface === "page" && !context.phone && !context.nativeFileDialogs &&
      /\(Macintosh;[^)]*\) AppleWebKit\/[\d.]+ \(KHTML, like Gecko\)$/.test(navigator.userAgent);
  }

  // Reserve space for a suffix before truncating, without splitting a Unicode scalar.
  function safeNames(items) {
    const seen = new Set();
    return items.map(({ name, blob }) => {
      if (!blob?.size || (blob.type !== "image/jpeg" && blob.type !== "image/png")) {
        throw new Error("Choose a processed JPEG or PNG to save.");
      }
      if (blob.size > limits.each) throw new Error("A photo exceeds 32 MiB. Try a smaller target size.");
      const stem = String(name || "").normalize("NFKC").replace(/\.[^.]*$/, "")
        .replace(/[<>:"/\\|?*\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "_")
        .trim().replace(/^[. ]+|[. ]+$/g, "") || "Photo";
      let base = "";
      let bytes = 0;
      for (const ch of stem) {
        bytes += utf8.encode(ch).length;
        if (bytes > 168) break;
        base += ch;
      }
      const ext = blob.type === "image/png" ? ".png" : ".jpg";
      let filename = base + ext;
      let index = 1;
      while (seen.has(filename.toLowerCase())) filename = base + " (" + ++index + ")" + ext;
      seen.add(filename.toLowerCase());
      return { name: filename, blob };
    });
  }

  // Assign names across the entire selection before splitting it. Each flat
  // ZIP has a 22-byte footer and two headers per photo, both carrying its name.
  // Keep the photo byte count separate for the receipt. No image data is read.
  function plan(items) {
    if (items.length > limits.count) throw new Error("Save up to 36 photos at once. Select a smaller batch.");
    const parts = [];
    let part, archiveBytes;
    for (const [i, file] of safeNames(items).entries()) {
      const cost = file.blob.size + 30 + 46 + 2 * utf8.encode(file.name).length;
      if (!part || archiveBytes + cost > limits.total) {
        part = { items: [], files: [], bytes: 0 };
        parts.push(part);
        archiveBytes = 22;
      }
      part.items.push(items[i]);
      part.files.push(file);
      part.bytes += file.blob.size;
      archiveBytes += cost;
    }
    parts.forEach((part, i) => {
      part.name = part.files.length === 1 ? part.files[0].name :
        parts.length === 1 ? zipName : `Pigeon Post ${i + 1} of ${parts.length}.zip`;
    });
    return parts;
  }

  async function reviewedExport({ name: archiveName, files }, signal) {
    const cove = window.cove;
    if (!cove) throw new Error("Reopen Pigeon Post in Cove to save photos.");
    await cove.ready;
    if (!cove.supports?.("media.export")) {
      throw new Error("Photo export requires an installed copy in Cove beta.28 or later.");
    }
    const photos = [];
    for (const { name, blob } of files) {
      signal?.throwIfAborted();
      photos.push({ name, dataUrl: await window.PigeonCompressor.toDataURL(blob) });
    }
    signal?.throwIfAborted();
    const result = await cove.media.export(photos.length === 1 ? photos[0] : { name: archiveName, files: photos });
    if (typeof result?.downloaded !== "boolean") {
      throw new Error("Export status is unknown. Check the destination before trying again.");
    }
    // A legacy launcher acknowledges the handoff before its Save sheet.
    // Never clear a batch on that acknowledgement alone.
    if (result.downloaded && legacyMacWindow()) {
      signal?.throwIfAborted();
      const answer = await cove.ui.confirm({
        title: "Did your Mac save the file?",
        message: "This version of Cove cannot check the save location. Confirm only if you saved the file. Cancel keeps your photos ready to save again."
      });
      return {downloaded: answer?.confirmed === true};
    }
    return result;
  }

  // The standalone browser build has no Cove ZIP service. Store compressed photos
  // as-is and read each in chunks so the archive can reuse the original blobs.
  async function localZip(files, signal) {
    const crc = Uint32Array.from({ length: 256 }, (_, n) => {
      for (let i = 0; i < 8; i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
      return n;
    });
    const entries = [];
    const directory = [];
    let offset = 0;
    for (const { name, blob } of files) {
      let sum = 0xffffffff;
      for (let pos = 0; pos < blob.size; pos += 1048576) {
        const chunk = new Uint8Array(await blob.slice(pos, pos + 1048576).arrayBuffer());
        signal?.throwIfAborted();
        for (let i = 0; i < chunk.length; i++) sum = crc[(sum ^ chunk[i]) & 255] ^ (sum >>> 8);
      }
      const filename = utf8.encode(name);
      const header = new DataView(new ArrayBuffer(30));
      header.setUint32(0, 0x04034b50, true);
      header.setUint16(4, 20, true);
      header.setUint16(6, 0x0800, true); // UTF-8
      header.setUint16(12, 0x21, true); // Earliest valid DOS date
      header.setUint32(14, ~sum, true);
      header.setUint32(18, blob.size, true);
      header.setUint32(22, blob.size, true);
      header.setUint16(26, filename.length, true);
      const record = new DataView(new ArrayBuffer(46));
      record.setUint32(0, 0x02014b50, true);
      record.setUint16(4, 20, true);
      new Uint8Array(record.buffer).set(new Uint8Array(header.buffer, 4), 6);
      record.setUint32(42, offset, true);
      entries.push(header, filename, blob);
      directory.push(record, filename);
      offset += header.byteLength + filename.length + blob.size;
    }
    const index = new Blob(directory);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, index.size, true);
    end.setUint32(16, offset, true);
    return new Blob([...entries, index, end], { type: "application/zip" });
  }

  // Each part gets its own user gesture and host review.
  async function savePart(part, { signal } = {}) {
    signal?.throwIfAborted();
    if (isHosted) return reviewedExport(part, signal);

    const { name, files } = part;
    const blob = files.length === 1 ? files[0].blob : await localZip(files, signal);
    signal?.throwIfAborted();
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = name;
    document.body.append(link);
    try {
      link.click();
      return { downloaded: true };
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }

  async function save(items, options) {
    const parts = plan(items);
    if (!parts.length) throw new Error("Choose at least one photo to save.");
    if (parts.length > 1) throw new Error("Save this batch in separate parts.");
    return savePart(parts[0], options);
  }

  window.PigeonHost = Object.freeze({ isHosted, legacyMacWindow, limits, plan, savePart, save });
})();
