import React, { useState } from 'react';
import Icon from '../../Icon';

const SPEND_OPTIONS = [
  { value: 'all', label: 'All Spend' },
  { value: 'under-2000', label: 'Under ₹2,000' },
  { value: '2000-5000', label: '₹2,000 – ₹5,000' },
  { value: '5000-plus', label: '₹5,000+' },
];

const ORDER_STATE_OPTIONS = [
  { value: 'all', label: 'Any Order Status' },
  { value: 'has-active', label: 'Has Active Orders' },
  { value: 'has-packing', label: 'Has Packing Orders' },
  { value: 'has-dispatched', label: 'Has Dispatched Orders' },
  { value: 'delivered-only', label: 'Delivered Only' },
];

export default function AdminCustomersFilters({
  search,
  onSearchChange,
  orderStateFilter,
  onOrderStateFilterChange,
  spendFilter,
  onSpendFilterChange,
  cityFilter,
  onCityFilterChange,
  cityOptions,
  paymentPrefFilter,
  onPaymentPrefFilterChange,
  addressFilter,
  onAddressFilterChange,
  couponFilter,
  onCouponFilterChange,
  sortBy,
  onSortByChange,
  activeChips,
  onResetAll,
}) {
  const [expanded, setExpanded] = useState(false);

  const secondaryCount = [
    cityFilter !== 'all',
    paymentPrefFilter !== 'all',
    addressFilter !== 'all',
    couponFilter !== 'all',
  ].filter(Boolean).length;

  const controlClass =
    'w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors';

  return (
    <section
      aria-label="Customer filters"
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
            aria-label="Search customers by name, phone, city, or address"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, phone, city, address..."
            className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter customers by order state"
            value={orderStateFilter}
            onChange={(e) => onOrderStateFilterChange(e.target.value)}
            className={controlClass}
          >
            {ORDER_STATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter customers by lifetime spend"
            value={spendFilter}
            onChange={(e) => onSpendFilterChange(e.target.value)}
            className={controlClass}
          >
            {SPEND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Sort customers"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className={controlClass}
          >
            <option value="spend-desc">Sort: Top Spend</option>
            <option value="orders-desc">Most Orders</option>
            <option value="recent">Most Recent</option>
            <option value="name-asc">Name: A–Z</option>
            <option value="spend-asc">Lowest Spend</option>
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
        <div className="pt-3 border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in">
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant font-medium">City</span>
            <select
              aria-label="Filter customers by city"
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
            <span className="text-label-sm text-light-on-surface-variant font-medium">Payment Preference</span>
            <select
              aria-label="Filter customers by payment preference"
              value={paymentPrefFilter}
              onChange={(e) => onPaymentPrefFilterChange(e.target.value)}
              className={controlClass}
            >
              <option value="all">All Payments</option>
              <option value="prepaid">Prepaid Orders</option>
              <option value="cod">Used COD</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant font-medium">Address Type</span>
            <select
              aria-label="Filter customers by address type"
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
            <span className="text-label-sm text-light-on-surface-variant font-medium">Coupon Usage</span>
            <select
              aria-label="Filter customers by coupon usage"
              value={couponFilter}
              onChange={(e) => onCouponFilterChange(e.target.value)}
              className={controlClass}
            >
              <option value="all">All Customers</option>
              <option value="used">Used Coupon</option>
              <option value="none">No Coupon Used</option>
            </select>
          </label>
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
