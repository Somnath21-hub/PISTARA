import React, { useState, useMemo } from 'react';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import TablePaginationFooter from '../components/TablePaginationFooter';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { downloadCsv, getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';
import { formatINR } from '../data/catalog';

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

function exportCouponsCsv(coupons, label = 'all') {
  const headers = ['Code', 'Title', 'Discount INR', 'Badge', 'Expiry', 'Uses', 'Status'];
  const rows = coupons.map((c) => [
    c.code,
    c.title || c.adminSubtitle || '',
    c.discount,
    c.badge || '',
    c.expiry || '',
    c.uses,
    c.active ? 'Active' : 'Paused',
  ]);
  downloadCsv(`pistara-coupons-${label}.csv`, headers, rows);
}

export default function AdminCouponsPage() {
  const { orders, inventory, coupons, toggleCouponActive, createCoupon, copyCoupon } = useStore();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('uses-desc');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1]);

  const [showNewCoupon, setShowNewCoupon] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(150);
  const [newTitle, setNewTitle] = useState('');

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const stats = useMemo(() => {
    const active = coupons.filter((c) => c.active).length;
    const paused = coupons.length - active;
    const totalUses = coupons.reduce((sum, c) => sum + (c.uses || 0), 0);
    return { all: coupons.length, active, paused, totalUses };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = coupons.filter((c) => {
      if (statusFilter === 'active' && !c.active) return false;
      if (statusFilter === 'paused' && c.active) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.adminSubtitle && c.adminSubtitle.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'uses-desc') sorted.sort((a, b) => (b.uses || 0) - (a.uses || 0));
    if (sortBy === 'discount-desc') sorted.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    if (sortBy === 'discount-asc') sorted.sort((a, b) => (a.discount || 0) - (b.discount || 0));
    if (sortBy === 'code-asc') sorted.sort((a, b) => a.code.localeCompare(b.code));
    return sorted;
  }, [coupons, statusFilter, search, sortBy]);

  const {
    page,
    setPage,
    paginatedItems,
  } = usePagination(filteredCoupons, pageSize, [statusFilter, search, sortBy, pageSize]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (createCoupon({ code: newCode, discount: newDiscount, title: newTitle })) {
      setNewCode('');
      setNewDiscount(150);
      setNewTitle('');
      setShowNewCoupon(false);
    }
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSearch('');
    setSortBy('uses-desc');
  };

  const controlClass =
    'w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Coupons & Offers — Merchant Console | Pistara"
        description="Create, pause, enable, and monitor Pistara promotional coupon codes."
        path="/admin/coupons"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="coupons"
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Coupons' },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {stats.active} active · {stats.totalUses.toLocaleString('en-IN')} total uses
            </span>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-5">
          <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                Coupons &amp; Offers
              </h1>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                Launch promotional codes, pause or enable campaigns, and track redemptions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewCoupon((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors shrink-0 self-start sm:self-auto"
            >
              <Icon name={showNewCoupon ? 'close' : 'add'} className="text-title-md" />
              <span>{showNewCoupon ? 'Cancel' : 'New Coupon'}</span>
            </button>
          </section>

          {/* Inline Create Coupon Form */}
          {showNewCoupon && (
            <form
              onSubmit={handleCreate}
              className="bg-light-surface-container-lowest border-2 border-light-primary/30 rounded-lg p-5 shadow-sm flex flex-col gap-4 animate-fade-in"
            >
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Create New Coupon
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm font-medium text-light-on-surface-variant">Coupon Code</span>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SAVE250"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm font-semibold tracking-wider focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm font-medium text-light-on-surface-variant">Discount Amount (₹)</span>
                  <input
                    type="number"
                    required
                    min={10}
                    value={newDiscount}
                    onChange={(e) => setNewDiscount(e.target.value)}
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm tabular-nums focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm font-medium text-light-on-surface-variant">Description</span>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Weekend Harvest Special"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewCoupon(false)}
                  className="px-4 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium hover:border-light-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container"
                >
                  Create Coupon
                </button>
              </div>
            </form>
          )}

          {/* Summary Cards */}
          <section aria-label="Coupon summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { key: 'all', label: 'All Coupons', count: stats.all, sub: 'Total codes', icon: 'sell', badgeClass: 'bg-light-primary/10 text-light-primary', interactive: true },
              { key: 'active', label: 'Active', count: stats.active, sub: 'Live at checkout', icon: 'check_circle', badgeClass: 'bg-success/10 text-success', interactive: true },
              { key: 'paused', label: 'Paused', count: stats.paused, sub: 'Disabled codes', icon: 'pause_circle', badgeClass: 'bg-light-surface-container text-light-on-surface-variant', interactive: true },
              { key: 'uses', label: 'Total Redemptions', count: stats.totalUses.toLocaleString('en-IN'), sub: 'All-time uses', icon: 'redeem', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container', interactive: false },
            ].map((card) => {
              if (!card.interactive) {
                return (
                  <div
                    key={card.key}
                    className="rounded-lg p-4 bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="block text-label-md font-medium text-light-on-surface-variant">{card.label}</span>
                      <span className="block font-headline text-headline-lg text-light-on-surface leading-tight mt-0.5 tabular-nums">{card.count}</span>
                      <span className="block text-label-sm text-light-on-surface-variant mt-0.5">{card.sub}</span>
                    </div>
                    <span className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${card.badgeClass}`}>
                      <Icon name={card.icon} className="text-title-md" />
                    </span>
                  </div>
                );
              }
              const active = statusFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(card.key)}
                  className={`text-left rounded-lg p-4 flex items-center justify-between gap-3 transition-all ${
                    active
                      ? 'bg-light-surface-container-lowest border-2 border-light-primary shadow-md'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary shadow-sm'
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`block text-label-md font-medium ${active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>{card.label}</span>
                    <span className="block font-headline text-headline-lg text-light-on-surface leading-tight mt-0.5 tabular-nums">{card.count}</span>
                    <span className="block text-label-sm text-light-on-surface-variant mt-0.5">{card.sub}</span>
                  </div>
                  <span className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${card.badgeClass}`}>
                    <Icon name={card.icon} className="text-title-md" />
                  </span>
                </button>
              );
            })}
          </section>

          {/* Filter & Sort Toolbar */}
          <section
            aria-label="Coupon filters"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 sm:p-4 shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
              <div className="relative lg:col-span-6">
                <Icon
                  name="search"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-sm pointer-events-none"
                />
                <input
                  type="search"
                  aria-label="Search coupons by code or description"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search coupon code or description..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
                />
              </div>

              <div className="lg:col-span-4">
                <select
                  aria-label="Sort coupons"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={controlClass}
                >
                  <option value="uses-desc">Sort: Most Used</option>
                  <option value="discount-desc">Sort: Highest Discount</option>
                  <option value="discount-asc">Sort: Lowest Discount</option>
                  <option value="code-asc">Sort: Code A–Z</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => exportCouponsCsv(filteredCoupons, statusFilter)}
                  disabled={filteredCoupons.length === 0}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-semibold text-light-primary hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
                >
                  <Icon name="download" className="text-body-md" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </section>

          {/* Coupons Table */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {statusFilter === 'all' ? 'All Coupons' : statusFilter === 'active' ? 'Active Coupons' : 'Paused Coupons'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant tabular-nums">
                  {filteredCoupons.length} {filteredCoupons.length === 1 ? 'code' : 'codes'}
                </span>
              </div>
              {(statusFilter !== 'all' || search.trim()) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-label-sm font-semibold text-light-primary hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            {filteredCoupons.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center">
                  <Icon name="sell" className="text-headline-md text-light-outline" />
                </span>
                <div>
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    No matching coupons
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Try clearing your search or creating a new promotional code.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-1 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm min-w-[780px]">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        <th className="py-3 px-4 font-semibold">Code</th>
                        <th className="py-3 px-4 font-semibold">Offer</th>
                        <th className="py-3 px-4 font-semibold text-right">Discount</th>
                        <th className="py-3 px-4 font-semibold">Rule / Expiry</th>
                        <th className="py-3 px-4 font-semibold text-right">Uses</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {paginatedItems.map((c) => (
                        <tr
                          key={c.code}
                          className={`hover:bg-light-surface-container-low/60 transition-colors ${
                            c.active ? 'border-l-2 border-l-success' : 'opacity-70'
                          }`}
                        >
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <code className="font-body font-semibold text-title-sm text-light-primary tracking-wide">
                                {c.code}
                              </code>
                              <button
                                type="button"
                                onClick={() => copyCoupon(c.code)}
                                aria-label={`Copy coupon code ${c.code}`}
                                className="p-1 rounded hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-primary transition-colors"
                              >
                                <Icon name="content_copy" className="text-[14px]" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 max-w-[260px]">
                            <span className="font-medium text-light-on-surface block truncate">
                              {c.title}
                            </span>
                            <span className="text-label-sm text-light-on-surface-variant block truncate">
                              {c.adminSubtitle}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                            <span className="font-semibold text-light-primary">{formatINR(c.discount)}</span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="text-body-sm text-light-on-surface-variant">{c.expiry}</span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums font-semibold text-light-on-surface">
                            {(c.uses || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                                c.active
                                  ? 'bg-success/10 text-success border border-success/25'
                                  : 'bg-light-surface-container-highest text-light-on-surface-variant'
                              }`}
                            >
                              {c.active ? 'Active' : 'Paused'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => toggleCouponActive(c.code)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-on-surface hover:border-light-primary transition-colors"
                            >
                              {c.active ? 'Pause' : 'Enable'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <TablePaginationFooter
                  currentPage={page}
                  totalItems={filteredCoupons.length}
                  pageSize={pageSize}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  onPageSizeChange={setPageSize}
                  onPageChange={setPage}
                  itemLabel="coupons"
                  selectAriaLabel="Coupons per page"
                />
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
