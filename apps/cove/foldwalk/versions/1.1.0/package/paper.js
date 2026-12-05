// Four rigid leaves share their hinges. The angle controls both depth and projected width.
export function foldedPaper(stage, paper, onToggle, onGesture, onLeaf) {
  const leaves = Array.from({ length: 4 }, (_, i) => {
    const leaf = document.createElement("div");
    leaf.className = "paper-leaf";
    leaf.style.backgroundPosition = (i * 100) / 3 + "% center";
    const imprint = document.createElement("span");
    imprint.className = "leaf-number";
    const label = document.createElement("span");
    label.className = "leaf-title";
    leaf.append(imprint, label);
    paper.append(leaf);
    return leaf;
  });
  let amount = 0.22,
    target = amount,
    animation = 0,
    drag = null,
    width = 0,
    height = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function paint(value) {
    amount = Math.min(1, Math.max(0, value));
    const radians = ((1 - amount) * 63 * Math.PI) / 180,
      face = width / 4;
    const step = face * Math.cos(radians),
      depth = face * Math.sin(radians);
    paper.style.transform =
      "translate3d(" + (width - step * 4) / 2 + "px,0," + -depth / 2 + "px)";
    leaves.forEach((leaf, i) => {
      const sign = i % 2 ? 1 : -1;
      leaf.style.transform =
        "translate3d(" +
        i * step +
        "px,0," +
        (i % 2) * depth +
        "px) rotateY(" +
        sign * radians +
        "rad)";
      leaf.style.setProperty(
        "--shadow",
        String((1 - amount) * (i % 2 ? 0.39 : 0.075) + 0.035),
      );
      leaf.style.setProperty(
        "--glint",
        String((1 - amount) * (i % 2 ? 0.02 : 0.11)),
      );
    });
    stage.style.setProperty(
      "--footprint",
      String(0.48 + 0.48 * Math.cos(radians)),
    );
  }
  function resize() {
    width = paper.offsetWidth;
    height = paper.offsetHeight;
    if (width && height) paint(amount);
  }
  new ResizeObserver(resize).observe(paper);
  function travel(to, duration = 600) {
    cancelAnimationFrame(animation);
    target = to;
    if (reduced.matches || !duration) {
      paint(to);
      return;
    }
    const from = amount,
      start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      paint(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
  }
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || !e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(animation);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: amount,
      target,
      active: false,
      leaf: leaves.indexOf(e.target.closest(".paper-leaf")),
    };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.active && Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy))
      drag.active = true;
    if (drag.active) {
      stage.classList.add("dragging");
      paint(drag.start + dx / Math.max(65, width * 0.35));
    }
  });
  function finish(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const old = drag;
    drag = null;
    stage.classList.remove("dragging");
    if (cancelled) {
      travel(old.target);
      return;
    }
    if (old.active) {
      onGesture(
        Math.abs(amount - old.start) < 0.08
          ? old.target > 0.5
          : amount > old.start,
      );
      return;
    }
    if (Math.abs(e.clientY - old.y) > 8) {
      travel(old.target);
      return;
    }
    if (old.target > 0.8 && old.leaf >= 0) onLeaf(old.leaf);
    else onToggle();
  }
  stage.addEventListener("pointerup", (e) => finish(e, false));
  stage.addEventListener("pointercancel", (e) => finish(e, true));
  stage.addEventListener("keydown", (e) => {
    if (e.target !== stage) return;
    if (["Enter", " ", "ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      if (e.key === "ArrowRight") onGesture(true);
      else if (e.key === "ArrowLeft") onGesture(false);
      else onToggle();
    }
  });
  return {
    print(url, code, labels) {
      leaves.forEach((leaf, i) => {
        leaf.style.backgroundImage = 'url("' + url + '")';
        leaf.firstChild.textContent =
          code + "  /  " + String(i + 1).padStart(2, "0");
        leaf.lastChild.textContent = labels[i] ?? "";
      });
    },
    fold(open) {
      travel(open ? 1 : 0.22);
    },
    arrive() {
      travel(0, 0);
      travel(0.22, 720);
    },
    turn() {
      if (reduced.matches) return;
      cancelAnimationFrame(animation);
      const from = amount,
        start = performance.now();
      target = 1;
      function crease(now) {
        const t = Math.min(1, (now - start) / 470);
        paint(from + (1 - from) * t - 0.28 * Math.sin(Math.PI * t) ** 2);
        if (t < 1) animation = requestAnimationFrame(crease);
      }
      animation = requestAnimationFrame(crease);
    },
    focus(index) {
      leaves.forEach((leaf, i) =>
        leaf.classList.toggle("current", i === index),
      );
    },
  };
}
