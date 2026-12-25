import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import StoreLayout from './StoreLayout';
import SEOHead from './SEOHead';
import Breadcrumb from './Breadcrumb';
import Icon from './Icon';

const POLICY_LINKS = [
  { to: '/privacy-policy', label: 'Privacy Policy', icon: 'shield' },
  { to: '/terms', label: 'Terms & Conditions', icon: 'gavel' },
  { to: '/shipping-policy', label: 'Shipping & Delivery', icon: 'local_shipping' },
  { to: '/refund-policy', label: 'Returns & Refunds', icon: 'assignment_return' },
];

/**
 * Shared layout for storefront legal and policy pages.
 */
export default function PolicyPageLayout({
  title,
  seoTitle,
  description,
  path,
  eyebrow = 'Pistara Policies',
  lastUpdated = 'December 25, 2026',
  summary,
  sections = [],
}) {
  const { pathname } = useLocation();

  return (
    <StoreLayout>
      <SEOHead title={seoTitle || `${title} | Pistara`} description={description} path={path} />

      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[{ label: 'Home', to: '/' }, { label: title }]}
          className="mb-6"
        />

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-10 mb-8">
          <span className="text-label-sm text-light-secondary uppercase tracking-widest font-semibold">
            {eyebrow}
          </span>
          <h1 className="font-headline text-display-sm lg:text-display-md text-light-on-surface mt-2">
            {title}
          </h1>
          {summary && (
            <p className="text-body-lg text-light-on-surface-variant mt-3 max-w-3xl">
              {summary}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-label-md text-light-on-surface-variant bg-light-surface-container-low px-3 py-1.5 rounded-full border border-light-outline-variant">
              <Icon name="schedule" className="text-title-sm text-light-primary" />
              <span>Last updated: {lastUpdated}</span>
            </div>
            {sections.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {sections.map((section, idx) => (
                  <a
                    key={section.id || section.heading}
                    href={`#${section.id}`}
                    className="text-label-sm px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"
                  >
                    {idx + 1}. {section.heading}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <h2 className="text-title-sm font-semibold text-light-on-surface mb-3">
                All Policies
              </h2>
              <nav aria-label="Policy navigation" className="flex flex-col gap-1.5">
                {POLICY_LINKS.map((item) => {
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-body-sm font-medium transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                      }`}
                    >
                      <Icon name={item.icon} className="text-title-md" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-5">
              <h2 className="text-title-sm font-semibold text-light-on-surface mb-1.5">
                Need clarification?
              </h2>
              <p className="text-body-sm text-light-on-surface-variant mb-4">
                Reach our customer care team for order-specific questions or GST invoices.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-label-lg text-light-primary font-semibold hover:underline"
              >
                <Icon name="support_agent" className="text-title-md" />
                Contact Support
              </Link>
            </div>
          </aside>

          {/* Policy Content */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {sections.map((section, idx) => (
              <article
                key={section.id || section.heading}
                id={section.id}
                className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8"
              >
                <h2 className="font-headline text-headline-sm text-light-on-surface mb-3">
                  {idx + 1}. {section.heading}
                </h2>
                <div className="space-y-3 text-body-md text-light-on-surface-variant leading-relaxed">
                  {section.paragraphs?.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc pl-5 space-y-2 pt-1">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
