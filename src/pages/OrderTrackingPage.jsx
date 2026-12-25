import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';

const STAGES = [
  { key: 'Order Placed', label: '1. Order Placed', icon: 'check', step: 1 },
  { key: 'Hand-Packed', label: '2. Hand-Packed', icon: 'inventory_2', step: 2 },
  { key: 'Vacuum Sealed', label: '3. Vacuum Sealed', icon: 'verified', step: 3 },
  { key: 'In Transit', label: '4. In Transit', icon: 'local_shipping', step: 4 },
  { key: 'Delivered', label: '5. Delivered', icon: 'home', step: 5 },
];

function getActiveStep(status) {
  if (status === 'Delivered') return 5;
  if (status === 'In Transit' || status === 'Dispatched') return 4;
  if (status === 'Vacuum Sealed') return 3;
  if (status === 'Hand-Packed' || status === 'Packing') return 2;
  return 1;
}

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, addToCart, showToast } = useStore();

  const [lookupInput, setLookupInput] = useState(orderId || orders[0]?.id || 'VH-2026-88412');
  const [selectedOrderId, setSelectedOrderId] = useState(orderId || orders[0]?.id || 'VH-2026-88412');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const invoiceCloseRef = useRef(null);

  useEffect(() => {
    if (orderId) {
      setLookupInput(orderId);
      setSelectedOrderId(orderId);
    }
  }, [orderId]);

  useEffect(() => {
    if (!showInvoiceModal) return;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    invoiceCloseRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowInvoiceModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [showInvoiceModal]);

  const order = useMemo(() => {
    const clean = (selectedOrderId || '').replace(/^#/, '').trim().toUpperCase();
    return (
      orders.find((o) => o.id.toUpperCase() === clean || o.awb === clean) ||
      orders[0]
    );
  }, [orders, selectedOrderId]);

  const activeStep = getActiveStep(order.fulfillmentStatus);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const clean = lookupInput.replace(/^#/, '').trim();
    if (!clean) return;
    const found = orders.find(
      (o) => o.id.toUpperCase() === clean.toUpperCase() || o.awb === clean
    );
    if (!found) {
      showToast(`Showing closest match. Try ID: ${orders[0].id}`, 'warning');
    } else {
      showToast(`Tracking Order #${found.id}`);
      setSelectedOrderId(found.id);
      navigate(`/track-order/${found.id}`);
    }
  };

  const handleBuyAgain = () => {
    order.items.forEach((item) => {
      addToCart({
        key: `reorder-${item.name}-${item.price}`,
        name: item.name,
        price: item.price,
        image: item.image,
      }, item.qty);
    });
    navigate('/checkout');
  };

  return (
    <StoreLayout hideFooter>
      <SEOHead
        title="Track Your Order — Pistara"
        description="Track your Pistara dry fruits shipment status."
        path={orderId ? `/track-order/${orderId}` : '/track-order'}
        robots="noindex, nofollow"
      />
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 pb-16">
        {/* Header & Lookup */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-light-outline-variant mb-8">
          <div>
            <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mb-2">
              <Link to="/" className="hover:text-light-primary">Home</Link>
              <span>/</span>
              <Link to="/account" className="hover:text-light-primary">My Orders</Link>
              <span>/</span>
              <span className="text-light-on-surface">Track Shipment</span>
            </nav>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Track Your Harvest Delivery
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Real-time temperature-controlled dispatch updates from our Delhi NCR facility.
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              aria-label="Order ID or AWB Number"
              placeholder="Order ID (e.g. VH-2026-88412)"
              className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 text-body-sm tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              Track Order
            </button>
          </form>
        </div>

        {/* Status Banner & 5-Stage Timeline */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-light-outline-variant">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-title-lg font-semibold text-light-on-surface tabular-nums">
                  Order #{order.id}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-semibold">
                  {order.fulfillmentStatus} · Express Metro
                </span>
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                Placed on {order.date} at {order.time} · Cashfree Verified ({order.paymentMethod})
              </p>
            </div>
            <div className="text-left md:text-right">
              <span className="block text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                Estimated Delivery
              </span>
              <span className="font-headline text-headline-sm text-light-primary">
                {order.eta}
              </span>
            </div>
          </div>

          <div className="pt-6 grid grid-cols-1 md:grid-cols-5 gap-4">
            {STAGES.map((stage) => {
              const isCompleted = stage.step < activeStep || activeStep === 5;
              const isCurrent = stage.step === activeStep && activeStep < 5;
              const subtext =
                stage.step === 1
                  ? `${order.date}, ${order.time}`
                  : stage.step === 2
                  ? isCompleted || isCurrent
                    ? 'Delhi NCR Facility'
                    : 'Scheduled'
                  : stage.step === 3
                  ? 'Batch #VH-KMA-114'
                  : stage.step === 4
                  ? `${order.city} Hub`
                  : activeStep === 5
                  ? 'Delivered safely'
                  : 'Expected soon';

              return (
                <div
                  key={stage.key}
                  className={`flex md:flex-col items-start md:items-center gap-3 md:text-center p-3.5 rounded border transition-colors ${
                    isCurrent
                      ? 'bg-light-secondary-container/40 border-2 border-light-primary'
                      : isCompleted
                      ? 'bg-light-surface-container-low border-light-outline-variant'
                      : 'bg-light-surface-container border-light-outline-variant'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-light-primary text-light-on-primary'
                        : isCompleted
                        ? 'bg-success text-on-success'
                        : 'bg-light-surface-container-highest text-light-on-surface-variant'
                    }`}
                  >
                    <Icon name={stage.icon} className="text-title-md" />
                  </div>
                  <div>
                    <p
                      className={`text-title-sm font-semibold ${
                        isCurrent
                          ? 'text-light-primary'
                          : isCompleted
                          ? 'text-light-on-surface'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {stage.label}
                    </p>
                    <p className="text-body-sm text-light-on-surface-variant">{subtext}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Courier &amp; Quality Checkpoint Log
              </h2>
              <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                {order.courier} · AWB {order.awb}
              </span>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-4 pb-4 border-b border-light-outline-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-primary mt-1.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    {activeStep >= 5
                      ? `Delivered at ${order.city}`
                      : activeStep >= 4
                      ? `Arrived at ${order.city} Regional Hub`
                      : 'Preparing at Delhi NCR Cold-Chain Facility'}
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Temperature check: 18°C Optimal · Tamper-proof golden seal intact
                  </p>
                  <p className="text-label-sm text-light-on-surface-variant mt-1 tabular-nums">
                    Latest Update · Today
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-4 border-b border-light-outline-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-success mt-1.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    Dispatched from Delhi NCR Cold-Chain Facility
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Manifested for Air Express Metro Delivery
                  </p>
                  <p className="text-label-sm text-light-on-surface-variant mt-1 tabular-nums">
                    {order.date} · 09:10 PM
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="w-2.5 h-2.5 rounded-full bg-success mt-1.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-title-sm font-semibold text-light-on-surface">
                    Freshness &amp; Nitrogen-Flush Seal Verified
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Packed with food-grade desiccant &amp; tamper-proof golden seal
                  </p>
                  <p className="text-label-sm text-light-on-surface-variant mt-1 tabular-nums">
                    {order.date} · 03:05 PM
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Icon name="support_agent" className="text-title-lg text-light-primary shrink-0" />
                <div>
                  <p className="text-title-sm font-semibold">
                    Need to reschedule or update delivery notes?
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    WhatsApp Concierge responds in under 2 minutes.
                  </p>
                </div>
              </div>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md text-center hover:bg-light-primary-container shrink-0"
              >
                Chat on WhatsApp
              </a>
            </div>
          </section>

          <aside className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface border-b border-light-outline-variant pb-3">
                Delivery Address
              </h2>
              <div className="text-body-sm flex flex-col gap-1">
                <p className="font-semibold text-light-on-surface">
                  {order.customer} ({order.addressLabel})
                </p>
                <p className="text-light-on-surface-variant">{order.address}</p>
                <p className="text-light-on-surface-variant tabular-nums mt-1">
                  Mobile: {order.phone}
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface border-b border-light-outline-variant pb-3">
                Items in Shipment ({order.items.length})
              </h2>
              <div className="flex flex-col gap-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={item.image} alt={item.name} width={56} height={56} loading="lazy" decoding="async" className="w-14 h-14 rounded object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="text-title-sm font-medium truncate">{item.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant">Qty: {item.qty}</p>
                      </div>
                    </div>
                    <span className="text-title-sm font-semibold tabular-nums shrink-0">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-light-outline-variant pt-3 flex items-center justify-between text-title-md font-semibold">
                <span>Total Paid ({order.paymentMethod})</span>
                <span className="text-light-primary tabular-nums">{formatINR(order.total)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(true)}
                  className="py-2.5 px-3 rounded border border-light-outline-variant text-label-md hover:border-light-primary"
                >
                  View GST Invoice
                </button>
                <button
                  type="button"
                  onClick={handleBuyAgain}
                  className="py-2.5 px-3 rounded bg-light-secondary-container text-light-on-secondary-container text-label-md text-center font-medium hover:opacity-90"
                >
                  Buy Again
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* GST Invoice Modal */}
      {showInvoiceModal && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`GST Invoice INV-${order.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowInvoiceModal(false);
          }}
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-lg w-full p-6 shadow-2xl relative">
            <button
              ref={invoiceCloseRef}
              type="button"
              onClick={() => setShowInvoiceModal(false)}
              aria-label="Close invoice"
              className="absolute top-4 right-4 w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center"
            >
              <Icon name="close" />
            </button>
            <div className="border-b border-light-outline-variant pb-4 mb-4 flex items-center gap-3.5 pr-10">
              <BrandLogo variant="full" className="w-14 h-14" />
              <div>
                <span className="text-label-sm text-light-secondary uppercase tracking-wider">Tax Invoice</span>
                <h3 className="font-headline text-headline-md text-light-primary leading-tight">Pistara Foods Pvt. Ltd.</h3>
                <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                  Invoice #INV-{order.id} · Date: {order.date}
                </p>
              </div>
            </div>
            <div className="text-body-sm space-y-2 mb-4">
              <p><strong>Billed To:</strong> {order.customer}</p>
              <p className="text-light-on-surface-variant">{order.address}</p>
            </div>
            <div className="border-t border-b border-light-outline-variant py-3 space-y-2 text-body-sm tabular-nums">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span>{item.name} × {item.qty}</span>
                  <span>{formatINR(item.price * item.qty)}</span>
                </div>
              ))}
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount ({order.couponCode || 'Promo'})</span>
                  <span>-{formatINR(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-title-sm pt-2 border-t border-light-outline-variant">
                <span>Grand Total (Incl. 5% GST)</span>
                <span className="text-light-primary">{formatINR(order.total)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1.5"
              >
                <Icon name="print" className="text-title-sm" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </StoreLayout>
  );
}
