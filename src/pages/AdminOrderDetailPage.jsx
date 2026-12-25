import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';

const FULFILLMENT_STEPS = [
  { key: 'Packing', label: 'Packing', desc: 'Hand-packed & sealed', icon: 'inventory_2' },
  { key: 'Dispatched', label: 'Dispatched', desc: 'In transit with courier', icon: 'local_shipping' },
  { key: 'Delivered', label: 'Delivered', desc: 'Delivered to customer', icon: 'check_circle' },
];

const COURIER_OPTIONS = [
  'BlueDart Air Express',
  'BlueDart Priority Air',
  'Delhivery Express',
  'DTDC Express',
  'India Post Speed',
];

function getStepIndex(status) {
  if (status === 'Delivered') return 2;
  if (status === 'Dispatched') return 1;
  return 0;
}

export default function AdminOrderDetailPage() {
  const { orderId } = useParams();
  const { orders, updateOrderStatus, updateOrderDispatch, showToast } = useStore();

  const order = useMemo(
    () => orders.find((o) => o.id.toUpperCase() === (orderId || '').toUpperCase()) || null,
    [orders, orderId]
  );

  // Dispatch & Tracking form state
  const [statusInput, setStatusInput] = useState(order?.adminStatus || 'Packing');
  const [courierInput, setCourierInput] = useState(order?.courier || COURIER_OPTIONS[0]);
  const [trackingInput, setTrackingInput] = useState(order?.awb || '');
  const [etaInput, setEtaInput] = useState(order?.eta || '');
  const [deliveryOutcome, setDeliveryOutcome] = useState(order?.deliveryOutcome || 'success');
  const [deliveryNote, setDeliveryNote] = useState(order?.deliveryNote || '');
  const [dispatchError, setDispatchError] = useState('');

  useEffect(() => {
    if (!order) return;
    setStatusInput(order.adminStatus);
    setCourierInput(order.courier || COURIER_OPTIONS[0]);
    setTrackingInput(order.awb || '');
    setEtaInput(order.eta || '');
    setDeliveryOutcome(order.deliveryOutcome || 'success');
    setDeliveryNote(order.deliveryNote || '');
    setDispatchError('');
  }, [order]);

  const handleCopyAwb = () => {
    const code = trackingInput.trim() || order?.awb;
    if (!code) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Copied Tracking ID ${code}`);
  };

  const handleSaveDispatch = (e) => {
    e.preventDefault();
    if (!order) return;
    const cleanTracking = trackingInput.trim();
    if ((statusInput === 'Dispatched' || statusInput === 'Delivered') && cleanTracking.length < 4) {
      setDispatchError('Enter a valid Tracking ID / AWB (at least 4 characters) before dispatching.');
      return;
    }
    setDispatchError('');
    updateOrderDispatch(order.id, {
      adminStatus: statusInput,
      courier: courierInput,
      awb: cleanTracking,
      eta: etaInput,
    });
  };

  const handleQuickStepClick = (stepKey) => {
    if (!order) return;
    setStatusInput(stepKey);
    updateOrderStatus(order.id, stepKey);
  };

  const handleSaveDeliveryOutcome = (e) => {
    e.preventDefault();
    if (!order) return;
    updateOrderDispatch(order.id, {
      adminStatus: 'Delivered',
      deliveryOutcome,
      deliveryNote,
    });
  };

  const activeStepIdx = order ? getStepIndex(order.adminStatus) : 0;
  const totalUnits = order ? order.items.reduce((s, i) => s + i.qty, 0) : 0;
  const gstIncluded = order ? Math.round((order.subtotal - (order.discount || 0)) * 0.05) : 0;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={order ? `Order #${order.id} — Merchant Console | Pistara` : 'Order Not Found — Pistara'}
        description="Pistara merchant order details, tracking, and dispatch management."
        path={`/admin/orders/${orderId || ''}`}
        robots="noindex, nofollow"
      />

      {/* Sticky Sidebar */}
      <aside className="lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-light-primary text-light-on-primary flex flex-col justify-between p-4 lg:p-5 shrink-0 print:hidden">
        <div className="flex flex-col gap-4 lg:gap-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-primary-container">
            <Link to="/admin" className="flex items-center gap-3 min-w-0">
              <BrandLogo variant="mark" className="w-10 h-10" />
              <div className="min-w-0">
                <span className="font-headline text-headline-sm block leading-none truncate">Pistara</span>
                <span className="text-label-sm text-light-on-primary-container">Merchant Console</span>
              </div>
            </Link>
            <Link
              to="/admin"
              className="lg:hidden px-3 py-1.5 rounded bg-gold-accent text-light-primary text-label-sm font-semibold shrink-0"
            >
              Dashboard
            </Link>
          </div>

          <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            <Link
              to="/admin"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-label-md text-light-on-primary/90 hover:bg-light-primary-container hover:text-light-on-primary whitespace-nowrap transition-colors"
            >
              <Icon name="arrow_back" className="text-title-md" />
              <span>Back to Dashboard</span>
            </Link>
            <Link
              to="/admin#orders"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-label-md bg-gold-accent text-light-primary font-semibold whitespace-nowrap"
            >
              <Icon name="receipt_long" className="text-title-md" />
              <span>Order Details</span>
            </Link>
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-light-primary-container">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-gold-accent text-light-primary text-label-md font-semibold hover:bg-light-secondary-container transition-colors"
          >
            <Icon name="storefront" className="text-title-md" />
            <span>View Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20 print:static">
          <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5">
              <Link to="/admin" className="hover:text-light-primary transition-colors">Dashboard</Link>
              <span>/</span>
              <Link to="/admin#orders" className="hover:text-light-primary transition-colors">Orders</Link>
              <span>/</span>
              <span className="text-light-on-surface font-medium tabular-nums">
                {order ? `#${order.id}` : 'Not Found'}
              </span>
            </nav>

            {order && (
              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <Icon name="print" className="text-title-sm" />
                  <span>Print</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1180px] w-full mx-auto flex flex-col gap-6">
          {!order ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="search_off" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Order Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find order <strong className="tabular-nums">#{orderId}</strong> in your merchant queue.
              </p>
              <Link
                to="/admin"
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Return to Dashboard
              </Link>
            </div>
          ) : (
            <>
              {/* Title & Quick Meta Badges */}
              <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface tabular-nums">
                      Order #{order.id}
                    </h1>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                        order.paymentStatus.startsWith('PAID')
                          ? 'bg-success/10 text-success border border-success/25'
                          : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                        order.adminStatus === 'Delivered'
                          ? 'bg-success text-on-success'
                          : order.adminStatus === 'Dispatched'
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-warning text-on-warning'
                      }`}
                    >
                      {order.adminStatus}
                    </span>
                  </div>
                  <p className="text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                    Placed on {order.date} at {order.time} · {totalUnits} unit{totalUnits === 1 ? '' : 's'} · {order.city}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="block text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    Order Total
                  </span>
                  <span className="font-headline text-headline-md text-light-primary font-semibold tabular-nums">
                    {formatINR(order.total)}
                  </span>
                </div>
              </section>

              {/* Interactive 3-Stage Fulfillment Progress */}
              <section
                aria-label="Fulfillment progress"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {FULFILLMENT_STEPS.map((step, idx) => {
                    const completed = idx < activeStepIdx || order.adminStatus === 'Delivered';
                    const current = idx === activeStepIdx && order.adminStatus !== 'Delivered';
                    return (
                      <button
                        key={step.key}
                        type="button"
                        aria-pressed={order.adminStatus === step.key}
                        onClick={() => handleQuickStepClick(step.key)}
                        className={`flex items-center gap-3 p-3.5 rounded-md border text-left transition-all ${
                          current
                            ? 'border-2 border-light-primary bg-light-secondary-container/35'
                            : completed
                            ? 'border-success/40 bg-success/5'
                            : 'border-light-outline-variant bg-light-surface-container-low/50 hover:border-light-primary'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            current
                              ? 'bg-light-primary text-gold-accent'
                              : completed
                              ? 'bg-success text-on-success'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          <Icon name={step.icon} className="text-title-md" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-title-sm font-semibold text-light-on-surface">
                            {idx + 1}. {step.label}
                          </span>
                          <span className="block text-label-sm text-light-on-surface-variant truncate">
                            {step.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Stage-Specific Fulfillment Action Panel */}
              {order.adminStatus === 'Packing' && (
                <section
                  id="packing"
                  aria-label="Packing stage"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-warning/15 text-warning flex items-center justify-center shrink-0">
                      <Icon name="inventory_2" className="text-title-md" />
                    </span>
                    <div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Currently Packing
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                        Verify all {totalUnits} unit{totalUnits === 1 ? '' : 's'} are nitrogen-sealed and tamper-proof. Once ready, move to Dispatched to enter courier &amp; tracking ID.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickStepClick('Dispatched')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 print:hidden"
                  >
                    <span>Move to Dispatched</span>
                    <Icon name="arrow_forward" className="text-title-sm" />
                  </button>
                </section>
              )}

              {order.adminStatus === 'Dispatched' && (
                <section
                  id="dispatch"
                  aria-label="Tracking and Dispatch Management"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-light-outline-variant mb-5">
                    <div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-2">
                        <Icon name="local_shipping" className="text-title-lg text-light-primary" />
                        Tracking &amp; Dispatch
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                        Assign courier partner, enter tracking ID, and manage live shipment checkpoints directly here.
                      </p>
                    </div>
                    {order.awb && (
                      <button
                        type="button"
                        onClick={handleCopyAwb}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-low text-label-sm font-semibold text-light-primary hover:border-light-primary tabular-nums"
                      >
                        <span>AWB: {order.awb}</span>
                        <Icon name="content_copy" className="text-[14px]" />
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveDispatch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">
                        Update Status
                      </span>
                      <select
                        aria-label="Update fulfillment status"
                        value={statusInput}
                        onChange={(e) => {
                          setStatusInput(e.target.value);
                          setDispatchError('');
                        }}
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-sm font-medium focus:border-light-primary"
                      >
                        <option value="Packing">Packing (Hand-Packed)</option>
                        <option value="Dispatched">Dispatched (In Transit)</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">
                        Courier Partner
                      </span>
                      <select
                        aria-label="Courier partner"
                        value={courierInput}
                        onChange={(e) => setCourierInput(e.target.value)}
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary"
                      >
                        {COURIER_OPTIONS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">
                        Tracking ID / AWB
                      </span>
                      <input
                        type="text"
                        aria-label="Enter tracking ID or AWB number"
                        aria-invalid={Boolean(dispatchError)}
                        value={trackingInput}
                        onChange={(e) => {
                          setTrackingInput(e.target.value);
                          setDispatchError('');
                        }}
                        placeholder="e.g. 7894512034"
                        className={`rounded-md border bg-light-surface px-3 py-2.5 text-body-sm tabular-nums focus:border-light-primary ${
                          dispatchError ? 'border-light-error' : 'border-light-outline-variant'
                        }`}
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">
                        Estimated Delivery (ETA)
                      </span>
                      <input
                        type="text"
                        aria-label="Estimated delivery date and time"
                        value={etaInput}
                        onChange={(e) => setEtaInput(e.target.value)}
                        placeholder="e.g. 23 Dec · By 6:00 PM"
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary"
                      />
                    </label>

                    {dispatchError && (
                      <p role="alert" className="md:col-span-2 lg:col-span-4 text-body-sm text-light-error font-medium">
                        {dispatchError}
                      </p>
                    )}

                    <div className="md:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/60 print:hidden">
                      <span className="text-body-sm text-light-on-surface-variant">
                        Courier: <strong className="text-light-on-surface">{order.courier}</strong> · ETA:{' '}
                        <span className="text-success font-medium">{order.eta}</span>
                      </span>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
                      >
                        <Icon name="save" className="text-title-sm" />
                        <span>Save Dispatch &amp; Tracking</span>
                      </button>
                    </div>
                  </form>

                  {/* Embedded Shipment Checkpoints */}
                  <div className="mt-5 pt-5 border-t border-light-outline-variant">
                    <h3 className="text-title-sm font-semibold text-light-on-surface mb-3">
                      Shipment Timeline
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-body-sm">
                      <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                        <Icon name="check_circle" filled className="text-title-md text-success shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-light-on-surface">Order Placed &amp; Packed</p>
                          <p className="text-label-sm text-light-on-surface-variant tabular-nums">
                            {order.date} · {order.time}
                          </p>
                        </div>
                      </div>
                      <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                        <Icon name="verified" className="text-title-md text-success shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-light-on-surface">Nitrogen Seal Verified</p>
                          <p className="text-label-sm text-light-on-surface-variant">
                            Delhi NCR Cold-Chain Hub · 18°C
                          </p>
                        </div>
                      </div>
                      <div className="p-3 rounded-md bg-light-secondary-container/40 border border-light-secondary/40 flex items-start gap-2.5">
                        <Icon name="local_shipping" className="text-title-md text-light-primary shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-semibold text-light-on-surface truncate">
                            In Transit · {order.courier}
                          </p>
                          <p className="text-label-sm text-light-on-surface-variant tabular-nums truncate">
                            AWB {order.awb} · {order.eta}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {order.adminStatus === 'Delivered' && (
                <section
                  id="delivery"
                  aria-label="Delivery Outcome"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-light-outline-variant mb-5">
                    <div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Delivery Outcome
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                        Record whether the final delivery succeeded or failed, with an optional note.
                      </p>
                    </div>
                    {order.awb && (
                      <span className="px-3 py-1 rounded-md bg-light-surface-container text-label-sm text-light-on-surface-variant tabular-nums">
                        {order.courier} · AWB {order.awb}
                      </span>
                    )}
                  </div>

                  <form onSubmit={handleSaveDeliveryOutcome} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Choose delivery outcome">
                      <button
                        type="button"
                        aria-pressed={deliveryOutcome === 'success'}
                        onClick={() => setDeliveryOutcome('success')}
                        className={`p-4 rounded-lg border-2 text-left flex items-start gap-3 transition-all ${
                          deliveryOutcome === 'success'
                            ? 'border-success bg-success/5'
                            : 'border-light-outline-variant hover:border-success/60'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            deliveryOutcome === 'success'
                              ? 'bg-success text-on-success'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          <Icon name="check_circle" className="text-title-lg" />
                        </span>
                        <div>
                          <span className="block text-title-sm font-semibold text-light-on-surface">
                            Delivery Successful
                          </span>
                          <span className="block text-body-sm text-light-on-surface-variant mt-0.5">
                            Order was safely handed over to the customer with seal intact.
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-pressed={deliveryOutcome === 'failed'}
                        onClick={() => setDeliveryOutcome('failed')}
                        className={`p-4 rounded-lg border-2 text-left flex items-start gap-3 transition-all ${
                          deliveryOutcome === 'failed'
                            ? 'border-light-error bg-light-error-container/30'
                            : 'border-light-outline-variant hover:border-light-error/60'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            deliveryOutcome === 'failed'
                              ? 'bg-light-error text-light-on-error'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          <Icon name="cancel" className="text-title-lg" />
                        </span>
                        <div>
                          <span className="block text-title-sm font-semibold text-light-on-surface">
                            Delivery Failed
                          </span>
                          <span className="block text-body-sm text-light-on-surface-variant mt-0.5">
                            Customer unavailable, address issue, or refused—needs reattempt or return.
                          </span>
                        </div>
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end print:hidden">
                      <label className="flex-1 flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">
                          Delivery Note / Reason (Optional)
                        </span>
                        <input
                          type="text"
                          value={deliveryNote}
                          onChange={(e) => setDeliveryNote(e.target.value)}
                          placeholder={
                            deliveryOutcome === 'failed'
                              ? 'e.g. Customer unreachable, reschedule tomorrow'
                              : 'e.g. Received by family member at gate'
                          }
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary"
                        />
                      </label>
                      <button
                        type="submit"
                        className={`px-5 py-2.5 rounded-md text-label-md font-semibold transition-colors whitespace-nowrap ${
                          deliveryOutcome === 'failed'
                            ? 'bg-light-error text-light-on-error hover:opacity-95'
                            : 'bg-success text-on-success hover:opacity-95'
                        }`}
                      >
                        {deliveryOutcome === 'failed' ? 'Save Failed Status' : 'Save Delivery Success'}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* Main 2-Column Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Items & Payment */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
                    <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Order Items ({order.items.length})
                      </h2>
                      <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                        {totalUnits} total unit{totalUnits === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div className="divide-y divide-light-outline-variant">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="p-5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              width={64}
                              height={64}
                              loading="lazy"
                              decoding="async"
                              className="w-16 h-16 rounded-md object-cover shrink-0 border border-light-outline-variant bg-light-surface-container-low"
                            />
                            <div className="min-w-0">
                              <p className="text-title-sm font-semibold text-light-on-surface leading-snug">
                                {item.name}
                              </p>
                              <p className="text-body-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                                Unit price: {formatINR(item.price)} · Qty: {item.qty}
                              </p>
                            </div>
                          </div>
                          <span className="text-title-md font-semibold text-light-primary tabular-nums shrink-0">
                            {formatINR(item.price * item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-3 border-b border-light-outline-variant mb-4">
                      Payment Breakdown
                    </h2>
                    <div className="flex flex-col gap-2.5 text-body-sm tabular-nums">
                      <div className="flex justify-between text-light-on-surface-variant">
                        <span>Items Subtotal</span>
                        <span>{formatINR(order.subtotal)}</span>
                      </div>
                      {order.discount > 0 && (
                        <div className="flex justify-between text-success font-medium">
                          <span>Coupon Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                          <span>−{formatINR(order.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-light-on-surface-variant">
                        <span>GST (5% Included)</span>
                        <span>{formatINR(gstIncluded)}</span>
                      </div>
                      <div className="flex justify-between text-light-on-surface-variant">
                        <span>Shipping &amp; Cold-Chain Handling</span>
                        <span>{order.shipping === 0 ? 'Free' : formatINR(order.shipping)}</span>
                      </div>
                      <div className="flex justify-between text-light-on-surface-variant">
                        <span>Payment Method</span>
                        <span className="font-medium text-light-on-surface">
                          Cashfree · {order.paymentMethod} ({order.paymentStatus})
                        </span>
                      </div>
                      <div className="flex justify-between text-title-lg font-semibold text-light-primary pt-3 mt-1 border-t border-light-outline-variant">
                        <span>Grand Total</span>
                        <span>{formatINR(order.total)}</span>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right: Customer & Address */}
                <aside className="lg:col-span-4 flex flex-col gap-6">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 shadow-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Customer
                    </h2>
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full bg-light-primary text-gold-accent font-semibold text-label-md flex items-center justify-center shrink-0"
                      >
                        {order.customer
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((n) => n[0]?.toUpperCase() || '')
                          .join('')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-title-sm font-semibold text-light-on-surface truncate">
                          {order.customer}
                        </p>
                        <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                          {order.phone}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1 print:hidden">
                      <a
                        href={`tel:${order.phone.replace(/\s+/g, '')}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium hover:border-light-primary transition-colors"
                      >
                        <Icon name="call" className="text-body-md" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/${order.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-success text-on-success text-label-sm font-medium hover:opacity-95 transition-opacity"
                      >
                        <Icon name="chat" className="text-body-md" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2 text-body-sm shadow-sm">
                    <div className="flex items-center justify-between pb-2.5 border-b border-light-outline-variant">
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Delivery Address
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-on-surface-variant">
                        {order.addressLabel || 'Home'}
                      </span>
                    </div>
                    <p className="text-light-on-surface leading-relaxed mt-1">{order.address}</p>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2.5 text-body-sm shadow-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Order Metadata
                    </h2>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">Order ID</span>
                      <span className="font-semibold text-light-on-surface tabular-nums">#{order.id}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">City</span>
                      <span className="font-medium text-light-on-surface">{order.city}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">Coupon</span>
                      <span className="font-medium text-light-on-surface">{order.couponCode || 'None'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">Placed</span>
                      <span className="font-medium text-light-on-surface tabular-nums">{order.date}</span>
                    </div>
                  </section>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
