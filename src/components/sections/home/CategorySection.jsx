import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../Icon';
import SectionHeading from '../../SectionHeading';
import { useStore } from '../../../context/StoreContext';

export default function CategorySection() {
  const { categories } = useStore();
  const visibleCategories = categories.filter(
    (cat) => cat.active !== false && cat.showOnHome !== false
  );

  return (
    <section id="categories" className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
      <SectionHeading
        eyebrow="Curated Harvests"
        title="Shop By Category"
        action={
          <Link
            to="/shop"
            className="text-label-lg text-light-primary hover:underline inline-flex items-center gap-1"
          >
            <span>View Full Catalogue</span>
            <Icon name="arrow_forward" className="text-title-sm" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
        {visibleCategories.map((cat) => (
          <Link
            key={cat.id}
            to={cat.filterCat === 'all' ? '/shop' : `/shop?cat=${cat.filterCat}`}
            className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden hover:border-light-primary hover:shadow-md transition-all duration-state-change flex flex-col"
          >
            <div className="aspect-square bg-light-surface-container-low overflow-hidden">
              <img
                src={cat.image}
                alt={cat.name}
                width={800}
                height={800}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"
              />
            </div>
            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-headline text-headline-sm text-light-on-surface leading-tight truncate">
                  {cat.name}
                </h3>
                <p className="text-body-sm text-light-on-surface-variant truncate">{cat.subtitle}</p>
              </div>
              <Icon name="arrow_forward" className="text-light-primary shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}

        {/* 11. Premium Gift Hampers (Spans 2 cols on sm+ for visual rhythm) */}
        <a
          href="#hampers"
          className="col-span-2 group bg-light-primary text-light-on-primary border border-light-primary rounded-md overflow-hidden hover:bg-light-primary-container transition-colors duration-state-change grid grid-cols-1 sm:grid-cols-2"
        >
          <div className="p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="text-label-sm text-gold-accent uppercase tracking-widest">
                Celebrations &amp; Corporate
              </span>
              <h3 className="font-headline text-headline-md text-light-on-primary mt-1">
                Premium Gift Hampers
              </h3>
              <p className="text-body-md text-light-on-primary-container mt-2">
                Handcrafted wooden &amp; brass-accented boxes for Diwali, weddings, and executive gifting.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-label-lg text-gold-accent font-semibold">
              Explore Hampers <Icon name="arrow_forward" className="text-title-sm" />
            </span>
          </div>
          <div className="h-48 sm:h-auto overflow-hidden">
            <img
              src="/images/hamper-royal.webp"
              alt="Premium Dry Fruit Gift Hampers"
              width={960}
              height={717}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"
            />
          </div>
        </a>
      </div>
    </section>
  );
}
