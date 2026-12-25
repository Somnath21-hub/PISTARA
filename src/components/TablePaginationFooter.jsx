import React from 'react';
import Pagination from './Pagination';

const DEFAULT_PAGE_SIZES = [5, 10, 25, 50];

export default function TablePaginationFooter({
  currentPage,
  totalItems,
  pageSize,
  onPageSizeChange,
  onPageChange,
  itemLabel = 'items',
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  selectAriaLabel,
}) {
  return (
    <div className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-body-sm text-light-on-surface-variant">
          <span>Rows per page</span>
          <select
            aria-label={selectAriaLabel || `${itemLabel} per page`}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 text-label-sm font-medium text-light-on-surface focus:border-light-primary tabular-nums"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        {totalItems <= pageSize && (
          <p className="text-body-sm text-light-on-surface-variant tabular-nums">
            Showing <strong className="text-light-on-surface">1–{totalItems}</strong> of{' '}
            <strong className="text-light-on-surface">{totalItems}</strong> {itemLabel}
          </p>
        )}
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        itemLabel={itemLabel}
        onPageChange={onPageChange}
        className="flex-1 justify-end"
      />
    </div>
  );
}
