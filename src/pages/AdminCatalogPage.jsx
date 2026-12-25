import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import TablePaginationFooter from '../components/TablePaginationFooter';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { getPackPricePair, getPackSizes } from '../utils/productPrices';
import { downloadCsv, getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

const CATEGORY_LABELS = {
  almonds: 'Almonds',
  cashews: 'Cashews',
  pistachios: 'Pistachios & Walnuts',
  dried: 'Dates, Figs & Raisins',
  snacks: 'Seeds & Healthy Snacks',
};

function exportCatalogCsv(products, label = 'all') {
  const allPackSizes = [...new Set(products.flatMap((p) => getPackSizes(p)))];
  const headers = ['ID', 'Slug', 'Name', 'Category', 'Origin', 'Badge', ...allPackSizes, 'In Stock'];
  const rows = products.map((p) => [
    p.id,
    p.slug,
    p.name,
    CATEGORY_LABELS[p.catalogCategory] || p.catalogCategory,
    p.origin,
    p.badge || '',
    ...allPackSizes.map((sz) => p.prices?.[sz]?.[0] ?? ''),
    p.inStock ? 'Yes' : 'No',
  ]);
  downloadCsv(`pistara-catalog-${label}.csv`, headers, rows);
}

export default function AdminCatalogPage() {
  const { orders, inventory, products, categories, toggleProductStock } = useStore();

  const categoryLabels = useMemo(() => {
    const map = { ...CATEGORY_LABELS };
    for (const c of categories) {
      if (c.filterCat && c.filterCat !== 'all' && !map[c.filterCat]) map[c.filterCat] = c.name;
      if (c.id && !map[c.id]) map[c.id] = c.name;
    }
    return map;
  }, [categories]);

  const [stockFilter, setStockFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1]);

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const stats = useMemo(() => {
    const inStock = products.filter((p) => p.inStock).length;
    const outOfStock = products.length - inStock;
    const categories = new Set(products.map((p) => p.catalogCategory).filter(Boolean)).size;
    return { all: products.length, inStock, outOfStock, categories };
  }, [products]);

  const categoryOptions = useMemo(
    () =>
      [
        ...new Set([
          ...products.map((p) => p.catalogCategory).filter(Boolean),
          ...categories
            .filter((c) => c.filterCat && c.filterCat !== 'all')
            .map((c) => c.filterCat),
        ]),
      ].sort(),
    [products, categories]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (stockFilter === 'in-stock' && !p.inStock) return false;
      if (stockFilter === 'out-of-stock' && p.inStock) return false;
      if (categoryFilter !== 'all' && p.catalogCategory !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.origin && p.origin.toLowerCase().includes(q)) ||
        (p.badge && p.badge.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'popular') sorted.sort((a, b) => (a.popularityRank ?? 99) - (b.popularityRank ?? 99));
    if (sortBy === 'price-asc') sorted.sort((a, b) => getPackPricePair(a).price - getPackPricePair(b).price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => getPackPricePair(b).price - getPackPricePair(a).price);
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, stockFilter, categoryFilter, search, sortBy]);

  const {
    page,
    setPage,
    paginatedItems,
  } = usePagination(filteredProducts, pageSize, [stockFilter, categoryFilter, search, sortBy, pageSize]);

  const clearFilters = () => {
    setStockFilter('all');
    setCategoryFilter('all');
    setSearch('');
    setSortBy('popular');
  };

  const controlClass =
    'w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Product Catalog — Merchant Console | Pistara"
        description="Create, edit, update pricing, pack sizes, nutrition, and images for Pistara products."
        path="/admin/catalog"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="catalog"
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Catalog' },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {stats.inStock} in stock · {stats.categories} categories
            </span>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-5">
          <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                Product Catalog
              </h1>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                Create new dry fruit SKUs, edit pack pricing, nutrition, specs, and gallery images.
              </p>
            </div>
            <Link
              to="/admin/catalog/new"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors shrink-0 self-start sm:self-auto"
            >
              <Icon name="add" className="text-title-md" />
              <span>Add Product</span>
            </Link>
          </section>

          {/* KPI Cards */}
          <section aria-label="Catalog summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { key: 'all', label: 'All Products', count: stats.all, sub: 'Total catalog SKUs', icon: 'storefront', badgeClass: 'bg-light-primary/10 text-light-primary', interactive: true },
              { key: 'in-stock', label: 'In Stock', count: stats.inStock, sub: 'Available online', icon: 'check_circle', badgeClass: 'bg-success/10 text-success', interactive: true },
              { key: 'out-of-stock', label: 'Out of Stock', count: stats.outOfStock, sub: 'Hidden/paused', icon: 'warning', badgeClass: 'bg-warning/15 text-warning', interactive: true },
              { key: 'cats', label: 'Categories', count: stats.categories, sub: 'Active collections', icon: 'category', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container', interactive: false },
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
              const active = stockFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStockFilter(card.key)}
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
            aria-label="Catalog filters"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 sm:p-4 shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
              <div className="relative lg:col-span-5">
                <Icon
                  name="search"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-sm pointer-events-none"
                />
                <input
                  type="search"
                  aria-label="Search catalog by name, ID, slug, or origin"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product name, SKU, origin, badge..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
                />
              </div>

              <div className="lg:col-span-3">
                <select
                  aria-label="Filter catalog by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className={controlClass}
                >
                  <option value="all">All Categories</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {categoryLabels[cat] || cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label="Sort catalog products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={controlClass}
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="price-asc">Price: Low–High</option>
                  <option value="price-desc">Price: High–Low</option>
                  <option value="name-asc">Name: A–Z</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => exportCatalogCsv(filteredProducts, stockFilter)}
                  disabled={filteredProducts.length === 0}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-semibold text-light-primary hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
                >
                  <Icon name="download" className="text-body-md" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </section>

          {/* Products Table */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  All Products
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant tabular-nums">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
                </span>
              </div>
              {(stockFilter !== 'all' || categoryFilter !== 'all' || search.trim()) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-label-sm font-semibold text-light-primary hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center">
                  <Icon name="search_off" className="text-headline-md text-light-outline" />
                </span>
                <div>
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    No matching products
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Try clearing your search or adding a new product to the catalog.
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
                  <table className="w-full text-left border-collapse text-body-sm min-w-[820px]">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        <th className="py-3 px-4 font-semibold">Product</th>
                        <th className="py-3 px-4 font-semibold">Category &amp; Origin</th>
                        <th className="py-3 px-4 font-semibold text-right">Base Pack</th>
                        <th className="py-3 px-4 font-semibold text-right">Top / 1kg Pack</th>
                        <th className="py-3 px-4 font-semibold">Availability</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {paginatedItems.map((p) => {
                        const packSizes = getPackSizes(p);
                        const basePack = getPackPricePair(p);
                        const topKey = packSizes.includes('1kg')
                          ? '1kg'
                          : packSizes.length > 1
                          ? packSizes[packSizes.length - 1]
                          : null;
                        const topPack = topKey && topKey !== basePack.packSize ? getPackPricePair(p, topKey) : null;
                        return (
                          <tr
                            key={p.id}
                            className={`hover:bg-light-surface-container-low/60 transition-colors ${
                              p.inStock ? 'border-l-2 border-l-success' : 'border-l-2 border-l-warning opacity-75'
                            }`}
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <Link to={`/admin/catalog/${p.id}/edit`} className="shrink-0">
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    width={48}
                                    height={48}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-12 h-12 rounded-md object-cover border border-light-outline-variant bg-light-surface-container-low"
                                  />
                                </Link>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Link
                                      to={`/admin/catalog/${p.id}/edit`}
                                      className="font-semibold text-light-primary hover:underline truncate"
                                    >
                                      {p.name}
                                    </Link>
                                    {p.badge && (
                                      <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium">
                                        {p.badge}
                                      </span>
                                    )}
                                  </div>
                                  <span className="block text-label-sm text-light-on-surface-variant truncate">
                                    ID: {p.id} · /{p.slug}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-medium text-light-on-surface block">
                                {categoryLabels[p.catalogCategory] || p.catalogCategory}
                              </span>
                              <span className="text-label-sm text-light-on-surface-variant">
                                {p.origin}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                              <span className="font-semibold text-light-primary block">
                                {basePack.price ? formatINR(basePack.price) : '—'}
                              </span>
                              <span className="text-label-sm text-light-on-surface-variant">
                                {basePack.packSize} · {packSizes.length} {packSizes.length === 1 ? 'pack' : 'packs'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                              {topPack?.price ? (
                                <>
                                  <span className="font-medium text-light-on-surface block">
                                    {formatINR(topPack.price)}
                                  </span>
                                  <span className="text-label-sm text-light-on-surface-variant">
                                    {topPack.packSize}
                                  </span>
                                </>
                              ) : (
                                <span className="text-light-on-surface-variant">—</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => toggleProductStock(p.id)}
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-semibold border transition-colors ${
                                  p.inStock
                                    ? 'bg-success/10 text-success border-success/25 hover:bg-success/20'
                                    : 'bg-warning/15 text-warning border-warning/30 hover:bg-warning/25'
                                }`}
                              >
                                {p.inStock ? 'In Stock' : 'Out of Stock'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  to={`/product/${p.slug}`}
                                  aria-label={`View live product ${p.name}`}
                                  title="View storefront page"
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                                >
                                  <Icon name="open_in_new" className="text-[15px]" />
                                </Link>
                                <Link
                                  to={`/admin/catalog/${p.id}/edit`}
                                  aria-label={`Edit product ${p.name}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                                >
                                  <Icon name="edit" className="text-[15px]" />
                                  <span>Edit</span>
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
                  totalItems={filteredProducts.length}
                  pageSize={pageSize}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  onPageSizeChange={setPageSize}
                  onPageChange={setPage}
                  itemLabel="products"
                  selectAriaLabel="Products per page"
                />
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
