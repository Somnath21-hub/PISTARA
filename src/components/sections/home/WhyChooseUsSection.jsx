import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../Icon';
import SectionHeading from '../../SectionHeading';
import { TRUST_PILLARS } from '../../../data/catalog';

export default function WhyChooseUsSection() {
  return (
    <section id="why-us" className="py-12 lg:py-section bg-light-surface-container border-y border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="The Pistara Promise"
          title="Why Families & Corporates Trust Us"
          subtitle="From orchard selection to nitrogen-flushed jars, every batch is graded for size, crunch, and purity."
          className="mb-10"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          {TRUST_PILLARS.map((pillar, i) => (
            <div
              key={pillar.title}
              className={`${
                i === 6 ? 'col-span-2 sm:col-span-1' : ''
              } bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col items-center text-center gap-2`}
            >
              <Icon name={pillar.icon} className="text-headline-md text-light-primary" />
              <h3 className="text-title-sm text-light-on-surface">{pillar.title}</h3>
              <p className="text-body-sm text-light-on-surface-variant">{pillar.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-label-lg text-light-primary font-semibold hover:underline"
          >
            Read Our Full Orchard-to-Table Story
            <Icon name="arrow_forward" className="text-title-sm" />
          </Link>
        </div>
      </div>
    </section>
  );
}
