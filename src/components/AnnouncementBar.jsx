import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function AnnouncementBar({ variant = 'default' }) {
  if (variant === 'account') {
    return (
      <div className="bg-light-primary text-light-on-primary py-2 px-4 border-b border-light-primary-container">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <div className="flex items-center gap-2">
            <Icon name="workspace_premium" className="text-title-sm text-gold-accent shrink-0" />
            <span>Harvest Club Gold Member · Earn 5% Harvest Coins on every refill &amp; subscription</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-label-md">
            <span>
              Active Balance: <strong className="text-gold-accent tabular-nums">1,420 Coins (₹142)</strong>
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'builder') {
    return (
      <div className="bg-light-primary text-light-on-primary py-2 px-4 border-b border-light-primary-container">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <div className="flex items-center gap-2">
            <Icon name="card_giftcard" className="text-title-sm text-gold-accent shrink-0" />
            <span>Complimentary Gold-Foiled Gift Card &amp; Satin Ribbon with every Custom Celebration Box</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-label-md">
            <span>
              Corporate Bulk Orders (25+ Boxes): <strong className="text-gold-accent">Flat 20% OFF</strong>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light-primary text-light-on-primary py-2 px-4 border-b border-light-primary-container">
      <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 text-body-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Icon name="local_shipping" className="text-title-sm text-gold-accent shrink-0" />
          <span className="truncate sm:whitespace-normal">
            Free Pan-India Shipping on orders above ₹999 · Same-day dispatch in Delhi NCR, Mumbai &amp; Bengaluru
          </span>
        </div>
        <div className="hidden md:flex items-center gap-4 text-label-md shrink-0">
          <span>
            Grand Opening: <strong className="text-gold-accent">Up to 30% OFF</strong> with code{' '}
            <span className="font-semibold underline">PISTARA30</span>
          </span>
          <span className="text-light-on-primary/40">|</span>
          <Link to="/track-order" className="hover:text-gold-accent transition-colors duration-state-change">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
