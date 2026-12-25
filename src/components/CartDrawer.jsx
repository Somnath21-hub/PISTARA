import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import Icon from './Icon';

export default function CartDrawer() {
  const {
    cart,
    cartSummary,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const progressPct = Math.min(100, Math.round((cartSummary.subtotal / 999) * 100));

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    if (res.ok) setCouponInput('');
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-light-surface h-full flex flex-col justify-between shadow-2xl border-l border-light-outline-variant">
        {/* Header */}
        <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface leading-tight">
              Your Harvest Bag
            </h3>
            <p className="text-body-sm text-light-on-surface-variant tabular-nums">
              {cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary text-light-on-surface"
          >
            <Icon name="close" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-light-surface-container-low border-b border-light-outline-variant">
            <p className="text-body-sm text-light-on-surface mb-1.5 flex items-center gap-1.5">
              <Icon
                name={cartSummary.freeShipRemaining === 0 ? 'verified' : 'local_shipping'}
                className={`text-title-sm ${
                  cartSummary.freeShipRemaining === 0 ? 'text-success' : 'text-light-secondary'
                }`}
              />
              {cartSummary.freeShipRemaining === 0 ? (
                <span>
                  You unlocked <strong className="text-success">Free Pan-India Shipping!</strong>
                </span>
              ) : (
                <span>
                  Add <strong className="tabular-nums">{formatINR(cartSummary.freeShipRemaining)}</strong> more
                  for Free Shipping
                </span>
              )}
            </p>
            <div className="w-full h-1.5 rounded-full bg-light-outline-variant/50 overflow-hidden">
              <div
                className="h-full bg-success transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3.5">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 gap-4">
              <div className="w-16 h-16 rounded-full bg-light-surface-container flex items-center justify-center text-light-outline">
                <Icon name="shopping_bag" className="text-headline-md" />
              </div>
              <div>
                <p className="font-headline text-headline-sm text-light-on-surface">
                  Your harvest bag is empty
                </p>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  Explore Kashmiri almonds, Goan cashews, and custom gift hampers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Explore Shop All
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex items-start gap-3 p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 rounded object-cover shrink-0 bg-light-surface-container-low"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-title-sm text-light-on-surface leading-snug">{item.name}</p>
                  {item.meta && (
                    <p className="text-body-sm text-light-on-surface-variant truncate mt-0.5">{item.meta}</p>
                  )}
                  <p className="text-body-sm text-light-primary font-medium tabular-nums mt-0.5">
                    {formatINR(item.price)}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="inline-flex items-center border border-light-outline-variant rounded">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container-low text-title-sm"
                      >
                        -
                      </button>
                      <span className="w-7 text-center text-label-md tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container-low text-title-sm"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-title-sm text-light-on-surface font-semibold tabular-nums">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.key)}
                  aria-label={`Remove ${item.name}`}
                  className="text-light-on-surface-variant hover:text-light-error p-1"
                >
                  <Icon name="close" className="text-title-md" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        <div className="p-5 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3">
          {cart.length > 0 && (
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                aria-label="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon (e.g. PISTARA30, FIRST150)"
                className="flex-1 rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded border border-light-primary text-light-primary text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors"
              >
                Apply
              </button>
            </form>
          )}

          <div className="flex flex-col gap-1.5 text-body-sm">
            <div className="flex justify-between text-light-on-surface-variant">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(cartSummary.subtotal)}</span>
            </div>
            <div className="flex justify-between text-success items-center">
              <span className="flex items-center gap-1.5">
                {appliedCoupon ? `Coupon (${appliedCoupon.code})` : 'Coupon Discount'}
                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-label-sm underline text-light-error hover:opacity-80"
                  >
                    Remove
                  </button>
                )}
              </span>
              <span className="tabular-nums">-{formatINR(cartSummary.discount)}</span>
            </div>
            <div className="flex justify-between text-light-on-surface-variant">
              <span>Shipping</span>
              <span className="tabular-nums">
                {cartSummary.shipping === 0 ? 'Free' : formatINR(cartSummary.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-title-lg text-light-primary font-semibold pt-2 border-t border-light-outline-variant">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatINR(cartSummary.total)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full bg-light-primary text-light-on-primary py-3.5 rounded text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Proceed to Cashfree Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
