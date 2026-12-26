import { decisionViews } from "./decisions.js";
import { pageIdentity } from "./table.js";
import { t, zh } from "./locale.js";
import { comparisonRules, budgetChoices, rank, mixedRatings, contributions, exclusion } from "./metrics.js";

export function element(tag, text, cls) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
export function button(text, fn, cls) {
  const el = element("button", text, cls);
  el.type = "button";
  el.onclick = fn;
  return el;
}

export function showTable(target, { headers, rows, sources, sourceRefs }, result, options = {}) {
  target.replaceChildren();
  const head = target.createTHead().insertRow();
  const body = target.createTBody();
  const heading = (name) => {
    const th = element("th", name);
    th.scope = "col";
    head.append(th);
  };
  if (options.star) heading(t("Pick"));
  if (options.rank) heading(t("Score"));
  headers.forEach(name => heading(options.sample ? t(name) : name));
  heading(t("Source"));
  if (options.edit) heading(t("Edit"));
  for (const { i, score, place } of result) {
    const tr = body.insertRow();
    if (options.rank && place === 1) tr.classList.add("winner");
    tr.dataset.index = i;
    if (options.star) {
      const active = options.stars.has(i);
      const mark = button(active ? "★" : "☆", () => options.star(i), "star");
      mark.dataset.row = i;
      mark.setAttribute("aria-pressed", active);
      mark.setAttribute("aria-label", t("Shortlist row") + " " + (i + 1));
      tr.insertCell().append(mark);
    }
    if (options.rank) {
      const td = tr.insertCell();
      const bar = element("div", null, "score");
      bar.textContent = score ?? "—";
      if (score != null) {
        bar.style.setProperty("--pct", score + "%");
        bar.title = t("Rank") + " " + place + " · " + score + "/100";
      }
      td.append(bar);
    }
    rows[i].forEach((value, j) => {
      const td = tr.insertCell();
      td.textContent = value ?? t("Unknown");
      td.dir = "auto";
      if (j === options.priceColumn) td.classList.add("price-amount");
      if (value == null) td.classList.add("unknown");
      if (!j) td.classList.add("name");
      const ref = sourceRefs?.[i];
      if (!j && ref && options.openSource) {
        const original = !ref.quote || rows[i].some(v=>v?.trim().replace(/\s+/gu," ") === ref.quote);
        const link = button(td.textContent,()=>original ? options.openSource(i) : options.details(i),"source-link");
        const label = t(ref.kind==="page" ? "Source link" : ref.quote && ref.scope ? "Find on source page" : "Open source page");
        link.title = label + " · " + ref.url;
        link.setAttribute("aria-label",link.textContent + " · " + label);
        if (!original) {
          link.title = t("Edited row · View original source");
          link.setAttribute("aria-label",link.textContent + " · " + link.title);
        }
        td.replaceChildren(link);
      }
      if (!j && options.repeated?.has(i)) {
        const same = button(t("Same title"),()=>options.matchName(i),"match-name");
        same.title = t("Compare rows with this title");
        td.append(same);
      }
    });
    const origin = tr.insertCell();
    origin.textContent = options.sample ? t("Sample") : sources[i];
    if (sourceRefs?.[i] && options.details) {
      const info = button(options.sourceLabel?.(i) || sources[i],()=>options.details(i),"source-info");
      info.title = t("Source details") + " · " + sourceRefs[i].url;
      info.setAttribute("aria-label",t("Source details") + " · " + sources[i]);
      origin.replaceChildren(info);
    }
    if (options.historyRows?.has(i)) {
      const entry = options.historyRows.get(i);
      const history = button(t("Price history") + " " + entry.count,()=>options.details(i),"price-history");
      history.title = entry.before + " → " + entry.after;
      origin.append(history);
    }
    if (options.edit) {
      const edit = button("✎", () => options.edit(i), "edit");
      edit.setAttribute("aria-label", t("Edit row") + " " + (i+1));
      edit.title = t("Edit row");
      tr.insertCell().append(edit);
    }
    [...tr.cells].forEach((cell, col) => { cell.dataset.label = head.cells[col].textContent; });
  }
}

