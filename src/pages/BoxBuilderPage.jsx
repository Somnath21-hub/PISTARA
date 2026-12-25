import React, { useState, useMemo, useRef } from 'react';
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
    weightLabel: '600g Total',
    tier: 'Classic',
    name: '4-Compartment Classic',
    desc: 'Thoughtful everyday gift',
    gridClass: 'grid-cols-2',
  },
  {
    slots: 6,
    base: 1699,
    weightLabel: '900g Total',
    tier: 'Royal',
    name: '6-Compartment Royal',
    desc: 'Most loved for families',
    badge: 'Popular',
    gridClass: 'grid-cols-2 sm:grid-cols-3',
  },
  {
    slots: 9,
    base: 2499,
    weightLabel: '1.35kg Total',
    tier: 'Heritage',
    name: '9-Compartment Heritage',
    desc: 'Grand festive statement',
    gridClass: 'grid-cols-3',
  },
];

const PACKAGING_OPTS = [
  {
    id: 'velvet',
    label: 'Forest Velvet Box',
    sub: 'Complimentary',
    extra: 0,
    trayClass: 'box-grain-forest',
    borderClass: 'border-gold-accent/70',
    headerTextClass: 'text-light-on-primary',
    headerSubClass: 'text-light-on-primary-container',
    emptyClass: 'border-gold-accent/55 bg-light-primary-container/50 text-light-on-primary-container hover:border-gold-accent',
    swatchClass: 'bg-light-primary border-gold-accent',
  },
  {
    id: 'gold-foil',
    label: 'Gold Foil Sleeve',
    sub: '+₹150',
    extra: 150,
    trayClass: 'box-grain-gold',
    borderClass: 'border-light-secondary/70',
    headerTextClass: 'text-light-tertiary',
    headerSubClass: 'text-light-tertiary/80',
    emptyClass: 'border-light-tertiary/40 bg-white/45 text-light-tertiary hover:border-light-tertiary',
    swatchClass: 'bg-gold-accent border-light-secondary',
  },
  {
    id: 'teak',
    label: 'Teakwood Keepsake',
    sub: '+₹350',
    extra: 350,
    trayClass: 'box-grain-teak',
    borderClass: 'border-gold-accent/80',
    headerTextClass: 'text-light-secondary-container',
    headerSubClass: 'text-light-secondary-container/80',
    emptyClass: 'border-gold-accent/55 bg-black/20 text-light-secondary-container hover:border-gold-accent',
    swatchClass: 'bg-light-tertiary border-gold-accent',
  },
];

const RIBBON_OPTS = [
  { id: 'gold', label: 'Antique Gold', barClass: 'bg-gold-accent', bowClass: 'border-gold-accent bg-light-secondary-container text-light-tertiary' },
  { id: 'crimson', label: 'Royal Crimson', barClass: 'bg-[#7A1E24]', bowClass: 'border-gold-accent/80 bg-[#7A1E24] text-light-secondary-container' },
  { id: 'ivory', label: 'Ivory Silk', barClass: 'bg-[#F5EFE2]', bowClass: 'border-gold-accent bg-[#FDF9F1] text-light-primary' },
];

const CURATED_PRESETS = [
  {
    id: 'immunity',
    label: 'Daily Immunity',
    icon: 'spa',
    ids: ['b-almonds', 'b-walnuts', 'b-dates', 'b-figs', 'b-raisins', 'b-trail', 'b-cashews', 'b-pistachios', 'b-almonds'],
  },
  {
    id: 'festive',
    label: 'Royal Festive',
    icon: 'auto_awesome',
    ids: ['b-pistachios', 'b-cashews', 'b-almonds', 'b-figs', 'b-dates', 'b-walnuts', 'b-pistachios', 'b-cashews', 'b-figs'],
  },
  {
    id: 'office',
    label: 'Desk Energy',
    icon: 'bolt',
    ids: ['b-trail', 'b-cashews', 'b-raisins', 'b-almonds', 'b-walnuts', 'b-dates', 'b-trail', 'b-cashews', 'b-raisins'],
  },
];

const NOTE_TEMPLATES = [
  'Wishing you health, joy, and warm celebrations.',
  'A harvest of good health and timeless gratitude.',
  'May this festive season bring abundance and sweetness.',
  'Thank you for being a valued part of our journey.',
];

const ITEM_BY_ID = Object.fromEntries(BOX_BUILDER_ITEMS.map((i) => [i.id, i]));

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

const STEPS = [
  { id: 'step-size', num: 1, label: 'Size & Theme', icon: 'inventory_2' },
  { id: 'step-fill', num: 2, label: 'Fill Harvests', icon: 'grid_view' },
  { id: 'step-gift', num: 3, label: 'Ribbon & Card', icon: 'card_giftcard' },
];

