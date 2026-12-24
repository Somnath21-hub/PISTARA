import React from 'react';

/**
 * Pistara brand logo component.
 * - variant="mark": Crisp centered P + lotus emblem inside a circular badge
 * - variant="full": Complete square logo lockup with "Pistara" wordmark
 */
export default function BrandLogo({
  variant = 'mark',
  className = 'w-10 h-10',
  alt = 'Pistara',
}) {
  const src = variant === 'full' ? '/images/pistara-logo.jpg' : '/images/pistara-mark.png';

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover shrink-0 ${
        variant === 'full'
          ? 'rounded-md border border-gold-accent/40 shadow-sm'
          : 'rounded-full border border-gold-accent/45'
      } ${className}`}
    />
  );
}
