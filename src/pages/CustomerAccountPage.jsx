import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import AccountOrdersSection from '../components/sections/account/AccountOrdersSection';
import AccountSubscriptionsSection from '../components/sections/account/AccountSubscriptionsSection';
import AccountAddressesSection from '../components/sections/account/AccountAddressesSection';
import AccountWishlistSection from '../components/sections/account/AccountWishlistSection';
import { useStore } from '../context/StoreContext';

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
  const activeSubCount = subscriptions.filter((s) => s.status === 'active').length;

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      addToCart(
        {
          key: `reorder-${item.name}-${item.price}`,
          name: item.name,
          price: item.price,
          image: item.image,
        },
        item.qty
      );
    });
    navigate('/checkout');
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
            <Link
              to="/login"
              className="px-4 py-2 rounded border border-light-on-primary/30 text-label-md text-light-on-primary hover:bg-light-primary-container transition-colors flex items-center gap-1.5 self-center"
            >
              <Icon name="logout" className="text-title-sm" />
              Switch Account
            </Link>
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
            {activeTab === 'orders' && (
              <AccountOrdersSection orders={orders} onReorder={handleReorder} />
            )}
            {activeTab === 'subs' && (
              <AccountSubscriptionsSection
                subscriptions={subscriptions}
                onToggleStatus={toggleSubscriptionStatus}
                onSkipNext={skipNextSubscription}
              />
            )}
            {activeTab === 'addresses' && (
              <AccountAddressesSection
                addresses={addresses}
                onAddAddress={addAddress}
                onSetDefault={setDefaultAddress}
                onDeleteAddress={deleteAddress}
              />
            )}
            {activeTab === 'wishlist' && (
              <AccountWishlistSection
                wishlistProducts={wishlistProducts}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
              />
            )}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
