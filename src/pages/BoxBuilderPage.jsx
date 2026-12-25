import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Icon from '../components/Icon';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { BOX_BUILDER_ITEMS, formatINR } from '../data/catalog';

const BOX_SIZES = [
  {
    slots: 4,
    base: 1199,
    weightLabel: '600g',
    tier: 'Classic',
    name: '4-Compartment Classic',
    gridClass: 'grid-cols-2',
  },
  {
    slots: 6,
    base: 1699,
    weightLabel: '900g',
    tier: 'Royal',
    name: '6-Compartment Royal',
    gridClass: 'grid-cols-2 sm:grid-cols-3',
  },
  {
    slots: 9,
    base: 2499,
    weightLabel: '1.35kg',
    tier: 'Heritage',
    name: '9-Compartment Heritage',
    gridClass: 'grid-cols-3',
  },
];

const PACKAGING_OPTS = [
  {
    id: 'velvet',
    label: 'Forest Velvet',
    sub: 'Included',
    extra: 0,
    trayClass: 'box-grain-forest',
    headerTextClass: 'text-light-on-primary',
    emptyClass: 'border-gold-accent/45 bg-black/20 text-light-on-primary-container',
    swatchClass: 'bg-light-primary border-gold-accent',
  },
  {
    id: 'gold-foil',
    label: 'Gold Foil',
    sub: '+₹150',
    extra: 150,
    trayClass: 'box-grain-gold',
    headerTextClass: 'text-light-tertiary',
    emptyClass: 'border-light-tertiary/35 bg-white/40 text-light-tertiary',
    swatchClass: 'bg-gold-accent border-light-secondary',
  },
  {
    id: 'teak',
    label: 'Teakwood',
    sub: '+₹350',
    extra: 350,
    trayClass: 'box-grain-teak',
    headerTextClass: 'text-light-secondary-container',
    emptyClass: 'border-gold-accent/45 bg-black/20 text-light-secondary-container',
    swatchClass: 'bg-light-tertiary border-gold-accent',
  },
];

const INITIAL_SLOTS = [
  BOX_BUILDER_ITEMS[0],
  BOX_BUILDER_ITEMS[1],
  BOX_BUILDER_ITEMS[2],
  BOX_BUILDER_ITEMS[3],
  BOX_BUILDER_ITEMS[4],
  BOX_BUILDER_ITEMS[6],
  null,
  null,
  null,
];

