export function webpDimensions(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 30 ||
      bytes.toString("ascii", 0, 4) !== "RIFF" ||
      bytes.toString("ascii", 8, 12) !== "WEBP")
    throw new Error("Expected a WebP image.");
  const kind = bytes.toString("ascii", 12, 16);
  let width;
  let height;
  if (kind === "VP8X") {
    width = 1 + bytes.readUIntLE(24, 3);
    height = 1 + bytes.readUIntLE(27, 3);
  } else if (kind === "VP8L" && bytes[20] === 0x2f) {
    width = 1 + (bytes[21] | ((bytes[22] & 0x3f) << 8));
    height = 1 + ((bytes[22] >> 6) | (bytes[23] << 2) | ((bytes[24] & 0x0f) << 10));
  } else if (kind === "VP8 " && bytes.toString("hex", 23, 26) === "9d012a") {
    width = bytes.readUInt16LE(26) & 0x3fff;
    height = bytes.readUInt16LE(28) & 0x3fff;
  } else {
    throw new Error("Unsupported WebP image header.");
  }
  if (width < 1 || height < 1 || width > 10000 || height > 10000)
    throw new Error("WebP image dimensions are out of range.");
  return { width, height };
}
