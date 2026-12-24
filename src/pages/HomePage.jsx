import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import { useStore } from '../context/StoreContext';
import {
  HERO_SLIDES,
  CATEGORIES,
  PRODUCTS,
  HAMPERS,
  TRUST_PILLARS,
  BOX_BUILDER_ITEMS,
  formatINR,
} from '../data/catalog';

const SUB_FREQUENCIES = [
  { label: 'Monthly (Save 15%)', chip: 'Monthly · Save 15%' },
  { label: 'Bi-Weekly (Save 12%)', chip: 'Bi-Weekly · Save 12%' },
  { label: 'Weekly (Save 10%)', chip: 'Weekly · Save 10%' },
];

const PACKAGING_STYLES = [
  { id: 'teak', label: 'Teakwood Box', fullName: 'Teakwood Keepsake' },
  { id: 'forest', label: 'Forest Rigid', fullName: 'Forest Green Rigid' },
  { id: 'kraft', label: 'Eco-Kraft', fullName: 'Eco-Kraft Heritage' },
  { id: 'gold', label: 'Festive Gold', fullName: 'Festive Gold Tin' },
];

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

  // --- Hero Slider ---
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);

  useEffect(() => {
    if (sliderPaused) return;
    const id = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(id);
  }, [sliderPaused]);

  const activeSlide = HERO_SLIDES[slideIdx];

  // --- Bestsellers Filter & Sort ---
  const [homeFilter, setHomeFilter] = useState('all');
  const [homeSort, setHomeSort] = useState('popular');

  const visibleProducts = useMemo(() => {
    const filtered = PRODUCTS.filter(
      (p) => homeFilter === 'all' || p.homeCategory === homeFilter
    );
    const copy = [...filtered];
    if (homeSort === 'price-asc') copy.sort((a, b) => a.prices['250g'][0] - b.prices['250g'][0]);
    if (homeSort === 'price-desc') copy.sort((a, b) => b.prices['250g'][0] - a.prices['250g'][0]);
    if (homeSort === 'rating') copy.sort((a, b) => b.rating - a.rating);
    if (homeSort === 'popular') copy.sort((a, b) => a.popularityRank - b.popularityRank);
    return copy;
  }, [homeFilter, homeSort]);

  // --- Inline Box Builder ---
  const [compartments, setCompartments] = useState(4);
  const [boxBasePrice, setBoxBasePrice] = useState(250);
  const [pkgStyle, setPkgStyle] = useState(PACKAGING_STYLES[0]);
  const [giftNote, setGiftNote] = useState('');
  const [nextSlot, setNextSlot] = useState(0);
  const [slots, setSlots] = useState([
    BOX_BUILDER_ITEMS[0],
    BOX_BUILDER_ITEMS[1],
    BOX_BUILDER_ITEMS[2],
    BOX_BUILDER_ITEMS[3],
    BOX_BUILDER_ITEMS[4],
    BOX_BUILDER_ITEMS[5],
    BOX_BUILDER_ITEMS[6],
    BOX_BUILDER_ITEMS[7],
  ]);

  const activeSlots = slots.slice(0, compartments);
  const boxItemsTotal = activeSlots.reduce((sum, s) => sum + s.price250, 0);
  const boxTotal = boxItemsTotal + boxBasePrice;

  const handlePickNut = (item) => {
    const targetIdx = nextSlot % compartments;
    setSlots((prev) => prev.map((s, idx) => (idx === targetIdx ? item : s)));
    setNextSlot((n) => (n + 1) % compartments);
  };

  const handleAddCustomBox = () => {
    addToCart(
      {
        key: `custom-${compartments}-${pkgStyle.id}-${activeSlots.map((s) => s.short).join('-')}`,
        name: `Custom ${compartments}-Slot ${pkgStyle.fullName}`,
        price: boxTotal,
        image: '/images/hero-build-box.png',
        meta: giftNote ? `Note: "${giftNote}"` : activeSlots.map((s) => s.short).join(', '),
      },
      1,
      true
    );
  };

  // --- Subscription Frequency ---
  const [subFreq, setSubFreq] = useState(SUB_FREQUENCIES[0].label);

  return (
    <StoreLayout>
      {/* C. HERO SECTION — 5-SLIDE ANIMATED SLIDER */}
      <section
        aria-label="Promotional Highlights"
        className="relative bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden"
        onMouseEnter={() => setSliderPaused(true)}
        onMouseLeave={() => setSliderPaused(false)}
      >
        <div className="relative max-w-[1280px] mx-auto">
          <div className="min-h-[460px] lg:min-h-[540px] flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 lg:px-8 py-8 lg:py-12 w-full">
              <div className="lg:col-span-5 flex flex-col items-start gap-5 z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-md">
                  <Icon name={activeSlide.badgeIcon} className="text-body-md" />
                  {activeSlide.badge}
                </span>

                {slideIdx === 0 ? (
                  <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                    {activeSlide.titleStart}
                    <em className={`italic ${activeSlide.titleEmClass}`}>{activeSlide.titleEm}</em>
                  </h1>
                ) : (
                  <h2 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                    {activeSlide.titleStart}
                    <em className={`italic ${activeSlide.titleEmClass}`}>{activeSlide.titleEm}</em>
                  </h2>
                )}

                <p className="text-body-lg text-light-on-surface-variant max-w-prose">
                  {activeSlide.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={activeSlide.primaryCta.to}
                    className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded font-body text-label-lg transition-colors duration-state-change ${
                      activeSlide.primaryCta.variant === 'secondary'
                        ? 'bg-light-secondary text-light-on-secondary hover:bg-light-tertiary'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    <span>{activeSlide.primaryCta.label}</span>
                    <Icon name="arrow_forward" className="text-title-md" />
                  </Link>
                  {activeSlide.secondaryCta && (
                    <Link
                      to={activeSlide.secondaryCta.to}
                      className="inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest text-light-primary border border-light-primary px-6 py-3.5 rounded font-body text-label-lg hover:bg-light-surface-container transition-colors duration-state-change"
                    >
                      <span>{activeSlide.secondaryCta.label}</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 relative">
                <div className="rounded-lg overflow-hidden border border-light-outline-variant shadow-md aspect-[16/9] bg-light-surface-container">
                  <img
                    key={activeSlide.image}
                    src={activeSlide.image}
                    alt={activeSlide.alt}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                </div>
                {activeSlide.floatingBadge && (
                  <div className="hidden sm:flex absolute -bottom-4 left-6 bg-light-surface-container-lowest border border-light-outline-variant rounded px-4 py-2.5 shadow-sm items-center gap-3">
                    <Icon name="verified" className="text-light-secondary text-title-lg" />
                    <span className="text-body-sm text-light-on-surface">{activeSlide.floatingBadge}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Slider Controls */}
          <div className="px-4 lg:px-8 pb-6 flex items-center justify-between">
            <div className="flex items-center gap-2" role="tablist" aria-label="Slide pagination">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === slideIdx}
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setSlideIdx(i)}
                  className={`h-2 rounded-full transition-all duration-state-change ${
                    i === slideIdx
                      ? 'w-8 bg-light-primary'
                      : 'w-2.5 bg-light-outline-variant hover:bg-light-outline'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary text-light-on-surface transition-colors"
              >
                <Icon name="arrow_back" className="text-title-md" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
                className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary text-light-on-surface transition-colors"
              >
                <Icon name="arrow_forward" className="text-title-md" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* D. SHOP BY CATEGORY (11 Categories) */}
      <section id="categories" className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-label-sm text-light-secondary uppercase tracking-widest">
              Curated Harvests
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
              Shop By Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-label-lg text-light-primary hover:underline inline-flex items-center gap-1"
          >
            <span>View Full Catalogue</span>
            <Icon name="arrow_forward" className="text-title-sm" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={cat.filterCat === 'all' ? '/shop' : `/shop?cat=${cat.filterCat}`}
              className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden hover:border-light-primary transition-colors duration-state-change flex flex-col"
            >
              <div className="aspect-square bg-light-surface-container-low overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"
                />
              </div>
              <div className="p-3.5 sm:p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-headline text-headline-sm text-light-on-surface leading-tight truncate">
                    {cat.name}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant truncate">{cat.subtitle}</p>
                </div>
                <Icon name="arrow_forward" className="text-light-primary shrink-0" />
              </div>
            </Link>
          ))}

          {/* 11. Premium Gift Hampers (Spans 2 cols on sm+ for visual rhythm) */}
          <a
            href="#hampers"
            className="col-span-2 group bg-light-primary text-light-on-primary border border-light-primary rounded-md overflow-hidden hover:bg-light-primary-container transition-colors duration-state-change grid grid-cols-1 sm:grid-cols-2"
          >
            <div className="p-6 flex flex-col justify-between gap-4">
              <div>
                <span className="text-label-sm text-gold-accent uppercase tracking-widest">
                  Celebrations &amp; Corporate
                </span>
                <h3 className="font-headline text-headline-md text-light-on-primary mt-1">
                  Premium Gift Hampers
                </h3>
                <p className="text-body-md text-light-on-primary-container mt-2">
                  Handcrafted wooden &amp; brass-accented boxes for Diwali, weddings, and executive gifting.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-label-lg text-gold-accent font-semibold">
                Explore Hampers <Icon name="arrow_forward" className="text-title-sm" />
              </span>
            </div>
            <div className="h-48 sm:h-auto overflow-hidden">
              <img
                src="/images/hamper-royal.png"
                alt="Premium Dry Fruit Gift Hampers"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"
              />
            </div>
          </a>
        </div>
      </section>

      {/* E. BESTSELLING PRODUCTS */}
      <section
        id="bestsellers"
        className="py-12 lg:py-section bg-light-surface-container-low border-y border-light-outline-variant"
      >
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-label-sm text-light-secondary uppercase tracking-widest">
                Most Loved Across India
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
                Bestselling Harvests
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter bestsellers">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'nuts', label: 'Nuts' },
                  { id: 'dried', label: 'Dates & Figs' },
                  { id: 'snacks', label: 'Healthy Snacks' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHomeFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-label-md transition-colors duration-state-change ${
                      homeFilter === f.id
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <select
                value={homeSort}
                onChange={(e) => setHomeSort(e.target.value)}
                aria-label="Sort products"
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {visibleProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* F. EXCLUSIVE OFFERS AND COUPONS */}
      <section id="offers" className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
        <div className="bg-light-primary text-light-on-primary rounded-lg p-5 lg:p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-gold-accent/40">
          <div className="flex items-center gap-3">
            <Icon name="sell" className="text-headline-md text-gold-accent shrink-0" />
            <div>
              <h3 className="font-headline text-headline-sm text-light-on-primary">
                Grand Opening &amp; Festive Savings
              </h3>
              <p className="text-body-sm text-light-on-primary-container">
                Buy 2 Get 1 Free on Roasted Trail Mixes · Free Shipping ₹999+ · Stackable Bank Offers
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-gold-accent text-light-primary font-semibold text-label-md whitespace-nowrap">
            Limited-Time Deals
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {coupons
            .filter((c) => c.active)
            .slice(0, 4)
            .map((coupon) => (
              <div
                key={coupon.code}
                className="bg-light-surface-container-lowest border border-dashed border-light-secondary rounded-md p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container text-label-sm">
                      {coupon.badge}
                    </span>
                    <span className="text-body-sm text-light-on-surface-variant">{coupon.expiry}</span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface mt-3">
                    {coupon.title}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant mt-1">{coupon.description}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant flex-wrap">
                  <code className="font-body font-semibold text-title-sm text-light-primary tracking-wider">
                    {coupon.code}
                  </code>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyCoupon(coupon.code)}
                      className="px-2.5 py-1.5 rounded border border-light-outline-variant text-label-md hover:border-light-primary transition-colors"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => applyCouponCode(coupon.code, true)}
                      className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* G. WHY CHOOSE OUR BRAND */}
      <section id="why-us" className="py-12 lg:py-section bg-light-surface-container border-y border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-label-sm text-light-secondary uppercase tracking-widest">
              The Pistara Promise
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
              Why Families &amp; Corporates Trust Us
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-2">
              From orchard selection to nitrogen-flushed jars, every batch is graded for size, crunch, and purity.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {TRUST_PILLARS.map((pillar, i) => (
              <div
                key={pillar.title}
                className={`${
                  i === 6 ? 'col-span-2 sm:col-span-1' : ''
                } bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col items-center text-center gap-2`}
              >
                <Icon name={pillar.icon} className="text-headline-md text-light-primary" />
                <h3 className="text-title-sm text-light-on-surface">{pillar.title}</h3>
                <p className="text-body-sm text-light-on-surface-variant">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* H. BUILD YOUR OWN DRY FRUIT BOX (Inline Preview) */}
      <section id="box-builder" className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-label-sm text-light-secondary uppercase tracking-widest">
              Interactive Customiser
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
              Build Your Own Dry Fruit Box
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Curate compartments, choose artisan packaging, and preview your custom box live.
            </p>
          </div>
          <Link to="/build-box" className="text-label-lg text-light-primary hover:underline inline-flex items-center gap-1 shrink-0">
            <span>Open Full Studio</span>
            <Icon name="arrow_forward" className="text-title-sm" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-6">
            <div>
              <h3 className="text-title-md text-light-on-surface mb-3">
                1. Select Box Size &amp; Compartments
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { count: 4, base: 250, weight: '1kg Total' },
                  { count: 6, base: 350, weight: '1.5kg Total' },
                  { count: 8, base: 450, weight: '2kg Total' },
                ].map((opt) => (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => {
                      setCompartments(opt.count);
                      setBoxBasePrice(opt.base);
                      if (nextSlot >= opt.count) setNextSlot(0);
                    }}
                    className={`p-3 rounded text-left transition-colors ${
                      compartments === opt.count
                        ? 'border-2 border-light-primary bg-light-surface-container-low'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <span className={`block text-title-sm ${compartments === opt.count ? 'text-light-primary' : 'text-light-on-surface'}`}>
                      {opt.count} Compartments
                    </span>
                    <span className="block text-body-sm text-light-on-surface-variant tabular-nums">
                      {opt.weight} · +₹{opt.base} box
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-title-md text-light-on-surface mb-3">
                2. Choose Keepsake Packaging
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PACKAGING_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setPkgStyle(style)}
                    className={`px-3 py-2.5 rounded text-label-md transition-colors ${
                      pkgStyle.id === style.id
                        ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                        : 'border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-title-md text-light-on-surface">
                  3. Pick Dry Fruits for Your Compartments
                </h3>
                <span className="text-body-sm text-light-secondary font-medium">
                  Next: Slot {(nextSlot % compartments) + 1}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {BOX_BUILDER_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickNut(item)}
                    className="flex items-center gap-2 p-2 rounded border border-light-outline-variant hover:border-light-primary bg-light-surface-container-low text-left transition-colors"
                  >
                    <img src={item.image} alt="" className="w-9 h-9 rounded object-cover shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-label-md text-light-on-surface truncate">
                        {item.short}
                      </span>
                      <span className="block text-body-sm text-light-primary tabular-nums">
                        ₹{item.price250}/250g
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md text-light-on-surface">
                4. Personalised Greeting Card Message (Optional)
              </span>
              <input
                type="text"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Wishing you health, joy, and warm celebrations!"
                className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>

          {/* Live Box Preview */}
          <div className="lg:col-span-5 bg-light-surface-container border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-label-sm text-light-secondary uppercase">Live Box Preview</span>
                <h3 className="font-headline text-headline-md text-light-on-surface leading-tight">
                  {pkgStyle.fullName} · {compartments} Slots
                </h3>
              </div>
              <Icon name="inventory_2" className="text-headline-md text-light-secondary shrink-0" />
            </div>

            <div className="bg-light-tertiary-container p-4 rounded-md border-2 border-gold-accent/60 grid grid-cols-2 gap-3">
              {activeSlots.map((slot, idx) => {
                const isNext = idx === nextSlot % compartments;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNextSlot(idx)}
                    className={`bg-light-surface-container-lowest rounded p-2.5 flex items-center gap-2.5 text-left border transition-all ${
                      isNext
                        ? 'border-gold-accent ring-1 ring-gold-accent'
                        : 'border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <img src={slot.image} alt="" className="w-10 h-10 rounded object-cover shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-label-sm text-light-secondary">Slot {idx + 1}</span>
                      <span className="block text-label-md text-light-on-surface truncate">
                        {slot.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-light-surface-container-lowest rounded p-4 border border-light-outline-variant flex flex-col gap-2">
              <div className="flex justify-between text-body-sm text-light-on-surface-variant">
                <span>Selected Assortment</span>
                <span className="tabular-nums">{formatINR(boxItemsTotal)}</span>
              </div>
              <div className="flex justify-between text-body-sm text-light-on-surface-variant">
                <span>Artisan Keepsake Box &amp; Card</span>
                <span className="tabular-nums">{formatINR(boxBasePrice)}</span>
              </div>
              <div className="flex justify-between text-title-lg text-light-primary font-semibold pt-2 border-t border-light-outline-variant">
                <span>Live Box Total</span>
                <span className="tabular-nums">{formatINR(boxTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddCustomBox}
              className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary py-3.5 px-6 rounded font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <Icon name="shopping_bag" className="text-title-md" />
              <span>Add Customised Box to Cart</span>
            </button>
          </div>
        </div>
      </section>

      {/* I. PREMIUM GIFT HAMPERS */}
      <section
        id="hampers"
        className="py-12 lg:py-section bg-light-surface-container-low border-y border-light-outline-variant"
      >
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-label-sm text-light-secondary uppercase tracking-widest">
                Curated For Every Occasion
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
                Premium Gift Hampers
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {['Diwali', 'Weddings', 'Corporate', 'Birthdays & Rakhi', 'Return Gifts'].map((occ) => (
                <span
                  key={occ}
                  className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-label-md"
                >
                  {occ}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {HAMPERS.map((h) => (
              <article
                key={h.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col justify-between hover:border-light-primary transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-light-surface-container">
                    <img src={h.image} alt={h.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter" />
                  </div>
                  <div className="p-5 flex flex-col gap-2">
                    <span className="text-label-sm text-light-secondary uppercase">{h.tag}</span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">{h.name}</h3>
                    <p className="text-body-md text-light-on-surface-variant">{h.description}</p>
                  </div>
                </div>
                <div className="p-5 pt-0 flex items-center justify-between gap-3">
                  <span className="text-title-lg text-light-primary font-semibold tabular-nums">
                    {formatINR(h.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        key: h.id,
                        name: h.name,
                        weight: h.weight,
                        price: h.price,
                        image: h.image,
                      })
                    }
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* J. CUSTOMER REVIEWS */}
      <section className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-label-sm text-light-secondary uppercase tracking-widest">
              4.9 / 5 Average Across 12,400+ Orders
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
              Stories From Our Community
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setReviewModalProduct({ open: true, product: PRODUCTS[0] })}
            className="px-5 py-2.5 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors self-start sm:self-auto"
          >
            Write a Review
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((rev) => (
            <article
              key={rev.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex text-gold-accent" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Icon key={idx} name="star" filled className="text-title-md" />
                    ))}
                  </div>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success text-on-success text-label-sm">
                      Verified Buyer
                    </span>
                  )}
                </div>
                <p className="text-body-md text-light-on-surface">“{rev.text}”</p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-light-outline-variant">
                <img src={rev.productImage} alt="" className="w-10 h-10 rounded object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="text-title-sm text-light-on-surface truncate">
                    {rev.author} · {rev.city}
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant truncate">
                    Purchased: {rev.productLabel}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* K. SUBSCRIPTION AND REPEAT ORDERS */}
      <section className="py-12 lg:py-section bg-light-primary text-light-on-primary">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="text-label-sm text-gold-accent uppercase tracking-widest">
              Auto-Harvest Wellness Club
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-primary">
              Never Run Out of Fresh Morning Nutrition
            </h2>
            <p className="text-body-lg text-light-on-primary-container max-w-prose">
              Subscribe to weekly, monthly, or custom delivery intervals. Enjoy flat{' '}
              <strong>15% extra savings</strong>, pause or skip anytime with one click, and repeat
              past orders in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {SUB_FREQUENCIES.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSubFreq(opt.label)}
                  className={`px-4 py-2 rounded-full text-label-md transition-colors ${
                    subFreq === opt.label
                      ? 'bg-gold-accent text-light-primary font-semibold'
                      : 'border border-light-on-primary/30 text-light-on-primary hover:border-gold-accent'
                  }`}
                >
                  {opt.chip}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-light-primary-container border border-gold-accent/40 rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-title-md text-light-on-primary">Selected Plan</span>
              <span className="px-2.5 py-0.5 rounded bg-gold-accent text-light-primary text-label-sm font-semibold">
                {subFreq}
              </span>
            </div>
            <p className="text-body-sm text-light-on-primary-container">
              Includes Daily Family Wellness Pack (500g Mamra Almonds + 500g Walnuts + 250g Pistachios). Pause, swap, or cancel anytime.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => addSubscriptionPlan(subFreq)}
                className="flex-1 min-w-[160px] bg-gold-accent text-light-primary font-semibold py-3 px-5 rounded text-label-lg hover:bg-light-secondary-container transition-colors"
              >
                Start Subscription
              </button>
              <button
                type="button"
                onClick={() =>
                  addToCart(
                    {
                      key: 'repeat-wellness-pack',
                      name: 'Daily Family Wellness Pack (Repeat)',
                      price: 1499,
                      image: '/images/hero-brass-bowls.png',
                    },
                    1,
                    true
                  )
                }
                className="px-4 py-3 rounded border border-light-on-primary/40 text-light-on-primary text-label-md hover:border-gold-accent transition-colors"
              >
                Repeat Last
              </button>
            </div>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
