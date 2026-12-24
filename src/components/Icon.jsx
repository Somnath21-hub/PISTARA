import React from 'react';

export default function Icon({ name, className = '', filled = false, label }) {
  return (
    <span
      className={`material-symbols-outlined ${filled ? 'filled' : ''} ${className}`}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label || undefined}
      role={label ? 'img' : undefined}
    >
      {name}
    </span>
  );
}
