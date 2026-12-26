// Comparison never changes the source strings. Only like measurements can
// share a scale. Identifiers, ranges and ambiguous price labels stay text.
export function measure(raw) {
  if (typeof raw !== "string") return;
  const s = raw.trim().replace(/\s+/gu, " ");
  const distance = s.match(/^(\d{1,8}(?:\.\d{1,4})?)\s*(km|m|mi|miles?|ft|公里|千米|米)$/iu);
  if (distance) {
    const factor = /^(km|公里|千米)$/i.test(distance[2]) ? 1000 :
      /^mi/i.test(distance[2]) ? 1609.344 : /^ft$/i.test(distance[2]) ? 0.3048 : 1;
    return { unit: "m", value: Math.round(+distance[1] * factor * 1e6) / 1e6, lower: true };
  }
  const rating = s.match(/^(?:评分|rating)?\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:分|星|★|stars?|\/\s*(5|10))$/iu);
  if (rating) {
    const unit = rating[2] ? "/" + rating[2] : s.endsWith("分") ? "分" : "★";
    if (+rating[1] > (unit === "★" ? 5 : Number(rating[2] || 10))) return;
    return { unit, value: +rating[1], lower: false };
  }
  const money = s.match(/^(每晚|每夜|nightly|per night)?\s*(\p{Sc}|USD|CNY|EUR|GBP)?\s*((?:0|[1-9]\d{0,8}|[1-9]\d{0,2}(?:,\d{3}){1,2})(?:\.\d{1,2})?)\s*(\p{Sc}|元|USD|CNY|EUR|GBP|%)?\s*(\/ ?(?:night|晚)|每晚|每夜|per night|nightly|\/ ?(?:\d+(?:\.\d+)? ?)?(?:kg|g|克|千克|公斤|件))?$/iu);
  if (!money || (money[2] && money[4]) || (money[1] && money[5])) return;
  const symbol = (money[2] || money[4] || "").toUpperCase();
  let value = +money[3].replaceAll(",", "");
  let unit = symbol;
  const per = money[1] || money[5];
  if (per) {
    if (!symbol || symbol === "%") return;
    if (/夜|晚|night/i.test(per)) unit += "/night";
    else if (per.includes("件")) {
      if (/\d/.test(per)) return;
      unit += "/件";
    } else {
      const quantity = Number(per.match(/[\d.]+/)?.[0] ?? 1);
      if (!(quantity > 0) || !Number.isFinite(quantity)) return;
      const kg = /kg|千克|公斤/i.test(per) ? quantity : quantity / 1000;
      value = Math.round(value / kg * 1e6) / 1e6;
      if (!Number.isFinite(value)) return;
      unit += "/kg";
    }
  }
  return { unit, value, lower: !!symbol && symbol !== "%" };
}

export function mixedRatings(rows, column) {
  let low = false, high = false;
  for (const row of rows) {
    if (!row[column]?.trim().endsWith("分")) continue;
    const rating = measure(row[column]);
    if (rating?.unit !== "分") continue;
    if (rating.value <= 5) low = true;
    else high = true;
    if (low && high) return true;
  }
  return false;
}

