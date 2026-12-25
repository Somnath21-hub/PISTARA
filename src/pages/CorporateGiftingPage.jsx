import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import Icon from '../components/Icon';
import { useStore } from '../context/StoreContext';

const TIERS = [
  {
    title: 'Team & Client Appreciation',
    range: '25 – 100 Boxes',
    perks: ['Curated 4-jar or 6-jar brass-accent hampers', 'Complimentary custom message cards', '100% GST tax invoice'],
  },
  {
    title: 'Festive & Diwali Gifting',
    range: '100 – 500 Boxes',
    perks: ['Custom ribbon & sleeve co-branding', 'Volume pricing up to 18% off MRP', 'Multi-address pan-India dispatch'],
  },
  {
    title: 'Enterprise & Weddings',
    range: '500+ Boxes',
    perks: ['Bespoke tin & rigid box finishing', 'Dedicated account manager', 'Scheduled staggered delivery'],
  },
];

export default function CorporateGiftingPage() {
  const { showToast } = useStore();
  const [form, setForm] = useState({
    company: '',
    name: '',
    email: '',
    phone: '',
    quantity: '50-100',
    occasion: 'Corporate / Diwali Gifting',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      showToast('Please fill in your name, email, and phone number.');
      return;
    }
    setSubmitted(true);
    showToast('Bulk gifting inquiry received! Our corporate desk will reach out within 4 hours.');
  };

  return (
    <StoreLayout>
      <SEOHead
        title="Corporate & Bulk Gifting | Pistara Dry Fruits"
        description="Handcrafted dry-fruit hampers, custom co-branding, GST invoicing, and multi-address pan-India delivery for corporate and wedding gifting."
        path="/corporate-gifting"
      />

      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[{ label: 'Home', to: '/' }, { label: 'Corporate Gifting' }]}
          className="mb-6"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-10 mb-10">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-label-sm text-light-secondary uppercase tracking-widest font-semibold">
              Bespoke Hampers &amp; Bulk Orders
            </span>
            <h1 className="font-headline text-display-sm lg:text-display-md text-light-on-surface">
              Memorable Corporate &amp; Festive Gifting
            </h1>
            <p className="text-body-lg text-light-on-surface-variant">
              Elevate client, employee, and wedding gifting with heirloom Kashmiri Mamra almonds,
              W180 cashews, and saffron pistachios—custom branded and delivered across 19,000+ PIN codes.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#bulk-inquiry"
                className="bg-light-primary text-light-on-primary px-6 py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Request Bulk Quote
              </a>
              <Link
                to="/build-box"
                className="border border-light-outline-variant bg-light-surface px-6 py-3 rounded text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
              >
                Preview Box Builder
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/hamper-corporate.webp"
              alt="Pistara corporate dry fruit gift hamper"
              width="640"
              height="480"
              className="w-full h-72 lg:h-80 object-cover rounded-lg border border-light-outline-variant"
            />
          </div>
        </div>

        {/* Gifting Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {TIERS.map((tier, idx) => {
            const featured = idx === 1;
            return (
              <div
                key={tier.title}
                className={`bg-light-surface-container-lowest rounded-xl p-6 flex flex-col gap-4 relative ${
                  featured
                    ? 'border-2 border-light-primary shadow-md'
                    : 'border border-light-outline-variant'
                }`}
              >
                {featured && (
                  <span className="self-start px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary text-label-sm font-semibold">
                    Most Popular
                  </span>
                )}
                <div>
                  <span className="text-label-sm text-light-secondary font-semibold uppercase tracking-wider">
                    {tier.range}
                  </span>
                  <h2 className="font-headline text-headline-sm text-light-on-surface mt-1">
                    {tier.title}
                  </h2>
                </div>
                <ul className="space-y-2 text-body-sm text-light-on-surface-variant">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Icon name="check_circle" className="text-title-md text-light-primary shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Inquiry Form */}
        <div
          id="bulk-inquiry"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-10"
        >
          <div className="max-w-2xl mb-6">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Request a Custom Gifting Proposal
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Share your approximate box count and timeline. Our gifting team responds within 4 business hours.
            </p>
          </div>

          {submitted ? (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Icon name="task_alt" className="text-headline-md text-light-primary shrink-0" />
                <div>
                  <h3 className="text-title-md font-semibold text-light-on-surface">
                    Proposal Request Received
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Thank you, {form.name}. We&apos;ve logged your inquiry for {form.quantity} boxes and will email {form.email} shortly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-label-lg text-light-primary font-semibold hover:underline shrink-0"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-name">
                  Your Name *
                </label>
                <input
                  id="corp-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rohan Mehta"
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-company">
                  Company / Organization
                </label>
                <input
                  id="corp-company"
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Acme FinTech Pvt. Ltd."
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-email">
                  Work Email *
                </label>
                <input
                  id="corp-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="rohan@company.in"
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-phone">
                  Phone / WhatsApp *
                </label>
                <input
                  id="corp-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-qty">
                  Estimated Box Quantity
                </label>
                <select
                  id="corp-qty"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="25-50">25 – 50 Boxes</option>
                  <option value="50-100">50 – 100 Boxes</option>
                  <option value="100-500">100 – 500 Boxes</option>
                  <option value="500+">500+ Boxes</option>
                </select>
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-occasion">
                  Occasion
                </label>
                <input
                  id="corp-occasion"
                  type="text"
                  value={form.occasion}
                  onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="corp-notes">
                  Customization &amp; Delivery Notes
                </label>
                <textarea
                  id="corp-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Preferred dry fruits, logo sleeve requirements, target delivery date..."
                  className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="bg-light-primary text-light-on-primary px-6 py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  Submit Gifting Inquiry
                </button>
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <Icon name="chat" className="text-title-md text-light-primary" />
                  Chat on WhatsApp Desk
                </a>
              </div>
            </form>
          )}
        </div>
      </section>
    </StoreLayout>
  );
}
