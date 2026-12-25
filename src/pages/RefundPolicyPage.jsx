import React from 'react';
import PolicyPageLayout from '../components/PolicyPageLayout';

const SECTIONS = [
  {
    id: 'freshness-guarantee',
    heading: '7-Day Freshness & Replacement Guarantee',
    paragraphs: [
      'Because dry fruits, nuts, and dates are perishable food items, we do not accept open-pack returns for change of mind. However, your satisfaction is backed by our 7-Day Freshness Guarantee.',
      'You are eligible for a free replacement or full refund if:',
    ],
    bullets: [
      'The seal is broken, tampered with, or damaged upon delivery.',
      'You received an incorrect item, weight variant, or missing jar from your box.',
      'The product has a quality, moisture, or freshness issue.',
    ],
  },
  {
    id: 'how-to-claim',
    heading: 'How to Raise a Replacement or Refund Request',
    paragraphs: [
      'Please contact us within 7 days of delivery at care@pistara.in or WhatsApp +91 98765 43210 with:',
    ],
    bullets: [
      'Your Order ID (e.g. PST-1048).',
      'Clear photos or a short unboxing video showing the outer carton and affected jar/pouch.',
    ],
  },
  {
    id: 'cancellations',
    heading: 'Order Cancellations',
    paragraphs: [
      'Orders can be cancelled for a full refund any time before they are packed and handed over to the courier (usually within 2 hours of placing the order). Once dispatched, orders cannot be cancelled in transit.',
    ],
  },
  {
    id: 'refund-timelines',
    heading: 'Refund Timelines',
    paragraphs: [
      'Approved refunds for prepaid orders (UPI, Card, NetBanking) are initiated within 24 hours and credited to your original payment method in 5–7 business days. For COD orders, refunds are processed via UPI or bank transfer after confirmation.',
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <PolicyPageLayout
      title="Returns, Refunds & Cancellation Policy"
      seoTitle="Return & Refund Policy | Pistara Dry Fruits"
      description="Pistara's 7-day freshness guarantee, damaged item replacements, order cancellations, and refund timelines."
      path="/refund-policy"
      summary="Backed by our 7-Day Freshness Guarantee—quick replacements or refunds for damaged, wrong, or compromised deliveries."
      sections={SECTIONS}
    />
  );
}
