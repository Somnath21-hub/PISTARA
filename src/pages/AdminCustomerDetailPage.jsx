import React, { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import Pagination from '../components/Pagination';
import SEOHead from '../components/SEOHead';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { aggregateCustomers } from '../utils/adminCustomers';
import { getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';
import { formatINR } from '../data/catalog';

const ORDERS_PER_PAGE = 5;
const STATUS_FILTERS = ['all', 'Packing', 'Dispatched', 'Delivered'];

export default function AdminCustomerDetailPage() {
  const { customerKey } = useParams();
  const { orders, inventory } = useStore();
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const customers = useMemo(() => aggregateCustomers(orders), [orders]);
  const customer = useMemo(
    () => customers.find((c) => c.key === customerKey) || null,
    [customers, customerKey]
  );

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const filteredOrders = useMemo(() => {
    if (!customer) return [];
    if (orderStatusFilter === 'all') return customer.orders;
    return customer.orders.filter((o) => o.adminStatus === orderStatusFilter);
  }, [customer, orderStatusFilter]);

  const {
    page,
    setPage,
    paginatedItems: paginatedOrders,
  } = usePagination(filteredOrders, ORDERS_PER_PAGE, [customerKey, orderStatusFilter]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={customer ? `${customer.name} — Customer | Pistara` : 'Customer Not Found — Pistara'}
        description="Pistara merchant customer profile, addresses, purchased items, and complete order history."
        path={`/admin/customers/${customerKey || ''}`}
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="customer-detail"
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20 print:static">
          <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Customers', to: '/admin/customers' },
                { label: customer ? customer.name : 'Not Found' },
              ]}
            />

            {customer && (
              <div className="flex items-center gap-2 print:hidden">
                <Link
                  to={`/admin/customers/${customer.key}/message`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors"
                >
                  <Icon name="send" className="text-body-md" />
                  <span>Send Message</span>
                </Link>
                <a
                  href={`tel:${customer.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <Icon name="call" className="text-body-md" />
                  <span className="hidden sm:inline">Call</span>
                </a>
                <a
                  href={`https://wa.me/${customer.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-success text-on-success text-label-sm font-medium hover:opacity-95 transition-opacity"
                >
                  <Icon name="chat" className="text-body-md" />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <Icon name="print" className="text-body-md" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1180px] w-full mx-auto flex flex-col gap-6">
          {!customer ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="person_off" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Customer Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find a customer record matching this link in your merchant console.
              </p>
              <Link
                to="/admin/customers"
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Back to All Customers
              </Link>
            </div>
          ) : (
            <>
              {/* Customer Header */}
              <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={customer.avatar}
                    alt={customer.name}
                    width={56}
                    height={56}
                    loading="eager"
                    decoding="sync"
                    className="w-14 h-14 rounded-full object-cover border-2 border-light-outline-variant bg-light-surface-container-low shrink-0 shadow-sm"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface truncate">
                        {customer.name}
                      </h1>
                      {customer.isRepeat && (
                        <span className="px-2.5 py-0.5 rounded-full bg-success/10 text-success border border-success/25 text-label-sm font-semibold">
                          Repeat Buyer
                        </span>
                      )}
                      {customer.isHighValue && (
                        <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-semibold">
                          High Value
                        </span>
                      )}
                    </div>
                    <p className="text-body-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                      {customer.phone} · {customer.city} · Customer since {customer.firstOrderDate}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="block text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    Lifetime Spend
                  </span>
                  <span className="font-headline text-headline-md text-light-primary font-semibold tabular-nums">
                    {formatINR(customer.totalSpent)}
                  </span>
                </div>
              </section>

              {/* KPI Strip */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Total Orders</span>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1 leading-none">
                    {customer.orderCount}
                  </p>
                  <p className="text-label-sm text-light-on-surface-variant mt-1.5 tabular-nums">
                    {customer.activeCount} active · {customer.deliveredCount} delivered
                  </p>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Lifetime Spend</span>
                  <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1 leading-none">
                    {formatINR(customer.totalSpent)}
                  </p>
                  <p className="text-label-sm text-success mt-1.5 tabular-nums">
                    {customer.totalDiscount > 0 ? `${formatINR(customer.totalDiscount)} saved via coupons` : 'No coupon discounts'}
                  </p>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Avg Order Value</span>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1 leading-none">
                    {formatINR(customer.avgOrderValue)}
                  </p>
                  <p className="text-label-sm text-light-on-surface-variant mt-1.5 tabular-nums">
                    Across {customer.orderCount} order{customer.orderCount === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Payment Split</span>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1 leading-none">
                    {customer.prepaidCount}/{customer.orderCount}
                  </p>
                  <p className="text-label-sm text-light-on-surface-variant mt-1.5 tabular-nums">
                    {customer.prepaidCount} prepaid · {customer.codCount} COD
                  </p>
                </div>
              </section>

              {/* Main 2-Column Content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: All Orders by this Customer */}
                <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
                  <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        All Orders ({filteredOrders.length})
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant">
                        Every order placed by {customer.name}.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter customer orders by status">
                      {STATUS_FILTERS.map((f) => {
                        const active = orderStatusFilter === f;
                        return (
                          <button
                            key={f}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setOrderStatusFilter(f)}
                            className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                              active
                                ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                                : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                            }`}
                          >
                            {f === 'all' ? 'All' : f}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="p-10 text-center flex flex-col items-center gap-2">
                      <Icon name="search_off" className="text-headline-md text-light-outline" />
                      <p className="text-body-sm text-light-on-surface-variant">
                        No {orderStatusFilter.toLowerCase()} orders for this customer.
                      </p>
                      <button
                        type="button"
                        onClick={() => setOrderStatusFilter('all')}
                        className="mt-1 text-label-sm font-semibold text-light-primary hover:underline"
                      >
                        Show all orders
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-light-outline-variant">
                      {paginatedOrders.map((ord) => {
                        const isPaid = ord.paymentStatus.startsWith('PAID');
                        return (
                          <div key={ord.id} className="p-4 sm:p-5 flex flex-col gap-3 hover:bg-light-surface-container-low/50 transition-colors">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <Link
                                  to={`/admin/orders/${ord.id}`}
                                  className="text-title-sm font-semibold text-light-primary hover:underline tabular-nums"
                                >
                                  #{ord.id}
                                </Link>
                                <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                                  {ord.date}{ord.time ? ` · ${ord.time}` : ''}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                                    isPaid
                                      ? 'bg-success/10 text-success border border-success/25'
                                      : 'bg-warning/15 text-warning border border-warning/30'
                                  }`}
                                >
                                  {ord.paymentStatus}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                                    ord.adminStatus === 'Delivered'
                                      ? 'bg-success text-on-success'
                                      : ord.adminStatus === 'Dispatched'
                                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                                      : 'bg-warning text-on-warning'
                                  }`}
                                >
                                  {ord.adminStatus}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={ord.items[0]?.image || '/images/almonds.webp'}
                                  alt=""
                                  width={56}
                                  height={56}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-14 h-14 rounded-md object-cover shrink-0 border border-light-outline-variant"
                                />
                                <div className="min-w-0">
                                  <p className="text-body-sm font-medium text-light-on-surface truncate">
                                    {ord.items.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(' + ')}
                                  </p>
                                  <p className="text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                                    {ord.courier || 'Unassigned'}
                                    {ord.awb ? ` · AWB ${ord.awb}` : ''}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                <span className="text-title-md font-semibold text-light-primary tabular-nums">
                                  {formatINR(ord.total)}
                                </span>
                                <Link
                                  to={`/admin/orders/${ord.id}`}
                                  aria-label={`View order ${ord.id}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary transition-colors"
                                >
                                  <Icon name="visibility" className="text-[15px]" />
                                  <span>View Order</span>
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <Pagination
                    currentPage={page}
                    totalItems={filteredOrders.length}
                    pageSize={ORDERS_PER_PAGE}
                    itemLabel="orders"
                    onPageChange={setPage}
                    className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40"
                  />
                </section>

                {/* Right: Contact, Addresses, Top Products & Coupons */}
                <aside className="lg:col-span-4 flex flex-col gap-6">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Addresses ({customer.addresses.length})
                    </h2>
                    <div className="flex flex-col gap-3">
                      {customer.addresses.map((addr, idx) => (
                        <div key={idx} className="text-body-sm">
                          <span className="inline-flex px-2 py-0.5 rounded bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant mb-1">
                            {addr.label}
                          </span>
                          <p className="text-light-on-surface leading-relaxed">{addr.address}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Most Ordered Products
                    </h2>
                    <div className="flex flex-col gap-3">
                      {customer.topProducts.map((item) => (
                        <div key={item.name} className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={item.image}
                              alt=""
                              width={40}
                              height={40}
                              loading="lazy"
                              decoding="async"
                              className="w-10 h-10 rounded object-cover shrink-0 border border-light-outline-variant"
                            />
                            <div className="min-w-0">
                              <p className="text-body-sm font-medium text-light-on-surface truncate">
                                {item.name}
                              </p>
                              <p className="text-label-sm text-light-on-surface-variant tabular-nums">
                                Qty ordered: {item.qty}
                              </p>
                            </div>
                          </div>
                          <span className="text-label-md font-semibold text-light-primary tabular-nums shrink-0">
                            {formatINR(item.spend)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2.5 text-body-sm shadow-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Coupons &amp; Summary
                    </h2>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">First Order</span>
                      <span className="font-medium text-light-on-surface tabular-nums">{customer.firstOrderDate}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">Last Order</span>
                      <span className="font-medium text-light-on-surface tabular-nums">{customer.lastOrderDate}</span>
                    </div>
                    <div className="flex justify-between gap-2 items-start">
                      <span className="text-light-on-surface-variant">Coupons Used</span>
                      <span className="font-medium text-light-on-surface text-right">
                        {customer.couponsUsed.length > 0 ? customer.couponsUsed.join(', ') : 'None'}
                      </span>
                    </div>
                  </section>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
