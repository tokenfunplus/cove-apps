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
  const ns = "http://www.w3.org/2000/svg",
    ink = [];
  for (const [i, leaf] of leaves.entries()) {
    const svg = document.createElementNS(ns, "svg"),
      line = document.createElementNS(ns, "path");
    svg.classList.add("paper-trail");
    svg.setAttribute("viewBox", String(i * 25) + " 0 25 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    line.setAttribute("pathLength", "1");
    svg.append(line);
    leaf.append(svg);
    ink.push(line);
  }
  const tab = document.createElement("span");
  tab.className = "paper-grip";
  tab.setAttribute("aria-hidden", "true");
  const gripLabel = document.createElement("b");
  const arrow = document.createElement("i");
  arrow.textContent = "→";
  tab.append(gripLabel, arrow);
  leaves[3].append(tab);
  let featured = false;
  let amount = 0.22,
    target = amount,
    animation = 0,
    drag = null,
    width = 0,
    height = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function paint(value) {
    amount = Math.min(1, Math.max(0, value));
    const face = width / 4;
    const angles = leaves.map((_, i) => {
      const lag = featured ? (i < 2 ? 0.02 : 0.17) : 0;
      const local = Math.max(0, Math.min(1, (amount - lag) / (1 - lag)));
      return ((1 - local) * (featured ? 67 : 63) * Math.PI) / 180;
    });
    const steps = angles.map((a) => face * Math.cos(a));
    const footprint = steps.reduce((a, b) => a + b, 0);
    let hinge = 0,
      z = 0;
    const depth = face * Math.sin(angles[0]);
    stage.style.setProperty(
      "--ink-offset",
      String(1 - Math.max(0, (amount - 0.22) / 0.78)),
    );
    stage.style.setProperty("--tab-angle", -angles[3] + "rad");
    stage.classList.toggle("flat", amount === 1);
    paper.style.transform =
      "translate3d(" + (width - footprint) / 2 + "px,0," + -depth / 2 + "px)";
    leaves.forEach((leaf, i) => {
      const sign = i % 2 ? 1 : -1;
      leaf.style.transform =
        "translate3d(" +
        hinge +
        "px,0," +
        z +
        "px) rotateY(" +
        sign * angles[i] +
        "rad)";
      hinge += steps[i];
      z -= sign * face * Math.sin(angles[i]);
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
      String(0.48 + (0.48 * footprint) / Math.max(1, width)),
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
      // A narrow host may stop delivering pointer events past its iframe edge.
      const runway =
        dx > 0 ? document.documentElement.clientWidth - drag.x : drag.x;
      const distance = Math.max(26, Math.min(width * 0.35, runway * 0.78));
      paint(drag.start + dx / distance);
      if ((amount === 1 && dx > 0) || (amount === 0 && dx < 0)) {
        const open = amount === 1;
        drag = null;
        stage.classList.remove("dragging");
        if (stage.hasPointerCapture(e.pointerId))
          stage.releasePointerCapture(e.pointerId);
        onGesture(open);
      }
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
    print(url, code, labels, trail, pull) {
      featured = Boolean(trail);
      tab.hidden = !featured;
      gripLabel.textContent = pull;
      ink.forEach((path) => path.setAttribute("d", trail || ""));
      leaves.forEach((leaf, i) => {
        leaf.style.backgroundImage = 'url("' + url + '")';
        leaf.firstChild.textContent =
          code + "  /  " + String(i + 1).padStart(2, "0");
        leaf.querySelector(".leaf-title").textContent = labels[i] ?? "";
      });
      paint(amount);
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
