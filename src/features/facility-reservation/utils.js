export function generateId(prefix) {
  return prefix + Date.now() + Math.floor(Math.random() * 1000);
}

export function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return "—";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDayName(isoDate) {
  if (!isoDate) return "—";
  const d = new Date(isoDate + "T00:00:00");
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { weekday: "long" });
}

export function formatDisplayTime(t) {
  if (!t) return "—";
  const parts = t.split(":");
  if (parts.length < 2) return t;
  const hour = parseInt(parts[0], 10);
  const minute = parts[1];
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = ((hour + 11) % 12) + 1;
  return `${hour12}:${minute} ${ampm}`;
}

// Given a facility name, returns its current status ("Available",
// "Occupied", or "Maintenance") plus whatever record explains that status.
export function facilityStatusFor(facility, reservations, maintenance) {
  const today = todayStr();
  const activeMaintenance = (maintenance || []).find(
    (m) => m.facility === facility && m.status !== "Completed" && m.date >= today
  );
  if (activeMaintenance) {
    return { status: "Maintenance", detail: activeMaintenance };
  }
  const upcoming = (reservations || [])
    .filter((r) => r.facility === facility && r.status === "Approved" && r.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  if (upcoming) {
    return { status: "Occupied", detail: upcoming };
  }
  return { status: "Available", detail: null };
}

export function occupiedFacilityCount(facilities, reservations, maintenance) {
  let count = 0;
  facilities.forEach((facility) => {
    if (facilityStatusFor(facility, reservations, maintenance).status !== "Available") count++;
  });
  return count;
}

// ============================================================
// FACILITY MANAGEMENT (Manage Facilities tab)
// ============================================================
// A facility record's Available / Under Maintenance / Unavailable status is
// set manually by Admin/HR on the Add/Edit form. "Reserved" is derived on
// top of that — same idea as facilityStatusFor() above, but keyed off the
// richer facility record used by the management tab.
export function facilityDisplayStatus(facility, reservations) {
  if (facility.status === "Under Maintenance" || facility.status === "Unavailable") {
    return facility.status;
  }
  const today = todayStr();
  const hasActiveReservation = (reservations || []).some(
    (r) => r.facility === facility.name && r.status === "Approved" && r.date === today
  );
  return hasActiveReservation ? "Reserved" : "Available";
}

export function facilityReservationHistory(facility, reservations) {
  return (reservations || [])
    .filter((r) => r.facility === facility.name)
    .sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")));
}

export function facilityReservationCountThisMonth(facility, reservations) {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return (reservations || []).filter(
    (r) => r.facility === facility.name && (r.date || "").startsWith(yearMonth)
  ).length;
}
