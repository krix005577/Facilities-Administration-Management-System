import { useMemo } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { PERMITS_KEY } from "./constants.js";

export function usePermits() {
  const [permits, setPermits] = useEmbeddedDataList(PERMITS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the 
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
