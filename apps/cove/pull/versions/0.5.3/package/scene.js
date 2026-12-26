const $ = id => document.getElementById(id);
const narrow = matchMedia("(max-width: 690px), (max-aspect-ratio: 9/10)");
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

function element(tag, content, className) {
  const el = document.createElement(tag);
  if (content != null) el.textContent = content;
  if (className) el.className = className;
  return el;
}

// Decorative local jacket art. No page screenshots, external images or requests.
const subjects = [
  /map\b|maps\b|地图|地図/i, /hotel|酒店|ホテル/i, /ryokan|旅館|旅馆/i,
  /kyoto|trip|booking|airbnb|travel|京都|旅行/i, /mail|outlook|inbox|邮箱/i,
  /calendar|schedule|日历/i, /search|google\.|bing\.|duckduckgo|搜索/i,
  /github|gitlab|stackoverflow|developer|codepen/i,
  /wiki|read|book|\.pdf|docs|notion|读书|文档/i, /chat|discord|slack|reddit|forum|聊天/i,
  /shop|cart|amazon|ebay|store|taobao|京东|淘宝/i, /video|watch|youtube|netflix|bilibili|电影|视频/i,
  /spotify|music|track|audio|音乐/i, /image|photo|design|behance|figma|pinterest|艺术|设计/i,
  /drive|work|office|sheet|excel|project|team|dashboard/i,
];

function coverIndex(tab) {
  const subject = `${tab.host} ${tab.title}`;
  const index = subjects.findIndex(pattern => pattern.test(subject));
  if (index >= 0) return index;
  const hash = Array.from(tab.host).reduce((sum, ch) => (sum * 31 + ch.codePointAt(0)) >>> 0, 0);
  return [15, 8, 14, 13][hash % 4];
}

function initial(tab) {
  const name = tab.host.replace(/^www\./i, "") || tab.title;
  const letter = element("span", Array.from(name)[0]?.toUpperCase() || "•", "initial");
  letter.setAttribute("aria-hidden", "true");
  return letter;
}

