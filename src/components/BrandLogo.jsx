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
  const src = variant === 'full' ? '/images/pistara-logo.webp' : '/images/pistara-mark.webp';
  const width = variant === 'full' ? 256 : 160;
  const height = variant === 'full' ? 249 : 160;

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      decoding="async"
      className={`object-cover shrink-0 ${
        variant === 'full'
          ? 'rounded-md border border-gold-accent/40 shadow-sm'
          : 'rounded-full border border-gold-accent/45'
      } ${className}`}
    />
  );
}
