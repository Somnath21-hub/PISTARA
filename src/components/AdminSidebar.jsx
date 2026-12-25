import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Icon from './Icon';

const DEFAULT_NAV = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', to: '/admin' },
  { id: 'orders', label: 'Orders', icon: 'receipt_long', to: '/admin/orders' },
  { id: 'customers', label: 'Customers', icon: 'group', to: '/admin/customers' },
  { id: 'catalog', label: 'Catalog', icon: 'storefront', to: '/admin/catalog' },
  { id: 'categories', label: 'Categories', icon: 'category', to: '/admin/categories' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory_2', to: '/admin/inventory' },
  { id: 'campaigns', label: 'Coupons', icon: 'sell', to: '/admin/coupons' },
];

/**
 * Shared sticky sidebar for Merchant Console pages:
 * - mode="dashboard": section anchor buttons on /admin + links to /admin/orders & /admin/customers
 * - mode="orders": navigation links across admin console with Orders highlighted
 * - mode="customers": navigation links across admin console with Customers highlighted
 * - mode="detail": navigation links back to dashboard, all orders & active order details
 * - mode="customer-detail": navigation links back to dashboard, all customers & active customer details
 */
export default function AdminSidebar({
  mode = 'dashboard',
  activeNav = 'overview',
  customerKey = '',
  invId = '',
  productId = '',
  onSelectNav,
  pendingCount = 0,
  lowStockCount = 0,
}) {
  const isDashboard = mode === 'dashboard';
  const isOrders = mode === 'orders';
  const isCustomers = mode === 'customers';
  const isCatalog = mode === 'catalog';
  const isCatalogForm = mode === 'catalog-form';
  const isCategories = mode === 'categories';
  const isInventory = mode === 'inventory';
  const isInventoryDetail = mode === 'inventory-detail';
  const isInventoryForm = mode === 'inventory-form';
  const isCoupons = mode === 'coupons';
  const isDetail = mode === 'detail';
  const isCustomerDetail = mode === 'customer-detail';
  const isCustomerMessage = mode === 'customer-message';

  const mobileLinkTo = isCatalogForm
    ? '/admin/catalog'
    : isInventoryForm && invId
    ? `/admin/inventory/${invId}`
    : isInventoryDetail || isInventoryForm
    ? '/admin/inventory'
    : isCustomerMessage && customerKey
    ? `/admin/customers/${customerKey}`
    : isCustomerDetail
    ? '/admin/customers'
    : isDetail
    ? '/admin/orders'
    : isOrders || isCustomers || isCatalog || isCategories || isInventory || isCoupons
    ? '/admin'
    : '/';

  const mobileLinkLabel = isCatalogForm
    ? 'Catalog'
    : isInventoryDetail || isInventoryForm
    ? 'Inventory'
    : isCustomerMessage
    ? 'Profile'
    : isCustomerDetail
    ? 'Customers'
    : isDetail
    ? 'Orders'
    : isOrders || isCustomers || isCatalog || isCategories || isInventory || isCoupons
    ? 'Dashboard'
    : 'Store';

  const renderBadge = (id, isActive) => {
    if (id === 'orders' && pendingCount > 0) {
      return (
        <span
          className={`min-w-5 h-5 px-1.5 rounded-full text-label-sm font-semibold flex items-center justify-center tabular-nums ${
            isActive
              ? 'bg-light-primary text-gold-accent'
              : 'bg-gold-accent text-light-primary'
          }`}
        >
          {pendingCount}
        </span>
      );
    }
    if (id === 'inventory' && lowStockCount > 0) {
      return (
        <span
          className="w-2.5 h-2.5 rounded-full bg-warning ring-2 ring-light-primary"
          aria-label={`${lowStockCount} low stock alerts`}
        />
      );
    }
    return null;
  };

  const navItemClass = (isActive) =>
    `flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-label-md whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-gold-accent text-light-primary font-semibold shadow-sm'
        : 'text-light-on-primary/90 hover:bg-light-primary-container hover:text-light-on-primary'
    }`;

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
            to={mobileLinkTo}
            className="lg:hidden px-3 py-1.5 rounded bg-gold-accent text-light-primary text-label-sm font-semibold shrink-0"
          >
            {mobileLinkLabel}
          </Link>
        </div>

        <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {isDetail ? (
            <>
              <Link to="/admin" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="dashboard" className="text-title-md" />
                  <span>Dashboard</span>
                </span>
              </Link>
              <Link to="/admin/orders" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="arrow_back" className="text-title-md" />
                  <span>All Orders</span>
                </span>
                {renderBadge('orders', false)}
              </Link>
              <span aria-current="page" className={navItemClass(true)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="receipt_long" className="text-title-md" />
                  <span>Order Details</span>
                </span>
              </span>
              <Link to="/admin/customers" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="group" className="text-title-md" />
                  <span>Customers</span>
                </span>
              </Link>
            </>
          ) : isCatalogForm ? (
            <>
              <Link to="/admin" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="dashboard" className="text-title-md" />
                  <span>Dashboard</span>
                </span>
              </Link>
              <Link to="/admin/catalog" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="arrow_back" className="text-title-md" />
                  <span>All Products</span>
                </span>
              </Link>
              <span aria-current="page" className={navItemClass(true)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name={productId ? 'edit' : 'add'} className="text-title-md" />
                  <span>{productId ? 'Edit Product' : 'Add Product'}</span>
                </span>
              </span>
            </>
          ) : isInventoryDetail || isInventoryForm ? (
            <>
              <Link to="/admin" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="dashboard" className="text-title-md" />
                  <span>Dashboard</span>
                </span>
              </Link>
              <Link to="/admin/inventory" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="arrow_back" className="text-title-md" />
                  <span>All Inventory</span>
                </span>
                {renderBadge('inventory', false)}
              </Link>
              {isInventoryDetail && (
                <span aria-current="page" className={navItemClass(true)}>
                  <span className="inline-flex items-center gap-2.5">
                    <Icon name="inventory_2" className="text-title-md" />
                    <span>Batch Details</span>
                  </span>
                </span>
              )}
              {isInventoryForm && (
                <>
                  {invId && (
                    <Link to={`/admin/inventory/${invId}`} className={navItemClass(false)}>
                      <span className="inline-flex items-center gap-2.5">
                        <Icon name="visibility" className="text-title-md" />
                        <span>Batch Details</span>
                      </span>
                    </Link>
                  )}
                  <span aria-current="page" className={navItemClass(true)}>
                    <span className="inline-flex items-center gap-2.5">
                      <Icon name={invId ? 'edit' : 'add'} className="text-title-md" />
                      <span>{invId ? 'Edit Batch' : 'Add Batch'}</span>
                    </span>
                  </span>
                </>
              )}
            </>
          ) : isCustomerMessage ? (
            <>
              <Link to="/admin" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="dashboard" className="text-title-md" />
                  <span>Dashboard</span>
                </span>
              </Link>
              <Link to="/admin/customers" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="group" className="text-title-md" />
                  <span>All Customers</span>
                </span>
              </Link>
              {customerKey && (
                <Link to={`/admin/customers/${customerKey}`} className={navItemClass(false)}>
                  <span className="inline-flex items-center gap-2.5">
                    <Icon name="arrow_back" className="text-title-md" />
                    <span>Customer Profile</span>
                  </span>
                </Link>
              )}
              <span aria-current="page" className={navItemClass(true)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="send" className="text-title-md" />
                  <span>Send Message</span>
                </span>
              </span>
            </>
          ) : isCustomerDetail ? (
            <>
              <Link to="/admin" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="dashboard" className="text-title-md" />
                  <span>Dashboard</span>
                </span>
              </Link>
              <Link to="/admin/orders" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="receipt_long" className="text-title-md" />
                  <span>Orders</span>
                </span>
                {renderBadge('orders', false)}
              </Link>
              <Link to="/admin/customers" className={navItemClass(false)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="arrow_back" className="text-title-md" />
                  <span>All Customers</span>
                </span>
              </Link>
              <span aria-current="page" className={navItemClass(true)}>
                <span className="inline-flex items-center gap-2.5">
                  <Icon name="person" className="text-title-md" />
                  <span>Customer Details</span>
                </span>
              </span>
            </>
          ) : (
            DEFAULT_NAV.map((item) => {
              const isActive = isOrders
                ? item.id === 'orders'
                : isCustomers
                ? item.id === 'customers'
                : isCatalog
                ? item.id === 'catalog'
                : isCategories
                ? item.id === 'categories'
                : isInventory
                ? item.id === 'inventory'
                : isCoupons
                ? item.id === 'campaigns'
                : activeNav === item.id;

              if (isDashboard && item.id === 'overview') {
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => onSelectNav?.(item.id)}
                    className={navItemClass(isActive)}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon name={item.icon} className="text-title-md" />
                      <span>{item.label}</span>
                    </span>
                    {renderBadge(item.id, isActive)}
                  </button>
                );
              }

              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={navItemClass(isActive)}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon name={item.icon} className="text-title-md" />
                    <span>{item.label}</span>
                  </span>
                  {renderBadge(item.id, isActive)}
                </Link>
              );
            })
          )}
        </nav>
      </div>

      <div className="hidden lg:flex flex-col gap-3 pt-4 border-t border-light-primary-container">
        {(isDashboard || isOrders || isCustomers || isCatalog || isCategories || isInventory || isCoupons) && (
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
