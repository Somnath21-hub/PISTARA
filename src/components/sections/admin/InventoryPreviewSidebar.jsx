import React from 'react';
import { formatINR } from '../../../data/catalog';

/**
 * Sticky live preview card, margin summary, and delete box for AdminInventoryFormPage.
 */
export default function InventoryPreviewSidebar({
  images,
  name,
  sku,
  batch,
  stockKg,
  maxKg,
  reorderPoint,
  activeUnit,
  previewPct,
  previewIsLow,
  previewStatus,
  costNum,
  sellNum,
  marginRs,
  marginPct,
  isEdit,
  existingItem,
  confirmDelete,
  onSetConfirmDelete,
  onDelete,
}) {
  return (
    <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
          Live Preview
        </h2>

        <div className="flex flex-col gap-2">
          <div className="aspect-[4/3] rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <img
              src={images[0] || '/images/almonds.webp'}
              alt={name.trim() || 'Inventory batch preview'}
              width={320}
              height={240}
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto">
              {images.map((src, idx) => (
                <img
                  key={`${idx}-${src.slice(0, 24)}`}
                  src={src}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  className={`w-11 h-11 rounded object-cover border ${
                    idx === 0 ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-title-sm font-semibold text-light-on-surface">
              {name.trim() || 'Product Name'}
            </p>
            <span
              className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                previewIsLow
                  ? 'bg-warning/15 text-warning border border-warning/30'
                  : previewPct >= 60
                  ? 'bg-success/10 text-success border border-success/25'
                  : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {previewStatus}
            </span>
          </div>
          <p className="text-label-sm text-light-on-surface-variant tabular-nums">
            {sku.trim() ? `SKU: ${sku.trim()} · ` : ''}Batch #{batch.trim() || 'BATCH-000'}
          </p>
          <p className="text-label-sm text-light-on-surface-variant tabular-nums">
            {Number(stockKg) || 0} / {Number(maxKg) || 0} {activeUnit} ({previewPct}%) · Alert ≤ {Number(reorderPoint) || 0} {activeUnit}
          </p>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden mt-1">
            <div
              className={`h-2.5 rounded-full transition-all duration-300 ${
                previewIsLow ? 'bg-warning' : previewPct >= 60 ? 'bg-success' : 'bg-light-primary'
              }`}
              style={{ width: `${previewPct}%` }}
            />
          </div>
        </div>

        {(sellNum !== null || costNum !== null) && (
          <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1 text-body-sm tabular-nums">
            {costNum !== null && (
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Cost / {activeUnit}</span>
                <span>{formatINR(costNum)}</span>
              </div>
            )}
            {sellNum !== null && (
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Selling / {activeUnit}</span>
                <span className="font-semibold text-light-primary">{formatINR(sellNum)}</span>
              </div>
            )}
            {marginRs !== null && (
              <div className="flex justify-between text-success font-medium">
                <span>Est. Margin</span>
                <span>{formatINR(marginRs)} ({marginPct}%)</span>
              </div>
            )}
          </div>
        )}
      </section>

      {isEdit && existingItem && (
        <section className="bg-light-surface-container-lowest border border-light-error/30 rounded-lg p-5 shadow-sm flex flex-col gap-3">
          <h2 className="text-title-sm font-semibold text-light-error">
            Delete Batch
          </h2>
          <p className="text-body-sm text-light-on-surface-variant">
            Permanently remove batch #{existingItem.batch} from inventory.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => onSetConfirmDelete(true)}
              className="py-2 px-4 rounded-md border border-light-error text-light-error text-label-sm font-semibold hover:bg-light-error-container/30"
            >
              Delete Batch
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onDelete}
                className="flex-1 py-2 px-3 rounded-md bg-light-error text-light-on-error text-label-sm font-semibold"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => onSetConfirmDelete(false)}
                className="px-3 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      )}
    </aside>
  );
}
