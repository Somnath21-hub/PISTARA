import React from 'react';
import { Link } from 'react-router-dom';
import Pagination from '../../Pagination';
import Icon from '../../Icon';
import { formatINR } from '../../../data/catalog';

export default function AdminCustomersSection({
  title = 'All Customers',
  subtitle = 'Click a customer or View to inspect their full profile, addresses, and complete order history.',
  summaryBadge = null,
  filteredCustomers,
  paginatedCustomers,
  page,
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
  onPageChange,
  onExportCsv,
  onClearFilters,
}) {
  return (
    <section
      id="customers"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm"
    >
      <div className="p-4 sm:p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {title}
            </h2>
            {summaryBadge}
          </div>
          <p className="text-body-sm text-light-on-surface-variant mt-0.5">
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          disabled={filteredCustomers.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-semibold text-light-primary hover:border-light-primary hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
        >
          <Icon name="download" className="text-body-md" />
          <span>Export CSV</span>
        </button>
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center">
            <Icon name="person_off" className="text-headline-md text-light-outline" />
          </span>
          <div>
            <p className="text-title-sm font-semibold text-light-on-surface">
              No matching customers
            </p>
            <p className="text-body-sm text-light-on-surface-variant mt-0.5">
              Try loosening your search terms or clearing active filters.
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
            <table className="w-full text-left border-collapse text-body-sm min-w-[820px]">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  <th className="py-3 px-4 font-semibold">Customer</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold">Orders</th>
                  <th className="py-3 px-4 font-semibold text-right">Lifetime Spend</th>
                  <th className="py-3 px-4 font-semibold">Last Order</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {paginatedCustomers.map((c) => {
                  const rowAccent = c.isHighValue
                    ? 'border-l-2 border-l-gold-accent'
                    : c.isRepeat
                    ? 'border-l-2 border-l-success'
                    : '';
                  return (
                    <tr
                      key={c.key}
                      className={`hover:bg-light-surface-container-low/60 transition-colors ${rowAccent}`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={c.avatar}
                            alt={c.name}
                            width={40}
                            height={40}
                            loading="lazy"
                            decoding="async"
                            className="w-10 h-10 rounded-full object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Link
                                to={`/admin/customers/${c.key}`}
                                className="font-semibold text-light-on-surface hover:text-light-primary hover:underline truncate"
                              >
                                {c.name}
                              </Link>
                              {c.isRepeat && (
                                <span className="px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/25 text-label-sm font-medium">
                                  Repeat
                                </span>
                              )}
                              {c.isHighValue && (
                                <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium">
                                  High Value
                                </span>
                              )}
                            </div>
                            <span className="block text-label-sm text-light-on-surface-variant tabular-nums">
                              {c.phone}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-medium text-light-on-surface block">
                          {c.city}
                        </span>
                        <span className="text-label-sm text-light-on-surface-variant">
                          {c.addressLabel} · {c.addresses.length} saved
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-semibold text-light-on-surface tabular-nums block">
                          {c.orderCount} {c.orderCount === 1 ? 'order' : 'orders'}
                        </span>
                        <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                          {c.activeCount > 0 ? `${c.activeCount} active` : '0 active'} · {c.deliveredCount} delivered
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                        <span className="font-semibold text-light-primary block">
                          {formatINR(c.totalSpent)}
                        </span>
                        <span className="text-label-sm text-light-on-surface-variant">
                          Avg {formatINR(c.avgOrderValue)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Link
                          to={`/admin/orders/${c.lastOrderId}`}
                          className="font-medium text-light-primary hover:underline tabular-nums block"
                        >
                          #{c.lastOrderId}
                        </Link>
                        <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                          {c.lastOrderDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/customers/${c.key}/message`}
                            aria-label={`Send custom message to ${c.name}`}
                            title={`Send message to ${c.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                          >
                            <Icon name="send" className="text-[15px]" />
                          </Link>
                          <Link
                            to={`/admin/customers/${c.key}`}
                            aria-label={`View customer ${c.name}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary hover:bg-light-surface-container-low transition-colors"
                          >
                            <Icon name="visibility" className="text-[15px]" />
                            <span>View</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-body-sm text-light-on-surface-variant">
                <span>Rows per page</span>
                <select
                  aria-label="Customers per page"
                  value={pageSize}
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
              {filteredCustomers.length <= pageSize && (
                <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                  Showing <strong className="text-light-on-surface">1–{filteredCustomers.length}</strong> of{' '}
                  <strong className="text-light-on-surface">{filteredCustomers.length}</strong> customers
                </p>
              )}
            </div>
            <Pagination
              currentPage={page}
              totalItems={filteredCustomers.length}
              pageSize={pageSize}
              itemLabel="customers"
              onPageChange={onPageChange}
              className="flex-1 justify-end"
            />
          </div>
        </>
      )}
    </section>
  );
}
