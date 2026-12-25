import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Icon from './Icon';

const DEFAULT_NAV = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'orders', label: 'Orders', icon: 'receipt_long' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory_2' },
  { id: 'campaigns', label: 'Coupons', icon: 'sell' },
];

/**
 * Shared sticky sidebar for Merchant Console pages (/admin & /admin/orders/:orderId).
 * - mode="dashboard": section anchor buttons with live pending/low-stock indicators
 * - mode="detail": navigation links back to dashboard & order details
 */
export default function AdminSidebar({
  mode = 'dashboard',
  activeNav = 'overview',
  onSelectNav,
  pendingCount = 0,
  lowStockCount = 0,
}) {
  return (
    <aside className="lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-light-primary text-light-on-primary flex flex-col justify-between p-4 lg:p-5 shrink-0 print:hidden">
      <div className="flex flex-col gap-4 lg:gap-6">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-primary-container">
          <Link to="/admin" className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="mark" className="w-10 h-10" />
            <div className="min-w-0">
              <span className="font-headline text-headline-sm block leading-none truncate">Pistara</span>
              <span className="text-label-sm text-light-on-primary-container">Merchant Console</span>
            </div>
          </Link>
          <Link
            to={mode === 'detail' ? '/admin' : '/'}
            className="lg:hidden px-3 py-1.5 rounded bg-gold-accent text-light-primary text-label-sm font-semibold shrink-0"
          >
            {mode === 'detail' ? 'Dashboard' : 'Store'}
          </Link>
        </div>

        <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {mode === 'detail' ? (
            <>
              <Link
                to="/admin"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-label-md text-light-on-primary/90 hover:bg-light-primary-container hover:text-light-on-primary whitespace-nowrap transition-colors"
              >
                <Icon name="arrow_back" className="text-title-md" />
                <span>Back to Dashboard</span>
              </Link>
              <Link
                to="/admin#orders"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-label-md bg-gold-accent text-light-primary font-semibold whitespace-nowrap"
              >
                <Icon name="receipt_long" className="text-title-md" />
                <span>Order Details</span>
              </Link>
            </>
          ) : (
            DEFAULT_NAV.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => onSelectNav?.(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-label-md whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gold-accent text-light-primary font-semibold shadow-sm'
                      : 'text-light-on-primary/90 hover:bg-light-primary-container hover:text-light-on-primary'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon name={item.icon} className="text-title-md" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'orders' && pendingCount > 0 && (
                    <span
                      className={`min-w-5 h-5 px-1.5 rounded-full text-label-sm font-semibold flex items-center justify-center tabular-nums ${
                        isActive
                          ? 'bg-light-primary text-gold-accent'
                          : 'bg-gold-accent text-light-primary'
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                  {item.id === 'inventory' && lowStockCount > 0 && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-warning ring-2 ring-light-primary"
                      aria-label={`${lowStockCount} low stock alerts`}
                    />
                  )}
                </button>
              );
            })
          )}
        </nav>
      </div>

      <div className="hidden lg:flex flex-col gap-3 pt-4 border-t border-light-primary-container">
        {mode === 'dashboard' && (
          <div className="px-3 py-2.5 rounded-md bg-light-primary-container/70 text-label-sm text-light-on-primary-container">
            <span className="flex items-center gap-1.5 font-semibold text-light-on-primary">
              <span className="w-2 h-2 rounded-full bg-gold-accent" />
              Delhi NCR Cold-Chain Hub
            </span>
            <span className="block mt-0.5 opacity-85">18°C · Operations Active</span>
          </div>
        )}
        <Link
          to="/"
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-gold-accent text-light-primary text-label-md font-semibold hover:bg-light-secondary-container transition-colors"
        >
          <Icon name="storefront" className="text-title-md" />
          <span>View Storefront</span>
        </Link>
      </div>
    </aside>
  );
}
