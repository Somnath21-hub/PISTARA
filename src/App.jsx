import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import ReviewModal from './components/ReviewModal';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';

const ShopAllPage = lazy(() => import('./pages/ShopAllPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const BoxBuilderPage = lazy(() => import('./pages/BoxBuilderPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const CustomerAccountPage = lazy(() => import('./pages/CustomerAccountPage'));
const MerchantAdminPage = lazy(() => import('./pages/MerchantAdminPage'));
const AdminOrdersPage = lazy(() => import('./pages/AdminOrdersPage'));
const AdminOrderDetailPage = lazy(() => import('./pages/AdminOrderDetailPage'));
const AdminCustomersPage = lazy(() => import('./pages/AdminCustomersPage'));
const AdminCustomerDetailPage = lazy(() => import('./pages/AdminCustomerDetailPage'));
const AdminCustomerMessagePage = lazy(() => import('./pages/AdminCustomerMessagePage'));
const AdminInventoryPage = lazy(() => import('./pages/AdminInventoryPage'));
const AdminInventoryDetailPage = lazy(() => import('./pages/AdminInventoryDetailPage'));
const AdminInventoryFormPage = lazy(() => import('./pages/AdminInventoryFormPage'));
const AdminCatalogPage = lazy(() => import('./pages/AdminCatalogPage'));
const AdminCatalogFormPage = lazy(() => import('./pages/AdminCatalogFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/AdminCategoriesPage'));
const AdminCouponsPage = lazy(() => import('./pages/AdminCouponsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const CorporateGiftingPage = lazy(() => import('./pages/CorporateGiftingPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const ShippingPolicyPage = lazy(() => import('./pages/ShippingPolicyPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoader() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-light-surface text-light-primary"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
        <span className="text-label-md text-light-on-surface-variant">Loading Pistara…</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopAllPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/build-box" element={<BoxBuilderPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/track-order" element={<Navigate to="/account" replace />} />
          <Route path="/track-order/:orderId" element={<Navigate to="/account" replace />} />
          <Route path="/account" element={<CustomerAccountPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/corporate-gifting" element={<CorporateGiftingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
          <Route path="/admin" element={<MerchantAdminPage />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/admin/orders/:orderId" element={<AdminOrderDetailPage />} />
          <Route path="/admin/customers" element={<AdminCustomersPage />} />
          <Route path="/admin/customers/:customerKey" element={<AdminCustomerDetailPage />} />
          <Route path="/admin/customers/:customerKey/message" element={<AdminCustomerMessagePage />} />
          <Route path="/admin/catalog" element={<AdminCatalogPage />} />
          <Route path="/admin/catalog/new" element={<AdminCatalogFormPage />} />
          <Route path="/admin/catalog/:productId/edit" element={<AdminCatalogFormPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/inventory" element={<AdminInventoryPage />} />
          <Route path="/admin/inventory/new" element={<AdminInventoryFormPage />} />
          <Route path="/admin/inventory/:invId" element={<AdminInventoryDetailPage />} />
          <Route path="/admin/inventory/:invId/edit" element={<AdminInventoryFormPage />} />
          <Route path="/admin/coupons" element={<AdminCouponsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      {/* Global Overlays */}
      <CartDrawer />
      <WishlistDrawer />
      <ReviewModal />
      <Toast />
    </>
  );
}
