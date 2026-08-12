export default function Pager({ page, totalPages, totalItems, onPageChange }) {
  if (!totalItems) return <div className="table-pager" />;
  return (
    <div className="table-pager">
      <button
        type="button"
        className="pager-btn"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        ‹ Prev
      </button>
      <span className="pager-info">
        Page {page} of {totalPages} <span className="pager-count">({totalItems} total)</span>
      </span>
      <button
        type="button"
        className="pager-btn"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next ›
      </button>
    </div>
  );
}
