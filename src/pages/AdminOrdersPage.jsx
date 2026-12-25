import React, { useState, useMemo } from 'react';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import AdminOrdersFilters from '../components/sections/admin/AdminOrdersFilters';
import AdminOrdersSection from '../components/sections/admin/AdminOrdersSection';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { exportOrdersCsv } from '../utils/exportOrdersCsv';
import { formatINR } from '../data/catalog';

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

const SUMMARY_CARDS = [
  { key: 'all', label: 'All Orders', icon: 'receipt_long', badgeClass: 'bg-light-primary/10 text-light-primary' },
  { key: 'Packing', label: 'Packing', icon: 'inventory_2', badgeClass: 'bg-warning/15 text-warning' },
  { key: 'Dispatched', label: 'Dispatched', icon: 'local_shipping', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container' },
  { key: 'Delivered', label: 'Delivered', icon: 'check_circle', badgeClass: 'bg-success/10 text-success' },
];

const AMOUNT_LABELS = {
  'under-1500': 'Under ₹1,500',
  '1500-5000': '₹1,500 – ₹5,000',
  '5000-plus': '₹5,000+',
};

const PAYMENT_LABELS = {
  prepaid: 'Prepaid',
  cod: 'COD',
  UPI: 'UPI',
  Card: 'Card',
  NEFT: 'NEFT',
};

function parseOrderTimestamp(order) {
  const full = Date.parse(`${order.date} ${order.time || ''}`.trim());
  if (!Number.isNaN(full)) return full;
  const dateOnly = Date.parse(order.date);
  return Number.isNaN(dateOnly) ? 0 : dateOnly;
}

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, inventory } = useStore();

  const [orderFilter, setOrderFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [courierFilter, setCourierFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [amountFilter, setAmountFilter] = useState('all');
  const [couponFilter, setCouponFilter] = useState('all');
  const [addressFilter, setAddressFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [orderSearch, setOrderSearch] = useState('');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  const metrics = useMemo(() => {
    const packing = orders.filter((o) => o.adminStatus === 'Packing').length;
    const dispatched = orders.filter((o) => o.adminStatus === 'Dispatched').length;
    const delivered = orders.filter((o) => o.adminStatus === 'Delivered').length;
    const lowStock = inventory.filter((i) => i.stockKg <= 25).length;
    const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
    return { packing, dispatched, delivered, lowStock, totalRev };
  }, [orders, inventory]);

  const filterCounts = useMemo(
    () => ({
      all: orders.length,
      Packing: metrics.packing,
      Dispatched: metrics.dispatched,
      Delivered: metrics.delivered,
    }),
    [orders.length, metrics.packing, metrics.dispatched, metrics.delivered]
  );

  const courierOptions = useMemo(
    () => [...new Set(orders.map((o) => o.courier).filter(Boolean))].sort(),
    [orders]
  );

  const cityOptions = useMemo(
    () => [...new Set(orders.map((o) => o.city).filter(Boolean))].sort(),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    const fromTs = dateFrom ? Date.parse(`${dateFrom}T00:00:00`) : null;
    const toTs = dateTo ? Date.parse(`${dateTo}T23:59:59`) : null;

    const list = orders.filter((o) => {
      if (orderFilter !== 'all' && o.adminStatus !== orderFilter) return false;

      if (paymentFilter === 'prepaid' && !o.paymentStatus.startsWith('PAID')) return false;
      if (paymentFilter === 'cod' && o.paymentStatus.startsWith('PAID')) return false;
      if (['UPI', 'Card', 'NEFT'].includes(paymentFilter) && o.paymentMethod !== paymentFilter) return false;

      if (courierFilter !== 'all' && o.courier !== courierFilter) return false;
      if (cityFilter !== 'all' && o.city !== cityFilter) return false;

      if (amountFilter === 'under-1500' && o.total >= 1500) return false;
      if (amountFilter === '1500-5000' && (o.total < 1500 || o.total > 5000)) return false;
      if (amountFilter === '5000-plus' && o.total <= 5000) return false;

      if (couponFilter === 'with-coupon' && !o.couponCode) return false;
      if (couponFilter === 'no-coupon' && Boolean(o.couponCode)) return false;

      if (addressFilter !== 'all' && (o.addressLabel || 'Home') !== addressFilter) return false;

      if (fromTs || toTs) {
        const orderTs = parseOrderTimestamp(o);
        if (fromTs && orderTs < fromTs) return false;
        if (toTs && orderTs > toTs) return false;
      }

      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        (o.phone && o.phone.toLowerCase().includes(q)) ||
        (o.awb && o.awb.toLowerCase().includes(q)) ||
        (o.courier && o.courier.toLowerCase().includes(q)) ||
        (o.couponCode && o.couponCode.toLowerCase().includes(q)) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'newest') sorted.sort((a, b) => parseOrderTimestamp(b) - parseOrderTimestamp(a));
    if (sortBy === 'oldest') sorted.sort((a, b) => parseOrderTimestamp(a) - parseOrderTimestamp(b));
    if (sortBy === 'total-desc') sorted.sort((a, b) => b.total - a.total);
    if (sortBy === 'total-asc') sorted.sort((a, b) => a.total - b.total);
    if (sortBy === 'customer-asc') sorted.sort((a, b) => a.customer.localeCompare(b.customer));
    return sorted;
  }, [
    orders,
    orderFilter,
    paymentFilter,
    courierFilter,
    cityFilter,
    amountFilter,
    couponFilter,
    addressFilter,
    dateFrom,
    dateTo,
    orderSearch,
    sortBy,
  ]);

  const {
    page: orderPage,
    setPage: setOrderPage,
    paginatedItems: paginatedOrders,
  } = usePagination(filteredOrders, pageSize, [
    orderFilter,
    paymentFilter,
    courierFilter,
    cityFilter,
    amountFilter,
    couponFilter,
    addressFilter,
    dateFrom,
    dateTo,
    orderSearch,
    sortBy,
    pageSize,
  ]);

  const clearFilters = () => {
    setOrderFilter('all');
    setPaymentFilter('all');
    setCourierFilter('all');
    setCityFilter('all');
    setAmountFilter('all');
    setCouponFilter('all');
    setAddressFilter('all');
    setDateFrom('');
    setDateTo('');
    setSortBy('newest');
    setOrderSearch('');
  };

  const activeChips = [];
  if (orderSearch.trim()) {
    activeChips.push({
      key: 'search',
      label: `Search: "${orderSearch.trim()}"`,
      onRemove: () => setOrderSearch(''),
    });
  }
  if (orderFilter !== 'all') {
    activeChips.push({
      key: 'status',
      label: `Status: ${orderFilter}`,
      onRemove: () => setOrderFilter('all'),
    });
  }
  if (paymentFilter !== 'all') {
    activeChips.push({
      key: 'payment',
      label: `Payment: ${PAYMENT_LABELS[paymentFilter] || paymentFilter}`,
      onRemove: () => setPaymentFilter('all'),
    });
  }
  if (courierFilter !== 'all') {
    activeChips.push({
      key: 'courier',
      label: `Courier: ${courierFilter}`,
      onRemove: () => setCourierFilter('all'),
    });
  }
  if (cityFilter !== 'all') {
    activeChips.push({
      key: 'city',
      label: `City: ${cityFilter}`,
      onRemove: () => setCityFilter('all'),
    });
  }
  if (amountFilter !== 'all') {
    activeChips.push({
      key: 'amount',
      label: `Value: ${AMOUNT_LABELS[amountFilter]}`,
      onRemove: () => setAmountFilter('all'),
    });
  }
  if (couponFilter !== 'all') {
    activeChips.push({
      key: 'coupon',
      label: couponFilter === 'with-coupon' ? 'With Coupon' : 'No Coupon',
      onRemove: () => setCouponFilter('all'),
    });
  }
  if (addressFilter !== 'all') {
    activeChips.push({
      key: 'address',
      label: `Address: ${addressFilter}`,
      onRemove: () => setAddressFilter('all'),
    });
  }
  if (dateFrom) {
    activeChips.push({
      key: 'dateFrom',
      label: `From: ${dateFrom}`,
      onRemove: () => setDateFrom(''),
    });
  }
  if (dateTo) {
    activeChips.push({
      key: 'dateTo',
      label: `To: ${dateTo}`,
      onRemove: () => setDateTo(''),
    });
  }

  const filteredValue = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + o.total, 0),
    [filteredOrders]
  );

  const totalSafe = orders.length || 1;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Orders — Merchant Console | Pistara"
        description="Search, filter, export, and manage all Pistara merchant orders."
        path="/admin/orders"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="orders"
        pendingCount={metrics.packing}
        lowStockCount={metrics.lowStock}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Orders' },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {orders.length} orders · {formatINR(metrics.totalRev)}
            </span>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-5">
          <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                Orders Queue
              </h1>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                Select a status card to focus, narrow with filters, or update fulfillment inline.
              </p>
            </div>
          </section>

          {/* Interactive Status Summary Cards (Single source of truth for Status filter) */}
          <section aria-label="Order counts by status" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {SUMMARY_CARDS.map((card) => {
              const active = orderFilter === card.key;
              const count = filterCounts[card.key];
              const share = Math.round((count / totalSafe) * 100);
              return (
                <button
                  key={card.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOrderFilter(card.key)}
                  className={`text-left rounded-lg p-4 flex items-center justify-between gap-3 transition-all ${
                    active
                      ? 'bg-light-surface-container-lowest border-2 border-light-primary shadow-md'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary shadow-sm'
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`block text-label-md font-medium ${active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                      {card.label}
                    </span>
                    <span className="block font-headline text-headline-lg text-light-on-surface leading-tight mt-0.5 tabular-nums">
                      {count}
                    </span>
                    <span className="block text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                      {card.key === 'all' ? 'Total queue' : `${share}% of orders`}
                    </span>
                  </div>
                  <span className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${card.badgeClass}`}>
                    <Icon name={card.icon} className="text-title-md" />
                  </span>
                </button>
              );
            })}
          </section>

          {/* Progressive-Disclosure Filter & Sort Toolbar */}
          <AdminOrdersFilters
            orderSearch={orderSearch}
            onOrderSearchChange={setOrderSearch}
            paymentFilter={paymentFilter}
            onPaymentFilterChange={setPaymentFilter}
            courierFilter={courierFilter}
            onCourierFilterChange={setCourierFilter}
            courierOptions={courierOptions}
            cityFilter={cityFilter}
            onCityFilterChange={setCityFilter}
            cityOptions={cityOptions}
            amountFilter={amountFilter}
            onAmountFilterChange={setAmountFilter}
            couponFilter={couponFilter}
            onCouponFilterChange={setCouponFilter}
            addressFilter={addressFilter}
            onAddressFilterChange={setAddressFilter}
            dateFrom={dateFrom}
            onDateFromChange={setDateFrom}
            dateTo={dateTo}
            onDateToChange={setDateTo}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            activeChips={activeChips}
            onResetAll={clearFilters}
          />

          <AdminOrdersSection
            title={orderFilter === 'all' ? 'All Orders' : `${orderFilter} Orders`}
            subtitle="Click an order ID or View to inspect items, customer contact, and dispatch tracking."
            summaryBadge={
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant tabular-nums">
                {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'} · {formatINR(filteredValue)}
              </span>
            }
            showStatusPills={false}
            showLogistics={true}
            orderFilter={orderFilter}
            onOrderFilterChange={setOrderFilter}
            filterCounts={filterCounts}
            filteredOrders={filteredOrders}
            paginatedOrders={paginatedOrders}
            orderPage={orderPage}
            ordersPerPage={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageSizeChange={setPageSize}
            onOrderPageChange={setOrderPage}
            onExportCsv={() => exportOrdersCsv(filteredOrders, orderFilter)}
            onClearFilters={clearFilters}
            onUpdateOrderStatus={updateOrderStatus}
          />
        </main>
      </div>
    </div>
  );
}
