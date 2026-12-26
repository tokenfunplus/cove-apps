import { measure } from "./metrics.js";

export const bytes = text => new TextEncoder().encode(text).length;
const isText = (s, max) => typeof s === "string" && !s.includes("\0") && bytes(s) <= max;
const key = s => s.trim().toLowerCase();

// Text selections can include an address but have no browser-issued row anchor.
// Only retain the origin and path that Ask Cove displays for a selection.
function pageAddress(value, domain) {
  if (!isText(value, 8192) || !/^https?:\/\//i.test(value) || /[\x00-\x20\\]/.test(value)) return;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.hostname !== domain) return;
    const address = url.origin + url.pathname;
    if (isText(address, 8192)) return address;
  } catch { /* Reject malformed addresses. */ }
}

// Avoid repeating a long address hundreds of times in the local SQL record.
export function storedTable(table) {
  if (!table.sourceRefs?.some(ref=>ref?.kind==="page")) return table;
  const pageUrls = [];
  const sourceRefs = table.sourceRefs.map(ref=>{
    if (ref?.kind!=="page") return ref;
    let page = pageUrls.indexOf(ref.url);
    if (page < 0) page = pageUrls.push(ref.url)-1;
    return {kind:"page",page};
  });
  return {...table,sourceRefs,pageUrls};
}

export function validate(data) {
  const { headers, rows, sources } = data ?? {};
  if (!Array.isArray(headers) || !headers.length || headers.length > 12 ||
    !headers.every(h => isText(h, 256) && h.trim())) throw Error("Use 1–12 named columns.");
  if (!Array.isArray(rows) || !rows.length || rows.length > 500 || !Array.isArray(sources) ||
    rows.length !== sources.length || !sources.every(s => isText(s, 256) && !/[\r\n\t]/.test(s)))
    throw Error("Use 1–500 rows with short source labels.");
  if (rows.some(row => !Array.isArray(row) || row.length !== headers.length ||
    !row.every(v => v === null || isText(v, 48000)))) throw Error("Check row lengths and cell sizes. A cell can hold up to 48 KB.");
  const result = { headers, rows, sources };
  if (data.sourceRefs != null) {
    const refs = data.sourceRefs;
    if (!Array.isArray(refs) || refs.length !== rows.length) throw Error("Check the saved sources.");
    if (refs.some(Boolean)) result.sourceRefs = refs.map((ref,i)=>{
      if (ref === null) return null;
      if (ref?.kind === "page") {
        const address = Number.isInteger(ref.page) && Array.isArray(data.pageUrls) ? data.pageUrls[ref.page] : ref.url;
        const url = pageAddress(address, sources[i]);
        if (!url) throw Error("Check the saved sources.");
        return {kind:"page", url};
      }
      if (!ref || !isText(ref.url,800) || !isText(ref.quote,800) || !Number.isSafeInteger(ref.captured) ||
          !isText(ref.proof,44) || !/^[A-Za-z0-9+/]{43}=$/.test(ref.proof)) throw Error("Check the saved sources.");
      const url = new URL(ref.url);
      if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.hash || url.hostname !== sources[i])
        throw Error("Check the saved sources.");
      const {scope,item} = ref;
      if ([scope,item].some(id=>id !== undefined && (typeof id !== "string" || !/^[A-Za-z0-9+/]{43}=$/.test(id))))
        throw Error("Check the saved sources.");
      return {url:url.href,quote:ref.quote,captured:ref.captured,proof:ref.proof,
        ...(scope && {scope}), ...(item && {item})};
    });
  }
  if (data.history?.length) {
    if (!Array.isArray(data.history) || data.history.length > 120 ||
        data.history.some(h=>!Number.isInteger(h?.i) || !rows[h.i] || !Number.isInteger(h.c) || !headers[h.c] ||
          !Number.isSafeInteger(h.at) || !isText(h.before,128) || !isText(h.after,128)))
      throw Error("Check the price history.");
    result.history = data.history.map(({i,c,at,before,after,manual})=>({i,c,at,before,after,manual:!!manual}));
  }
  // Also fit a quoted payload in the host's SQL query response.
  if (bytes(JSON.stringify(JSON.stringify(storedTable(result))).replace(/[<>&]/g, "000000")) > 210 * 1024)
    throw Error("This table is too large. Split it into smaller groups.");
  return result;
}

