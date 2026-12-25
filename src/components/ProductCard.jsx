import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { getDefaultPackSize, getPackPricePair, getPackSizes } from '../utils/productPrices';
import Icon from './Icon';

export default React.memo(function ProductCard({ product, layout = 'grid' }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const packSizes = getPackSizes(product);
  const defaultPack = getDefaultPackSize(product);
  const [selectedWeight, setSelectedWeight] = useState(defaultPack);
  const activeWeight = packSizes.includes(selectedWeight) ? selectedWeight : defaultPack;
  const productUrl = `/product/${product.id}?weight=${encodeURIComponent(activeWeight)}`;

  const { price, mrp } = getPackPricePair(product, activeWeight);
  const discountPct = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const isWish = wishlist.includes(product.id);

  const handleAdd = () => {
    addToCart({
      key: `${product.id}-${activeWeight}`,
      productId: product.id,
      name: `${product.name} (${activeWeight})`,
      weight: activeWeight,
      price,
      image: product.image,
    });
  };

  if (layout === 'list') {
    return (
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 hover:border-light-primary transition-colors duration-state-change">
        <Link
          to={productUrl}
          className="relative w-full sm:w-36 h-44 sm:h-36 rounded overflow-hidden shrink-0 bg-light-surface-container-low block"
        >
          <img
            src={product.image}
            alt={product.name}
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.id);
            }}
            aria-label={isWish ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={isWish}
            className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant flex items-center justify-center ${
              isWish ? 'text-light-error' : 'text-light-on-surface-variant'
            }`}
          >
            <Icon name="favorite" filled={isWish} className="text-title-sm" />
          </button>
        </Link>
        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-body-sm text-light-on-surface-variant">
            <span>{product.origin}</span>
            <span>·</span>
            <span className={product.inStock ? 'text-success font-medium' : 'text-warning font-medium'}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5 text-light-on-surface tabular-nums">
              <Icon name="star" filled className="text-body-md text-gold-accent" />
              {product.rating} ({product.reviewCount})
            </span>
          </div>
          <Link
            to={productUrl}
            className="font-headline text-headline-sm text-light-on-surface hover:text-light-primary transition-colors"
          >
            {product.name}
          </Link>
          <p className="text-body-sm text-light-on-surface-variant line-clamp-2">{product.description}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {packSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={activeWeight === sz}
                onClick={() => setSelectedWeight(sz)}
                className={`px-2.5 py-1 rounded text-label-sm border transition-colors duration-state-change ${
                  activeWeight === sz
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-light-outline-variant">
          <div className="tabular-nums text-left sm:text-right">
            <span className="text-title-lg text-light-primary font-semibold">{formatINR(price)}</span>{' '}
            <span className="text-body-sm line-through text-light-on-surface-variant">{formatINR(mrp)}</span>
            <span className="block text-label-sm text-success">({discountPct}% OFF)</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={productUrl}
              className="px-3.5 py-2 rounded border border-light-outline-variant text-label-md hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
            >
              View
            </Link>
            <button
              type="button"
              onClick={handleAdd}
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between h-full hover:border-light-primary hover:shadow-md transition-all duration-state-change group">
      <div>
        <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
          <Link to={productUrl} className="block w-full h-full">
            <img
              src={product.image}
              alt={product.name}
              width={800}
              height={800}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"
            />
          </Link>
          {product.badge && (
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm pointer-events-none">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWish ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={isWish}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant flex items-center justify-center hover:scale-105 transition-transform ${
              isWish ? 'text-light-error' : 'text-light-on-surface-variant'
            }`}
          >
            <Icon name="favorite" filled={isWish} className="text-title-sm" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
            <span className="truncate">{product.origin}</span>
            <span className="inline-flex items-center gap-0.5 text-light-on-surface tabular-nums shrink-0">
              <Icon name="star" filled className="text-body-md text-gold-accent" />
              {product.rating} ({product.reviewCount})
            </span>
          </div>

          <Link
            to={productUrl}
            className="font-body text-title-md font-semibold text-light-on-surface hover:text-light-primary transition-colors line-clamp-1"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 tabular-nums">
            <span className="text-title-lg text-light-primary font-semibold">{formatINR(price)}</span>
            <span className="text-body-sm text-light-on-surface-variant line-through">{formatINR(mrp)}</span>
            <span className="text-label-sm text-success">({discountPct}% OFF)</span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 pt-1">
            {packSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={activeWeight === sz}
                onClick={() => setSelectedWeight(sz)}
                className={`px-2 py-1 rounded text-label-sm border transition-colors duration-state-change ${
                  activeWeight === sz
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 pt-0 flex items-center gap-2">
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 bg-light-primary text-light-on-primary py-2.5 px-3 rounded text-label-md hover:bg-light-primary-container active:scale-[0.98] transition-all duration-state-change whitespace-nowrap"
        >
          Add to Cart
        </button>
        <Link
          to={productUrl}
          className="px-4 py-2.5 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:border-light-primary hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
        >
          View
        </Link>
      </div>
    </article>
  );
});
