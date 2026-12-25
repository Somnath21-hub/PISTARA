import React from 'react';
import Icon from '../../Icon';
import { formatINR } from '../../../data/catalog';

export default function AdminKpiSection({ metrics }) {
  return (
    <section id="overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 scroll-mt-24">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-md text-light-on-surface-variant">Gross Revenue</span>
          <span className="w-9 h-9 rounded-md bg-light-primary/10 text-light-primary flex items-center justify-center">
            <Icon name="payments" className="text-title-md" />
          </span>
        </div>
        <div>
          <p className="font-headline text-headline-lg text-light-primary leading-none tabular-nums">
            {formatINR(161716 + metrics.totalRev)}
          </p>
          <p className="text-label-sm text-success font-medium mt-2">
            +18.4% vs last week
          </p>
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-md text-light-on-surface-variant">Pending Dispatch</span>
          <span className="w-9 h-9 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
            <Icon name="local_shipping" className="text-title-md" />
          </span>
        </div>
        <div>
          <p className="font-headline text-headline-lg text-light-on-surface leading-none tabular-nums">
            {metrics.packing}
          </p>
          <p className="text-label-sm text-light-on-surface-variant mt-2 tabular-nums">
            {metrics.dispatched} in transit · {metrics.delivered} delivered
          </p>
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-md text-light-on-surface-variant">Avg Order Value</span>
          <span className="w-9 h-9 rounded-md bg-success/10 text-success flex items-center justify-center">
            <Icon name="trending_up" className="text-title-md" />
          </span>
        </div>
        <div>
          <p className="font-headline text-headline-lg text-light-on-surface leading-none tabular-nums">
            {formatINR(metrics.avgOrder)}
          </p>
          <p className="text-label-sm text-success font-medium mt-2">
            Custom boxes: 31% of AOV
          </p>
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-md text-light-on-surface-variant">Low-Stock Alerts</span>
          <span className="w-9 h-9 rounded-md bg-warning/15 text-warning flex items-center justify-center">
            <Icon name="warning" className="text-title-md" />
          </span>
        </div>
        <div>
          <p className="font-headline text-headline-lg text-warning leading-none tabular-nums">
            {metrics.lowStock} {metrics.lowStock === 1 ? 'SKU' : 'SKUs'}
          </p>
          <p className="text-label-sm text-light-on-surface-variant mt-2">
            Below 25 kg reorder point
          </p>
        </div>
      </div>
    </section>
  );
}
