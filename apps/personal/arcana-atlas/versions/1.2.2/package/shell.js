(() => {
  "use strict";
  const question = document.getElementById("question");
  const prompts = document.getElementById("prompts");
  prompts.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-prompt]");
    if (!chip || question.disabled || question.readOnly) return;
    question.value = ArcanaText.t(chip.dataset.prompt);
    question.dispatchEvent(new Event("input", { bubbles: true }));
    question.focus();
  });
  function syncPrompts() {
    prompts.hidden = question.disabled || question.readOnly;
  }
  new MutationObserver(syncPrompts).observe(question, { attributes: true, attributeFilter: ["readonly", "disabled"] });
  syncPrompts();
})();
