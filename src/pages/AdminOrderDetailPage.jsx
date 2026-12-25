import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import OrderFulfillmentSection from '../components/sections/admin/OrderFulfillmentSection';
import OrderItemsPaymentSection from '../components/sections/admin/OrderItemsPaymentSection';
import OrderCustomerMetaSection from '../components/sections/admin/OrderCustomerMetaSection';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';

export default function AdminOrderDetailPage() {
  const { orderId } = useParams();
  const { orders, updateOrderStatus, updateOrderDispatch, showToast } = useStore();

  const order = useMemo(
    () => orders.find((o) => o.id.toUpperCase() === (orderId || '').toUpperCase()) || null,
    [orders, orderId]
  );

  const totalUnits = order ? order.items.reduce((s, i) => s + i.qty, 0) : 0;
  const gstIncluded = order ? Math.round((order.subtotal - (order.discount || 0)) * 0.05) : 0;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={order ? `Order #${order.id} — Merchant Console | Pistara` : 'Order Not Found — Pistara'}
        description="Pistara merchant order details, tracking, and dispatch management."
        path={`/admin/orders/${orderId || ''}`}
        robots="noindex, nofollow"
      />

      <AdminSidebar mode="detail" />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20 print:static">
          <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Orders', to: '/admin#orders' },
                { label: order ? `#${order.id}` : 'Not Found' },
              ]}
            />

            {order && (
              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <Icon name="print" className="text-title-sm" />
                  <span>Print</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1180px] w-full mx-auto flex flex-col gap-6">
          {!order ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="search_off" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Order Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find order <strong className="tabular-nums">#{orderId}</strong> in your merchant queue.
              </p>
              <Link
                to="/admin"
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Return to Dashboard
              </Link>
            </div>
          ) : (
            <>
              {/* Title & Quick Meta Badges */}
              <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface tabular-nums">
                      Order #{order.id}
                    </h1>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                        order.paymentStatus.startsWith('PAID')
                          ? 'bg-success/10 text-success border border-success/25'
                          : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                        order.adminStatus === 'Delivered'
                          ? 'bg-success text-on-success'
                          : order.adminStatus === 'Dispatched'
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-warning text-on-warning'
                      }`}
                    >
                      {order.adminStatus}
                    </span>
                  </div>
                  <p className="text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                    Placed on {order.date} at {order.time} · {totalUnits} unit{totalUnits === 1 ? '' : 's'} · {order.city}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="block text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    Order Total
                  </span>
                  <span className="font-headline text-headline-md text-light-primary font-semibold tabular-nums">
                    {formatINR(order.total)}
                  </span>
                </div>
              </section>

              <OrderFulfillmentSection
                order={order}
                totalUnits={totalUnits}
                onUpdateOrderStatus={updateOrderStatus}
                onUpdateOrderDispatch={updateOrderDispatch}
                onShowToast={showToast}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <OrderItemsPaymentSection
                  order={order}
                  totalUnits={totalUnits}
                  gstIncluded={gstIncluded}
                />
                <OrderCustomerMetaSection order={order} />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
