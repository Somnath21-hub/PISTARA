import React, { useState } from 'react';

export default function AdminCouponsSection({ coupons, onToggleCouponActive, onCreateCoupon, headerLink = null }) {
  const [showNewCoupon, setShowNewCoupon] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState(150);
  const [newCouponTitle, setNewCouponTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onCreateCoupon({ code: newCouponCode, discount: newCouponDiscount, title: newCouponTitle })) {
      setNewCouponCode('');
      setNewCouponDiscount(150);
      setNewCouponTitle('');
      setShowNewCoupon(false);
    }
  };

  return (
    <section
      id="campaigns"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4 scroll-mt-24 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Coupons &amp; Offers
            </h2>
            {headerLink}
          </div>
          <p className="text-body-sm text-light-on-surface-variant">
            Pause, enable, or launch promotional codes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewCoupon((v) => !v)}
          className="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors shrink-0"
        >
          {showNewCoupon ? 'Cancel' : '+ New Coupon'}
        </button>
      </div>

      {showNewCoupon && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5 animate-fade-in"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              aria-label="New coupon code"
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
              placeholder="CODE (e.g. SAVE250)"
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
            />
            <input
              type="number"
              required
              aria-label="Discount amount in rupees"
              min={10}
              value={newCouponDiscount}
              onChange={(e) => setNewCouponDiscount(e.target.value)}
              placeholder="Discount ₹"
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest tabular-nums focus:border-light-primary"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              aria-label="Coupon description"
              value={newCouponTitle}
              onChange={(e) => setNewCouponTitle(e.target.value)}
              placeholder="Description (e.g. Weekend Special)"
              className="flex-1 rounded-md border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3">
        {coupons.map((c) => (
          <div
            key={c.code}
            className={`p-3.5 rounded-md border border-light-outline-variant flex items-center justify-between gap-3 transition-opacity ${
              c.active ? 'bg-light-surface-container-low/60' : 'bg-light-surface opacity-65'
            }`}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <code className="font-body font-semibold text-title-sm text-light-primary tracking-wide">
                  {c.code}
                </code>
                <span
                  className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                    c.active
                      ? 'bg-success/10 text-success border border-success/25'
                      : 'bg-light-surface-container-highest text-light-on-surface-variant'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </span>
              </div>
              <span className="block text-body-sm text-light-on-surface-variant truncate mt-0.5">
                {c.adminSubtitle}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-label-md font-semibold text-light-on-surface tabular-nums">
                {c.uses} uses
              </span>
              <button
                type="button"
                onClick={() => onToggleCouponActive(c.code)}
                className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium hover:border-light-primary transition-colors"
              >
                {c.active ? 'Pause' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
