import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, formatINR } from '../data/catalog';

const WEIGHTS = ['100g', '250g', '500g', '1kg'];

export default function ProductDetailPage() {
  const { slug } = useParams();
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
    () => PRODUCTS.find((p) => p.slug === slug) || null,
    [slug]
  );

  const [mainImg, setMainImg] = useState(product?.gallery[0].src || '');
  const [selectedWeight, setSelectedWeight] = useState('250g');
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('Estimated delivery: Tomorrow by 6:00 PM · Free Shipping eligible');
  const [pinOk, setPinOk] = useState(true);

  useEffect(() => {
    if (!product) return;
    setMainImg(product.gallery[0].src);
    setSelectedWeight('250g');
    setQty(1);
    markRecentlyViewed(product.id);
  }, [product, markRecentlyViewed]);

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

  const productReviews = useMemo(() => {
    if (!product) return [];
    const matched = reviews.filter((r) => r.productId === product.id);
    return matched.length >= 2 ? matched : [...matched, ...reviews.filter((r) => r.productId !== product.id)].slice(0, 4);
  }, [reviews, product]);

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

  const checkPin = () => {
    if (/^\d{6}$/.test(pincode.trim())) {
      setPinOk(true);
      setPinMsg(`Express delivery to ${pincode} by Tomorrow, 6:00 PM · Free Shipping`);
    } else {
      setPinOk(false);
      setPinMsg('Please enter a valid 6-digit Indian PIN code.');
    }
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
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-variant flex flex-wrap items-center gap-1.5">
          <Link to="/" className="hover:text-light-primary">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-light-primary">Shop All</Link>
          <span>/</span>
          <span className="text-light-on-surface">{product.name}</span>
        </nav>

        {/* Product Top Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative aspect-square rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low group">
              <img
                src={mainImg}
                alt={product.name}
                width={800}
                height={800}
                loading="eager"
                decoding="sync"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-surface-enter cursor-zoom-in"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm">
                {product.badge} · Save {discountPct}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {product.gallery.map((g, idx) => (
                <button
                  key={`${g.src}-${idx}`}
                  type="button"
                  aria-label={`View image: ${g.alt}`}
                  aria-pressed={mainImg === g.src}
                  onClick={() => setMainImg(g.src)}
                  className={`aspect-square rounded overflow-hidden transition-colors ${
                    mainImg === g.src
                      ? 'border-2 border-light-primary'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <img src={g.src} alt={g.alt} width={200} height={200} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Info & Actions */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div>
              <span className="text-label-sm text-light-secondary uppercase tracking-widest">
                {product.origin} · Single-Origin
              </span>
              <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
                {product.fullTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-body-sm">
                <span className="inline-flex items-center gap-1 text-light-on-surface font-semibold tabular-nums">
                  <Icon name="star" filled className="text-title-md text-gold-accent" />
                  {product.rating}
                </span>
                <a href="#reviews" className="text-light-on-surface-variant underline">
                  {product.reviewCount} Verified Reviews
                </a>
                <span className="text-success font-medium">In Stock · Ships Today</span>
              </div>
            </div>

            <div className="flex items-baseline flex-wrap gap-3 tabular-nums">
              <span className="font-headline text-headline-lg text-light-primary">{formatINR(price)}</span>
              <span className="text-title-lg text-light-on-surface-variant line-through">
                {formatINR(mrp)}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-success text-on-success text-label-sm">
                {discountPct}% OFF
              </span>
              <span className="text-body-sm text-light-on-surface-variant">(Incl. of all taxes)</span>
            </div>

            <p className="text-body-md text-light-on-surface-variant">{product.description}</p>

            {/* Pack Size Selector */}
            <div>
              <span className="block text-label-md text-light-on-surface mb-2 font-medium">
                Select Pack Size
              </span>
              <div className="grid grid-cols-4 gap-2.5">
                {WEIGHTS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={selectedWeight === w}
                    onClick={() => setSelectedWeight(w)}
                    className={`py-2.5 rounded text-label-md transition-colors ${
                      selectedWeight === w
                        ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Qty + Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center border border-light-outline-variant rounded bg-light-surface-container-lowest">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-light-surface-container-low"
                >
                  -
                </button>
                <span className="w-10 text-center text-title-sm tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-11 flex items-center justify-center hover:bg-light-surface-container-low"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-w-[140px] bg-light-primary text-light-on-primary py-3 px-6 rounded text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="bg-light-secondary text-light-on-secondary py-3 px-6 rounded text-label-lg hover:bg-light-tertiary transition-colors"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isWish ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-11 h-11 rounded border flex items-center justify-center transition-colors ${
                  isWish
                    ? 'border-light-error text-light-error bg-light-error-container/30'
                    : 'border-light-outline-variant hover:border-light-primary text-light-on-surface'
                }`}
              >
                <Icon name="favorite" filled={isWish} />
              </button>
            </div>

            {/* PIN Checker */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
              <span className="text-label-md text-light-on-surface flex items-center gap-1.5 font-medium">
                <Icon name="local_shipping" className="text-title-md text-light-primary" />
                Check Delivery &amp; Express Availability
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Enter 6-digit PIN code"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit PIN (e.g. 400001)"
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={checkPin}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                >
                  Check
                </button>
              </div>
              <p className={`text-body-sm ${pinOk ? 'text-success' : 'text-light-error'}`}>{pinMsg}</p>
            </div>

            {/* Specifications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm border-t border-light-outline-variant pt-4">
              <div><strong className="text-light-on-surface">Origin:</strong> {product.specs.origin}</div>
              <div><strong className="text-light-on-surface">Shelf Life:</strong> {product.specs.shelfLife}</div>
              <div><strong className="text-light-on-surface">Packaging:</strong> {product.specs.packaging}</div>
              <div><strong className="text-light-on-surface">Allergen:</strong> {product.specs.allergen}</div>
              <div className="sm:col-span-2"><strong className="text-light-on-surface">Storage:</strong> {product.specs.storage}</div>
            </div>
          </div>
        </section>

        {/* Nutrition & Story */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 lg:p-8">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Ingredients &amp; Harvest Story
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              <strong>Ingredients:</strong> {product.ingredients}
            </p>
            <p className="text-body-md text-light-on-surface-variant">{product.story}</p>
          </div>
          <div className="lg:col-span-5">
            <h3 className="text-title-md text-light-on-surface mb-3 font-semibold">
              Nutritional Facts (Per 100g Serving)
            </h3>
            <table className="w-full text-body-sm border border-light-outline-variant rounded overflow-hidden">
              <tbody className="divide-y divide-light-outline-variant tabular-nums">
                {product.nutrition.map(([label, val], idx) => (
                  <tr key={label} className={idx % 2 === 0 ? 'bg-light-surface-container-low' : ''}>
                    <td className="p-2.5 font-medium">{label}</td>
                    <td className="p-2.5 text-right">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Frequently Bought Together */}
        <section className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
            Frequently Bought Together
          </h2>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-3">
              {companions.map((c, idx) => (
                <React.Fragment key={c.id}>
                  <Link
                    to={`/product/${c.slug}`}
                    className="flex items-center gap-3 bg-light-surface-container-lowest p-3 rounded border border-light-outline-variant hover:border-light-primary"
                  >
                    <img src={c.image} alt={c.name} width={56} height={56} loading="lazy" decoding="async" className="w-14 h-14 rounded object-cover shrink-0" />
                    <div>
                      <p className="text-title-sm">{c.name}</p>
                      <p className="text-body-sm text-light-primary tabular-nums">
                        {formatINR(c.prices['250g'][0])} · 250g
                      </p>
                    </div>
                  </Link>
                  {idx < companions.length - 1 && (
                    <span className="text-title-lg text-light-on-surface-variant">+</span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
              <p className="text-body-sm text-light-on-surface-variant">
                Bundle Total:{' '}
                <strong className="text-title-lg text-light-primary tabular-nums">
                  {formatINR(bundleTotal)}
                </strong>{' '}
                <span className="text-success">(Save ₹{bundleDiscount})</span>
              </p>
              <button
                type="button"
                onClick={handleBundleAdd}
                className="px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Add All 3 to Cart
              </button>
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <section id="reviews" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Customer Reviews ({product.reviewCount})
            </h2>
            <button
              type="button"
              onClick={() => setReviewModalProduct({ open: true, product })}
              className="px-4 py-2 rounded border border-light-primary text-light-primary text-label-md hover:bg-light-surface-container-low"
            >
              Write a Review
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {productReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-title-sm text-light-on-surface">
                    {rev.author} · {rev.city}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success text-on-success text-label-sm">
                    Verified Buyer
                  </span>
                </div>
                <div className="flex text-gold-accent" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Icon key={i} name="star" filled className="text-title-sm" />
                  ))}
                </div>
                <p className="text-body-sm text-light-on-surface-variant">“{rev.text}”</p>
              </article>
            ))}
          </div>
        </section>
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
