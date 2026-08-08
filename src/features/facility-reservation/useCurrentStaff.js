import { useCallback, useEffect, useState } from "react";
import { STAFF_KEY, MAINTENANCE_STAFF_ROSTER } from "./constants.js";

function readStaff() {
  const saved = typeof window !== "undefined" && localStorage.getItem(STAFF_KEY);
  return saved && MAINTENANCE_STAFF_ROSTER.includes(saved) ? saved : MAINTENANCE_STAFF_ROSTER[0];
}

// Tracks which named maintenance staff member the current maintenance_staff
// session is "acting as" (see constants.js STAFF_KEY for why this exists).
// Mirrors useCurrentRole.js's storage-event pattern so it stays correct if
// changed from another tab.
export function useCurrentStaff() {
  const [staffName, setStaffNameState] = useState(readStaff);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STAFF_KEY) setStaffNameState(readStaff());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setStaffName = useCallback((name) => {
    localStorage.setItem(STAFF_KEY, name);
    setStaffNameState(name);
  }, []);

  return [staffName, setStaffName];
}
