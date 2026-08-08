import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { VISITORS_KEY } from "./constants.js";
import { generateId, formatTimestamp } from "./utils.js";

export function useVisitors() {
  const [visitors, setVisitors] = useLocalStorageList(VISITORS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the legacy handleVisitorSubmit()'s "new visitor" branch:
      // freshly registered visitors always start out "Expected" with no
      // check-in/out timestamps or remarks yet.
      add(fields) {
        setVisitors((prev) => [
          ...prev,
          {
            id: generateId("vis"),
            ...fields,
            checkedInAt: "",
            checkedOutAt: "",
            remarks: "",
            status: "Expected",
          },
        ]);
      },
      // Mirrors the legacy handleVisitorSubmit()'s "editing" branch: only
      // the submitted fields change, everything else (status, timestamps,
      // remarks) is left as-is.
      update(id, fields) {
        setVisitors((prev) => prev.map((v) => (v.id === id ? { ...v, ...fields } : v)));
      },
      // Mirrors the legacy quickCheckOut().
      checkOut(id) {
        setVisitors((prev) =>
          prev.map((v) =>
            v.id === id
              ? { ...v, status: "Checked Out", checkedOutAt: formatTimestamp(new Date()) }
              : v
          )
        );
      },
    }),
    [setVisitors]
  );

  return [visitors, actions];
}
