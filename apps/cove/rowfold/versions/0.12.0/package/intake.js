import { measure } from "./metrics.js";
import { bytes, validate } from "./table.js";

// Splitting on an unescaped pipe keeps escaped prices, punctuation and blank
// values in their original columns. Never render the source as HTML.
function cells(line) {
  const parts = [];
  let value = "";
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "\\" && ["|", "\\"].includes(line[i + 1])) value += line[++i];
    else if (ch === "|") {
      if (i) parts.push(value.trim());
      value = "";
    } else value += ch;
  }
  if (value || !line.endsWith("|")) parts.push(value.trim());
  return parts;
}

// An answer can contain more than one table interleaved with prose. Keep
// candidate bounds so the original text stays editable until the user commits.
export function markdownTables(text) {
  if (!text.includes("|")) return [];
  if (bytes(text) > 1024 * 1024) throw Error("Enter a list or import a file up to 1 MiB.");
  const lines = text.split(/\r\n?|\n/).map(line => line.trim());
  const found = [];
  for (let i = 1; i < lines.length - 1; i++) {
    if (!lines[i].includes("|") || !/^[:|\s-]+$/.test(lines[i])) continue;
    const rule = cells(lines[i]);
    if (rule.length < 2 || !rule.every(v => /^:?-+:?$/.test(v))) continue;
    const headers = cells(lines[i - 1]);
    if (headers.length !== rule.length) continue;
    let end = i + 1;
    while (end < lines.length && lines[end].includes("|")) end++;
    if (end === i + 1) continue;
    if (headers.length > 12 || end - i - 1 > 500) throw Error("Use at most 12 columns and 500 data rows.");
    const rows = lines.slice(i + 1, end).map(cells);
    found.push({ headers, rows });
    i = end;
  }
  return found;
}

export function markdownTable({ headers, rows }, source) {
  if (rows.some(row => row.length !== headers.length))
    throw Error("Check the number of cells in each Markdown row.");
  return validate({ headers, rows, sources: rows.map(() => source) });
}

export function scanGrid(cells) {
  if (!Array.isArray(cells) || !cells.length || cells.length > 501 * 12)
    throw Error("Choose a single table with up to 12 columns and 500 data rows.");
  const grid = [];
  let width = 0;
  for (const cell of cells) {
    const { row, column, rowSpan, columnSpan, text } = cell ?? {};
    if (![row, column, rowSpan, columnSpan].every(Number.isInteger) ||
        row < 0 || column < 0 || rowSpan < 1 || columnSpan < 1 ||
        row + rowSpan > 501 || column + columnSpan > 12 || typeof text !== "string")
      throw Error("Choose a single table with up to 12 columns and 500 data rows.");
    width = Math.max(width, column + columnSpan);
    for (let r = row; r < row + rowSpan; r++) {
      grid[r] ??= [];
      for (let c = column; c < column + columnSpan; c++) {
        if (c in grid[r]) throw Error("Some cells overlap. Try another scan or paste the table.");
        // A merged value is not evidence for the other rows or columns.
        grid[r][c] = r === row && c === column ? text.trim() || null : null;
      }
    }
  }
  if (!grid.some(row => row.some(Boolean)))
    throw Error("No text found. Enable text recognition in Cove and scan again.");
  return Array.from({ length: grid.length }, (_, r) =>
    Array.from({ length: width }, (_, c) => grid[r]?.[c] ?? null));
}

export function scannedTable(grid, useHeader) {
  const headers = grid[0].map((cell, i) => (useHeader && cell) || "Column " + (i + 1));
  const rows = useHeader ? grid.slice(1) : grid;
  return validate({ headers, rows, sources: rows.map(() => "Scan") });
}

// Text recognition returns lines without geometry. Let the user choose the
// width and preserve blank lines as missing cells, including between rows.
export function textGrid(text, width) {
  if (!Number.isInteger(width) || width < 1 || width > 12) throw Error("Choose 1–12 columns.");
  if (typeof text !== "string" || !text.trim()) throw Error("No text found. Choose another scan.");
  const cells = text.replace(/\r\n?/g,"\n").split("\n").map(s => s.trim() || null);
  if (cells.length % width) throw Error("The last row is incomplete. Check the columns or insert a blank line for each missing cell.");
  if (cells.length > 501 * width) throw Error("Use at most 500 data rows. Try splitting this scan.");
  return Array.from({length:cells.length / width}, (_,i) => cells.slice(i * width, (i+1) * width));
}

// OCR sometimes emits the cells on one line in the wrong order. Only suggest
// a permutation when a majority agrees and every unit has exactly one match.
export function alignment(rows) {
  const changed = new Set();
  const order = rows.map(row => row.map(cell => cell ? measure(cell)?.unit ?? "text" : null));
  const counts = new Map();
  for (const units of order) {
    if (units.includes(null) || new Set(units).size !== units.length) continue;
    const key = JSON.stringify(units);
    counts.set(key,(counts.get(key) ?? 0) + 1);
  }
  const match = [...counts].find(([,n]) => n >= 2 && n > rows.length / 2);
  if (!match) return {rows,changed};
  const pattern = JSON.parse(match[0]);
  const aligned = rows.map((row,i) => {
    const positions = pattern.map(unit => order[i].indexOf(unit));
    if (positions.includes(-1) || positions.every((pos,j) => j === pos)) return row;
    changed.add(i);
    return positions.map(pos => row[pos]);
  });
  return {rows:aligned,changed};
}
