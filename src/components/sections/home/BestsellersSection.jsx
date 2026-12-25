import React, { useState, useMemo } from 'react';
import ProductCard from '../../ProductCard';
import SectionHeading from '../../SectionHeading';
import { useStore } from '../../../context/StoreContext';
import { getPackPricePair } from '../../../utils/productPrices';

const BESTSELLER_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'dried', label: 'Dates & Figs' },
  { id: 'snacks', label: 'Healthy Snacks' },
];

export default function BestsellersSection() {
  const { products } = useStore();
  const [homeFilter, setHomeFilter] = useState('all');
  const [homeSort, setHomeSort] = useState('popular');

  const visibleProducts = useMemo(() => {
    const filtered = products.filter(
      (p) => homeFilter === 'all' || p.homeCategory === homeFilter
    );
    const copy = [...filtered];
    if (homeSort === 'price-asc') copy.sort((a, b) => getPackPricePair(a).price - getPackPricePair(b).price);
    if (homeSort === 'price-desc') copy.sort((a, b) => getPackPricePair(b).price - getPackPricePair(a).price);
    if (homeSort === 'rating') copy.sort((a, b) => b.rating - a.rating);
    if (homeSort === 'popular') copy.sort((a, b) => a.popularityRank - b.popularityRank);
    return copy;
  }, [products, homeFilter, homeSort]);

  return (
    <section
      id="bestsellers"
      className="py-12 lg:py-section bg-light-surface-container-low border-y border-light-outline-variant"
    >
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <SectionHeading
          eyebrow="Most Loved Across India"
          title="Bestselling Harvests"
          breakpoint="lg"
          action={
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter bestsellers">
                {BESTSELLER_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={homeFilter === f.id}
                    onClick={() => setHomeFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-label-md transition-colors duration-state-change ${
                      homeFilter === f.id
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <select
                value={homeSort}
                onChange={(e) => setHomeSort(e.target.value)}
                aria-label="Sort products"
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {visibleProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
