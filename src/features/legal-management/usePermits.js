import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { PERMITS_KEY } from "./constants.js";

export function usePermits() {
  const [permits, setPermits] = useLocalStorageList(PERMITS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the legacy renewPermit(): pushes the expiry out a year and
      // reactivates the permit.
      renew(index) {
        setPermits((prev) =>
          prev.map((p, i) => {
            if (i !== index) return p;
            const newDate = new Date(p.expires);
            newDate.setFullYear(newDate.getFullYear() + 1);
            return { ...p, expires: newDate.toISOString().split("T")[0], status: "Active" };
          })
        );
      },
    }),
    [setPermits]
  );

  return [permits, actions];
}
