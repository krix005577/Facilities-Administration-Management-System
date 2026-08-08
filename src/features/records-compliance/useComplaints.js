import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { COMPLAINTS_KEY } from "./constants.js";
import { todayStr } from "./utils.js";

export function useComplaints() {
  const [complaints, setComplaints] = useLocalStorageList(COMPLAINTS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the legacy handleComplaintSubmit().
      add(name, subject) {
        setComplaints((prev) => [...prev, { name, subject, date: todayStr(), status: "Open" }]);
      },
      // Mirrors the legacy resolveComplaint().
      resolve(index) {
        setComplaints((prev) => prev.map((c, i) => (i === index ? { ...c, status: "Closed" } : c)));
      },
    }),
    [setComplaints]
  );

  return [complaints, actions];
}
