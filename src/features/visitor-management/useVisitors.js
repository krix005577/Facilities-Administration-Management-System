import { useMemo } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { VISITORS_KEY } from "./constants.js";
import { generateId, formatTimestamp } from "./utils.js";

export function useVisitors() {
  const [visitors, setVisitors] = useEmbeddedDataList(VISITORS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the 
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
      // Mirrors the 
      // the submitted fields change, everything else (status, timestamps,
      // remarks) is left as-is.
      update(id, fields) {
        setVisitors((prev) => prev.map((v) => (v.id === id ? { ...v, ...fields } : v)));
      },
      // Mirrors the 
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
