import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import Icon from '../components/Icon';
import { useStore } from '../context/StoreContext';

const FAQS = [
  {
    q: 'How long do Pistara dry fruits stay fresh?',
    a: 'Unopened nitrogen-flushed jars stay fresh for 9 months. Once opened, store in an airtight jar in a cool, dry place (or refrigerate walnuts and almonds in humid weather).',
  },
  {
    q: 'Do you offer free shipping across India?',
    a: 'Yes! Orders of ₹999 or above qualify for free pan-India shipping. Orders below ₹999 carry a flat ₹79 shipping fee.',
  },
  {
    q: 'Can I get a GST invoice for my order?',
    a: 'Yes, all prices include applicable GST. For corporate orders requiring a B2B GSTIN invoice, mention your GSTIN during checkout or on our Corporate Gifting form.',
  },
  {
    q: 'What if a jar arrives damaged or unsealed?',
    a: 'You are covered by our 7-Day Freshness Guarantee. Share your Order ID and a quick photo on WhatsApp or care@pistara.in for an immediate replacement or refund.',
  },
];

export default function ContactPage() {
  const { showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', orderId: '', message: '' });
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast('Please complete your name, email, and message.');
      return;
    }
    setSent(true);
    showToast('Message sent! Our support team will reply within 24 hours.');
  };

  return (
    <StoreLayout>
      <SEOHead
        title="Contact Us & FAQs | Pistara Dry Fruits"
        description="Get in touch with Pistara customer support via email, WhatsApp, or our contact form. Read frequently asked questions on freshness, shipping, and orders."
        path="/contact"
      />

      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 lg:py-12">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Contact & FAQs' }]} className="mb-6" />

        <div className="mb-8">
          <span className="text-label-sm text-light-secondary uppercase tracking-widest font-semibold">
            Customer Care
          </span>
          <h1 className="font-headline text-display-sm lg:text-display-md text-light-on-surface mt-1">
            We&apos;re Here to Help
          </h1>
          <p className="text-body-lg text-light-on-surface-variant mt-2 max-w-2xl">
            Questions about an order, freshness guarantee, or gifting customization? Reach us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Contact Channels */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-start gap-4">
              <Icon name="mail" className="text-headline-sm text-light-primary shrink-0 mt-0.5" />
              <div>
                <h2 className="text-title-md font-semibold text-light-on-surface">Email Support</h2>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  care@pistara.in · Replies within 24 hours
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-start gap-4">
              <Icon name="chat" className="text-headline-sm text-light-primary shrink-0 mt-0.5" />
              <div>
                <h2 className="text-title-md font-semibold text-light-on-surface">WhatsApp Desk</h2>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  +91 98765 43210 · Mon–Sat, 9:30 AM – 7:00 PM IST
                </p>
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-label-md text-light-primary font-semibold mt-2 hover:underline"
                >
                  Open WhatsApp Chat
                  <Icon name="open_in_new" className="text-title-sm" />
                </a>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-start gap-4">
              <Icon name="warehouse" className="text-headline-sm text-light-primary shrink-0 mt-0.5" />
              <div>
                <h2 className="text-title-md font-semibold text-light-on-surface">Fulfillment &amp; HQ</h2>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  Pistara Foods Pvt. Ltd., Lower Parel, Mumbai – 400013, Maharashtra
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-5">
              <h2 className="text-title-sm font-semibold text-light-on-surface mb-3">Quick Links</h2>
              <div className="flex flex-wrap gap-2">
                <Link to="/shipping-policy" className="px-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant text-label-sm hover:border-light-primary transition-colors">
                  Shipping Policy
                </Link>
                <Link to="/refund-policy" className="px-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant text-label-sm hover:border-light-primary transition-colors">
                  7-Day Freshness Guarantee
                </Link>
                <Link to="/corporate-gifting" className="px-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant text-label-sm hover:border-light-primary transition-colors">
                  Bulk Gifting
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8">
            <h2 className="font-headline text-headline-sm text-light-on-surface mb-4">
              Send Us a Message
            </h2>

            {sent ? (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-light-primary">
                  <Icon name="check_circle" className="text-headline-sm" />
                  <span className="text-title-md font-semibold text-light-on-surface">Message Received</span>
                </div>
                <p className="text-body-sm text-light-on-surface-variant">
                  Thanks {form.name}, we&apos;ll get back to you at {form.email} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', orderId: '', message: '' });
                  }}
                  className="text-label-lg text-light-primary font-semibold hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="contact-name">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Aarav Verma"
                      className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="contact-email">
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="contact-order">
                    Order ID (optional)
                  </label>
                  <input
                    id="contact-order"
                    type="text"
                    value={form.orderId}
                    onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                    placeholder="e.g. PST-1048"
                    className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div>
                  <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="contact-msg">
                    How can we help? *
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your order or question..."
                    className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-light-primary text-light-on-primary px-6 py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-6">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-xl overflow-hidden">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="bg-light-surface-container-lowest">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-light-surface-container-low transition-colors"
                  >
                    <span className="text-title-sm font-semibold text-light-on-surface">{item.q}</span>
                    <Icon
                      name="expand_more"
                      className={`text-title-lg text-light-primary shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-body-sm text-light-on-surface-variant leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
