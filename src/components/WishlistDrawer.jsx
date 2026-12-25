import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import Icon from './Icon';

export default function WishlistDrawer() {
  const {
    wishlistProducts,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore();

  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isWishlistOpen) return;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsWishlistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [isWishlistOpen, setIsWishlistOpen]);

  if (!isWishlistOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsWishlistOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-light-surface h-full flex flex-col shadow-2xl border-l border-light-outline-variant">
        <div className="p-5 border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface">Saved Wishlist</h3>
            <p className="text-body-sm text-light-on-surface-variant tabular-nums">
              {wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'} saved
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3.5">
          {wishlistProducts.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center text-light-outline">
                <Icon name="favorite" className="text-headline-sm" />
              </div>
              <p className="font-headline text-headline-sm text-light-on-surface">Your wishlist is empty</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Tap the heart icon on any product to save it for later.
              </p>
            </div>
          ) : (
            wishlistProducts.map((p) => {
              const price = p.prices['250g'][0];
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest"
                >
                  <Link to={`/product/${p.slug}`} onClick={() => setIsWishlistOpen(false)}>
                    <img
                      src={p.image}
                      alt={p.name}
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="w-16 h-16 rounded object-cover shrink-0 bg-light-surface-container-low"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${p.slug}`}
                      onClick={() => setIsWishlistOpen(false)}
                      className="text-title-sm text-light-on-surface hover:text-light-primary line-clamp-1"
                    >
                      {p.name}
                    </Link>
                    <p className="text-body-sm text-light-primary tabular-nums mt-0.5">
                      {formatINR(price)} · 250g
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          key: `${p.id}-250g`,
                          productId: p.id,
                          name: `${p.name} (250g)`,
                          weight: '250g',
                          price,
                          image: p.image,
                        });
                      }}
                      className="mt-2 px-3 py-1 rounded bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
                    >
                      Move to Cart
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p.id)}
                    aria-label={`Remove ${p.name} from wishlist`}
                    className="text-light-on-surface-variant hover:text-light-error p-1"
                  >
                    <Icon name="close" className="text-title-md" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
