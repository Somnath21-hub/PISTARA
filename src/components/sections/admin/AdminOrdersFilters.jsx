import React, { useState } from 'react';
import Icon from '../../Icon';

const AMOUNT_OPTIONS = [
  { value: 'all', label: 'All Values' },
  { value: 'under-1500', label: 'Under ₹1,500' },
  { value: '1500-5000', label: '₹1,500 – ₹5,000' },
  { value: '5000-plus', label: '₹5,000+' },
];

const PAYMENT_OPTIONS = [
  { value: 'all', label: 'All Payments' },
  { value: 'prepaid', label: 'All Prepaid' },
  { value: 'cod', label: 'COD Only' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Card', label: 'Card' },
  { value: 'NEFT', label: 'NEFT' },
];

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AdminOrdersFilters({
  orderSearch,
  onOrderSearchChange,
  paymentFilter,
  onPaymentFilterChange,
  courierFilter,
  onCourierFilterChange,
  courierOptions,
  cityFilter,
  onCityFilterChange,
  cityOptions,
  amountFilter,
  onAmountFilterChange,
  couponFilter,
  onCouponFilterChange,
  addressFilter,
  onAddressFilterChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  sortBy,
  onSortByChange,
  activeChips,
  onResetAll,
}) {
  const [expanded, setExpanded] = useState(false);

  const secondaryCount = [
    courierFilter !== 'all',
    cityFilter !== 'all',
    couponFilter !== 'all',
    addressFilter !== 'all',
    Boolean(dateFrom),
    Boolean(dateTo),
  ].filter(Boolean).length;

  const applyDatePreset = (daysBack) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - daysBack);
    onDateFromChange(toIsoDate(start));
    onDateToChange(toIsoDate(end));
  };

  const controlClass =
    'w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors';

  return (
    <section
      aria-label="Order filters"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 sm:p-4 flex flex-col gap-3 shadow-sm"
    >
      {/* Primary Single-Row Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
        <div className="relative lg:col-span-4">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-sm pointer-events-none"
          />
          <input
            type="search"
            aria-label="Search orders by ID, customer, phone, city, AWB, courier, coupon, or item"
            value={orderSearch}
            onChange={(e) => onOrderSearchChange(e.target.value)}
            placeholder="Search ID, customer, phone, AWB..."
            className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter orders by payment method"
            value={paymentFilter}
            onChange={(e) => onPaymentFilterChange(e.target.value)}
            className={controlClass}
          >
            {PAYMENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter orders by amount range"
            value={amountFilter}
            onChange={(e) => onAmountFilterChange(e.target.value)}
            className={controlClass}
          >
            {AMOUNT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Sort orders"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className={controlClass}
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="total-desc">Value: High–Low</option>
            <option value="total-asc">Value: Low–High</option>
            <option value="customer-asc">Customer: A–Z</option>
          </select>
        </div>

        <div className="lg:col-span-2 flex justify-end">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border text-label-sm font-semibold transition-colors ${
              expanded || secondaryCount > 0
                ? 'border-light-primary bg-light-primary text-light-on-primary'
                : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
            }`}
          >
            <Icon name="tune" className="text-[16px]" />
            <span>More Filters</span>
            {secondaryCount > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-gold-accent text-light-primary text-label-sm font-semibold flex items-center justify-center tabular-nums">
                {secondaryCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Secondary Filters */}
      {expanded && (
        <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant font-medium">Courier</span>
              <select
                aria-label="Filter orders by courier partner"
                value={courierFilter}
                onChange={(e) => onCourierFilterChange(e.target.value)}
                className={controlClass}
              >
                <option value="all">All Couriers</option>
                {courierOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant font-medium">City</span>
              <select
                aria-label="Filter orders by city"
                value={cityFilter}
                onChange={(e) => onCityFilterChange(e.target.value)}
                className={controlClass}
              >
                <option value="all">All Cities</option>
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant font-medium">Coupon</span>
              <select
                aria-label="Filter orders by coupon usage"
                value={couponFilter}
                onChange={(e) => onCouponFilterChange(e.target.value)}
                className={controlClass}
              >
                <option value="all">All Orders</option>
                <option value="with-coupon">With Coupon</option>
                <option value="no-coupon">No Coupon</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant font-medium">Address Type</span>
              <select
                aria-label="Filter orders by address type"
                value={addressFilter}
                onChange={(e) => onAddressFilterChange(e.target.value)}
                className={controlClass}
              >
                <option value="all">All Types</option>
                <option value="Home">Home</option>
                <option value="Office">Office</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant font-medium">From Date</span>
              <input
                type="date"
                aria-label="Filter orders from date"
                value={dateFrom}
                onChange={(e) => onDateFromChange(e.target.value)}
                className={controlClass}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant font-medium">To Date</span>
              <input
                type="date"
                aria-label="Filter orders to date"
                value={dateTo}
                onChange={(e) => onDateToChange(e.target.value)}
                className={controlClass}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-label-sm text-light-on-surface-variant">Quick dates:</span>
            <button
              type="button"
              onClick={() => applyDatePreset(0)}
              className="px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface text-label-sm hover:border-light-primary transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset(6)}
              className="px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface text-label-sm hover:border-light-primary transition-colors"
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset(29)}
              className="px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface text-label-sm hover:border-light-primary transition-colors"
            >
              Last 30 Days
            </button>
            {(dateFrom || dateTo) && (
              <button
                type="button"
                onClick={() => {
                  onDateFromChange('');
                  onDateToChange('');
                }}
                className="text-label-sm text-light-primary hover:underline ml-1"
              >
                Clear dates
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-light-outline-variant/60">
          <span className="text-label-sm text-light-on-surface-variant">Active:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove filter: ${chip.label}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container/75 text-light-on-secondary-container text-label-sm font-medium hover:bg-light-secondary-container transition-colors"
            >
              <span>{chip.label}</span>
              <Icon name="close" className="text-[14px]" />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetAll}
            className="ml-auto text-label-sm font-semibold text-light-primary hover:underline"
          >
            Reset all
          </button>
        </div>
      )}
    </section>
  );
}
