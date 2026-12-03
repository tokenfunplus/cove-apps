(() => {
  "use strict";
  const now = new Date();
  const today = document.getElementById("today");
  today.textContent = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(now);
  const question = document.getElementById("question");
  const prompts = document.getElementById("prompts");
  prompts.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-prompt]");
    if (!chip || question.disabled || question.readOnly) return;
    question.value = chip.dataset.prompt;
    question.dispatchEvent(new Event("input", { bubbles: true }));
    question.focus();
  });
  function syncPrompts() {
    prompts.hidden = question.disabled || question.readOnly;
  }
  new MutationObserver(syncPrompts).observe(question, { attributes: true, attributeFilter: ["readonly", "disabled"] });
  syncPrompts();
})();
