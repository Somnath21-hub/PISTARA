import React from 'react';
import PolicyPageLayout from '../components/PolicyPageLayout';

const SECTIONS = [
  {
    id: 'acceptance',
    heading: 'Acceptance of Terms',
    paragraphs: [
      'By accessing pistara.in or placing an order with Pistara Foods Pvt. Ltd., you agree to be bound by these Terms & Conditions, our Privacy Policy, Shipping Policy, and Return & Refund Policy.',
    ],
  },
  {
    id: 'products-pricing',
    heading: 'Products, Pricing & GST',
    paragraphs: [
      'All prices listed on Pistara are in Indian Rupees (INR) and are inclusive of applicable Goods & Services Tax (GST) unless explicitly noted for custom corporate B2B quotes.',
      'Because dry fruits, nuts, and dates are natural agricultural harvests, minor variations in kernel size, shade, or natural sweetness may occur between seasonal lots while maintaining our strict grading standards.',
    ],
  },
  {
    id: 'orders-coupons',
    heading: 'Orders, Coupons & Subscriptions',
    paragraphs: [
      'Promotional codes (such as FIRST150 or PISTARA30) are subject to minimum order values, validity periods, and single-use restrictions per order unless stated otherwise.',
      'We reserve the right to cancel or limit quantities on orders that appear to be placed by unauthorized resellers or contain pricing/technical errors, with a full refund issued immediately.',
    ],
  },
  {
    id: 'intellectual-property',
    heading: 'Intellectual Property',
    paragraphs: [
      'All Pistara brand marks, product photography, packaging designs, copy, and website code are the intellectual property of Pistara Foods Pvt. Ltd. and may not be reproduced without written permission.',
    ],
  },
  {
    id: 'governing-law',
    heading: 'Governing Law & Jurisdiction',
    paragraphs: [
      'These terms are governed by the laws of India. Any disputes arising from purchases or use of this website shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.',
    ],
  },
];

export default function TermsPage() {
  return (
    <PolicyPageLayout
      title="Terms & Conditions"
      seoTitle="Terms & Conditions | Pistara Dry Fruits"
      description="Terms and conditions governing purchases, pricing, coupons, and use of Pistara."
      path="/terms"
      summary="Clear guidelines covering product grading, GST-inclusive pricing, promotional offers, and order fulfillment."
      sections={SECTIONS}
    />
  );
}
