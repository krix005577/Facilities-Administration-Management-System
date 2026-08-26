
import DocumentManagementPanel from "./DocumentManagementPanel.jsx";
import { DOCS_HR_KEY, HR_CATEGORIES } from "./constants.js";

export default function HrDocumentManagementModule() {

  return (
    <DocumentManagementPanel
      title="HR Document Section"
      description="Personnel and facility-request paperwork, kept separate from Admin's document store, organized by document type."
      storageKey={DOCS_HR_KEY}
      categories={HR_CATEGORIES}
      formHeading="Index New HR File"
      searchPlaceholder="Search documents by name..."
      deleteConfirmMessage="Permanently strip file from HR storage nodes?"
    />
  );
}
