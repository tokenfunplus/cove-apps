"use strict";
$("change-art").onclick = async () => {
  const body = openSheet(t("changeArt"));
  const panel = make("div", undefined, "dialog-stack");
  body.append(panel);
  const active = () => panel.isConnected && $("dialog").open;
  let selected = null,
    framing = Artwork.crop(project.artwork?.crop),
    busy = false,
    restoring = false;
  const preview = make("canvas", undefined, "art-preview");
  preview.width = 480;
  preview.height = 360;
  preview.setAttribute("aria-label", t("cropPreview"));
  preview.setAttribute("role", "img");
  const paste = make("textarea", undefined, "art-paste");
  paste.rows = 2;
  paste.placeholder = t("pasteImage");
  paste.setAttribute("aria-label", t("pasteImage"));
  paste.onbeforeinput = (event) => event.preventDefault();
  const controls = make("div", undefined, "art-framing");
  const status = make("p");
  status.setAttribute("role", "status");
  const message = make("p", t("imageShare"));
  const apply = button(t("apply"), commit, "primary");
  const restore = button(t("restoreArt"), () => {
    selected = null;
    restoring = true;
    status.textContent = "";
    draw();
    apply.focus();
  });
  restore.hidden = !project.artwork;
  const pick = button(t("pickCutout"), () =>
    read(async () => {
      const result = await cove.images.removeBackground();
      return result && (await Artwork.decode(result.dataUrl));
    }),
  );
  pick.hidden = !cove.supports("images.removeBackground");
  const sliders = Object.entries({
    zoom: [100, 250, "zoomArt"],
    x: [0, 100, "positionX"],
    y: [0, 100, "positionY"],
  }).map(([key, [min, max, label]]) => {
    const wrap = make("label", t(label));
    const slider = make("input");
    slider.type = "range";
    slider.min = min;
    slider.max = max;
    slider.value = framing[key];
    slider.oninput = () => {
      framing[key] = Number(slider.value);
      draw();
    };
    wrap.append(slider);
    controls.append(wrap);
    return { key, slider };
  });
  function draw() {
    controls.hidden = !selected;
    preview.hidden = !selected && !restoring;
    restore.hidden = !project.artwork || restoring;
    pick.disabled = restore.disabled = busy;
    apply.disabled = busy || (!selected && !restoring);
    for (const { key, slider } of sliders) {
      slider.disabled = busy;
      slider.value = framing[key];
    }
    if (restoring) {
      Press.draw(preview, { ...project, artwork: null }, { layout: "poster" });
      preview.style.aspectRatio = "820/730";
      return;
    }
    if (!selected) return;
    preview.style.aspectRatio = "4/3";
    if (preview.width !== 480) {
      preview.width = 480;
      preview.height = 360;
    }
    const ctx = preview.getContext("2d");
    ctx.fillStyle = project.proofs[project.active][0];
    ctx.fillRect(0, 0, preview.width, preview.height);
    Artwork.drawCrop(
      ctx,
      selected.image,
      framing,
      0,
      0,
      preview.width,
      preview.height,
    );
  }
  function report(error) {
    status.className = "feedback";
    status.textContent =
      t("imageError") +
      (error?.message && error.message !== "image" ? " " + error.message : "");
  }
  async function read(getImage) {
    if (busy) return;
    busy = true;
    status.className = "";
    status.textContent = t("wait");
    draw();
    try {
      const image = await getImage();
      if (!active()) {
        image?.close?.();
        return;
      }
      if (image) {
        let next;
        try {
          next = await Artwork.prepare(image);
        } finally {
          image.close?.();
        }
        if (!active()) return;
        selected = next;
        restoring = false;
        framing = { ...Artwork.defaultCrop };
      }
      status.textContent = "";
    } catch (error) {
      if (active()) report(error);
    } finally {
      busy = false;
      if (active()) draw();
    }
  }
  // Pasting is an explicit keyboard/menu action in this dialog. No clipboard permission or background reads.
  panel.onpaste = onPaste;
  function onPaste(event) {
    if (!active()) return;
    const blob = Array.from(event.clipboardData?.items ?? [])
      .find(
        (item) =>
          item.kind === "file" && /^image\/(png|jpeg|webp)$/.test(item.type),
      )
      ?.getAsFile();
    event.preventDefault();
    if (!blob || blob.size > 16 * 1024 * 1024) {
      status.className = "feedback";
      status.textContent = t("pasteError");
      return;
    }
    read(() => createImageBitmap(blob));
  }
  function commit() {
    if (busy) return;
    if (restoring) {
      delete project.artwork;
      delete project.imageSource;
      changed();
      render(true);
      closeSheet();
      return;
    }
    if (!selected) return;
    const study = Artwork.proof(selected.image, framing);
    if (!study) {
      status.className = "feedback";
      status.textContent = t("blankCrop");
      return;
    }
    project.artwork = { crop: { ...framing }, preview: study };
    project.imageSource = selected.url;
    changed();
    render(true);
    closeSheet();
  }
  let drag;
  preview.onpointerdown = (e) => {
    if (!selected || busy || e.button !== 0) return;
    preview.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, frame: { ...framing } };
  };
  preview.onpointermove = (e) => {
    if (!drag || !selected || busy) return;
    const rect = preview.getBoundingClientRect(),
      img = selected.image;
    const scale =
      (Math.max(
        rect.width / img.naturalWidth,
        rect.height / img.naturalHeight,
      ) *
        framing.zoom) /
      100;
    for (const [key, px, extent] of [
      ["x", e.clientX, img.naturalWidth * scale - rect.width],
      ["y", e.clientY, img.naturalHeight * scale - rect.height],
    ]) {
      if (extent > 0.5)
        framing[key] = Math.round(
          Math.max(
            0,
            Math.min(100, drag.frame[key] - ((px - drag[key]) * 100) / extent),
          ),
        );
    }
    draw();
  };
  preview.onlostpointercapture = () => {
    drag = null;
  };
  panel.append(paste, pick, preview, controls, message, status, apply, restore);
  draw();
  paste.focus();
  if (project.imageSource) {
    busy = true;
    draw();
    try {
      selected = {
        url: project.imageSource,
        image: await Artwork.decode(project.imageSource),
      };
    } catch (error) {
      if (active()) report(error);
    } finally {
      busy = false;
      if (active()) draw();
    }
  }
};
