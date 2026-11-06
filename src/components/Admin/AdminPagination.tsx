export const ADMIN_PAGE_SIZE = 10;

interface AdminPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

const AdminPagination = ({
  page,
  totalPages,
  onPageChange,
  disabled = false,
}: AdminPaginationProps) => {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(page, 1), safeTotalPages);
  const hasPrev = safePage > 1;
  const hasNext = safePage < safeTotalPages;

  const btnClass =
    "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300";

  return (
    <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3">
      <p className="text-sm text-slate-600">
        Trang {safePage}/{safeTotalPages}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={btnClass}
          disabled={!hasPrev || disabled}
          aria-label="Trang trước"
          onClick={() => onPageChange(safePage - 1)}
        >
          &lt;
        </button>
        <span
          className="inline-flex h-8 min-w-8 items-center justify-center px-1 text-sm font-semibold text-slate-900"
          aria-current="page"
        >
          {safePage}
        </span>
        <button
          type="button"
          className={btnClass}
          disabled={!hasNext || disabled}
          aria-label="Trang sau"
          onClick={() => onPageChange(safePage + 1)}
        >
          &gt;
        </button>
      </div>
    </div>
  );
};

export default AdminPagination;
