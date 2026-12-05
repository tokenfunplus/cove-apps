"use strict";
const Ink = (() => {
  const roles = ["background", "accent", "text", "paper"];
  const layouts = ["poster", "ticket", "card"];
  const version = "inkproof/1";
  const first = {
    format: version,
    name: "Hothouse",
    title: "Night Bloom",
    caption: "After hours at the glasshouse",
    proofs: {
      A: ["#26152D", "#F04F91", "#E4F553", "#F5F0E5"],
      B: ["#182E32", "#FF895E", "#F7CE82", "#F0EAD8"],
    },
    locks: [false, false, false, false],
    active: "A",
    layout: "poster",
    language: "en",
  };
  const hex = (value) =>
    typeof value === "string" && /^#[a-f0-9]{6}$/i.test(value)
      ? value.toUpperCase()
      : null;
  function record(raw, validPreview = Artwork.isPreview) {
    if (
      !raw ||
      raw.format !== version ||
      typeof raw.name !== "string" ||
      !raw.name.trim() ||
      typeof raw.title !== "string" ||
      !raw.title.trim() ||
      typeof raw.caption !== "string"
    )
      return null;
    if (raw.artwork && !validPreview(raw.artwork.preview)) return null;
    if (raw.imageSource && (!raw.artwork || !Artwork.isSource(raw.imageSource)))
      return null;
    const normalized = {};
    for (const key of ["A", "B"]) {
      const colors = raw.proofs?.[key];
      if (!Array.isArray(colors) || colors.length !== 4 || !colors.every(hex))
        return null;
      normalized[key] = colors.map(hex);
    }
    return {
      ...(raw.artwork
        ? {
            artwork: {
              crop: Artwork.crop(raw.artwork.crop),
              preview: raw.artwork.preview,
            },
          }
        : {}),
      ...(raw.imageSource ? { imageSource: raw.imageSource } : {}),
      format: version,
      name: raw.name.trim().slice(0, 48),
      title: raw.title.trim().slice(0, 54),
      caption: raw.caption.trim().slice(0, 86),
      proofs: normalized,
      active: raw.active === "B" ? "B" : "A",
      layout: layouts.includes(raw.layout) ? raw.layout : "poster",
      language: InkLocale.resolve(raw.language),
      locks: roles.map((_, i) => raw.locks?.[i] === true),
    };
  }
  const fresh = () => record(first);
  function lum(color) {
    const values = [1, 3, 5]
      .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
      .map((v) =>
        v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4),
      );
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  }
  function contrast(a, b) {
    const x = lum(a),
      y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  const labelInk = (color) =>
    contrast(color, "#FFFFFF") > contrast(color, "#101010")
      ? "#FFFFFF"
      : "#101010";
  function fileFor(p) {
    const colors = Object.fromEntries(
      roles.map((r, i) => [
        r,
        { $type: "color", $value: p.proofs[p.active][i] },
      ]),
    );
    return { ...colors, $extensions: { "io.hicove.inkproof": p } };
  }
  function readFile(raw, current) {
    const native = record(raw?.$extensions?.["io.hicove.inkproof"] ?? raw);
    if (raw?.$extensions?.["io.hicove.inkproof"] != null && !native)
      return null;
    if (!roles.some((role) => Object.hasOwn(raw ?? {}, role))) return native;
    const colors = roles.map((role) => hex(raw?.[role]?.$value ?? raw?.[role]));
    if (!colors.every(Boolean)) return null;
    const copy = native || record(current);
    copy.proofs[copy.active] = colors;
    for (let i = 0; i < roles.length; i++) {
      if (copy.locks[i])
        copy.proofs[copy.active === "A" ? "B" : "A"][i] = colors[i];
    }
    return copy;
  }
  function attachment(p, preview = p.artwork?.preview) {
    const clean = (text) => text.replace(/[\r\n\t]+/g, " ").trim();
    // Keep snapshot identifiers stable across UI translation changes.
    const locked = roles.filter((_, i) => p.locks[i]).join(", ");
    return [
      clean(p.title),
      clean(p.caption),
      "A  " + p.proofs.A.join("  "),
      "B  " + p.proofs.B.join("  "),
      [
        p.layout,
        "Proof " + p.active,
        p.language === "zh"
          ? "简体中文"
          : p.language === "en"
            ? "English"
            : p.language,
      ].join(" · "),
      ...(locked ? ["Locked: " + locked] : []),
      ...(preview ? [Artwork.encodePreview(preview)] : []),
    ].join("\n");
  }
  function fromAttachment(item) {
    if (typeof item?.content !== "string") return null;
    const [title, caption, a, b, detail, ...rest] = item.content.split("\n");
    if (!a?.startsWith("A  ") || !b?.startsWith("B  ") || !detail) return null;
    const locked = rest[0]?.startsWith("Locked: ") ? rest.shift() : "";
    const preview = rest.length ? Artwork.readPreview(rest) : item.thumbnail;
    if (rest.length && !preview) return null;
    const [layout, proof, language] = detail.split(" · ");
    return record(
      {
        format: version,
        name: item.label,
        ...(preview ? { artwork: { preview } } : {}),
        title,
        caption,
        layout,
        active: proof === "Proof B" ? "B" : "A",
        language: InkLocale.resolve(language),
        proofs: {
          A: a.trim().split(/\s+/).slice(1),
          B: b.trim().split(/\s+/).slice(1),
        },
        locks: roles.map((role) =>
          locked
            .replace(/^Locked: /, "")
            .split(", ")
            .includes(role),
        ),
      },
      Artwork.isCardPreview,
    );
  }
  return {
    roles,
    layouts,
    fresh,
    record,
    hex,
    contrast,
    labelInk,
    fileFor,
    readFile,
    attachment,
    fromAttachment,
  };
})();
