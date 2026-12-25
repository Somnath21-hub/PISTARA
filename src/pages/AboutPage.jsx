import React from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import SectionHeading from '../components/SectionHeading';
import Icon from '../components/Icon';

const PILLARS = [
  {
    icon: 'agriculture',
    title: 'Single-Origin Orchards',
    text: 'We partner directly with growers in Pampore (Kashmir), Goa, Kabul, and Jordan—skipping multi-tier mandi middlemen.',
  },
  {
    icon: 'ac_unit',
    title: '18°C Cold-Chain Storage',
    text: 'Raw harvests are stored in temperature-controlled rooms and packed in small weekly batches so kernels stay crisp.',
  },
  {
    icon: 'science',
    title: 'Nitrogen-Flushed Freshness',
    text: 'Every jar and pouch is nitrogen-flushed before sealing to preserve natural oils, aroma, and crunch without preservatives.',
  },
  {
    icon: 'verified',
    title: 'Hand-Graded Selection',
    text: 'Only top-tier grades—like W180 whole cashews and oil-rich Mamra almonds—make it into a Pistara jar.',
  },
];

const ORIGINS = [
  { region: 'Pampore & Pulwama, Kashmir', harvest: 'Heirloom Mamra Almonds & Snow-Fed Walnut Halves' },
  { region: 'North Goa Coast', harvest: 'W180 Jumbo Whole Cashews, Slow-Roasted in Small Batches' },
  { region: 'Kandahar & Kabul', harvest: 'Sun-Dried Afghani Anjeer & Black Raisins' },
  { region: 'Jordan Valley', harvest: 'Plump Royal Medjool Dates' },
];

export default function AboutPage() {
  return (
    <StoreLayout>
      <SEOHead
        title="About Us | Pistara Dry Fruits & Heirloom Harvests"
        description="Discover how Pistara sources single-origin Indian dry fruits, nuts, and handcrafted festive hampers directly from partner orchards."
        path="/about"
      />

      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 lg:py-12">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} className="mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-10 mb-12">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-label-sm text-light-secondary uppercase tracking-widest font-semibold">
              Our Story
            </span>
            <h1 className="font-headline text-display-sm lg:text-display-md text-light-on-surface">
              Heirloom Indian Dry Fruits, From Orchard to Table
            </h1>
            <p className="text-body-lg text-light-on-surface-variant leading-relaxed">
              Pistara was founded with a simple observation: most dry fruits sold in retail sit in
              warm warehouses for months, losing their natural oils and crunch before reaching your
              kitchen.
            </p>
            <p className="text-body-md text-light-on-surface-variant leading-relaxed">
              We work directly with generational orchards and small-batch roasters to bring you
              freshly graded, nitrogen-flushed harvests—packed weekly in Mumbai and delivered
              across India.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="bg-light-primary text-light-on-primary px-6 py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Explore the Harvest
              </Link>
              <Link
                to="/build-box"
                className="border border-light-outline-variant bg-light-surface px-6 py-3 rounded text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
              >
                Build a Gift Box
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src="/images/hero-brass-bowls.webp"
              alt="Pistara dry fruits served in traditional brass bowls"
              width="640"
              height="480"
              className="w-full h-72 lg:h-96 object-cover rounded-lg border border-light-outline-variant"
            />
          </div>
        </div>

        {/* Trust Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {[
            { value: '19,000+', label: 'Indian PIN Codes Served' },
            { value: '18°C', label: 'Cold-Chain Storage' },
            { value: 'Weekly', label: 'Small-Batch Packing' },
            { value: '7-Day', label: 'Freshness Guarantee' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 text-center"
            >
              <p className="font-headline text-headline-md text-light-primary">{stat.value}</p>
              <p className="text-body-sm text-light-on-surface-variant mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <SectionHeading
          eyebrow="The Pistara Standard"
          title="Why Our Harvest Tastes Different"
          subtitle="Four non-negotiable practices behind every jar and festive hamper."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {PILLARS.map((item) => (
            <div
              key={item.title}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-3"
            >
              <div className="w-11 h-11 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary">
                <Icon name={item.icon} className="text-headline-sm" />
              </div>
              <h3 className="text-title-md font-semibold text-light-on-surface">{item.title}</h3>
              <p className="text-body-sm text-light-on-surface-variant leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-10">
          {/* Trust Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {[
            { value: '19,000+', label: 'Indian PIN Codes Served' },
            { value: '18°C', label: 'Cold-Chain Storage' },
            { value: 'Weekly', label: 'Small-Batch Packing' },
            { value: '7-Day', label: 'Freshness Guarantee' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 text-center"
            >
              <p className="font-headline text-headline-md text-light-primary">{stat.value}</p>
              <p className="text-body-sm text-light-on-surface-variant mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <SectionHeading
            eyebrow="Traceable Sourcing"
            title="Where We Source From"
            className="mb-6"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ORIGINS.map((origin) => (
              <div
                key={origin.region}
                className="flex items-start gap-3 p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
              >
                <Icon name="location_on" className="text-title-lg text-light-secondary shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-title-sm font-semibold text-light-on-surface">{origin.region}</h3>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">{origin.harvest}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
