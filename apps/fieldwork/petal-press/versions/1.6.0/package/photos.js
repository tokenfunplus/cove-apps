"use strict";

window.photos = (() => {
  const MiB = 1024 * 1024;
  const maxSide = 1900;

  function inspect(dataUrl) {
    const header = typeof dataUrl === "string" && /^data:image\/(png|jpeg);base64,/.exec(dataUrl);
    must(header, "Use a JPEG photo or a transparent PNG from Cove.");
    const length = dataUrl.length - header[0].length;
    must(length > 0 && length % 4 === 0 && length <= 32 * MiB, "Choose a photo up to 24 MiB.");
    const padding = dataUrl.endsWith("==") ? 2 : dataUrl.endsWith("=") ? 1 : 0;
    return { png: header[1] === "png", bytes: length * 3 / 4 - padding };
  }

  async function load(dataUrl) {
    inspect(dataUrl);
    const image = new Image();
    image.src = dataUrl;
    try {
      await image.decode();
    } catch {
      must(false, "This photo could not be opened. Choose another JPEG or PNG.");
    }
    const { naturalWidth: width, naturalHeight: height } = image;
    must(width && height && width * height <= 50000000, "Choose a photo up to 50 megapixels.");
    return image;
  }

  // Use the same bounded copy for the draft, the cutout review and storage.
  // Keep small files byte-identical so Cove can reuse an existing photo ID.
  async function prepare(dataUrl) {
    const { png, bytes } = inspect(dataUrl);
    const image = await load(dataUrl);
    const { naturalWidth: width, naturalHeight: height } = image;
    const limit = (png ? 17 : 4) * MiB;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    if (scale === 1 && bytes <= limit) return dataUrl;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    try {
      const context = canvas.getContext("2d", { alpha: png });
      must(context, "Unable to resize the photo. Try a smaller image.");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const output = canvas.toDataURL(png ? "image/png" : "image/jpeg", 0.9);
      must(inspect(output).bytes <= limit, "Choose a smaller photo for this print.");
      return output;
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  async function capture() {
    const help = ctx().phone
      ? "Connect to your Mac and enable Phone camera for Petal Press."
      : "Enable camera access for Petal Press and check the browser camera permission.";
    must(can("camera.capture"), help);
    let result;
    try {
      // Single-photo review also offers the phone's existing photo picker.
      result = await cove.camera.capture({ count: 1 });
    } catch {
      must(false, help);
    }
    if (!result) return null;
    return prepare(result.photos?.[0]?.dataUrl);
  }

  async function cut(dataUrl) {
    must(!ctx().phone && can("local.cutout"), "Open Petal Press on your Mac to make a cutout.");
    const input = dataUrl ? { image: await prepare(dataUrl) } : {};
    let result;
    try {
      result = await cove.local.cutout(input);
    } catch {
      must(false, "Check the local cutout permission and SAM 2.1 model in Cove. You can keep the photo as it is.");
    }
    if (!result) return null;
    must(inspect(result.dataUrl).png, "The cutout needs a transparent PNG. Keep the original or try again.");
    return prepare(result.dataUrl);
  }

  // Only call after the user chooses to save. Capture and cut never write.
  async function save(dataUrl) {
    const help = "Connect to your Mac and allow adding photos and editing records for this copy.";
    must(writable() && can("media.put"), help);
    const photo = await prepare(dataUrl);
    must(writable() && can("media.put"), help);
    let result;
    try {
      result = await cove.media.put({ dataUrl: photo });
    } catch {
      must(false, "Photo save interrupted. Check the connection, editing access and space in the Mac photo library before retrying.");
    }
    must(typeof result?.id === "string" && result.id, "Photo save unconfirmed. Check the copy on your Mac before retrying.");
    return result.id;
  }

  // Share the in-flight transfer between the print and its thumbnail.
  const cache = new Map();
  function read(id) {
    if (!id || !ctx().phone || !ctx().connected || !can("media.get")) {
      cache.clear();
      return fetchPhoto(id);
    }
    const pending = cache.get(id) || fetchPhoto(id);
    cache.delete(id);
    cache.set(id, pending);
    while (cache.size > 3) cache.delete(cache.keys().next().value);
    const forget = () => { if (cache.get(id) === pending) cache.delete(id); };
    pending.then(data => { if (!data || data.length > 4 * MiB) forget(); }, forget);
    return pending;
  }

  async function fetchPhoto(id) {
    if (!id) return null;
    const help = "Could not read this photo. Check your connection and reopen the copy on your Mac.";
    must(can("media.get"), help);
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

  // Call after the SQL change commits. Other visits can share identical bytes.
  async function removeUnused(id) {
    cache.delete(id);
    if (!id || ctx().phone || !writable() || !can("media.remove")) return;
    try {
      const references = await cove.sql.query(
        "SELECT 1 AS in_use FROM entries WHERE json_extract(body, '$.photoId') = ? LIMIT 1", [id]
      );
      if (!Array.isArray(references) || references.length || ctx().phone || !writable()) return;
      await cove.media.remove({ id });
    } catch {
      must(false, "Photo cleanup could not be confirmed. Refresh the records on your Mac before making more changes.");
    }
  }

  return Object.freeze({ capture, cut, save, read, removeUnused, load });
})();
