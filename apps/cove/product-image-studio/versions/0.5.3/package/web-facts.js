export const selectionType = "cove.browser-selection/1";
export const tableType = "cove.browser-table/1";

export const practice = {
  format: tableType, domain: "studio.example",
  headers: ["SKU", "Product", "Volume", "Packaging"],
  rows: [
    ["CDR-S", "CALA Cedar Bath Oil", "100 ml", "Amber bottle, black cap and cream label"],
    ["CDR-L", "CALA Cedar Bath Oil", "200 ml", "Amber bottle, black cap and cream label"],
  ],
};

const nameColumn = /^(?:name|product|product name|item|item name|title|listing title|\u5546\u54c1\u540d\u79f0|\u54c1\u540d|\u4ea7\u54c1\u540d\u79f0)$/iu;
const invalid = "Choose product text or up to 500 rows with 1 to 12 columns in Ask Cove.";

export function validateCapture(input) {
  if (typeof input?.domain !== "string" || !input.domain || input.domain.length > 256 || /[\s/\\?#@]/.test(input.domain))
    throw Error(invalid);
  if (input.format === selectionType && typeof input.text === "string" && input.text.trim() && input.text.length <= 12000)
    return;
  const { rows, headers } = input;
  if (input.format !== tableType || !Array.isArray(headers) || !headers.length || headers.length > 12 ||
      !headers.every(h => typeof h === "string" && h.trim() && h.length <= 256) ||
      !Array.isArray(rows) || !rows.length || rows.length > 500 ||
      !rows.every(row => Array.isArray(row) && row.length === headers.length &&
        row.every(v => v === null || typeof v === "string" && v.length <= 48000))) throw Error(invalid);
}

// Keep the reviewed page path on this Mac only. Never store browser session
// handles or include source addresses in listing prompts, exports or Chat.
export function sourceLabel(domain, address) {
  if (typeof address === "string" && address.length <= 8192 && /^https?:\/\//i.test(address) && !/[\x00-\x20\\]/.test(address)) {
    try {
      const url = new URL(address);
      if (!url.username && !url.password && url.hostname === domain) return url.origin + url.pathname;
    } catch { /* Use the domain alone if no reviewed address can be retained. */ }
  }
  return domain;
}

export function details(input, selected) {
  if (input.format === selectionType) {
    const text = input.text.trim();
    const first = text.split(/\r?\n/, 1)[0].trim();
    const name = /^[^:|\t\uFF1A]{1,120}$/u.test(first) && first !== text ? first : "";
    return { text, name, source: sourceLabel(input.domain, input.url) };
  }
  const { headers, rows, domain, sourceRefs } = input;
  const all = selected === "all";
  const index = Number(selected);
  const chosen = all ? rows : [rows[index]];
  const title = headers.findIndex(h => nameColumn.test(h.trim()));
  const names = new Set(chosen.map(row => row[title]?.trim()));
  const name = names.size === 1 ? chosen[0][title]?.trim() || "" : "";
  const text = chosen.map(row => row.map((cell, c) => cell?.trim() ?
    headers[c].trim() + ": " + cell.trim() : "").filter(Boolean).join(all ? " · " : "\n")).filter(Boolean).join("\n");
  const links = new Set(chosen.map((_, i) => sourceLabel(domain, sourceRefs?.[all ? i : index]?.url)));
  return { text, name: name.length <= 120 ? name : "", source: links.size === 1 ? [...links][0] : domain };
}

export function combineFacts(current, incoming, append) {
  const text = incoming.trim();
  if (!text) throw Error("Enter the product details you want to keep.");
  if (append && ("\n" + current.trim() + "\n").includes("\n" + text + "\n")) throw Error("These details are already in your facts.");
  const result = append && current.trim() ? current.trim() + "\n" + text : text;
  if (result.length > 3600) throw Error("Shorten the details by " + (result.length - 3600) + " characters before adding them.");
  return result;
}
