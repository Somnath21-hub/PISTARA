import React, { useState, useMemo } from 'react';
import { formatINR } from '../data/catalog';

const CHART_SERIES = {
  '7d': [
    { label: 'Mon', revenue: 18400, orders: 12 },
    { label: 'Tue', revenue: 21950, orders: 15 },
    { label: 'Wed', revenue: 16800, orders: 11 },
    { label: 'Thu', revenue: 26300, orders: 18 },
    { label: 'Fri', revenue: 31250, orders: 21 },
    { label: 'Sat', revenue: 28900, orders: 19 },
    { label: 'Sun', revenue: 24500, orders: 16 },
  ],
  '30d': [
    { label: 'Wk 1', revenue: 38200, orders: 26 },
    { label: 'Wk 2', revenue: 44600, orders: 31 },
    { label: 'Wk 3', revenue: 51800, orders: 35 },
    { label: 'Wk 4', revenue: 49900, orders: 33 },
  ],
};

/**
 * Zero-dependency interactive bar chart for Merchant Dashboard.
 * Reflects live storefront orders added on the latest bucket.
 */
export default function AdminRevenueChart({ liveRevenue, liveOrderCount }) {
  const [chartMetric, setChartMetric] = useState('revenue');
  const [chartRange, setChartRange] = useState('7d');
  const [activeBarIdx, setActiveBarIdx] = useState(4);

  const chartData = useMemo(() => {
    const base = CHART_SERIES[chartRange] || CHART_SERIES['7d'];
    return base.map((point, idx) =>
      idx === base.length - 1
        ? {
            ...point,
            revenue: point.revenue + Math.max(0, liveRevenue - 24934),
            orders: point.orders + Math.max(0, liveOrderCount - 5),
          }
        : point
    );
  }, [chartRange, liveRevenue, liveOrderCount]);

  const maxChartVal = useMemo(
    () => Math.max(1, ...chartData.map((d) => d[chartMetric])),
    [chartData, chartMetric]
  );

  const chartTotal = useMemo(
    () => chartData.reduce((s, d) => s + d[chartMetric], 0),
    [chartData, chartMetric]
  );

  const safeActiveIdx = Math.min(activeBarIdx, chartData.length - 1);
  const activePoint = chartData[safeActiveIdx] || chartData[0];

  return (
    <section
      aria-label="Interactive Revenue and Orders Chart"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-label-sm text-light-secondary uppercase tracking-wider font-semibold">
            Performance Analytics
          </span>
          <h2 className="font-headline text-headline-sm text-light-on-surface mt-0.5">
            {chartMetric === 'revenue' ? 'Revenue Trend' : 'Orders Trend'}
          </h2>
          <p className="text-body-sm text-light-on-surface-variant tabular-nums mt-0.5">
            Period Total:{' '}
            <strong className="text-light-primary">
              {chartMetric === 'revenue' ? formatINR(chartTotal) : `${chartTotal} orders`}
            </strong>
            {' · '}Selected ({activePoint.label}):{' '}
            <strong className="text-light-on-surface">
              {chartMetric === 'revenue'
                ? `${formatINR(activePoint.revenue)} (${activePoint.orders} orders)`
                : `${activePoint.orders} orders (${formatINR(activePoint.revenue)})`}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-md border border-light-outline-variant bg-light-surface" role="group" aria-label="Chart metric">
            {[
              { id: 'revenue', label: 'Revenue' },
              { id: 'orders', label: 'Orders' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={chartMetric === m.id}
                onClick={() => setChartMetric(m.id)}
                className={`px-3 py-1 rounded text-label-sm font-medium transition-colors ${
                  chartMetric === m.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="inline-flex p-0.5 rounded-md border border-light-outline-variant bg-light-surface" role="group" aria-label="Chart range">
            {[
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={chartRange === r.id}
                onClick={() => {
                  setChartRange(r.id);
                  setActiveBarIdx(r.id === '7d' ? 4 : 2);
                }}
                className={`px-3 py-1 rounded text-label-sm font-medium transition-colors ${
                  chartRange === r.id
                    ? 'bg-gold-accent text-light-primary font-semibold'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative pt-6 pb-2">
        <div className="grid grid-flow-col auto-cols-fr items-end gap-2 sm:gap-4 h-52 border-b border-light-outline-variant px-1 sm:px-3">
          {chartData.map((point, idx) => {
            const val = point[chartMetric];
            const heightPct = Math.max(12, Math.round((val / maxChartVal) * 100));
            const isActive = idx === safeActiveIdx;
            const isPeak = val === maxChartVal;
            return (
              <button
                key={point.label}
                type="button"
                aria-pressed={isActive}
                aria-label={`${point.label}: ${formatINR(point.revenue)}, ${point.orders} orders`}
                onMouseEnter={() => setActiveBarIdx(idx)}
                onFocus={() => setActiveBarIdx(idx)}
                onClick={() => setActiveBarIdx(idx)}
                className="group relative h-full flex flex-col justify-end items-center focus-visible:outline-offset-4"
              >
                <span
                  className={`text-label-sm font-semibold tabular-nums mb-1.5 whitespace-nowrap transition-opacity ${
                    isActive
                      ? 'opacity-100 text-light-primary'
                      : 'opacity-0 group-hover:opacity-100 text-light-on-surface-variant'
                  }`}
                >
                  {chartMetric === 'revenue'
                    ? `₹${(point.revenue / 1000).toFixed(1)}k`
                    : point.orders}
                </span>
                <span
                  className={`w-full max-w-[56px] rounded-t-md transition-all duration-300 ${
                    isActive
                      ? 'bg-light-primary shadow-md'
                      : isPeak
                      ? 'bg-gold-accent/85 hover:bg-gold-accent'
                      : 'bg-light-primary/25 hover:bg-light-primary/55'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </button>
            );
          })}
        </div>

        <div className="grid grid-flow-col auto-cols-fr gap-2 sm:gap-4 px-1 sm:px-3 pt-2.5 text-center">
          {chartData.map((point, idx) => (
            <span
              key={`lbl-${point.label}`}
              className={`text-label-sm tabular-nums ${
                idx === safeActiveIdx ? 'font-semibold text-light-primary' : 'text-light-on-surface-variant'
              }`}
            >
              {point.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
