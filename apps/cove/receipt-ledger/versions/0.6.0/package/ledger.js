export const fields = ["merchant", "date", "currency", "amount", "category", "notes"];

export function receipt(input) {
  const data = Object.fromEntries(fields.map(key => [key, typeof input[key] === "string" ? input[key].trim() : ""]));
  if (!data.merchant || data.merchant.length > 120) throw Error("Enter a merchant name up to 120 characters.");
  const date = new Date(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== data.date)
    throw Error("Choose a valid receipt date.");
  if (!/^[A-Za-z]{3}$/.test(data.currency)) throw Error("Enter a three-letter currency code.");
  data.currency = data.currency.toUpperCase();
  if (!/^-?(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/.test(data.amount))
    throw Error("Use a decimal point, up to three decimal places and a minus sign for refunds.");
  if (data.category.length > 70 || data.notes.length > 600) throw Error("Shorten the category or notes.");
  return data;
}

export function reference(data) {
  return [
    data.merchant + " · " + data.date,
    "Amount: " + data.amount + " " + data.currency,
    data.category && "Category: " + data.category,
    data.notes && "Notes: " + data.notes,
  ].filter(Boolean).join("\n");
}

function csvRow(data) {
  return fields.map(key => {
    const text = data[key];
    const guard = key !== "amount" && /^\s*[=+@-]/.test(text) ? "'" : "";
    return '"' + guard + text.replaceAll('"', '""') + '"';
  }).join(",");
}

// Dates are stored as ISO strings. Use bound values and a literal search so
// punctuation in merchant names (including % and _) cannot broaden a search.
function filter({ month, search }) {
  const terms = [], params = [];
  if (month) {
    terms.push("substr(json_extract(body,'$.date'),1,7) = ?");
    params.push(month);
  }
  if (search) {
    terms.push("instr(lower(json_extract(body,'$.merchant') || char(10) || json_extract(body,'$.category') || char(10) || json_extract(body,'$.notes')), lower(?)) > 0");
    params.push(search);
  }
  return { where: terms.length ? " WHERE " + terms.join(" AND ") : "", params };
}

// Integer thousandths preserve every supported decimal place, including
// negative sub-unit refunds. Return text to avoid a JSON number round-trip.
export function paymentRows(filters) {
  const { where, params } = filter(filters);
  const query = `SELECT currency, period, label,
    CAST(replace(substr(amount || '000', 1, instr(amount, '.') + 3), '.', '') AS INTEGER) AS units
    FROM (SELECT json_extract(body,'$.currency') AS currency, substr(json_extract(body,'$.date'),1,7) AS period,
      coalesce(nullif(trim(json_extract(body,'$.category')),''),'Uncategorized') AS label,
      CASE WHEN instr(json_extract(body,'$.amount'),'.') = 0
      THEN json_extract(body,'$.amount') || '.' ELSE json_extract(body,'$.amount') END AS amount
      FROM entries${where})`;
  return {query,params};
}

export async function totals(sql, filters) {
  const {query, params} = paymentRows(filters);
  return sql.query(`SELECT currency, count(*) AS n, CAST(sum(units) AS TEXT) AS units
    FROM (${query}) GROUP BY currency ORDER BY n DESC, currency`, params);
}

export function displayTotal(units) {
  const n = BigInt(units);
  const digits = (n < 0 ? -n : n).toString().padStart(4, "0");
  return (n < 0 ? "-" : "") + digits.slice(0, -3).replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    "." + digits.slice(-3).replace(/0$/, "");
}

// Even escaped notes at their length limit fit the 256 KiB result budget.
export async function receipts(sql, filters, offset, count = 12) {
  const { where, params } = filter(filters);
  const rows = await sql.query(`SELECT id, body, revision, (source_text IS NOT NULL OR source_page IS NOT NULL OR photo_id IS NOT NULL) AS proof FROM entries${where}
    ORDER BY ${filters.recent ? "" : "json_extract(body,'$.date') DESC, "}saved_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, count, offset]);
  return rows.map(row => ({...row, body: JSON.parse(row.body)}));
}

export async function exportCSV(sql, filters, trackChanges = true) {
  const version = trackChanges ? await sql.dataVersion() : undefined;
  const lines = [fields.join(",")];
  const encoder = new TextEncoder();
  let size = lines[0].length + 2;
  for (let offset = 0; ; offset += 32) {
    const rows = await receipts(sql, filters, offset, 32);
    for (const row of rows) {
      const line = csvRow(receipt(row.body));
      size += encoder.encode(line).length + 2;
      if (size > 1024 * 1024) throw Error("This CSV exceeds 1 MiB. Filter by month or merchant first.");
      lines.push(line);
    }
    if (rows.length < 32) break;
  }
  if (lines.length === 1) throw Error("No matching receipts to export.");
  if (version !== undefined && version !== await sql.dataVersion())
    throw Error("The ledger changed during export. Refresh and try again.");
  return lines.join("\r\n") + "\r\n";
}

export async function store(sql, data, current, allowDuplicate = false, proof = {}) {
  const now = new Date().toISOString();
  const payload = JSON.stringify(data);
  const title = data.merchant + " · " + data.date;
  const excerpt = reference(data);
  if (!current) {
    // The guard and write are a single statement, even across two workspaces.
    const id = proof.webId || crypto.randomUUID();
    const check = allowDuplicate ? "" : " WHERE NOT EXISTS (SELECT 1 FROM entries WHERE body = ?)";
    const params = [id, title, payload, excerpt, now, proof.source_text ?? null, proof.photo_id ?? null, proof.source_page ?? null];
    if (!allowDuplicate) params.push(payload);
    const result = await sql.execute(
      "INSERT INTO entries (id, title, body, excerpt, saved_at, revision, source_text, photo_id, source_page) SELECT ?, ?, ?, ?, ?, 1, ?, ?, ?" + check, params);
    return result.changes === 1 ? { id, revision: 1 } : null;
  }
  const result = await sql.execute(
    "UPDATE entries SET title = ?, body = ?, excerpt = ?, saved_at = ?, source_text = ?, photo_id = ?, source_page = ?, revision = revision + 1 WHERE id = ? AND revision = ?",
    [title, payload, excerpt, now, proof.source_text ?? null, proof.photo_id ?? null, proof.source_page ?? null, current.id, current.revision]);
  if (result.changes !== 1) throw Error("This entry changed in another window. Reopen it before saving.");
  return { id: current.id, revision: current.revision + 1 };
}

// Count receipts, not money. This distribution can include multiple currencies
// and refunds without implying an exchange rate. Group the tail into one slice.
export async function categories(sql, filters) {
  const {where, params} = filter(filters);
  return sql.query(
    "SELECT coalesce(nullif(trim(json_extract(body,'$.category')),''),'Uncategorized') AS label, count(*) AS n " +
    "FROM entries" + where + " GROUP BY label COLLATE NOCASE ORDER BY n DESC, label COLLATE NOCASE LIMIT 5", params);
}
