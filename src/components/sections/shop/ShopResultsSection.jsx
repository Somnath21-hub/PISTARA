import React from 'react';
import Icon from '../../Icon';
import ProductCard from '../../ProductCard';
import Pagination from '../../Pagination';

export default function ShopResultsSection({
  filteredCount,
  paginatedProducts,
  viewMode,
  page,
  pageSize,
  onPageChange,
  onResetFilters,
}) {
  if (filteredCount === 0) {
    return (
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-12 text-center flex flex-col items-center gap-4">
        <Icon name="search_off" className="text-display-md-mobile text-light-outline" />
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            No harvests match your filters
          </h2>
          <p className="text-body-sm text-light-on-surface-variant mt-1">
            Try widening your price range or resetting the category checkboxes.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {paginatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} layout="grid" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {paginatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} layout="list" />
          ))}
        </div>
      )}
      <Pagination
        currentPage={page}
        totalItems={filteredCount}
        pageSize={pageSize}
        itemLabel="products"
        onPageChange={(next) => {
          onPageChange(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
