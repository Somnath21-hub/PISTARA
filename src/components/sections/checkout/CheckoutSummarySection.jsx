import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../../data/catalog';

export default function CheckoutSummarySection({
  cart,
  cartSummary,
  couponInput,
  onCouponInputChange,
  onApplyCoupon,
  appliedCoupon,
  onRemoveCoupon,
  deliverySpeed,
  totalShipping,
  finalPayable,
}) {
  return (
    <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
      <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
        Order Summary ({cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'Item' : 'Items'})
      </h2>

      {cart.length === 0 ? (
        <div className="py-6 text-center flex flex-col items-center gap-3">
          <p className="text-body-md text-light-on-surface-variant">
            Your harvest bag is currently empty.
          </p>
          <Link
            to="/shop"
            className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
          >
            Browse Dry Fruits
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
          {cart.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-14 rounded object-cover shrink-0 bg-light-surface-container-low"
                />
                <div className="min-w-0">
                  <p className="text-title-sm truncate">{item.name}</p>
                  <p className="text-body-sm text-light-on-surface-variant">Qty: {item.qty}</p>
                </div>
              </div>
              <span className="text-title-sm font-semibold tabular-nums shrink-0">
                {formatINR(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 4. Offers / Coupon */}
      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
        <span className="text-label-md text-light-on-surface font-medium">4. Apply Offers &amp; Coupon</span>
        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Coupon or gift card code"
            value={couponInput}
            onChange={(e) => onCouponInputChange(e.target.value)}
            placeholder="Coupon or Gift Card"
            className="flex-1 rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
          />
          <button
            type="button"
            onClick={onApplyCoupon}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Breakdown */}
      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-body-sm tabular-nums">
        <div className="flex justify-between">
          <span>Item Subtotal</span>
          <span>{formatINR(cartSummary.subtotal)}</span>
        </div>
        <div className="flex justify-between text-success items-center">
          <span className="flex items-center gap-1.5">
            {appliedCoupon ? `Coupon (${appliedCoupon.code})` : 'Coupon Discount'}
            {appliedCoupon && (
              <button
                type="button"
                onClick={onRemoveCoupon}
                className="text-label-sm underline text-light-error"
              >
                Remove
              </button>
            )}
          </span>
          <span>-{formatINR(cartSummary.discount)}</span>
        </div>
        <div className="flex justify-between">
          <span>GST (5% Included)</span>
          <span>{formatINR(cartSummary.gstIncluded)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping {deliverySpeed === 'express' ? '(Express)' : ''}</span>
          <span className={totalShipping === 0 ? 'text-success' : ''}>
            {totalShipping === 0 ? 'Free' : formatINR(totalShipping)}
          </span>
        </div>
        <div className="flex justify-between text-title-lg text-light-primary font-semibold pt-3 border-t border-light-outline-variant">
          <span>Total Payable</span>
          <span>{formatINR(finalPayable)}</span>
        </div>
      </div>

      <p className="text-body-sm text-light-on-surface-variant mt-4 leading-relaxed">
        By placing your order, you agree to our{' '}
        <Link to="/terms" className="text-light-primary hover:underline">
          Terms
        </Link>
        ,{' '}
        <Link to="/privacy-policy" className="text-light-primary hover:underline">
          Privacy Policy
        </Link>
        ,{' '}
        <Link to="/shipping-policy" className="text-light-primary hover:underline">
          Shipping Policy
        </Link>
        , and{' '}
        <Link to="/refund-policy" className="text-light-primary hover:underline">
          Return &amp; Refund Policy
        </Link>
        .
      </p>
    </aside>
  );
}
