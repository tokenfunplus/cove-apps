class KeepControl extends HTMLElement {
  #spaceHeld = false;

  constructor() {
    super();
    this.addEventListener("click", event => {
      if (!this.disabled) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { capture: true });
    this.addEventListener("keydown", event => {
      if (event.target !== this || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      if (this.disabled || event.repeat) return;
      if (event.key === "Enter") this.click();
      else {
        this.#spaceHeld = true;
        this.setAttribute("data-held", "");
      }
    });
    this.addEventListener("keyup", event => {
      if (event.key !== " " || !this.#spaceHeld) return;
      event.preventDefault();
      this.#release();
      if (!this.disabled) this.click();
    });
    this.addEventListener("blur", () => this.#release());
  }

  connectedCallback() {
    this.setAttribute("role", "button");
    this.tabIndex = this.disabled ? -1 : 0;
  }

  get disabled() {
    return this.getAttribute("aria-disabled") === "true";
  }

  set disabled(value) {
    if (value === this.disabled) return;
    this.setAttribute("aria-disabled", String(value));
    if (value) this.#release();
    this.tabIndex = value ? -1 : 0;
  }

  #release() {
    this.#spaceHeld = false;
    this.removeAttribute("data-held");
  }
}

customElements.define("keep-control", KeepControl);
