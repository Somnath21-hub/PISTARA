import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import BoxBuilderControlsSection from '../components/sections/box-builder/BoxBuilderControlsSection';
import BoxBuilderPreviewSection from '../components/sections/box-builder/BoxBuilderPreviewSection';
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
        <div className="pb-6 border-b border-light-outline-variant mb-8">
          <Breadcrumb
            items={[{ label: 'Home', to: '/' }, { label: 'Build Your Box' }]}
            className="mb-2"
          />
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
            Build Your Own Dry Fruit Box
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-1">
            Pick your box size, add dry fruits with + / −, and finish with a personal gift note.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <BoxBuilderControlsSection
            boxSizes={BOX_SIZES}
            packagingOpts={PACKAGING_OPTS}
            size={size}
            onSizeChange={setSize}
            pkg={pkg}
            onPkgChange={setPkg}
            filledCount={filledCount}
            itemCounts={itemCounts}
            onAddItem={handleAddItem}
            onRemoveItem={handleRemoveItem}
            onClearAll={handleClearAll}
            onSurpriseMe={handleSurpriseMe}
            recipient={recipient}
            onRecipientChange={setRecipient}
            giftNote={giftNote}
            onGiftNoteChange={setGiftNote}
          />
          <BoxBuilderPreviewSection
            size={size}
            pkg={pkg}
            activeSlots={activeSlots}
            filledCount={filledCount}
            isComplete={isComplete}
            recipient={recipient}
            giftNote={giftNote}
            extraSum={extraSum}
            boxQty={boxQty}
            onBoxQtyChange={setBoxQty}
            totalPrice={totalPrice}
            onClearSlot={handleClearSlot}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
          />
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
