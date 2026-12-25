import React from 'react';
import Icon from '../../Icon';
import { PACK_UNIT_OPTIONS } from '../../../utils/productPrices';

/**
 * Editable pack sizes & INR pricing grid for AdminCatalogFormPage.
 */
export default function CatalogPackSizesSection({
  packRows,
  getRowSizeLabel,
  showAddPack,
  onOpenAddPack,
  onPackFieldChange,
  onPriceChange,
  onRemovePack,
  error,
}) {
  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            2. Pack Sizes &amp; Pricing (INR)
          </h2>
          <p className="text-label-sm text-light-on-surface-variant">
            Add presets or create custom pack sizes dynamically ({packRows.length} active).
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddPack}
          aria-haspopup="dialog"
          aria-expanded={showAddPack}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-primary/30 bg-light-primary/5 text-label-sm font-semibold text-light-primary hover:bg-light-primary/10 transition-colors"
        >
          <Icon name="add" className="text-[16px]" />
          <span>Add Pack Size</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {packRows.map((row, idx) => {
          const { key, qty, unit, customUnit, sell, mrp } = row;
          const sizeLabel = getRowSizeLabel(row) || `Pack ${idx + 1}`;
          const pct =
            Number(mrp) > 0 && Number(sell) > 0 && Number(sell) <= Number(mrp)
              ? Math.round(((Number(mrp) - Number(sell)) / Number(mrp)) * 100)
              : 0;
          return (
            <div
              key={key}
              className="p-3.5 rounded-md border border-light-outline-variant bg-light-surface-container-low/50 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <input
                    type="text"
                    aria-label={`Pack size value ${idx + 1}`}
                    value={qty}
                    onChange={(e) => onPackFieldChange(idx, 'qty', e.target.value)}
                    placeholder="Size"
                    className="w-20 rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm font-semibold text-light-on-surface tabular-nums focus:border-light-primary"
                  />
                  <select
                    aria-label={`Pack size unit ${idx + 1}`}
                    value={unit}
                    onChange={(e) => onPackFieldChange(idx, 'unit', e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-1.5 py-1 text-body-sm text-light-on-surface focus:border-light-primary"
                  >
                    {PACK_UNIT_OPTIONS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                  {unit === 'custom' && (
                    <input
                      type="text"
                      aria-label={`Custom unit for pack ${idx + 1}`}
                      value={customUnit}
                      onChange={(e) => onPackFieldChange(idx, 'customUnit', e.target.value)}
                      placeholder="unit"
                      className="w-16 rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm text-light-on-surface focus:border-light-primary"
                    />
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {pct > 0 && (
                    <span className="px-2 py-0.5 rounded bg-success/10 text-success text-label-sm font-semibold tabular-nums">
                      {pct}% OFF
                    </span>
                  )}
                  {packRows.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove ${sizeLabel} pack size`}
                      onClick={() => onRemovePack(idx)}
                      className="w-6 h-6 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/30 flex items-center justify-center transition-colors"
                    >
                      <Icon name="close" className="text-[15px]" />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Selling (₹)</span>
                  <input
                    type="number"
                    min={1}
                    value={sell}
                    onChange={(e) => onPriceChange(idx, 'sell', e.target.value)}
                    className="rounded-md border border-light-outline-variant bg-light-surface px-2.5 py-2 text-body-sm tabular-nums focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">MRP (₹)</span>
                  <input
                    type="number"
                    min={1}
                    value={mrp}
                    onChange={(e) => onPriceChange(idx, 'mrp', e.target.value)}
                    className="rounded-md border border-light-outline-variant bg-light-surface px-2.5 py-2 text-body-sm tabular-nums focus:border-light-primary"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-body-sm text-light-error font-medium">
          {error}
        </p>
      )}
    </section>
  );
}
