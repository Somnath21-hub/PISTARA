import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import SEOHead from '../components/SEOHead';
import CheckoutFormSection from '../components/sections/checkout/CheckoutFormSection';
import CheckoutSummarySection from '../components/sections/checkout/CheckoutSummarySection';
import { useStore } from '../context/StoreContext';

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
  const [deliverySpeed, setDeliverySpeed] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || 'FIRST150');
  const [paymentState, setPaymentState] = useState(null);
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

  const handleUseAddress = (a) => {
    setFullName(a.name);
    setFlat(a.flat);
    setStreet(a.street);
    setCityState(a.cityState);
    setPin(a.pin);
    setAddrType(a.label);
    setPhone(a.phone);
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

  return (
    <div className="min-h-screen flex flex-col woven-ground overflow-x-clip">
      <SEOHead
        title="Secure Checkout — Pistara"
        description="Complete your Pistara dry fruits order securely."
        path="/checkout"
        robots="noindex, nofollow"
      />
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
          <CheckoutFormSection
            fullName={fullName}
            onFullNameChange={setFullName}
            phone={phone}
            onPhoneChange={setPhone}
            email={email}
            onEmailChange={setEmail}
            flat={flat}
            onFlatChange={setFlat}
            street={street}
            onStreetChange={setStreet}
            cityState={cityState}
            onCityStateChange={setCityState}
            pin={pin}
            onPinChange={setPin}
            addrType={addrType}
            onAddrTypeChange={setAddrType}
            addresses={addresses}
            onUseAddress={handleUseAddress}
            deliverySpeed={deliverySpeed}
            onDeliverySpeedChange={setDeliverySpeed}
            baseShipping={baseShipping}
            paymentOptions={PAYMENT_OPTIONS}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            formErrors={formErrors}
            clearFieldError={clearFieldError}
            cartEmpty={cart.length === 0}
            finalPayable={finalPayable}
            paymentState={paymentState}
            onSetPaymentState={setPaymentState}
            onPayNow={handlePayNow}
          />
          <CheckoutSummarySection
            cart={cart}
            cartSummary={cartSummary}
            couponInput={couponInput}
            onCouponInputChange={setCouponInput}
            onApplyCoupon={() => applyCouponCode(couponInput)}
            appliedCoupon={appliedCoupon}
            onRemoveCoupon={removeCoupon}
            deliverySpeed={deliverySpeed}
            totalShipping={totalShipping}
            finalPayable={finalPayable}
          />
        </div>
      </main>
    </div>
  );
}