export function metrics(headers, rows) {
  return headers.flatMap((name, c) => {
    const parsed = rows.map(row => measure(row[c]));
    const first = parsed.find(Boolean);
    if (!first || parsed.filter(Boolean).length < 2 ||
        parsed.some((p, i) => (rows[i][c] && !p) || (p && p.unit !== first.unit))) return [];
    if (first.unit === "分" && mixedRatings(rows,c)) return [];
    if (!first.unit && /^(id|sku|code|phone|zip|year|season|rank|#|编号|编码|年份|年度|赛季|排名)$/i.test(name.trim())) return [];
    return [{ c, name, unit: first.unit, values: parsed.map(p => p?.value),
      lower: first.lower || /price|cost|distance|duration|losses|defeats|价格|距离|费用|败场|负场/i.test(name),
      weight: /^(?:list price|original price|原价|定価|通常価格)$/i.test(name.trim()) &&
        headers.some(h=>/^(?:sale price|price|售价|价格|现价|优惠价|特价|セール価格|価格)$/i.test(h.trim())) ? 0 : 5, limit: "" }];
  });
}

// Single-value columns are meaningful only when an existing rule names them.
export function comparisonRules({headers,rows}, previous) {
  const rules = metrics(headers,rows);
  if (!previous?.length) return rules;
  for (const rule of rules) rule.weight = 0;
  for (const prior of previous) {
    const { c, unit, weight, lower, limit } = prior;
    if (unit === "分" && mixedRatings(rows,c)) continue;
    const found = rules.findIndex(rule => rule.c === c);
    const values = rows.map(row => {
      const parsed = measure(row[c]);
      return parsed?.unit === unit ? parsed.value : undefined;
    });
    // Keep an existing budget when incompatible prices arrive. They stay
    // outside the result until the user explicitly clears the rule.
    const rule = { c, name:headers[c], unit, values, weight, lower, limit,
      ...(typeof prior.limitLower === "boolean" && {limitLower:prior.limitLower}) };
    if (found === -1) rules.push(rule);
    else rules[found] = rule;
  }
  return rules.sort((a,b) => a.c-b.c);
}

// Use the same predicate to explain exclusions and to compute the ranking.
export function exclusion(rule,i) {
  const value = rule.values[i];
  if (!Number.isFinite(value)) return "missing";
  if (rule.limit !== "" && ((rule.limitLower ?? rule.lower) ? value > Number(rule.limit) : value < Number(rule.limit)))
    return "limit";
}

// Apply hard cutoffs before computing relative scores. A missing active
// measurement never becomes a zero price or a winning score.
export function rank(size, criteria, skipped = new Set()) {
  const used = criteria.filter(m => m.weight || m.limit !== "");
  const order = Array.from({ length: size }, (_, i) => i).filter(i => !skipped.has(i) &&
    used.every(rule => !exclusion(rule,i)));
  const scores = new Map(order.map(i => [i, 0]));
  let weights = 0;
  for (const { values, weight, lower } of used) {
    if (!weight || order.length < 2) continue;
    const data = order.map(i => values[i]);
    const lo = Math.min(...data), hi = Math.max(...data);
    if (hi === lo) continue;
    weights += weight;
    for (const i of order) scores.set(i, scores.get(i) +
      weight * (lower ? hi - values[i] : values[i] - lo) / (hi - lo));
  }
  if (!weights) return order.map(i => ({ i }));
  // Round only the displayed score. A small price difference can still
  // change the order even when both prices display the same whole score.
  const result = order.map(i => ({ i, score: Number((100 * scores.get(i) / weights).toFixed(10)) }))
    .sort((a, b) => b.score - a.score);
  let place = 0;
  return result.map(({ i, score }, index) => {
    if (result[index - 1]?.score !== score) place = index + 1;
    return { i, score: Math.round(score), place };
  });
}

// Explain a score in the same filtered population used for ranking. The
// difference stays in normalized units, independent of direction and weight.
export function contributions(result, rules, against) {
  const lead = result[0]?.i;
  if (lead === undefined || !result.some(x=>x.i===against)) return [];
  const factors = rules.filter(r=>r.weight && result.every(x=>Number.isFinite(r.values[x.i])) &&
    result.some(x=>r.values[x.i] !== r.values[lead]));
  const total = factors.reduce((sum,r)=>sum+r.weight,0);
  return factors.map(rule=>{
    const values = result.map(x=>rule.values[x.i]);
    const lo = Math.min(...values), hi = Math.max(...values);
    const value = rule.values[lead];
    const delta = Number((value-rule.values[against]).toFixed(6));
    const points = 100*rule.weight/total * (rule.lower ? hi-value : value-lo)/(hi-lo);
    return {rule,delta,points,better:delta !== 0 && (rule.lower ? delta < 0 : delta > 0)};
  });
}

// Quantile caps are real prices. Equal prices are always included together.
export function budgetChoices(values) {
  const sorted = values.filter(Number.isFinite).sort((a,b)=>a-b);
  if (sorted.length < 2) return [];
  const caps = new Set([.25,.5,.75,1].map(q=>sorted[Math.ceil(sorted.length*q)-1]));
  return [...caps].map(cap=>({cap,count:sorted.filter(v=>v<=cap).length,total:sorted.length}));
}

// Keep scenarios small and independent of the imported row values. Apply only
// when column identities and units still match the current comparison.
export function snapshotRules(rules) {
  return rules.map(({c,unit,weight,lower,limit,limitLower}) =>
    ({c,unit,weight,lower,limit,limitLower:limitLower ?? lower}));
}

export function scenarioRules(rules, snapshot) {
  if (!Array.isArray(snapshot) || snapshot.length !== rules.length) return;
  if (!rules.every(({c,unit},i) => {
    const r = snapshot[i];
    return r?.c === c && r.unit === unit && Number.isInteger(r.weight) && r.weight >= 0 && r.weight <= 10 &&
      typeof r.lower === "boolean" && typeof r.limitLower === "boolean" && typeof r.limit === "string" &&
      r.limit.length <= 32 && /^(?:\d+(?:\.\d+)?)?$/.test(r.limit);
  })) return;
  return snapshotRules(snapshot).map((r,i)=>({...rules[i],...r}));
}

export function deliveredPrices(rules) {
  const prices = rules.filter(r=>/^(?:sale price|price|unit price|item price|\u4ef7\u683c|\u552e\u4ef7)$/i.test(r.name.trim()));
  const fees = rules.filter(r=>/^(?:shipping|shipping cost|delivery|delivery fee|\u8fd0\u8d39)$/i.test(r.name.trim()));
  if (prices.length !== 1 || fees.length !== 1 || prices[0].unit !== fees[0].unit ||
      !/^(?:\p{Sc}|USD|EUR|GBP|CNY|\u5143)$/u.test(prices[0].unit)) return;
  return {unit:prices[0].unit, values:prices[0].values.map((v,i) => {
    const fee = fees[0].values[i];
    if (Number.isFinite(v) && Number.isFinite(fee)) return (Math.round(v*100) + Math.round(fee*100))/100;
  })};
}
