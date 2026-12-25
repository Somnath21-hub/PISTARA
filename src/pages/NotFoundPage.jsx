import React from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import Icon from '../components/Icon';

export default function NotFoundPage() {
  return (
    <StoreLayout>
      <SEOHead
        title="Page Not Found | Pistara"
        description="The page you are looking for could not be found."
        robots="noindex, nofollow"
      />

      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-16 lg:py-24 text-center">
        <div className="max-w-lg mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 lg:p-10">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center mx-auto mb-4 text-light-secondary">
            <Icon name="explore_off" className="text-headline-md" />
          </div>
          <span className="text-label-sm text-light-secondary uppercase tracking-widest font-semibold">
            404 · Harvest Not Found
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface mt-2">
            This Page Isn&apos;t in Our Pantry
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-2">
            The link may be broken or the page may have moved. Explore our fresh dry fruits or build your own gift box below.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="bg-light-primary text-light-on-primary px-5 py-2.5 rounded text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Back to Home
            </Link>
            <Link
              to="/shop"
              className="border border-light-outline-variant bg-light-surface px-5 py-2.5 rounded text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
            >
              Shop All
            </Link>
            <Link
              to="/contact"
              className="border border-light-outline-variant bg-light-surface px-5 py-2.5 rounded text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
