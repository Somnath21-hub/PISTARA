import React from 'react';
import Icon from '../../Icon';

export default function OffersSection({ coupons, onCopyCoupon, onApplyCoupon }) {
  return (
    <section id="offers" className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
      <div className="bg-light-primary text-light-on-primary rounded-lg p-5 lg:p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-gold-accent/40">
        <div className="flex items-center gap-3">
          <Icon name="sell" className="text-headline-md text-gold-accent shrink-0" />
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-primary">
              Grand Opening &amp; Festive Savings
            </h2>
            <p className="text-body-sm text-light-on-primary-container">
              Buy 2 Get 1 Free on Roasted Trail Mixes · Free Shipping ₹999+ · Stackable Bank Offers
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-gold-accent text-light-primary font-semibold text-label-md whitespace-nowrap">
          Limited-Time Deals
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {coupons
          .filter((c) => c.active)
          .slice(0, 4)
          .map((coupon) => (
            <div
              key={coupon.code}
              className="bg-light-surface-container-lowest border border-dashed border-light-secondary rounded-md p-5 flex flex-col justify-between gap-4 hover:border-light-primary hover:shadow-sm transition-all duration-state-change"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container text-label-sm">
                    {coupon.badge}
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">{coupon.expiry}</span>
                </div>
                <h3 className="font-headline text-headline-sm text-light-on-surface mt-3">
                  {coupon.title}
                </h3>
                <p className="text-body-sm text-light-on-surface-variant mt-1">{coupon.description}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant flex-wrap">
                <code className="font-body font-semibold text-title-sm text-light-primary tracking-wider">
                  {coupon.code}
                </code>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onCopyCoupon(coupon.code)}
                    className="px-2.5 py-1.5 rounded border border-light-outline-variant text-label-md hover:border-light-primary transition-colors"
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyCoupon(coupon.code, true)}
                    className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}
