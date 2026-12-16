const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
export const toCsv = (rows) => rows.map((r) => r.map(q).join(",")).join("\n");
export function downloadBlob(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// PDF: opens a print-ready report; choose "Save as PDF" in the print dialog.
export function printReport(title, rows, tips) {
  const w = window.open("", "_blank");
  if (!w) throw new Error("Pop-up blocked. Allow pop-ups for this site and try again.");
  w.document.write(`<!doctype html><title>${esc(title)}</title><style>body{font:14px Georgia,serif;margin:32px;color:#14213a}h1{color:#0b1f3a}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;text-align:left}</style>
<h1>${esc(title)}</h1><table>${rows.map((r, i) => `<tr>${r.map((c) => `<${i ? "td" : "th"}>${esc(c)}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</table>
<h3>Notes</h3><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`);
  w.document.close(); w.focus(); w.print();
}
