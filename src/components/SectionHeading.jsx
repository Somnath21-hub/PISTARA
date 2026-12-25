import React from 'react';

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  action = null,
  breakpoint = 'sm',
  className = 'mb-8',
}) {
  if (align === 'center') {
    return (
      <div className={`text-center max-w-2xl mx-auto ${className}`}>
        {eyebrow && (
          <span className="text-label-sm text-light-secondary uppercase tracking-widest">
            {eyebrow}
          </span>
        )}
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
          {title}
        </h2>
        {subtitle && (
          <p className="text-body-md text-light-on-surface-variant mt-2">{subtitle}</p>
        )}
      </div>
    );
  }

  const rowClass =
    breakpoint === 'lg'
      ? 'flex flex-col lg:flex-row lg:items-end justify-between gap-4'
      : 'flex flex-col sm:flex-row sm:items-end justify-between gap-4';

  return (
    <div className={`${rowClass} ${className}`}>
      <div>
        {eyebrow && (
          <span className="text-label-sm text-light-secondary uppercase tracking-widest">
            {eyebrow}
          </span>
        )}
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
          {title}
        </h2>
        {subtitle && (
          <p className="text-body-md text-light-on-surface-variant mt-1">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
