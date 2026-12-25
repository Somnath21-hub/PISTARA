import { useState, useMemo, useEffect } from 'react';

/**
 * Shared client-side pagination state & slicing hook.
 * Resets to page 1 whenever any dependency in resetDeps changes.
 */
export default function usePagination(items, pageSize, resetDeps = []) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  return { page, setPage, paginatedItems, pageSize };
}
