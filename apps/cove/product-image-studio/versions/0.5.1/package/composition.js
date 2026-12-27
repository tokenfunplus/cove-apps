export const frames = {
  square: [1600, 1600],
  portrait: [1600, 2000],
  wide: [1920, 1080],
};

export const backgrounds = {
  Transparent: null,
  White: "#ffffff",
  Sand: "#f0dfcd",
  Blush: "#e9bbad",
  Lilac: "#cfc8e9",
  Sage: "#c5d5c0",
  Ink: "#272730",
};

export const defaults = {
  shape: "square", color: backgrounds.Sand, scene: "Daylight", light: true, scale: 82, shadow: 30, x: 0, y: 0,
};

export const scenes = {
  Daylight: { color: backgrounds.Sand, shadow: 30 },
  Gallery: { color: "#e9e8e3", shadow: 21 },
  Sunset: { color: "#e59671", shadow: 44 },
  Midnight: { color: "#353147", shadow: 70 },
};

export function readSettings(value = {}) {
  const settings = { ...defaults };
  if (Object.hasOwn(frames, value.shape)) settings.shape = value.shape;
  if (value.color === null || /^#[0-9a-f]{6}$/i.test(value.color)) settings.color = value.color;
  settings.scene = Object.hasOwn(scenes, value.scene) ? value.scene : "";
  if (typeof value.light === "boolean") settings.light = value.light;
  for (const [key, min, max] of [["scale",20,200],["shadow",0,100],["x",-.48,.48],["y",-.48,.48]]) {
    if (Number.isFinite(value[key])) settings[key] = Math.max(min, Math.min(max,value[key]));
  }
  return settings;
}

function lighting(ctx, w, h, scene) {
  const draw = (gradient, colors) => {
    for (const [stop, color] of colors) gradient.addColorStop(stop, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  };
  if (scene === "Midnight" || scene === "Sunset") {
    const dark = scene === "Midnight";
    draw(ctx.createRadialGradient(.46*w, .42*h, 0, .46*w, .42*h, Math.max(w,h)*.8), dark
      ? [[0,"#bfb0f1"], [.43,"#6a6898"], [1,"#151626"]]
      : [[0,"#ffdaa4"], [.57,"#ea9464"], [1,"#9b4135"]]);
    draw(ctx.createLinearGradient(0, 0, 0, h), [[0,"#00000000"],[.76,"#00000000"],
      [.761, dark ? "#201c3f77" : "#7a1d1d33"], [1,"#fff8f032"]]);
  } else {
    draw(ctx.createLinearGradient(0,0,w*.65,h), [[0,"#ffffffb0"],[.52,"#ffffff00"],[.68,"#4d2e380e"],[1,"#ffffff66"]]);
    if (scene === "Daylight") {
      // The light and floor are part of the composition, so exports match the preview.
      draw(ctx.createLinearGradient(0,0,w*.74,h*.42), [[0,"#bf927438"],[.08,"#bd8b7048"],
        [.15,"#fff8e84a"], [.27,"#fff8e846"], [.34,"#bb896826"], [.4,"#fff8e855"],
        [.79,"#fff7df4d"], [.88,"#a3725d36"], [.96,"#a3725d36"], [1,"#fff2df16"]]);
    }
    if (scene) draw(ctx.createLinearGradient(0,0,0,h), [[0,"#00000000"],[.754,"#00000000"],
      [.76,"#fffdfa65"],[1,"#b29c8d28"]]);
  }
}

// Restrict each offset so at least a strip of the subject stays in frame.
export function position(settings, x, y) {
  settings.x = Math.min(.48, Math.max(-.48, x));
  settings.y = Math.min(.48, Math.max(-.48, y));
}

export function placement(width, height, photo, settings) {
  const factor = Math.min(width / photo.width, height / photo.height) * settings.scale / 100;
  const w = photo.width * factor;
  const h = photo.height * factor;
  return [(width - w) / 2 + width * settings.x, (height - h) / 2 + height * settings.y, w, h];
}

export function render(canvas, photo, settings, shape = settings.shape, maxSide) {
  const [width, height] = frames[shape];
  const factor = maxSide ? Math.min(1, maxSide / Math.max(width, height)) : 1;
  const w = Math.round(width * factor);
  const h = Math.round(height * factor);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  if (settings.color) {
    ctx.fillStyle = settings.color;
    ctx.fillRect(0, 0, w, h);
    if (settings.light) lighting(ctx, w, h, settings.scene);
  }
  if (!photo) return;
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  if (settings.shadow) {
    ctx.shadowColor = "rgba(20, 10, 14, " + settings.shadow / 100 + ")";
    ctx.shadowOffsetX = w * .022;
    ctx.shadowOffsetY = h * .032;
    ctx.shadowBlur = Math.min(w, h) * .045;
  }
  ctx.drawImage(photo, ...placement(w, h, photo, settings));
  ctx.restore();
}

export function pngFile(canvas, shape) {
  const [width, height] = frames[shape];
  return { name: "product-" + width + "x" + height + ".png", dataUrl: canvas.toDataURL("image/png") };
}

// Normalize local inputs to the size accepted by local.cutout, stripping metadata.
export async function decodePhoto(dataUrl) {
  if (!/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl)) throw new Error("Choose a PNG, JPEG or WebP photo.");
  const image = new Image();
  image.src = dataUrl;
  try { await image.decode(); }
  catch { throw new Error("Could not open the image. Try another PNG, JPEG or WebP file."); }
  const { naturalWidth: width, naturalHeight: height } = image;
  if (!width || !height || width * height > 50_000_000) throw new Error("Choose a photo up to 50 megapixels.");
  const canvas = document.createElement("canvas");
  const factor = Math.min(1, 2048 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * factor));
  canvas.height = Math.max(1, Math.round(height * factor));
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}
