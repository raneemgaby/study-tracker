export default function Pagination({ page, limit, total, onPageChange, disabled }) {
  const totalPages = Math.max( 1, Math.ceil(total / limit) );

  return (
    <div className="pagination">
      <button disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)} > Previous </button>
      <span> Page {page} of {totalPages} </span>
      <button disabled={disabled || page >= totalPages} onClick={() => onPageChange(page + 1)} > Next </button>
    </div>
  );
}