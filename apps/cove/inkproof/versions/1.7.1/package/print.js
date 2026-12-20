"use strict";
const Press = (() => {
  const plates = ["key", "petal", "pollen"].map((name) => {
    const image = new Image();
    image.src = "assets/" + name + ".webp";
    return image;
  });
  const ready = Promise.all(plates.map((p) => p.decode()));
  const cache = new Map();
  function plate(index, color) {
    const key = index + color;
    if (cache.has(key)) return cache.get(key);
    const source = plates[index];
    const layer = document.createElement("canvas");
    layer.width = source.naturalWidth;
    layer.height = source.naturalHeight;
    const brush = layer.getContext("2d");
    brush.drawImage(source, 0, 0);
    brush.globalCompositeOperation = "source-in";
    brush.fillStyle = color;
    brush.fillRect(0, 0, layer.width, layer.height);
    if (cache.size > 22) cache.delete(cache.keys().next().value);
    cache.set(key, layer);
    return layer;
  }
  function splitTitle(text) {
    const words = text.toLocaleUpperCase().split(/\s+/);
    if (words.length === 1) {
      const letters = Array.from(words[0]);
      if (
        letters.length < 6 ||
        !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(
          text,
        )
      )
        return [words[0], ""];
      const cut = Math.ceil(letters.length / 2);
      return [letters.slice(0, cut).join(""), letters.slice(cut).join("")];
    }
    let best = 1,
      difference = Infinity;
    for (let i = 1; i < words.length; i++) {
      const diff = Math.abs(
        words.slice(0, i).join(" ").length - words.slice(i).join(" ").length,
      );
      if (diff < difference) {
        difference = diff;
        best = i;
      }
    }
    return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
  }
  function draw(canvas, p, options = {}) {
    if (!plates.every((img) => img.complete && img.naturalWidth)) return;
    const ctx = canvas.getContext("2d");
    const layout = options.layout || p.layout;
    const colors = p.proofs[options.proof || p.active];
    const hidden = options.hidden ?? -1;
    const [base, petal, pollen, paper] = colors;
    const size =
      layout === "ticket"
        ? [960, 440]
        : layout === "card"
          ? [760, 555]
          : [820, 730];
    const [w, h] = size;
    const scale = options.maxSide
      ? options.maxSide / Math.max(w, h)
      : Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    const width = Math.round(w * scale);
    const height = Math.round(h * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
    ctx.imageSmoothingQuality = "high";
    const fill = (color, x, y, width, height) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    };
    const background = hidden === 0 ? paper : base;
    fill(background, 0, 0, w, h);
    function type(text, x, y, font, color, maxWidth) {
      if (!text || !color) return;
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(text, x, y, maxWidth);
    }
    function movePlate(index) {
      const amount =
        options.separation?.ink === index ? options.separation.amount : 0;
      ctx.globalAlpha *= 1 - amount;
      ctx.translate(17 * amount, -8 * amount);
    }
    function headline(text, x, y, width, height) {
      if (hidden === 2 || !text) return;
      ctx.save();
      movePlate(2);
      ctx.font =
        '900 200px Impact, "Arial Narrow", "Helvetica Neue", sans-serif';
      const metrics = ctx.measureText(text);
      const glyphHeight = metrics.actualBoundingBoxAscent || 145;
      ctx.translate(x, y);
      const scaleY = height / glyphHeight;
      const fit = width / Math.max(1, metrics.width);
      ctx.scale(
        Array.from(text).length < 4 ? Math.min(fit, 1.25 * scaleY) : fit,
        scaleY,
      );
      ctx.fillStyle = pollen;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
    function flower(x, y, width) {
      const height = (width * plates[0].naturalHeight) / plates[0].naturalWidth;
      ctx.drawImage(plate(0, background), x, y, width, height);
      for (const [i, color] of [
        [1, petal],
        [2, pollen],
      ]) {
        if (hidden === i) continue;
        ctx.save();
        movePlate(i);
        ctx.drawImage(plate(i, color), x, y, width, height);
        ctx.restore();
      }
    }
    const [line1, line2] = splitTitle(p.title);
    const meta = hidden === 3 ? null : paper;
    function photo(x, y, width) {
      const height = width * 0.75;
      if (hidden !== 1) {
        ctx.save();
        movePlate(1);
        fill(petal, x + 8, y + 8, width, height);
        ctx.restore();
      }
      fill(background, x, y, width, height);
      if (options.image)
        Artwork.drawCrop(
          ctx,
          options.image,
          p.artwork.crop,
          x,
          y,
          width,
          height,
        );
      else if (options.croppedImage) {
        ctx.drawImage(options.croppedImage, x, y, width, height);
      } else {
        const thumb = Artwork.thumbnail(p.artwork.preview, options.refresh);
        if (thumb) ctx.drawImage(thumb, x, y, width, height);
      }
    }
    if (p.artwork && layout === "poster") {
      type(p.name.toUpperCase(), 30, 32, "bold 14px monospace", meta, 620);
      type(
        "IP / " + (options.proof || p.active),
        720,
        32,
        "bold 13px monospace",
        meta,
        80,
      );
      headline(line1, 24, 145, 754, 97);
      photo(100, 165, 604);
      headline(line2, 25, 680, 758, 71);
      type(p.caption.toUpperCase(), 30, 710, "bold 14px monospace", meta, 740);
    } else if (p.artwork && layout === "ticket") {
      fill(hidden === 3 ? background : paper, 720, 0, 240, h);
      photo(336, 48, 350);
      headline(line1, 20, 142, 295, 88);
      headline(line2, 20, 257, 295, 87);
      type(p.caption.toUpperCase(), 23, 397, "bold 15px monospace", meta, 655);
      type(
        InkLocale.text(p.language, "admit"),
        746,
        78,
        "bold 21px monospace",
        base,
        180,
      );
      type(p.name.toUpperCase(), 746, 112, "bold 13px monospace", base, 175);
      for (let i = 0; i < 45; i++)
        fill(base, 748 + i * 3.75, 236, 1 + ((i * 7) % 3), 99);
      type(
        "IP / " + (options.proof || p.active),
        746,
        395,
        "bold 15px monospace",
        base,
        170,
      );
    } else if (p.artwork) {
      photo(328, 81, 396);
      headline(line1, 18, 165, 287, 102);
      headline(line2, 18, 298, 287, 103);
      fill(hidden === 3 ? background : paper, 0, 434, w, 121);
      type(p.name.toUpperCase(), 27, 470, "bold 15px monospace", base, 470);
      type(p.caption, 26, 512, "bold 25px Arial", base, 675);
    } else if (layout === "poster") {
      type(p.name.toUpperCase(), 29, 32, "bold 13px monospace", meta, 480);
      type(
        "IP  /  " + (options.proof || p.active),
        719,
        32,
        "bold 12px monospace",
        meta,
        80,
      );
      headline(line1, 22, 222, 720, 163);
      headline(line2, 44, 655, 748, 180);
      flower(286, 59, 483);
      ctx.save();
      ctx.globalAlpha = 0.19;
      headline(line1, 22, 222, 720, 163);
      ctx.restore();
      type(p.caption.toUpperCase(), 30, 703, "bold 15px monospace", meta, 720);
    } else if (layout === "ticket") {
      fill(hidden === 3 ? background : paper, 717, 0, 243, h);
      flower(285, -50, 365);
      headline(line1, 22, 164, 435, 109);
      headline(line2, 22, 292, 561, 115);
      type(p.caption.toUpperCase(), 25, 400, "bold 14px monospace", meta, 655);
      type(
        InkLocale.text(p.language, "admit"),
        747,
        62,
        "bold 24px monospace",
        base,
        180,
      );
      type(p.name.toUpperCase(), 749, 102, "bold 13px monospace", base, 165);
      for (let i = 0; i < 45; i++)
        fill(base, 750 + i * 3.75, 236, 1 + ((i * 7) % 3), 99);
      type(
        "IP   /   " + (options.proof || p.active),
        749,
        385,
        "bold 17px monospace",
        base,
        167,
      );
    } else {
      flower(378, -96, 382);
      headline(line1, 24, 180, 390, 117);
      headline(line2, 24, 323, 478, 117);
      fill(hidden === 3 ? background : paper, 0, 434, w, 121);
      type(p.name.toUpperCase(), 27, 470, "bold 15px monospace", base, 470);
      type(p.caption, 26, 512, "bold 25px Arial", base, 675);
    }
    canvas.setAttribute(
      "aria-label",
      [p.title, p.name, InkLocale.text(p.language, layout), ...colors].join(
        " · ",
      ),
    );
  }
  async function savedPreviews(project, image, maxLength, maxSide) {
    await ready;
    const croppedImage =
      !image && project.artwork
        ? await Artwork.decode(project.artwork.preview)
        : null;
    const print = document.createElement("canvas");
    return ["A", "B"].map((proof) => {
      let side = maxSide;
      while (true) {
        draw(print, project, { proof, image, croppedImage, maxSide: side });
        for (const quality of [0.92, 0.78]) {
          const url = print.toDataURL("image/webp", quality);
          if (
            url.length <= maxLength &&
            /^data:image\/(webp|png);base64,/.test(url)
          ) {
            return {
              label: InkLocale.text(project.language, "proof") + " " + proof,
              image: url,
              selected: project.active === proof,
            };
          }
          if (url.startsWith("data:image/png;")) break;
        }
        if (side <= 2)
          throw Error(InkLocale.text(project.language, "imageError"));
        side = Math.max(1, Math.floor(side * 0.75));
      }
    });
  }
  return { ready, draw, savedPreviews };
})();
