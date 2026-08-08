import { useCallback, useEffect, useState } from "react";
import { STAFF_KEY, MAINTENANCE_STAFF_ROSTER } from "./constants.js";

function readStaff() {
  const saved = typeof window !== "undefined" && localStorage.getItem(STAFF_KEY);
  return saved && MAINTENANCE_STAFF_ROSTER.includes(saved) ? saved : MAINTENANCE_STAFF_ROSTER[0];
}

// See facility-reservation/useCurrentStaff.js — same hook, duplicated here
// per this codebase's convention of each feature folder owning its own
// small hooks/constants instead of importing across feature boundaries.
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
