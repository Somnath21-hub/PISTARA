import React from 'react';
import Icon from '../../Icon';
import SectionHeading from '../../SectionHeading';

export default function ReviewsSection({ reviews, onWriteReview }) {
  return (
    <section className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
      <SectionHeading
        eyebrow="4.9 / 5 Average Across 12,400+ Orders"
        title="Stories From Our Community"
        action={
          <button
            type="button"
            onClick={onWriteReview}
            className="px-5 py-2.5 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors self-start sm:self-auto"
          >
            Write a Review
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.slice(0, 3).map((rev) => (
          <article
            key={rev.id}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 hover:shadow-sm transition-shadow duration-state-change"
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
              <img
                src={rev.productImage}
                alt=""
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                className="w-10 h-10 rounded object-cover shrink-0"
              />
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
  );
}
