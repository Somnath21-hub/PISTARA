import React from 'react';
import { formatINR } from '../../../data/catalog';

export default function ShopFiltersPanel({
  categoryOptions,
  selectedCats,
  onToggleCategory,
  maxPrice,
  onMaxPriceChange,
  weightBadge,
  onWeightBadgeChange,
  minRating,
  onMinRatingChange,
  inStockOnly,
  onInStockChange,
}) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-6">
      <div>
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">Category</h2>
        <div className="flex flex-col gap-2.5 text-body-sm">
          {categoryOptions.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCats.includes(opt.value)}
                onChange={() => onToggleCategory(opt.value)}
                className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">
          Max Price: <span className="text-light-primary tabular-nums">{formatINR(maxPrice)}</span>
        </h2>
        <input
          type="range"
          aria-label="Maximum price filter"
          min={250}
          max={1500}
          step={50}
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          className="w-full accent-light-primary"
        />
        <div className="flex justify-between text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
          <span>₹250</span>
          <span>₹1,500</span>
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">Pack Weight</h2>
        <div className="flex flex-wrap gap-2">
          {['250g', '500g', '1kg'].map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={weightBadge === w}
              onClick={() => onWeightBadgeChange(w)}
              className={`px-3 py-1 rounded border text-label-md transition-colors ${
                weightBadge === w
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant hover:border-light-primary'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">Minimum Rating</h2>
        <select
          aria-label="Minimum customer rating"
          value={minRating}
          onChange={(e) => onMinRatingChange(Number(e.target.value))}
          className="w-full rounded border border-light-outline-variant bg-light-surface text-body-sm py-2 px-3 focus:border-light-primary"
        >
          <option value={0}>All Ratings</option>
          <option value={4.8}>4.8★ &amp; above</option>
          <option value={4.5}>4.5★ &amp; above</option>
        </select>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <label className="flex items-center gap-2.5 text-body-sm cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
            className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
          />
          <span>In Stock Only (Ready to Dispatch)</span>
        </label>
      </div>
    </div>
  );
}
