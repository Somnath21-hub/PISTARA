import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Breadcrumb from '../components/Breadcrumb';
import Icon from '../components/Icon';
import usePagination from '../hooks/usePagination';
import SEOHead from '../components/SEOHead';
import ShopFiltersPanel from '../components/sections/shop/ShopFiltersPanel';
import ShopResultsSection from '../components/sections/shop/ShopResultsSection';
import RecentlyViewedSection from '../components/sections/shop/RecentlyViewedSection';
import { useStore } from '../context/StoreContext';
import { getPackPricePair } from '../utils/productPrices';

const BASE_CATEGORY_OPTIONS = [
  { value: 'almonds', label: 'Almonds' },
  { value: 'cashews', label: 'Cashews' },
  { value: 'pistachios', label: 'Pistachios & Walnuts' },
  { value: 'dried', label: 'Dates, Figs & Raisins' },
  { value: 'snacks', label: 'Seeds & Healthy Snacks' },
];

const PAGE_SIZE = 6;

export default function ShopAllPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories, recentSearches, addRecentSearch, recentlyViewed } = useStore();

  const categoryOptions = useMemo(() => {
    const map = new Map(BASE_CATEGORY_OPTIONS.map((o) => [o.value, o.label]));
    for (const c of categories) {
      if (c.active !== false && c.filterCat && c.filterCat !== 'all' && !map.has(c.filterCat)) {
        map.set(c.filterCat, c.name);
      }
    }
    for (const p of products) {
      if (p.catalogCategory && !map.has(p.catalogCategory)) {
        map.set(p.catalogCategory, p.catalogCategory);
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [categories, products]);

  const allCatValues = useMemo(() => categoryOptions.map((c) => c.value), [categoryOptions]);

  const initialQ = searchParams.get('q') || '';
  const initialCat = searchParams.get('cat');

  const [query, setQuery] = useState(initialQ);
  const [selectedCats, setSelectedCats] = useState(
    initialCat && allCatValues.includes(initialCat) ? [initialCat] : allCatValues
  );
  const [maxPrice, setMaxPrice] = useState(1500);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(true);
  const [weightBadge, setWeightBadge] = useState('250g');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query param changes (including clearing filters on /shop)
  useEffect(() => {
    const urlQ = searchParams.get('q') || '';
    const urlCat = searchParams.get('cat');
    setQuery(urlQ);
    if (urlCat && allCatValues.includes(urlCat)) {
      setSelectedCats([urlCat]);
    } else {
      setSelectedCats(allCatValues);
    }
  }, [searchParams, allCatValues]);

  const toggleCategory = (val) => {
    setSelectedCats((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCats(allCatValues);
    setMaxPrice(1500);
    setMinRating(0);
    setInStockOnly(true);
    setWeightBadge('250g');
    setSortBy('popular');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = selectedCats.includes(p.catalogCategory);
      const priceMatch = getPackPricePair(p).price <= maxPrice;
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
    if (sortBy === 'price-asc') sorted.sort((a, b) => getPackPricePair(a).price - getPackPricePair(b).price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => getPackPricePair(b).price - getPackPricePair(a).price);
    if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'newest') sorted.sort((a, b) => a.newestRank - b.newestRank);
    if (sortBy === 'popular') sorted.sort((a, b) => a.popularityRank - b.popularityRank);
    return sorted;
  }, [products, query, selectedCats, maxPrice, minRating, inStockOnly, sortBy]);

  const {
    page,
    setPage,
    paginatedItems: paginatedProducts,
  } = usePagination(filteredProducts, PAGE_SIZE, [query, selectedCats, maxPrice, minRating, inStockOnly, sortBy]);

  const recentViewedProducts = useMemo(
    () => recentlyViewed.map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 3),
    [products, recentlyViewed]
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

  const filterPanelElement = (
    <ShopFiltersPanel
      categoryOptions={categoryOptions}
      selectedCats={selectedCats}
      onToggleCategory={toggleCategory}
      maxPrice={maxPrice}
      onMaxPriceChange={setMaxPrice}
      weightBadge={weightBadge}
      onWeightBadgeChange={setWeightBadge}
      minRating={minRating}
      onMinRatingChange={setMinRating}
      inStockOnly={inStockOnly}
      onInStockChange={setInStockOnly}
    />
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
            <Breadcrumb
              items={[{ label: 'Home', to: '/' }, { label: 'Shop All Harvests' }]}
              className="mb-2"
            />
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

        {mobileFiltersOpen && <div className="lg:hidden mb-6">{filterPanelElement}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">{filterPanelElement}</aside>
          <section className="lg:col-span-9 flex flex-col gap-10">
            <ShopResultsSection
              filteredCount={filteredProducts.length}
              paginatedProducts={paginatedProducts}
              viewMode={viewMode}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              onResetFilters={resetFilters}
            />
            <RecentlyViewedSection products={recentViewedProducts} />
          </section>
        </div>
      </div>
    </StoreLayout>
  );
}
