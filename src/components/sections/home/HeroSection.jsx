import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../Icon';
import { HERO_SLIDES } from '../../../data/catalog';

export default function HeroSection() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);

  useEffect(() => {
    if (sliderPaused) return;
    const id = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(id);
  }, [sliderPaused]);

  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <section
      aria-label="Promotional Highlights"
      className="relative bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden"
      onMouseEnter={() => setSliderPaused(true)}
      onMouseLeave={() => setSliderPaused(false)}
    >
      <div className="relative max-w-[1280px] mx-auto">
        <div className="min-h-[460px] lg:min-h-[540px] flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 lg:px-8 py-8 lg:py-12 w-full">
            <div className="lg:col-span-5 flex flex-col items-start gap-5 z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-md">
                <Icon name={activeSlide.badgeIcon} className="text-body-md" />
                {activeSlide.badge}
              </span>

              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                {activeSlide.titleStart}
                <em className={`italic ${activeSlide.titleEmClass}`}>{activeSlide.titleEm}</em>
              </h1>

              <p className="text-body-lg text-light-on-surface-variant max-w-prose">
                {activeSlide.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={activeSlide.primaryCta.to}
                  className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded font-body text-label-lg transition-colors duration-state-change ${
                    activeSlide.primaryCta.variant === 'secondary'
                      ? 'bg-light-secondary text-light-on-secondary hover:bg-light-tertiary'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  <span>{activeSlide.primaryCta.label}</span>
                  <Icon name="arrow_forward" className="text-title-md" />
                </Link>
                {activeSlide.secondaryCta && (
                  <Link
                    to={activeSlide.secondaryCta.to}
                    className="inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest text-light-primary border border-light-primary px-6 py-3.5 rounded font-body text-label-lg hover:bg-light-surface-container transition-colors duration-state-change"
                  >
                    <span>{activeSlide.secondaryCta.label}</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 relative">
              <div className="rounded-lg overflow-hidden border border-light-outline-variant shadow-md aspect-[16/9] bg-light-surface-container">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  width={1280}
                  height={714}
                  loading="eager"
                  decoding={slideIdx === 0 ? 'sync' : 'async'}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
              </div>
              {activeSlide.floatingBadge && (
                <div className="hidden sm:flex absolute -bottom-4 left-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-4 py-2.5 shadow-md items-center gap-2.5">
                  <Icon name="verified" className="text-light-secondary text-title-lg" />
                  <span className="text-body-sm font-medium text-light-on-surface">{activeSlide.floatingBadge}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="px-4 lg:px-8 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-2" role="group" aria-label="Choose hero slide">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-current={i === slideIdx ? 'true' : undefined}
                aria-label={`Slide ${i + 1} of ${HERO_SLIDES.length}`}
                onClick={() => setSlideIdx(i)}
                className={`h-2 rounded-full transition-all duration-state-change ${
                  i === slideIdx
                    ? 'w-8 bg-light-primary'
                    : 'w-2.5 bg-light-outline-variant hover:bg-light-outline'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary text-light-on-surface transition-colors"
            >
              <Icon name="arrow_back" className="text-title-md" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary text-light-on-surface transition-colors"
            >
              <Icon name="arrow_forward" className="text-title-md" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
