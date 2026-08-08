export function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export function formatDisplayDate(isoDate) {
  if (!isoDate || isoDate === "—") return "—";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Shared by all 5 Reports tabs (Visitor, Contract, Legal, Document,
// Facility) — mirrors legacy reportTextMatch()/reportDateMatch().
export function reportTextMatch(fields, search) {
  if (!search) return true;
  const s = search.toLowerCase();
  return fields.some((f) => (f || "").toString().toLowerCase().includes(s));
}

export function reportDateMatch(dateStr, from, to) {
  if (!from && !to) return true;
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return true;
  const d = dateStr.slice(0, 10);
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}
