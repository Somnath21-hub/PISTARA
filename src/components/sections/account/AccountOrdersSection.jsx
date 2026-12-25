import React from 'react';
import { Link } from 'react-router-dom';
import Pagination from '../../Pagination';
import usePagination from '../../../hooks/usePagination';
import { formatINR } from '../../../data/catalog';

const ORDERS_PER_PAGE = 4;

export default function AccountOrdersSection({ orders, onReorder }) {
  const {
    page: orderPage,
    setPage: setOrderPage,
    paginatedItems: paginatedOrders,
  } = usePagination(orders, ORDERS_PER_PAGE, []);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Recent Orders ({orders.length})
        </h2>
        <Link to="/shop" className="text-label-md text-light-primary font-semibold hover:underline">
          Browse New Harvests →
        </Link>
      </div>

      {paginatedOrders.map((ord) => {
        const isDelivered = ord.fulfillmentStatus === 'Delivered';
        return (
          <div
            key={ord.id}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <div>
                <span className="text-title-md font-semibold tabular-nums">
                  Order #{ord.id}
                </span>
                <span className="text-body-sm text-light-on-surface-variant ml-2">
                  {ord.date}
                </span>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-label-sm font-semibold ${
                  isDelivered
                    ? 'bg-success text-on-success'
                    : 'bg-light-secondary-container text-light-on-secondary-container'
                }`}
              >
                {ord.fulfillmentStatus}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={ord.items[0]?.image || '/images/almonds.webp'}
                  alt=""
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-14 rounded object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-title-sm font-medium truncate">
                    {ord.items.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(' + ')}
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                    Paid {formatINR(ord.total)} via Cashfree {ord.paymentMethod}
                  </p>
                  {ord.awb && (
                    <p className="text-label-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                      {ord.courier} · AWB {ord.awb} · <span className="text-success font-medium">{ord.eta}</span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onReorder(ord)}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                >
                  {isDelivered ? '1-Click Reorder' : 'Reorder'}
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <Pagination
        currentPage={orderPage}
        totalItems={orders.length}
        pageSize={ORDERS_PER_PAGE}
        itemLabel="orders"
        onPageChange={setOrderPage}
        className="pt-2"
      />
    </section>
  );
}
