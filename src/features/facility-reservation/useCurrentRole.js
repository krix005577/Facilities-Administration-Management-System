import { useEffect, useState } from "react";
import { ROLE_KEY } from "./constants.js";

function readRole() {
  return (typeof window !== "undefined" && localStorage.getItem(ROLE_KEY)) || "hr";
}

// The legacy shell doesn't unmount this module when the user navigates to
// another page or switches role — it just toggles an "active-view" class on
// the wrapping <section>. This hook watches that class (via a
// MutationObserver, no polling) so the module re-reads the role the moment
// it becomes visible again, staying correct across role switches.
export function useCurrentRole() {
  const [role, setRole] = useState(readRole);

  useEffect(() => {
    // This module is designed to mount inside the legacy shell's
    // #page-reservation section, whose "active-view" class the sidebar nav
    // toggles on navigation.
    const node = document.getElementById("page-reservation");
    if (!node) return undefined;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "class" && node.classList.contains("active-view")) {
          setRole(readRole());
        }
      }
    });
    observer.observe(node, { attributes: true, attributeFilter: ["class"] });

    const onStorage = (e) => {
      if (e.key === ROLE_KEY) setRole(readRole());
    };
    window.addEventListener("storage", onStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return role;
}
