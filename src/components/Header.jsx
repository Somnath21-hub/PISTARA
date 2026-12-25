import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, formatINR } from '../data/catalog';
import Icon from './Icon';
import BrandLogo from './BrandLogo';

const POPULAR_CHIPS = ['Mamra Almonds', 'W180 Cashews', 'Pistachios', 'Medjool Dates'];

export default function Header() {
  const {
    cartSummary,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    addRecentSearch,
  } = useStore();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const megaRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileCloseRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileOpen && !megaOpen && !searchOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setMegaOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (mobileOpen) {
      const prevFocus = document.activeElement;
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      mobileCloseRef.current?.focus();
      return () => {
        document.body.style.overflow = prev;
        window.removeEventListener('keydown', onKeyDown);
        if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
      };
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, megaOpen, searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchVal.trim();
    if (q) addRecentSearch(q);
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const handleChipClick = (chip) => {
    setSearchVal(chip);
    addRecentSearch(chip);
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(chip)}`);
  };

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap transition-colors duration-state-change ${
      isActive ? 'text-light-primary font-semibold' : 'hover:text-light-primary'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-20 flex items-center justify-between gap-2 lg:gap-4 min-w-0">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full border border-light-outline-variant text-light-on-surface hover:border-light-primary"
          >
            <Icon name="menu" />
          </button>

          {/* Brand Crest & Wordmark */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group min-w-0">
            <BrandLogo variant="mark" className="w-9 h-9 sm:w-11 sm:h-11" />
            <span className="font-headline text-title-lg sm:text-headline-sm text-light-primary leading-none tracking-tight whitespace-nowrap">
              Pistara
            </span>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-label-md xl:text-label-lg text-light-on-surface min-w-0"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop All
            </NavLink>

            {/* Mega Menu Trigger */}
            <div className="relative" ref={megaRef}>
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                aria-expanded={megaOpen}
                className="inline-flex items-center gap-0.5 hover:text-light-primary transition-colors duration-state-change whitespace-nowrap py-2"
              >
                <span>Dry Fruits</span>
                <Icon
                  name="expand_more"
                  className={`text-title-sm transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {megaOpen && (
                <div className="absolute left-0 top-full w-[700px] bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-6 grid grid-cols-3 gap-6 z-50 mt-1">
                  <div className="flex flex-col gap-3">
                    <h4 className="font-headline text-headline-sm text-light-primary border-b border-light-outline-variant pb-2">
                      By Harvest
                    </h4>
                    <ul className="flex flex-col gap-2 text-body-md text-light-on-surface-variant">
                      <li>
                        <Link to="/shop?cat=almonds" onClick={() => setMegaOpen(false)} className="hover:text-light-primary">
                          Kashmiri Mamra Almonds
                        </Link>
                      </li>
                      <li>
                        <Link to="/shop?cat=cashews" onClick={() => setMegaOpen(false)} className="hover:text-light-primary">
                          W180 Goan Cashews
                        </Link>
                      </li>
                      <li>
                        <Link to="/shop?cat=pistachios" onClick={() => setMegaOpen(false)} className="hover:text-light-primary">
                          Iranian Green Pistachios
                        </Link>
                      </li>
                      <li>
                        <Link to="/shop?cat=pistachios" onClick={() => setMegaOpen(false)} className="hover:text-light-primary">
                          Snow-Fed Walnuts
                        </Link>
                      </li>
                      <li>
                        <Link to="/shop?cat=dried" onClick={() => setMegaOpen(false)} className="hover:text-light-primary">
                          Medjool Dates &amp; Figs
                        </Link>
                      </li>
                      <li>
                        <Link to="/shop?cat=snacks" onClick={() => setMegaOpen(false)} className="hover:text-light-primary">
                          Seeds &amp; Trail Mixes
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-col gap-3">
                    <h4 className="font-headline text-headline-sm text-light-primary border-b border-light-outline-variant pb-2">
                      Popular Packs
                    </h4>
                    <div className="flex flex-col gap-2.5">
                      {PRODUCTS.slice(0, 2).map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="flex items-center gap-3 p-2 rounded hover:bg-light-surface-container-low"
                        >
                          <img src={p.image} alt={p.name} width={48} height={48} loading="lazy" decoding="async" className="w-12 h-12 rounded object-cover" />
                          <div className="min-w-0">
                            <p className="text-title-sm text-light-on-surface truncate">{p.name}</p>
                            <p className="text-body-sm text-light-primary tabular-nums">
                              {formatINR(p.prices['250g'][0])} · 250g
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="bg-light-surface-container rounded p-4 flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-label-sm text-light-secondary uppercase">Festive Exclusive</span>
                      <h5 className="font-headline text-headline-sm text-light-on-surface mt-1 leading-snug">
                        Royal Diwali Brass Hamper
                      </h5>
                      <p className="text-body-sm text-light-on-surface-variant mt-1">
                        Save 20% on pre-booked corporate &amp; family boxes.
                      </p>
                    </div>
                    <img
                      src="/images/hamper-royal.webp"
                      alt="Royal Hamper"
                      width={960}
                      height={717}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-24 object-cover rounded-sm"
                    />
                    <Link
                      to="/#hampers"
                      onClick={() => setMegaOpen(false)}
                      className="text-label-md text-light-primary font-semibold inline-flex items-center gap-1 hover:underline"
                    >
                      Explore Hampers <Icon name="arrow_forward" className="text-body-md" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/shop?cat=snacks" className="hover:text-light-primary transition-colors duration-state-change whitespace-nowrap">
              Snacks
            </Link>
            <Link to="/#hampers" className="hover:text-light-primary transition-colors duration-state-change whitespace-nowrap">
              Hampers
            </Link>
            <NavLink
              to="/build-box"
              className={({ isActive }) =>
                `whitespace-nowrap transition-colors duration-state-change font-semibold ${
                  isActive ? 'text-light-primary underline underline-offset-4' : 'text-light-secondary hover:text-light-tertiary'
                }`
              }
            >
              Build Box
            </NavLink>
            <NavLink to="/admin" className={({ isActive }) => `hidden xl:inline whitespace-nowrap transition-colors ${isActive ? 'text-light-primary font-semibold' : 'hover:text-light-primary'}`}>
              Admin
            </NavLink>
            <Link to="/#why-us" className="hidden xl:inline hover:text-light-primary transition-colors duration-state-change whitespace-nowrap">
              About Us
            </Link>
          </nav>

          {/* Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change"
            >
              <Icon name="search" className="text-title-lg" />
            </button>
            <Link
              to="/account"
              aria-label="Account and Login"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change"
            >
              <Icon name="person" className="text-title-lg" />
            </Link>
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change"
            >
              <Icon name="favorite" className="text-title-lg" />
              <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open shopping cart (${cartSummary.itemCount} items)`}
              className="relative inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
            >
              <Icon name="shopping_bag" className="text-title-md" />
              <span className="hidden sm:inline text-label-md">Cart</span>
              <span aria-hidden="true" className="min-w-5 h-5 px-1 rounded-full bg-gold-accent text-light-primary font-semibold text-label-sm flex items-center justify-center tabular-nums">
                {cartSummary.itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low px-4 lg:px-8 py-4">
            <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex flex-col gap-3">
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1 flex items-center">
                  <Icon
                    name="search"
                    className="absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchVal}
                    onChange={(e) => setSearchVal(e.target.value)}
                    aria-label="Search products"
                    placeholder="Search Kashmiri Mamra almonds, saffron cashews, dates..."
                    className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant pl-11 pr-10 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search"
                    className="absolute right-3 text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    <Icon name="close" className="text-title-md" />
                  </button>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container shrink-0"
                >
                  Search
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-body-sm text-light-on-surface-variant">
                <span>Popular:</span>
                {POPULAR_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleChipClick(chip)}
                    className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary text-light-on-surface transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-80 max-w-[85vw] bg-light-surface h-full p-6 flex flex-col justify-between gap-6 shadow-2xl overflow-y-auto">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                <div className="flex items-center gap-2.5">
                  <BrandLogo variant="mark" className="w-9 h-9" />
                  <span className="font-headline text-headline-sm text-light-primary">Pistara</span>
                </div>
                <button
                  ref={mobileCloseRef}
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center"
                >
                  <Icon name="close" />
                </button>
              </div>
              <nav className="flex flex-col gap-3.5 text-title-md text-light-on-surface">
                <Link to="/" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Home
                </Link>
                <Link to="/shop" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Shop All
                </Link>
                <Link to="/shop?cat=almonds" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Dry Fruits &amp; Nuts
                </Link>
                <Link to="/shop?cat=snacks" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Healthy Snacks
                </Link>
                <Link to="/#hampers" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Gift Hampers
                </Link>
                <Link to="/build-box" onClick={() => setMobileOpen(false)} className="text-light-secondary font-semibold">
                  Build Your Box
                </Link>
                <Link to="/track-order" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Track Order
                </Link>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  My Account
                </Link>
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="hover:text-light-primary">
                  Merchant Console
                </Link>
              </nav>
            </div>
            <div className="pt-4 border-t border-light-outline-variant text-body-sm text-light-on-surface-variant">
              <p className="font-semibold text-light-primary">Need Help?</p>
              <p className="mt-1">WhatsApp: +91 98765 43210</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
