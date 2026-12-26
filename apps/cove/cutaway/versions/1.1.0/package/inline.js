cove.ready.then(() => {
  const item = cove.ui.getContext().snapshot?.items?.[0];
  const lang = navigator.language.split("-")[0];
  const b = document.querySelector(".btn"),
    p = document.querySelector("p");
  p.textContent = item?.content || "Cutaway";
  document.documentElement.lang = lang;
  const title = p.textContent.split(" · ")[0];
  const edition = Array.from({ length: 6 }, (_, i) => i).find((i) =>
    Object.values(TEXT).some((t) => t["title" + i] === title),
  );
  if (edition !== undefined) {
    const frame = document.getElementById("miniPrint"),
      img = frame.querySelector("img");
    img.onload = () => (frame.hidden = false);
    img.src = "art/" + String(edition + 1).padStart(2, "0") + ".webp";
  }
  b.textContent =
    { zh: "在 Cutaway 中打开", ja: "Cutaway で開く", ko: "Cutaway에서 열기" }[lang] || "Open in Cutaway";
  b.onclick = () => cove.ui.openPanel();
  b.onkeydown = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      b.click();
    }
  };
  const card = document.querySelector("#snapshot");
  new ResizeObserver(() =>
    cove.ui.setInlineHeight(Math.min(550, Math.ceil(card.getBoundingClientRect().height + 3))),
  ).observe(card);
});
