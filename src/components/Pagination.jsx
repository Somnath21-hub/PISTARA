import React from 'react';
import Icon from './Icon';

/**
 * Compact, accessible pagination bar matching Pistara's design system.
 * Automatically renders nothing when all items fit on a single page.
 */
export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'items',
  className = '',
}) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label={`Pagination for ${itemLabel}`}
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <p className="text-body-sm text-light-on-surface-variant tabular-nums">
        Showing <strong className="text-light-on-surface">{start}–{end}</strong> of{' '}
        <strong className="text-light-on-surface">{totalItems}</strong> {itemLabel}
      </p>

      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage === 1}
          aria-label="Previous page"
          onClick={() => onPageChange(safePage - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface hover:border-light-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Icon name="arrow_back" className="text-body-md" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            aria-label={`Page ${p}`}
            aria-current={p === safePage ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className={`min-w-8 h-8 px-2 rounded text-label-sm font-semibold tabular-nums transition-colors ${
              p === safePage
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={safePage === totalPages}
          aria-label="Next page"
          onClick={() => onPageChange(safePage + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface hover:border-light-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <span className="hidden sm:inline">Next</span>
          <Icon name="arrow_forward" className="text-body-md" />
        </button>
      </div>
    </nav>
  );
}
