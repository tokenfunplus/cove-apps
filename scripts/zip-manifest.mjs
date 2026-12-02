import { inflateRawSync } from "node:zlib";

const endSignature = 0x06054b50;
const centralSignature = 0x02014b50;
const localSignature = 0x04034b50;
const maxPackageBytes = 32 * 1024 * 1024;
const maxArchiveEntries = 4 * 512 + 64;
const utf8 = new TextDecoder("utf-8", { fatal: true });

export function archiveResources(bytes) {
  if (bytes.length < 22) throw new Error("Invalid App ZIP archive.");
  let end = -1;
  for (let offset = bytes.length - 22; offset >= Math.max(0, bytes.length - 22 - 65535); offset--) {
    if (bytes.readUInt32LE(offset) === endSignature &&
        offset + 22 + bytes.readUInt16LE(offset + 20) === bytes.length) {
      end = offset;
      break;
    }
  }
  if (end < 0 || bytes.readUInt16LE(end + 4) !== 0 || bytes.readUInt16LE(end + 6) !== 0 ||
      bytes.readUInt16LE(end + 8) !== bytes.readUInt16LE(end + 10))
    throw new Error("Invalid App ZIP directory.");
  const count = bytes.readUInt16LE(end + 10);
  const size = bytes.readUInt32LE(end + 12);
  const start = bytes.readUInt32LE(end + 16);
  if (count === 0xffff || count > maxArchiveEntries || size === 0xffffffff ||
      start === 0xffffffff || start + size !== end)
    throw new Error("Unsupported App ZIP directory.");
  let offset = start;
  let expandedTotal = 0;
  const resources = new Map();
  const seen = new Set();
  for (let index = 0; index < count; index++) {
    if (offset + 46 > end || bytes.readUInt32LE(offset) !== centralSignature)
      throw new Error("Invalid App ZIP entry.");
    const method = bytes.readUInt16LE(offset + 10);
    const compressedSize = bytes.readUInt32LE(offset + 20);
    const expandedSize = bytes.readUInt32LE(offset + 24);
    const nameLength = bytes.readUInt16LE(offset + 28);
    const extraLength = bytes.readUInt16LE(offset + 30);
    const commentLength = bytes.readUInt16LE(offset + 32);
    const next = offset + 46 + nameLength + extraLength + commentLength;
    if (next > end) throw new Error("Invalid App ZIP entry length.");
    const name = utf8.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    const key = name.endsWith("/") ? name.slice(0, -1) : name;
    if (!key || seen.has(key)) throw new Error(`Duplicate or invalid App ZIP entry: ${name}`);
    seen.add(key);
    if (expandedSize > maxPackageBytes - expandedTotal || compressedSize === 0xffffffff ||
        expandedSize === 0xffffffff)
      throw new Error("App ZIP exceeds the package resource limit.");
    const local = bytes.readUInt32LE(offset + 42);
    if (local + 30 > start || bytes.readUInt32LE(local) !== localSignature ||
        bytes.readUInt16LE(local + 8) !== method)
      throw new Error("Invalid App ZIP local entry.");
    const localNameLength = bytes.readUInt16LE(local + 26);
    const localExtraLength = bytes.readUInt16LE(local + 28);
    const dataStart = local + 30 + localNameLength + localExtraLength;
    if (dataStart + compressedSize > start ||
        utf8.decode(bytes.subarray(local + 30, local + 30 + localNameLength)) !== name)
      throw new Error("Invalid App ZIP data.");
    const compressed = bytes.subarray(dataStart, dataStart + compressedSize);
    const raw = method === 0 ? compressed : method === 8
      ? inflateRawSync(compressed, { maxOutputLength: maxPackageBytes - expandedTotal }) : null;
    if (!raw || raw.length !== expandedSize) throw new Error("Invalid App ZIP compression.");
    expandedTotal += raw.length;
    if (name.endsWith("/")) {
      if (raw.length) throw new Error("App ZIP directory contains data.");
    } else {
      if (resources.size >= 512) throw new Error("Too many App ZIP resources.");
      resources.set(name, raw);
    }
    offset = next;
  }
  if (offset !== end || !resources.has("manifest.json"))
    throw new Error("App ZIP has no valid manifest.");
  return resources;
}

export function archiveManifest(bytes) {
  return JSON.parse(utf8.decode(archiveResources(bytes).get("manifest.json")));
}