// Keep stable labels across repeated imports. Never consume a real "Price 2"
// when numbering an earlier duplicate of "Price".
export function distinctHeaders(headers) {
  const reserved = new Set(headers.map(key));
  const used = new Set();
  return headers.map(header => {
    if (!used.has(key(header))) {
      used.add(key(header));
      return header;
    }
    for (let n = 2; ; n++) {
      const suffix = " " + n;
      const stem = Array.from(header.trim());
      while (bytes(stem.join("") + suffix) > 256) stem.pop();
      const name = stem.join("") + suffix;
      if (reserved.has(key(name)) || used.has(key(name))) continue;
      used.add(key(name));
      return name;
    }
  });
}

export function renameColumns(table, names) {
  const headers = names.map(name => name.trim());
  if (headers.some(name => !name) || new Set(headers.map(key)).size !== headers.length)
    throw Error("Give every column a different name.");
  validate({...table,headers});
  return {...table,headers};
}

function delimited(text, separator) {
  const lines = [];
  let row = [], cell = "", quoted = false, closed = false;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { i++; cell += '"'; }
      else if (c === '"') { quoted = false; closed = true; }
      else if (c === undefined) throw Error("Close the quoted field.");
      else cell += c;
    } else if (c === separator || c === "\n" || c === undefined) {
      row.push(cell);
      if (row.length > 13 || lines.length > 500) throw Error("Use at most 12 columns and 500 data rows.");
      if (c !== separator) { lines.push(row); row = []; }
      cell = "";
      closed = false;
    } else if (closed) throw Error("Unexpected text after a closing quote.");
    else if (!cell && c === '"') quoted = true;
    else cell += c;
  }
  return lines;
}

export function parse(text, source = "Pasted", separator) {
  if (!isText(text, 1024 * 1024) || !text.trim()) throw Error("Enter a list or import a file up to 1 MiB.");
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\n$/, "");
  if (separator === "list") {
    const rows = text.split("\n").map(value => [value]);
    return validate({headers:["Text"],rows,sources:rows.map(()=>source)});
  }
  if (separator === "json" || (!separator && text.trimStart().startsWith("{"))) {
    const data = JSON.parse(text);
    if (data?.format !== "rowfold.table/1" || !Array.isArray(data.rows) || data.rows.length > 500 ||
        !isText(data.domain, 256)) throw Error("Choose a Rowfold JSON file.");
    return browserTable({...data,sourceRefs:undefined});
  }
  const firstLine = text.split("\n",1)[0];
  if (!separator && !text.includes("\t") && firstLine.includes(",") && !measure(firstLine) &&
      !/^[+\-\p{Sc}]?\s*\d[\d,.]*\s*(?:[A-Za-z]+)?$/u.test(firstLine.trim())) {
    try {
      const sample = delimited(text,",");
      if (sample.length > 1 && sample[0].length > 1 && sample.every(row=>row.length === sample[0].length))
        separator = ",";
    } catch { /* Prose with incidental commas is still a valid list. */ }
  }
  const lines = separator || text.includes("\t") ? delimited(text, separator || "\t") : text.split("\n").map(line => [line]);
  const headers = lines[0].length > 1 ? lines.shift() : ["Text"];
  // Only the fully quoted Rowfold export carries a source label column.
  if (separator === "," && headers[0] === "Source" && headers.length > 1 && text.startsWith('"Source","')) {
    const sources = lines.map(row => row.shift());
    return validate({headers:headers.slice(1), rows:lines, sources});
  }
  return validate({ headers, rows: lines, sources: lines.map(() => source) });
}

// Only copy the public fields of a rule, never a per-row values array.
export function settings(input, width) {
  if (!Array.isArray(input?.rules) || input.rules.length > width) return;
  const rules = input.rules.map(r => {
    if (!Number.isInteger(r?.c) || r.c < 0 || r.c >= width || !isText(r.unit, 32) ||
        !Number.isInteger(r.weight) || r.weight < 0 || r.weight > 10 ||
        typeof r.lower !== "boolean" || !isText(r.limit, 32) || !/^(?:\d+(?:\.\d+)?)?$/.test(r.limit))
      throw Error("Check the supplied comparison settings.");
    const { c, unit, weight, lower, limit } = r;
    return { c, unit, weight, lower, limit, ...(typeof r.limitLower === "boolean" && r.limitLower !== lower && {limitLower:r.limitLower}) };
  });
  if (new Set(rules.map(r => r.c)).size !== rules.length) throw Error("Duplicate comparison rule.");
  return {enabled: input.enabled !== false, rules};
}

