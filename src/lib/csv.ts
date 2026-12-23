/** Quotes every cell and defuses spreadsheet formulas, since leads contain text typed by strangers. */
export const csvCell = (value: unknown) => {
  let s = value == null ? "" : Array.isArray(value) ? value.join("; ") : String(value);
  if (/^[\s]*[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
export const toCsv = (header: string[], rows: unknown[][]) =>
  "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