const scene = (() => {
  const stage = $("stage");
  const grip = $("grip");
  const cards = $("cards");
  const threads = $("threads");
  const svg = name => document.createElementNS(threads.namespaceURI, name);
  let offset = 0;
  const moving = new Map();
  let animation;
  let targetOffset = 0;
  let highlighted;
  let gripPoint;
  let suspended = false;
  const details = $("details");
  const rail = $("rail");
  let railKey;

  // Authored corner positions, clockwise, as percentages of the print plate.
  // Project live DOM into each panel so the real labels and buttons stay interactive.
  const panels = [
    [38.9,18, 61.1,2.8, 58.5,38.6, 33.4,48.3],
    [16.3,29, 31.4,23.2, 27.9,46.7, 9.4,53.2],
    [20.4,54.7, 38.8,51.8, 32.7,82.5, 15.5,75.3],
    [43,63.4, 62.3,60.2, 57.5,90, 36.8,87],
  ];
  const layouts = [
    [],
    [[27,32, 56,18, 54,61, 19,70]],
    [[34,21, 60,7, 56,47, 27,51], [17,51, 45,56, 39,83, 11,75]],
    [panels[0], panels[1], [30,54, 58,58, 53,87, 22,80]],
    panels,
  ];
  const smallPanels = [
    [9,22, 56,19, 54,43, 6,44],
    [60,20, 96,23, 93,41, 58,39],
    [6,50, 46,52, 42,72, 5,70],
    [53,55, 94,53, 91,75, 49,74],
  ];

  function project(panel, corners, w, h, width, height) {
    const [x,y, ax,ay, bx,by, cx,cy] = corners.map((v,i) => v * (i % 2 ? h : w) / 100);
    const u = ax-bx, v = cx-bx, r = ay-by, s = cy-by;
    const dx = x-ax+bx-cx, dy = y-ay+by-cy;
    const det = u*s-v*r;
    const g = (dx*s-dy*v)/det;
    const k = (dy*u-dx*r)/det;
    const matrix = [
      (ax-x+g*ax)/width, (ay-y+g*ay)/width, 0, g/width,
      (cx-x+k*cx)/height, (cy-y+k*cy)/height, 0, k/height,
      0, 0, 1, 0, x, y, 0, 1,
    ];
    panel.style.transform = `matrix3d(${matrix.join(",")})`;
    // Project the 58% mark on the right edge too. Reading transformed DOM
    // bounds for every card on a pointer move forces synchronous layout.
    const t = .58 * (1+g+k)/(1+g+.58*k);
    return [(ax+(bx-ax)*t)*1000/w, (ay+(by-ay)*t)*560/h];
  }

  function path(d, color, weight = 0) {
    const el = svg("path");
    el.setAttribute("d", d);
    if (weight) {
      el.setAttribute("stroke", color);
      el.setAttribute("stroke-width", weight);
      el.setAttribute("fill", "none");
    } else el.setAttribute("fill", color);
    threads.append(el);
  }

  function glint(x,y,size) {
    const d = size;
    path(`M${x} ${y-d} q1 ${d-1} ${d} ${d} q-${d-1} 1 -${d} ${d} q-1 -${d-1} -${d} -${d} q${d-1} -1 ${d} -${d}`, "#fffde7");
  }

  function layout() {
    if (suspended || stage.hidden) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    const compact = narrow.matches;
    const zoom = !compact && w/h <= 1.25 ? 1.16 : 1;
    const finger = compact ? 580 : 400 + 246*zoom;
    const y = compact ? 261 : 327;
    const x = finger + offset;
    // The slider is hidden in return mode, but the fingertip stays in the art.
    gripPoint = {x:w*x/1000, y:h*y/560};
    grip.style.left = `${x/10}%`;
    grip.style.top = `${y/5.6}%`;
    threads.replaceChildren();

    const origin = compact ? "0 256" : `${400-308*zoom} 390`;
    const start = compact ? smallPanels : layouts[cards.childElementCount];
    const width = w * (compact ? .48 : .23);
    const height = h * (compact ? .26 : .31);
    if (cards.childElementCount) {
      path(`M${origin} Q365 235 ${x} ${y} Q360 250 ${origin}`, "#ffe845");
      path(`M${origin} Q303 250 ${x} ${y}`, "#fff6d9", 1);
      path(`M${origin} Q343 331 ${x} ${y} Q361 350 ${origin}`, "#ffec30");
    }
    if (offset) {
      const sag = Math.max(1, 14 - Math.abs(offset)*.07);
      path(`M${finger} ${y} Q${(x+finger)/2} ${y+sag} ${x} ${y}`, "#ffed36", 4);
      path(`M${finger} ${y} Q${(x+finger)/2} ${y-sag} ${x} ${y}`, "#fffbe1", 1.3);
    }
    [...cards.children].forEach((card, i) => {
      const corners = start[i].map((v,j) => j % 2 ? v : v + offset/100);
      card.style.width = width + "px";
      card.style.height = height + "px";
      const [endX,endY] = project(card,corners,w,h,width,height);
      const mx = corners[0]*10, my = corners[1]*5.6;
      path(`M${origin} Q${mx-50} ${my+32} ${mx+70} ${my+54} L${mx+64} ${my+73} Q${mx-50} ${my+37} ${origin}`, "#ffe942");
      const active = highlighted === card;
      if (active) path(`M${endX} ${endY} L${x} ${y}`, "#24153b", 5);
      path(`M${endX} ${endY} L${x} ${y}`, active ? "#ffed35" : "#fffbe1", active ? 3 : 1.45);
      glint((x+endX)/2, (y+endY)/2, 4);
    });
    if (!compact && cards.childElementCount) {
      glint(304, 322, 9);
      glint(326, 253, 7);
      glint(408, 347, 10);
    }
  }

  function showDetail(card, tab, adding = false) {
    if (suspended) return;
    if (!grip.hidden && document.body.classList.contains("dragging")) return;
    if (!tab && highlighted !== card) return;
    highlighted = tab ? card : null;
    details.hidden = !tab;
    if (tab) {
      details.classList.toggle("adding", adding);
      details.querySelector("small").textContent = adding ? "+ Add tab" : tab.reason;
      details.querySelector("b").textContent = tab.title;
      details.querySelector("span").textContent = tab.host;
    }
    layout();
  }

  // Put the next three candidates on the drawn tabs along the corridor.
  function showRail(tabs, add) {
    const key = JSON.stringify(tabs.map(t => [t.id,t.title,t.host]));
    if (railKey === key) return;
    railKey = key;
    if (rail.contains(highlighted)) showDetail(highlighted,null);
    rail.replaceChildren();
    rail.hidden = tabs.length === 0;
    for (const tab of tabs) {
      const button = element("button");
      button.dataset.add = tab.id;
      button.setAttribute("aria-label","Add " + tab.title);
      button.append(initial(tab), element("span", "+", "plus"));
      button.onpointerenter = button.onfocus = () => showDetail(button,tab,true);
      button.onpointerleave = button.onblur = () => showDetail(button,null);
      button.onclick = () => add(tab.id);
      rail.append(button);
    }
  }

  function panel(tab, removable, remove, replace) {
    const card = element("article", null, "card");
    card.dataset.tab = tab.id;
    card.setAttribute("aria-label", tab.title + " · " + tab.host + " · " + tab.reason);
    card.onpointerenter = () => showDetail(card,tab);
    card.onpointerleave = () => showDetail(card,null);
    card.onfocusin = () => showDetail(card,tab);
    card.onfocusout = () => showDetail(card,null);
    const bar = element("header-bar");
    const title = element("span", tab.title, "tab-title");
    title.dir = "auto";
    bar.append(initial(tab), title);
    if (removable) {
      const button = element("button", "×");
      button.dataset.remove = tab.id;
      button.title = "Remove from selection";
      button.setAttribute("aria-label", `Deselect ${tab.title}`);
      button.onclick = () => remove(tab.id);
      bar.append(button);
    }
    const art = element(replace ? "button" : "div", null, "cover");
    if (replace) {
      art.setAttribute("aria-label", "Replace " + tab.title);
      art.onclick = () => { showDetail(card,null); replace(tab); };
    } else card.tabIndex = 0;
    const index = coverIndex(tab);
    art.style.backgroundPosition = `${.24 + index%4 * 33.17}% ${.38 + Math.floor(index/4)*33.08}%`;
    art.append(element("small", tab.host));
    card.append(bar, art, element("i", null, "socket"));
    return card;
  }

  function display(shown, removable, remove, replace) {
    const keyFor = tab => JSON.stringify([tab.id,tab.title,tab.reason,removable,!!replace]);
    const keys = new Set(shown.map(keyFor));
    for (const [key, card] of moving) {
      if (keys.has(key)) continue;
      if (highlighted === card) { highlighted = null; details.hidden = true; }
      card.remove();
      moving.delete(key);
    }
    const fresh = [];
    shown.forEach((tab, i) => {
      const key = keyFor(tab);
      let card = moving.get(key);
      if (!card) {
        card = panel(tab,removable,remove,replace);
        moving.set(key,card);
        fresh.push(card);
      }
      if (cards.children[i] !== card) cards.insertBefore(card, cards.children[i] || null);
    });
    layout();
    if (!lessMotion.matches && !offset) {
      fresh.forEach((card,i) => card.animate([
        { opacity: 0, translate: "-6vw 3vh" }, { opacity: 1, translate: "0px" }
      ], { duration: 260, delay: i * 40, easing: "cubic-bezier(.2,.9,.28,1)", fill:"backwards" }));
    }
  }
  cards.addEventListener("transitionend", e => {
    if (e.propertyName === "transform") layout();
  });
  new ResizeObserver(layout).observe(stage);
  return {
    display,
    get gripPoint() { return gripPoint; },
    rail:showRail,
    suspend() {
      cancelAnimationFrame(animation);
      animation = null;
      highlighted = null;
      details.hidden = true;
      for (const card of cards.children) {
        for (const tween of card.getAnimations()) tween.finish();
      }
      suspended = true;
    },
    resume() {
      suspended = false;
      offset = 0;
      for (const card of cards.children) card.style.zIndex = "";
      layout();
    },
    clear() {
      cards.replaceChildren();
      moving.clear();
      highlighted = null;
      details.hidden = true;
      details.querySelectorAll("small,b,span").forEach(node => node.textContent = "");
      threads.replaceChildren();
      rail.replaceChildren();
      rail.hidden = true;
      railKey = undefined;
      cancelAnimationFrame(animation);
      animation = null;
      offset = 0;
    },
    drag(dx) {
      targetOffset = Math.max(-430, Math.min(245, 1000 * dx / stage.clientWidth));
      if (!animation) animation = requestAnimationFrame(() => {
        animation = null;
        offset = targetOffset;
        layout();
      });
    },
    release() {
      cancelAnimationFrame(animation);
      animation = null;
      if (lessMotion.matches || !offset) { offset = 0; layout(); return; }
      const from = offset;
      const start = performance.now();
      function settle(now) {
        const t = Math.max(0,Math.min(1,(now-start)/260));
        offset = from * (1-t)**3 * (1-2*t);
        layout();
        animation = t < 1 ? requestAnimationFrame(settle) : null;
      }
      animation = requestAnimationFrame(settle);
    },
    grab() {
      cancelAnimationFrame(animation);
      animation = null;
      highlighted = null;
      details.hidden = true;
      offset = 0;
    },
  };
})();
