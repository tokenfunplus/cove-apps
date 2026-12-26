cove.ready.then(() => {
  let p = document.querySelector("p"),
    b = document.querySelector(".btn");
  p.textContent = cove.ui.getContext().snapshot?.items?.[0]?.content || "Open your local workspace.";
  b.onclick = () => cove.ui.openPanel();
  b.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") b.click();
  };
  cove.ui.setInlineHeight(Math.min(480, document.body.scrollHeight + 22));
});
