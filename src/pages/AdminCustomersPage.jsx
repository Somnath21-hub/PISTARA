import React, { useState, useMemo } from 'react';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import AdminCustomersFilters from '../components/sections/admin/AdminCustomersFilters';
import AdminCustomersSection from '../components/sections/admin/AdminCustomersSection';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { aggregateCustomers, exportCustomersCsv } from '../utils/adminCustomers';
import { getLowStockCount } from '../utils/adminHelpers';
import { formatINR } from '../data/catalog';

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

const SEGMENT_CARDS = [
  { key: 'all', label: 'All Customers', icon: 'group', badgeClass: 'bg-light-primary/10 text-light-primary' },
  { key: 'repeat', label: 'Repeat Buyers', icon: 'autorenew', badgeClass: 'bg-success/10 text-success' },
  { key: 'active', label: 'Active Orders', icon: 'local_shipping', badgeClass: 'bg-warning/15 text-warning' },
  { key: 'high-value', label: 'High Value', icon: 'workspace_premium', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container' },
];

const SEGMENT_TITLES = {
  all: 'All Customers',
  repeat: 'Repeat Buyers',
  active: 'Customers With Active Orders',
  'high-value': 'High-Value Customers (₹5,000+)',
};

const ORDER_STATE_LABELS = {
  'has-active': 'Has Active Orders',
  'has-packing': 'Has Packing Orders',
  'has-dispatched': 'Has Dispatched Orders',
  'delivered-only': 'Delivered Only',
};

const SPEND_LABELS = {
  'under-2000': 'Under ₹2,000',
  '2000-5000': '₹2,000 – ₹5,000',
  '5000-plus': '₹5,000+',
};

export default function AdminCustomersPage() {
  const { orders, inventory } = useStore();

  const [segment, setSegment] = useState('all');
  const [search, setSearch] = useState('');
  const [orderStateFilter, setOrderStateFilter] = useState('all');
  const [spendFilter, setSpendFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [paymentPrefFilter, setPaymentPrefFilter] = useState('all');
  const [addressFilter, setAddressFilter] = useState('all');
  const [couponFilter, setCouponFilter] = useState('all');
  const [sortBy, setSortBy] = useState('spend-desc');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  const customers = useMemo(() => aggregateCustomers(orders), [orders]);

  const metrics = useMemo(() => {
    const packing = orders.filter((o) => o.adminStatus === 'Packing').length;
    const lowStock = getLowStockCount(inventory);
    const totalLifetime = customers.reduce((sum, c) => sum + c.totalSpent, 0);
    return { packing, lowStock, totalLifetime };
  }, [orders, inventory, customers]);

  const segmentCounts = useMemo(
    () => ({
      all: customers.length,
      repeat: customers.filter((c) => c.isRepeat).length,
      active: customers.filter((c) => c.activeCount > 0).length,
      'high-value': customers.filter((c) => c.isHighValue).length,
    }),
    [customers]
  );

  const cityOptions = useMemo(
    () => [...new Set(customers.map((c) => c.city).filter(Boolean))].sort(),
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = customers.filter((c) => {
      if (segment === 'repeat' && !c.isRepeat) return false;
      if (segment === 'active' && c.activeCount === 0) return false;
      if (segment === 'high-value' && !c.isHighValue) return false;

      if (orderStateFilter === 'has-active' && c.activeCount === 0) return false;
      if (orderStateFilter === 'has-packing' && c.packingCount === 0) return false;
      if (orderStateFilter === 'has-dispatched' && c.dispatchedCount === 0) return false;
      if (orderStateFilter === 'delivered-only' && (c.activeCount > 0 || c.deliveredCount === 0)) return false;

      if (spendFilter === 'under-2000' && c.totalSpent >= 2000) return false;
      if (spendFilter === '2000-5000' && (c.totalSpent < 2000 || c.totalSpent > 5000)) return false;
      if (spendFilter === '5000-plus' && c.totalSpent <= 5000) return false;

      if (cityFilter !== 'all' && c.city !== cityFilter) return false;
      if (paymentPrefFilter === 'prepaid' && c.prepaidCount === 0) return false;
      if (paymentPrefFilter === 'cod' && c.codCount === 0) return false;
      if (addressFilter !== 'all' && !c.addresses.some((a) => a.label === addressFilter)) return false;
      if (couponFilter === 'used' && !c.hasUsedCoupon) return false;
      if (couponFilter === 'none' && c.hasUsedCoupon) return false;

      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.primaryAddress.toLowerCase().includes(q) ||
        c.orders.some((o) => o.id.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'spend-desc') sorted.sort((a, b) => b.totalSpent - a.totalSpent);
    if (sortBy === 'spend-asc') sorted.sort((a, b) => a.totalSpent - b.totalSpent);
    if (sortBy === 'orders-desc') sorted.sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent);
    if (sortBy === 'recent') sorted.sort((a, b) => b.lastOrderTs - a.lastOrderTs);
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [
    customers,
    segment,
    search,
    orderStateFilter,
    spendFilter,
    cityFilter,
    paymentPrefFilter,
    addressFilter,
    couponFilter,
    sortBy,
  ]);

  const {
    page,
    setPage,
    paginatedItems: paginatedCustomers,
  } = usePagination(filteredCustomers, pageSize, [
    segment,
    search,
    orderStateFilter,
    spendFilter,
    cityFilter,
    paymentPrefFilter,
    addressFilter,
    couponFilter,
    sortBy,
    pageSize,
  ]);

  const filteredSpend = useMemo(
    () => filteredCustomers.reduce((sum, c) => sum + c.totalSpent, 0),
    [filteredCustomers]
  );

  const clearFilters = () => {
    setSegment('all');
    setSearch('');
    setOrderStateFilter('all');
    setSpendFilter('all');
    setCityFilter('all');
    setPaymentPrefFilter('all');
    setAddressFilter('all');
    setCouponFilter('all');
    setSortBy('spend-desc');
  };

  const activeChips = [];
  if (search.trim()) {
    activeChips.push({ key: 'search', label: `Search: "${search.trim()}"`, onRemove: () => setSearch('') });
  }
  if (segment !== 'all') {
    activeChips.push({
      key: 'segment',
      label: SEGMENT_CARDS.find((c) => c.key === segment)?.label || segment,
      onRemove: () => setSegment('all'),
    });
  }
  if (orderStateFilter !== 'all') {
    activeChips.push({
      key: 'orderState',
      label: ORDER_STATE_LABELS[orderStateFilter] || orderStateFilter,
      onRemove: () => setOrderStateFilter('all'),
    });
  }
  if (spendFilter !== 'all') {
    activeChips.push({
      key: 'spend',
      label: `Spend: ${SPEND_LABELS[spendFilter]}`,
      onRemove: () => setSpendFilter('all'),
    });
  }
  if (cityFilter !== 'all') {
    activeChips.push({ key: 'city', label: `City: ${cityFilter}`, onRemove: () => setCityFilter('all') });
  }
  if (paymentPrefFilter !== 'all') {
    activeChips.push({
      key: 'paymentPref',
      label: paymentPrefFilter === 'prepaid' ? 'Prepaid Orders' : 'Used COD',
      onRemove: () => setPaymentPrefFilter('all'),
    });
  }
  if (addressFilter !== 'all') {
    activeChips.push({
      key: 'address',
      label: `Address: ${addressFilter}`,
      onRemove: () => setAddressFilter('all'),
    });
  }
  if (couponFilter !== 'all') {
    activeChips.push({
      key: 'coupon',
      label: couponFilter === 'used' ? 'Used Coupon' : 'No Coupon Used',
      onRemove: () => setCouponFilter('all'),
    });
  }

  const totalSafe = customers.length || 1;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Customers — Merchant Console | Pistara"
        description="Search, filter, segment, and inspect all Pistara customers and their order histories."
        path="/admin/customers"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="customers"
        pendingCount={metrics.packing}
        lowStockCount={metrics.lowStock}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Customers' },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {customers.length} customers · {formatINR(metrics.totalLifetime)}
            </span>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-5">
          <section>
            <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
              Customers Directory
            </h1>
            <p className="text-body-sm text-light-on-surface-variant mt-0.5">
              Select a segment card to focus, narrow with filters, or open any customer to view all orders and details.
            </p>
          </section>

          {/* Clickable Segment Cards */}
          <section aria-label="Customer segments" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {SEGMENT_CARDS.map((card) => {
              const active = segment === card.key;
              const count = segmentCounts[card.key];
              const share = Math.round((count / totalSafe) * 100);
              return (
                <button
                  key={card.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSegment(card.key)}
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
                      {card.key === 'all' ? 'From placed orders' : `${share}% of customers`}
                    </span>
                  </div>
                  <span className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${card.badgeClass}`}>
                    <Icon name={card.icon} className="text-title-md" />
                  </span>
                </button>
              );
            })}
          </section>

          <AdminCustomersFilters
            search={search}
            onSearchChange={setSearch}
            orderStateFilter={orderStateFilter}
            onOrderStateFilterChange={setOrderStateFilter}
            spendFilter={spendFilter}
            onSpendFilterChange={setSpendFilter}
            cityFilter={cityFilter}
            onCityFilterChange={setCityFilter}
            cityOptions={cityOptions}
            paymentPrefFilter={paymentPrefFilter}
            onPaymentPrefFilterChange={setPaymentPrefFilter}
            addressFilter={addressFilter}
            onAddressFilterChange={setAddressFilter}
            couponFilter={couponFilter}
            onCouponFilterChange={setCouponFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            activeChips={activeChips}
            onResetAll={clearFilters}
          />

          <AdminCustomersSection
            title={SEGMENT_TITLES[segment]}
            summaryBadge={
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-label-sm font-medium text-light-on-surface-variant tabular-nums">
                {filteredCustomers.length} {filteredCustomers.length === 1 ? 'customer' : 'customers'} · {formatINR(filteredSpend)}
              </span>
            }
            filteredCustomers={filteredCustomers}
            paginatedCustomers={paginatedCustomers}
            page={page}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageSizeChange={setPageSize}
            onPageChange={setPage}
            onExportCsv={() => exportCustomersCsv(filteredCustomers, segment)}
            onClearFilters={clearFilters}
          />
        </main>
      </div>
    </div>
  );
}
