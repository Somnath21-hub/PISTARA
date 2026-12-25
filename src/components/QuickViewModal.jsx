import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import Icon from './Icon';

const WEIGHTS = ['100g', '250g', '500g', '1kg'];

export default function QuickViewModal() {
  const { quickView, setQuickView, addToCart } = useStore();
  const [selectedWeight, setSelectedWeight] = useState('250g');
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [pinValid, setPinValid] = useState(true);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (quickView) {
      setSelectedWeight(quickView.weight || '250g');
      setPincode('');
      setPinMsg('');
    }
  }, [quickView]);

  useEffect(() => {
    if (!quickView) return;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setQuickView(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [quickView, setQuickView]);

  if (!quickView) return null;
  const { product } = quickView;
  const [price, mrp] = product.prices[selectedWeight] || product.prices['250g'];
  const discount = Math.round(((mrp - price) / mrp) * 100);

  const checkPin = () => {
    if (/^\d{6}$/.test(pincode.trim())) {
      setPinValid(true);
      setPinMsg(`Express delivery to ${pincode} available by Tomorrow, 6:00 PM · Free Shipping`);
    } else {
      setPinValid(false);
      setPinMsg('Please enter a valid 6-digit Indian PIN code.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) setQuickView(null);
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 shadow-2xl relative">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => setQuickView(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary"
        >
          <Icon name="close" />
        </button>

        <div className="aspect-square rounded overflow-hidden bg-light-surface-container-low">
          <img src={product.image} alt={product.name} width={800} height={800} decoding="async" className="w-full h-full object-cover" />
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            <span className="text-label-sm text-light-secondary uppercase tracking-wider">
              {product.origin}
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface pr-6">
              {product.name}
            </h3>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-title-lg text-light-primary font-semibold">{formatINR(price)}</span>
              <span className="text-body-sm text-light-on-surface-variant line-through">
                {formatINR(mrp)}
              </span>
              <span className="text-label-sm text-success">({discount}% OFF)</span>
            </div>
            <p className="text-body-sm text-light-on-surface-variant">{product.description}</p>

            {/* Pack Sizes */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {WEIGHTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-pressed={selectedWeight === w}
                  onClick={() => setSelectedWeight(w)}
                  className={`px-3 py-1 rounded text-label-sm border transition-colors ${
                    selectedWeight === w
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>

            {/* PIN Checker */}
            <div className="pt-2 flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                aria-label="Enter 6-digit PIN code"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="PIN code (e.g. 400001)"
                className="w-40 flex-1 rounded border border-light-outline-variant px-3 py-1.5 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="button"
                onClick={checkPin}
                className="px-3.5 py-1.5 rounded bg-light-surface-container border border-light-outline-variant text-label-md text-light-primary hover:border-light-primary"
              >
                Check
              </button>
            </div>
            {pinMsg && (
              <p className={`text-body-sm ${pinValid ? 'text-success' : 'text-light-error'}`}>
                {pinMsg}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                addToCart({
                  key: `${product.id}-${selectedWeight}`,
                  productId: product.id,
                  name: `${product.name} (${selectedWeight})`,
                  weight: selectedWeight,
                  price,
                  image: product.image,
                });
                setQuickView(null);
              }}
              className="w-full bg-light-primary text-light-on-primary py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Add to Cart — {formatINR(price)}
            </button>
            <Link
              to={`/product/${product.slug}`}
              onClick={() => setQuickView(null)}
              className="text-center text-label-md text-light-primary hover:underline py-1"
            >
              View Full Details &amp; Nutrition →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
