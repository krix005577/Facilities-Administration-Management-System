// Mirrors legacy window.exportTableAsExcel/printTable, just taking the
// <table> element directly (via a ref) instead of looking it up by id.
// The XLSX global comes from the CDN script tag in index.html — same
// source the legacy script relies on, so no new dependency is needed.

export function exportTableAsExcel(table, filename) {
  if (!table || typeof window === "undefined" || typeof window.XLSX === "undefined") {
    alert("Excel export is unavailable right now — please try again.");
    return;
  }
  const wb = window.XLSX.utils.table_to_book(table);
  window.XLSX.writeFile(wb, filename + ".xlsx");
}

export function printTable(table, title) {
  if (!table) return;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`<html><head><title>${title}</title><style>
    body { font-family: sans-serif; padding: 24px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ccc; padding: 8px 12px; text-align: left; font-size: 13px; }
    th { background: #f1f3f9; }
  </style></head><body><h2>${title}</h2>${table.outerHTML}</body></html>`);
  w.document.close();
  w.print();
}
