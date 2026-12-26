cove.ready.then(() => {
  let p = document.querySelector("p"),
    b = document.querySelector(".btn");
  const item = cove.ui.getContext().snapshot?.items?.[0];
  const copy = {
    en: ["Open your local workspace.", "Open " + document.title],
    zh: ["打开本地工作区。", "打开 " + document.title],
    ja: ["端末の作業スペースを開きます。", document.title + " を開く"],
    ko: ["기기에서 작업 공간을 여세요.", document.title + " 열기"],
  };
  const lang =
    { 当前选择: "zh", 現在の選択: "ja", "현재 선택": "ko", "Current selection": "en" }[item?.detail] ||
    navigator.language.toLowerCase().split("-")[0];
  const [fallback, action] = copy[lang] || copy.en;
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  p.textContent = item?.content || fallback;
  b.textContent = action;
  b.onclick = () => cove.ui.openPanel();
  b.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") b.click();
  };
  const card = document.querySelector("#snapshot");
  new ResizeObserver(() =>
    cove.ui.setInlineHeight(Math.min(480, Math.ceil(card.getBoundingClientRect().height) + 4)),
  ).observe(card);
});
