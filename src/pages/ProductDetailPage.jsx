import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Pagination from '../components/Pagination';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, formatINR } from '../data/catalog';

const WEIGHTS = ['100g', '250g', '500g', '1kg'];

function getRatingBadgeClass(rating) {
  if (rating >= 4) return 'bg-success text-on-success';
  if (rating === 3) return 'bg-warning text-on-warning';
  return 'bg-light-error text-light-on-error';
}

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
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('Estimated delivery: Tomorrow by 6:00 PM · Free Shipping eligible');
  const [pinOk, setPinOk] = useState(true);
  const [starFilter, setStarFilter] = useState(0); // 0 = all, 1..5
  const [reviewSort, setReviewSort] = useState('helpful'); // 'helpful' | 'newest' | 'high' | 'low'
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [votes, setVotes] = useState({}); // { [revId]: 'up' | 'down' }
  const [reviewPage, setReviewPage] = useState(1);
  const REVIEWS_PER_PAGE = 3;

  useEffect(() => {
    setReviewPage(1);
  }, [product, starFilter, verifiedOnly, reviewSort]);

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

  const productReviews = useMemo(() => {
    if (!product) return [];
    const matched = reviews.filter((r) => r.productId === product.id);
    const others = reviews.filter((r) => r.productId !== product.id);
    return [...matched, ...others];
  }, [reviews, product]);

  const ratingBreakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of productReviews) {
      const k = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
      counts[k] += 1;
    }
    const total = productReviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      pct: Math.round((counts[star] / total) * 100),
    }));
  }, [productReviews]);

  const filteredReviews = useMemo(() => {
    let list = productReviews.filter((r) => {
      if (starFilter > 0 && Math.round(r.rating) !== starFilter) return false;
      if (verifiedOnly && !r.verified) return false;
      return true;
    });
    list = [...list];
    if (reviewSort === 'helpful') {
      list.sort((a, b) => (b.helpful || 0) - (a.helpful || 0));
    } else if (reviewSort === 'high') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (reviewSort === 'low') {
      list.sort((a, b) => a.rating - b.rating);
    } else if (reviewSort === 'newest') {
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return list;
  }, [productReviews, starFilter, verifiedOnly, reviewSort]);

  const paginatedReviews = useMemo(() => {
    const start = (reviewPage - 1) * REVIEWS_PER_PAGE;
    return filteredReviews.slice(start, start + REVIEWS_PER_PAGE);
  }, [filteredReviews, reviewPage]);

  const handleVote = (revId, dir) => {
    setVotes((prev) => ({
      ...prev,
      [revId]: prev[revId] === dir ? null : dir,
    }));
  };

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
            <div className="relative aspect-square rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low shadow-sm group">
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
                className="flex-1 min-w-[140px] bg-light-primary text-light-on-primary py-3 px-6 rounded text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-all"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="bg-light-secondary text-light-on-secondary py-3 px-6 rounded text-label-lg hover:bg-light-tertiary active:scale-[0.99] transition-all"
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

        {/* Ratings & Reviews (Flipkart-style in Pistara theme) */}
        <section
          id="reviews"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
        >
          {/* Section Header */}
          <div className="p-5 sm:p-6 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Ratings &amp; Reviews ({product.reviewCount})
            </h2>
            <button
              type="button"
              onClick={() => setReviewModalProduct({ open: true, product })}
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors"
            >
              Rate Product
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Rating Summary & Clickable Star Bars */}
            <div className="lg:col-span-4 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col gap-5 bg-light-surface-container-low/40">
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center justify-center shrink-0">
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline text-display-md text-light-on-surface leading-none tabular-nums">
                      {product.rating}
                    </span>
                    <Icon name="star" filled className="text-headline-sm text-gold-accent" />
                  </div>
                  <span className="text-body-sm text-light-on-surface-variant mt-1.5 text-center tabular-nums">
                    {product.reviewCount} Ratings &amp;
                    <br />
                    {productReviews.length} Featured Reviews
                  </span>
                </div>

                {/* Clickable Star Distribution Bars */}
                <div className="flex-1 flex flex-col gap-2 min-w-0">
                  {ratingBreakdown.map(({ star, count, pct }) => {
                    const active = starFilter === star;
                    const barColor =
                      star >= 4 ? 'bg-success' : star === 3 ? 'bg-warning' : 'bg-light-error';
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStarFilter((prev) => (prev === star ? 0 : star))}
                        className={`flex items-center gap-2 text-left rounded px-1 py-0.5 transition-colors ${
                          active ? 'bg-light-secondary-container/60' : 'hover:bg-light-surface-container'
                        }`}
                      >
                        <span className="inline-flex items-center gap-0.5 w-8 text-label-sm font-semibold tabular-nums shrink-0">
                          {star}
                          <Icon name="star" filled className="text-[12px] text-light-on-surface-variant" />
                        </span>
                        <span className="flex-1 h-2 rounded-full bg-light-surface-container overflow-hidden">
                          <span
                            className={`block h-full rounded-full transition-all duration-300 ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="w-7 text-right text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-light-outline-variant text-body-sm text-light-on-surface-variant flex items-center gap-2">
                <Icon name="verified" className="text-title-md text-success shrink-0" />
                <span>Only verified Pistara customers carry the Certified Buyer badge.</span>
              </div>
            </div>

            {/* Right Filter Toolbar & Review Feed */}
            <div className="lg:col-span-8 flex flex-col">
              {/* Filters & Sort */}
              <div className="px-5 py-3.5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-lowest">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter reviews by rating">
                  {[
                    { value: 0, label: 'All' },
                    { value: 5, label: '5★' },
                    { value: 4, label: '4★' },
                    { value: 3, label: '3★' },
                    { value: 2, label: '2★' },
                    { value: 1, label: '1★' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={starFilter === opt.value}
                      onClick={() => setStarFilter(opt.value)}
                      className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                        starFilter === opt.value
                          ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                          : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    aria-pressed={verifiedOnly}
                    onClick={() => setVerifiedOnly((v) => !v)}
                    className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                      verifiedOnly
                        ? 'bg-success text-on-success border-success font-semibold'
                        : 'border-light-outline-variant text-light-on-surface hover:border-success'
                    }`}
                  >
                    Certified Buyers
                  </button>
                </div>

                <select
                  aria-label="Sort reviews"
                  value={reviewSort}
                  onChange={(e) => setReviewSort(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 text-label-sm text-light-on-surface focus:border-light-primary"
                >
                  <option value="helpful">Most Helpful</option>
                  <option value="newest">Newest First</option>
                  <option value="high">Highest Rated</option>
                  <option value="low">Lowest Rated</option>
                </select>
              </div>

              {/* Reviews Feed */}
              {filteredReviews.length === 0 ? (
                <div className="p-10 text-center flex flex-col items-center gap-3">
                  <p className="text-body-md text-light-on-surface-variant">
                    No reviews match the selected filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStarFilter(0);
                      setVerifiedOnly(false);
                    }}
                    className="px-4 py-2 rounded border border-light-primary text-light-primary text-label-md hover:bg-light-surface-container-low"
                  >
                    Show All Reviews
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-light-outline-variant">
                  {paginatedReviews.map((rev) => {
                    const vote = votes[rev.id];
                    const upCount = (rev.helpful || 0) + (vote === 'up' ? 1 : 0);
                    const downCount = (rev.notHelpful || 0) + (vote === 'down' ? 1 : 0);
                    return (
                      <article key={rev.id} className="p-5 sm:p-6 flex flex-col gap-3">
                        {/* Rating Pill + Review Headline */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-label-sm font-semibold tabular-nums ${getRatingBadgeClass(
                              rev.rating
                            )}`}
                            aria-label={`${rev.rating} out of 5 stars`}
                          >
                            {rev.rating}
                            <Icon name="star" filled className="text-[12px]" />
                          </span>
                          <h3 className="text-title-sm font-semibold text-light-on-surface">
                            {rev.title || (rev.rating >= 4 ? 'Fresh & great quality' : 'Honest feedback')}
                          </h3>
                        </div>

                        {/* Review Text */}
                        <p className="text-body-md text-light-on-surface leading-relaxed">
                          {rev.text}
                        </p>

                        {/* Reviewer Profile Row + Helpful Votes */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={rev.avatar || '/images/avatar-m1.svg'}
                              alt={rev.author}
                              width={36}
                              height={36}
                              loading="lazy"
                              decoding="async"
                              className="w-9 h-9 rounded-full object-cover border border-light-outline-variant bg-light-surface-container shrink-0"
                            />
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-body-sm text-light-on-surface-variant">
                              <span className="font-semibold text-light-on-surface">
                                {rev.author}
                              </span>
                              {rev.verified && (
                                <span className="inline-flex items-center gap-0.5 text-success font-medium">
                                  <Icon name="check_circle" filled className="text-[14px]" />
                                  Certified Buyer
                                </span>
                              )}
                              <span>· {rev.city}</span>
                              <span>· {rev.date}</span>
                              {rev.packSize && (
                                <span className="px-1.5 py-0.5 rounded bg-light-surface-container text-label-sm text-light-on-surface-variant">
                                  Pack: {rev.packSize}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-label-sm text-light-on-surface-variant shrink-0">
                            <button
                              type="button"
                              aria-pressed={vote === 'up'}
                              aria-label={`Mark review by ${rev.author} as helpful`}
                              onClick={() => handleVote(rev.id, 'up')}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border transition-colors tabular-nums ${
                                vote === 'up'
                                  ? 'border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                                  : 'border-light-outline-variant hover:border-light-primary'
                              }`}
                            >
                              <Icon name="thumb_up" filled={vote === 'up'} className="text-[14px]" />
                              <span>{upCount}</span>
                            </button>
                            <button
                              type="button"
                              aria-pressed={vote === 'down'}
                              aria-label={`Mark review by ${rev.author} as not helpful`}
                              onClick={() => handleVote(rev.id, 'down')}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border transition-colors tabular-nums ${
                                vote === 'down'
                                  ? 'border-light-error bg-light-error-container/40 text-light-error font-semibold'
                                  : 'border-light-outline-variant hover:border-light-error'
                              }`}
                            >
                              <Icon name="thumb_down" filled={vote === 'down'} className="text-[14px]" />
                              <span>{downCount}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <Pagination
                currentPage={reviewPage}
                totalItems={filteredReviews.length}
                pageSize={REVIEWS_PER_PAGE}
                itemLabel="reviews"
                onPageChange={(next) => {
                  setReviewPage(next);
                  document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/40"
              />
            </div>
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
