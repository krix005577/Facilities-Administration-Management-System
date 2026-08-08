import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { generateDocId, todayStr } from "./utils.js";

// Generic over the storage key so the same hook backs both the Admin
// (`fa_documents`) and HR (`fa_documents_hr`) document stores — mirrors
// how the legacy code shared handleDocSubmit/handleDocSubmitHr and
// deleteDocument/deleteDocumentHr as near-identical pairs.
export function useDocuments(storageKey, initialData = []) {
  const [documents, setDocuments] = useLocalStorageList(storageKey, initialData);

  const actions = useMemo(
    () => ({
      // Mirrors the legacy handleDocSubmit()/handleDocSubmitHr().
      add(name, category) {
        setDocuments((prev) => [...prev, { id: generateDocId(), name, category, date: todayStr(), archived: false, archivedDate: null }]);
      },
      // Archive document instead of deleting it
      archive(id) {
        setDocuments((prev) => 
          prev.map((d) => d.id === id ? { ...d, archived: true, archivedDate: todayStr() } : d)
        );
      },
      // Restore archived document
      restore(id) {
        setDocuments((prev) => 
          prev.map((d) => d.id === id ? { ...d, archived: false, archivedDate: null } : d)
        );
      },
    }),
    [setDocuments]
  );

  return [documents, actions];
}
