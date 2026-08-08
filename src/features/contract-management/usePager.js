import { useEffect, useState } from "react";
import { TABLE_PAGE_SIZE } from "./constants.js";

// Keeps a table to one page at a time, like the legacy tablePageState did —
// but as real React state instead of a module-level object keyed by DOM id.
export function usePager(totalItems, pageSize = TABLE_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Snap back into range if filtering shrinks the result set.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const clampedPage = Math.min(page, totalPages);
  const start = (clampedPage - 1) * pageSize;

  return { page: clampedPage, totalPages, start, setPage };
}
