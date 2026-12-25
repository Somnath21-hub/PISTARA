import React from 'react';

/**
 * Reusable accessible − / value / + stepper control.
 * Supports two visual sizes: 'sm' (cart/admin) and 'md' (box builder cards).
 */
export default function QuantityStepper({
  value,
  onDecrement,
  onIncrement,
  decrementDisabled = false,
  incrementDisabled = false,
  decrementLabel = 'Decrease quantity',
  incrementLabel = 'Increase quantity',
  groupLabel,
  size = 'md',
}) {
  const isSm = size === 'sm';
  const btnSize = isSm ? 'w-7 h-7 text-title-sm' : 'w-10 h-10 text-title-lg font-semibold';
  const valSize = isSm ? 'w-7 text-label-md' : 'w-9 text-title-sm font-semibold text-light-primary';

  return (
    <div
      className="inline-flex items-center border border-light-outline-variant rounded-md bg-light-surface-container-lowest overflow-hidden shrink-0"
      role={groupLabel ? 'group' : undefined}
      aria-label={groupLabel}
    >
      <button
        type="button"
        disabled={decrementDisabled}
        aria-label={decrementLabel}
        onClick={onDecrement}
        className={`${btnSize} flex items-center justify-center hover:bg-light-surface-container active:bg-light-surface-container-high disabled:opacity-30 disabled:cursor-not-allowed transition-colors`}
      >
        −
      </button>
      <span className={`${valSize} text-center tabular-nums`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        disabled={incrementDisabled}
        aria-label={incrementLabel}
        onClick={onIncrement}
        className={`${btnSize} flex items-center justify-center ${
          isSm
            ? 'hover:bg-light-surface-container'
            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95'
        } disabled:opacity-30 disabled:cursor-not-allowed transition-all`}
      >
        +
      </button>
    </div>
  );
}
