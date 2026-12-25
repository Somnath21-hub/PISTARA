import React, { useState } from 'react';

const SUB_FREQUENCIES = [
  { label: 'Monthly (Save 15%)', chip: 'Monthly · Save 15%' },
  { label: 'Bi-Weekly (Save 12%)', chip: 'Bi-Weekly · Save 12%' },
  { label: 'Weekly (Save 10%)', chip: 'Weekly · Save 10%' },
];

export default function SubscriptionSection({ onStartSubscription, onRepeatLast }) {
  const [subFreq, setSubFreq] = useState(SUB_FREQUENCIES[0].label);

  return (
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
                aria-pressed={subFreq === opt.label}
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
              onClick={() => onStartSubscription(subFreq)}
              className="flex-1 min-w-[160px] bg-gold-accent text-light-primary font-semibold py-3 px-5 rounded text-label-lg hover:bg-light-secondary-container transition-colors"
            >
              Start Subscription
            </button>
            <button
              type="button"
              onClick={() =>
                onRepeatLast(
                  {
                    key: 'repeat-wellness-pack',
                    name: 'Daily Family Wellness Pack (Repeat)',
                    price: 1499,
                    image: '/images/hero-brass-bowls.webp',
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
  );
}
