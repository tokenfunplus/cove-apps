"use strict";

globalThis.PourPalate = (() => {
  const { validate, presets } = PourCore;
  const { recipes, observed, matchesPlan } = PourMethods;
  const library = [...presets, ...recipes];
  const key = (value) => (typeof value === "string" ? value.trim().toLowerCase() : "");
  const names = {
    balanced: ["Balance", "均衡"],
    sweet: ["Sweetness", "甜感"],
    bright: ["Brightness", "明亮果酸"],
    floral: ["Floral", "花香"],
    rich: ["Body", "醇厚"],
    clean: ["Clean finish", "干净尾韵"],
    sour: ["Sour", "偏酸"],
    bitter: ["Bitter", "偏苦"],
    dry: ["Dry", "干涩"],
  };

  function record(stats, name, rating) {
    if (!stats.has(name)) stats.set(name, { name, count: 0, high: 0, total: 0 });
    const s = stats.get(name);
    s.count++;
    s.total += rating;
    if (rating >= 4) s.high++;
  }
  const net = (s) => s.total - 3 * s.count;
  const aromaTags = new Set(["Citrus", "Berry", "Honey", "Chocolate", "Nutty"]);
  const favorites = (stats) =>
    [...stats.values()]
      .filter((s) => s.high && net(s) > 0)
      .sort((a, b) => net(b) - net(a) || b.high - a.high || a.name.localeCompare(b.name, "en"));

  // Keep only derived evidence in memory. The journal remains the only source of ratings.
  function learn(brews, beans = []) {
    const lookup = PourCore.bagLookup(beans);
    const entries = [],
      flavors = new Map(),
      aromas = new Map(),
      issues = new Map(),
      gear = new Map();
    let high = 0;
    for (const b of Array.isArray(brews) ? brews : []) {
      if (!b?.rating || b.personal === false || validate(b)) continue;
      const { tastes, issues: defects } = PourFlavors.read(b);
      if (b.rating >= 4) high++;
      for (const tag of new Set(Array.isArray(b.tags) ? b.tags : [])) {
        if (aromaTags.has(tag)) record(aromas, tag, b.rating);
      }
      tastes.forEach((taste) => record(flavors, taste, b.rating));
      if (b.rating <= 2) defects.forEach((issue) => record(issues, issue, b.rating));
      const brewer = key(b.brewer);
      const plan = library.find(
        (p) =>
          key(p.brewer) === brewer && (b.method ? b.method === p.method : !p.method && p.name === b.name),
      );
      if (brewer !== "other") record(gear, brewer, b.rating);
      const bag = lookup(b);
      entries.push({
        rating: b.rating,
        temp: b.temp,
        time: Date.parse(b.date) || 0,
        brewer,
        beanId: b.beanId || bag?.id,
        bean: key(b.bean),
        bag,
        plan: plan && matchesPlan(plan, b) ? plan.id : null,
        balance: b.balance,
        tail: b.tail,
        defects,
      });
    }
    const tastes = favorites(flavors);
    const preferred = tastes.filter((s) => s.high >= 2);
    const first = preferred[0],
      second = preferred[1];
    // A tie should not pick a flavor based on the order of the tag buttons.
    const favorite =
      first && (!second || net(first) > net(second) || first.high > second.high) ? first.name : null;
    const dripper = favorites(gear)[0];
    const brewer = dripper && library.find((p) => key(p.brewer) === dripper.name)?.brewer;
    return {
      entries,
      count: entries.length,
      high,
      tastes,
      aromas: favorites(aromas),
      favorite,
      dripper: dripper && {
        ...dripper,
        name: brewer || brews.find((b) => key(b?.brewer) === dripper.name).brewer,
      },
      issues: [...issues.values()].sort((a, b) => b.count - a.count),
    };
  }

  const sameBag = (e, bag) =>
    e.beanId
      ? e.beanId === bag?.id
      : e.bean && !Array.isArray(bag?.claims) && bag?.includeUnlinked !== false && e.bean === key(bag?.name);

  // Learn the split of the last 60% without changing today's acidity target.
  function split(profile, bag, balance, fallback) {
    const tails = new Map();
    for (const e of profile.entries) {
      if (e.plan !== "kasuya" || !sameBag(e, bag) || e.balance !== balance || ![1, 2, 3].includes(e.tail))
        continue;
      record(tails, e.tail, e.rating);
    }
    const [first, second] = [...tails.values()]
      .filter((s) => s.high >= 2 && net(s) > 0)
      .sort((a, b) => net(b) - net(a));
    if (!first || (second && net(first) === net(second))) return fallback;
    return first.name;
  }

  // Compare only one level of evidence for each method, preferring the actual bag.
  function context(profile, bag, goal, similar) {
    const methods = new Map(),
      gear = new Map();
    for (const e of profile.entries) {
      const same = sameBag(e, bag);
      if (e.plan === "kasuya" && (e.balance !== goal[2] || e.tail !== goal[3])) continue;
      if (e.brewer !== "other") record(gear, e.brewer, e.rating);
      if (!e.plan) continue;
      const scope = same ? 3 : e.bag && similar(e.bag) ? 2 : 1;
      const prev = methods.get(e.plan);
      if (prev && prev.scope > scope) continue;
      const stat = prev?.scope === scope ? prev : { scope, total: 0, count: 0, highs: [], latest: null };
      stat.total += e.rating;
      stat.count++;
      if (e.rating >= 4) stat.highs.push(e.temp);
      if (!stat.latest || e.time > stat.latest.time) stat.latest = e;
      methods.set(e.plan, stat);
    }
    return (plan) => {
      const method = methods.get(plan.id);
      const equipment = gear.get(key(plan.brewer));
      const applicable = method && (method.scope !== 1 || method.count >= 2);
      if (applicable) {
        const n = method.count;
        // Shrink small samples toward neutral. A bag-specific rating matters most.
        const weight =
          method.scope === 3 ? 3 / (n + 0.2) : method.scope === 2 ? 2.9 / (n + 1) : 2.5 / (n + 1);
        return { method, points: net(method) * weight };
      }
      if (equipment?.count >= 2 && net(equipment) !== 0) {
        return { equipment, points: (net(equipment) * 1.25) / (equipment.count + 1) };
      }
      return { points: 0 };
    };
  }

  // Only adjust a timed recipe with evidence for this exact bag and variant.
  function temperature(recipe, stat) {
    if (observed(recipe) || stat?.scope !== 3) return null;
    const { latest, highs } = stat;
    const original = recipe.temp;
    if (latest.rating <= 2) {
      const sour = latest.defects.includes("sour");
      const harsh = latest.defects.some((f) => f === "dry" || f === "bitter");
      if (sour === harsh || Math.abs(latest.temp - original) > 1) return null;
      const proposed = latest.temp + (sour ? 1 : -1);
      if (proposed < 40 || proposed > 100 || proposed === original) return null;
      recipe.temp = proposed;
      return sour
        ? [
            `Your last low-rated cup tasted sour. Try 1 °C above ${latest.temp} °C.`,
            `上次低分杯偏酸，试试从 ${latest.temp}°C 升高 1°C。`,
            `前回は酸味が強かったので、${latest.temp}℃から1℃上げてみましょう。`,
          ]
        : [
            `Your last low-rated cup tasted bitter or dry. Try 1 °C below ${latest.temp} °C.`,
            `上次低分杯有苦涩感，试试从 ${latest.temp}°C 降低 1°C。`,
            `前回は苦味や渋味が強かったので、${latest.temp}℃から1℃下げてみましょう。`,
          ];
    }
    if (highs.length < 2 || net(stat) <= 0) return null;
    const best = highs[0];
    if (best === original || Math.abs(best - original) > 2 || !highs.every((t) => t === best)) return null;
    recipe.temp = best;
    return [
      `All ${highs.length} cups rated 4–5 stars used ${best} °C.`,
      `其中 ${highs.length} 杯高分记录都用了 ${best}°C。`,
      `高評価の${highs.length}杯はすべて${best}℃でした。`,
    ];
  }
  return { learn, context, temperature, split, names };
})();
