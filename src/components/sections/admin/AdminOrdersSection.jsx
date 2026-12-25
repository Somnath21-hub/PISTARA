import React from 'react';
import { Link } from 'react-router-dom';
import Pagination from '../../Pagination';
import Icon from '../../Icon';
import { formatINR } from '../../../data/catalog';

const ORDER_STATUS_FILTERS = ['all', 'Packing', 'Dispatched', 'Delivered'];

export default function AdminOrdersSection({
  title = 'Recent Orders',
  subtitle = 'Update fulfillment status directly—changes sync live to order tracking.',
  headerLink = null,
  summaryBadge = null,
  extraControls = null,
  showStatusPills = true,
  showLogistics = false,
  orderFilter,
  onOrderFilterChange,
  filterCounts,
  filteredOrders,
  paginatedOrders,
  orderPage,
  ordersPerPage,
  pageSizeOptions = null,
  onPageSizeChange = null,
  onOrderPageChange,
  onExportCsv,
  onClearFilters,
  onUpdateOrderStatus,
}) {
  return (
    <section
      id="orders"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden scroll-mt-24 shadow-sm"
    >
      <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {title}
            </h2>
            {summaryBadge}
            {headerLink}
          </div>
          <p className="text-body-sm text-light-on-surface-variant mt-0.5">
            {subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showStatusPills && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter orders by status">
              {ORDER_STATUS_FILTERS.map((f) => {
                const active = orderFilter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onOrderFilterChange(f)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-sm border transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                        : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    <span>{f === 'all' ? 'All' : f}</span>
                    <span
                      className={`tabular-nums ${
                        active ? 'text-gold-accent' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {filterCounts[f]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {extraControls}
          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredOrders.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-semibold text-light-primary hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
          >
            <Icon name="download" className="text-body-md" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center">
            <Icon name="search_off" className="text-headline-md text-light-outline" />
          </span>
          <div>
            <p className="text-title-sm font-semibold text-light-on-surface">
              No matching orders
            </p>
            <p className="text-body-sm text-light-on-surface-variant mt-0.5">
              Try loosening your search terms, date range, or active filters.
            </p>
          </div>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-1 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className={`w-full text-left border-collapse text-body-sm ${showLogistics ? 'min-w-[920px]' : 'min-w-[780px]'}`}>
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  <th className="py-3 px-4 font-semibold">Order</th>
                  <th className="py-3 px-4 font-semibold">Customer</th>
                  <th className="py-3 px-4 font-semibold">Items</th>
                  {showLogistics && (
                    <th className="py-3 px-4 font-semibold">Courier &amp; AWB</th>
                  )}
                  <th className="py-3 px-4 font-semibold text-right">Total</th>
                  <th className="py-3 px-4 font-semibold">Payment</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {paginatedOrders.map((o) => {
                  const isPaid = o.paymentStatus.startsWith('PAID');
                  const rowAccent = showLogistics
                    ? o.adminStatus === 'Delivered'
                      ? 'border-l-2 border-l-success'
                      : o.adminStatus === 'Dispatched'
                      ? 'border-l-2 border-l-gold-accent'
                      : 'border-l-2 border-l-warning'
                    : '';
                  return (
                    <tr
                      key={o.id}
                      className={`hover:bg-light-surface-container-low/60 transition-colors ${rowAccent}`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="font-semibold text-light-primary hover:underline tabular-nums block"
                        >
                          #{o.id}
                        </Link>
                        <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                          {o.date}{showLogistics && o.time ? ` · ${o.time}` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-light-on-surface block">
                          {o.customer}
                        </span>
                        <span className="text-label-sm text-light-on-surface-variant">
                          {o.city}
                          {showLogistics && o.addressLabel ? ` · ${o.addressLabel}` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[220px]">
                        <span className="block truncate text-light-on-surface">
                          {o.items.map((i) => i.name).join(' + ')}
                        </span>
                        <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                          {o.items.reduce((s, i) => s + i.qty, 0)} item(s)
                          {showLogistics && o.couponCode ? ` · ${o.couponCode}` : ''}
                        </span>
                      </td>
                      {showLogistics && (
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="block text-light-on-surface text-body-sm">
                            {o.courier || 'Unassigned'}
                          </span>
                          <span className="block text-label-sm text-light-on-surface-variant tabular-nums">
                            {o.awb ? `AWB ${o.awb}` : 'No AWB yet'}
                          </span>
                        </td>
                      )}
                      <td className="py-3.5 px-4 font-semibold text-right tabular-nums whitespace-nowrap">
                        {formatINR(o.total)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                            isPaid
                              ? 'bg-success/10 text-success border border-success/25'
                              : 'bg-warning/15 text-warning border border-warning/30'
                          }`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Fulfillment status for order ${o.id}`}
                          value={o.adminStatus}
                          onChange={(e) => onUpdateOrderStatus(o.id, e.target.value)}
                          className={`px-2.5 py-1.5 rounded-md text-label-sm font-semibold border-0 cursor-pointer ${
                            o.adminStatus === 'Delivered'
                              ? 'bg-success text-on-success'
                              : o.adminStatus === 'Dispatched'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-warning text-on-warning'
                          }`}
                        >
                          <option value="Packing" className="bg-light-surface-container-lowest text-light-on-surface">Packing</option>
                          <option value="Dispatched" className="bg-light-surface-container-lowest text-light-on-surface">Dispatched</option>
                          <option value="Delivered" className="bg-light-surface-container-lowest text-light-on-surface">Delivered</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          aria-label={`View order ${o.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                        >
                          <Icon name="visibility" className="text-[15px]" />
                          <span>View</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pageSizeOptions && onPageSizeChange ? (
            <div className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-body-sm text-light-on-surface-variant">
                  <span>Rows per page</span>
                  <select
                    aria-label="Orders per page"
                    value={ordersPerPage}
                    onChange={(e) => onPageSizeChange(Number(e.target.value))}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 text-label-sm font-medium text-light-on-surface focus:border-light-primary tabular-nums"
                  >
                    {pageSizeOptions.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                {filteredOrders.length <= ordersPerPage && (
                  <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                    Showing <strong className="text-light-on-surface">1–{filteredOrders.length}</strong> of{' '}
                    <strong className="text-light-on-surface">{filteredOrders.length}</strong> orders
                  </p>
                )}
              </div>
              <Pagination
                currentPage={orderPage}
                totalItems={filteredOrders.length}
                pageSize={ordersPerPage}
                itemLabel="orders"
                onPageChange={onOrderPageChange}
                className="flex-1 justify-end"
              />
            </div>
          ) : (
            <Pagination
              currentPage={orderPage}
              totalItems={filteredOrders.length}
              pageSize={ordersPerPage}
              itemLabel="orders"
              onPageChange={onOrderPageChange}
              className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40"
            />
          )}
        </>
      )}
    </section>
  );
}
