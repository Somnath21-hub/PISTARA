import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, formatINR } from '../data/catalog';

const CATEGORY_OPTIONS = [
  { value: 'almonds', label: 'Almonds' },
  { value: 'cashews', label: 'Cashews' },
  { value: 'pistachios', label: 'Pistachios & Walnuts' },
  { value: 'dried', label: 'Dates, Figs & Raisins' },
  { value: 'snacks', label: 'Seeds & Healthy Snacks' },
];

const ALL_CAT_VALUES = CATEGORY_OPTIONS.map((c) => c.value);

export default function ShopAllPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { recentSearches, addRecentSearch, recentlyViewed } = useStore();

  const initialQ = searchParams.get('q') || '';
  const initialCat = searchParams.get('cat');

  const [query, setQuery] = useState(initialQ);
  const [selectedCats, setSelectedCats] = useState(
    initialCat && ALL_CAT_VALUES.includes(initialCat) ? [initialCat] : ALL_CAT_VALUES
  );
  const [maxPrice, setMaxPrice] = useState(1500);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(true);
  const [weightBadge, setWeightBadge] = useState('250g');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;

  // Reset to page 1 when filters/search/sort change
  useEffect(() => {
    setPage(1);
  }, [query, selectedCats, maxPrice, minRating, inStockOnly, sortBy]);

  // Sync URL query param changes (including clearing filters on /shop)
  useEffect(() => {
    const urlQ = searchParams.get('q') || '';
    const urlCat = searchParams.get('cat');
    setQuery(urlQ);
    if (urlCat && ALL_CAT_VALUES.includes(urlCat)) {
      setSelectedCats([urlCat]);
    } else {
      setSelectedCats(ALL_CAT_VALUES);
    }
  }, [searchParams]);

  const toggleCategory = (val) => {
    setSelectedCats((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCats(ALL_CAT_VALUES);
    setMaxPrice(1500);
    setMinRating(0);
    setInStockOnly(true);
    setWeightBadge('250g');
    setSortBy('popular');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const catMatch = selectedCats.includes(p.catalogCategory);
      const priceMatch = p.prices['250g'][0] <= maxPrice;
      const ratingMatch = p.rating >= minRating;
      const stockMatch = !inStockOnly || p.inStock;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.catalogCategory.toLowerCase().includes(q);
      return catMatch && priceMatch && ratingMatch && stockMatch && textMatch;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.prices['250g'][0] - b.prices['250g'][0]);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.prices['250g'][0] - a.prices['250g'][0]);
    if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'newest') sorted.sort((a, b) => a.newestRank - b.newestRank);
    if (sortBy === 'popular') sorted.sort((a, b) => a.popularityRank - b.popularityRank);
    return sorted;
  }, [query, selectedCats, maxPrice, minRating, inStockOnly, sortBy]);

  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, page]);

  const recentViewedProducts = useMemo(
    () => recentlyViewed.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean).slice(0, 3),
    [recentlyViewed]
  );

  const FilterPanel = (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-6">
      <div>
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">Category</h2>
        <div className="flex flex-col gap-2.5 text-body-sm">
          {CATEGORY_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCats.includes(opt.value)}
                onChange={() => toggleCategory(opt.value)}
                className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">
          Max Price: <span className="text-light-primary tabular-nums">{formatINR(maxPrice)}</span>
        </h2>
        <input
          type="range"
          aria-label="Maximum price filter"
          min={250}
          max={1500}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-light-primary"
        />
        <div className="flex justify-between text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
          <span>₹250</span>
          <span>₹1,500</span>
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">Pack Weight</h2>
        <div className="flex flex-wrap gap-2">
          {['250g', '500g', '1kg'].map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={weightBadge === w}
              onClick={() => setWeightBadge(w)}
              className={`px-3 py-1 rounded border text-label-md transition-colors ${
                weightBadge === w
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant hover:border-light-primary'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <h2 className="text-title-md text-light-on-surface mb-3 font-semibold">Minimum Rating</h2>
        <select
          aria-label="Minimum customer rating"
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full rounded border border-light-outline-variant bg-light-surface text-body-sm py-2 px-3 focus:border-light-primary"
        >
          <option value={0}>All Ratings</option>
          <option value={4.8}>4.8★ &amp; above</option>
          <option value={4.5}>4.5★ &amp; above</option>
        </select>
      </div>

      <div className="border-t border-light-outline-variant pt-5">
        <label className="flex items-center gap-2.5 text-body-sm cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
          />
          <span>In Stock Only (Ready to Dispatch)</span>
        </label>
      </div>
    </div>
  );

  const shopJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pistara.in/' },
        { '@type': 'ListItem', position: 2, name: 'Shop All', item: 'https://pistara.in/shop' },
      ],
    }),
    []
  );

  return (
    <StoreLayout>
      <SEOHead
        title="Shop All Dry Fruits, Nuts & Healthy Snacks — Pistara"
        description="Browse premium almonds, W180 cashews, roasted pistachios, walnuts, raisins, Medjool dates, Afghani figs, seeds & healthy dry fruit snacks online at Pistara."
        path="/shop"
        jsonLd={shopJsonLd}
      />
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8">
        {/* Breadcrumb & Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant mb-6">
          <div>
            <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mb-2">
              <Link to="/" className="hover:text-light-primary">Home</Link>
              <span>/</span>
              <span className="text-light-on-surface">Shop All Harvests</span>
            </nav>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              All Dry Fruits, Nuts &amp; Gourmet Snacks
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Showing <span className="font-semibold text-light-on-surface tabular-nums">{filteredProducts.length}</span> freshly packed harvests
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) addRecentSearch(query);
              }}
              className="relative flex-1 sm:flex-initial"
            >
              <Icon
                name="search"
                className="absolute left-3 top-2.5 text-light-on-surface-variant text-title-md pointer-events-none"
              />
              <input
                type="search"
                aria-label="Search products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search almonds, figs, seeds..."
                className="w-full sm:w-60 rounded bg-light-surface-container-lowest border border-light-outline-variant pl-9 pr-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </form>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md hover:border-light-primary"
            >
              <Icon name="tune" className="text-title-sm" />
              <span>Filters</span>
            </button>

            <div className="flex items-center border border-light-outline-variant rounded bg-light-surface-container-lowest overflow-hidden">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-2 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <Icon name="grid_view" className="text-title-md" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-2 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <Icon name="view_list" className="text-title-md" />
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-label-md text-light-on-surface focus:border-light-primary"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
              <option value="newest">Newest Harvest</option>
            </select>
          </div>
        </div>

        {/* Recent Searches */}
        <div className="flex flex-wrap items-center gap-2 mb-6 text-body-sm text-light-on-surface-variant">
          <span>Recent Searches:</span>
          {recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-light-on-surface transition-colors"
            >
              {term}
            </button>
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto text-label-md text-light-primary hover:underline font-medium"
          >
            Reset All Filters
          </button>
        </div>

        {/* Mobile Filters Collapsible */}
        {mobileFiltersOpen && <div className="lg:hidden mb-6">{FilterPanel}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">{FilterPanel}</aside>

          {/* Products Area */}
          <section className="lg:col-span-9 flex flex-col gap-10">
            {filteredProducts.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-12 text-center flex flex-col items-center gap-4">
                <Icon name="search_off" className="text-display-md-mobile text-light-outline" />
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    No harvests match your filters
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant mt-1">
                    Try widening your price range or resetting the category checkboxes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
                  {paginatedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} layout="grid" />
                  ))}
                </div>
                <Pagination
                  currentPage={page}
                  totalItems={filteredProducts.length}
                  pageSize={PAGE_SIZE}
                  itemLabel="products"
                  onPageChange={(next) => {
                    setPage(next);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                  {paginatedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} layout="list" />
                  ))}
                </div>
                <Pagination
                  currentPage={page}
                  totalItems={filteredProducts.length}
                  pageSize={PAGE_SIZE}
                  itemLabel="products"
                  onPageChange={(next) => {
                    setPage(next);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </div>
            )}

            {/* Recently Viewed Strip */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6">
              <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
                Recently Viewed
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recentViewedProducts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.slug}`}
                    className="flex items-center gap-3 p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary transition-colors"
                  >
                    <img src={p.image} alt={p.name} width={64} height={64} loading="lazy" decoding="async" className="w-16 h-16 rounded object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="text-title-sm text-light-on-surface truncate">{p.name}</p>
                      <p className="text-body-sm text-light-primary tabular-nums">
                        {formatINR(p.prices['250g'][0])} · 250g
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </StoreLayout>
  );
}
