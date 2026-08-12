import { useEffect, useState } from "react";

function readRole() {
  return typeof window !== "undefined" ? (window.__FA_RUNTIME_DATA__?.fa_role || "") : "";
}

export function useCurrentRole() {
  const [role, setRole] = useState(readRole);
  useEffect(() => {
    const events = window.__FA_RUNTIME_EVENTS__;
    if (!events) return undefined;
    const onChange = (event) => {
      if (event.detail?.key === "fa_role") setRole(readRole());
    };
    events.addEventListener("change", onChange);
    return () => events.removeEventListener("change", onChange);
  }, []);
  return role;
}
