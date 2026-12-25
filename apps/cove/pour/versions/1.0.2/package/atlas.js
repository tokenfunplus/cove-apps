"use strict";
((P) => {
  const { t, esc: h, label, copy } = PourUI,
    { button: b, $, field, choices } = P;
  P.methodMotion = (method, i) =>
    ({
      kono: ["drip", "center", "spiral", "lift"],
      horiguchi: ["drip", "bloom", "lift"],
      matsuya: ["center", "steep", "spiral", "dilute"],
    })[method]?.[i] || "spiral";
  const motionNames = () => ({
    lift: t("Lift the dripper", "移开滤杯"),
    dilute: t("Add water in the cup", "杯中兑水"),
    spiral: t("Slow spiral", "缓慢绕圈"),
    bloom: t("Wet evenly", "均匀闷蒸"),
    drip: t("Center drops", "中心点滴"),
    steep: t("Steep", "静置浸泡"),
    drain: t("Drawdown", "等待滴滤"),
    center: t("Center stream", "中心水流"),
  });
  P.waterArt = (kind) => {
    const wait = ["steep", "drain", "lift"].includes(kind);
    if (kind === "dilute")
      return `<svg viewBox="0 0 160 160" role="img" aria-label="${motionNames()[kind]}" class="pour-art dilute"><path d="M120 68C168 43 162 113 117 110M24 52H130Q129 135 77 135T24 52" fill="#f6e6bc" stroke="#163f50" stroke-width="4"/><ellipse cx="77" cy="52" rx="53" ry="18" fill="#854726"/><ellipse class="surface" cx="77" cy="52" rx="40" ry="13" fill="#c48352"/><path class="flow-line" d="M77 2V52" stroke="#86cfd6" stroke-width="6"/></svg>`;
    const path =
      kind === "spiral"
        ? "M80 80c4 -10 19 4 4 11s-28 -16 -7 -25s40 20 10 37s-55 -30 -17 -51s75 44 26 70s-95 -58 -35 -84s104 60 48 87"
        : kind === "bloom"
          ? "M80 80m-29 0a29 29 0 1 0 58 0a29 29 0 1 0 -58 0"
          : "M80 80";
    return `<svg viewBox="0 0 160 160" role="img" aria-label="${motionNames()[kind]}" class="pour-art ${kind}">
 <g class="dripper-body" stroke="#163f50" stroke-width="3"><path d="M138 65Q171 80 138 98" fill="#c59a5b"/><circle cx="80" cy="80" r="67" fill="#f6e6bc"/><circle cx="80" cy="80" r="61" fill="none" stroke-dasharray="2 7"/><circle cx="80" cy="80" r="54" fill="#854726"/></g>
 <circle class="bed" cx="80" cy="80" r="46" fill="#ad6b3d"/>
 ${Array.from({ length: 78 }, (_, k) => {
   const a = k * 2.4,
     r = Math.sqrt(k) * 5.6;
   return `<circle cx="${80 + Math.cos(a) * r}" cy="${80 + Math.sin(a) * r}" r="${1 + (k % 4) * 0.49}" fill="${k % 3 ? "#522e26" : "#fcd38e"}" opacity=".66"/>`;
 }).join("")}
 ${
   wait
     ? `<circle class="surface" cx="80" cy="80" r="44" fill="#e5b875" opacity=".4"/>`
     : `<path d="${path}" stroke="#f8d59d" stroke-width="2" stroke-dasharray="3 3" fill="none"/>
 <g class="jet" style="offset-path:path('${path}')"><circle r="8" fill="none" stroke="#fff" class="ripple"/><circle r="4.5" fill="#dffaff" stroke="#23536d" stroke-width="1.5"/></g>`
 }</svg>`;
  };
  P.learning = () =>
    `<div class="p-tools">${b("lesson", t("Pour school", "手法动画"), "droplet", "plain")}${b("shape", t("Drippers & grind", "滤杯与研磨"), "dripper", "plain")}${b("ratio", t("Ratio", "粉水比"), "scale", "plain")}${b("map", t("World map", "产地地图"), "globe", "plain")}</div>`;
  let method = "v60",
    stage = 0;
  P.on("lesson", () => {
    method = "v60";
    stage = 0;
    lesson();
  });
  function lesson() {
    const classic = method === "v60",
      kasuya = method === "kasuya";
    const plan = classic ? PourCore.presets[0] : PourMethods.recipes.find((x) => x.method === method);
    const steps = classic
      ? [
          ["Bloom", "闷蒸", "Wet all grounds with 30 g.", "用 30 g 水均匀润湿咖啡粉。"],
          [
            "Spiral",
            "绕圈",
            "Start at the center and widen slowly to 125 g.",
            "从中心缓慢向外绕圈，注至 125 g。",
          ],
          ["Center", "中心注水", "Return to the center, finishing at 225 g.", "缓慢回到中心，注水至 225 g。"],
          ["Drawdown", "滴滤", "Wait for the water to drain.", "等待滴滤完成。"],
        ]
      : PourMethods.profile(plan).steps;
    const motion = classic
      ? ["bloom", "spiral", "center", "drain"][stage]
      : kasuya
        ? "spiral"
        : P.methodMotion(method, stage);
    const s = steps?.[stage];
    P.popup(
      t("Pour school", "手冲课堂"),
      `<div class="p-buttons">${[
        ["v60", "V60"],
        ["kasuya", "4:6"],
        ["kono", "KONO"],
        ["matsuya", t("Matsuya", "松屋式")],
      ]
        .map(([k, v]) => b("pick-lesson", v, "", "small", `data-key="${k}" aria-pressed="${k === method}"`))
        .join("")}</div>
 <section class="p-school">${P.waterArt(motion)}<div>${kasuya ? `<h2>40% / 60%</h2><p>${t("Split the first 40% into two pours. Choose how many pours distribute the remaining water.", "前 40% 分两段，后 60% 可选择分几段注完。")}</p>` : `<small>0${stage + 1} / 0${steps.length}</small><h2>${t(s[0], s[1])}</h2><p>${t(s[2], s[3])}</p>`}</div></section>
 ${
   kasuya
     ? `<div class="form-cols"><label>${t("Balance", "风味")}${choices(
         [
           ["even", t("Balanced", "均衡")],
           ["sweet", t("Sweet", "偏甜")],
           ["bright", t("Bright", "明亮")],
         ],
         "even",
         `id="balance"`,
       )}</label><label>${t("Final pours", "尾段次数")}${choices(
         [
           [1, "1"],
           [2, "2"],
           [3, "3"],
         ],
         3,
         `id="tail"`,
       )}</label></div><div id="splits"></div>${b("freeze", t("Pause motion", "暂停动画"), "pause", "plain small")}`
     : `<div class="p-buttons">${b("prev-lesson", t("Previous", "上一步"), "back", "small", stage === 0 ? "disabled" : "")}${b("next-lesson", t("Next", "下一步"), "arrow-right", "small", stage === steps.length - 1 ? "disabled" : "")}${b("freeze", t("Pause motion", "暂停动画"), "pause", "plain small")}</div>`
 }`,
      b("practice", t("Use this recipe", "使用这个配方"), "check", "primary"),
    );
    let cup = copy(plan);
    if (kasuya) {
      const update = () => {
        const data = PourMethods.kasuya(plan.water, $("#balance").value, +$("#tail").value);
        Object.assign(cup, data);
        $("#splits").innerHTML =
          `<b>${data.water} g</b><div class="split-line">${data.stages.map((x, i) => `<span style="flex:${x.water}" class="part${i < 2 ? 0 : 1}">${x.water}g</span>`).join("")}</div>`;
      };
      $("#tail").onchange = $("#balance").onchange = update;
      update();
    }
    $("[data-p=practice]").onclick = () => {
      const { bean, beanId } = P.current();
      P.use({ ...cup, bean, beanId });
    };
  }
  P.on("freeze", (el) => {
    el.textContent = $(".p-school").classList.toggle("frozen")
      ? t("Play motion", "播放动画")
      : t("Pause motion", "暂停动画");
  });
  P.on("pick-lesson", (el) => {
    method = el.dataset.key;
    stage = 0;
    lesson();
  });
  P.on("prev-lesson", () => {
    stage--;
    lesson();
  });
  P.on("next-lesson", () => {
    stage++;
    lesson();
  });
  P.scale = (r, dose, water) => {
    const next = { ...copy(r), dose, water };
    delete next.trial;
    if (PourMethods.observed(next)) throw Error(t("Use a weighed recipe first.", "请先选择称重配方。"));
    if (next.method === "kasuya") Object.assign(next, PourMethods.kasuya(water, next.balance, next.tail));
    else if (r.stages.length) next.stages = PourCore.scaleStages(r.stages, water);
    const error = PourCore.validate(next, t(false, true));
    if (error || (r.stages.length && !next.stages.length))
      throw Error(t(error, error) || t("Check water", "检查水量"));
    return next;
  };
  P.on("ratio", () => {
    const r = P.current();
    const grams = r.dose,
      ratio = r.water && !PourMethods.observed(r) ? +(r.water / grams).toFixed(3) : 15;
    P.popup(
      t("Ratio calculator", "粉水比换算"),
      `<div class="form-cols">${field(t("Coffee per cup (g)", "每杯粉量 (g)"), "grams", grams, "number", 'step=".1" min="1" max="200"')}${field(t("Water per gram", "每克粉用水 (g)"), "p-ratio", ratio, "number", 'step=".01" min="1" max="100"')}</div>
 <div>${t("Servings", "杯数")}${PourUI.steps(1, 6, t("Servings", "杯数"), 'id="cups"')}</div><div class="p-facts" id="p-scaled"></div><small>${t("Check dripper and server capacity. Stage times stay unchanged.", "请核对滤杯和下壶容量，分段时间保持原值。")}</small>`,
      b("convert", t("Apply to current recipe", "应用到当前配方"), "check", "primary"),
    );
    const update = () => {
      const n = +$("#cups").dataset.value,
        dose = +($("#grams").value * n).toFixed(2),
        water = Math.round(dose * $("#p-ratio").value);
      $("#p-scaled").innerHTML = [n + " ×", dose + " g", water + " g"]
        .map((v) => `<strong>${v}</strong>`)
        .join("");
      return { dose, water };
    };
    for (const input of P.modal.querySelectorAll("input,#cups")) input.oninput = update;
    update();
    P.on("convert", () => {
      const { dose, water } = update();
      P.use(P.scale(r, dose, water));
    });
  });
  P.on("shape", () => {
    P.popup(
      t("Drippers & grind", "滤杯与研磨"),
      `<div class="p-buttons">${["V60", "Kalita Wave", "KONO"].map((x, i) => b("section", x, "", "small", `data-index="${i}"`)).join("")}</div>
 <div id="dripper"></div><div class="grinds">${[0, 1, 2].map((k) => `<div><svg viewBox="0 0 100 80">${Array.from({ length: [430, 175, 65][k] }, (_, i) => `<ellipse cx="${5 + ((i * 47.8) % 90)}" cy="${5 + ((i * i * 1.174 + i * 22.87) % 70)}" rx="${[1.7, 3, 5][k]}" ry="${[1.3, 2.3, 4][k]}" fill="${["#563222", "#c08a5d", "#885037"][i % 3]}"/>`).join("")}</svg>${[t("Fine", "细"), t("Medium", "中"), t("Coarse", "粗")][k]}</div>`).join("")}</div>
 <small>${t("Schematic comparison. Use your own grinder setting for repeats.", "示意对比，复刻时请使用自己磨豆机的刻度。")}</small>`,
      b("gear", t("My gear", "我的器具"), "grind"),
    );
    const draw = (i) => {
      for (const el of P.modal.querySelectorAll("[data-p=section]"))
        el.setAttribute("aria-pressed", +el.dataset.index === i);
      const width = i === 1 ? 55 : 12;
      $("#dripper").innerHTML =
        `<svg viewBox="0 0 340 175" class="filter-demo"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path fill="var(--tint)" d="M58 24L${170 - width} 132H${170 + width}L282 24Z"/><path d="M39 22H301M80 133H260"/><path d="M96 46Q49 26 76 95L122 111"/>
 ${[-2, -1, 0, 1, 2].map((j) => `<path class="flow-line" stroke="var(--accent)" d="M${170 + 43 * j} ${i === 2 ? 67 : 33} Q${170 + 23 * j + (i ? 0 : 27)} 80 ${170 + j * width * 0.43} 125"/>`).join("")}
 ${(i === 1 ? [-1, 0, 1] : [0]).map((j) => `<path d="M${170 + j * 35} 136v30" class="flow-line" stroke="#987041" stroke-width="5"/>`).join("")}</g></svg>
 <p>${[t("Cone with spiral ribs and one large opening.", "锥形杯体，螺旋肋骨，底部单孔。"), t("Flat base with three outlets.", "平底杯身，底部三个出水口。"), t("Short ribs around the base of the cone.", "锥形杯体，短肋集中在下半部。")][i]}</p>`;
    };
    P.on("section", (el) => draw(+el.dataset.index));
    draw(0);
  });
  P.on("map", () => {
    const regions = PourGuideData.filter((x) => x.group === "origins");
    const coords = {
      Ethiopia: [39, 8],
      Kenya: [37, 0],
      Colombia: [-74, 4],
      Brazil: [-46, -18],
      Panama: [-80, 9],
      Indonesia: [112, -7],
      Yunnan: [101, 24],
      Peru: [-76, -9],
      Guatemala: [-91, 15],
      Rwanda: [30, -2],
      Burundi: [29, -3],
    };
    P.popup(
      t("Coffee origins", "咖啡产地"),
      `<svg class="coffee-map" viewBox="0 0 360 166" role="group">
 <path stroke="currentColor" stroke-dasharray="2 3" opacity=".45" d="M0 82H360 M0 59H360 M0 105H360"/>
 <g fill="currentColor" opacity=".31"><path d="M9 17L45 11 74 13 128 18 120 36 99 45 97 60 86 58 100 74 117 73 138 89 132 101 109 138 105 115 99 98 97 83 100 76 82 68 60 41 43 24 15 30Z"/>
 <path d="M164 50L182 46 209 49 220 72 231 70 219 85 220 100 204 117 197 109 188 78 167 76 161 62Z M168 46L175 33 190 20 214 15 244 9 296 9 349 17 321 29 313 45 292 61 286 79 274 64 258 75 249 57 230 67 214 49 198 42 183 47Z M276 81L294 89 315 92 298 94 281 88Z M293 103L321 95 333 117 321 123 311 116 293 119Z M137 8L164 10 144 26 128 16Z"/></g>
 ${regions
   .map((x, i) => {
     const [lon, lat] = coords[x.title[0]];
     const [dx, dy] = {
       Kenya: [5, 4],
       Ethiopia: [3, -2],
       Rwanda: [-5, -3],
       Burundi: [-2, 7],
       Panama: [4, -3],
       Colombia: [4, 2],
     }[x.title[0]] || [0, 0];
     return `<g tabindex="0" role="button" aria-label="${h(t(...x.title))}" data-p="country" data-region="${i}" transform="translate(${180 + lon} ${82 - lat})"><path d="M0,0L${dx},${dy}" stroke="var(--accent)" stroke-width=".7"/><g transform="translate(${dx} ${dy})"><circle r="4" fill="var(--accent)" stroke="var(--paper)"/><text x="0" y="1.7" text-anchor="middle" font-size="5" fill="var(--paper)">${i + 1}</text></g></g>`;
   })
   .join("")}</svg>
 <div class="p-buttons">${regions.map((x, i) => b("country", i + 1 + " · " + t(...x.title), "", "small", `data-region="${i}"`)).join("")}</div>
 <small>${t("Illustrative locations. Open a region for tasting notes and sources.", "示意位置。选择产地查看风味介绍及出处。")}</small>`,
      "",
      true,
    );
    P.on("country", (el) => P.lookup(t(...regions[+el.dataset.region].title)));
    for (const node of P.modal.querySelectorAll("g[role=button]"))
      node.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") P.actions.country(node);
      };
  });
})(PourAtelier);