export function selectionTable({text,domain,url}) {
  let table;
  try {
    const rows = text.split(/\r?\n/).map(line => [line]);
    table = text.includes("\t") && rows.length > 1 ? parse(text, domain, "\t") :
      validate({headers:["Selection"], rows, sources:rows.map(()=>domain)});
  } catch {
    // Keep a long passage or incomplete table as a single verbatim selection.
    table = validate({headers:["Selection"], rows:[[text]], sources:[domain]});
  }
  const address = pageAddress(url,domain);
  if (!address) return table;
  return validate({...table,sourceRefs:table.rows.map(()=>({kind:"page",url:address}))});
}

export function browserTable(input) {
  if (Array.isArray(input.sourceRefs) && input.sourceRefs.some(r=>r?.kind==="page"))
    throw Error("Check the saved sources.");
  if (!Array.isArray(input.rows) || input.rows.length > 500) throw Error("Choose up to 500 rows.");
  const table = validate({headers:input.headers, rows:input.rows, sources:input.rows.map(()=>input.domain),sourceRefs:input.sourceRefs});
  if (input.comparison) table.comparison = settings(input.comparison, table.headers.length);
  return table;
}

export function merge(base, added) {
  return planAppend(base, added).table;
}

function alignRows(base, added) {
  const names = base.headers.map(key);
  const incoming = added.headers.map(key);
  const indexes = names.map(h => incoming.indexOf(h));
  if (new Set(names).size !== names.length || names.length !== incoming.length || indexes.includes(-1))
    throw Error("To append, use the same unique column names. The order may differ.");
  return added.rows.map(row => indexes.map(j => row[j]));
}

// Only suggest exact or unambiguous common names. The user reviews all mappings.
export function suggestColumn(header,columns) {
  const name = key(header);
  const exact = columns.map(key).indexOf(name);
  if (exact >= 0) return exact;
  const aliases = [
    ["title","name","book","book title","product","标题","名称","书名","商品名"],
    ["price","sale price","current price","价格","现价","售价","优惠价"],
    ["list price","original price","原价","标价"],
    ["rating","score","评分"],["distance","距离"],["author","作者"],
    ["link","url","链接","网址"],["publisher","出版社"],["edition","版本"]
  ];
  const group = aliases.find(names=>names.includes(name));
  if (!group) return -1;
  const results = columns.flatMap((column,i)=>group.includes(key(column)) ? [i] : []);
  return results.length === 1 ? results[0] : -1;
}

// A page can be a filtered view of the same public URL. Keep the opaque
// page and product identifiers independent of titles and displayed prices.
export function pageIdentity(table,i) {
  const ref = table.sourceRefs?.[i];
  if (ref?.kind === "page") return JSON.stringify([ref.url,"selection"]);
  return ref ? JSON.stringify([ref.url,ref.scope || ""]) : JSON.stringify([table.sources[i]]);
}
function offerIdentity(table,i) {
  return JSON.stringify([pageIdentity(table,i),table.sourceRefs?.[i]?.item || ""]);
}

// A product link can recur on several list pages. The page still matters
// for variants, so only a review may move an offer to another page.
function productKey(table,i) {
  const ref = table.sourceRefs?.[i];
  return ref?.scope && ref.item ? JSON.stringify([table.sources[i],ref.item]) : undefined;
}

function numericPageTurn(a,b) {
  if (a === b) return false;
  const withoutPage = href=>{
    const url = new URL(href);
    for (const key of ["page","p","start","offset"]) url.searchParams.delete(key);
    url.pathname = url.pathname.replace(/(\/page[-/]?)\d+(?=\.\w+$|\/?$)/i,"$1");
    return url.href;
  };
  return withoutPage(a) === withoutPage(b);
}

// A repeated capture of an existing page must go through review. This also
// covers a changed title or a missing column; the user can inspect the diff.
export function revisits(base,incoming) {
  const known = new Set(base.sourceRefs?.flatMap((r,i)=>r?.scope ? [pageIdentity(base,i)] : []));
  const products = new Set(base.rows.map((_,i)=>productKey(base,i)).filter(Boolean));
  return !!incoming.sourceRefs?.some((ref,i)=>ref?.scope &&
    (known.has(pageIdentity(incoming,i)) || products.has(productKey(incoming,i))));
}

