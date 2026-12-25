import React, { useState, useMemo } from 'react';
import Pagination from './Pagination';
import Icon from './Icon';
import usePagination from '../hooks/usePagination';

const REVIEWS_PER_PAGE = 3;

function getRatingBadgeClass(rating) {
  if (rating >= 4) return 'bg-success text-on-success';
  if (rating === 3) return 'bg-warning text-on-warning';
  return 'bg-light-error text-light-on-error';
}

/**
 * Flipkart-style Ratings & Reviews section styled in Pistara's design tokens.
 * Extracted from ProductDetailPage to keep the PDP focused and isolate filter/vote re-renders.
 */
export default function ProductReviews({ product, reviews, onRateProduct }) {
  const [starFilter, setStarFilter] = useState(0);
  const [reviewSort, setReviewSort] = useState('helpful');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [votes, setVotes] = useState({});

  const productReviews = useMemo(() => {
    const matched = reviews.filter((r) => r.productId === product.id);
    const others = reviews.filter((r) => r.productId !== product.id);
    return [...matched, ...others];
  }, [reviews, product.id]);

  const ratingBreakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of productReviews) {
      const k = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
      counts[k] += 1;
    }
    const total = productReviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      pct: Math.round((counts[star] / total) * 100),
    }));
  }, [productReviews]);

  const filteredReviews = useMemo(() => {
    const list = productReviews.filter((r) => {
      if (starFilter > 0 && Math.round(r.rating) !== starFilter) return false;
      if (verifiedOnly && !r.verified) return false;
      return true;
    });
    const sorted = [...list];
    if (reviewSort === 'helpful') sorted.sort((a, b) => (b.helpful || 0) - (a.helpful || 0));
    else if (reviewSort === 'high') sorted.sort((a, b) => b.rating - a.rating);
    else if (reviewSort === 'low') sorted.sort((a, b) => a.rating - b.rating);
    else if (reviewSort === 'newest') sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    return sorted;
  }, [productReviews, starFilter, verifiedOnly, reviewSort]);

  const {
    page: reviewPage,
    setPage: setReviewPage,
    paginatedItems: paginatedReviews,
  } = usePagination(filteredReviews, REVIEWS_PER_PAGE, [product.id, starFilter, verifiedOnly, reviewSort]);

  const handleVote = (revId, dir) => {
    setVotes((prev) => ({
      ...prev,
      [revId]: prev[revId] === dir ? null : dir,
    }));
  };

  return (
    <section
      id="reviews"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
    >
      <div className="p-5 sm:p-6 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Ratings &amp; Reviews ({product.reviewCount})
        </h2>
        <button
          type="button"
          onClick={onRateProduct}
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors"
        >
          Rate Product
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Summary & Star Breakdown */}
        <div className="lg:col-span-4 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col gap-5 bg-light-surface-container-low/40">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center justify-center shrink-0">
              <div className="flex items-baseline gap-1">
                <span className="font-headline text-display-md text-light-on-surface leading-none tabular-nums">
                  {product.rating}
                </span>
                <Icon name="star" filled className="text-headline-sm text-gold-accent" />
              </div>
              <span className="text-body-sm text-light-on-surface-variant mt-1.5 text-center tabular-nums">
                {product.reviewCount} Ratings &amp;
                <br />
                {productReviews.length} Featured Reviews
              </span>
            </div>

            <div className="flex-1 flex flex-col gap-2 min-w-0">
              {ratingBreakdown.map(({ star, count, pct }) => {
                const active = starFilter === star;
                const barColor =
                  star >= 4 ? 'bg-success' : star === 3 ? 'bg-warning' : 'bg-light-error';
                return (
                  <button
                    key={star}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStarFilter((prev) => (prev === star ? 0 : star))}
                    className={`flex items-center gap-2 text-left rounded px-1 py-0.5 transition-colors ${
                      active ? 'bg-light-secondary-container/60' : 'hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="inline-flex items-center gap-0.5 w-8 text-label-sm font-semibold tabular-nums shrink-0">
                      {star}
                      <Icon name="star" filled className="text-[12px] text-light-on-surface-variant" />
                    </span>
                    <span className="flex-1 h-2 rounded-full bg-light-surface-container overflow-hidden">
                      <span
                        className={`block h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-7 text-right text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant text-body-sm text-light-on-surface-variant flex items-center gap-2">
            <Icon name="verified" className="text-title-md text-success shrink-0" />
            <span>Only verified Pistara customers carry the Certified Buyer badge.</span>
          </div>
        </div>

        {/* Right Filter Bar, Reviews Feed & Pagination */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="px-5 py-3.5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-lowest">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter reviews by rating">
              {[
                { value: 0, label: 'All' },
                { value: 5, label: '5★' },
                { value: 4, label: '4★' },
                { value: 3, label: '3★' },
                { value: 2, label: '2★' },
                { value: 1, label: '1★' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={starFilter === opt.value}
                  onClick={() => setStarFilter(opt.value)}
                  className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                    starFilter === opt.value
                      ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                      : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <button
                type="button"
                aria-pressed={verifiedOnly}
                onClick={() => setVerifiedOnly((v) => !v)}
                className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                  verifiedOnly
                    ? 'bg-success text-on-success border-success font-semibold'
                    : 'border-light-outline-variant text-light-on-surface hover:border-success'
                }`}
              >
                Certified Buyers
              </button>
            </div>

            <select
              aria-label="Sort reviews"
              value={reviewSort}
              onChange={(e) => setReviewSort(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 text-label-sm text-light-on-surface focus:border-light-primary"
            >
              <option value="helpful">Most Helpful</option>
              <option value="newest">Newest First</option>
              <option value="high">Highest Rated</option>
              <option value="low">Lowest Rated</option>
            </select>
          </div>

          {filteredReviews.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center gap-3">
              <p className="text-body-md text-light-on-surface-variant">
                No reviews match the selected filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStarFilter(0);
                  setVerifiedOnly(false);
                }}
                className="px-4 py-2 rounded border border-light-primary text-light-primary text-label-md hover:bg-light-surface-container-low"
              >
                Show All Reviews
              </button>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {paginatedReviews.map((rev) => {
                const vote = votes[rev.id];
                const upCount = (rev.helpful || 0) + (vote === 'up' ? 1 : 0);
                const downCount = (rev.notHelpful || 0) + (vote === 'down' ? 1 : 0);
                return (
                  <article key={rev.id} className="p-5 sm:p-6 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-label-sm font-semibold tabular-nums ${getRatingBadgeClass(
                          rev.rating
                        )}`}
                        aria-label={`${rev.rating} out of 5 stars`}
                      >
                        {rev.rating}
                        <Icon name="star" filled className="text-[12px]" />
                      </span>
                      <h3 className="text-title-sm font-semibold text-light-on-surface">
                        {rev.title || (rev.rating >= 4 ? 'Fresh & great quality' : 'Honest feedback')}
                      </h3>
                    </div>

                    <p className="text-body-md text-light-on-surface leading-relaxed">
                      {rev.text}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={rev.avatar || '/images/avatar-m1.svg'}
                          alt={rev.author}
                          width={36}
                          height={36}
                          loading="lazy"
                          decoding="async"
                          className="w-9 h-9 rounded-full object-cover border border-light-outline-variant bg-light-surface-container shrink-0"
                        />
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-body-sm text-light-on-surface-variant">
                          <span className="font-semibold text-light-on-surface">{rev.author}</span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-0.5 text-success font-medium">
                              <Icon name="check_circle" filled className="text-[14px]" />
                              Certified Buyer
                            </span>
                          )}
                          <span>· {rev.city}</span>
                          <span>· {rev.date}</span>
                          {rev.packSize && (
                            <span className="px-1.5 py-0.5 rounded bg-light-surface-container text-label-sm text-light-on-surface-variant">
                              Pack: {rev.packSize}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-label-sm text-light-on-surface-variant shrink-0">
                        <button
                          type="button"
                          aria-pressed={vote === 'up'}
                          aria-label={`Mark review by ${rev.author} as helpful`}
                          onClick={() => handleVote(rev.id, 'up')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border transition-colors tabular-nums ${
                            vote === 'up'
                              ? 'border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                              : 'border-light-outline-variant hover:border-light-primary'
                          }`}
                        >
                          <Icon name="thumb_up" filled={vote === 'up'} className="text-[14px]" />
                          <span>{upCount}</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={vote === 'down'}
                          aria-label={`Mark review by ${rev.author} as not helpful`}
                          onClick={() => handleVote(rev.id, 'down')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border transition-colors tabular-nums ${
                            vote === 'down'
                              ? 'border-light-error bg-light-error-container/40 text-light-error font-semibold'
                              : 'border-light-outline-variant hover:border-light-error'
                          }`}
                        >
                          <Icon name="thumb_down" filled={vote === 'down'} className="text-[14px]" />
                          <span>{downCount}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <Pagination
            currentPage={reviewPage}
            totalItems={filteredReviews.length}
            pageSize={REVIEWS_PER_PAGE}
            itemLabel="reviews"
            onPageChange={(next) => {
              setReviewPage(next);
              document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40"
          />
        </div>
      </div>
    </section>
  );
}
