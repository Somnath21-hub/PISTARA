import React, { useState } from 'react';
import Icon from '../../Icon';
import { formatINR } from '../../../data/catalog';

export default function ProductOverviewSection({
  product,
  weights,
  mainImg,
  onSelectImg,
  selectedWeight,
  onSelectWeight,
  qty,
  onQtyChange,
  price,
  mrp,
  discountPct,
  isWish,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) {
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('Estimated delivery: Tomorrow by 6:00 PM · Free Shipping eligible');
  const [pinOk, setPinOk] = useState(true);

  const checkPin = () => {
    if (/^\d{6}$/.test(pincode.trim())) {
      setPinOk(true);
      setPinMsg(`Express delivery to ${pincode} by Tomorrow, 6:00 PM · Free Shipping`);
    } else {
      setPinOk(false);
      setPinMsg('Please enter a valid 6-digit Indian PIN code.');
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Gallery */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        <div className="relative aspect-square rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low shadow-sm group">
          <img
            src={mainImg}
            alt={product.name}
            width={800}
            height={800}
            loading="eager"
            decoding="sync"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-surface-enter cursor-zoom-in"
          />
          {(product.badge || discountPct > 0) && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm">
              {[product.badge, discountPct > 0 ? `Save ${discountPct}%` : ''].filter(Boolean).join(' · ')}
            </span>
          )}
        </div>
        <div className="grid grid-cols-4 gap-3">
          {(product.gallery?.length ? product.gallery : [{ src: product.image, alt: product.name }]).map((g, idx) => (
            <button
              key={`${g.src}-${idx}`}
              type="button"
              aria-label={`View image: ${g.alt}`}
              aria-pressed={mainImg === g.src}
              onClick={() => onSelectImg(g.src)}
              className={`aspect-square rounded overflow-hidden transition-colors ${
                mainImg === g.src
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <img
                src={g.src}
                alt={g.alt}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Info & Actions */}
      <div className="lg:col-span-6 flex flex-col gap-5">
        <div>
          <span className="text-label-sm text-light-secondary uppercase tracking-widest">
            {product.origin} · Single-Origin
          </span>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
            {product.fullTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-body-sm">
            <span className="inline-flex items-center gap-1 text-light-on-surface font-semibold tabular-nums">
              <Icon name="star" filled className="text-title-md text-gold-accent" />
              {product.rating}
            </span>
            <a href="#reviews" className="text-light-on-surface-variant underline">
              {product.reviewCount} Verified Reviews
            </a>
            <span className={product.inStock ? 'text-success font-medium' : 'text-warning font-medium'}>
              {product.inStock ? 'In Stock · Ships Today' : 'Out of Stock'}
            </span>
          </div>
        </div>

        <div className="flex items-baseline flex-wrap gap-3 tabular-nums">
          <span className="font-headline text-headline-lg text-light-primary">{formatINR(price)}</span>
          <span className="text-title-lg text-light-on-surface-variant line-through">
            {formatINR(mrp)}
          </span>
          <span className="px-2.5 py-0.5 rounded bg-success text-on-success text-label-sm">
            {discountPct}% OFF
          </span>
          <span className="text-body-sm text-light-on-surface-variant">(Incl. of all taxes)</span>
        </div>

        <p className="text-body-md text-light-on-surface-variant">{product.description}</p>

        {/* Pack Size Selector */}
        <div>
          <span className="block text-label-md text-light-on-surface mb-2 font-medium">
            Select Pack Size
          </span>
          <div className="grid grid-cols-4 gap-2.5">
            {weights.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={selectedWeight === w}
                onClick={() => onSelectWeight(w)}
                className={`py-2.5 rounded text-label-md transition-colors ${
                  selectedWeight === w
                    ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                    : 'border border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {/* Qty + Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="flex items-center border border-light-outline-variant rounded bg-light-surface-container-lowest">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onQtyChange((q) => Math.max(1, q - 1))}
              className="w-10 h-11 flex items-center justify-center hover:bg-light-surface-container-low"
            >
              -
            </button>
            <span className="w-10 text-center text-title-sm tabular-nums">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onQtyChange((q) => q + 1)}
              className="w-10 h-11 flex items-center justify-center hover:bg-light-surface-container-low"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={onAddToCart}
            className="flex-1 min-w-[140px] bg-light-primary text-light-on-primary py-3 px-6 rounded text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-all"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={onBuyNow}
            className="bg-light-secondary text-light-on-secondary py-3 px-6 rounded text-label-lg hover:bg-light-tertiary active:scale-[0.99] transition-all"
          >
            Buy Now
          </button>
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-label={isWish ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-11 h-11 rounded border flex items-center justify-center transition-colors ${
              isWish
                ? 'border-light-error text-light-error bg-light-error-container/30'
                : 'border-light-outline-variant hover:border-light-primary text-light-on-surface'
            }`}
          >
            <Icon name="favorite" filled={isWish} />
          </button>
        </div>

        {/* PIN Checker */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
          <span className="text-label-md text-light-on-surface flex items-center gap-1.5 font-medium">
            <Icon name="local_shipping" className="text-title-md text-light-primary" />
            Check Delivery &amp; Express Availability
          </span>
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              aria-label="Enter 6-digit PIN code"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit PIN (e.g. 400001)"
              className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="button"
              onClick={checkPin}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
            >
              Check
            </button>
          </div>
          <p className={`text-body-sm ${pinOk ? 'text-success' : 'text-light-error'}`}>{pinMsg}</p>
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm border-t border-light-outline-variant pt-4">
          <div><strong className="text-light-on-surface">Origin:</strong> {product.specs.origin}</div>
          <div><strong className="text-light-on-surface">Shelf Life:</strong> {product.specs.shelfLife}</div>
          <div><strong className="text-light-on-surface">Packaging:</strong> {product.specs.packaging}</div>
          <div><strong className="text-light-on-surface">Allergen:</strong> {product.specs.allergen}</div>
          <div className="sm:col-span-2"><strong className="text-light-on-surface">Storage:</strong> {product.specs.storage}</div>
        </div>
      </div>
    </section>
  );
}
