import React from 'react';
import { formatINR } from '../../../data/catalog';

export default function OrderItemsPaymentSection({ order, totalUnits, gstIncluded }) {
  return (
    <div className="lg:col-span-8 flex flex-col gap-6">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
        <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Order Items ({order.items.length})
          </h2>
          <span className="text-label-sm text-light-on-surface-variant tabular-nums">
            {totalUnits} total unit{totalUnits === 1 ? '' : 's'}
          </span>
        </div>

        <div className="divide-y divide-light-outline-variant">
          {order.items.map((item, idx) => (
            <div key={idx} className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 rounded-md object-cover shrink-0 border border-light-outline-variant bg-light-surface-container-low"
                />
                <div className="min-w-0">
                  <p className="text-title-sm font-semibold text-light-on-surface leading-snug">
                    {item.name}
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                    Unit price: {formatINR(item.price)} · Qty: {item.qty}
                  </p>
                </div>
              </div>
              <span className="text-title-md font-semibold text-light-primary tabular-nums shrink-0">
                {formatINR(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm">
        <h2 className="font-headline text-headline-sm text-light-on-surface pb-3 border-b border-light-outline-variant mb-4">
          Payment Breakdown
        </h2>
        <div className="flex flex-col gap-2.5 text-body-sm tabular-nums">
          <div className="flex justify-between text-light-on-surface-variant">
            <span>Items Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-success font-medium">
              <span>Coupon Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
              <span>−{formatINR(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-light-on-surface-variant">
            <span>GST (5% Included)</span>
            <span>{formatINR(gstIncluded)}</span>
          </div>
          <div className="flex justify-between text-light-on-surface-variant">
            <span>Shipping &amp; Cold-Chain Handling</span>
            <span>{order.shipping === 0 ? 'Free' : formatINR(order.shipping)}</span>
          </div>
          <div className="flex justify-between text-light-on-surface-variant">
            <span>Payment Method</span>
            <span className="font-medium text-light-on-surface">
              Cashfree · {order.paymentMethod} ({order.paymentStatus})
            </span>
          </div>
          <div className="flex justify-between text-title-lg font-semibold text-light-primary pt-3 mt-1 border-t border-light-outline-variant">
            <span>Grand Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
