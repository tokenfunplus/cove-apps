"use strict";

window.photos = (() => {
  const prefix = "data:image/jpeg;base64,";
  const limit = 4 * 1024 * 1024;

  async function load(dataUrl) {
    must(typeof dataUrl === "string" && dataUrl.startsWith(prefix), "Choose a JPEG from the camera review.");
    const length = dataUrl.length - prefix.length;
    const padding = dataUrl.endsWith("==") ? 2 : dataUrl.endsWith("=") ? 1 : 0;
    must(length > 0 && length % 4 === 0 && length * 3 / 4 - padding <= limit, "Choose a photo up to 4 MiB.");
    const photo = new Image();
    photo.src = dataUrl;
    try {
      await photo.decode();
    } catch {
      must(false, "This photo could not be opened. Check the file or take another photo.");
    }
    const { naturalWidth: w, naturalHeight: h } = photo;
    must(w && h && Math.max(w, h) <= 4096, "Use a photo up to 4096 pixels on the longest edge.");
    return photo;
  }

  // Only the preview guide is resized. The approved JPEG stays byte-identical.
  async function guide(dataUrl) {
    const image = await load(dataUrl);
    const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    try {
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, width, height);
      const pixels = context.getImageData(0, 0, width, height).data;
      return { width, height, pixels, opacity: 32 };
    } catch {
      must(false, "Could not prepare the alignment guide. Take the photo without a guide.");
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  async function capture(referenceDataUrl) {
    const help = ctx().phone
      ? "Connect to your Mac, enable Phone camera for Same Angle and tap the camera again."
      : "Check camera permission in Cove and your browser, then tap the camera in the active window.";
    must(can("camera.capture"), help);
    const options = { count: 1 };
    if (referenceDataUrl && ctx().cameraReference === true) {
      const reference = await guide(referenceDataUrl);
      if (ctx().cameraReference === true) options.reference = reference;
    }
    if (ctx().cameraLooks === true) options.highResolution = true;
    must(can("camera.capture") && (!ctx().phone || ctx().connected), help);
    let result;
    try {
      result = await cove.camera.capture(options);
    } catch {
      must(false, help);
    }
    if (!result) return null;
    const dataUrl = result.photos?.[0]?.dataUrl;
    await load(dataUrl);
    return dataUrl;
  }

  // The caller requests a separate Save to Mac after capture and review.
  async function save(dataUrl) {
    const help = "Connect to your Mac and allow adding photos and editing records for Same Angle.";
    must(writable() && can("media.put"), help);
    await load(dataUrl);
    must(writable() && can("media.put"), help);
    let result;
    try {
      result = await cove.media.put({ dataUrl });
    } catch {
      must(false, "Photo save interrupted. Check access, connection and available photo storage on your Mac before retrying.");
    }
    must(typeof result?.id === "string" && result.id, "Photo save unconfirmed. Check this copy on your Mac before retrying.");
    return result.id;
  }

  async function read(id) {
    if (!id) return null;
    const help = "Could not read the photo. Check your connection and reopen Same Angle on your Mac.";
    must(can("media.get") && (!ctx().phone || ctx().connected), help);
    let result;
    try {
      result = await cove.media.get({ id });
    } catch {
      must(false, help);
    }
    if (!result) return null;
    await load(result.dataUrl);
    return result.dataUrl;
  }

  // Call only after committing the SQL change. Identical photos share one ID
  // across both visits and across all rooms in this installed copy.
  async function removeUnused(id) {
    if (!id || ctx().phone || !writable() || !can("media.remove")) return;
    try {
      const references = await cove.sql.query(
        "SELECT 1 AS in_use FROM entries WHERE json_extract(body, '$.first.photoId') = ? OR json_extract(body, '$.later.photoId') = ? LIMIT 1",
        [id, id]
      );
      if (!Array.isArray(references) || references.length || ctx().phone || !writable()) return;
      await cove.media.remove({ id });
    } catch {
      must(false, "Photo cleanup could not be confirmed. Refresh the records on your Mac before making more changes.");
    }
  }

  return Object.freeze({ capture, save, read, removeUnused, load, guide });
})();
