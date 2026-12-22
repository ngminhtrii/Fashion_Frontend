import { useEffect, useMemo, useState } from "react";
import { ADMIN_PAGE_SIZE } from "../components/Admin/AdminPagination";

export function useAdminPagination<T>(
  items: T[],
  pageSize: number = ADMIN_PAGE_SIZE,
) {
  const [page, setPage] = useState(1);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== currentPage) setPage(currentPage);
  }, [page, currentPage]);

  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  return {
    page: currentPage,
    setPage,
    totalPages,
    total,
    pageSize,
    pagedItems,
  };
}
