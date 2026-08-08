import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";

const ARCHIVE_KEY = "fa_archives";

// Centralized archive management for all modules
export function useArchiveManager() {
  const [archives, setArchives] = useLocalStorageList(ARCHIVE_KEY);

  const actions = useMemo(
    () => ({
      // Add an archived item (from any module)
      addArchive(item, source) {
        setArchives((prev) => [
          ...prev,
          {
            id: `${source}-${item.id || Math.random()}`,
            sourceModule: source, // "documents", "contracts", "reports"
            sourceId: item.id,
            name: item.name || item.number || "Unknown",
            date: new Date().toISOString().split("T")[0],
            metadata: item,
          },
        ]);
      },
      // Remove archived item
      removeArchive(id) {
        setArchives((prev) => prev.filter((a) => a.id !== id));
      },
      // Get archives by source
      getBySource(source) {
        return archives.filter((a) => a.sourceModule === source);
      },
    }),
    [setArchives]
  );

  return [archives, actions];
}
