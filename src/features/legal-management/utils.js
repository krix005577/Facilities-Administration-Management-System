export function generateId(prefix) {
  return prefix + Date.now() + Math.floor(Math.random() * 1000);
}

export function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export function formatDisplayDate(isoDate) {
  if (!isoDate || isoDate === "—") return "—";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Mirrors the legacy renderPermits() days-remaining calculation.
export function daysRemaining(isoDate) {
  const expiryDate = new Date(isoDate);
  const today = new Date();
  return Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
}
