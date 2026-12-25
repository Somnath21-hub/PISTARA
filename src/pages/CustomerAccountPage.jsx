import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Pagination from '../components/Pagination';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';

const TABS = [
  { id: 'orders', label: 'Orders & Tracking', icon: 'package_2' },
  { id: 'subs', label: 'Subscriptions', icon: 'autorenew' },
  { id: 'addresses', label: 'Saved Addresses', icon: 'location_on' },
  { id: 'wishlist', label: 'Wishlist', icon: 'favorite' },
];

export default function CustomerAccountPage() {
  const navigate = useNavigate();
  const {
    orders,
    subscriptions,
    toggleSubscriptionStatus,
    skipNextSubscription,
    addresses,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    wishlistProducts,
    toggleWishlist,
    addToCart,
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders');
  const [orderPage, setOrderPage] = useState(1);
  const ORDERS_PER_PAGE = 4;
  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * ORDERS_PER_PAGE;
    return orders.slice(start, start + ORDERS_PER_PAGE);
  }, [orders, orderPage]);
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    name: 'Ananya Sharma',
    flat: '',
    street: '',
    cityState: '',
    pin: '',
    phone: '+91 98201 44512',
  });

  const activeSubCount = subscriptions.filter((s) => s.status === 'active').length;

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      addToCart({
        key: `reorder-${item.name}-${item.price}`,
        name: item.name,
        price: item.price,
        image: item.image,
      }, item.qty);
    });
    navigate('/checkout');
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!newAddr.flat.trim() || !newAddr.cityState.trim()) return;
    addAddress(newAddr);
    setNewAddr({
      label: 'Home',
      name: 'Ananya Sharma',
      flat: '',
      street: '',
      cityState: '',
      pin: '',
      phone: '+91 98201 44512',
    });
    setShowAddAddr(false);
  };

  return (
    <StoreLayout announcementVariant="account" hideFooter>
      <SEOHead
        title="My Account — Pistara"
        description="Manage your Pistara orders, subscriptions, saved addresses, and wishlist."
        path="/account"
        robots="noindex, nofollow"
      />
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 pb-16">
        {/* Member Welcome Header */}
        <div className="bg-light-primary text-light-on-primary rounded-md p-5 sm:p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gold-accent text-light-primary font-headline text-headline-md flex items-center justify-center shrink-0">
              AS
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-md leading-tight">
                  Namaste, Ananya Sharma
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-gold-accent text-light-primary text-label-sm font-semibold">
                  Gold Member
                </span>
              </div>
              <p className="text-body-sm text-light-on-primary-container mt-0.5 truncate">
                ananya.sharma@example.in · +91 98201 44512
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="px-4 py-2 rounded bg-light-primary-container">
              <span className="block text-label-sm text-light-on-primary-container">Harvest Coins</span>
              <span className="text-title-md font-semibold text-light-on-primary tabular-nums">
                1,420 pts
              </span>
            </div>
            <div className="px-4 py-2 rounded bg-light-primary-container">
              <span className="block text-label-sm text-light-on-primary-container">
                Active Subscriptions
              </span>
              <span className="text-title-md font-semibold tabular-nums">
                {activeSubCount} {activeSubCount === 1 ? 'Plan' : 'Plans'}
              </span>
            </div>
          </div>
        </div>

        {/* Account Tabs + Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside
            role="tablist"
            aria-label="Account sections"
            className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar"
          >
            {TABS.map((tab) => {
              const label =
                tab.id === 'wishlist' ? `Wishlist (${wishlistProducts.length})` : tab.label;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded text-label-md font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <Icon name={tab.icon} className="text-title-md" />
                  <span>{label}</span>
                </button>
              );
            })}
          </aside>

          <div role="tabpanel" className="lg:col-span-9 flex flex-col gap-6">
            {/* Orders Panel */}
            {activeTab === 'orders' && (
              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Recent Orders ({orders.length})
                  </h2>
                  <Link to="/shop" className="text-label-md text-light-primary font-semibold hover:underline">
                    Browse New Harvests →
                  </Link>
                </div>

                {paginatedOrders.map((ord) => {
                  const isDelivered = ord.fulfillmentStatus === 'Delivered';
                  return (
                    <div
                      key={ord.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
                        <div>
                          <span className="text-title-md font-semibold tabular-nums">
                            Order #{ord.id}
                          </span>
                          <span className="text-body-sm text-light-on-surface-variant ml-2">
                            {ord.date}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-label-sm font-semibold ${
                            isDelivered
                              ? 'bg-success text-on-success'
                              : 'bg-light-secondary-container text-light-on-secondary-container'
                          }`}
                        >
                          {ord.fulfillmentStatus}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={ord.items[0]?.image || '/images/almonds.webp'}
                            alt=""
                            width={56}
                            height={56}
                            loading="lazy"
                            decoding="async"
                            className="w-14 h-14 rounded object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-title-sm font-medium truncate">
                              {ord.items.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(' + ')}
                            </p>
                            <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                              Paid {formatINR(ord.total)} via Cashfree {ord.paymentMethod}
                            </p>
                            {ord.awb && (
                              <p className="text-label-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                                {ord.courier} · AWB {ord.awb} · <span className="text-success font-medium">{ord.eta}</span>
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleReorder(ord)}
                            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                          >
                            {isDelivered ? '1-Click Reorder' : 'Reorder'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <Pagination
                  currentPage={orderPage}
                  totalItems={orders.length}
                  pageSize={ORDERS_PER_PAGE}
                  itemLabel="orders"
                  onPageChange={setOrderPage}
                  className="pt-2"
                />
              </section>
            )}

            {/* Subscriptions Panel */}
            {activeTab === 'subs' && (
              <section className="flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Active Harvest Subscriptions
                </h2>
                {subscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img src={sub.image} alt={sub.name} width={64} height={64} loading="lazy" decoding="async" className="w-16 h-16 rounded object-cover shrink-0" />
                      <div className="min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded text-label-sm font-semibold ${
                            sub.status === 'active'
                              ? 'bg-success text-on-success'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {sub.status === 'active' ? 'Active' : 'Paused'} · {sub.frequency} ({sub.discountLabel})
                        </span>
                        <p className="text-title-md font-semibold mt-1 truncate">{sub.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                          Next dispatch: {sub.nextDispatch} · {formatINR(sub.price)} (Saved {formatINR(sub.saved)})
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSubscriptionStatus(sub.id)}
                        className="px-3.5 py-2 rounded border border-light-outline-variant text-label-md hover:border-light-primary"
                      >
                        {sub.status === 'active' ? 'Pause Plan' : 'Resume Plan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => skipNextSubscription(sub.id)}
                        className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                      >
                        Skip Next
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Addresses Panel */}
            {activeTab === 'addresses' && (
              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Saved Delivery Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddAddr((v) => !v)}
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                  >
                    {showAddAddr ? 'Cancel' : '+ Add New Address'}
                  </button>
                </div>

                {showAddAddr && (
                  <form
                    onSubmit={handleAddAddress}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <label className="flex flex-col gap-1">
                      <span className="text-label-md">Label</span>
                      <select
                        value={newAddr.label}
                        onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
                        className="rounded border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest"
                      >
                        <option>Home</option>
                        <option>Office</option>
                        <option>Parents</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-label-md">Full Name</span>
                      <input
                        type="text"
                        required
                        value={newAddr.name}
                        onChange={(e) => setNewAddr((p) => ({ ...p, name: e.target.value }))}
                        className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-label-md">Flat / House No.</span>
                      <input
                        type="text"
                        required
                        value={newAddr.flat}
                        onChange={(e) => setNewAddr((p) => ({ ...p, flat: e.target.value }))}
                        placeholder="e.g. 12B, Lotus Apartments"
                        className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-label-md">Street &amp; Area</span>
                      <input
                        type="text"
                        required
                        value={newAddr.street}
                        onChange={(e) => setNewAddr((p) => ({ ...p, street: e.target.value }))}
                        placeholder="e.g. Juhu Tara Road"
                        className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-label-md">City &amp; State</span>
                      <input
                        type="text"
                        required
                        value={newAddr.cityState}
                        onChange={(e) => setNewAddr((p) => ({ ...p, cityState: e.target.value }))}
                        placeholder="e.g. Mumbai, Maharashtra"
                        className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-label-md">PIN Code</span>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={newAddr.pin}
                        onChange={(e) => setNewAddr((p) => ({ ...p, pin: e.target.value.replace(/\D/g, '') }))}
                        placeholder="400049"
                        className="rounded border border-light-outline-variant px-3 py-2 text-body-sm tabular-nums"
                      />
                    </label>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`bg-light-surface-container-lowest rounded-md p-5 flex flex-col justify-between gap-3 ${
                        addr.isDefault
                          ? 'border-2 border-light-primary'
                          : 'border border-light-outline-variant'
                      }`}
                    >
                      <div>
                        <span
                          className={`px-2 py-0.5 rounded text-label-sm font-semibold ${
                            addr.isDefault
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {addr.isDefault ? `Default · ${addr.label}` : addr.label}
                        </span>
                        <p className="text-title-md font-semibold mt-2">{addr.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant mt-1">
                          {addr.flat}, {addr.street}, {addr.cityState} — {addr.pin}
                        </p>
                        <p className="text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                          {addr.phone}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-light-outline-variant text-label-md">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-light-primary hover:underline font-medium"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          className="text-light-error hover:underline ml-auto"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Wishlist Panel */}
            {activeTab === 'wishlist' && (
              <section className="flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Saved Wishlist
                </h2>
                {wishlistProducts.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
                    <p className="text-body-md text-light-on-surface-variant">
                      No saved items yet. Explore our shop and tap the heart icon.
                    </p>
                    <Link to="/shop" className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md">
                      Shop All
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {wishlistProducts.map((p) => {
                      const price = p.prices['250g'][0];
                      return (
                        <div
                          key={p.id}
                          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3"
                        >
                          <Link to={`/product/${p.slug}`}>
                            <img src={p.image} alt={p.name} width={800} height={800} loading="lazy" decoding="async" className="w-full h-36 object-cover rounded" />
                          </Link>
                          <div>
                            <Link to={`/product/${p.slug}`} className="text-title-sm font-semibold hover:text-light-primary line-clamp-1">
                              {p.name}
                            </Link>
                            <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                              250g · {formatINR(price)}
                            </p>
                          </div>
                          <div className="flex gap-2 mt-auto">
                            <button
                              type="button"
                              onClick={() =>
                                addToCart({
                                  key: `${p.id}-250g`,
                                  productId: p.id,
                                  name: `${p.name} (250g)`,
                                  weight: '250g',
                                  price,
                                  image: p.image,
                                }, 1, true)
                              }
                              className="flex-1 py-2 rounded bg-light-primary text-light-on-primary text-center text-label-md hover:bg-light-primary-container"
                            >
                              Move to Cart
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p.id)}
                              aria-label="Remove from wishlist"
                              className="px-2.5 rounded border border-light-outline-variant hover:border-light-error text-light-error"
                            >
                              <Icon name="delete" className="text-title-sm" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