export default function BoxBuilderPage() {
  const { addToCart, showToast } = useStore();
  const navigate = useNavigate();

  const [size, setSize] = useState(BOX_SIZES[1]); // Default to popular 6-slot Royal
  const [pkg, setPkg] = useState(PACKAGING_OPTS[0]);
  const [ribbon, setRibbon] = useState(RIBBON_OPTS[0]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [catFilter, setCatFilter] = useState('all');
  const [previewMode, setPreviewMode] = useState('open'); // 'open' | 'wrapped'
  const [occasion, setOccasion] = useState('Diwali / Festive');
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [boxQty, setBoxQty] = useState(1);
  const [slotAnimKey, setSlotAnimKey] = useState({});
  const [dragState, setDragState] = useState(null); // { type: 'slot'|'item', index?, item? }
  const [dragOverSlot, setDragOverSlot] = useState(null);
  const [swapSource, setSwapSource] = useState(null);
  const [activeStep, setActiveStep] = useState('step-size');
  const [activePreset, setActivePreset] = useState(null);

  const [slotData, setSlotData] = useState(INITIAL_SLOTS);
  const previewRef = useRef(null);

  const activeSlots = slotData.slice(0, size.slots);
  const filledCount = activeSlots.filter(Boolean).length;
  const isComplete = filledCount === size.slots;
  const progressPct = Math.round((filledCount / size.slots) * 100);
  const uniqueCount = new Set(activeSlots.filter(Boolean).map((s) => s.id)).size;
  const filledWeightG = filledCount * 150;
  const estProteinG = Math.round(
    activeSlots.reduce((sum, s) => sum + (s ? (s.proteinPer100g || 0) * 1.5 : 0), 0)
  );

  const itemCounts = useMemo(() => {
    const counts = {};
    for (const s of activeSlots) {
      if (s) counts[s.id] = (counts[s.id] || 0) + 1;
    }
    return counts;
  }, [activeSlots]);

  const filteredItems = useMemo(
    () =>
      BOX_BUILDER_ITEMS.filter(
        (item) => catFilter === 'all' || item.category === catFilter
      ),
    [catFilter]
  );

  const extraSum = activeSlots.reduce((sum, item) => sum + (item?.extra || 0), 0);
  const unitPrice = size.base + extraSum + pkg.extra;
  const bulkDiscountPct = boxQty >= 25 ? 20 : boxQty >= 10 ? 12 : boxQty >= 5 ? 5 : 0;
  const rawTotal = unitPrice * boxQty;
  const bulkDiscountAmt = Math.round((rawTotal * bulkDiscountPct) / 100);
  const totalPrice = rawTotal - bulkDiscountAmt;

  const triggerSlotPop = (indices) => {
    const stamp = Date.now();
    setSlotAnimKey((prev) => {
      const next = { ...prev };
      indices.forEach((i) => {
        next[i] = stamp + i;
      });
      return next;
    });
  };

  const findNextEmpty = (arr, startIdx, maxSlots) => {
    for (let offset = 1; offset <= maxSlots; offset++) {
      const candidate = (startIdx + offset) % maxSlots;
      if (!arr[candidate]) return candidate;
    }
    return (startIdx + 1) % maxSlots;
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    setSwapSource(null);
    if (activeSlot >= newSize.slots) setActiveSlot(0);
    setActiveStep('step-fill');
  };

  const handlePickItem = (item) => {
    setActivePreset(null);
    setPreviewMode('open');
    setSwapSource(null);
    const updated = slotData.map((s, idx) => (idx === activeSlot ? item : s));
    setSlotData(updated);
    setActiveSlot(findNextEmpty(updated, activeSlot, size.slots));
    triggerSlotPop([activeSlot]);
  };

  const handleClearSlot = (idx, e) => {
    if (e) e.stopPropagation();
    setActivePreset(null);
    setSlotData((prev) => prev.map((s, i) => (i === idx ? null : s)));
    setActiveSlot(idx);
    if (swapSource === idx) setSwapSource(null);
  };

  const handleStepAddItem = (item) => {
    const emptyIdx = activeSlots.findIndex((s) => !s);
    if (emptyIdx !== -1) {
      setActivePreset(null);
      setPreviewMode('open');
      setSwapSource(null);
      const updated = slotData.map((s, idx) => (idx === emptyIdx ? item : s));
      setSlotData(updated);
      const nextEmpty = updated.slice(0, size.slots).findIndex((s) => !s);
      setActiveSlot(nextEmpty >= 0 ? nextEmpty : emptyIdx);
      triggerSlotPop([emptyIdx]);
      setActiveStep('step-fill');
      return;
    }

    // Auto-expand box size (4 -> 6 -> 9) when full
    const nextSize = BOX_SIZES.find((s) => s.slots > size.slots);
    if (nextSize) {
      const targetIdx = size.slots;
      const updated = slotData.map((s, idx) => (idx === targetIdx ? item : s));
      setActivePreset(null);
      setPreviewMode('open');
      setSwapSource(null);
      setSize(nextSize);
      setSlotData(updated);
      const nextEmpty = updated.slice(0, nextSize.slots).findIndex((s) => !s);
      setActiveSlot(nextEmpty >= 0 ? nextEmpty : targetIdx);
      triggerSlotPop([targetIdx]);
      setActiveStep('step-fill');
      showToast(`Expanded to ${nextSize.name} and added ${item.short}`);
      return;
    }

    showToast(`Max box size (${size.slots}/${size.slots}) is full. Use − to free a compartment.`, 'warning');
  };

  const handleStepRemoveItem = (itemId) => {
    let removeIdx = -1;
    for (let i = size.slots - 1; i >= 0; i--) {
      if (slotData[i]?.id === itemId) {
        removeIdx = i;
        break;
      }
    }
    if (removeIdx === -1) return;
    setActivePreset(null);
    setSlotData((prev) => prev.map((s, i) => (i === removeIdx ? null : s)));
    setActiveSlot(removeIdx);
    if (swapSource === removeIdx) setSwapSource(null);
    setActiveStep('step-fill');
  };

  const handleSlotClick = (idx) => {
    setPreviewMode('open');
    if (swapSource !== null && swapSource !== idx) {
      setSlotData((prev) => {
        const next = [...prev];
        const temp = next[swapSource];
        next[swapSource] = next[idx];
        next[idx] = temp;
        return next;
      });
      triggerSlotPop([swapSource, idx]);
      setSwapSource(null);
      setActiveSlot(idx);
      showToast(`Swapped Slot #${swapSource + 1} and Slot #${idx + 1}`);
      return;
    }
    setActiveSlot(idx);
  };

  const handleApplyPreset = (preset) => {
    setActivePreset(preset.id);
    setPreviewMode('open');
    setSwapSource(null);
    setSlotData((prev) =>
      prev.map((_, idx) => ITEM_BY_ID[preset.ids[idx % preset.ids.length]] || BOX_BUILDER_ITEMS[0])
    );
    triggerSlotPop(Array.from({ length: size.slots }, (_, i) => i));
    showToast(`Applied "${preset.label}" assortment`);
  };

  const handleSurpriseMe = () => {
    setActivePreset(null);
    setPreviewMode('open');
    setSwapSource(null);
    const pool = [...BOX_BUILDER_ITEMS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setSlotData((prev) =>
      prev.map((_, idx) => pool[idx % pool.length])
    );
    triggerSlotPop(Array.from({ length: size.slots }, (_, i) => i));
    showToast('Curated a fresh surprise assortment for you!');
  };

  const handleClearAll = () => {
    setActivePreset(null);
    setSwapSource(null);
    setPreviewMode('open');
    setSlotData((prev) => prev.map((s, idx) => (idx < size.slots ? null : s)));
    setActiveSlot(0);
    showToast('All compartments cleared — tap any harvest to refill');
  };

  const handleFillEmptyWithActive = () => {
    const templateItem = activeSlots.find(Boolean) || BOX_BUILDER_ITEMS[0];
    const filledIndices = [];
    setSlotData((prev) =>
      prev.map((s, idx) => {
        if (idx < size.slots && !s) {
          filledIndices.push(idx);
          return templateItem;
        }
        return s;
      })
    );
    if (filledIndices.length > 0) {
      triggerSlotPop(filledIndices);
      showToast(`Filled ${filledIndices.length} empty ${filledIndices.length === 1 ? 'slot' : 'slots'} with ${templateItem.short}`);
    }
  };

  // Drag & drop handlers (mouse + desktop)
  const handleDropOnSlot = (targetIdx, e) => {
    e.preventDefault();
    setDragOverSlot(null);
    if (!dragState) return;
    setActivePreset(null);
    setPreviewMode('open');

    if (dragState.type === 'item' && dragState.item) {
      setSlotData((prev) => {
        const next = prev.map((s, i) => (i === targetIdx ? dragState.item : s));
        setActiveSlot(findNextEmpty(next, targetIdx, size.slots));
        return next;
      });
      triggerSlotPop([targetIdx]);
    } else if (dragState.type === 'slot' && typeof dragState.index === 'number' && dragState.index !== targetIdx) {
      const fromIdx = dragState.index;
      setSlotData((prev) => {
        const next = [...prev];
        const tmp = next[fromIdx];
        next[fromIdx] = next[targetIdx];
        next[targetIdx] = tmp;
        return next;
      });
      triggerSlotPop([fromIdx, targetIdx]);
      setActiveSlot(targetIdx);
    }
    setDragState(null);
  };

  const buildCartPayload = () => {
    const safeSlots = activeSlots.filter(Boolean);
    const summary = safeSlots.map((s) => s.short).slice(0, 4).join(', ');
    const noteMeta = recipient ? `For ${recipient}` : '';
    const ribbonMeta = `${ribbon.label} Ribbon`;
    return {
      key: `studio-${size.slots}-${pkg.id}-${ribbon.id}-${safeSlots.map((s) => s.id).join('-')}-${bulkDiscountPct}`,
      name: `Custom ${size.name} (${pkg.label})`,
      weight: size.weightLabel,
      price: bulkDiscountPct > 0 ? Math.round(unitPrice * (1 - bulkDiscountPct / 100)) : unitPrice,
      image: '/images/hero-build-box.webp',
      meta: [occasion, ribbonMeta, noteMeta, `${summary}${safeSlots.length > 4 ? '…' : ''}`]
        .filter(Boolean)
        .join(' · '),
    };
  };

  const handleAddToBag = () => {
    if (!isComplete) {
      const firstEmpty = activeSlots.findIndex((s) => !s);
      setActiveSlot(firstEmpty >= 0 ? firstEmpty : 0);
      setPreviewMode('open');
      showToast(`Please fill ${size.slots - filledCount} more slot(s) first`, 'warning');
      return;
    }
    addToCart(buildCartPayload(), boxQty, true);
  };

  const handleBuyNow = () => {
    if (!isComplete) {
      const firstEmpty = activeSlots.findIndex((s) => !s);
      setActiveSlot(firstEmpty >= 0 ? firstEmpty : 0);
      setPreviewMode('open');
      showToast(`Please fill ${size.slots - filledCount} more slot(s) first`, 'warning');
      return;
    }
    addToCart(buildCartPayload(), boxQty, false);
    navigate('/checkout');
  };

  const handleCopyRecipe = () => {
    const lines = [
      `Pistara Custom Box — ${size.name} (${pkg.label}, ${ribbon.label} Ribbon)`,
      ...activeSlots.map((s, idx) => `Slot ${idx + 1}: ${s ? s.name : 'Empty'}`),
      `Total (${boxQty}x): ${formatINR(totalPrice)}`,
    ];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    }
    showToast('Custom box recipe copied to clipboard!');
  };

  const scrollToStep = (id) => {
    setActiveStep(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <StoreLayout announcementVariant="builder" hideFooter extraBottomPad>
      <SEOHead
        title="Build Your Own Dry Fruit Gift Box — Pistara"
        description="Customise your luxury dry fruit gift box with 4, 6, or 9 compartments of Mamra almonds, W180 cashews, saffron pistachios, dates, figs & personalised greeting cards."
        path="/build-box"
        image="/images/hero-build-box.webp"
      />

      <div className="max-w-[1360px] w-full mx-auto px-4 lg:px-8 py-6 sm:py-8 pb-20 lg:pb-16">
        {/* Studio Header */}
        <div className="pb-6 border-b border-light-outline-variant mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mb-2">
              <Link to="/" className="hover:text-light-primary">Home</Link>
              <span>/</span>
              <span className="text-light-on-surface">Build Your Box</span>
            </nav>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-semibold mb-2">
              <Icon name="auto_awesome" className="text-body-sm" />
              <span>Interactive Gifting Studio</span>
            </div>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
              Build Your Own Dry Fruit Box
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1 max-w-2xl">
              Drag, swap, or tap harvests into your keepsake tray, choose satin ribbon finishing, and preview your gold-foiled gift card live.
            </p>
          </div>

          {/* Curated Quick Starts */}
          <div className="flex flex-col gap-1.5 lg:items-end">
            <span className="text-label-sm text-light-on-surface-variant uppercase tracking-wider">
              Quick-Start Assortments
            </span>
            <div className="flex flex-wrap gap-2">
              {CURATED_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={activePreset === preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-sm border transition-colors ${
                    activePreset === preset.id
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <Icon name={preset.icon} className="text-body-md" />
                  <span>{preset.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-sm border border-light-secondary text-light-secondary bg-light-secondary-container/40 hover:bg-light-secondary-container transition-colors font-semibold"
              >
                <Icon name="casino" className="text-body-md" />
                <span>Surprise Me</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Stepper Bar */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-2.5 mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {STEPS.map((st, idx) => (
              <React.Fragment key={st.id}>
                <button
                  type="button"
                  onClick={() => scrollToStep(st.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-label-md whitespace-nowrap transition-colors ${
                    activeStep === st.id
                      ? 'bg-light-primary text-light-on-primary font-semibold'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums ${
                      activeStep === st.id
                        ? 'bg-gold-accent text-light-primary'
                        : 'bg-light-surface-container text-light-on-surface'
                    }`}
                  >
                    {st.num}
                  </span>
                  <span>{st.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <Icon name="chevron_right" className="text-light-outline-variant shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-3 px-2 ml-auto">
            <span className="text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              <strong className={isComplete ? 'text-success' : 'text-light-primary'}>
                {filledCount}/{size.slots}
              </strong>{' '}
              slots filled
            </span>
            <div
              className="w-24 sm:w-32 h-2 rounded-full bg-light-surface-container overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Box completion progress"
            >
              <div
                className={`h-full transition-all duration-300 ${isComplete ? 'bg-success' : 'bg-gold-accent'}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: 3-Step Interactive Customizer */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Step 1: Size, Theme & Ribbon */}
            <section
              id="step-size"
              className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  1. Box Size, Finish &amp; Ribbon
                </h2>
                <span className="text-label-sm text-light-secondary uppercase tracking-wider">
                  Vacuum-Sealed Compartments
                </span>
              </div>

              {/* Box Sizes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {BOX_SIZES.map((s) => {
                  const selected = size.slots === s.slots;
                  return (
                    <button
                      key={s.slots}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSizeChange(s)}
                      className={`relative p-4 rounded-md text-left transition-all flex flex-col justify-between gap-3 ${
                        selected
                          ? 'border-2 border-light-primary bg-light-surface-container-low shadow-sm'
                          : 'border border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      {s.badge && (
                        <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-gold-accent text-light-primary text-[10px] font-semibold uppercase tracking-wide">
                          {s.badge}
                        </span>
                      )}
                      <div>
                        <span className={`block text-title-sm font-semibold ${selected ? 'text-light-primary' : 'text-light-on-surface'}`}>
                          {s.slots} Compartments
                        </span>
                        <span className="block text-body-sm text-light-on-surface-variant mt-0.5">
                          {s.weightLabel} · {s.tier}
                        </span>
                        <span className="block text-label-sm text-light-on-surface-variant/80 mt-0.5">
                          {s.desc}
                        </span>
                      </div>

                      {/* Mini visual slot grid */}
                      <div className="flex items-end justify-between gap-2 pt-1">
                        <span className="text-title-sm font-semibold tabular-nums text-light-primary">
                          {formatINR(s.base)}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`grid gap-0.5 p-1 rounded border ${
                            s.slots === 4 ? 'grid-cols-2 w-7' : 'grid-cols-3 w-9'
                          } ${selected ? 'border-light-primary bg-light-primary/10' : 'border-light-outline-variant'}`}
                        >
                          {Array.from({ length: s.slots }).map((_, i) => (
                            <span
                              key={i}
                              className={`h-1.5 rounded-[1px] ${
                                selected ? 'bg-light-primary' : 'bg-light-outline-variant'
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Packaging Finish & Satin Ribbon */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-4 border-t border-light-outline-variant">
                <div className="sm:col-span-7">
                  <span className="block text-label-md font-semibold text-light-on-surface mb-2.5">
                    Keepsake Box Finish
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {PACKAGING_OPTS.map((opt) => {
                      const selected = pkg.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setPkg(opt);
                            setActiveStep('step-size');
                          }}
                          className={`flex items-center gap-2.5 p-2.5 rounded-md text-left transition-all ${
                            selected
                              ? 'border-2 border-light-primary bg-light-surface-container-low'
                              : 'border border-light-outline-variant hover:border-light-primary'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-6 h-6 rounded-full border-2 shrink-0 shadow-inner ${opt.swatchClass}`}
                          />
                          <div className="min-w-0">
                            <span className="block text-label-sm font-semibold text-light-on-surface leading-tight truncate">
                              {opt.label.replace(' Box', '').replace(' Keepsake', '')}
                            </span>
                            <span
                              className={`block text-[11px] tabular-nums ${
                                opt.extra > 0 ? 'text-light-secondary' : 'text-success'
                              }`}
                            >
                              {opt.sub}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <span className="block text-label-md font-semibold text-light-on-surface mb-2.5">
                    Satin Ribbon Colour
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {RIBBON_OPTS.map((r) => {
                      const selected = ribbon.id === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setRibbon(r);
                            setPreviewMode('wrapped');
                          }}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-md border text-label-sm transition-colors ${
                            selected
                              ? 'border-light-primary bg-light-surface-container-low font-semibold text-light-primary'
                              : 'border-light-outline-variant hover:border-light-primary text-light-on-surface'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-3.5 h-3.5 rounded-full border border-light-outline-variant ${r.barClass}`}
                          />
                          <span>{r.label.split(' ')[1] || r.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Step 2: Interactive Harvest Picker */}
            <section
              id="step-fill"
              className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    2. Pick Your Dry Fruits &amp; Snacks
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Tap to fill or drag any card straight into a tray compartment.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-semibold">
                  <Icon name="ads_click" className="text-body-sm" />
                  Filling Slot #{activeSlot + 1}
                </span>
              </div>

              {/* Filter Chips + Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter harvests">
                  {[
                    { id: 'all', label: 'All (8)' },
                    { id: 'nuts', label: 'Nuts' },
                    { id: 'dried', label: 'Dates & Figs' },
                    { id: 'mixes', label: 'Raisins & Mixes' },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={catFilter === chip.id}
                      onClick={() => setCatFilter(chip.id)}
                      className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                        catFilter === chip.id
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface border-light-outline-variant text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-label-sm">
                  {filledCount < size.slots && (
                    <button
                      type="button"
                      onClick={handleFillEmptyWithActive}
                      className="text-light-primary hover:underline font-medium"
                    >
                      Auto-fill empty
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-light-on-surface-variant hover:text-light-error transition-colors"
                  >
                    Clear tray
                  </button>
                </div>
              </div>

              {/* Ingredient Cards with + / - compartment steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredItems.map((item) => {
                  const countInBox = itemCounts[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => setDragState({ type: 'item', item })}
                      onDragEnd={() => {
                        setDragState(null);
                        setDragOverSlot(null);
                      }}
                      className={`group relative rounded-lg border flex flex-col justify-between overflow-hidden transition-all bg-light-surface-container-low hover:shadow-md ${
                        countInBox > 0
                          ? 'border-light-primary ring-1 ring-light-primary/20 bg-light-surface-container-lowest'
                          : 'border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          handlePickItem(item);
                          setActiveStep('step-fill');
                        }}
                        aria-label={`Place ${item.name} in slot ${activeSlot + 1}`}
                        className="p-3 pb-2 text-left flex flex-col gap-2.5 w-full"
                      >
                        <div className="relative h-40 w-full overflow-hidden rounded-md bg-light-surface-container">
                          <img
                            src={item.image}
                            alt={item.name}
                            width={800}
                            height={800}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"
                          />
                          {countInBox > 0 && (
                            <span
                              aria-label={`${countInBox} in box`}
                              className="absolute top-2 right-2 min-w-7 h-7 px-2 rounded-full bg-light-primary text-gold-accent text-label-sm font-semibold flex items-center justify-center shadow tabular-nums"
                            >
                              ×{countInBox}
                            </span>
                          )}
                          {item.tag && (
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 text-light-on-surface text-label-sm font-semibold">
                              {item.tag}
                            </span>
                          )}
                        </div>
                        <div className="px-0.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-title-sm font-semibold text-light-on-surface leading-snug">
                              {item.name}
                            </p>
                            <span
                              className={`text-label-md font-semibold tabular-nums shrink-0 ${
                                item.extra > 0 ? 'text-light-secondary' : 'text-success'
                              }`}
                            >
                              {item.extra > 0 ? `+₹${item.extra}` : 'Incl.'}
                            </span>
                          </div>
                          <span className="block text-body-sm text-light-on-surface-variant mt-0.5">
                            {item.origin} · 150g · {item.proteinPer100g}g protein/100g
                          </span>
                        </div>
                      </button>

                      {/* Per-box + / - Compartment Stepper */}
                      <div className="px-3 pb-3 pt-2.5 border-t border-light-outline-variant/60 flex items-center justify-between gap-2">
                        <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                          {countInBox > 0 ? `${countInBox * 150}g selected` : '0 slots added'}
                        </span>
                        <div
                          className="inline-flex items-center border border-light-outline-variant rounded-md bg-light-surface-container-lowest overflow-hidden shrink-0"
                          role="group"
                          aria-label={`${item.name} compartment count`}
                        >
                          <button
                            type="button"
                            disabled={countInBox === 0}
                            aria-label={`Remove one ${item.name} compartment`}
                            onClick={() => handleStepRemoveItem(item.id)}
                            className="w-10 h-10 flex items-center justify-center text-title-lg font-semibold hover:bg-light-surface-container active:bg-light-surface-container-high disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                          >
                            −
                          </button>
                          <span
                            className="w-9 text-center text-title-sm font-semibold tabular-nums text-light-primary"
                            aria-live="polite"
                          >
                            {countInBox}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.name} compartment`}
                            onClick={() => handleStepAddItem(item)}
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

            {/* Step 3: Greeting Card & Bulk Quantity */}
            <section
              id="step-gift"
              className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  3. Personalised Gift Card &amp; Quantity
                </h2>
                <span className="text-label-sm text-success font-medium">
                  Complimentary Gold-Foiled Card
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">Occasion</span>
                  <select
                    value={occasion}
                    onChange={(e) => {
                      setOccasion(e.target.value);
                      setActiveStep('step-gift');
                    }}
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest focus:border-light-primary"
                  >
                    <option>Diwali / Festive</option>
                    <option>Wedding &amp; Anniversary</option>
                    <option>Corporate Appreciation</option>
                    <option>Birthday / Housewarming</option>
                    <option>Self Care &amp; Family</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">To (Recipient)</span>
                  <input
                    type="text"
                    value={recipient}
                    maxLength={40}
                    onChange={(e) => {
                      setRecipient(e.target.value);
                      setActiveStep('step-gift');
                    }}
                    placeholder="e.g. Mehta Family"
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md">From (Sender)</span>
                  <input
                    type="text"
                    value={sender}
                    maxLength={40}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="e.g. Ananya & Rohan"
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-md">Personal Message</span>
                  <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                    {giftNote.length}/160
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Wishing you health, warmth, and abundance..."
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary"
                />
              </label>

              {/* Quick note templates */}
              <div className="flex flex-wrap gap-1.5">
                {NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setGiftNote(tpl)}
                    className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-[11px] text-light-on-surface-variant hover:text-light-primary transition-colors text-left"
                  >
                    + {tpl.length > 34 ? `${tpl.slice(0, 34)}…` : tpl}
                  </button>
                ))}
              </div>

              {/* Bulk Gifting Tier Quick Pick */}
              <div className="pt-4 border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-label-md font-semibold text-light-on-surface flex items-center gap-1.5">
                    <Icon name="business_center" className="text-title-sm text-light-secondary" />
                    Ordering for a team or wedding?
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant block">
                    Save 5% on 5+, 12% on 10+, or 20% on 25+ custom boxes.
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {[1, 5, 10, 25].map((q) => (
                    <button
                      key={q}
                      type="button"
                      aria-pressed={boxQty === q}
                      onClick={() => setBoxQty(q)}
                      className={`px-3 py-1.5 rounded text-label-sm tabular-nums border transition-colors ${
                        boxQty === q
                          ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                          : 'border-light-outline-variant hover:border-light-primary text-light-on-surface'
                      }`}
                    >
                      {q === 1 ? '1 Box' : `${q}×`}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: Interactive Luxury Live Box Preview */}
          <aside
            ref={previewRef}
            className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24 shadow-sm"
          >
            {/* Preview Top Bar */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-label-sm text-light-secondary uppercase tracking-wider font-semibold">
                  Live Interactive Preview
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface leading-tight">
                  {pkg.label}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                  {size.name} · {filledWeightG}g / {size.weightLabel.replace(' Total', '')} · {uniqueCount} unique · ~{estProteinG}g protein
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyRecipe}
                aria-label="Copy box recipe"
                title="Copy box recipe"
                className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:border-light-primary hover:text-light-primary shrink-0 transition-colors"
              >
                <Icon name="share" className="text-title-sm" />
              </button>
            </div>

            {/* Open Tray vs Wrapped Gift Toggle */}
            <div className="inline-flex p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start" role="group" aria-label="Preview view mode">
              <button
                type="button"
                aria-pressed={previewMode === 'open'}
                onClick={() => setPreviewMode('open')}
                className={`px-3 py-1 rounded text-label-sm font-medium transition-colors inline-flex items-center gap-1.5 ${
                  previewMode === 'open'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Icon name="grid_view" className="text-body-md" />
                Open Tray
              </button>
              <button
                type="button"
                aria-pressed={previewMode === 'wrapped'}
                onClick={() => setPreviewMode('wrapped')}
                className={`px-3 py-1 rounded text-label-sm font-medium transition-colors inline-flex items-center gap-1.5 ${
                  previewMode === 'wrapped'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Icon name="redeem" className="text-body-md" />
                Wrapped Gift
              </button>
            </div>

            {/* THE BOX */}
            <div
              className={`relative rounded-xl border-2 p-4 sm:p-5 shadow-inner transition-all duration-300 overflow-hidden ${pkg.trayClass} ${pkg.borderClass}`}
            >
              {/* Brass Corner Clasps */}
              <span aria-hidden="true" className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-gold-accent/80 rounded-tl-sm" />
              <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-gold-accent/80 rounded-tr-sm" />
              <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-gold-accent/80 rounded-bl-sm" />
              <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-gold-accent/80 rounded-br-sm" />

              {previewMode === 'wrapped' ? (
                <div className="relative h-80 sm:h-96 flex items-center justify-center animate-fade-in">
                  {/* Horizontal & Vertical Satin Ribbons */}
                  <div aria-hidden="true" className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-9 shadow-md ${ribbon.barClass}`} />
                  <div aria-hidden="true" className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-9 shadow-md ${ribbon.barClass}`} />

                  {/* Center Bow Seal */}
                  <div className={`relative z-10 px-6 py-4 rounded-xl border-2 shadow-xl text-center ${ribbon.bowClass}`}>
                    <span className="block text-[10px] uppercase tracking-[0.2em] opacity-85">
                      Hand-Packed By
                    </span>
                    <span className="font-headline text-headline-md leading-none block mt-1">
                      Pistara
                    </span>
                    <span className="block text-label-sm mt-1.5 opacity-90">
                      {ribbon.label} Ribbon · {size.weightLabel}
                    </span>
                    {recipient && (
                      <span className="block text-label-sm italic mt-1 pt-1 border-t border-current/25">
                        For {recipient}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Tray Inner Label */}
                  <div className="flex items-center justify-between gap-2 mb-3 px-0.5">
                    <span className={`font-headline text-title-md tracking-wide ${pkg.headerTextClass}`}>
                      Pistara · {size.tier} Tray
                    </span>
                    <span className={`text-[11px] tabular-nums ${pkg.headerSubClass}`}>
                      {filledCount}/{size.slots} Filled
                    </span>
                  </div>

                  {/* Interactive Drag & Drop Compartments */}
                  <div className={`grid ${size.gridClass} gap-2.5`}>
                    {activeSlots.map((item, idx) => {
                      const isActive = idx === activeSlot;
                      const isDragTarget = dragOverSlot === idx;
                      const isSwapSelected = swapSource === idx;
                      const animKey = slotAnimKey[idx] || 0;

                      if (!item) {
                        return (
                          <button
                            key={`empty-${idx}`}
                            type="button"
                            aria-pressed={isActive}
                            aria-label={`Empty slot ${idx + 1}. Tap to fill.`}
                            onClick={() => handleSlotClick(idx)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragOverSlot(idx);
                            }}
                            onDragLeave={() => setDragOverSlot(null)}
                            onDrop={(e) => handleDropOnSlot(idx, e)}
                            className={`h-32 sm:h-36 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all ${
                              pkg.emptyClass
                            } ${isActive || isDragTarget ? 'ring-2 ring-gold-accent scale-[1.02]' : ''}`}
                          >
                            <Icon name="add_circle" className="text-title-lg" />
                            <span className="text-label-sm font-medium">Slot {idx + 1}</span>
                          </button>
                        );
                      }

                      return (
                        <div
                          key={`slot-${idx}-${animKey}`}
                          draggable
                          onDragStart={() => setDragState({ type: 'slot', index: idx })}
                          onDragEnd={() => {
                            setDragState(null);
                            setDragOverSlot(null);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverSlot(idx);
                          }}
                          onDragLeave={() => setDragOverSlot(null)}
                          onDrop={(e) => handleDropOnSlot(idx, e)}
                          className={`relative h-32 sm:h-36 rounded-lg overflow-hidden border-2 bg-light-surface-container-lowest transition-all animate-slot-pop cursor-grab active:cursor-grabbing ${
                            isDragTarget
                              ? 'border-gold-accent ring-2 ring-gold-accent scale-[1.04]'
                              : isSwapSelected
                              ? 'border-gold-accent ring-2 ring-white scale-[1.03]'
                              : isActive
                              ? 'border-gold-accent shadow-md'
                              : 'border-white/60 hover:border-gold-accent'
                          }`}
                        >
                          <button
                            type="button"
                            aria-pressed={isActive}
                            aria-label={`Slot ${idx + 1}: ${item.name}. Tap to edit or swap.`}
                            onClick={() => handleSlotClick(idx)}
                            className="w-full h-full block text-left relative"
                          >
                            <img
                              src={item.image}
                              alt=""
                              width={800}
                              height={800}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-1.5 pt-5"
                            >
                              <span className="block text-[11px] font-semibold text-white leading-tight truncate">
                                {idx + 1}. {item.short}
                              </span>
                            </div>
                          </button>

                          {/* Quick Swap & Clear Buttons */}
                          <div className="absolute top-1 right-1 flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={isSwapSelected ? `Cancel swapping slot ${idx + 1}` : `Swap slot ${idx + 1}`}
                              title={isSwapSelected ? 'Cancel swap' : 'Swap with another slot'}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isSwapSelected) {
                                  setSwapSource(null);
                                } else {
                                  setSwapSource(idx);
                                  showToast(`Tap another slot to swap with Slot #${idx + 1}`);
                                }
                              }}
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[12px] shadow transition-colors ${
                                isSwapSelected
                                  ? 'bg-gold-accent text-light-primary'
                                  : 'bg-black/60 text-white hover:bg-light-primary'
                              }`}
                            >
                              <Icon name="swap_horiz" className="text-[13px]" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name} from slot ${idx + 1}`}
                              title="Clear slot"
                              onClick={(e) => handleClearSlot(idx, e)}
                              className="w-5 h-5 rounded-full bg-black/60 text-white hover:bg-light-error flex items-center justify-center shadow transition-colors"
                            >
                              <Icon name="close" className="text-[13px]" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Helper caption */}
                  <p className={`text-[11px] mt-3 text-center ${pkg.headerSubClass}`}>
                    {swapSource !== null
                      ? `Swapping Slot #${swapSource + 1} — tap any destination slot`
                      : 'Drag compartments to reorder, or use swap / remove icons'}
                  </p>
                </>
              )}
            </div>

            {/* Live Gold-Foiled Greeting Card */}
            {(recipient || giftNote || sender) && (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-dashed border-gold-accent text-body-sm relative animate-fade-in">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-semibold text-light-secondary uppercase tracking-widest">
                    Gold-Foiled Gift Card · {occasion}
                  </span>
                  <Icon name="mail" className="text-body-md text-light-secondary" />
                </div>
                {recipient && (
                  <p className="font-headline text-title-lg text-light-primary">
                    Dear {recipient},
                  </p>
                )}
                {giftNote && (
                  <p className="italic text-light-on-surface-variant mt-0.5 leading-relaxed">
                    “{giftNote}”
                  </p>
                )}
                {sender && (
                  <p className="text-label-sm font-semibold text-light-primary mt-1.5 text-right">
                    — {sender}
                  </p>
                )}
              </div>
            )}

            {/* Price Breakdown & Quantity */}
            <div className="flex flex-col gap-2 text-body-sm border-t border-light-outline-variant pt-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">{size.name} Base</span>
                <span className="font-medium">{formatINR(size.base)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Premium Harvest Upgrades</span>
                <span className="font-medium">{formatINR(extraSum)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">
                  {pkg.label} &amp; {ribbon.label} Ribbon
                </span>
                <span className={`font-medium ${pkg.extra === 0 ? 'text-success' : ''}`}>
                  {pkg.extra === 0 ? 'Free' : formatINR(pkg.extra)}
                </span>
              </div>
              {bulkDiscountPct > 0 && (
                <div className="flex justify-between text-success font-medium">
                  <span>Bulk Gifting Discount ({bulkDiscountPct}% off)</span>
                  <span>-{formatINR(bulkDiscountAmt)}</span>
                </div>
              )}

              {/* Qty Stepper + Total */}
              <div className="flex items-center justify-between gap-3 pt-3 mt-1 border-t border-light-outline-variant">
                <div className="inline-flex items-center border border-light-outline-variant rounded bg-light-surface">
                  <button
                    type="button"
                    aria-label="Decrease box quantity"
                    onClick={() => setBoxQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center hover:bg-light-surface-container text-title-sm"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-label-md font-semibold tabular-nums">{boxQty}</span>
                  <button
                    type="button"
                    aria-label="Increase box quantity"
                    onClick={() => setBoxQty((q) => q + 1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-light-surface-container text-title-sm"
                  >
                    +
                  </button>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-light-on-surface-variant">
                    {boxQty > 1 ? `${formatINR(Math.round(totalPrice / boxQty))} / box` : 'Total Box Price'}
                  </span>
                  <span className="font-headline text-headline-sm text-light-primary font-semibold">
                    {formatINR(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors"
              >
                <Icon name="shopping_bag" className="text-title-md" />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 py-3.5 px-5 rounded bg-light-primary text-light-on-primary text-center text-label-lg hover:bg-light-primary-container transition-colors"
              >
                {isComplete ? `Buy Now · ${formatINR(totalPrice)}` : `Fill ${size.slots - filledCount} More`}
              </button>
            </div>
            <p className="text-label-sm text-center text-light-on-surface-variant">
              Freshly packed within 24 hrs · Free Pan-India shipping ₹999+
            </p>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div className="min-w-0">
          <p className="text-label-sm text-light-on-surface-variant tabular-nums truncate">
            {filledCount}/{size.slots} slots · {boxQty}× {size.tier}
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
