import React from 'react';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import HomeBoxBuilder from '../components/HomeBoxBuilder';
import HeroSection from '../components/sections/home/HeroSection';
import CategorySection from '../components/sections/home/CategorySection';
import BestsellersSection from '../components/sections/home/BestsellersSection';
import OffersSection from '../components/sections/home/OffersSection';
import WhyChooseUsSection from '../components/sections/home/WhyChooseUsSection';
import HampersSection from '../components/sections/home/HampersSection';
import ReviewsSection from '../components/sections/home/ReviewsSection';
import SubscriptionSection from '../components/sections/home/SubscriptionSection';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/catalog';

export default function HomePage() {
  const {
    coupons,
    copyCoupon,
    applyCouponCode,
    addToCart,
    reviews,
    setReviewModalProduct,
    addSubscriptionPlan,
  } = useStore();

  return (
    <StoreLayout>
      <SEOHead
        title="Pistara — Premium Indian Dry Fruits & Healthy Snacking"
        description="Buy premium Indian dry fruits online at Pistara. Single-origin Kashmiri Mamra almonds, W180 Goan cashews, saffron pistachios, Medjool dates, healthy snacks & luxury dry fruit gift boxes."
        path="/"
        image="/images/hero-brass-bowls.webp"
      />
      <HeroSection />
      <CategorySection />
      <BestsellersSection />
      <OffersSection
        coupons={coupons}
        onCopyCoupon={copyCoupon}
        onApplyCoupon={applyCouponCode}
      />
      <WhyChooseUsSection />
      <HomeBoxBuilder />
      <HampersSection onAddToCart={addToCart} />
      <ReviewsSection
        reviews={reviews}
        onWriteReview={() => setReviewModalProduct({ open: true, product: PRODUCTS[0] })}
      />
      <SubscriptionSection
        onStartSubscription={addSubscriptionPlan}
        onRepeatLast={addToCart}
      />
    </StoreLayout>
  );
}
