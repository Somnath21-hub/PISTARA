import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import TablePaginationFooter from '../components/TablePaginationFooter';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { getInventoryImage } from '../utils/inventoryImages';
import { downloadCsv, getPendingDispatchCount, getStockStatus } from '../utils/adminHelpers';

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

function exportInventoryCsv(items, label = 'all') {
  const headers = ['SKU ID', 'Product Name', 'Batch', 'Unit', 'Stock', 'Max Capacity', 'Fill %', 'Status'];
  const rows = items.map((item) => {
    const info = getStockStatus(item);
    return [item.id, item.name, item.batch, item.unit || 'kg', item.stockKg, item.maxKg, `${info.pct}%`, info.label];
  });
  downloadCsv(`pistara-inventory-${label}.csv`, headers, rows);
}

const SUMMARY_CARDS = [
  { key: 'all', label: 'All Batches', icon: 'inventory_2', badgeClass: 'bg-light-primary/10 text-light-primary' },
  { key: 'healthy', label: 'Healthy', icon: 'check_circle', badgeClass: 'bg-success/10 text-success' },
  { key: 'moderate', label: 'Moderate', icon: 'analytics', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container' },
  { key: 'low', label: 'Low Stock', icon: 'warning', badgeClass: 'bg-warning/15 text-warning' },
];

export default function AdminInventoryPage() {
  const { orders, inventory, adjustInventory } = useStore();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('stock-asc');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1]);

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);

  const stats = useMemo(() => {
    let healthy = 0;
    let moderate = 0;
    let low = 0;
    let totalKg = 0;
    let maxTotalKg = 0;
    for (const item of inventory) {
      const s = getStockStatus(item);
      if (s.key === 'low') low += 1;
      else if (s.key === 'healthy') healthy += 1;
      else moderate += 1;
      totalKg += item.stockKg;
      maxTotalKg += item.maxKg;
    }
    return { all: inventory.length, healthy, moderate, low, totalKg, maxTotalKg };
  }, [inventory]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = inventory.filter((item) => {
      const status = getStockStatus(item);
      if (statusFilter !== 'all' && status.key !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.batch.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'stock-asc') sorted.sort((a, b) => a.stockKg - b.stockKg);
    if (sortBy === 'stock-desc') sorted.sort((a, b) => b.stockKg - a.stockKg);
    if (sortBy === 'pct-asc') sorted.sort((a, b) => getStockStatus(a).pct - getStockStatus(b).pct);
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [inventory, statusFilter, search, sortBy]);

  const {
    page,
    setPage,
    paginatedItems,
  } = usePagination(filteredItems, pageSize, [statusFilter, search, sortBy, pageSize]);

  const clearFilters = () => {
    setStatusFilter('all');
    setSearch('');
    setSortBy('stock-asc');
  };

  const controlClass =
    'w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Inventory — Merchant Console | Pistara"
        description="Monitor and adjust cold-chain dry fruit batch inventory levels."
        path="/admin/inventory"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="inventory"
        pendingCount={pendingCount}
        lowStockCount={stats.low}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Inventory' },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
              <span className={`w-1.5 h-1.5 rounded-full ${stats.low > 0 ? 'bg-warning' : 'bg-success'}`} />
              {stats.totalKg} kg in stock · {stats.low} low stock
            </span>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-5">
          <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                Batch Inventory
              </h1>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                Track cold-chain stock levels across harvests, adjust stock, or open a batch for full history.
              </p>
            </div>
            <Link
              to="/admin/inventory/new"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors shrink-0 self-start sm:self-auto"
            >
              <Icon name="add" className="text-title-md" />
              <span>Add Batch</span>
            </Link>
          </section>

          {/* Interactive Status Summary Cards */}
          <section aria-label="Inventory status counts" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {SUMMARY_CARDS.map((card) => {
              const active = statusFilter === card.key;
              const count = stats[card.key];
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
                    <span className={`block text-label-md font-medium ${active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                      {card.label}
                    </span>
                    <span className="block font-headline text-headline-lg text-light-on-surface leading-tight mt-0.5 tabular-nums">
                      {count}
                    </span>
                    <span className="block text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                      {card.key === 'all' ? `${stats.totalKg} / ${stats.maxTotalKg} kg` : `${card.key === 'low' ? '≤ 25 kg' : card.key === 'healthy' ? '≥ 60% full' : '26 kg – 59%'}`}
                    </span>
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
            aria-label="Inventory filters"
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
                  aria-label="Search inventory by product name or batch code"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product name or batch code..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
                />
              </div>

              <div className="lg:col-span-4">
                <select
                  aria-label="Sort inventory batches"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={controlClass}
                >
                  <option value="stock-asc">Sort: Lowest Stock First</option>
                  <option value="stock-desc">Sort: Highest Stock First</option>
                  <option value="pct-asc">Sort: Lowest Capacity %</option>
                  <option value="name-asc">Sort: Product Name A–Z</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => exportInventoryCsv(filteredItems, statusFilter)}
                  disabled={filteredItems.length === 0}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-semibold text-light-primary hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
                >
                  <Icon name="download" className="text-body-md" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </section>

          {/* Inventory Table */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {statusFilter === 'all' ? 'All Batches' : `${SUMMARY_CARDS.find((c) => c.key === statusFilter)?.label} Batches`}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant tabular-nums">
                  {filteredItems.length} {filteredItems.length === 1 ? 'SKU' : 'SKUs'}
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

            {filteredItems.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center">
                  <Icon name="inventory_2" className="text-headline-md text-light-outline" />
                </span>
                <div>
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    No matching inventory batches
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Try clearing your search or selecting a different stock status.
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
                  <table className="w-full text-left border-collapse text-body-sm min-w-[740px]">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        <th className="py-3 px-4 font-semibold">Product &amp; Batch</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Capacity Level</th>
                        <th className="py-3 px-4 font-semibold text-right">Stock</th>
                        <th className="py-3 px-4 font-semibold text-right">Quick Adjust</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {paginatedItems.map((item) => {
                        const status = getStockStatus(item);
                        const isLow = status.key === 'low';
                        const isHealthy = status.key === 'healthy';
                        return (
                          <tr
                            key={item.id}
                            className={`transition-colors hover:bg-light-surface-container-low/60 ${
                              isLow ? 'border-l-2 border-l-warning bg-warning/5' : isHealthy ? 'border-l-2 border-l-success' : 'border-l-2 border-l-gold-accent'
                            }`}
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <Link to={`/admin/inventory/${item.id}`} className="shrink-0">
                                  <img
                                    src={getInventoryImage(item)}
                                    alt={item.name}
                                    width={48}
                                    height={48}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-12 h-12 rounded-md object-cover border border-light-outline-variant bg-light-surface-container-low"
                                  />
                                </Link>
                                <div className="min-w-0">
                                  <Link
                                    to={`/admin/inventory/${item.id}`}
                                    className="font-semibold text-light-primary hover:underline block truncate"
                                  >
                                    {item.name}
                                  </Link>
                                  <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                                    Batch #{item.batch} · Max {item.maxKg} {item.unit || 'kg'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                                  isLow
                                    ? 'bg-warning/15 text-warning border border-warning/30'
                                    : isHealthy
                                    ? 'bg-success/10 text-success border border-success/25'
                                    : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                                }`}
                              >
                                {status.label}
                              </span>
                            </td>
                            <td className="py-4 px-4 min-w-[200px]">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                                  <div
                                    className={`h-2.5 rounded-full transition-all duration-300 ${
                                      isLow ? 'bg-warning' : isHealthy ? 'bg-success' : 'bg-light-primary'
                                    }`}
                                    style={{ width: `${status.pct}%` }}
                                  />
                                </div>
                                <span className="text-label-sm font-semibold tabular-nums text-light-on-surface-variant w-10 text-right">
                                  {status.pct}%
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right whitespace-nowrap tabular-nums">
                              <span
                                className={`text-title-sm font-semibold ${
                                  isLow ? 'text-warning' : isHealthy ? 'text-success' : 'text-light-primary'
                                }`}
                              >
                                {item.stockKg} {item.unit || 'kg'}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex border border-light-outline-variant rounded-md bg-light-surface-container-lowest overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => adjustInventory(item.id, -5)}
                                  aria-label={`Decrease stock for ${item.name} by 5kg`}
                                  className="px-2.5 py-1.5 text-label-sm font-semibold hover:bg-light-surface-container transition-colors"
                                >
                                  −5
                                </button>
                                <button
                                  type="button"
                                  onClick={() => adjustInventory(item.id, 10)}
                                  aria-label={`Restock ${item.name} by 10kg`}
                                  className="px-2.5 py-1.5 text-label-sm font-semibold bg-light-primary text-light-on-primary hover:bg-light-primary-container border-l border-light-outline-variant transition-colors"
                                >
                                  +10
                                </button>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  to={`/admin/inventory/${item.id}/edit`}
                                  aria-label={`Edit batch ${item.batch}`}
                                  title={`Edit ${item.name}`}
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                                >
                                  <Icon name="edit" className="text-[15px]" />
                                </Link>
                                <Link
                                  to={`/admin/inventory/${item.id}`}
                                  aria-label={`View batch ${item.batch}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                                >
                                  <Icon name="visibility" className="text-[15px]" />
                                  <span>View</span>
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <TablePaginationFooter
                  currentPage={page}
                  totalItems={filteredItems.length}
                  pageSize={pageSize}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  onPageSizeChange={setPageSize}
                  onPageChange={setPage}
                  itemLabel="batches"
                  selectAriaLabel="Batches per page"
                />
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
