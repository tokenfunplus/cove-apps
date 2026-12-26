import { rank, contributions, deliveredPrices, scenarioRules, snapshotRules } from "./metrics.js";
import { t } from "./locale.js";

// The preview never mutates the active rules, the filter or the Chat selection.
export function decisionViews({data, initial, marks, rules, element, button, name, apply, changed}) {
  const panel = element("section",null,"decision");
  const row = element("div",null,"decision-bar");
  const switcher = element("div",null,"switcher");
  const insight = element("span");
  const body = element("div",null,"decision-body");
  const tabs = ["Table","Side by side","Scenarios"].map((label,i)=>button(t(label),()=>{
    mode = i;
    paint();
  }));
  switcher.append(...tabs);
  switcher.setAttribute("role","group");
  switcher.setAttribute("aria-label",t("Comparison view"));
  row.append(switcher,insight);
  panel.append(row,body);
  const saved = Array.isArray(initial.scenarios) ? initial.scenarios.slice(0,6).filter(s =>
    typeof s?.name === "string" && s.name.length <= 32 && scenarioRules(rules,s.rules)) : [];
  let mode = 0, differences = false, result, skipped, active, blocked;
  const rowName = i => data.rows[i][0] || t("Unknown");
  const input = element("input");
  input.maxLength = 32;
  input.placeholder = t("Scenario name");
  input.setAttribute("aria-label",input.placeholder);
  const keep = button(t("Keep scenario"),()=>{
    const title = input.value.trim();
    if (!title || saved.length >= 6 || blocked || !active) return;
    saved.push({name:title,rules:snapshotRules(rules)});
    input.value = "";
    paint();
    changed?.();
  },"primary");
  input.oninput = () => {keep.disabled = !input.value.trim() || blocked || !active;};
  input.onkeydown = e => {if (!e.isComposing && e.key === "Enter") keep.click();};
  function scenarios() {
    const editor = element("div",null,"scenario-editor");
    input.disabled = keep.disabled = blocked || !active || saved.length >= 6;
    keep.disabled ||= !input.value.trim();
    editor.append(input,keep,element("small",t("Save the table to keep weights and limits. Filters follow the current view.")));
    body.append(editor);
    const cards = element("div",null,"scenario-cards");
    const presets = rules.length > 1 ? rules.slice(0,5).map((r,i)=>({
      name:name(r.name) + " " + t("first"),
      rules:snapshotRules(rules).map((rule,j)=>({...rule, weight:i===j ? 10 : 2})),
    })) : [];
    for (const [i,item] of [...saved,...presets].entries()) {
      const preview = scenarioRules(rules,item.rules);
      const order = rank(data.rows.length,preview,skipped);
      const top = order[0];
      const card = element("article");
      const heading = element("div",null,"spread");
      heading.append(element("b",item.name));
      if (i < saved.length) {
        const remove = button("×",()=>{ saved.splice(i,1); paint(); changed?.(); });
        remove.setAttribute("aria-label",t("Remove scenario") + " " + item.name);
        heading.append(remove);
      }
      const lead = !top ? t("No matches") : top.place == null && order.length>1 ? t("Unranked") :
        (order[1]?.place === 1 ? t("Joint lead") + " · " : "") + rowName(top.i);
      const description = preview.map(r=>name(r.name)+" "+r.weight + (r.limit !== "" ? " " + (r.limitLower?"≤":"≥")+r.limit : "")).join(" · ");
      const activate = button(t("Apply"),()=>apply(preview));
      activate.disabled = blocked;
      const footer = element("div",null,"spread");
      footer.append(element("small",(top?.score == null ? "" : top.score + "/100  ·  ") + order.length + " / " + data.rows.length),activate);
      card.append(heading,element("strong",lead),element("small",description),footer);
      cards.append(card);
    }
    body.append(cards);
  }
  function sideBySide() {
    const starred = result.filter(r=>marks.has(r.i));
    const picks = (starred.length >= 2 ? starred : result).slice(0,3);
    const tools = element("div",null,"spread");
    const diff = button(t("Differences only"),()=>{differences=!differences;paint();body.querySelector("button")?.focus({preventScroll:true});});
    diff.setAttribute("aria-pressed",String(differences));
    tools.append(element("small",t(starred.length >= 2 ? "First three visible stars, in table order." : "First three results. Star two or three rows to choose your own.")),diff);
    const matrix = element("div",null,"matrix");
    matrix.style.setProperty("--columns",picks.length);
    function line(label,values,scale,cls="") {
      if (differences && !cls && new Set(values).size===1) return;
      const group = element("div",null,cls);
      group.append(element("small",label));
      const valid = scale && picks.map(({i})=>scale.values[i]).filter(Number.isFinite);
      const best = valid?.length === picks.length && new Set(valid).size > 1 ?
        (scale.lower ? Math.min(...valid) : Math.max(...valid)) : undefined;
      values.forEach((value,j)=>{
        const wins = best !== undefined && scale.values[picks[j].i] === best;
        const cell = element("span",value ?? t("Unknown"),wins ? "advantage" : "");
        if (wins) cell.title = t("Best among these rows");
        group.append(cell);
      });
      matrix.append(group);
    }
    line(name(data.headers[0]),picks.map(({i})=>rowName(i)),null,"matrix-heading");
    if (picks[0].score != null) line(t("Score"),picks.map(r=>r.score+" / 100"));
    data.headers.forEach((h,c)=>{
      if (c) line(name(h),picks.map(r=>data.rows[r.i][c]),active && rules.find(r=>r.c===c && r.weight>0) || null);
    });
    const total = deliveredPrices(rules);
    if (total) line(t("Price + shipping"),picks.map(({i})=>total.values[i] == null ? null : total.unit + total.values[i].toFixed(2)),
      {...total,lower:true},"delivered");
    line(t("Source"),picks.map(r=>data.sources[r.i]));
    body.append(tools,matrix);
  }
  function paint() {
    tabs.forEach((tab,i)=>tab.setAttribute("aria-pressed",String(mode === i)));
    body.replaceChildren();
    body.hidden = !mode;
    if (mode === 1) sideBySide();
    if (mode === 2) scenarios();
  }
  return {
    panel, saved,
    update(state) {
      ({result, skipped, active, blocked} = state);
      tabs[1].disabled = result.length < 2;
      tabs[2].hidden = !rules.length;
      panel.hidden = result.length < 2 && !rules.length;
      if (tabs[mode].disabled || tabs[mode].hidden) mode = 0;
      const runner = result[1];
      insight.textContent = "";
      if (active && runner?.score != null) {
        const strengths = contributions(result,rules,runner.i).filter(x=>x.better).map(x=>name(x.rule.name));
        if (runner.place === 1) insight.textContent = t("Joint lead");
        else if (strengths.length) insight.textContent = t("Ahead on") + " " + strengths.join(" + ") + "  ·  " + t("vs") + " " + rowName(runner.i);
      }
      insight.title = insight.textContent;
      paint();
    }
  };
}
