import React from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from '../../SectionHeading';
import { HAMPERS, formatINR } from '../../../data/catalog';

const OCCASIONS = ['Diwali', 'Weddings', 'Corporate', 'Birthdays & Rakhi', 'Return Gifts'];

export default function HampersSection({ onAddToCart }) {
  return (
    <section
      id="hampers"
      className="py-12 lg:py-section bg-light-surface-container-low border-y border-light-outline-variant"
    >
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <SectionHeading
          eyebrow="Curated For Every Occasion"
          title="Premium Gift Hampers"
          breakpoint="lg"
          action={
            <div className="flex flex-wrap items-center gap-2">
              {OCCASIONS.map((occ) => (
                <span
                  key={occ}
                  className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-label-md"
                >
                  {occ}
                </span>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {HAMPERS.map((h) => (
            <article
              key={h.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col justify-between hover:border-light-primary hover:shadow-md transition-all duration-state-change"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-light-surface-container">
                  <img
                    src={h.image}
                    alt={h.name}
                    width={960}
                    height={717}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter"
                  />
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
                    onAddToCart({
                      key: h.id,
                      name: h.name,
                      weight: h.weight,
                      price: h.price,
                      image: h.image,
                    })
                  }
                  className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container active:scale-[0.98] transition-all"
                >
                  Add to Cart
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
          <div>
            <p className="text-title-sm font-semibold text-light-on-surface">
              Ordering 25+ hampers for Diwali, corporate events, or weddings?
            </p>
            <p className="text-body-sm text-light-on-surface-variant">
              Get custom logo sleeves, volume pricing, and multi-address pan-India dispatch.
            </p>
          </div>
          <Link
            to="/corporate-gifting"
            className="px-5 py-2.5 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors whitespace-nowrap"
          >
            Request Corporate Quote →
          </Link>
        </div>
      </div>
    </section>
  );
}
