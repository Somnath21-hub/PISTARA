import React, { useState, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import TablePaginationFooter from '../components/TablePaginationFooter';
import usePagination from '../hooks/usePagination';
import useDialogBehavior from '../hooks/useDialogBehavior';
import { useStore } from '../context/StoreContext';
import { INVENTORY_IMAGE_OPTIONS } from '../utils/inventoryImages';
import { downloadCsv, getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];
const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

function slugify(str = '') {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getLinkedProductCount(cat, products) {
  if (cat.filterCat === 'all') return products.length;
  return products.filter((p) => p.catalogCategory === cat.filterCat).length;
}

function exportCategoriesCsv(categories, products, label = 'all') {
  const headers = ['ID', 'Name', 'Subtitle', 'Filter Target', 'Products', 'Homepage', 'Status'];
  const rows = categories.map((c) => [
    c.id,
    c.name,
    c.subtitle || '',
    c.filterCat || c.id,
    getLinkedProductCount(c, products),
    c.showOnHome !== false ? 'Yes' : 'No',
    c.active !== false ? 'Active' : 'Hidden',
  ]);
  downloadCsv(`pistara-categories-${label}.csv`, headers, rows);
}

const FILTER_TARGET_PRESETS = [
  { value: 'almonds', label: 'Almonds (almonds)' },
  { value: 'cashews', label: 'Cashews (cashews)' },
  { value: 'pistachios', label: 'Pistachios & Walnuts (pistachios)' },
  { value: 'dried', label: 'Dates, Figs & Raisins (dried)' },
  { value: 'snacks', label: 'Seeds & Healthy Snacks (snacks)' },
  { value: 'all', label: 'All Products (all)' },
];

export default function AdminCategoriesPage() {
  const {
    orders,
    inventory,
    products,
    categories,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    deleteCategory,
  } = useStore();

  const [statusFilter, setStatusFilter] = useState('all');
  const [placementFilter, setPlacementFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [name, setName] = useState('');
  const [catId, setCatId] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [image, setImage] = useState('/images/almonds.webp');
  const [active, setActive] = useState(true);
  const [showOnHome, setShowOnHome] = useState(true);
  const [formErrors, setFormErrors] = useState({});
  const [uploadError, setUploadError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const closeBtnRef = useRef(null);
  const fileInputRef = useRef(null);

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const stats = useMemo(() => {
    const activeCount = categories.filter((c) => c.active !== false).length;
    const hiddenCount = categories.length - activeCount;
    const onHomeCount = categories.filter((c) => c.active !== false && c.showOnHome !== false).length;
    return { all: categories.length, active: activeCount, hidden: hiddenCount, onHome: onHomeCount };
  }, [categories]);

  const filterTargetOptions = useMemo(() => {
    const map = new Map(FILTER_TARGET_PRESETS.map((p) => [p.value, p.label]));
    for (const c of categories) {
      if (c.filterCat && !map.has(c.filterCat)) map.set(c.filterCat, `${c.name} (${c.filterCat})`);
    }
    for (const p of products) {
      if (p.catalogCategory && !map.has(p.catalogCategory)) {
        map.set(p.catalogCategory, p.catalogCategory);
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [categories, products]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = categories.filter((c) => {
      const isAct = c.active !== false;
      const isHome = c.showOnHome !== false;
      if (statusFilter === 'active' && !isAct) return false;
      if (statusFilter === 'hidden' && isAct) return false;
      if (placementFilter === 'home' && !isHome) return false;
      if (placementFilter === 'shop' && isHome) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.subtitle && c.subtitle.toLowerCase().includes(q)) ||
        (c.filterCat && c.filterCat.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'name-desc') sorted.sort((a, b) => b.name.localeCompare(a.name));
    if (sortBy === 'products-desc') {
      sorted.sort((a, b) => getLinkedProductCount(b, products) - getLinkedProductCount(a, products));
    }
    return sorted;
  }, [categories, products, statusFilter, placementFilter, search, sortBy]);

  const {
    page,
    setPage,
    paginatedItems,
  } = usePagination(filteredCategories, pageSize, [statusFilter, placementFilter, search, sortBy, pageSize]);

  const openCreateModal = () => {
    setEditingCat(null);
    setName('');
    setCatId('');
    setSubtitle('');
    setFilterCat('');
    setImage('/images/almonds.webp');
    setActive(true);
    setShowOnHome(true);
    setFormErrors({});
    setUploadError('');
    setConfirmDelete(false);
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setName(cat.name || '');
    setCatId(cat.id || '');
    setSubtitle(cat.subtitle || '');
    setFilterCat(cat.filterCat || cat.id || '');
    setImage(cat.image || '/images/almonds.webp');
    setActive(cat.active !== false);
    setShowOnHome(cat.showOnHome !== false);
    setFormErrors({});
    setUploadError('');
    setConfirmDelete(false);
    setModalOpen(true);
  };

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setConfirmDelete(false);
    setFormErrors({});
    setUploadError('');
  }, []);

  useDialogBehavior(modalOpen, closeModal, closeBtnRef);

  const handleNameChange = (val) => {
    setName(val);
    if (!editingCat) {
      const nextSlug = slugify(val);
      if (!catId || catId === slugify(name)) setCatId(nextSlug);
      if (!filterCat || filterCat === slugify(name)) setFilterCat(nextSlug);
    }
    setFormErrors((prev) => ({ ...prev, name: undefined }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Image exceeds the 2 MB limit.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    const cleanName = name.trim();
    const cleanId = slugify(catId || cleanName);
    if (!cleanName) errs.name = 'Enter a category name.';
    if (!cleanId) errs.id = 'Enter a valid category ID / slug.';
    if (!editingCat && categories.some((c) => c.id === cleanId)) {
      errs.id = `Category ID "${cleanId}" already exists.`;
    }
    if (!image) errs.image = 'Select or upload a category image.';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const payload = {
      id: cleanId,
      name: cleanName,
      subtitle: subtitle.trim(),
      image,
      filterCat: slugify(filterCat) || cleanId,
      active,
      showOnHome,
    };

    if (editingCat) {
      if (updateCategory(editingCat.id, payload)) closeModal();
    } else {
      if (createCategory(payload)) closeModal();
    }
  };

  const handleDelete = () => {
    if (!editingCat) return;
    deleteCategory(editingCat.id);
    closeModal();
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setPlacementFilter('all');
    setSearch('');
    setSortBy('default');
  };

  const controlClass =
    'w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors';

  const inputClass = (field) =>
    `w-full rounded-md border bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary transition-colors ${
      formErrors[field] ? 'border-light-error' : 'border-light-outline-variant'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Categories — Merchant Console | Pistara"
        description="Manage Pistara storefront categories, images, homepage placement, and shop filter mapping."
        path="/admin/categories"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="categories"
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Categories' },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {stats.active} active · {stats.onHome} on homepage
            </span>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-5">
          <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                Categories
              </h1>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                Organize dry fruit collections, upload cover images, and control homepage &amp; shop visibility.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              aria-haspopup="dialog"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors shrink-0 self-start sm:self-auto"
            >
              <Icon name="add" className="text-title-md" />
              <span>Add Category</span>
            </button>
          </section>

          {/* KPI Cards */}
          <section aria-label="Category summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { key: 'all', label: 'All Categories', count: stats.all, sub: 'Total collections', icon: 'category', badgeClass: 'bg-light-primary/10 text-light-primary', interactive: true },
              { key: 'active', label: 'Active', count: stats.active, sub: 'Visible in store', icon: 'check_circle', badgeClass: 'bg-success/10 text-success', interactive: true },
              { key: 'hidden', label: 'Hidden', count: stats.hidden, sub: 'Paused from store', icon: 'visibility_off', badgeClass: 'bg-warning/15 text-warning', interactive: true },
              { key: 'home', label: 'On Homepage', count: stats.onHome, sub: 'Shown in Home grid', icon: 'home', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container', interactive: false },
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
              const isAct = statusFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  aria-pressed={isAct}
                  onClick={() => setStatusFilter(card.key)}
                  className={`text-left rounded-lg p-4 flex items-center justify-between gap-3 transition-all ${
                    isAct
                      ? 'bg-light-surface-container-lowest border-2 border-light-primary shadow-md'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary shadow-sm'
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`block text-label-md font-medium ${isAct ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>{card.label}</span>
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
            aria-label="Category filters"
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
                  aria-label="Search categories by name, ID, subtitle, or filter key"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search category name, subtitle, slug..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
                />
              </div>

              <div className="lg:col-span-3">
                <select
                  aria-label="Filter categories by placement"
                  value={placementFilter}
                  onChange={(e) => setPlacementFilter(e.target.value)}
                  className={controlClass}
                >
                  <option value="all">All Placements</option>
                  <option value="home">Homepage + Shop</option>
                  <option value="shop">Shop Only</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label="Sort categories"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={controlClass}
                >
                  <option value="default">Sort: Default</option>
                  <option value="name-asc">Name: A–Z</option>
                  <option value="name-desc">Name: Z–A</option>
                  <option value="products-desc">Most Products</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => exportCategoriesCsv(filteredCategories, products, statusFilter)}
                  disabled={filteredCategories.length === 0}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-semibold text-light-primary hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
                >
                  <Icon name="download" className="text-body-md" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </section>

          {/* Categories Table */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  All Categories
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant tabular-nums">
                  {filteredCategories.length} {filteredCategories.length === 1 ? 'category' : 'categories'}
                </span>
              </div>
              {(statusFilter !== 'all' || placementFilter !== 'all' || search.trim()) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-label-sm font-semibold text-light-primary hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            {filteredCategories.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center">
                  <Icon name="category" className="text-headline-md text-light-outline" />
                </span>
                <div>
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    No matching categories
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Try clearing your filters or create a new category.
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
                        <th className="py-3 px-4 font-semibold">Category</th>
                        <th className="py-3 px-4 font-semibold">Filter Key</th>
                        <th className="py-3 px-4 font-semibold text-right">Products</th>
                        <th className="py-3 px-4 font-semibold">Placement</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {paginatedItems.map((cat) => {
                        const isAct = cat.active !== false;
                        const isHome = cat.showOnHome !== false;
                        const productCount = getLinkedProductCount(cat, products);
                        const shopUrl = cat.filterCat === 'all' ? '/shop' : `/shop?cat=${cat.filterCat || cat.id}`;
                        return (
                          <tr
                            key={cat.id}
                            className={`hover:bg-light-surface-container-low/60 transition-colors ${
                              isAct ? 'border-l-2 border-l-success' : 'border-l-2 border-l-warning opacity-75'
                            }`}
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(cat)}
                                  className="shrink-0 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low"
                                  aria-label={`Edit ${cat.name}`}
                                >
                                  <img
                                    src={cat.image || '/images/almonds.webp'}
                                    alt={cat.name}
                                    width={48}
                                    height={48}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-12 h-12 object-cover"
                                  />
                                </button>
                                <div className="min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(cat)}
                                    className="font-semibold text-light-primary hover:underline truncate block text-left"
                                  >
                                    {cat.name}
                                  </button>
                                  <span className="block text-label-sm text-light-on-surface-variant truncate">
                                    {cat.subtitle || 'No subtitle'} · ID: {cat.id}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="inline-flex px-2.5 py-0.5 rounded bg-light-surface-container text-label-sm font-medium text-light-on-surface">
                                {cat.filterCat || cat.id}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                              <span className="font-semibold text-light-on-surface">{productCount}</span>
                              <span className="text-label-sm text-light-on-surface-variant ml-1">
                                {productCount === 1 ? 'SKU' : 'SKUs'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                                  isHome
                                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                                    : 'bg-light-surface-container text-light-on-surface-variant'
                                }`}
                              >
                                {isHome ? 'Homepage + Shop' : 'Shop Only'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => toggleCategoryActive(cat.id)}
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-semibold border transition-colors ${
                                  isAct
                                    ? 'bg-success/10 text-success border-success/25 hover:bg-success/20'
                                    : 'bg-warning/15 text-warning border-warning/30 hover:bg-warning/25'
                                }`}
                              >
                                {isAct ? 'Active' : 'Hidden'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  to={shopUrl}
                                  aria-label={`View ${cat.name} in shop`}
                                  title="View in storefront"
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                                >
                                  <Icon name="open_in_new" className="text-[15px]" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(cat)}
                                  aria-label={`Edit category ${cat.name}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                                >
                                  <Icon name="edit" className="text-[15px]" />
                                  <span>Edit</span>
                                </button>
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
                  totalItems={filteredCategories.length}
                  pageSize={pageSize}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  itemLabel="categories"
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                />
              </>
            )}
          </section>
        </main>
      </div>

      {/* Create / Edit Category Pop-up Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingCat ? `Edit category ${editingCat.name}` : 'Add category'}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative animate-fade-in">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeModal}
              aria-label="Close category modal"
              className="absolute top-4 right-4 w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary transition-colors"
            >
              <Icon name="close" />
            </button>

            <div className="pr-10">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {editingCat ? 'Edit Category' : 'Add New Category'}
              </h2>
              <p className="text-body-sm text-light-on-surface-variant mt-1">
                Configure display details, cover image, storefront placement, and shop filter mapping.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-medium text-light-on-surface">Category Name *</span>
                  <input
                    type="text"
                    aria-invalid={Boolean(formErrors.name)}
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Dry Fruit Laddoos"
                    className={inputClass('name')}
                  />
                  {formErrors.name && <span role="alert" className="text-label-sm text-light-error">{formErrors.name}</span>}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-medium text-light-on-surface">Category ID / Slug *</span>
                  <input
                    type="text"
                    disabled={Boolean(editingCat)}
                    aria-invalid={Boolean(formErrors.id)}
                    value={catId}
                    onChange={(e) => {
                      setCatId(slugify(e.target.value));
                      setFormErrors((prev) => ({ ...prev, id: undefined }));
                    }}
                    placeholder="e.g. dry-fruit-laddoos"
                    className={`${inputClass('id')} disabled:opacity-60`}
                  />
                  {formErrors.id && <span role="alert" className="text-label-sm text-light-error">{formErrors.id}</span>}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-medium text-light-on-surface">Subtitle</span>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. No Refined Sugar"
                    className={inputClass('subtitle')}
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-medium text-light-on-surface">Shop Filter Key</span>
                  <input
                    type="text"
                    list="category-filter-presets"
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    placeholder="e.g. almonds or snacks"
                    className={inputClass('filterCat')}
                  />
                  <datalist id="category-filter-presets">
                    {filterTargetOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </datalist>
                </label>
              </div>

              {/* Cover Image */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-label-md font-medium text-light-on-surface">Cover Image *</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface text-label-sm font-medium text-light-primary hover:border-light-primary transition-colors"
                  >
                    <Icon name="upload" className="text-[15px]" />
                    <span>Upload Image</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                    aria-label="Upload category cover image"
                  />
                </div>

                <div className="flex items-start gap-3">
                  <img
                    src={image || '/images/almonds.webp'}
                    alt={name.trim() || 'Category preview'}
                    width={72}
                    height={72}
                    className="w-[72px] h-[72px] rounded-md object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                  />
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 flex-1">
                    {INVENTORY_IMAGE_OPTIONS.map((opt) => {
                      const selected = image === opt.src;
                      return (
                        <button
                          key={opt.src}
                          type="button"
                          aria-label={`Choose ${opt.label}`}
                          aria-pressed={selected}
                          onClick={() => {
                            setImage(opt.src);
                            setUploadError('');
                            setFormErrors((prev) => ({ ...prev, image: undefined }));
                          }}
                          className={`relative aspect-square rounded overflow-hidden border-2 transition-all ${
                            selected
                              ? 'border-light-primary ring-2 ring-light-primary/25'
                              : 'border-light-outline-variant hover:border-light-primary'
                          }`}
                        >
                          <img
                            src={opt.src}
                            alt={opt.label}
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
                {uploadError && <p role="alert" className="text-label-sm text-light-error">{uploadError}</p>}
                {formErrors.image && <p role="alert" className="text-label-sm text-light-error">{formErrors.image}</p>}
              </div>

              {/* Visibility Toggles */}
              <div className="flex flex-wrap gap-5 pt-2 border-t border-light-outline-variant">
                <label className="flex items-center gap-2 text-body-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
                  />
                  <span className="font-medium text-light-on-surface">Active (visible in store)</span>
                </label>
                <label className="flex items-center gap-2 text-body-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnHome}
                    onChange={(e) => setShowOnHome(e.target.checked)}
                    className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
                  />
                  <span className="font-medium text-light-on-surface">Show on Homepage grid</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                <div>
                  {editingCat && !confirmDelete && (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="px-3.5 py-2 rounded-md border border-light-error/50 text-light-error text-label-sm font-semibold hover:bg-light-error-container/30 transition-colors"
                    >
                      Delete
                    </button>
                  )}
                  {editingCat && confirmDelete && (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDelete}
                        className="px-3.5 py-2 rounded-md bg-light-error text-light-on-error text-label-sm font-semibold"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium"
                      >
                        Keep
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md font-medium hover:border-light-primary transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
                  >
                    <Icon name="save" className="text-title-sm" />
                    <span>{editingCat ? 'Save Changes' : 'Create Category'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
