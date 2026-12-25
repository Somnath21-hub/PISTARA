import React from 'react';
import PolicyPageLayout from '../components/PolicyPageLayout';

const SECTIONS = [
  {
    id: 'shipping-rates',
    heading: 'Shipping Rates & Free Delivery',
    paragraphs: [
      'We deliver across 19,000+ PIN codes in India from our temperature-controlled fulfillment facility in Mumbai.',
    ],
    bullets: [
      'Orders ₹999 and above: FREE standard pan-India shipping.',
      'Orders below ₹999: Flat ₹79 shipping fee.',
      'Cash on Delivery (COD): Additional ₹49 COD handling fee applies where available.',
    ],
  },
  {
    id: 'dispatch-timelines',
    heading: 'Dispatch & Delivery Timelines',
    paragraphs: [
      'Orders placed before 2:00 PM IST (Monday–Saturday) are typically packed and dispatched the same business day.',
    ],
    bullets: [
      'Mumbai, Pune & Major Metros: 1–3 business days.',
      'Tier-2 & Tier-3 Cities: 3–5 business days.',
      'Remote / North-East / J&K PIN codes: 5–7 business days.',
    ],
  },
  {
    id: 'packaging-freshness',
    heading: 'Freshness-First Packaging',
    paragraphs: [
      'Every jar and pouch is nitrogen-flushed and sealed to lock in crunch and aroma during transit. Festive hampers and custom gift boxes are cushioned in corrugated outer cartons to prevent breakage.',
    ],
  },
  {
    id: 'tracking',
    heading: 'Order Tracking & Delivery Attempts',
    paragraphs: [
      'Once dispatched, you will receive an AWB tracking number via SMS/WhatsApp and can view live fulfillment milestones in your My Account page.',
      'Our courier partners make up to 3 delivery attempts. Please ensure your phone number and PIN code are accurate at checkout.',
    ],
  },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyPageLayout
      title="Shipping & Delivery Policy"
      seoTitle="Shipping & Delivery Policy | Pistara Dry Fruits"
      description="Pan-India delivery timelines, free shipping threshold above ₹999, COD charges, and nitrogen-flushed packaging."
      path="/shipping-policy"
      summary="Fast, temperature-safe pan-India shipping with free delivery on orders above ₹999."
      sections={SECTIONS}
    />
  );
}
