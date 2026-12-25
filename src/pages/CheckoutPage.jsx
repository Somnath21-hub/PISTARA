import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';

const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'UPI (GPay / PhonePe)', codFee: 0 },
  { id: 'Card', label: 'Credit / Debit Card', codFee: 0 },
  { id: 'NetBanking', label: 'NetBanking (HDFC/ICICI)', codFee: 0 },
  { id: 'Wallets', label: 'Wallets (Paytm/Amazon)', codFee: 0 },
  { id: 'PayLater', label: 'Pay Later (Simpl/LazyPay)', codFee: 0 },
  { id: 'COD', label: 'Cash on Delivery (+₹49)', codFee: 49 },
];

export default function CheckoutPage() {
  const {
    cart,
    cartSummary,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    addresses,
    placeOrder,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.name || 'Ananya Sharma');
  const [phone, setPhone] = useState(defaultAddr?.phone || '+91 98201 44512');
  const [email, setEmail] = useState('ananya.sharma@example.in');
  const [flat, setFlat] = useState(defaultAddr?.flat || '402, Gulmohar Residency');
  const [street, setStreet] = useState(defaultAddr?.street || 'Pali Hill, Bandra West');
  const [cityState, setCityState] = useState(defaultAddr?.cityState || 'Mumbai, Maharashtra');
  const [pin, setPin] = useState(defaultAddr?.pin || '400050');
  const [addrType, setAddrType] = useState(defaultAddr?.label || 'Home');
  const [deliverySpeed, setDeliverySpeed] = useState('standard'); // 'standard' | 'express'
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || 'FIRST150');
  const [paymentState, setPaymentState] = useState(null); // null | { type: 'success'|'pending'|'failed', orderId? }
  const [formErrors, setFormErrors] = useState({});

  const expressFee = deliverySpeed === 'express' ? 99 : 0;
  const codFee = paymentMethod === 'COD' ? 49 : 0;
  const baseShipping = cartSummary.subtotal >= 999 || cart.length === 0 ? 0 : 79;
  const totalShipping = baseShipping + expressFee + codFee;
  const finalPayable = Math.max(0, cartSummary.subtotal - cartSummary.discount + totalShipping);

  const clearFieldError = (field) => {
    setFormErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handlePayNow = () => {
    if (cart.length === 0) {
      setFormErrors({ cart: 'Your harvest bag is empty. Please add an item before checking out.' });
      return;
    }
    const errors = {};
    if (!fullName.trim()) errors.fullName = 'Please enter your full name.';
    if (!/^(\+?\d[\d\s-]{8,14})$/.test(phone.trim())) errors.phone = 'Enter a valid mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address.';
    if (!flat.trim()) errors.flat = 'Enter flat / house number.';
    if (!street.trim()) errors.street = 'Enter street & area.';
    if (!cityState.trim()) errors.cityState = 'Enter city & state.';
    if (!/^\d{6}$/.test(pin.trim())) errors.pin = 'Enter a valid 6-digit PIN code.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const created = placeOrder({
      customer: fullName.trim(),
      phone: phone.trim(),
      address: `${flat.trim()}, ${street.trim()}, ${cityState.trim()} — ${pin.trim()}`,
      addressLabel: addrType,
      paymentMethod,
      shippingFee: totalShipping,
    });
    setPaymentState({ type: 'success', orderId: created.id });
  };

  const handleApplyCoupon = () => {
    applyCouponCode(couponInput);
  };

  return (
    <div className="min-h-screen flex flex-col woven-ground overflow-x-clip">
      <SEOHead
        title="Secure Checkout — Pistara"
        description="Complete your Pistara dry fruits order securely."
        path="/checkout"
        robots="noindex, nofollow"
      />
      {/* Focused Task-Flow Header */}
      <header className="bg-light-surface border-b border-light-outline-variant py-4 px-4 lg:px-8 sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-label-lg text-light-primary hover:underline">
            <Icon name="arrow_back" className="text-title-md" />
            <span>Back to Store</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-2">
            <BrandLogo variant="mark" className="w-9 h-9" />
            <span className="font-headline text-headline-sm text-light-primary leading-none">
              Pistara
            </span>
          </Link>
          <div className="flex items-center gap-1.5 text-label-md text-success">
            <Icon name="lock" className="text-title-md" />
            <span className="hidden sm:inline">Cashfree 256-Bit Verified</span>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8">
        <h1 className="sr-only">Secure Checkout</h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 5-Step Checkout */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Step Indicator */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-wrap items-center justify-between gap-2 text-label-md">
              <span className="text-light-primary font-semibold">1. Contact</span>
              <span className="text-light-on-surface-variant">›</span>
              <span className="text-light-primary font-semibold">2. Address</span>
              <span className="text-light-on-surface-variant">›</span>
              <span className="text-light-primary font-semibold">3. Delivery</span>
              <span className="text-light-on-surface-variant">›</span>
              <span className="text-light-primary font-semibold">4. Offers</span>
              <span className="text-light-on-surface-variant">›</span>
              <span className="text-light-secondary font-semibold">5. Cashfree Payment</span>
            </div>

            {/* Step 1: Customer Info */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                1. Customer Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Full Name</span>
                  <input
                    type="text"
                    autoComplete="name"
                    aria-invalid={Boolean(formErrors.fullName)}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    className={`rounded border px-3 py-2 text-body-sm focus:border-light-primary ${formErrors.fullName ? 'border-light-error' : 'border-light-outline-variant'}`}
                  />
                  {formErrors.fullName && <span role="alert" className="text-label-sm text-light-error">{formErrors.fullName}</span>}
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Mobile Number</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(formErrors.phone)}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    className={`rounded border px-3 py-2 text-body-sm focus:border-light-primary ${formErrors.phone ? 'border-light-error' : 'border-light-outline-variant'}`}
                  />
                  {formErrors.phone && <span role="alert" className="text-label-sm text-light-error">{formErrors.phone}</span>}
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(formErrors.email)}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    className={`rounded border px-3 py-2 text-body-sm focus:border-light-primary ${formErrors.email ? 'border-light-error' : 'border-light-outline-variant'}`}
                  />
                  {formErrors.email && <span role="alert" className="text-label-sm text-light-error">{formErrors.email}</span>}
                </label>
              </div>
            </section>

            {/* Step 2: Delivery Address */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  2. Delivery Address
                </h2>
                {addresses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setFullName(a.name);
                          setFlat(a.flat);
                          setStreet(a.street);
                          setCityState(a.cityState);
                          setPin(a.pin);
                          setAddrType(a.label);
                          setPhone(a.phone);
                        }}
                        className="px-2.5 py-1 rounded-full border border-light-outline-variant text-label-sm hover:border-light-primary"
                      >
                        Use {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Flat / House No.</span>
                  <input
                    type="text"
                    autoComplete="address-line1"
                    aria-invalid={Boolean(formErrors.flat)}
                    value={flat}
                    onChange={(e) => {
                      setFlat(e.target.value);
                      clearFieldError('flat');
                    }}
                    className={`rounded border px-3 py-2 text-body-sm focus:border-light-primary ${formErrors.flat ? 'border-light-error' : 'border-light-outline-variant'}`}
                  />
                  {formErrors.flat && <span role="alert" className="text-label-sm text-light-error">{formErrors.flat}</span>}
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Street &amp; Area</span>
                  <input
                    type="text"
                    autoComplete="address-line2"
                    aria-invalid={Boolean(formErrors.street)}
                    value={street}
                    onChange={(e) => {
                      setStreet(e.target.value);
                      clearFieldError('street');
                    }}
                    className={`rounded border px-3 py-2 text-body-sm focus:border-light-primary ${formErrors.street ? 'border-light-error' : 'border-light-outline-variant'}`}
                  />
                  {formErrors.street && <span role="alert" className="text-label-sm text-light-error">{formErrors.street}</span>}
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">City &amp; State</span>
                  <input
                    type="text"
                    autoComplete="address-level2"
                    aria-invalid={Boolean(formErrors.cityState)}
                    value={cityState}
                    onChange={(e) => {
                      setCityState(e.target.value);
                      clearFieldError('cityState');
                    }}
                    className={`rounded border px-3 py-2 text-body-sm focus:border-light-primary ${formErrors.cityState ? 'border-light-error' : 'border-light-outline-variant'}`}
                  />
                  {formErrors.cityState && <span role="alert" className="text-label-sm text-light-error">{formErrors.cityState}</span>}
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">PIN Code &amp; Type</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      aria-invalid={Boolean(formErrors.pin)}
                      maxLength={6}
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value.replace(/\D/g, ''));
                        clearFieldError('pin');
                      }}
                      className={`w-28 rounded border px-3 py-2 text-body-sm tabular-nums focus:border-light-primary ${formErrors.pin ? 'border-light-error' : 'border-light-outline-variant'}`}
                    />
                    <select
                      aria-label="Address type"
                      value={addrType}
                      onChange={(e) => setAddrType(e.target.value)}
                      className="flex-1 rounded border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
                    >
                      <option>Home</option>
                      <option>Office</option>
                    </select>
                  </div>
                  {formErrors.pin && <span role="alert" className="text-label-sm text-light-error">{formErrors.pin}</span>}
                </label>
              </div>
            </section>

            {/* Step 3: Delivery Preferences */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                3. Delivery Preferences
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-3 p-3.5 rounded cursor-pointer transition-colors ${
                    deliverySpeed === 'standard'
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="del-speed"
                    checked={deliverySpeed === 'standard'}
                    onChange={() => setDeliverySpeed('standard')}
                    className="accent-light-primary"
                  />
                  <div>
                    <span className="block text-title-sm font-medium">
                      Standard Pan-India Delivery ({baseShipping === 0 ? 'Free' : formatINR(baseShipping)})
                    </span>
                    <span className="block text-body-sm text-light-on-surface-variant">
                      Arrives in 2–3 business days
                    </span>
                  </div>
                </label>
                <label
                  className={`flex items-center gap-3 p-3.5 rounded cursor-pointer transition-colors ${
                    deliverySpeed === 'express'
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="del-speed"
                    checked={deliverySpeed === 'express'}
                    onChange={() => setDeliverySpeed('express')}
                    className="accent-light-primary"
                  />
                  <div>
                    <span className="block text-title-sm font-medium">
                      Express Metro Dispatch (+₹99)
                    </span>
                    <span className="block text-body-sm text-light-on-surface-variant">
                      Guaranteed Tomorrow by 6 PM
                    </span>
                  </div>
                </label>
              </div>
            </section>

            {/* Step 5: Cashfree Payment Gateway */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  5. Payment via Cashfree Payments
                </h2>
                <span className="px-2.5 py-1 rounded bg-light-surface-container text-label-sm text-light-primary">
                  Backend Tokenized Session
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-body-sm">
                {PAYMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={paymentMethod === opt.id}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-3 rounded text-left transition-colors ${
                      paymentMethod === opt.id
                        ? 'border-2 border-light-primary bg-light-surface-container-low font-medium text-light-primary'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {formErrors.cart && (
                <p role="alert" className="text-body-sm text-light-error font-medium">
                  {formErrors.cart}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={handlePayNow}
                  className="flex-1 bg-light-primary text-light-on-primary py-3.5 px-6 rounded text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {paymentMethod === 'COD'
                    ? `Place COD Order — ${formatINR(finalPayable)}`
                    : `Pay ${formatINR(finalPayable)} Securely`}
                </button>
              </div>

              <div className="border-t border-light-outline-variant pt-4">
                <span className="block text-label-sm text-light-on-surface-variant mb-2">
                  Preview Payment Result States:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentState({ type: 'success', orderId: paymentState?.orderId || 'VH-2026-88412' })}
                    className="px-3 py-1 rounded border border-light-outline-variant text-label-md hover:border-success"
                  >
                    Payment Success
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentState({ type: 'pending' })}
                    className="px-3 py-1 rounded border border-light-outline-variant text-label-md hover:border-warning"
                  >
                    Payment Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentState({ type: 'failed' })}
                    className="px-3 py-1 rounded border border-light-outline-variant text-label-md hover:border-light-error"
                  >
                    Payment Failed / Retry
                  </button>
                </div>

                {paymentState?.type === 'success' && (
                  <div className="mt-4 p-4 rounded border border-success bg-light-surface-container-low text-light-on-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-title-sm text-success font-semibold">
                        Payment Confirmed · Order #{paymentState.orderId}
                      </p>
                      <p className="text-body-sm mt-1">
                        Cashfree signature verified on backend. WhatsApp &amp; email confirmation sent.
                      </p>
                    </div>
                    <Link
                      to={`/track-order/${paymentState.orderId}`}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md whitespace-nowrap text-center hover:bg-light-primary-container"
                    >
                      Track Order →
                    </Link>
                  </div>
                )}

                {paymentState?.type === 'pending' && (
                  <div className="mt-4 p-4 rounded border border-warning bg-light-surface-container-low text-light-on-surface">
                    <p className="text-title-sm text-warning font-semibold">
                      Awaiting UPI Confirmation…
                    </p>
                    <p className="text-body-sm mt-1">
                      Approve the {formatINR(finalPayable)} collect request in your UPI app within 4:30 minutes.
                    </p>
                  </div>
                )}

                {paymentState?.type === 'failed' && (
                  <div className="mt-4 p-4 rounded border border-light-error bg-light-error-container text-light-on-error-container">
                    <p className="text-title-sm font-semibold">Payment Declined by Bank</p>
                    <p className="text-body-sm mt-1">
                      No amount was deducted. Switch to UPI or retry your card.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
            <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
              Order Summary ({cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'Item' : 'Items'})
            </h2>

            {cart.length === 0 ? (
              <div className="py-6 text-center flex flex-col items-center gap-3">
                <p className="text-body-md text-light-on-surface-variant">
                  Your harvest bag is currently empty.
                </p>
                <Link
                  to="/shop"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                >
                  Browse Dry Fruits
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        width={56}
                        height={56}
                        loading="lazy"
                        decoding="async"
                        className="w-14 h-14 rounded object-cover shrink-0 bg-light-surface-container-low"
                      />
                      <div className="min-w-0">
                        <p className="text-title-sm truncate">{item.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant">Qty: {item.qty}</p>
                      </div>
                    </div>
                    <span className="text-title-sm font-semibold tabular-nums shrink-0">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 4. Offers / Coupon */}
            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
              <span className="text-label-md text-light-on-surface font-medium">4. Apply Offers &amp; Coupon</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Coupon or gift card code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon or Gift Card"
                  className="flex-1 rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Breakdown */}
            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-body-sm tabular-nums">
              <div className="flex justify-between">
                <span>Item Subtotal</span>
                <span>{formatINR(cartSummary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-success items-center">
                <span className="flex items-center gap-1.5">
                  {appliedCoupon ? `Coupon (${appliedCoupon.code})` : 'Coupon Discount'}
                  {appliedCoupon && (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-label-sm underline text-light-error"
                    >
                      Remove
                    </button>
                  )}
                </span>
                <span>-{formatINR(cartSummary.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5% Included)</span>
                <span>{formatINR(cartSummary.gstIncluded)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping {deliverySpeed === 'express' ? '(Express)' : ''}</span>
                <span className={totalShipping === 0 ? 'text-success' : ''}>
                  {totalShipping === 0 ? 'Free' : formatINR(totalShipping)}
                </span>
              </div>
              <div className="flex justify-between text-title-lg text-light-primary font-semibold pt-3 border-t border-light-outline-variant">
                <span>Total Payable</span>
                <span>{formatINR(finalPayable)}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
