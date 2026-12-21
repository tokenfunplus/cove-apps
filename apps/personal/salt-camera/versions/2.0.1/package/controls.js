// Custom focus-managed sheets and dial tracks. Only text entry and the
// operating system's file picker use form fields.
window.SaltControls = (() => {
  const sheet = document.getElementById("popup"),
    veil = document.getElementById("veil");
  const background = document.querySelectorAll(".cc-top,.cc-main");
  let returnTo, closed;
  function show() {
    if (!sheet.hidden) return;
    returnTo = document.activeElement;
    background.forEach((el) => (el.inert = true));
    document.body.style.overflow = "hidden";
    sheet.hidden = veil.hidden = false;
    sheet.querySelector("button").focus({ preventScroll: true });
  }
  function close() {
    if (sheet.hidden) return;
    sheet.hidden = veil.hidden = true;
    background.forEach((el) => (el.inert = false));
    document.body.style.overflow = "";
    returnTo?.focus({ preventScroll: true });
    closed?.();
  }
  veil.onclick = close;
  document.addEventListener("keydown", (e) => {
    if (sheet.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const nodes = [
      ...sheet.querySelectorAll(
        'button:not(:disabled),input,textarea,[tabindex="0"]',
      ),
    ].filter((e) => e.getClientRects().length);
    const i = nodes.indexOf(document.activeElement);
    if (
      i === -1 ||
      (e.shiftKey && i === 0) ||
      (!e.shiftKey && i === nodes.length - 1)
    ) {
      e.preventDefault();
      nodes[e.shiftKey ? nodes.length - 1 : 0]?.focus();
    }
  });
  function track(el, min, max, step, apply, vertical = false) {
    el.classList.add("track");
    el.tabIndex = 0;
    el.setAttribute("role", "slider");
    el.setAttribute("aria-valuemin", min);
    el.setAttribute("aria-valuemax", max);
    if (vertical) el.setAttribute("aria-orientation", "vertical");
    function sync(value) {
      el.setAttribute("aria-valuenow", value);
      el.style.setProperty(
        "--amount",
        (100 * (value - min)) / (max - min) + "%",
      );
    }
    function move(value) {
      const next =
        Math.round(
          Math.min(
            max,
            Math.max(min, min + Math.round((value - min) / step) * step),
          ) * 100,
        ) / 100;
      sync(next);
      apply(next);
    }
    function drag(e) {
      const rect = el.getBoundingClientRect();
      const pos = vertical
        ? (rect.bottom - e.clientY) / rect.height
        : (e.clientX - rect.left) / rect.width;
      move(min + pos * (max - min));
    }
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      drag(e);
    };
    el.onpointermove = (e) => {
      if (el.hasPointerCapture(e.pointerId)) drag(e);
    };
    el.onkeydown = (e) => {
      const now = Number(el.getAttribute("aria-valuenow"));
      const next = {
        ArrowLeft: now - step,
        ArrowRight: now + step,
        ArrowDown: now - step,
        ArrowUp: now + step,
        Home: min,
        End: max,
        PageDown: now - 5 * step,
        PageUp: now + 5 * step,
      }[e.key];
      if (next !== undefined) {
        e.preventDefault();
        move(next);
      }
    };
    return sync;
  }
  return {
    show,
    close,
    track,
    onClose(fn) {
      closed = fn;
    },
  };
})();
