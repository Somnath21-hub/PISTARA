import React, { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { aggregateCustomers } from '../utils/adminCustomers';
import { getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';
import { formatINR } from '../data/catalog';

const CHANNELS = [
  { id: 'WhatsApp', label: 'WhatsApp', icon: 'chat', badgeClass: 'bg-success/10 text-success border-success/25' },
  { id: 'SMS', label: 'SMS', icon: 'sms', badgeClass: 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary/30' },
  { id: 'Email', label: 'Email', icon: 'mail', badgeClass: 'bg-light-primary/10 text-light-primary border-light-primary/20' },
];

const MAX_LENGTH = 600;

export default function AdminCustomerMessagePage() {
  const { customerKey } = useParams();
  const { orders, inventory, coupons, customerMessages, sendCustomerMessage } = useStore();

  const customers = useMemo(() => aggregateCustomers(orders), [orders]);
  const customer = useMemo(
    () => customers.find((c) => c.key === customerKey) || null,
    [customers, customerKey]
  );

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const activeCoupon = useMemo(
    () => coupons.find((c) => c.active) || null,
    [coupons]
  );

  const latestOrder = customer?.orders[0] || null;

  const templates = useMemo(() => {
    if (!customer) return [];
    const firstName = customer.name.split(/\s+/)[0] || customer.name;
    const orderRef = latestOrder ? `#${latestOrder.id}` : 'your order';
    const courierLine = latestOrder?.courier
      ? ` via ${latestOrder.courier}${latestOrder.awb ? ` (AWB ${latestOrder.awb})` : ''}`
      : '';
    const etaLine = latestOrder?.eta ? ` ETA: ${latestOrder.eta}.` : '';
    const couponLine = activeCoupon
      ? `Use code ${activeCoupon.code} for ₹${activeCoupon.discount} off your next Pistara order.`
      : 'Visit pistara.in to explore our fresh harvest collection.';

    return [
      {
        id: 'order-update',
        label: 'Order Update',
        subject: `Update on your Pistara order ${orderRef}`,
        body: `Namaste ${firstName}, your Pistara order ${orderRef} is currently "${latestOrder?.adminStatus || 'in progress'}"${courierLine}.${etaLine} Reply anytime if you need help.`,
      },
      {
        id: 'thank-you',
        label: 'Thank You',
        subject: `Thank you for shopping with Pistara, ${firstName}!`,
        body: `Namaste ${firstName}, thank you for choosing Pistara${customer.orderCount > 1 ? ` for ${customer.orderCount} orders` : ''}! We hope you enjoy the freshness of your dry fruits.`,
      },
      {
        id: 'check-in',
        label: 'Delivery Check-in',
        subject: `How was your Pistara order ${orderRef}?`,
        body: `Hi ${firstName}, checking in on your order ${orderRef} delivered to ${customer.city}. Did everything arrive fresh and sealed properly? We'd love your feedback.`,
      },
      {
        id: 'offer',
        label: 'Special Offer',
        subject: `A special Pistara offer for you, ${firstName}`,
        body: `Namaste ${firstName}, as a valued Pistara customer, ${couponLine}`,
      },
    ];
  }, [customer, latestOrder, activeCoupon]);

  const [channel, setChannel] = useState('WhatsApp');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const history = useMemo(
    () => customerMessages.filter((m) => m.customerKey === customerKey),
    [customerMessages, customerKey]
  );

  const handleApplyTemplate = (tpl) => {
    setSubject(tpl.subject);
    setMessage(tpl.body);
    setError('');
  };

  const handleInsertVariable = (value) => {
    setMessage((prev) => {
      const next = prev ? `${prev}${prev.endsWith(' ') ? '' : ' '}${value}` : value;
      return next.slice(0, MAX_LENGTH);
    });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customer) return;
    if (channel === 'Email' && !subject.trim()) {
      setError('Please enter an email subject line.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter a message of at least 5 characters.');
      return;
    }
    setError('');
    sendCustomerMessage({
      customerKey: customer.key,
      customerName: customer.name,
      channel,
      subject: channel === 'Email' ? subject : '',
      body: message,
    });
    setMessage('');
    setSubject('');
  };

  const waHref = customer
    ? `https://wa.me/${customer.phone.replace(/\D/g, '')}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ''}`
    : '#';

  const activeChannelMeta = CHANNELS.find((c) => c.id === channel) || CHANNELS[0];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={customer ? `Message ${customer.name} — Merchant Console | Pistara` : 'Customer Not Found — Pistara'}
        description="Send a custom message to a Pistara customer."
        path={`/admin/customers/${customerKey || ''}/message`}
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="customer-message"
        customerKey={customerKey}
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Customers', to: '/admin/customers' },
                ...(customer
                  ? [
                      { label: customer.name, to: `/admin/customers/${customer.key}` },
                      { label: 'Send Message' },
                    ]
                  : [{ label: 'Not Found' }]),
              ]}
            />
            {customer && (
              <Link
                to={`/admin/customers/${customer.key}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary transition-colors"
              >
                <Icon name="person" className="text-body-md" />
                <span>View Profile</span>
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1180px] w-full mx-auto flex flex-col gap-6">
          {!customer ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="person_off" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Customer Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find a customer record matching this ID to send a message.
              </p>
              <Link
                to="/admin/customers"
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Back to All Customers
              </Link>
            </div>
          ) : (
            <>
              {/* Title */}
              <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                    Send Custom Message
                  </h1>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Compose and log a personalized message for {customer.name}. Sending is simulated locally until a messaging API is connected (or launch WhatsApp directly).
                  </p>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Composer */}
                <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-5">
                  {/* Channel Selector */}
                  <div>
                    <span className="block text-label-md font-semibold text-light-on-surface mb-2">
                      Channel
                    </span>
                    <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Choose message channel">
                      {CHANNELS.map((ch) => {
                        const active = channel === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setChannel(ch.id);
                              setError('');
                            }}
                            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md border text-label-md font-medium transition-all ${
                              active
                                ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                                : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                            }`}
                          >
                            <Icon name={ch.icon} className="text-title-md" />
                            <span>{ch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Templates */}
                  <div>
                    <span className="block text-label-md font-semibold text-light-on-surface mb-2">
                      Quick Templates
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {templates.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleApplyTemplate(tpl)}
                          className="px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface text-label-sm font-medium text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors"
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {channel === 'Email' && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">
                          Subject
                        </span>
                        <input
                          type="text"
                          value={subject}
                          onChange={(e) => {
                            setSubject(e.target.value);
                            setError('');
                          }}
                          placeholder={`Update on your Pistara order ${latestOrder ? `#${latestOrder.id}` : ''}`}
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary"
                        />
                      </label>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor="custom-message-input" className="text-label-md font-medium text-light-on-surface">
                          Message
                        </label>
                        <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                          {message.length}/{MAX_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id="custom-message-input"
                        rows={5}
                        maxLength={MAX_LENGTH}
                        aria-invalid={Boolean(error)}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          setError('');
                        }}
                        placeholder={`Write a custom message for ${customer.name}...`}
                        className={`rounded-md border bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary resize-y ${
                          error ? 'border-light-error' : 'border-light-outline-variant'
                        }`}
                      />
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-label-sm text-light-on-surface-variant">Insert:</span>
                        <button
                          type="button"
                          onClick={() => handleInsertVariable(customer.name.split(/\s+/)[0])}
                          className="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-primary hover:bg-light-secondary-container transition-colors"
                        >
                          + First Name
                        </button>
                        {latestOrder && (
                          <button
                            type="button"
                            onClick={() => handleInsertVariable(`#${latestOrder.id}`)}
                            className="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-primary hover:bg-light-secondary-container transition-colors"
                          >
                            + Order ID
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleInsertVariable(customer.city)}
                          className="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-primary hover:bg-light-secondary-container transition-colors"
                        >
                          + City
                        </button>
                        {activeCoupon && (
                          <button
                            type="button"
                            onClick={() => handleInsertVariable(activeCoupon.code)}
                            className="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-primary hover:bg-light-secondary-container transition-colors"
                          >
                            + Coupon ({activeCoupon.code})
                          </button>
                        )}
                      </div>
                    </div>

                    {error && (
                      <p role="alert" className="text-body-sm text-light-error font-medium">
                        {error}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-light-outline-variant">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
                      >
                        <Icon name="send" className="text-title-sm" />
                        <span>Send via {channel}</span>
                      </button>

                      {channel === 'WhatsApp' && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-success text-success text-label-md font-semibold hover:bg-success/5 transition-colors"
                        >
                          <Icon name="open_in_new" className="text-title-sm" />
                          <span>Open in WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </form>
                </section>

                {/* Right: Recipient Card, Preview & History */}
                <aside className="lg:col-span-5 flex flex-col gap-6">
                  {/* Recipient Summary */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Recipient
                    </h2>
                    <div className="flex items-center gap-3">
                      <img
                        src={customer.avatar}
                        alt={customer.name}
                        width={48}
                        height={48}
                        loading="eager"
                        decoding="sync"
                        className="w-12 h-12 rounded-full object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/admin/customers/${customer.key}`}
                          className="text-title-sm font-semibold text-light-on-surface hover:text-light-primary hover:underline truncate block"
                        >
                          {customer.name}
                        </Link>
                        <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                          {customer.phone} · {customer.city}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-light-outline-variant/60 text-body-sm tabular-nums">
                      <div>
                        <span className="block text-label-sm text-light-on-surface-variant">Orders</span>
                        <span className="font-semibold text-light-on-surface">{customer.orderCount}</span>
                      </div>
                      <div>
                        <span className="block text-label-sm text-light-on-surface-variant">Lifetime Spend</span>
                        <span className="font-semibold text-light-primary">{formatINR(customer.totalSpent)}</span>
                      </div>
                      {latestOrder && (
                        <div className="col-span-2">
                          <span className="block text-label-sm text-light-on-surface-variant">Latest Order</span>
                          <Link
                            to={`/admin/orders/${latestOrder.id}`}
                            className="font-medium text-light-primary hover:underline"
                          >
                            #{latestOrder.id} · {latestOrder.adminStatus}
                          </Link>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Live Preview */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant">
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Live Preview
                      </h2>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-label-sm font-medium ${activeChannelMeta.badgeClass}`}>
                        <Icon name={activeChannelMeta.icon} className="text-[14px]" />
                        {channel}
                      </span>
                    </div>
                    <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 text-body-sm">
                      {channel === 'Email' && (
                        <p className="font-semibold text-light-on-surface pb-2 mb-2 border-b border-light-outline-variant">
                          {subject.trim() || 'Subject line preview'}
                        </p>
                      )}
                      <p className="text-light-on-surface whitespace-pre-wrap leading-relaxed">
                        {message.trim() || 'Start typing or pick a quick template to preview your message here.'}
                      </p>
                      <p className="text-label-sm text-light-on-surface-variant mt-2 text-right">
                        Pistara · Just now
                      </p>
                    </div>
                  </section>

                  {/* Message History */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant">
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Sent History ({history.length})
                      </h2>
                    </div>
                    {history.length === 0 ? (
                      <p className="text-body-sm text-light-on-surface-variant">
                        No messages sent to {customer.name} yet.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
                        {history.map((item) => {
                          const meta = CHANNELS.find((c) => c.id === item.channel) || CHANNELS[0];
                          return (
                            <div
                              key={item.id}
                              className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-label-sm font-medium ${meta.badgeClass}`}>
                                  {item.channel}
                                </span>
                                <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                                  {item.status} · {item.sentAt}
                                </span>
                              </div>
                              {item.subject && (
                                <p className="text-label-md font-semibold text-light-on-surface">
                                  {item.subject}
                                </p>
                              )}
                              <p className="text-body-sm text-light-on-surface whitespace-pre-wrap">
                                {item.body}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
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
