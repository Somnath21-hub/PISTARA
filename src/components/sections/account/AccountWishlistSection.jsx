import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../Icon';
import { formatINR } from '../../../data/catalog';
import { getPackPricePair } from '../../../utils/productPrices';

export default function AccountWishlistSection({
  wishlistProducts,
  onAddToCart,
  onToggleWishlist,
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-headline text-headline-md text-light-on-surface">
        Saved Wishlist
      </h2>
      {wishlistProducts.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
          <p className="text-body-md text-light-on-surface-variant">
            No saved items yet. Explore our shop and tap the heart icon.
          </p>
          <Link to="/shop" className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md">
            Shop All
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {wishlistProducts.map((p) => {
            const { packSize, price } = getPackPricePair(p);
            return (
              <div
                key={p.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3"
              >
                <Link to={`/product/${p.slug}`}>
                  <img
                    src={p.image}
                    alt={p.name}
                    width={800}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-36 object-cover rounded"
                  />
                </Link>
                <div>
                  <Link to={`/product/${p.slug}`} className="text-title-sm font-semibold hover:text-light-primary line-clamp-1">
                    {p.name}
                  </Link>
                  <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                    {packSize} · {formatINR(price)}
                  </p>
                </div>
                <div className="flex gap-2 mt-auto">
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart(
                        {
                          key: `${p.id}-${packSize}`,
                          productId: p.id,
                          name: `${p.name} (${packSize})`,
                          weight: packSize,
                          price,
                          image: p.image,
                        },
                        1,
                        true
                      )
                    }
                    className="flex-1 py-2 rounded bg-light-primary text-light-on-primary text-center text-label-md hover:bg-light-primary-container"
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(p.id)}
                    aria-label="Remove from wishlist"
                    className="px-2.5 rounded border border-light-outline-variant hover:border-light-error text-light-error"
                  >
                    <Icon name="delete" className="text-title-sm" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
