import { useEffect, useState } from "react";
import { MAINTENANCE_STAFF_ROSTER } from "./constants.js";

function readStaff() {
  const value = typeof window !== "undefined" ? window.__FA_RUNTIME_DATA__?.fa_staff_name : "";
  return MAINTENANCE_STAFF_ROSTER.includes(value) ? value : MAINTENANCE_STAFF_ROSTER[0];
}

export function useCurrentStaff() {
  const [staffName, setStaffNameState] = useState(readStaff);
  useEffect(() => {
    const events = window.__FA_RUNTIME_EVENTS__;
    if (!events) return undefined;
    const onChange = (event) => {
      if (event.detail?.key === "fa_staff_name") setStaffNameState(readStaff());
    };
    events.addEventListener("change", onChange);
    return () => events.removeEventListener("change", onChange);
  }, []);
  const setStaffName = (name) => {
    if (!MAINTENANCE_STAFF_ROSTER.includes(name)) return;
    window.__FA_RUNTIME_DATA__.fa_staff_name = name;
    window.__FA_RUNTIME_EVENTS__?.dispatchEvent(new CustomEvent("change", { detail: { key: "fa_staff_name" } }));
    setStaffNameState(name);
  };
  return [staffName, setStaffName];
}
