import React from 'react';

export default function AdminSplitBarsSection({ totalOrders, metrics }) {
  const totalOrdersSafe = totalOrders || 1;
  const pct = (n) => Math.round((n / totalOrdersSafe) * 100);

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title-sm font-semibold text-light-on-surface">
            Order Fulfillment Split
          </h2>
          <span className="text-label-sm text-light-on-surface-variant tabular-nums">
            {totalOrders} total orders
          </span>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-light-surface-container">
          <div
            className="bg-warning h-full transition-all duration-300"
            style={{ width: `${pct(metrics.packing)}%` }}
            title={`Packing: ${metrics.packing}`}
          />
          <div
            className="bg-gold-accent h-full transition-all duration-300"
            style={{ width: `${pct(metrics.dispatched)}%` }}
            title={`Dispatched: ${metrics.dispatched}`}
          />
          <div
            className="bg-success h-full transition-all duration-300"
            style={{ width: `${pct(metrics.delivered)}%` }}
            title={`Delivered: ${metrics.delivered}`}
          />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-label-sm text-light-on-surface-variant tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-warning" />
            Packing ({metrics.packing})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gold-accent" />
            Dispatched ({metrics.dispatched})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-success" />
            Delivered ({metrics.delivered})
          </span>
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title-sm font-semibold text-light-on-surface">
            Payment Method Split
          </h2>
          <span className="text-label-sm text-success font-medium tabular-nums">
            {pct(metrics.prepaid)}% prepaid
          </span>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-light-surface-container">
          <div
            className="bg-light-primary h-full transition-all duration-300"
            style={{ width: `${pct(metrics.prepaid)}%` }}
            title={`Prepaid: ${metrics.prepaid}`}
          />
          <div
            className="bg-light-outline-variant h-full transition-all duration-300"
            style={{ width: `${pct(metrics.cod)}%` }}
            title={`COD: ${metrics.cod}`}
          />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-label-sm text-light-on-surface-variant tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
            Cashfree Prepaid ({metrics.prepaid})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
            Cash on Delivery ({metrics.cod})
          </span>
        </div>
      </div>
    </section>
  );
}
