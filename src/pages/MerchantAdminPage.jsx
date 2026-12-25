import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AdminSidebar from '../components/AdminSidebar';
import AdminRevenueChart from '../components/AdminRevenueChart';
import AdminKpiSection from '../components/sections/admin/AdminKpiSection';
import AdminSplitBarsSection from '../components/sections/admin/AdminSplitBarsSection';
import AdminOrdersSection from '../components/sections/admin/AdminOrdersSection';
import AdminInventorySection from '../components/sections/admin/AdminInventorySection';
import AdminCouponsSection from '../components/sections/admin/AdminCouponsSection';
import usePagination from '../hooks/usePagination';
import { useStore } from '../context/StoreContext';
import { exportOrdersCsv } from '../utils/exportOrdersCsv';
import { getLowStockCount } from '../utils/adminHelpers';

const ORDERS_PER_PAGE = 5;

export default function MerchantAdminPage() {
  const {
    orders,
    updateOrderStatus,
    inventory,
    adjustInventory,
    coupons,
    toggleCouponActive,
    createCoupon,
  } = useStore();

  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [activeNav, setActiveNav] = useState('overview');

  const metrics = useMemo(() => {
    const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
    const packing = orders.filter((o) => o.adminStatus === 'Packing').length;
    const dispatched = orders.filter((o) => o.adminStatus === 'Dispatched').length;
    const delivered = orders.filter((o) => o.adminStatus === 'Delivered').length;
    const prepaid = orders.filter((o) => o.paymentStatus.startsWith('PAID')).length;
    const cod = orders.length - prepaid;
    const avgOrder = orders.length ? Math.round(totalRev / orders.length) : 0;
    const lowStock = getLowStockCount(inventory);
    return { totalRev, packing, dispatched, delivered, prepaid, cod, avgOrder, lowStock };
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

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = orderFilter === 'all' || o.adminStatus === orderFilter;
      if (!statusOk) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const {
    page: orderPage,
    setPage: setOrderPage,
    paginatedItems: paginatedOrders,
  } = usePagination(filteredOrders, ORDERS_PER_PAGE, [orderFilter, orderSearch]);

  const scrollToSection = (id) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportCsv = () => exportOrdersCsv(filteredOrders, orderFilter);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title="Merchant Console — Pistara"
        description="Pistara operations, orders, inventory, and coupon management console."
        path="/admin"
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="dashboard"
        activeNav={activeNav}
        onSelectNav={scrollToSection}
        pendingCount={metrics.packing}
        lowStockCount={metrics.lowStock}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
              Operations Dashboard
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success/10 text-success border border-success/25 text-label-sm font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              Cashfree Live
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-sm pointer-events-none"
            />
            <input
              type="search"
              aria-label="Search orders by ID, customer, or city"
              value={orderSearch}
              onChange={(e) => {
                setOrderSearch(e.target.value);
                if (e.target.value.trim()) setActiveNav('orders');
              }}
              placeholder="Search order ID, customer, city..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-sm focus:border-light-primary"
            />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1240px] w-full mx-auto flex flex-col gap-6">
          <AdminKpiSection metrics={metrics} />
          <AdminRevenueChart liveRevenue={metrics.totalRev} liveOrderCount={orders.length} />
          <AdminSplitBarsSection totalOrders={orders.length} metrics={metrics} />
          <AdminOrdersSection
            headerLink={
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 text-label-sm font-semibold text-light-primary hover:underline"
              >
                <span>View All</span>
                <Icon name="arrow_forward" className="text-[14px]" />
              </Link>
            }
            orderFilter={orderFilter}
            onOrderFilterChange={setOrderFilter}
            filterCounts={filterCounts}
            filteredOrders={filteredOrders}
            paginatedOrders={paginatedOrders}
            orderPage={orderPage}
            ordersPerPage={ORDERS_PER_PAGE}
            onOrderPageChange={setOrderPage}
            onExportCsv={handleExportCsv}
            onClearFilters={() => {
              setOrderFilter('all');
              setOrderSearch('');
            }}
            onUpdateOrderStatus={updateOrderStatus}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AdminInventorySection
              inventory={inventory}
              lowStockCount={metrics.lowStock}
              onAdjustInventory={adjustInventory}
              headerLink={
                <Link
                  to="/admin/inventory"
                  className="inline-flex items-center gap-1 text-label-sm font-semibold text-light-primary hover:underline"
                >
                  <span>Manage All</span>
                  <Icon name="arrow_forward" className="text-[14px]" />
                </Link>
              }
            />
            <AdminCouponsSection
              coupons={coupons}
              onToggleCouponActive={toggleCouponActive}
              onCreateCoupon={createCoupon}
              headerLink={
                <Link
                  to="/admin/coupons"
                  className="inline-flex items-center gap-1 text-label-sm font-semibold text-light-primary hover:underline"
                >
                  <span>Manage All</span>
                  <Icon name="arrow_forward" className="text-[14px]" />
                </Link>
              }
            />
          </div>
        </main>
      </div>
    </div>
  );
}
