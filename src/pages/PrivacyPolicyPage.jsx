import React from 'react';
import PolicyPageLayout from '../components/PolicyPageLayout';

const SECTIONS = [
  {
    id: 'information-collected',
    heading: 'Information We Collect',
    paragraphs: [
      'Pistara Foods Pvt. Ltd. ("Pistara", "we", "our") collects information you provide directly when browsing, placing an order, building a custom dry-fruit box, or contacting support.',
    ],
    bullets: [
      'Contact details: full name, email address, and mobile phone number.',
      'Delivery details: shipping address, landmark, city, state, and 6-digit PIN code.',
      'Order & preference data: purchased items, gift messages, saved addresses, and wishlist items.',
      'Technical data: browser type, device viewport, and basic session storage required for cart persistence.',
    ],
  },
  {
    id: 'how-we-use',
    heading: 'How We Use Your Information',
    paragraphs: [
      'We process your personal information strictly to fulfill orders, improve storefront reliability, and communicate harvest or delivery updates.',
    ],
    bullets: [
      'Processing, packing, and dispatching your dry-fruit orders and festive hampers.',
      'Sending order confirmations, AWB tracking links, and WhatsApp/SMS delivery updates.',
      'Issuing GST-compliant tax invoices for personal and corporate gifting orders.',
      'Preventing fraudulent transactions and resolving customer support requests.',
    ],
  },
  {
    id: 'payments-security',
    heading: 'Payments & Data Security',
    paragraphs: [
      'All online payments (UPI, Credit/Debit Cards, NetBanking) are processed over TLS/SSL-encrypted channels through PCI-DSS compliant payment partners. Pistara never stores your full card number, CVV, or UPI PIN on our servers.',
      'We restrict internal access to customer records to authorized fulfillment and support personnel only.',
    ],
  },
  {
    id: 'sharing',
    heading: 'Third-Party Sharing',
    paragraphs: [
      'We never sell or rent your personal data to third-party marketers. Limited data is shared only with trusted operational partners:',
    ],
    bullets: [
      'Courier & logistics partners (BlueDart, Delhivery, Shiprocket) solely to deliver your parcel.',
      'Payment gateways to authorize and settle transactions.',
      'Regulatory authorities when required by applicable Indian law.',
    ],
  },
  {
    id: 'your-rights',
    heading: 'Your Rights & Data Requests',
    paragraphs: [
      'You may update your saved delivery addresses from your My Account page at any time. To request a copy or deletion of your account data, email care@pistara.in from your registered email address.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      title="Privacy Policy"
      seoTitle="Privacy Policy | Pistara Dry Fruits"
      description="Learn how Pistara Foods Pvt. Ltd. collects, protects, and uses your personal and order information."
      path="/privacy-policy"
      summary="Your trust matters as much as the freshness of our harvest. Here is how Pistara handles your personal data."
      sections={SECTIONS}
    />
  );
}
