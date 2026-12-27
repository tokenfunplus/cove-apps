// Each payment uses the same integer thousandths as the ledger totals.
import { paymentRows, displayTotal } from "./ledger.js";
import { element } from "./kit.js";

export async function spending(sql, filters, currency) {
  const {query, params} = paymentRows(filters);
  const source = " FROM (" + query + ") WHERE currency = ?";
  const args = [...params, currency];
  const [summary] = await sql.query("SELECT CAST(sum(max(units,0)) AS TEXT) AS paid, " +
    "CAST(sum(max(-units,0)) AS TEXT) AS returned" + source, args);
  const categories = await sql.query("SELECT label, CAST(sum(units) AS TEXT) AS units" + source +
    " AND units > 0 GROUP BY label COLLATE NOCASE ORDER BY sum(units) DESC, label COLLATE NOCASE LIMIT 5", args);
  const months = await sql.query("SELECT period, CAST(sum(max(units,0)) AS TEXT) AS paid, " +
    "CAST(sum(max(-units,0)) AS TEXT) AS returned" + source + " GROUP BY period ORDER BY period DESC LIMIT 6", args);
  return {summary, categories, months};
}

export function drawHistory(months, currency) {
  const rows = document.getElementById("history");
  rows.replaceChildren();
  const maximum = Math.max(1,...months.flatMap(m => [Number(m.paid), Number(m.returned)]));
  const format = new Intl.DateTimeFormat("en",{month:"short",year:"numeric"});
  for (const {period, paid, returned} of months) {
    const row = element("div","","period");
    const date = element("span",format.format(new Date(period + "-01T12:00:00")));
    const graph = element("div");
    graph.setAttribute("aria-hidden","true");
    for (const value of [paid,returned]) {
      const bar = element("i");
      bar.style.width = (100 * Number(value) / maximum) + "%";
      graph.append(bar);
    }
    row.append(date, graph, element("b", displayTotal(paid)), element("b",displayTotal(returned)));
    rows.append(row);
  }
  document.getElementById("period-currency").textContent = currency;
}

// Warn about similar purchases without merging separate transactions.
export async function possibleDuplicate(sql, data) {
  const fold = name => name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
  const key = fold(data.merchant);
  const rows = await sql.query("SELECT json_extract(body,'$.merchant') AS merchant, body = ? AS identical FROM entries " +
    "WHERE json_extract(body,'$.date') = ? AND json_extract(body,'$.currency') = ? " +
    "AND CAST(json_extract(body,'$.amount') AS REAL) = CAST(? AS REAL) ORDER BY identical DESC, saved_at DESC LIMIT 60",
    [JSON.stringify(data), data.date, data.currency, data.amount]);
  return rows.find(row => row.identical || (key && fold(row.merchant) === key));
}
