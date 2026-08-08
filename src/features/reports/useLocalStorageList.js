import { useCallback, useState } from "react";

// This hook maintains state in memory only (no persistence).
// The backend will implement real data persistence.
export function useLocalStorageList(key) {
  const [list, setListState] = useState([]);

  const setList = useCallback(
    (updater) => {
      setListState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        // Data is not persisted - state only exists in memory
        return next;
      });
    },
    []
  );

  return [list, setList];
}
