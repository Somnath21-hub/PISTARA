import React from 'react';
import { Link } from 'react-router-dom';
import { getInventoryImage } from '../../../utils/inventoryImages';
import { getStockStatus } from '../../../utils/adminHelpers';

export default function AdminInventorySection({ inventory, lowStockCount, onAdjustInventory, headerLink = null }) {
  return (
    <section
      id="inventory"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4 scroll-mt-24 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Batch Inventory
            </h2>
            {headerLink}
          </div>
          <p className="text-body-sm text-light-on-surface-variant">
            Quickly adjust cold-chain stock levels in kg.
          </p>
        </div>
        {lowStockCount > 0 && (
          <span className="px-2.5 py-1 rounded-full bg-warning/15 text-warning text-label-sm font-semibold shrink-0">
            {lowStockCount} Low
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {inventory.map((item) => {
          const { key: stockKey, label: stockLabel, pct: stockPct } = getStockStatus(item);
          const isLow = stockKey === 'low';
          return (
            <div
              key={item.id}
              className={`p-3.5 rounded-md border flex flex-col gap-2.5 ${
                isLow
                  ? 'border-warning/40 bg-warning/5'
                  : 'border-light-outline-variant bg-light-surface-container-low/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Link to={`/admin/inventory/${item.id}`} className="shrink-0">
                    <img
                      src={getInventoryImage(item)}
                      alt={item.name}
                      width={44}
                      height={44}
                      loading="lazy"
                      decoding="async"
                      className="w-11 h-11 rounded-md object-cover border border-light-outline-variant bg-light-surface-container-low"
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/inventory/${item.id}`}
                        className="text-title-sm font-semibold text-light-on-surface hover:text-light-primary hover:underline truncate"
                      >
                        {item.name}
                      </Link>
                      <span
                        className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                          isLow
                            ? 'bg-warning/15 text-warning'
                            : stockPct >= 60
                            ? 'bg-success/10 text-success'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {stockLabel}
                      </span>
                    </div>
                    <p className="text-label-sm text-light-on-surface-variant">
                      Batch #{item.batch} · Max {item.maxKg} {item.unit || 'kg'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-label-md font-semibold tabular-nums ${
                      isLow ? 'text-warning' : stockPct >= 60 ? 'text-success' : 'text-light-primary'
                    }`}
                  >
                    {item.stockKg} {item.unit || 'kg'}
                  </span>
                  <div className="inline-flex border border-light-outline-variant rounded-md bg-light-surface-container-lowest overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onAdjustInventory(item.id, -5)}
                      aria-label={`Decrease stock for ${item.name} by 5kg`}
                      className="px-2.5 py-1 text-label-sm font-semibold hover:bg-light-surface-container transition-colors"
                    >
                      −5
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustInventory(item.id, 10)}
                      aria-label={`Restock ${item.name} by 10kg`}
                      className="px-2.5 py-1 text-label-sm font-semibold bg-light-primary text-light-on-primary hover:bg-light-primary-container border-l border-light-outline-variant transition-colors"
                    >
                      +10
                    </button>
                  </div>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isLow ? 'bg-warning' : stockPct >= 60 ? 'bg-success' : 'bg-light-primary'
                  }`}
                  style={{ width: `${stockPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
