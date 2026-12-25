import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../../data/catalog';
import { getPackPricePair } from '../../../utils/productPrices';

export default function RecentlyViewedSection({ products }) {
  return (
    <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6">
      <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
        Recently Viewed
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {products.map((p) => {
          const { packSize, price } = getPackPricePair(p);
          return (
            <Link
              key={p.id}
              to={`/product/${p.slug}`}
              className="flex items-center gap-3 p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary transition-colors"
            >
              <img
                src={p.image}
                alt={p.name}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                className="w-16 h-16 rounded object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-title-sm text-light-on-surface truncate">{p.name}</p>
                <p className="text-body-sm text-light-primary tabular-nums">
                  {formatINR(price)} · {packSize}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