export function mapColumns(headers, table, mapping) {
  const chosen = mapping.filter(c=>c !== null);
  if (mapping.length !== headers.length || !chosen.length ||
      new Set(chosen).size !== chosen.length ||
      chosen.some(c=>!Number.isInteger(c) || c < 0 || c >= table.headers.length))
    throw Error("Choose a different field for each column.");
  const rows = table.rows.map(row=>mapping.map(c=>c === null ? null : row[c]));
  if (rows.some(row=>row.every(v=>!v?.trim()))) throw Error("Each row needs at least one mapped value.");
  return validate({headers,rows,sources:table.sources,sourceRefs:table.sourceRefs});
}

const moneyUnit = unit => /^(?:\p{Sc}|USD|CNY|EUR|GBP|元)(?:\/|$)/u.test(unit);

// Old tables may contain several captures of one offer. Reconcile only
// proven page + item matches with identical non-price data and distinct
// capture times. Never discard variants that merely share a title.
export function repeatedPrices(base, incoming, batch, column = Math.max(0,suggestColumn("Title",base.headers))) {
  const groups = new Map();
  base.sourceRefs?.forEach((ref,i)=>{
    if (!ref?.scope || !ref.item) return;
    const id = JSON.stringify([offerIdentity(base,i),base.rows[i][column]?.trim()]);
    if (batch && !batch.has(id)) return;
    if (!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(i);
  });
  const aliases = new Map(), entries = [], extra = [];
  for (const [id,indices] of groups) {
    if (indices.length < 2) continue;
    const index = batch?.get(id);
    const captures = indices.map(i=>base.sourceRefs[i].captured);
    if (new Set(captures).size !== indices.length || (incoming && Math.max(...captures) > incoming.sourceRefs[index].captured)) continue;
    indices.sort((a,b)=>base.sourceRefs[a].captured-base.sourceRefs[b].captured);
    const last = indices.at(-1);
    const cols = base.headers.flatMap((_,c)=>indices.some(i=>base.rows[i][c] !== base.rows[last][c]) ? [c] : []);
    if (!cols.length || !cols.every(c=>{
      const unit = measure(base.rows[last][c])?.unit;
      return unit && moneyUnit(unit) && indices.every(i=>measure(base.rows[i][c])?.unit === unit);
    })) continue;
    for (const [n,i] of indices.entries()) {
      if (i !== last) aliases.set(i,last);
      if (!n) continue;
      for (const c of cols) {
        const before = base.rows[indices[n-1]][c], after = base.rows[i][c];
        if (measure(before).value !== measure(after).value)
          extra.push({i:last,c,at:base.sourceRefs[i].captured,before,after,manual:false});
      }
    }
    entries.push({index,source:base.sources[last],name:base.rows[last][column],
      prices:cols.map(c=>indices.map(i=>base.rows[i][c]).join(" → "))});
  }
  if (!aliases.size) return {base,entries};
  const keep = base.rows.flatMap((_,i)=>aliases.has(i) ? [] : [i]);
  const mapping = base.rows.map((_,i)=>keep.indexOf(aliases.get(i) ?? i));
  const take = values=>keep.map(i=>values[i]);
  const history = [...(base.history || []),...extra].sort((a,b)=>a.at-b.at)
    .slice(-120).map(entry=>({...entry,i:mapping[entry.i]}));
  return {entries,mapping,older:new Set(aliases.keys()),base:{headers:base.headers,rows:take(base.rows),
    sources:take(base.sources),sourceRefs:take(base.sourceRefs),history}};
}

// Keep a bounded, local history only for comparable currency amounts.
// Row indexes here always refer to storage order, never the visible sort.
export function priceHistory(base,rows,indices,manual = false,at = Date.now()) {
  const history = [...(base.history || [])];
  for (const i of indices) {
    if (!base.rows[i]) continue;
    rows[i].forEach((after,c)=>{
      const before = base.rows[i][c];
      if (before === after || !isText(before,128) || !isText(after,128)) return;
      const old = measure(before), next = measure(after);
      if (!old || !next || !moneyUnit(old.unit) ||
          old.unit !== next.unit || old.value === next.value) return;
      history.push({i,c,at,before,after,manual});
    });
  }
  return history.slice(-120);
}

export function planAppend(base, added, web = false) {
  const rows = alignRows(base, added);
  // Identical rows from two different pages can be two distinct offers.
  const id = (table,i,row) => JSON.stringify([offerIdentity(table,i), row]);
  const offsets = new Map(base.rows.map((row,i)=>[id(base,i,row),i]));
  const unique = [], refs = base.rows.map((_,i)=>base.sourceRefs?.[i] ?? null);
  const positions = rows.map((row,i)=>{
    const key = id(added,i,row);
    // Identical visible values are not evidence of duplicate products.
    // On the web only collapse a verified product already in the base.
    if (offsets.has(key) && (!web || (added.sourceRefs?.[i]?.item && offsets.get(key) < base.rows.length)))
      return offsets.get(key);
    offsets.set(key,refs.length);
    unique.push(i);
    refs.push(added.sourceRefs?.[i] ?? null);
    return refs.length - 1;
  });
  const table = validate({ headers:base.headers,rows:[...base.rows,...unique.map(i=>rows[i])],
    sources:[...base.sources,...unique.map(i=>added.sources[i])],sourceRefs:refs,history:base.history });
  return {table, unique, positions};
}

// extend() returns the whole reviewed list with fresh anchors. Compare the
// raw prefix as well for extensions predating capture metadata. Only the
// suffix is new, even if values in it repeat earlier rows.
export function extensionRows(previous, pick) {
  const n = previous?.rows.length;
  const meta = pick.capture;
  if (!n || pick.rows.length <= n || previous.domain !== pick.domain ||
      (meta && (meta.kind !== "extend" || meta.previousId !== previous.id || meta.retainedRows !== n)) ||
      JSON.stringify(previous.headers) !== JSON.stringify(pick.headers) ||
      previous.rows.some((row,i)=>JSON.stringify(row) !== JSON.stringify(pick.rows[i])))
    throw Error("The original list changed. Pick it again to review the differences.");
  return browserTable({...pick,rows:pick.rows.slice(n),sourceRefs:pick.sourceRefs?.slice(n)});
}

// Index by a user-chosen key within each source. Preserve original row
// positions so stars and rule settings remain valid after a refresh.
export function planUpdate(base, incoming, column, choices = new Map()) {
  if (!Number.isInteger(column) || column < 0 || column >= base.headers.length)
    throw Error("Choose a matching column.");
  const incomingRows = alignRows(base, incoming);
  const scope = new Set(incomingRows.map((_,i)=>pageIdentity(incoming,i)));
  const linked = incoming.sourceRefs?.every(ref=>ref?.scope);
  function keyed(rows,table) {
    const map = new Map();
    rows.forEach((row,i)=>{
      if (!scope.has(pageIdentity(table,i))) return;
      const value = row[column]?.trim();
      if (!linked && !value) throw Error("Some rows have no key. Choose a complete column.");
      const id = JSON.stringify([offerIdentity(table,i),value]);
      if (!map.has(id)) map.set(id,[]);
      else if (!linked) throw Error("Duplicate key in this source. Choose a unique column.");
      map.get(id).push(i);
    });
    return map;
  }
  const batch = keyed(incomingRows,incoming);
  const singles = new Map([...batch].filter(([,indices])=>indices.length === 1).map(([id,[j]])=>[id,j]));
  const repair = repeatedPrices(base,incoming,singles,column);
  base = repair.base;
  const original = keyed(base.rows,base);
  const products = new Map();
  base.rows.forEach((_,i)=>{
    const product = productKey(base,i);
    if (!product) return;
    if (!products.has(product)) products.set(product,[]);
    products.get(product).push(i);
  });
  const rows = base.rows.slice(), sources = base.sources.slice();
  const sourceRefs = base.rows.map((_,i)=>base.sourceRefs?.[i] ?? null);
  const changed = [], added = [], missing = [], positions = Array(incomingRows.length).fill(null);
  const conflicts = [], matched = new Set();
  let unknown = 0, skipped = 0, moved = 0;
  // Give unambiguous matches priority over optional reassignment. One saved
  // row can receive at most one update, independent of incoming row order.
  const plans = incomingRows.map((row,j)=>{
    const value = row[column]?.trim();
    const key = JSON.stringify([offerIdentity(incoming,j),value]);
    const exact = original.get(key) || [];
    if (value && exact.length === 1 && singles.has(key)) {
      matched.add(exact[0]);
      return {target:exact[0]};
    }
    const product = productKey(incoming,j);
    const candidates = exact.length ? exact : products.get(product) || [];
    if (!candidates.length && value && singles.has(key)) return {target:"add"};
    const otherPage = candidates.length === 1 && pageIdentity(base,candidates[0]) !== pageIdentity(incoming,j);
    const index = candidates[0];
    const pageTurn = otherPage && value && product && singles.has(key) &&
      base.rows[index][column]?.trim() === value &&
      numericPageTurn(base.sourceRefs[index].url,incoming.sourceRefs[j].url) &&
      base.rows[index].every((cell,c)=>cell === row[c] || row[c] === null ||
        (moneyUnit(measure(cell)?.unit) && measure(cell).unit === measure(row[c])?.unit));
    return {candidates,pageTurn,otherPage};
  });
  for (const [j,plan] of plans.entries()) {
    const row = incomingRows[j];
    const name = row[column] || row.find(Boolean);
    const item = {name,source:incoming.sources[j],index:j};
    let i = plan.target;
    if (plan.candidates) {
      const candidates = plan.candidates.map(index=>({
        index,values:base.rows[index],url:base.sourceRefs?.[index]?.url,
        available:!matched.has(index) && base.sourceRefs[index].captured <= incoming.sourceRefs[j].captured
      }));
      const preferred = plan.pageTurn ? candidates[0].index : "skip";
      const choice = choices.get(j) ?? preferred;
      i = choice === "add" || candidates.some(c=>c.index === choice && c.available) ? choice : "skip";
      conflicts.push({...item,candidates,choice:i,otherPage:plan.otherPage,values:row});
      if (i === "skip") { skipped++; continue; }
      if (i !== "add") matched.add(i);
    }
    if (i === "add") {
      positions[j] = rows.length;
      added.push(item);
      rows.push(row);
      sources.push(incoming.sources[j]);
      sourceRefs.push(incoming.sourceRefs?.[j] ?? null);
      continue;
    }
    positions[j] = i;
    const fields = [];
    rows[i] = row.map((value,c) => {
      const old = base.rows[i][c];
      if (value === null) {
        if (old !== null) unknown++;
        return old;
      }
      if (old !== value) fields.push({column:c, old, value});
      return value;
    });
    const relocated = pageIdentity(base,i) !== pageIdentity(incoming,j);
    if (relocated) moved++;
    if (incoming.sourceRefs?.[j] && (fields.length || relocated || !sourceRefs[i])) sourceRefs[i] = incoming.sourceRefs[j];
    if (fields.length || relocated) changed.push({...item,fields});
  }
  const domains = new Set(incoming.sources);
  base.rows.forEach((row,i)=>{
    if (domains.has(base.sources[i]) && !matched.has(i))
      missing.push({name:row[column],source:base.sources[i]});
  });
  const history = priceHistory(base,rows,positions.filter(i=>i!==null));
  return {table:validate({headers:base.headers,rows,sources,sourceRefs,history}), positions, changed, added, missing,
    recovered:repair.entries, rowMap:repair.mapping, conflicts, skipped, moved, unknown,
    unchanged:incomingRows.length - changed.length - added.length - skipped};
}

export function csv(table, indices) {
  function cell(value) {
    let s = (value ?? "").replace(/\r\n?/g, "\n");
    if (/^[\s\uFEFF]*[=+@＝＋－＠-]/u.test(s) && !/^-\d+(?:[.,]\d+)?$/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return [["Source", ...table.headers], ...indices.map(i => [table.sources[i], ...table.rows[i]])]
    .map(row => row.map(cell).join(",")).join("\r\n");
}

// Cove shows the exact shared text before attaching it. Quote individual
// cells so embedded tabs, line breaks and nulls round-trip without hiding data.
function recordText(table, i, state, comparison, result) {
  const zh = state?.language === "zh-CN";
  const lines = table.headers.map((header,c)=>{
    const rule = comparison?.rules.find(r=>r.c === c);
    const parts = [JSON.stringify(header), JSON.stringify(table.rows[i][c])];
    if (rule) {
      parts.push((rule.lower ? "↓ " : "↑ ") + rule.weight + "/10");
      if (rule.unit || rule.limit) parts.push(JSON.stringify(rule.unit));
      if (rule.limit) parts.push(((rule.limitLower ?? rule.lower) ? "≤ " : "≥ ") + rule.limit);
    }
    return parts.join("\t");
  });
  lines.push((zh ? "来源" : "Source") + "\t" + JSON.stringify(table.sources[i]));
  if (comparison) {
    const mode = zh ? (comparison.enabled ? "比较开启" : "比较关闭") :
      (comparison.enabled ? "Compare on" : "Compare off");
    const parts = [mode];
    if (result?.place != null) parts.push("#" + result.place);
    if (result?.score != null) parts.push(result.score + "/100");
    if (state.stars?.includes(i)) parts.push("★");
    lines.push(parts.join("\t"));
  }
  return lines.join("\n");
}

export function readRecord({content}) {
  // Existing saved answers carry the original JSON object.
  if (content.trimStart().startsWith("{")) return JSON.parse(content);
  const headers = [], values = [], rules = [];
  const record = {headers,values};
  for (const line of content.split("\n")) {
    const [name,value,direction,unit,cutoff] = line.split("\t");
    if (name === "Source" || name === "来源") {
      record.source = JSON.parse(value);
      if (name === "来源") record.language = "zh-CN";
    } else if (["Compare on","Compare off","比较开启","比较关闭"].includes(name)) {
      record.comparison = {enabled:name === "Compare on" || name === "比较开启",rules};
      record.starred = line.endsWith("★");
      const rank = line.match(/#(\d+)/), score = line.match(/(\d+)\/100/);
      record.result = {place:rank ? Number(rank[1]) : undefined,score:score ? Number(score[1]) : undefined};
    } else {
      if (direction) {
        const match = direction.match(/^([↓↑]) (\d+)\/10$/);
        if (!match) throw Error("Check the supplied comparison settings.");
        rules.push({c:headers.length, unit:unit ? JSON.parse(unit) : "", weight:Number(match[2]),
          lower:match[1] === "↓", limit:cutoff ? cutoff.slice(2) : "",
          ...(cutoff && {limitLower:cutoff.startsWith("≤")})});
      }
      headers.push(JSON.parse(name));
      values.push(JSON.parse(value));
    }
  }
  return record;
}

export function snapshot(items) {
  if (!Array.isArray(items) || !items.length) throw Error("No rows were shared.");
  const records = items.map(readRecord);
  const headers = records[0].headers;
  if (records.some(record => JSON.stringify(record.headers) !== JSON.stringify(headers)))
    throw Error("These rows have different columns.");
  return validate({ headers, rows: records.map(r => r.values), sources: records.map(r => r.source) });
}

export function sharedState(items) {
  const records = items.map(readRecord);
  const first = records[0]?.comparison;
  if (!first) return {};
  if (records.some(r => JSON.stringify(r.comparison) !== JSON.stringify(first)))
    throw Error("These comparisons have different rules.");
  const state = settings(first, records[0].headers.length);
  if (!state) throw Error("Check the supplied comparison settings.");
  const baseline = records.map(r => r.result);
  if (baseline.every(x => x && (x.score == null || (Number.isInteger(x.score) && x.score >= 0 && x.score <= 100)) &&
      (x.place == null || (Number.isInteger(x.place) && x.place >= 1 && x.place <= 500))))
    state.baseline = baseline.map(({score, place}) => ({score, place}));
  state.stars = records.flatMap((r,i) => r.starred ? [i] : []);
  return state;
}

export function reference(table, indices, state, ranking) {
  if (!Array.isArray(indices) || indices.some(i => !Number.isInteger(i) || i < 0 || i >= table.rows.length))
    throw Error("Choose an existing row.");
  const comparison = settings(state, table.headers.length);
  const items = indices.map(i => {
    const result = ranking?.find(r=>r.i === i);
    const values = table.rows[i].slice(1,4).filter(Boolean).join(" · ").slice(0,120);
    const points = result?.score == null ? "" : "#" + result.place + " · " + result.score + "/100";
    return {
    label: table.rows[i].find(s=>s?.trim())?.trim().slice(0, 96) || "Row " + (i + 1),
    detail: [[points,values].filter(Boolean).join(" · "),table.sources[i] || "Imported"].filter(Boolean).join("\n"),
    content: recordText(table,i,state,comparison,result),
    };
  });
  if (!items.length || items.length > 100 || bytes(JSON.stringify({ items })) > 60 * 1024)
    throw Error("Star a smaller set of rows and review again.");
  return { items };
}
