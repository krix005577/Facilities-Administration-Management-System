import { useMemo } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { CONTRACTS_KEY, TERMINATIONS_KEY } from "./constants.js";
import { generateId } from "./utils.js";

export function useContracts() {
  const [contracts, setContracts] = useEmbeddedDataList(CONTRACTS_KEY);
  const [terminations, setTerminations] = useEmbeddedDataList(TERMINATIONS_KEY);

  const actions = useMemo(
    () => ({
      // Mirrors the 
      add(fields) {
        setContracts((prev) => [
          ...prev,
          {
            id: generateId("ct"),
            ...fields,
            attachments: [],
            terminationRequested: false,
            terminationReason: "",
          },
        ]);
      },
      // Mirrors the 
      // the submitted fields change, everything else (attachments,
      // termination state) is left as-is.
      update(id, fields) {
        setContracts((prev) => prev.map((c) => (c.id === id ? { ...c, ...fields } : c)));
      },
      // Archive contract instead of deleting it
      archive(id) {
        setContracts((prev) => 
          prev.map((c) => c.id === id ? { ...c, archived: true, archivedDate: new Date().toISOString().split("T")[0] } : c)
        );
      },
      // Restore archived contract
      restore(id) {
        setContracts((prev) => 
          prev.map((c) => c.id === id ? { ...c, archived: false, archivedDate: null } : c)
        );
      },
      // Mirrors the 
      // and reactivates the contract.
      renew(id) {
        setContracts((prev) =>
          prev.map((c) => {
            if (c.id !== id) return c;
            const newEnd = new Date(c.end);
            newEnd.setFullYear(newEnd.getFullYear() + 1);
            return { ...c, end: newEnd.toISOString().split("T")[0], status: "Active" };
          })
        );
      },
      // Mirrors the 
      archive(id) {
        setContracts((prev) => prev.map((c) => (c.id === id ? { ...c, status: "Terminated" } : c)));
      },
      // Mirrors the 
      addAttachment(id, name) {
        setContracts((prev) =>
          prev.map((c) => (c.id === id ? { ...c, attachments: [...(c.attachments || []), name] } : c))
        );
      },
      // Mirrors the 
      // contract, rejecting just clears the pending request. Both also
      // resolve the matching entry in the separate terminations log, same
      // as the 
      resolveTermination(id, action) {
        setContracts((prev) =>
          prev.map((c) => {
            if (c.id !== id) return c;
            if (action === "approve") {
              return { ...c, status: "Terminated", terminationRequested: false };
            }
            return { ...c, terminationRequested: false, terminationReason: "" };
          })
        );

        setTerminations((prev) => prev.map((t) => t.contractId === id && t.status === "Pending Approval" ? { ...t, status: action === "approve" ? "Approved" : "Rejected" } : t));
      },
    }),
    [setContracts, setTerminations]
  );

  return [contracts, actions];
}
