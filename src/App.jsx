import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import QuickViewModal from './components/QuickViewModal';
import ReviewModal from './components/ReviewModal';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import ShopAllPage from './pages/ShopAllPage';
import ProductDetailPage from './pages/ProductDetailPage';
import BoxBuilderPage from './pages/BoxBuilderPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import CustomerAccountPage from './pages/CustomerAccountPage';
import MerchantAdminPage from './pages/MerchantAdminPage';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopAllPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/build-box" element={<BoxBuilderPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/track-order" element={<OrderTrackingPage />} />
        <Route path="/track-order/:orderId" element={<OrderTrackingPage />} />
        <Route path="/account" element={<CustomerAccountPage />} />
        <Route path="/admin" element={<MerchantAdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global Overlays */}
      <CartDrawer />
      <WishlistDrawer />
      <QuickViewModal />
      <ReviewModal />
      <Toast />
    </>
  );
}