export default function BoxBuilderPage() {
  const { addToCart, showToast } = useStore();
  const navigate = useNavigate();

  const [size, setSize] = useState(BOX_SIZES[1]);
  const [pkg, setPkg] = useState(PACKAGING_OPTS[0]);
  const [slotData, setSlotData] = useState(INITIAL_SLOTS);
  const [recipient, setRecipient] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [boxQty, setBoxQty] = useState(1);

  const activeSlots = slotData.slice(0, size.slots);
  const filledSlots = activeSlots.filter(Boolean);
  const filledCount = filledSlots.length;
  const isComplete = filledCount === size.slots;

  const itemCounts = useMemo(() => {
    const counts = {};
    for (const s of activeSlots) {
      if (s) counts[s.id] = (counts[s.id] || 0) + 1;
    }
    return counts;
  }, [activeSlots]);

  const extraSum = filledSlots.reduce((sum, item) => sum + (item.extra || 0), 0);
  const unitPrice = size.base + extraSum + pkg.extra;
  const totalPrice = unitPrice * boxQty;

  const handleSizeChange = (newSize) => {
    setSize(newSize);
  };

  const handleAddItem = (item) => {
    const emptyIdx = activeSlots.findIndex((s) => !s);
    if (emptyIdx !== -1) {
      const updated = [...slotData];
      updated[emptyIdx] = item;
      setSlotData(updated);
      return;
    }

    const nextSize = BOX_SIZES.find((s) => s.slots > size.slots);
    if (nextSize) {
      const updated = [...slotData];
      updated[size.slots] = item;
      setSize(nextSize);
      setSlotData(updated);
      showToast(`Expanded to ${nextSize.name} and added ${item.short}`);
      return;
    }

    showToast(`Box is full (${size.slots}/${size.slots}). Remove an item with − first.`, 'warning');
  };

  const handleRemoveItem = (itemId) => {
    let removeIdx = -1;
    for (let i = size.slots - 1; i >= 0; i--) {
      if (slotData[i]?.id === itemId) {
        removeIdx = i;
        break;
      }
    }
    if (removeIdx === -1) return;
    const updated = [...slotData];
    updated[removeIdx] = null;
    setSlotData(updated);
  };

  const handleClearSlot = (idx) => {
    const updated = [...slotData];
    updated[idx] = null;
    setSlotData(updated);
  };

  const handleClearAll = () => {
    setSlotData((prev) => prev.map((s, idx) => (idx < size.slots ? null : s)));
  };

  const handleSurpriseMe = () => {
    const pool = [...BOX_BUILDER_ITEMS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setSlotData((prev) => prev.map((s, idx) => (idx < size.slots ? pool[idx % pool.length] : s)));
  };

  const buildCartPayload = () => {
    const summary = filledSlots.map((s) => s.short).slice(0, 4).join(', ');
    return {
      key: `studio-${size.slots}-${pkg.id}-${filledSlots.map((s) => s.id).join('-')}`,
      name: `Custom ${size.name} (${pkg.label})`,
      weight: size.weightLabel,
      price: unitPrice,
      image: '/images/hero-build-box.webp',
      meta: [recipient ? `For ${recipient}` : '', `${summary}${filledSlots.length > 4 ? '…' : ''}`]
        .filter(Boolean)
        .join(' · '),
    };
  };

  const handleAddToBag = () => {
    if (!isComplete) {
      showToast(`Please fill ${size.slots - filledCount} more compartment(s)`, 'warning');
      return;
    }
    addToCart(buildCartPayload(), boxQty, true);
  };

  const handleBuyNow = () => {
    if (!isComplete) {
      showToast(`Please fill ${size.slots - filledCount} more compartment(s)`, 'warning');
      return;
    }
    addToCart(buildCartPayload(), boxQty, false);
    navigate('/checkout');
  };

  return (
    <StoreLayout announcementVariant="builder" hideFooter extraBottomPad>
      <SEOHead
        title="Build Your Own Dry Fruit Gift Box — Pistara"
        description="Customise your luxury dry fruit gift box with 4, 6, or 9 compartments of Mamra almonds, W180 cashews, saffron pistachios, dates, figs & personalised gift notes."
        path="/build-box"
        image="/images/hero-build-box.webp"
      />

      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 pb-24 lg:pb-16">
        {/* Clean Header */}
        <div className="pb-6 border-b border-light-outline-variant mb-8">
          <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mb-2">
            <Link to="/" className="hover:text-light-primary transition-colors">Home</Link>
            <span>/</span>
            <span className="text-light-on-surface">Build Your Box</span>
          </nav>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
            Build Your Own Dry Fruit Box
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-1">
            Pick your box size, add dry fruits with + / −, and finish with a personal gift note.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Clean 3-Step Builder */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Step 1: Size & Finish */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                1. Box Size &amp; Finish
              </h2>

              <div className="grid grid-cols-3 gap-3">
                {BOX_SIZES.map((s) => {
                  const selected = size.slots === s.slots;
                  return (
                    <button
                      key={s.slots}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSizeChange(s)}
                      className={`p-3.5 sm:p-4 rounded-md text-left transition-all ${
                        selected
                          ? 'border-2 border-light-primary bg-light-surface-container-low'
                          : 'border border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <span className={`block text-title-sm font-semibold ${selected ? 'text-light-primary' : 'text-light-on-surface'}`}>
                        {s.slots} Slots
                      </span>
                      <span className="block text-body-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                        {s.weightLabel}
                      </span>
                      <span className="block text-label-md font-semibold text-light-primary mt-2 tabular-nums">
                        {formatINR(s.base)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {PACKAGING_OPTS.map((opt) => {
                  const selected = pkg.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPkg(opt)}
                      className={`flex items-center gap-2.5 p-3 rounded-md text-left transition-all ${
                        selected
                          ? 'border-2 border-light-primary bg-light-surface-container-low'
                          : 'border border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <span aria-hidden="true" className={`w-5 h-5 rounded-full border-2 shrink-0 ${opt.swatchClass}`} />
                      <div className="min-w-0">
                        <span className="block text-label-sm font-semibold text-light-on-surface truncate">
                          {opt.label}
                        </span>
                        <span className="block text-label-sm text-light-on-surface-variant tabular-nums">
                          {opt.sub}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Dry Fruits Picker */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    2. Pick Dry Fruits
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                    {filledCount} of {size.slots} compartments filled · 150g each
                  </p>
                </div>
                <div className="flex items-center gap-3 text-label-sm">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-light-on-surface-variant hover:text-light-error transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleSurpriseMe}
                    className="px-3 py-1.5 rounded-full border border-light-outline-variant text-light-primary hover:border-light-primary transition-colors font-medium"
                  >
                    Surprise Me
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {BOX_BUILDER_ITEMS.map((item) => {
                  const count = itemCounts[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 transition-all ${
                        count > 0
                          ? 'border-light-primary bg-light-surface-container-lowest shadow-sm'
                          : 'border-light-outline-variant bg-light-surface-container-low/50 hover:border-light-primary'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          width={76}
                          height={76}
                          loading="lazy"
                          decoding="async"
                          className="w-[76px] h-[76px] rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-title-sm font-semibold text-light-on-surface leading-snug">
                            {item.name}
                          </p>
                          <p className="text-body-sm text-light-on-surface-variant truncate">
                            {item.origin}
                          </p>
                          <p
                            className={`text-label-md font-semibold tabular-nums mt-0.5 ${
                              item.extra > 0 ? 'text-light-secondary' : 'text-success'
                            }`}
                          >
                            {item.extra > 0 ? `+₹${item.extra}` : 'Included'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant/60">
                        <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                          {count > 0 ? `${count * 150}g` : '150g / slot'}
                        </span>
                        <div
                          className="inline-flex items-center border border-light-outline-variant rounded-md bg-light-surface-container-lowest overflow-hidden shrink-0"
                          role="group"
                          aria-label={`${item.name} compartment count`}
                        >
                          <button
                            type="button"
                            disabled={count === 0}
                            aria-label={`Remove one ${item.name} compartment`}
                            onClick={() => handleRemoveItem(item.id)}
                            className="w-10 h-10 flex items-center justify-center text-title-lg font-semibold hover:bg-light-surface-container disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            −
                          </button>
                          <span
                            className="w-9 text-center text-title-sm font-semibold tabular-nums text-light-primary"
                            aria-live="polite"
                          >
                            {count}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.name} compartment`}
                            onClick={() => handleAddItem(item)}
                            className="w-10 h-10 flex items-center justify-center text-title-lg font-semibold bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-all"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Optional Gift Note */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                3. Gift Note <span className="text-body-md font-body font-normal text-light-on-surface-variant">(Optional)</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Recipient Name</span>
                  <input
                    type="text"
                    value={recipient}
                    maxLength={40}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="e.g. Mehta Family"
                    className="rounded border border-light-outline-variant px-3 py-2.5 text-body-sm focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Short Message</span>
                  <input
                    type="text"
                    value={giftNote}
                    maxLength={120}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Wishing you health & joy!"
                    className="rounded border border-light-outline-variant px-3 py-2.5 text-body-sm focus:border-light-primary"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* RIGHT: Clean Live Box Preview */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24 shadow-sm">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Your {size.tier} Box
              </h2>
              <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                {filledCount}/{size.slots} · {size.weightLabel}
              </span>
            </div>

            {/* Tray */}
            <div className={`rounded-xl border border-gold-accent/60 p-4 sm:p-5 shadow-inner ${pkg.trayClass}`}>
              <div className={`grid ${size.gridClass} gap-2.5`}>
                {activeSlots.map((item, idx) => {
                  if (!item) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className={`h-28 sm:h-32 rounded-lg border-2 border-dashed flex items-center justify-center ${pkg.emptyClass}`}
                      >
                        <span className="text-label-sm font-medium">Slot {idx + 1}</span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={`slot-${idx}-${item.id}`}
                      className="relative h-28 sm:h-32 rounded-lg overflow-hidden border border-white/60 bg-light-surface-container-lowest"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        width={400}
                        height={300}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2 py-1.5 pt-5"
                      >
                        <span className="block text-label-sm font-semibold text-white truncate">
                          {item.short}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name} from slot ${idx + 1}`}
                        onClick={() => handleClearSlot(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white hover:bg-light-error flex items-center justify-center transition-colors"
                      >
                        <Icon name="close" className="text-[14px]" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {(recipient || giftNote) && (
              <div className="px-4 py-3 rounded-md bg-light-surface-container-low border border-dashed border-gold-accent text-body-sm">
                {recipient && <p className="font-headline text-title-lg text-light-primary">For {recipient}</p>}
                {giftNote && <p className="italic text-light-on-surface-variant mt-0.5">“{giftNote}”</p>}
              </div>
            )}

            {/* Totals & Qty */}
            <div className="flex flex-col gap-2 text-body-sm border-t border-light-outline-variant pt-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">{size.name}</span>
                <span className="font-medium">{formatINR(size.base)}</span>
              </div>
              {extraSum > 0 && (
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Premium Selections</span>
                  <span className="font-medium">{formatINR(extraSum)}</span>
                </div>
              )}
              {pkg.extra > 0 && (
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">{pkg.label} Finish</span>
                  <span className="font-medium">{formatINR(pkg.extra)}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-3 mt-1 border-t border-light-outline-variant">
                <div className="inline-flex items-center border border-light-outline-variant rounded bg-light-surface">
                  <button
                    type="button"
                    aria-label="Decrease box quantity"
                    onClick={() => setBoxQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center hover:bg-light-surface-container"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-label-md font-semibold tabular-nums">{boxQty}</span>
                  <button
                    type="button"
                    aria-label="Increase box quantity"
                    onClick={() => setBoxQty((q) => q + 1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-light-surface-container"
                  >
                    +
                  </button>
                </div>
                <span className="font-headline text-headline-sm text-light-primary font-semibold">
                  {formatINR(totalPrice)}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 py-3 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors"
              >
                Add to Bag
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors"
              >
                {isComplete ? 'Buy Now' : `Fill ${size.slots - filledCount} More`}
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-label-sm text-light-on-surface-variant tabular-nums">
            {filledCount}/{size.slots} slots
          </p>
          <p className="text-title-lg text-light-primary font-semibold tabular-nums leading-tight">
            {formatINR(totalPrice)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleBuyNow}
          className="px-5 py-3 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container shrink-0"
        >
          {isComplete ? 'Add & Checkout' : `Fill ${size.slots - filledCount} More`}
        </button>
      </div>
    </StoreLayout>
  );
}
