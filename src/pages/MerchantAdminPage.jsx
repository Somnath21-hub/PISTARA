import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Pagination from '../components/Pagination';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'orders', label: 'Orders', icon: 'receipt_long' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory_2' },
  { id: 'campaigns', label: 'Coupons', icon: 'sell' },
];

const ORDER_STATUS_FILTERS = ['all', 'Packing', 'Dispatched', 'Delivered'];
const ORDERS_PER_PAGE = 5;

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

export default function MerchantAdminPage() {
  const {
    orders,
    updateOrderStatus,
    inventory,
    adjustInventory,
    coupons,
    toggleCouponActive,
    createCoupon,
  } = useStore();

  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderPage, setOrderPage] = useState(1);
  const [chartMetric, setChartMetric] = useState('revenue'); // 'revenue' | 'orders'
  const [chartRange, setChartRange] = useState('7d'); // '7d' | '30d'
  const [activeBarIdx, setActiveBarIdx] = useState(4);
  const [activeNav, setActiveNav] = useState('overview');
  const [showNewCoupon, setShowNewCoupon] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState(150);
  const [newCouponTitle, setNewCouponTitle] = useState('');

  useEffect(() => {
    setOrderPage(1);
  }, [orderFilter, orderSearch]);

  const metrics = useMemo(() => {
    const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
    const packing = orders.filter((o) => o.adminStatus === 'Packing').length;
    const dispatched = orders.filter((o) => o.adminStatus === 'Dispatched').length;
    const delivered = orders.filter((o) => o.adminStatus === 'Delivered').length;
    const prepaid = orders.filter((o) => o.paymentStatus.startsWith('PAID')).length;
    const cod = orders.length - prepaid;
    const avgOrder = orders.length ? Math.round(totalRev / orders.length) : 0;
    const lowStock = inventory.filter((i) => i.stockKg <= 25).length;
    return {
      totalRev,
      packing,
      dispatched,
      delivered,
      prepaid,
      cod,
      avgOrder,
      lowStock,
    };
  }, [orders, inventory]);

  const filterCounts = useMemo(
    () => ({
      all: orders.length,
      Packing: metrics.packing,
      Dispatched: metrics.dispatched,
      Delivered: metrics.delivered,
    }),
    [orders.length, metrics.packing, metrics.dispatched, metrics.delivered]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = orderFilter === 'all' || o.adminStatus === orderFilter;
      if (!statusOk) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * ORDERS_PER_PAGE;
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE);
  }, [filteredOrders, orderPage]);

  const scrollToSection = (id) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportCsv = () => {
    const header = ['Order ID', 'Date', 'Customer', 'City', 'Items', 'Total INR', 'Payment', 'Status'];
    const rows = filteredOrders.map((o) => [
      o.id,
      o.date,
      `"${o.customer.replace(/"/g, '""')}"`,
      `"${o.city.replace(/"/g, '""')}"`,
      `"${o.items.map((i) => `${i.name} x${i.qty}`).join('; ').replace(/"/g, '""')}"`,
      o.total,
      `"${o.paymentStatus}"`,
      o.adminStatus,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pistara-orders-${orderFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    if (createCoupon({ code: newCouponCode, discount: newCouponDiscount, title: newCouponTitle })) {
      setNewCouponCode('');
      setNewCouponDiscount(150);
      setNewCouponTitle('');
      setShowNewCoupon(false);
    }
  };

  const totalOrdersSafe = orders.length || 1;
  const pct = (n) => Math.round((n / totalOrdersSafe) * 100);

  const chartData = useMemo(() => {
    const base = CHART_SERIES[chartRange] || CHART_SERIES['7d'];
    // Reflect live storefront orders added on the latest bucket
    return base.map((point, idx) =>
      idx === base.length - 1
        ? {
            ...point,
            revenue: point.revenue + Math.max(0, metrics.totalRev - 24934),
            orders: point.orders + Math.max(0, orders.length - 5),
          }
        : point
    );
  }, [chartRange, metrics.totalRev, orders.length]);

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
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Merchant Console — Pistara"
        description="Pistara operations, orders, inventory, and coupon management console."
        path="/admin"
        robots="noindex, nofollow"
      />

      {/* Sticky Sidebar */}
      <aside className="lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-light-primary text-light-on-primary flex flex-col justify-between p-4 lg:p-5 shrink-0">
        <div className="flex flex-col gap-4 lg:gap-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-primary-container">
            <Link to="/" className="flex items-center gap-3 min-w-0">
              <BrandLogo variant="mark" className="w-10 h-10" />
              <div className="min-w-0">
                <span className="font-headline text-headline-sm block leading-none truncate">Pistara</span>
                <span className="text-label-sm text-light-on-primary-container">Merchant Console</span>
              </div>
            </Link>
            <Link
              to="/"
              className="lg:hidden px-3 py-1.5 rounded bg-gold-accent text-light-primary text-label-sm font-semibold shrink-0"
            >
              Store
            </Link>
          </div>

          <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToSection(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-label-md whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gold-accent text-light-primary font-semibold shadow-sm'
                      : 'text-light-on-primary/90 hover:bg-light-primary-container hover:text-light-on-primary'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon name={item.icon} className="text-title-md" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'orders' && metrics.packing > 0 && (
                    <span
                      className={`min-w-5 h-5 px-1.5 rounded-full text-label-sm font-semibold flex items-center justify-center tabular-nums ${
                        isActive
                          ? 'bg-light-primary text-gold-accent'
                          : 'bg-gold-accent text-light-primary'
                      }`}
                    >
                      {metrics.packing}
                    </span>
                  )}
                  {item.id === 'inventory' && metrics.lowStock > 0 && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-warning ring-2 ring-light-primary"
                      aria-label={`${metrics.lowStock} low stock alerts`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-3 pt-4 border-t border-light-primary-container">
          <div className="px-3 py-2.5 rounded-md bg-light-primary-container/70 text-label-sm text-light-on-primary-container">
            <span className="flex items-center gap-1.5 font-semibold text-light-on-primary">
              <span className="w-2 h-2 rounded-full bg-gold-accent" />
              Delhi NCR Cold-Chain Hub
            </span>
            <span className="block mt-0.5 opacity-85">18°C · Operations Active</span>
          </div>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-gold-accent text-light-primary text-label-md font-semibold hover:bg-light-secondary-container transition-colors"
          >
            <Icon name="storefront" className="text-title-md" />
            <span>View Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
              Operations Dashboard
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success/10 text-success border border-success/25 text-label-sm font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              Cashfree Live
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-sm pointer-events-none"
            />
            <input
              type="search"
              aria-label="Search orders by ID, customer, or city"
              value={orderSearch}
              onChange={(e) => {
                setOrderSearch(e.target.value);
                if (e.target.value.trim()) setActiveNav('orders');
              }}
              placeholder="Search order ID, customer, city..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm focus:border-light-primary"
            />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-6">
          {/* KPI Row */}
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

          {/* Interactive Sales & Orders Chart */}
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

            {/* Interactive Bar Chart */}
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
                      {/* Tooltip value above active bar */}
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
                      idx === safeActiveIdx
                        ? 'font-semibold text-light-primary'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {point.label}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Fulfillment & Payment Snapshot (Live Data, No Chart Lib) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-title-sm font-semibold text-light-on-surface">
                  Order Fulfillment Split
                </h2>
                <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                  {orders.length} total orders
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

          {/* Orders Table */}
          <section
            id="orders"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden scroll-mt-24 shadow-sm"
          >
            <div className="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Recent Orders
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Update fulfillment status directly—changes sync live to order tracking.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter orders by status">
                  {ORDER_STATUS_FILTERS.map((f) => {
                    const active = orderFilter === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setOrderFilter(f)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-sm border transition-colors ${
                          active
                            ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                            : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                        }`}
                      >
                        <span>{f === 'all' ? 'All' : f}</span>
                        <span
                          className={`tabular-nums ${
                            active ? 'text-gold-accent' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {filterCounts[f]}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredOrders.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary disabled:opacity-40 transition-colors"
                >
                  <Icon name="download" className="text-body-md" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center gap-3">
                <Icon name="search_off" className="text-headline-md text-light-outline" />
                <p className="text-body-md text-light-on-surface-variant">
                  No orders match your current search or filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderFilter('all');
                    setOrderSearch('');
                  }}
                  className="px-4 py-2 rounded border border-light-primary text-light-primary text-label-md hover:bg-light-surface-container-low"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm min-w-[780px]">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        <th className="py-3 px-4 font-semibold">Order</th>
                        <th className="py-3 px-4 font-semibold">Customer</th>
                        <th className="py-3 px-4 font-semibold">Items</th>
                        <th className="py-3 px-4 font-semibold text-right">Total</th>
                        <th className="py-3 px-4 font-semibold">Payment</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {paginatedOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <Link
                              to={`/admin/orders/${o.id}`}
                              className="font-semibold text-light-primary hover:underline tabular-nums block"
                            >
                              #{o.id}
                            </Link>
                            <span className="text-label-sm text-light-on-surface-variant">
                              {o.date}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-light-on-surface block">
                              {o.customer}
                            </span>
                            <span className="text-label-sm text-light-on-surface-variant">
                              {o.city}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-[230px]">
                            <span className="block truncate text-light-on-surface">
                              {o.items.map((i) => i.name).join(' + ')}
                            </span>
                            <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                              {o.items.reduce((s, i) => s + i.qty, 0)} item(s)
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-right tabular-nums whitespace-nowrap">
                            {formatINR(o.total)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                                o.paymentStatus.startsWith('PAID')
                                  ? 'bg-success/10 text-success border border-success/25'
                                  : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                              }`}
                            >
                              {o.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              aria-label={`Fulfillment status for order ${o.id}`}
                              value={o.adminStatus}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                              className={`px-2.5 py-1.5 rounded-md text-label-sm font-semibold border-0 cursor-pointer ${
                                o.adminStatus === 'Delivered'
                                  ? 'bg-success text-on-success'
                                  : o.adminStatus === 'Dispatched'
                                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                                  : 'bg-warning text-on-warning'
                              }`}
                            >
                              <option value="Packing" className="bg-light-surface-container-lowest text-light-on-surface">Packing</option>
                              <option value="Dispatched" className="bg-light-surface-container-lowest text-light-on-surface">Dispatched</option>
                              <option value="Delivered" className="bg-light-surface-container-lowest text-light-on-surface">Delivered</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <Link
                              to={`/admin/orders/${o.id}`}
                              aria-label={`View order ${o.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                            >
                              <Icon name="visibility" className="text-[15px]" />
                              <span>View</span>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={orderPage}
                  totalItems={filteredOrders.length}
                  pageSize={ORDERS_PER_PAGE}
                  itemLabel="orders"
                  onPageChange={setOrderPage}
                  className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40"
                />
              </>
            )}
          </section>

          {/* Inventory & Coupons */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                {metrics.lowStock > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-warning/15 text-warning text-label-sm font-semibold shrink-0">
                    {metrics.lowStock} Low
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
                              onClick={() => adjustInventory(item.id, -5)}
                              aria-label={`Decrease stock for ${item.name} by 5kg`}
                              className="px-2.5 py-1 text-label-sm font-semibold hover:bg-light-surface-container transition-colors"
                            >
                              −5
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustInventory(item.id, 10)}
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

            <section
              id="campaigns"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4 scroll-mt-24 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Coupons &amp; Offers
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Pause, enable, or launch promotional codes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewCoupon((v) => !v)}
                  className="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors shrink-0"
                >
                  {showNewCoupon ? 'Cancel' : '+ New Coupon'}
                </button>
              </div>

              {showNewCoupon && (
                <form
                  onSubmit={handleCreateCoupon}
                  className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5 animate-fade-in"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      aria-label="New coupon code"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      placeholder="CODE (e.g. SAVE250)"
                      className="rounded-md border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
                    />
                    <input
                      type="number"
                      required
                      aria-label="Discount amount in rupees"
                      min={10}
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(e.target.value)}
                      placeholder="Discount ₹"
                      className="rounded-md border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest tabular-nums focus:border-light-primary"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      aria-label="Coupon description"
                      value={newCouponTitle}
                      onChange={(e) => setNewCouponTitle(e.target.value)}
                      placeholder="Description (e.g. Weekend Special)"
                      className="flex-1 rounded-md border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container"
                    >
                      Create
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-3">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className={`p-3.5 rounded-md border border-light-outline-variant flex items-center justify-between gap-3 transition-opacity ${
                      c.active ? 'bg-light-surface-container-low/60' : 'bg-light-surface opacity-65'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-body font-semibold text-title-sm text-light-primary tracking-wide">
                          {c.code}
                        </code>
                        <span
                          className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                            c.active
                              ? 'bg-success/10 text-success border border-success/25'
                              : 'bg-light-surface-container-highest text-light-on-surface-variant'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <span className="block text-body-sm text-light-on-surface-variant truncate mt-0.5">
                        {c.adminSubtitle}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-label-md font-semibold text-light-on-surface tabular-nums">
                        {c.uses} uses
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(c.code)}
                        className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium hover:border-light-primary transition-colors"
                      >
                        {c.active ? 'Pause' : 'Enable'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
