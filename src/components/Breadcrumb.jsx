import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Shared accessible breadcrumb trail.
 * items: [{ label: string, to?: string }]
 */
export default function Breadcrumb({ items = [], className = '' }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-body-sm text-light-on-surface-variant flex flex-wrap items-center gap-1.5 ${className}`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-light-primary transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-light-on-surface font-medium' : ''}>
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
