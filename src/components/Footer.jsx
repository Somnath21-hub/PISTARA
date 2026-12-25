import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import Icon from './Icon';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmail('');
    showToast('Welcome! Use FIRST150 for ₹150 off your first order.');
  };

  return (
    <footer className="bg-light-surface-container-high border-t border-light-outline-variant pt-12 pb-8 px-4 lg:px-8">
      <div className="max-w-[1280px] mx-auto">
        {/* Newsletter Strip */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 lg:p-8 mb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Join the Pistara Table
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Get ₹150 off your first order, seasonal harvest alerts, and early Diwali hamper access.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="lg:col-span-6 flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              autoComplete="email"
              aria-label="Email address for newsletter"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded bg-light-surface border border-light-outline-variant px-4 py-3 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              className="bg-light-primary text-light-on-primary px-6 py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
            >
              Subscribe &amp; Claim ₹150
            </button>
          </form>
        </div>

        {/* Footer Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-light-outline-variant">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
            <Link to="/" className="inline-flex items-center gap-3 self-start">
              <BrandLogo variant="full" className="w-16 h-16" />
              <span className="font-headline text-headline-sm text-light-primary leading-none">Pistara</span>
            </Link>
            <p className="text-body-sm text-light-on-surface-variant">
              Heirloom Indian dry fruits, roasted nuts, seeds, and handcrafted festive hampers sourced direct from orchards.
            </p>
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-label-md text-light-primary font-semibold mt-1 hover:underline"
            >
              <Icon name="chat" className="text-title-md" />
              WhatsApp: +91 98765 43210
            </a>
          </div>

          <div>
            <h3 className="text-title-sm text-light-on-surface mb-3 font-semibold">Shop &amp; Gifting</h3>
            <ul className="flex flex-col gap-2 text-body-sm text-light-on-surface-variant">
              <li><Link to="/shop" className="hover:text-light-primary transition-colors">Shop All</Link></li>
              <li><Link to="/#hampers" className="hover:text-light-primary transition-colors">Corporate Gifting</Link></li>
              <li><Link to="/build-box" className="hover:text-light-primary transition-colors">Build Your Own Box</Link></li>
              <li><Link to="/#offers" className="hover:text-light-primary transition-colors">Exclusive Coupons</Link></li>
              <li><Link to="/track-order" className="hover:text-light-primary transition-colors">Track Order</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-title-sm text-light-on-surface mb-3 font-semibold">Customer Care</h3>
            <ul className="flex flex-col gap-2 text-body-sm text-light-on-surface-variant">
              <li><Link to="/account" className="hover:text-light-primary transition-colors">My Account</Link></li>
              <li><Link to="/#why-us" className="hover:text-light-primary transition-colors">About Us</Link></li>
              <li><Link to="/admin" className="hover:text-light-primary transition-colors">Merchant Console</Link></li>
              <li><button type="button" onClick={() => showToast('Email us anytime at care@pistara.in')} className="hover:text-light-primary transition-colors text-left">Customer Support</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-title-sm text-light-on-surface mb-3 font-semibold">Policies</h3>
            <ul className="flex flex-col gap-2 text-body-sm text-light-on-surface-variant">
              <li><button type="button" onClick={() => showToast('Free Pan-India shipping on orders above ₹999.')} className="hover:text-light-primary transition-colors text-left">Shipping Policy</button></li>
              <li><button type="button" onClick={() => showToast('Easy 7-day freshness replacement guarantee.')} className="hover:text-light-primary transition-colors text-left">Return &amp; Refund Policy</button></li>
              <li><button type="button" onClick={() => showToast('Your data is 256-bit encrypted & never sold.')} className="hover:text-light-primary transition-colors text-left">Privacy Policy</button></li>
              <li><button type="button" onClick={() => showToast('All prices are inclusive of applicable GST.')} className="hover:text-light-primary transition-colors text-left">Terms &amp; Conditions</button></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-body-sm text-light-on-surface-variant text-center sm:text-left">
          <span>© 2026 Pistara Foods Pvt. Ltd. · All Rights Reserved.</span>
          <span>Cashfree Verified Payments: UPI · Cards · NetBanking · COD</span>
        </div>
      </div>
    </footer>
  );
}
