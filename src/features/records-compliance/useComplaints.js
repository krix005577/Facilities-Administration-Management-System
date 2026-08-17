import { useMemo } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { COMPLAINTS_KEY } from "./constants.js";
import { todayStr } from "./utils.js";

export function useComplaints() {
  const [complaints, setComplaints] = useEmbeddedDataList(COMPLAINTS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the 
      add(name, subject) {
        setComplaints((prev) => [...prev, { name, subject, date: todayStr(), status: "Open" }]);
      },
      // Mirrors the 
      resolve(index) {
        setComplaints((prev) => prev.map((c, i) => (i === index ? { ...c, status: "Closed" } : c)));
      },
    }),
    [setComplaints]
  );

  return [complaints, actions];
}
