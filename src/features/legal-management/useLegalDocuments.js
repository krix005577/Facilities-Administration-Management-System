import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { LEGAL_DOCS_KEY } from "./constants.js";
import { todayStr } from "./utils.js";

export function useLegalDocuments(role) {
  const [documents, setDocuments] = useLocalStorageList(LEGAL_DOCS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the legacy uploadLegalDocBtn handler.
      add(name) {
        setDocuments((prev) => [
          ...prev,
          {
            name,
            category: "Agreements",
            status: "Active",
            number: "DOC-" + Math.floor(1000 + Math.random() * 9000),
            issue: todayStr(),
            expiry: "—",
            uploader: role === "admin" ? "Admin Workspace" : "HR Workspace",
          },
        ]);
      },
      // Mirrors the legacy archiveLegalDocument().
      archive(index) {
        setDocuments((prev) => prev.map((d, i) => (i === index ? { ...d, status: "Archived" } : d)));
      },
    }),
    [setDocuments, role]
  );

  return [documents, actions];
}
