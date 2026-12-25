import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../Icon';
import { getCustomerKey, getCustomerAvatar } from '../../../utils/adminCustomers';

export default function OrderCustomerMetaSection({ order }) {
  const customerKey = getCustomerKey(order);
  const avatar = getCustomerAvatar(order.customer, customerKey);

  return (
    <aside className="lg:col-span-4 flex flex-col gap-6">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Customer
          </h2>
          <Link
            to={`/admin/customers/${customerKey}`}
            className="text-label-sm font-semibold text-light-primary hover:underline"
          >
            View Profile →
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt={order.customer}
            width={44}
            height={44}
            loading="lazy"
            decoding="async"
            className="w-11 h-11 rounded-full object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
          />
          <div className="min-w-0">
            <Link
              to={`/admin/customers/${customerKey}`}
              className="text-title-sm font-semibold text-light-on-surface hover:text-light-primary hover:underline truncate block"
            >
              {order.customer}
            </Link>
            <p className="text-body-sm text-light-on-surface-variant tabular-nums">
              {order.phone}
            </p>
          </div>
        </div>
        <div className="flex gap-2 pt-1 print:hidden">
          <a
            href={`tel:${order.phone.replace(/\s+/g, '')}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium hover:border-light-primary transition-colors"
          >
            <Icon name="call" className="text-body-md" />
            <span>Call</span>
          </a>
          <a
            href={`https://wa.me/${order.phone.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-success text-on-success text-label-sm font-medium hover:opacity-95 transition-opacity"
          >
            <Icon name="chat" className="text-body-md" />
            <span>WhatsApp</span>
          </a>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2 text-body-sm shadow-sm">
        <div className="flex items-center justify-between pb-2.5 border-b border-light-outline-variant">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Delivery Address
          </h2>
          <span className="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-on-surface-variant">
            {order.addressLabel || 'Home'}
          </span>
        </div>
        <p className="text-light-on-surface leading-relaxed mt-1">{order.address}</p>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2.5 text-body-sm shadow-sm">
        <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
          Order Metadata
        </h2>
        <div className="flex justify-between gap-2">
          <span className="text-light-on-surface-variant">Order ID</span>
          <span className="font-semibold text-light-on-surface tabular-nums">#{order.id}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-light-on-surface-variant">City</span>
          <span className="font-medium text-light-on-surface">{order.city}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-light-on-surface-variant">Coupon</span>
          <span className="font-medium text-light-on-surface">{order.couponCode || 'None'}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-light-on-surface-variant">Placed</span>
          <span className="font-medium text-light-on-surface tabular-nums">{order.date}</span>
        </div>
      </section>
    </aside>
  );
}
