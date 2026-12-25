import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../../data/catalog';

export default function CheckoutFormSection({
  fullName,
  onFullNameChange,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  flat,
  onFlatChange,
  street,
  onStreetChange,
  cityState,
  onCityStateChange,
  pin,
  onPinChange,
  addrType,
  onAddrTypeChange,
  addresses,
  onUseAddress,
  deliverySpeed,
  onDeliverySpeedChange,
  baseShipping,
  paymentOptions,
  paymentMethod,
  onPaymentMethodChange,
  formErrors,
  clearFieldError,
  cartEmpty,
  finalPayable,
  paymentState,
  onSetPaymentState,
  onPayNow,
}) {
  return (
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
                onFullNameChange(e.target.value);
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
                onPhoneChange(e.target.value);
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
                onEmailChange(e.target.value);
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
                  onClick={() => onUseAddress(a)}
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
                onFlatChange(e.target.value);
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
                onStreetChange(e.target.value);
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
                onCityStateChange(e.target.value);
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
                  onPinChange(e.target.value.replace(/\D/g, ''));
                  clearFieldError('pin');
                }}
                className={`w-28 rounded border px-3 py-2 text-body-sm tabular-nums focus:border-light-primary ${formErrors.pin ? 'border-light-error' : 'border-light-outline-variant'}`}
              />
              <select
                aria-label="Address type"
                value={addrType}
                onChange={(e) => onAddrTypeChange(e.target.value)}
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
              onChange={() => onDeliverySpeedChange('standard')}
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
              onChange={() => onDeliverySpeedChange('express')}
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
          {paymentOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={paymentMethod === opt.id}
              onClick={() => onPaymentMethodChange(opt.id)}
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
            disabled={cartEmpty}
            onClick={onPayNow}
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
              onClick={() => onSetPaymentState({ type: 'success', orderId: paymentState?.orderId || 'VH-2026-88412' })}
              className="px-3 py-1 rounded border border-light-outline-variant text-label-md hover:border-success"
            >
              Payment Success
            </button>
            <button
              type="button"
              onClick={() => onSetPaymentState({ type: 'pending' })}
              className="px-3 py-1 rounded border border-light-outline-variant text-label-md hover:border-warning"
            >
              Payment Pending
            </button>
            <button
              type="button"
              onClick={() => onSetPaymentState({ type: 'failed' })}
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
                to="/account"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md whitespace-nowrap text-center hover:bg-light-primary-container"
              >
                View Orders →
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
  );
}
