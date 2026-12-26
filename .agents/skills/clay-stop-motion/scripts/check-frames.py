#!/usr/bin/env python3
"""Preflight a JSON exposure sheet of same-size, static PNG or WebP poses."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import sys
import zlib


def require(ok, message):
    if not ok:
        raise ValueError(message)


def png_size(buf):
    at, size, pixels = 8, None, False
    while at + 12 <= len(buf):
        length, tag = struct.unpack_from(">I4s", buf, at)
        end = at + 8 + length
        require(end + 4 <= len(buf), "truncated PNG chunk")
        require(zlib.crc32(buf[at + 4:end]) == struct.unpack_from(">I", buf, end)[0],
                "PNG checksum failed")
        require(tag != b"acTL", "split animated PNG into stills")
        if at == 8:
            require(tag == b"IHDR" and length == 13, "missing PNG header")
            size = struct.unpack_from(">II", buf, at + 8)
        if tag == b"IDAT" and length:
            pixels = True
        at = end + 4
        if tag == b"IEND":
            require(pixels and size and length == 0 and at == len(buf), "incomplete PNG")
            return size
    raise ValueError("missing PNG end")


def webp_size(buf):
    require(len(buf) == 8 + int.from_bytes(buf[4:8], "little"), "incorrect WebP size")
    at, canvas, size = 12, None, None
    while at + 8 <= len(buf):
        tag, length = struct.unpack_from("<4sI", buf, at)
        at += 8
        require(at + length <= len(buf), "truncated WebP chunk")
        data = buf[at:at + length]
        require(tag not in (b"ANIM", b"ANMF"), "split animated WebP into stills")
        if tag == b"VP8X":
            require(length >= 10 and not data[0] & 2, "invalid or animated WebP")
            canvas = tuple(int.from_bytes(data[i:i + 3], "little") + 1 for i in (4, 7))
        elif tag == b"VP8 ":
            require(length >= 10 and data[3:6] == b"\x9d\x01\x2a", "invalid VP8 header")
            size = tuple(n & 16383 for n in struct.unpack_from("<HH", data, 6))
        elif tag == b"VP8L":
            require(length >= 5 and data[0] == 47, "invalid VP8L header")
            bits = int.from_bytes(data[1:5], "little")
            size = (1 + (bits & 16383), 1 + ((bits >> 14) & 16383))
        at += length + (length & 1)
    require(size and at == len(buf) and (canvas is None or canvas == size),
            "incomplete WebP or mismatched canvas")
    return size


def check(path):
    root = path.resolve().parent
    data = json.loads(path.read_text(encoding="utf-8"))
    require(isinstance(data, dict), "expected an object")
    fps = data.get("fps", 12)
    require(type(fps) is int and 1 <= fps <= 120, "fps must be an integer from 1 to 120")
    poses = data.get("poses")
    require(isinstance(poses, list) and poses, "expected a nonempty poses array")
    for key in ("title", "description"):
        require(isinstance(data.get(key, ""), str), f"{key} must be text")
    files, seen, warnings = {}, {}, []
    canvas, ticks = None, 0
    for i, p in enumerate(poses):
        context = f"pose {i + 1}"
        require(isinstance(p, dict), f"{context} must be an object")
        hold = p.get("hold")
        require(type(hold) is int and hold >= 1, f"{context} needs a positive integer hold")
        ticks += hold
        require(ticks * 1000 / fps <= 2147483647, "duration exceeds browser timer range")
        for key in ("label", "caption"):
            require(isinstance(p.get(key, ""), str), f"{context} {key} must be text")
        require(type(p.get("contact", False)) is bool, f"{context} contact must be boolean")
        src = p.get("src")
        require(isinstance(src, str) and src.strip(), f"{context} needs a relative src")
        relative = Path(src)
        f = (root / relative).resolve()
        require(not relative.is_absolute() and root in f.parents,
                f"{context} must stay inside the sheet folder")
        require(f.is_file(), f"{context} missing file {src}")
        if src not in files:
            buf = f.read_bytes()
            try:
                if buf.startswith(b"\x89PNG\r\n\x1a\n") and f.suffix.lower() == ".png":
                    dim = png_size(buf)
                elif (buf[:4], buf[8:12]) == (b"RIFF", b"WEBP") and f.suffix.lower() == ".webp":
                    dim = webp_size(buf)
                else:
                    raise ValueError("use a static PNG or WebP with matching extension")
            except ValueError as e:
                raise ValueError(f"{context} {src} — {e}") from e
            require(min(dim) > 0, f"{context} has an empty canvas")
            if canvas is None:
                canvas = dim
            require(dim == canvas, f"{context} {src} is {dim}, expected {canvas}")
            digest = hashlib.sha256(buf).hexdigest()
            files[src] = digest
            if digest in seen:
                warnings.append(f"{src} repeats {seen[digest]}. Reuse the same file if intentional.")
            seen[digest] = src
    if len(seen) == 1:
        warnings.append("Only one distinct image. This sheet cannot show a pose change.")
    return dict(width=canvas[0], height=canvas[1], fps=fps, poses=len(poses), ticks=ticks,
                duration=round(ticks / fps, 4), distinct=len(seen), warnings=warnings)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sheet", type=Path)
    args = parser.parse_args()
    try:
        print(json.dumps(check(args.sheet), ensure_ascii=False))
    except (OSError, ValueError, OverflowError, struct.error) as error:
        sys.exit(f"Frame check failed — {error}")