export function comparison(root, data, initial = {}, changed, options = {}) {
  const marks = new Set(Array.isArray(initial.stars) ? initial.stars.filter(i => Number.isInteger(i) && data.rows[i]) : []);
  const rules = comparisonRules(data, initial.rules);
  const price = !options.inline && !initial.baseline && rules.length === 1 && rules[0].c !== 0 &&
    rules[0].weight > 0 && /^(?:\p{Sc}|USD|CNY|EUR|GBP|元)$/u.test(rules[0].unit) ? rules[0] : null;
  // Sorting a price must not change a budget into a minimum spend.
  for (const rule of rules) rule.limitLower ??= rule.limit ? rule.lower :
    (/^(?:\p{Sc}|USD|CNY|EUR|GBP|元)(?:\/|$)/u.test(rule.unit) ? true : rule.lower);
  const historyRows = new Map();
  if (options.details) for (const entry of data.history || []) {
    historyRows.set(entry.i,{...entry,count:(historyRows.get(entry.i)?.count || 0)+1});
  }
  const titleKey = value=>value?.trim().replace(/\s+/gu," ").toLowerCase();
  const repeated = new Set(), names = new Map();
  if (!options.inline && data.headers.length > 1) data.rows.forEach((row,i)=>{
    const key = titleKey(row[0]);
    if (!key || key.length > 120 || /\.{3}$|…$/u.test(key)) return;
    if (names.has(key)) { repeated.add(names.get(key)); repeated.add(i); }
    else names.set(key,i);
  });
  const filters = initial.filters || {};
  let exact = filters.exact;
  let changedOnly = !!filters.changedOnly && !!historyRows.size;
  const ambiguous = data.headers.filter((_,c)=>mixedRatings(data.rows,c));
  let baseline = initial.baseline?.length === data.rows.length ? initial.baseline : undefined;
  const recalculate = button(t("Recalculate"), () => { baseline = undefined; update(true); });
  let pageListener;
  const controls = element("div", null, "criteria");
  const tune = button(t("Weights and limits"),()=>{
    const expanded = tune.getAttribute("aria-expanded") !== "true";
    tune.setAttribute("aria-expanded",String(expanded));
  }, "tune");
  tune.setAttribute("aria-expanded",String(rules.length === 1 || rules.some(rule=>rule.limit)));
  tune.setAttribute("aria-controls","rank-rules");
  controls.id = "rank-rules";
  const invalid = () => controls.querySelector('input:invalid, [aria-invalid="true"]');
  const toolbar = element("div", null, "spread toolbar");
  const info = element("strong"), note = element("p");
  const filter = button("Shortlist", () => { favorites = !favorites; update(true); });
  const toggle = button(t("Compare"), () => { enabled = !enabled; update(true); });
  const actions = element("div", null, "tools");
  const search = element("input", null, "search");
  search.type = "search";
  search.placeholder = t("Find rows");
  search.setAttribute("aria-label",search.placeholder);
  search.value = options.query ?? filters.query ?? "";
  search.maxLength = 120;
  search.oninput = () => { exact = undefined; scroll.scrollTop = 0; update(); options.filtered?.(); };
  search.hidden = options.inline || (data.rows.length < 4 && !repeated.size && !search.value);
  function matchName(i) {
    origin.value = "";
    changedOnly = false;
    search.value = data.rows[i][0].trim().replace(/\s+/gu," ");
    exact = titleKey(search.value);
    scroll.scrollTop = 0;
    update();
    options.filtered?.();
    search.focus({preventScroll:true});
    search.select();
  }
  const pages = data.sources.map((_,i)=>pageIdentity(data,i));
  const origins = [...new Set(pages)];
  const origin = element("select",null,"origin-filter");
  origin.hidden = options.inline || origins.length < 2;
  origin.setAttribute("aria-label",t("Filter by source"));
  origin.append(new Option(t("All sources"),""));
  const labels = origins.map(page=>{
    const i = pages.indexOf(page);
    return (data.sourceRefs?.[i]?.url || data.sources[i]).replace(/^https?:\/\//,"").replace(/\/$/,"");
  });
  const offers = new Map();
  for (const i of repeated) {
    const k = JSON.stringify([titleKey(data.rows[i][0]),data.sources[i]]);
    if (!offers.has(k)) offers.set(k,new Set());
    offers.get(k).add(JSON.stringify([pages[i],data.sourceRefs?.[i]?.item]));
  }
  function sourceLabel(i) {
    const site = data.sources[i];
    const key = JSON.stringify([titleKey(data.rows[i][0]),site]);
    if (offers.get(key)?.size > 1) {
      const index = origins.indexOf(pages[i]);
      const url = new URL(data.sourceRefs[i].url);
      const part = (url.pathname.split("/").filter(Boolean).pop() || "") + url.search;
      const samePage = [...repeated].filter(j=>pages[j] === pages[i] && titleKey(data.rows[j][0]) === titleKey(data.rows[i][0]));
      const suffix = samePage.length > 1 ? " · " + t("Offer") + " " + (samePage.indexOf(i)+1) :
        part && part.length < 28 ? " · " + part : "";
      return site + " · " + t("Page") + " " + (index+1) + suffix;
    }
    return site;
  }
  origins.forEach((page,i)=>{
    const suffix = labels.indexOf(labels[i]) !== labels.lastIndexOf(labels[i]) ? " · " + (i+1) : "";
    origin.append(new Option(labels[i] + suffix,String(i)));
  });
  if (!origin.hidden && origins.includes(filters.origin)) origin.value = String(origins.indexOf(filters.origin));
  origin.onchange = () => { scroll.scrollTop = 0; update(); options.filtered?.(); };
  const changes = button(t("Price changes") + " " + historyRows.size,()=>{
    changedOnly = !changedOnly;
    scroll.scrollTop = 0;
    update();
    options.filtered?.();
  },"history-filter");
  changes.hidden = !historyRows.size;
  const clearFilters = button(t("Reset all filters"),()=>{
    const persistent = favorites || invalid() || rules.some(r=>r.limit!=="");
    favorites = changedOnly = false;
    search.value = origin.value = "";
    exact = undefined;
    for (const rule of rules) rule.limit = "";
    for (const input of controls.querySelectorAll("input[type=number]")) {
      input.value = "";
      input.removeAttribute("aria-invalid");
    }
    scroll.scrollTop = 0;
    update(!!persistent);
    options.validity?.(true);
    options.filtered?.();
    (search.hidden ? filter : search).focus({preventScroll:true});
  },"clear-filters");
  const sameName = button(t("Same title ×"),()=>{
    search.value = "";
    exact = undefined;
    update();
    options.filtered?.();
    search.focus();
  },"same-name");
  actions.append(origin,search,sameName,clearFilters,recalculate,changes,filter,toggle);
  toolbar.append(info, actions);
  const scroll = element("div", null, "scroll");
  scroll.tabIndex = 0;
  scroll.setAttribute("aria-label", t("Comparison table"));
  const table = element("table");
  const excluded = element("section",null,"excluded");
  const reasons = element("div",null,"reasons");
  reasons.hidden = true;
  const inspect = button("",()=>{
    reasons.hidden = !reasons.hidden;
    inspect.setAttribute("aria-expanded",String(!reasons.hidden));
    if (!reasons.hidden) showReasons();
  });
  inspect.setAttribute("aria-expanded","false");
  reasons.tabIndex = 0;
  excluded.append(inspect,reasons);
  let omitted = [];
  function showReasons() {
    const fragment = document.createDocumentFragment();
    for (const i of omitted) {
      const entry = element("div");
      entry.append(element("strong", data.rows[i][0] || t("Unknown")));
      for (const rule of rules) {
        if (!rule.weight && !rule.limit) continue;
        const why = exclusion(rule,i);
        if (!why) continue;
        const value = data.rows[i][rule.c];
        const field = options.sample ? t(rule.name) : rule.name;
        const detail = why === "limit" ?
          value + " · " + t((rule.limitLower ?? rule.lower) ? "Max" : "Min") + " " + rule.limit + " " + rule.unit :
          value ? value + " · " + t("Incompatible unit") : t("Missing value");
        entry.append(element("span",field+" · "+detail));
      }
      if (options.edit) entry.append(button(t("Edit row"),()=>options.edit(i)));
      fragment.append(entry);
    }
    reasons.replaceChildren(fragment);
  }
  scroll.append(table);
  let enabled = rules.length > 0 && initial.enabled !== false, favorites = !!initial.favorites, result;
  toggle.hidden = !rules.length;
  const banner = element("section", null, "lead");
  const story = element("div", null, "story");
  story.setAttribute("aria-live","polite");
  story.setAttribute("aria-atomic","true");
  const label = element("small"), top = element("strong"), detail = element("span");
  const dial = element("div",null,"dial"), points = element("b");
  dial.append(points,element("small","/ 100"));
  const rivals = element("div", null, "rivals");
  const presets = element("div",null,"presets");
  const reset = button(t("Balanced"),()=>applyPreset(-1));
  const quick = rules.map((rule,j) => button(options.sample ? t(rule.name) : rule.name,()=>applyPreset(j)));
  const breakdown = element("div",null,"breakdown");
  let opponent = 1;
  const previous = button("←",()=>{ opponent--; describe(); previous.disabled ? following.focus() : previous.focus(); });
  const following = button("→",()=>{ opponent++; describe(); following.disabled ? previous.focus() : following.focus(); });
  previous.setAttribute("aria-label",t("Previous option"));
  following.setAttribute("aria-label",t("Next option"));
  const why = button(t("Why this pick?"),()=>{
    breakdown.hidden = !breakdown.hidden;
    why.setAttribute("aria-expanded",String(!breakdown.hidden));
    describe();
  },"why");
  why.setAttribute("aria-expanded","false");
  breakdown.hidden = true;
  const syncRules = [];
  const decisions = !options.inline && decisionViews({
    data, initial, marks, rules, element, button, changed, name:label => options.sample ? t(label) : label,
    apply(preview) {
      baseline = undefined;
      enabled = true;
      preview.forEach((rule,i) => Object.assign(rules[i],rule));
      syncRules.forEach(fn=>fn());
      scroll.scrollTop = 0;
      update(true);
    },
  });
  const tip = element("span",t("Prioritize"),"tip");
  presets.append(tip,reset,...quick);
  story.append(label,top,detail);
  banner.append(story,dial,why);
  if (!options.inline) banner.append(rivals);
  // Keep the three nearest alternatives visible as weights or filters change.
  // A row opens the same breakdown as Why this pick, with that rival selected.
  function renderRivals() {
    rivals.hidden = why.hidden || result.length < 2;
    if (rivals.hidden) { rivals.replaceChildren(); return; }
    const title = element("small", t("Compare scores"));
    const rows = result.slice(1,4).map(({i,place,score},j) => {
      const name = data.rows[i][0] || t("Unknown");
      const select = button("", () => {
        opponent = j + 1;
        breakdown.hidden = false;
        why.setAttribute("aria-expanded","true");
        describe();
        breakdown.scrollIntoView({block:"nearest"});
      });
      select.append(element("span","#"+place), element("strong",name),element("i"),element("b",score));
      select.style.setProperty("--percent", score+"%");
      select.setAttribute("aria-label", t("Score breakdown")+" · "+name+" · "+score+"/100");
      select.title = name;
      return select;
    });
    rivals.replaceChildren(title,...rows);
    updateChoice();
  }
  function updateChoice() {
    [...rivals.querySelectorAll("button")].forEach((b,j) =>
      b.setAttribute("aria-expanded",String(!breakdown.hidden && j+1 === opponent)));
  }
  function applyPreset(j) {
    baseline = undefined;
    rules.forEach((r,i) => { r.weight = j < 0 ? 5 : j === i ? 10 : 2; });
    syncRules.forEach(fn=>fn());
    scroll.scrollTop = 0;
    update(true);
  }
  function describe() {
    const lead = result[0];
    const scored = lead?.score != null;
    const row = lead && data.rows[lead.i];
    const ranked = lead?.place != null;
    const name = row?.[0] || t("Unknown");
    const tied = ranked && result[1]?.place === lead.place;
    const tag = baseline && enabled ? t("At sharing") : tied ? t("Joint lead") :
      scored ? t("Top match") : result.length === 1 ? t("One match") : t("First result");
    label.textContent = (options.sample ? t("Sample") + "   /   " : "") + (lead ? tag : t("No matches"));
    top.textContent = lead ? (ranked ? "#" + lead.place + "  " : "") + name : t("Widen your search");
    top.title = lead ? name : "";
    detail.textContent = lead ? row.slice(1,4).map(v => v ?? t("Unknown")).join("  ·  ") || data.sources[lead.i] :
      t("Check your filters, search or limits.");
    banner.classList.toggle("price-lead", !!price && enabled);
    if (price && enabled && lead) {
      label.textContent = t(result.length === 1 ? "Price" : price.lower ? "Lowest price" : "Highest price") + " · " + data.sources[lead.i];
      top.textContent = row[price.c];
      detail.textContent = name;
    }
    dial.hidden = !scored || !!price;
    points.textContent = scored ? String(lead.score) : "";
    dial.style.setProperty("--score",(lead?.score || 0) + "%");
    why.hidden = !scored || !!baseline || options.inline || !!price || result.length < 2;
    breakdown.replaceChildren();
    if (why.hidden) { breakdown.hidden = true; why.setAttribute("aria-expanded","false"); }
    if (!breakdown.hidden) {
      opponent = Math.max(1,Math.min(result.length-1,opponent));
      const runner = result[opponent];
      const heading = element("div",null,"spread");
      heading.append(element("strong",t("Score breakdown")));
      if (result.length>2) {
        const actions = element("div",null,"tools");
        previous.disabled = opponent === 1;
        following.disabled = opponent === result.length-1;
        actions.append(previous,element("small",(opponent+1)+" / "+result.length),following);
        heading.append(actions);
      }
      breakdown.append(heading);
      const margin = lead.score - runner.score;
      const difference = lead.place === runner.place ? t("Tied with") : !margin ? t("Narrow lead over") :
        zh() ? "领先 " + margin + " 分 · " : margin + (margin === 1 ? " point ahead of " : " points ahead of ");
      const rival = element("div",difference + " " + (data.rows[runner.i][0] || t("Unknown")),"rival");
      rival.title = rival.textContent;
      breakdown.append(rival);
      for (const {rule:r,delta,points,better} of contributions(result,rules,runner.i)) {
        const line = element("div",null,"share-line");
        const bar = element("span",null,"contribution");
        bar.style.setProperty("--value",points+"%");
        const unit = r.unit === "%" ? t("pp") : r.unit;
        const amount = (delta > 0 ? "+" : delta < 0 ? "−" : "") + Math.abs(delta);
        const change = element("b",amount + (unit ? " " + unit : ""),delta === 0 ? "" : better ? "gain" : "cost");
        line.append(element("span",options.sample ? t(r.name) : r.name),change,bar,
          element("b","+" + points.toFixed(1)));
        breakdown.append(line);
      }
      breakdown.append(element("small",t("Differences are against the selected option. Bars show points toward the top score.")));
    }
    updateChoice();
    presets.hidden = !enabled || rules.length < 2 || rules.length > 5;
    [reset,...quick].forEach((b,j) => b.setAttribute("aria-pressed", String(
      rules.every((r,i)=>r.weight === (!j ? 5 : i === j-1 ? 10 : 2)))));
  }
  const chart = element("section",null,"budget-options");
  const bars = element("div");
  const caption = element("p",t("Choose a maximum price. Counts include the other filters."));
  chart.append(element("strong",t("Within budget")),caption,bars);
  let lastCaps;
  function showBudgets(skipped) {
    if (!price) return;
    const caps = budgetChoices(price.values.filter((_,i)=>!skipped.has(i)));
    chart.hidden = caps.length < 2;
    const stamp = JSON.stringify(caps);
    if (stamp !== lastCaps) {
      lastCaps = stamp;
      bars.replaceChildren(...caps.map(({cap,count,total})=>{
        const label = price.unit + (price.unit.length>1 ? " " : "") + cap.toFixed(2);
        const b = button("",()=>{
          price.limitLower = true;
          price.limit = String(cap);
          const input = controls.querySelector(".price-only input[type=number]");
          input.value = price.limit;
          input.removeAttribute("aria-invalid");
          syncRules.forEach(sync=>sync());
          scroll.scrollTop = 0;
          update(true);
          options.validity?.(true);
        });
        b.setAttribute("aria-label",t("Max")+" "+label+" · "+count+" / "+total);
        b.append(element("span","≤ "+label),element("i"),element("b",count+" / "+total));
        b.style.setProperty("--share",100*count/total+"%");
        return b;
      }));
    }
    [...bars.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(
      price.limitLower && price.limit!=="" && +price.limit===caps[i].cap)));
  }
  function update(save = false) {
    const blocked = !!invalid();
    toggle.disabled = blocked;
    filter.textContent = "★ " + marks.size;
    filter.title = t("Show shortlisted rows");
    filter.setAttribute("aria-label", t("Shortlist") + " · " + marks.size);
    filter.setAttribute("aria-pressed", favorites);
    toggle.setAttribute("aria-pressed", enabled);
    if (!options.inline) toggle.textContent = t(enabled ? "Ranked" : "Rank rows");
    controls.hidden = !enabled;
    tune.hidden = !enabled;
    tune.disabled = !!blocked;
    if (blocked) tune.setAttribute("aria-expanded","true");
    const limits = rules.filter(rule=>rule.limit!=="").length;
    tune.textContent = t("Weights and limits") + (limits ? " · " + limits + " " + t("active") : "");
    const skipped = new Set(enabled ? options.older : undefined);
    changes.setAttribute("aria-pressed",String(changedOnly));
    if (changedOnly) data.rows.forEach((_,i)=>{ if (!historyRows.has(i)) skipped.add(i); });
    if (favorites) data.rows.forEach((_, i) => { if (!marks.has(i)) skipped.add(i); });
    if (origin.value !== "") pages.forEach((page,i)=>{
      if (page !== origins[origin.value]) skipped.add(i);
    });
    const query = search.value.trim().toLowerCase();
    sameName.hidden = !exact;
    clearFilters.hidden = !(query || origin.value || changedOnly || favorites || blocked || rules.some(r=>r.limit!==""));
    if (options.tip) options.tip(exact);
    if (query) data.rows.forEach((row,i)=>{
      if (exact ? titleKey(row[0]) !== exact : ![...row,data.sources[i]].some(v=>v?.toLowerCase().includes(query))) skipped.add(i);
    });
    showBudgets(skipped);
    recalculate.hidden = !baseline || !enabled;
    result = blocked ? [] : baseline && enabled ? baseline.flatMap((r,i) => skipped.has(i) ? [] : [{...r,i}]) :
      rank(data.rows.length, enabled ? rules : [], skipped);
    omitted = [];
    if (enabled && !baseline && !blocked && result.length < data.rows.length) {
      const visible = new Set(result.map(row=>row.i));
      data.rows.forEach((_,i)=>{ if (!skipped.has(i) && !visible.has(i)) omitted.push(i); });
    }
    excluded.hidden = !omitted.length;
    inspect.textContent = t("Why excluded?") + " · " + omitted.length;
    if (excluded.hidden) {
      reasons.hidden = true;
      inspect.setAttribute("aria-expanded","false");
      reasons.replaceChildren();
    } else if (!reasons.hidden) showReasons();
    opponent = 1;
    describe();
    if (!options.inline) {
      renderRivals();
      decisions.update({result, skipped, active:enabled && !baseline, blocked});
    }
    info.textContent = zh() ? result.length + " / " + data.rows.length + " 行" : result.length + " of " + data.rows.length + " rows";
    note.textContent = !result.length ? (favorites ? "No shortlisted rows match. Turn off the star filter to see more." : "No matches. Clear a limit or lower a weight to zero.") :
      enabled ? "Scores are relative to the visible rows. Missing active values are excluded. Set a weight to zero to ignore it." :
      rules.length ? "Original order · Turn on Compare to rank these rows." : "Star rows to build a shortlist. Numeric columns need at least two values with compatible units.";
    if (price && enabled && result.length) note.textContent = "Prices shown as collected. Check the source before buying.";
    if (price && !result.length) note.textContent = "No matches. Check the price limit and shortlist.";
    if (baseline && enabled) note.textContent = "Shared scores and ranks · Change a rule or recalculate to compare just these rows.";
    if (!result.length && !clearFilters.hidden) note.textContent = "No rows match these filters. Reset all filters to start over.";
    note.textContent = t(note.textContent);
    if (!blocked && !result.length && omitted.length && (query || origin.value) && price?.limit && omitted.every(i=>Number.isFinite(price.values[i]))) {
      note.textContent = zh() ? "找到 "+omitted.length+" 条相关记录，但不符合当前价格条件。" :
        omitted.length+" matched before the price filter. Clear the price limit to see them.";
    }
    const incompatible = enabled && !baseline && data.rows.filter((row,i) =>
      rules.some(r => (r.weight || r.limit !== "") && row[r.c] && !Number.isFinite(r.values[i]))).length;
    if (incompatible) note.textContent = incompatible + " " + t("incompatible rows excluded. Turn off Compare to inspect all units.") + " " + note.textContent;
    if (ambiguous.length) note.textContent = ambiguous.join(", ") + " · " +
      t("Mixed rating scales. Use /5 or /10 throughout this column to rank it.") + " " + note.textContent;
    if (blocked) {
      label.textContent = t("Comparison paused");
      top.textContent = t("Check the comparison limits.");
      detail.textContent = note.textContent = t("Enter a non-negative number or clear the field.");
      recalculate.hidden = true;
    }
    const offset = scroll.scrollTop, left = scroll.scrollLeft;
    note.hidden = !blocked && options.inline && !!baseline && enabled && result.length > 0;
    showTable(table, data, result, {
      edit:options.edit, openSource:options.openSource, details:options.details, sample:options.sample,
      priceColumn:enabled && price ? price.c : undefined, historyRows, sourceLabel, stars:marks,
      repeated:exact || query ? undefined : repeated, matchName, rank:enabled && !price, star(i) {
      const position = result.findIndex(r=>r.i===i);
      if (marks.has(i)) marks.delete(i); else marks.add(i);
      update(true);
      const target = table.querySelector('[data-row="' + i + '"]') ||
        table.querySelectorAll(".star")[Math.min(result.length-1,position)];
      (target ?? filter).focus({preventScroll:true});
      if (target) target.scrollIntoView({block:"nearest",inline:"nearest"});
    } });
    scroll.scrollTop = offset;
    scroll.scrollLeft = left;
    pageListener?.(result);
    if (save) changed?.();
  }
  for (const rule of rules) {
    const card = element("section", null, "metric");
    const name = element("strong", (options.sample ? t(rule.name) : rule.name) + (rule.unit ? " · " + rule.unit : ""));
    const title = element("div", null, "spread");
    const weight = element("input"), limit = element("input"), value = element("b");
    const direction = button("", () => { baseline = undefined; rule.lower = !rule.lower; sync(); update(true); });
    const bottom = element("div", null, "spread");
    weight.type = "range";
    weight.min = "0";
    weight.max = "10";
    limit.type = "number";
    limit.step = "any";
    limit.min = "0";
    weight.setAttribute("aria-label", name.textContent + " " + t("Weight"));
    limit.value = rule.limit;
    const boundLabel = button("",()=>{
      baseline = undefined;
      rule.limitLower = !rule.limitLower;
      sync();
      update(true);
    },"limit-direction");
    const budget = element("div",null,"budget");
    budget.append(boundLabel,limit);
    function sync() {
      direction.textContent = price ? t(rule.lower ? "Low to high" : "High to low") : t(rule.lower ? "Lower ↓" : "Higher ↑");
      direction.setAttribute("aria-label", name.textContent + " · " + direction.textContent);
      const bound = t((rule.limitLower ?? rule.lower) ? "Max" : "Min");
      boundLabel.textContent = bound;
      boundLabel.setAttribute("aria-label",name.textContent + " · " + bound + " · " + t("Switch minimum and maximum"));
      limit.placeholder = "—";
      if (!limit.hasAttribute("aria-invalid")) limit.value = rule.limit;
      limit.setAttribute("aria-label", name.textContent + " " + bound);
      value.textContent = weight.value = rule.weight;

    }
    syncRules.push(sync);
    sync();
    weight.oninput = () => { baseline = undefined; rule.weight = +weight.value; value.textContent = weight.value; update(true); };
    limit.oninput = () => {
      const valid = limit.validity.valid && /^(?:\d+(?:\.\d+)?)?$/.test(limit.value) && limit.value.length <= 32;
      if (valid) {
        limit.removeAttribute("aria-invalid");
        baseline = undefined;
        rule.limit = limit.value;
      } else limit.setAttribute("aria-invalid","true");
      update(valid);
      options.validity?.(!invalid());
    };
    title.append(name, direction);
    if (price) {
      card.classList.add("price-only");
      title.append(budget);
      bottom.hidden = true;
    } else bottom.append(element("small", t("Weight")), weight, value, budget);
    card.append(title, bottom);
    controls.append(card);
  }
  if (price) controls.append(chart);
  const overview = element("div",null,"rank-hero");
  if (decisions) overview.append(banner, decisions.panel);
  root.replaceChildren(decisions ? overview : banner, breakdown, presets, toolbar, ...(options.inline ? [] : [tune]), controls, scroll, excluded, note);
  update();
  return {
    link(listener) { pageListener = listener; listener?.(result); },
    assertValid() {
      if (invalid()) throw Error("Check the comparison limits.");
    },
    showAll(index) {
      enabled = favorites = changedOnly = false;
      exact = undefined;
      search.value = origin.value = "";
      update(true);
      const row = table.querySelector('tr[data-index="' + index + '"] .star');
      (row || scroll).focus({preventScroll:true});
      (row || scroll).scrollIntoView({block:"center",inline:"nearest"});
    },
    valid: () => !invalid(),
    query: () => search.value,
    ranking: () => result,
    state: () => ({ ...(decisions?.saved.length && {scenarios:decisions.saved.slice()}), stars: [...marks], enabled, favorites, baseline,
      ...((search.value || origin.value || changedOnly) && {filters:{query:search.value,exact,origin:origins[origin.value],changedOnly}}),
      rules: rules.map(({ c, unit, weight, lower, limit, limitLower }) => ({ c, unit, weight, lower, limit,
        ...(limitLower !== undefined && {limitLower}) })) }),
    visible: () => result.map(x => x.i),
    selected: () => result.map(x => x.i).filter(i => !marks.size || marks.has(i)),
  };
}
