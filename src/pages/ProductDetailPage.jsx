import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import ProductReviews from '../components/ProductReviews';
import ProductOverviewSection from '../components/sections/product-details/ProductOverviewSection';
import ProductNutritionSection from '../components/sections/product-details/ProductNutritionSection';
import FrequentlyBoughtSection from '../components/sections/product-details/FrequentlyBoughtSection';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, formatINR } from '../data/catalog';

const WEIGHTS = ['100g', '250g', '500g', '1kg'];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    reviews,
    setReviewModalProduct,
    markRecentlyViewed,
    showToast,
  } = useStore();

  const product = useMemo(
    () => PRODUCTS.find((p) => p.id === slug || p.slug === slug) || null,
    [slug]
  );

  const requestedWeight = searchParams.get('weight');
  const initialWeight = WEIGHTS.includes(requestedWeight) ? requestedWeight : '250g';

  const [mainImg, setMainImg] = useState(product?.gallery[0].src || '');
  const [selectedWeight, setSelectedWeight] = useState(initialWeight);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setMainImg(product.gallery[0].src);
    setSelectedWeight(WEIGHTS.includes(requestedWeight) ? requestedWeight : '250g');
    setQty(1);
    markRecentlyViewed(product.id);
  }, [product, requestedWeight, markRecentlyViewed]);

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    const allPrices = Object.values(product.prices).map(([p]) => p);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: product.fullTitle,
          description: product.description,
          image: `https://pistara.in${product.image}`,
          sku: product.id,
          brand: { '@type': 'Brand', name: 'Pistara' },
          category: product.catalogCategory,
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice: Math.min(...allPrices),
            highPrice: Math.max(...allPrices),
            offerCount: allPrices.length,
            availability: product.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            url: `https://pistara.in/product/${product.slug}`,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pistara.in/' },
            { '@type': 'ListItem', position: 2, name: 'Shop All', item: 'https://pistara.in/shop' },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.name,
              item: `https://pistara.in/product/${product.slug}`,
            },
          ],
        },
      ],
    };
  }, [product]);

  // Pick 2 companion products for Frequently Bought Together
  const companions = useMemo(() => {
    if (!product) return [];
    const others = PRODUCTS.filter((p) => p.id !== product.id);
    return [product, others[0], others[1]];
  }, [product]);

  if (!product) {
    return (
      <StoreLayout>
        <SEOHead
          title="Product Not Found — Pistara"
          description="The requested dry fruit product could not be found."
          path={`/product/${slug || ''}`}
          robots="noindex, follow"
        />
        <div className="max-w-[720px] mx-auto px-4 py-20 text-center flex flex-col items-center gap-4">
          <Icon name="search_off" className="text-display-md text-light-outline" />
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Harvest Not Found
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            We couldn&apos;t find the product you&apos;re looking for. Explore our full collection of freshly packed dry fruits and snacks.
          </p>
          <Link
            to="/shop"
            className="mt-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container"
          >
            Browse All Dry Fruits
          </Link>
        </div>
      </StoreLayout>
    );
  }

  const [price, mrp] = product.prices[selectedWeight] || product.prices['250g'];
  const discountPct = Math.round(((mrp - price) / mrp) * 100);
  const isWish = wishlist.includes(product.id);
  const bundleRawTotal = companions.reduce((sum, p) => sum + p.prices['250g'][0], 0);
  const bundleDiscount = 148;
  const bundleTotal = Math.max(0, bundleRawTotal - bundleDiscount);

  const handleAdd = () => {
    addToCart(
      {
        key: `${product.id}-${selectedWeight}`,
        productId: product.id,
        name: `${product.name} (${selectedWeight})`,
        weight: selectedWeight,
        price,
        image: product.image,
      },
      qty
    );
  };

  const handleBuyNow = () => {
    addToCart(
      {
        key: `${product.id}-${selectedWeight}`,
        productId: product.id,
        name: `${product.name} (${selectedWeight})`,
        weight: selectedWeight,
        price,
        image: product.image,
      },
      qty,
      false
    );
    navigate('/checkout');
  };

  const handleBundleAdd = () => {
    companions.forEach((c) => {
      addToCart({
        key: `${c.id}-250g`,
        productId: c.id,
        name: `${c.name} (250g)`,
        weight: '250g',
        price: c.prices['250g'][0],
        image: c.image,
      });
    });
    showToast('Added all 3 bundle items to your bag!');
  };

  return (
    <StoreLayout extraBottomPad>
      <SEOHead
        title={`${product.name} — Buy Online | Pistara`}
        description={product.description}
        path={`/product/${product.slug}`}
        image={product.image}
        type="product"
        jsonLd={productJsonLd}
      />
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-12">
        <Breadcrumb
          items={[
            { label: 'Home', to: '/' },
            { label: 'Shop All', to: '/shop' },
            { label: product.name },
          ]}
        />

        <ProductOverviewSection
          product={product}
          weights={WEIGHTS}
          mainImg={mainImg}
          onSelectImg={setMainImg}
          selectedWeight={selectedWeight}
          onSelectWeight={setSelectedWeight}
          qty={qty}
          onQtyChange={setQty}
          price={price}
          mrp={mrp}
          discountPct={discountPct}
          isWish={isWish}
          onToggleWishlist={() => toggleWishlist(product.id)}
          onAddToCart={handleAdd}
          onBuyNow={handleBuyNow}
        />

        <ProductNutritionSection product={product} />

        <FrequentlyBoughtSection
          companions={companions}
          bundleTotal={bundleTotal}
          bundleDiscount={bundleDiscount}
          onAddBundle={handleBundleAdd}
        />

        <ProductReviews
          product={product}
          reviews={reviews}
          onRateProduct={() => setReviewModalProduct({ open: true, product })}
        />
      </div>

      {/* Sticky Mobile Add to Cart Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-label-sm text-light-on-surface-variant truncate max-w-[160px]">
            {product.name} · {selectedWeight}
          </p>
          <p className="text-title-lg text-light-primary font-semibold tabular-nums">{formatINR(price)}</p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 max-w-[200px] bg-light-primary text-light-on-primary py-3 rounded text-label-lg hover:bg-light-primary-container"
        >
          Add to Cart
        </button>
      </div>
    </StoreLayout>
  );
}
