import {clean} from "./kit.js";

function fromTable(input) {
  const {headers,rows}=input;
  if (!Array.isArray(headers) || !headers.length || headers.length>12 ||
      !headers.every(h=>typeof h==="string") || !Array.isArray(rows) || rows.length>500) return "";
  const column=headers.findIndex(h=>/^(品名|持ち物|装備|名前|물건|이름|물품|품명|준비물|장비|item|gear|product|object|name|equipment|description|\u7269\u54c1|\u540d\u79f0|\u88c5\u5907)/i.test(h.trim()));
  const qty=headers.findIndex(h=>/^(個数|数|数量|수량|개수|quantity|qty|units|count|amount|\u6570\u91cf)/i.test(h.trim()));
  return rows.map(row=>{
    if (!Array.isArray(row) || row.length!==headers.length) return "";
    const name=clean(row[column<0?0:column]);
    const amount=clean(row[qty]);
    if (!name || amount==="0") return "";
    return "- "+(/^[1-9]\d?$/.test(amount) ? amount+" × " : "")+name;
  }).filter(Boolean).join("\n");
}

export function readWeb(input) {
  const table=input?.format==="cove.browser-table/1";
  if (!table && input?.format!=="cove.browser-selection/1") return null;
  if (typeof input.id!=="string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.id)) return null;
  const text=table ? fromTable(input) : input.text;
  if (typeof text!=="string" || !text.trim() || (!table && text.length>12000)) return null;
  return {id:input.id,domain:clean(input.domain).slice(0,120),table,text:text.slice(0,12000),
    truncated:text.length>12000,method:table?"acceptBrowserTable":"acceptBrowserSelection"};
}

// Deliveries are serialized by UUID. A failed acknowledgment never repeats the write.
export function webInbox(host,store,ready,notify) {
  const waiting=new Map(), busy=new Set(), acked=new Set(), retry=new Set();
  async function acknowledge(entry) {
    const {id,method}=entry;
    if (busy.has(id)) return;
    busy.add(id);
    try {
      if (!host.supports?.("ui."+method)) throw Error();
      if (!(await host.ui[method](id))?.ok) throw Error();
      acked.add(id);
      retry.delete(id);
      waiting.delete(id);
    } catch {
      retry.add(id);
      waiting.set(id,entry);
      notify("Handled locally. Retry the browser receipt.");
    } finally {
      busy.delete(id);
      ready();
    }
  }
  async function receive(ctx) {
    if (ctx.surface!=="panel") return;
    for(const input of [ctx.browserSelection,ctx.browserTable]) {
      if (!input) continue;
      const entry=readWeb(input);
      if (!entry || !host.supports?.("ui."+entry.method)) continue;
      const id=entry.id;
      if (waiting.has(id) || busy.has(id) || acked.has(id)) continue;
      busy.add(id);
      try {
        const handled=await store.decision(id);
        busy.delete(id);
        if (handled) await acknowledge(entry);
        else {
          waiting.set(id,entry);
          ready(true);
        }
      } catch {
        busy.delete(id);
        notify("Could not check the delivery. Retry in Ask Cove.");
      }
    }
  }
  return {
    receive,
    next:()=>waiting.values().next().value,
    needsReceipt:entry=>retry.has(entry.id),
    acknowledge
  };
}
