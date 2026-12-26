const maxURL = 150 * 1024;
const maxFile = 20 * 1024 * 1024;
const formats = new Set(["image/jpeg", "image/png", "image/webp"]);

function fail(code, message) {
  throw Object.assign(new Error(message), { code });
}

function dataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// A canvas export strips source metadata, including location. Keep the original
// bitmap for each retry so a smaller copy is never resampled from a lossy one.
async function encode(bitmap) {
  const { width, height } = bitmap;
  if (Math.max(width, height) > 12288 || width * height > 50_000_000)
    fail("PHOTO_LIMIT", "Use a photo up to 50 MP and 12,288 pixels per side.");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  let scale = Math.min(1, 1440 / Math.max(width, height));
  let format = "image/webp";
  const exportBlob = quality => new Promise(resolve => canvas.toBlob(resolve, format, quality));
  for (let pass = 0; pass < 6; pass++) {
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const quality = pass === 0 ? 0.89 : 0.76;
    let blob = await exportBlob(quality);
    // Browsers without a WebP encoder silently return PNG.
    if (blob?.type !== format && format === "image/webp") {
      format = "image/jpeg";
      blob = await exportBlob(quality);
    }
    if (!blob?.size || blob.type !== format) fail("BAD_PHOTO", "This browser could not encode the photo.");
    // JPEG and WebP both have a 23-byte data URL prefix.
    const length = 23 + 4 * Math.ceil(blob.size / 3);
    if (length <= maxURL) return dataURL(blob);
    // The first retry also lowers quality. Preserve extra pixels for
    // detailed photos instead of shrinking twice for the same size overrun.
    if (pass === 0 && length < maxURL * 1.5) continue;
    const ratio = maxURL / length;
    scale *= pass === 0 ? Math.cbrt(ratio) : Math.min(0.9, Math.sqrt(ratio));
  }
  fail("PHOTO_LIMIT", "This photo could not fit in a journal entry.");
}

export async function compressPhoto(file) {
  if (!file?.size || !formats.has(file.type)) fail("BAD_PHOTO", "Choose a JPEG, PNG or WebP photo.");
  if (file.size > maxFile) fail("PHOTO_LIMIT", "Choose a photo up to 20 MiB.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    return await encode(bitmap);
  } catch (error) {
    if (error.code === "PHOTO_LIMIT" || error.code === "BAD_PHOTO") throw error;
    fail("BAD_PHOTO", "The photo could not be read.");
  } finally {
    bitmap?.close();
  }
}
