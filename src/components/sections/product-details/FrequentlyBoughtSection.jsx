import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../../data/catalog';
import { getPackPricePair } from '../../../utils/productPrices';

export default function FrequentlyBoughtSection({
  companions,
  bundleTotal,
  bundleDiscount,
  onAddBundle,
}) {
  return (
    <section className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6">
      <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
        Frequently Bought Together
      </h2>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-3">
          {companions.map((c, idx) => {
            const { packSize, price } = getPackPricePair(c);
            return (
              <React.Fragment key={c.id}>
                <Link
                  to={`/product/${c.slug}`}
                  className="flex items-center gap-3 bg-light-surface-container-lowest p-3 rounded border border-light-outline-variant hover:border-light-primary"
                >
                  <img
                    src={c.image}
                    alt={c.name}
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="w-14 h-14 rounded object-cover shrink-0"
                  />
                  <div>
                    <p className="text-title-sm">{c.name}</p>
                    <p className="text-body-sm text-light-primary tabular-nums">
                      {formatINR(price)} · {packSize}
                    </p>
                  </div>
                </Link>
                {idx < companions.length - 1 && (
                  <span className="text-title-lg text-light-on-surface-variant">+</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
          <p className="text-body-sm text-light-on-surface-variant">
            Bundle Total:{' '}
            <strong className="text-title-lg text-light-primary tabular-nums">
              {formatINR(bundleTotal)}
            </strong>{' '}
            <span className="text-success">(Save ₹{bundleDiscount})</span>
          </p>
          <button
            type="button"
            onClick={onAddBundle}
            className="px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors"
          >
            Add All {companions.length} to Cart
          </button>
        </div>
      </div>
    </section>
  );
}
