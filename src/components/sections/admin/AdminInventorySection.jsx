import React from 'react';

export default function AdminInventorySection({ inventory, lowStockCount, onAdjustInventory }) {
  return (
    <section
      id="inventory"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4 scroll-mt-24 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Batch Inventory
          </h2>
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
          const stockPct = Math.min(100, Math.round((item.stockKg / item.maxKg) * 100));
          const isLow = item.stockKg <= 25;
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
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-title-sm font-semibold text-light-on-surface truncate">
                      {item.name}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                        isLow
                          ? 'bg-warning/15 text-warning'
                          : stockPct >= 60
                          ? 'bg-success/10 text-success'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {isLow ? 'Low Stock' : stockPct >= 60 ? 'Healthy' : 'Moderate'}
                    </span>
                  </div>
                  <p className="text-label-sm text-light-on-surface-variant">
                    Batch #{item.batch} · Max {item.maxKg} kg
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-label-md font-semibold tabular-nums ${
                      isLow ? 'text-warning' : stockPct >= 60 ? 'text-success' : 'text-light-primary'
                    }`}
                  >
                    {item.stockKg} kg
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
