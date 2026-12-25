import React from 'react';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import HeroSection from '../components/sections/home/HeroSection';
import CategorySection from '../components/sections/home/CategorySection';
import BestsellersSection from '../components/sections/home/BestsellersSection';
import HampersSection from '../components/sections/home/HampersSection';
import ReviewsSection from '../components/sections/home/ReviewsSection';
import { useStore } from '../context/StoreContext';

export default function HomePage() {
  const {
    products,
    addToCart,
    reviews,
    setReviewModalProduct,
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
      <HampersSection onAddToCart={addToCart} />
      <ReviewsSection
        reviews={reviews}
        onWriteReview={() => setReviewModalProduct({ open: true, product: products[0] || null })}
      />
    </StoreLayout>
  );
}
