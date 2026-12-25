import React from 'react';
import { formatINR } from '../../../data/catalog';

export default function AccountSubscriptionsSection({
  subscriptions,
  onToggleStatus,
  onSkipNext,
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-headline text-headline-md text-light-on-surface">
        Active Harvest Subscriptions
      </h2>
      {subscriptions.map((sub) => (
        <div
          key={sub.id}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={sub.image}
              alt={sub.name}
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="w-16 h-16 rounded object-cover shrink-0"
            />
            <div className="min-w-0">
              <span
                className={`px-2 py-0.5 rounded text-label-sm font-semibold ${
                  sub.status === 'active'
                    ? 'bg-success text-on-success'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                {sub.status === 'active' ? 'Active' : 'Paused'} · {sub.frequency} ({sub.discountLabel})
              </span>
              <p className="text-title-md font-semibold mt-1 truncate">{sub.name}</p>
              <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                Next dispatch: {sub.nextDispatch} · {formatINR(sub.price)} (Saved {formatINR(sub.saved)})
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleStatus(sub.id)}
              className="px-3.5 py-2 rounded border border-light-outline-variant text-label-md hover:border-light-primary"
            >
              {sub.status === 'active' ? 'Pause Plan' : 'Resume Plan'}
            </button>
            <button
              type="button"
              onClick={() => onSkipNext(sub.id)}
              className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
            >
              Skip Next
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
