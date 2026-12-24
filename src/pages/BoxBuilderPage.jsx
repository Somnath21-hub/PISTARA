import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Icon from '../components/Icon';
import { useStore } from '../context/StoreContext';
import { BOX_BUILDER_ITEMS, formatINR } from '../data/catalog';

const BOX_SIZES = [
  { slots: 4, base: 1199, weight: '600g Total · Classic', name: '4-Compartment Classic' },
  { slots: 6, base: 1699, weight: '900g Total · Royal', name: '6-Compartment Royal' },
  { slots: 9, base: 2499, weight: '1.35kg Total · Heritage', name: '9-Compartment Heritage' },
];

const PACKAGING_OPTS = [
  { id: 'velvet', label: 'Forest Velvet Box', sub: 'Complimentary', extra: 0 },
  { id: 'gold-foil', label: 'Gold Foil Sleeve', sub: '+₹150', extra: 150 },
  { id: 'teak', label: 'Teakwood Keepsake', sub: '+₹350', extra: 350 },
];

export default function BoxBuilderPage() {
  const { addToCart } = useStore();
  const navigate = useNavigate();

  const [size, setSize] = useState(BOX_SIZES[0]);
  const [pkg, setPkg] = useState(PACKAGING_OPTS[0]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [occasion, setOccasion] = useState('Diwali / Festive');
  const [recipient, setRecipient] = useState('');
  const [giftNote, setGiftNote] = useState('');

  const [slotData, setSlotData] = useState([
    BOX_BUILDER_ITEMS[0],
    BOX_BUILDER_ITEMS[1],
    BOX_BUILDER_ITEMS[2],
    BOX_BUILDER_ITEMS[3],
    BOX_BUILDER_ITEMS[4],
    BOX_BUILDER_ITEMS[6],
    BOX_BUILDER_ITEMS[7],
    BOX_BUILDER_ITEMS[5],
    BOX_BUILDER_ITEMS[0],
  ]);

  const activeSlots = slotData.slice(0, size.slots);
  const extraSum = activeSlots.reduce((sum, item) => sum + item.extra, 0);
  const totalPrice = size.base + extraSum + pkg.extra;

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    if (activeSlot >= newSize.slots) setActiveSlot(0);
  };

  const handlePickItem = (item) => {
    setSlotData((prev) => prev.map((s, idx) => (idx === activeSlot ? item : s)));
    setActiveSlot((prev) => (prev + 1) % size.slots);
  };

  const handleAddAndCheckout = () => {
    const summary = activeSlots.map((s) => s.short).slice(0, 4).join(', ');
    addToCart({
      key: `studio-${size.slots}-${pkg.id}-${activeSlots.map((s) => s.id).join('-')}`,
      name: `Custom ${size.name} (${pkg.label})`,
      weight: size.weight.split('·')[0].trim(),
      price: totalPrice,
      image: '/images/hero-build-box.png',
      meta: `${occasion}${recipient ? ` · For ${recipient}` : ''} · ${summary}${size.slots > 4 ? '…' : ''}`,
    });
    navigate('/checkout');
  };

  const gridColsClass = size.slots === 4 ? 'grid-cols-2 gap-2.5' : 'grid-cols-3 gap-2';

  return (
    <StoreLayout announcementVariant="builder" hideFooter>
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 pb-16">
        {/* Page Title */}
        <div className="pb-6 border-b border-light-outline-variant mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-label-md uppercase tracking-widest text-light-secondary font-semibold">
              Bespoke Gifting Studio
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
              Build Your Own Celebration Box
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Select your keepsake box, fill each compartment with hand-sorted harvests, and add a personalised note.
            </p>
          </div>
          <div className="flex items-center gap-2 text-body-sm bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 rounded shrink-0">
            <Icon name="verified" className="text-light-primary text-title-md" />
            <span>Freshly packed to order · Vacuum-sealed compartments</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 3-Step Studio */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Step 1: Box Size */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                1. Choose Box Size &amp; Compartments
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {BOX_SIZES.map((s) => (
                  <button
                    key={s.slots}
                    type="button"
                    onClick={() => handleSizeChange(s)}
                    className={`p-4 rounded text-left transition-colors ${
                      size.slots === s.slots
                        ? 'border-2 border-light-primary bg-light-surface-container-low'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <span
                      className={`block text-title-sm font-semibold ${
                        size.slots === s.slots ? 'text-light-primary' : 'text-light-on-surface'
                      }`}
                    >
                      {s.slots} Compartments
                    </span>
                    <span className="block text-body-sm text-light-on-surface-variant mt-0.5">
                      {s.weight}
                    </span>
                    <span className="block text-label-md font-semibold mt-2 tabular-nums">
                      {formatINR(s.base)}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Step 2: Fill Compartments */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  2. Pick Your Dry Fruits &amp; Snacks
                </h2>
                <span className="text-label-md text-light-secondary font-medium">
                  Click items below to fill Slot #{activeSlot + 1}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {BOX_BUILDER_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickItem(item)}
                    className="p-2.5 rounded border border-light-outline-variant hover:border-light-primary bg-light-surface-container-low text-left flex flex-col gap-2 transition-colors"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-20 object-cover rounded"
                    />
                    <div>
                      <p className="text-label-md font-semibold text-light-on-surface leading-tight">
                        {item.name}
                      </p>
                      <p
                        className={`text-label-sm tabular-nums mt-0.5 ${
                          item.extra > 0 ? 'text-light-secondary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        150g · {item.extra > 0 ? `+₹${item.extra}` : 'Included'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Step 3: Packaging & Gift Note */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                3. Keepsake Packaging &amp; Gift Message
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PACKAGING_OPTS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-2.5 p-3 rounded cursor-pointer transition-colors ${
                      pkg.id === opt.id
                        ? 'border-2 border-light-primary bg-light-surface-container-low'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <input
                      type="radio"
                      name="box-pkg"
                      checked={pkg.id === opt.id}
                      onChange={() => setPkg(opt)}
                      className="accent-light-primary"
                    />
                    <div>
                      <span className="block text-title-sm font-medium">{opt.label}</span>
                      <span
                        className={`block text-label-sm tabular-nums ${
                          opt.extra > 0 ? 'text-light-secondary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {opt.sub}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Occasion</span>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
                  >
                    <option>Diwali / Festive</option>
                    <option>Wedding &amp; Anniversary</option>
                    <option>Corporate Appreciation</option>
                    <option>Birthday / Housewarming</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Recipient Name (Printed on Card)</span>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="e.g. Mehta Family"
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-label-md">Personalised Gift Note</span>
                <textarea
                  rows={2}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Wishing you health, warmth, and abundance..."
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
                />
              </label>
            </section>
          </div>

          {/* Right Live Preview */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Your Custom Box
              </h2>
              <span className="px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container text-label-sm font-semibold">
                {size.slots} Compartments
              </span>
            </div>

            <div className="p-4 rounded-md bg-light-primary border-2 border-gold-accent/60">
              <div className={`grid ${gridColsClass}`}>
                {activeSlots.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlot(idx)}
                    className={`p-2 rounded bg-light-surface-container-lowest text-left border-2 transition-all ${
                      idx === activeSlot
                        ? 'border-gold-accent scale-[1.02]'
                        : 'border-transparent hover:border-gold-accent/50'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-14 object-cover rounded mb-1.5"
                    />
                    <span className="block text-label-sm font-semibold text-light-on-surface leading-tight truncate">
                      {idx + 1}. {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {(recipient || giftNote) && (
              <div className="p-3.5 rounded bg-light-surface-container-low border border-dashed border-gold-accent text-body-sm">
                <span className="text-label-sm text-light-secondary uppercase tracking-wider block">
                  Gift Card Preview · {occasion}
                </span>
                {recipient && <p className="font-headline text-title-lg text-light-primary mt-1">Dear {recipient},</p>}
                {giftNote && <p className="italic text-light-on-surface-variant mt-0.5">“{giftNote}”</p>}
              </div>
            )}

            <div className="flex flex-col gap-2 text-body-sm border-t border-light-outline-variant pt-4">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">{size.name} Base</span>
                <span className="tabular-nums font-medium">{formatINR(size.base)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Premium Harvest Upgrades</span>
                <span className="tabular-nums font-medium">{formatINR(extraSum)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Packaging &amp; Gift Card</span>
                <span className="tabular-nums font-medium">
                  {pkg.extra === 0 ? 'Free' : formatINR(pkg.extra)}
                </span>
              </div>
              <div className="flex justify-between text-title-lg font-semibold border-t border-light-outline-variant pt-3 mt-1">
                <span>Total Box Price</span>
                <span className="text-light-primary tabular-nums">{formatINR(totalPrice)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddAndCheckout}
              className="w-full py-3.5 px-6 rounded bg-light-primary text-light-on-primary text-center text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Add Custom Box to Cart — {formatINR(totalPrice)}
            </button>
            <p className="text-label-sm text-center text-light-on-surface-variant">
              Ships in 24 hours · Bulk corporate quotes available
            </p>
          </aside>
        </div>
      </div>
    </StoreLayout>
  );
}
