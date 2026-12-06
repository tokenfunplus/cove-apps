createTideSurface();

boot(async () => {
  const show = (context) => {
    const items = context.snapshot?.items ?? [];
    const content = $("snapshot");
    content.replaceChildren();
    if (!items.length) {
      content.append(itemNode("p", context.snapshot?.text || "No records were included in this snapshot."));
    }
    for (const item of items) {
      const card = itemNode("article");
      const url = item.thumbnail ?? item.previews?.find(preview => preview.selected)?.image ?? item.previews?.[0]?.image;
      if (/^data:image\/(png|webp);base64,[a-z0-9+/=]+$/i.test(url ?? "")) {
        const image = itemNode("img");
        image.alt = "Saved scene preview";
        image.src = url;
        card.append(image);
      }
      card.append(itemNode("h3", item.label), itemNode("p", item.content));
      content.append(card);
    }
  };
  show(cove.ui.getContext());
  cove.ui.onContextChange(show);
  click("open-panel", async () => { await cove.ui.openPanel(); });
});
