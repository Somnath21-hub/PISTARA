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
  { id: 'inventory', label: 'Batch Inventory', icon: 'inventory' },
  { id: 'campaigns', label: 'Coupons & Offers', icon: 'sell' },
];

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
  const [orderPage, setOrderPage] = useState(1);
  const ORDERS_PER_PAGE = 4;
  const [activeNav, setActiveNav] = useState('overview');

  useEffect(() => {
    setOrderPage(1);
  }, [orderFilter]);
  const [showNewCoupon, setShowNewCoupon] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState(150);
  const [newCouponTitle, setNewCouponTitle] = useState('');

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => orderFilter === 'all' || o.adminStatus === orderFilter),
    [orders, orderFilter]
  );

  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * ORDERS_PER_PAGE;
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE);
  }, [filteredOrders, orderPage]);

  const metrics = useMemo(() => {
    const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
    const pendingDispatch = orders.filter((o) => o.adminStatus === 'Packing').length;
    const avgOrder = orders.length ? Math.round(totalRev / orders.length) : 0;
    const lowStock = inventory.filter((i) => i.stockKg <= 25).length;
    return { totalRev, pendingDispatch, avgOrder, lowStock };
  }, [orders, inventory]);

  const scrollToSection = (id) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Merchant Console — Pistara"
        description="Pistara operations, orders, inventory, and coupon management console."
        path="/admin"
        robots="noindex, nofollow"
      />
      {/* Persistent Admin Sidebar */}
      <aside className="lg:w-64 bg-light-primary text-light-on-primary flex flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center justify-between gap-3 pb-5 lg:pb-6 border-b border-light-primary-container">
            <div className="flex items-center gap-3">
              <BrandLogo variant="mark" className="w-10 h-10" />
              <div>
                <span className="font-headline text-headline-sm block leading-none">Pistara</span>
                <span className="text-label-sm text-light-on-primary-container">Merchant Console</span>
              </div>
            </div>
            <Link to="/" className="lg:hidden px-3 py-1.5 rounded bg-gold-accent text-light-primary text-label-sm font-semibold">
              Storefront
            </Link>
          </div>

          <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1.5 mt-4 lg:mt-6 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={activeNav === item.id ? 'true' : undefined}
                onClick={() => scrollToSection(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-label-md whitespace-nowrap transition-colors ${
                  activeNav === item.id
                    ? 'bg-gold-accent text-light-primary font-semibold'
                    : 'hover:bg-light-primary-container text-light-on-primary'
                }`}
              >
                <Icon name={item.icon} className="text-title-md" />
                <span>
                  {item.id === 'orders' ? `Orders (${orders.length})` : item.label}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-light-primary-container">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-gold-accent text-light-primary text-label-md font-semibold hover:opacity-95"
          >
            <Icon name="storefront" className="text-title-md" />
            <span>View Live Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
              Operations &amp; Fulfillment
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-success text-on-success text-label-sm font-semibold shrink-0">
              Cashfree Live
            </span>
          </div>
          <span className="hidden sm:inline text-body-sm text-light-on-surface-variant shrink-0">
            Delhi NCR Cold-Chain Hub
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1200px] w-full mx-auto flex flex-col gap-8">
          {/* 4 KPI Cards */}
          <section id="overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 scroll-mt-20">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
              <span className="text-label-md text-light-on-surface-variant">Gross Order Revenue</span>
              <p className="font-headline text-headline-lg text-light-primary mt-1 tabular-nums">
                {formatINR(161716 + metrics.totalRev)}
              </p>
              <span className="text-label-sm text-success font-medium">+18.4% vs last Sunday</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
              <span className="text-label-md text-light-on-surface-variant">Orders Pending Dispatch</span>
              <p className="font-headline text-headline-lg text-light-on-surface mt-1 tabular-nums">
                {metrics.pendingDispatch}
              </p>
              <span className="text-label-sm text-light-on-surface-variant">
                Live from storefront queue
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
              <span className="text-label-md text-light-on-surface-variant">Average Order Value</span>
              <p className="font-headline text-headline-lg text-light-on-surface mt-1 tabular-nums">
                {formatINR(metrics.avgOrder)}
              </p>
              <span className="text-label-sm text-success font-medium">Custom Boxes: 31% of AOV</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
              <span className="text-label-md text-light-on-surface-variant">Low-Stock Batch Alerts</span>
              <p className="font-headline text-headline-lg text-warning mt-1 tabular-nums">
                {metrics.lowStock} {metrics.lowStock === 1 ? 'SKU' : 'SKUs'}
              </p>
              <span className="text-label-sm text-light-on-surface-variant">
                Batches below 25 kg threshold
              </span>
            </div>
          </section>

          {/* Orders Table */}
          <section id="orders" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden scroll-mt-20">
            <div className="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Recent Orders &amp; Cashfree Settlements
              </h2>
              <div className="flex flex-wrap gap-2">
                {['all', 'Packing', 'Dispatched', 'Delivered'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={orderFilter === f}
                    onClick={() => setOrderFilter(f)}
                    className={`px-3 py-1.5 rounded text-label-md transition-colors ${
                      orderFilter === f
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {f === 'all' ? 'All' : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm min-w-[680px]">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                    <th className="py-3 px-4 font-semibold">Order ID</th>
                    <th className="py-3 px-4 font-semibold">Customer</th>
                    <th className="py-3 px-4 font-semibold">Items</th>
                    <th className="py-3 px-4 font-semibold">Amount</th>
                    <th className="py-3 px-4 font-semibold">Cashfree</th>
                    <th className="py-3 px-4 font-semibold">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {paginatedOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-light-surface-container-low/50">
                      <td className="py-3.5 px-4 font-semibold tabular-nums">
                        <Link to={`/track-order/${o.id}`} className="text-light-primary hover:underline">
                          #{o.id}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        {o.customer} ({o.city})
                      </td>
                      <td className="py-3.5 px-4 max-w-[220px] truncate">
                        {o.items.map((i) => i.name).join(' + ')}
                      </td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums">
                        {formatINR(o.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-label-sm ${
                            o.paymentStatus.startsWith('PAID')
                              ? 'bg-success text-on-success'
                              : 'bg-light-surface-container text-light-on-surface'
                          }`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Fulfillment status for order ${o.id}`}
                          value={o.adminStatus}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          className={`px-2 py-1 rounded text-label-sm font-medium border-0 cursor-pointer ${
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
          </section>

          {/* Inventory & Coupons */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section id="inventory" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4 scroll-mt-20">
              <h2 className="font-headline text-headline-sm text-light-on-surface border-b border-light-outline-variant pb-3">
                Batch Inventory &amp; Freshness
              </h2>
              <div className="flex flex-col gap-4 text-body-sm">
                {inventory.map((item) => {
                  const pct = Math.min(100, Math.round((item.stockKg / item.maxKg) * 100));
                  const isLow = item.stockKg <= 25;
                  return (
                    <div key={item.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="font-medium">
                          {item.name} <span className="text-light-on-surface-variant">(Batch #{item.batch})</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`tabular-nums font-semibold ${
                              isLow ? 'text-warning' : pct >= 60 ? 'text-success' : 'text-light-primary'
                            }`}
                          >
                            {item.stockKg} kg {isLow ? '· Reorder' : 'left'}
                          </span>
                          <div className="inline-flex border border-light-outline-variant rounded overflow-hidden">
                            <button
                              type="button"
                              onClick={() => adjustInventory(item.id, -5)}
                              aria-label={`Decrease stock for ${item.name}`}
                              className="px-2 py-0.5 hover:bg-light-surface-container-low font-semibold"
                            >
                              -
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustInventory(item.id, 10)}
                              aria-label={`Restock ${item.name}`}
                              className="px-2 py-0.5 hover:bg-light-surface-container-low font-semibold border-l border-light-outline-variant"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            isLow ? 'bg-warning' : pct >= 60 ? 'bg-success' : 'bg-light-primary'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section id="campaigns" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4 scroll-mt-20">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Active Coupon Performance
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewCoupon((v) => !v)}
                  className="text-label-md text-light-primary font-semibold hover:underline"
                >
                  {showNewCoupon ? 'Cancel' : '+ New Coupon'}
                </button>
              </div>

              {showNewCoupon && (
                <form
                  onSubmit={handleCreateCoupon}
                  className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      aria-label="New coupon code"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      placeholder="CODE (e.g. SAVE250)"
                      className="rounded border border-light-outline-variant px-2.5 py-1.5 text-body-sm bg-light-surface-container-lowest"
                    />
                    <input
                      type="number"
                      required
                      aria-label="Discount amount in rupees"
                      min={10}
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(e.target.value)}
                      placeholder="Discount ₹"
                      className="rounded border border-light-outline-variant px-2.5 py-1.5 text-body-sm bg-light-surface-container-lowest tabular-nums"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      aria-label="Coupon description"
                      value={newCouponTitle}
                      onChange={(e) => setNewCouponTitle(e.target.value)}
                      placeholder="Description (e.g. Weekend Special)"
                      className="flex-1 rounded border border-light-outline-variant px-2.5 py-1.5 text-body-sm bg-light-surface-container-lowest"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary text-label-md"
                    >
                      Create
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-3 text-body-sm">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className={`p-3 rounded border border-light-outline-variant flex items-center justify-between gap-2 ${
                      c.active ? 'bg-light-surface-container-low' : 'bg-light-surface opacity-60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-light-primary">{c.code}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            c.active
                              ? 'bg-success text-on-success'
                              : 'bg-light-surface-container-highest text-light-on-surface-variant'
                          }`}
                        >
                          {c.active ? 'ACTIVE' : 'PAUSED'}
                        </span>
                      </div>
                      <span className="block text-label-sm text-light-on-surface-variant truncate">
                        {c.adminSubtitle}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-semibold tabular-nums">{c.uses} uses</span>
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(c.code)}
                        className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm hover:border-light-primary"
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
