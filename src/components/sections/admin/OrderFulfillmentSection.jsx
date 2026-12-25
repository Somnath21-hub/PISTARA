import React, { useState, useEffect } from 'react';
import Icon from '../../Icon';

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

export default function OrderFulfillmentSection({
  order,
  totalUnits,
  onUpdateOrderStatus,
  onUpdateOrderDispatch,
  onShowToast,
}) {
  const [statusInput, setStatusInput] = useState(order.adminStatus || 'Packing');
  const [courierInput, setCourierInput] = useState(order.courier || COURIER_OPTIONS[0]);
  const [trackingInput, setTrackingInput] = useState(order.awb || '');
  const [etaInput, setEtaInput] = useState(order.eta || '');
  const [deliveryOutcome, setDeliveryOutcome] = useState(order.deliveryOutcome || 'success');
  const [deliveryNote, setDeliveryNote] = useState(order.deliveryNote || '');
  const [dispatchError, setDispatchError] = useState('');

  useEffect(() => {
    setStatusInput(order.adminStatus);
    setCourierInput(order.courier || COURIER_OPTIONS[0]);
    setTrackingInput(order.awb || '');
    setEtaInput(order.eta || '');
    setDeliveryOutcome(order.deliveryOutcome || 'success');
    setDeliveryNote(order.deliveryNote || '');
    setDispatchError('');
  }, [order]);

  const activeStepIdx = getStepIndex(order.adminStatus);

  const handleCopyAwb = () => {
    const code = trackingInput.trim() || order.awb;
    if (!code) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    onShowToast(`Copied Tracking ID ${code}`);
  };

  const handleQuickStepClick = (stepKey) => {
    setStatusInput(stepKey);
    onUpdateOrderStatus(order.id, stepKey);
  };

  const handleSaveDispatch = (e) => {
    e.preventDefault();
    const cleanTracking = trackingInput.trim();
    if ((statusInput === 'Dispatched' || statusInput === 'Delivered') && cleanTracking.length < 4) {
      setDispatchError('Enter a valid Tracking ID / AWB (at least 4 characters) before dispatching.');
      return;
    }
    setDispatchError('');
    onUpdateOrderDispatch(order.id, {
      adminStatus: statusInput,
      courier: courierInput,
      awb: cleanTracking,
      eta: etaInput,
    });
  };

  const handleSaveDeliveryOutcome = (e) => {
    e.preventDefault();
    onUpdateOrderDispatch(order.id, {
      adminStatus: 'Delivered',
      deliveryOutcome,
      deliveryNote,
    });
  };

  return (
    <>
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
    </>
  );
}
