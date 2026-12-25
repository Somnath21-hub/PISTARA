import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import QuantityStepper from './QuantityStepper';
import { useStore } from '../context/StoreContext';
import { BOX_BUILDER_ITEMS, formatINR } from '../data/catalog';

const PACKAGING_STYLES = [
  { id: 'teak', label: 'Teakwood Box', fullName: 'Teakwood Keepsake', trayClass: 'box-grain-teak', textClass: 'text-light-secondary-container' },
  { id: 'forest', label: 'Forest Rigid', fullName: 'Forest Green Rigid', trayClass: 'box-grain-forest', textClass: 'text-light-on-primary' },
  { id: 'kraft', label: 'Eco-Kraft', fullName: 'Eco-Kraft Heritage', trayClass: 'box-grain-kraft', textClass: 'text-light-tertiary' },
  { id: 'gold', label: 'Festive Gold', fullName: 'Festive Gold Tin', trayClass: 'box-grain-gold', textClass: 'text-light-tertiary' },
];

const SIZE_ORDER = [
  { count: 4, base: 250, weight: '1kg Total' },
  { count: 6, base: 350, weight: '1.5kg Total' },
  { count: 8, base: 450, weight: '2kg Total' },
];

/**
 * Self-contained inline "Build Your Own Dry Fruit Box" section for HomePage.
 * Isolates slot/stepper state so HomePage does not re-render on box edits.
 */
export default function HomeBoxBuilder() {
  const { addToCart, showToast } = useStore();

  const [compartments, setCompartments] = useState(4);
  const [boxBasePrice, setBoxBasePrice] = useState(250);
  const [pkgStyle, setPkgStyle] = useState(PACKAGING_STYLES[0]);
  const [giftNote, setGiftNote] = useState('');
  const [nextSlot, setNextSlot] = useState(0);
  const [slotPopMap, setSlotPopMap] = useState({});
  const [slots, setSlots] = useState([
    BOX_BUILDER_ITEMS[0],
    BOX_BUILDER_ITEMS[1],
    BOX_BUILDER_ITEMS[2],
    BOX_BUILDER_ITEMS[3],
    null,
    null,
    null,
    null,
  ]);

  const activeSlots = slots.slice(0, compartments);
  const filledSlots = activeSlots.filter(Boolean);
  const homeFilledCount = filledSlots.length;
  const homeIsFull = homeFilledCount === compartments;
  const homeWeightKg = ((homeFilledCount * 250) / 1000).toFixed(homeFilledCount % 4 === 0 ? 0 : 2);
  const homeProteinG = Math.round(filledSlots.reduce((sum, s) => sum + (s.proteinPer100g || 0) * 2.5, 0));
  const boxItemsTotal = filledSlots.reduce((sum, s) => sum + s.price250, 0);
  const boxTotal = boxItemsTotal + boxBasePrice;

  const homeSlotCounts = useMemo(() => {
    const counts = {};
    for (const s of activeSlots) {
      if (s) counts[s.id] = (counts[s.id] || 0) + 1;
    }
    return counts;
  }, [activeSlots]);

  const handleAddNutToBox = (item) => {
    const emptyIdx = activeSlots.findIndex((s) => !s);
    if (emptyIdx !== -1) {
      const nextSlots = [...slots];
      nextSlots[emptyIdx] = item;
      setSlots(nextSlots);
      setSlotPopMap((prev) => ({ ...prev, [emptyIdx]: Date.now() }));
      const nextEmpty = nextSlots.slice(0, compartments).findIndex((s) => !s);
      setNextSlot(nextEmpty >= 0 ? nextEmpty : emptyIdx);
      return;
    }

    const nextSize = SIZE_ORDER.find((s) => s.count > compartments);
    if (nextSize) {
      const targetIdx = compartments;
      const nextSlots = [...slots];
      nextSlots[targetIdx] = item;
      setCompartments(nextSize.count);
      setBoxBasePrice(nextSize.base);
      setSlots(nextSlots);
      setSlotPopMap((prev) => ({ ...prev, [targetIdx]: Date.now() }));
      const nextEmpty = nextSlots.slice(0, nextSize.count).findIndex((s) => !s);
      setNextSlot(nextEmpty >= 0 ? nextEmpty : targetIdx);
      showToast(`Expanded to ${nextSize.count} compartments and added ${item.short}`);
      return;
    }

    showToast(`Max box size (8/8) is full. Remove one with − to add ${item.short}.`, 'warning');
  };

  const handleRemoveNutFromBox = (itemId) => {
    let removeIdx = -1;
    for (let i = compartments - 1; i >= 0; i--) {
      if (slots[i]?.id === itemId) {
        removeIdx = i;
        break;
      }
    }
    if (removeIdx === -1) return;
    const nextSlots = [...slots];
    nextSlots[removeIdx] = null;
    setSlots(nextSlots);
    setNextSlot(removeIdx);
  };

  const handleClearHomeSlot = (idx, e) => {
    if (e) e.stopPropagation();
    setSlots((prev) => prev.map((s, i) => (i === idx ? null : s)));
    setNextSlot(idx);
  };

  const handleClearAllHomeSlots = () => {
    setSlots((prev) => prev.map((s, idx) => (idx < compartments ? null : s)));
    setNextSlot(0);
    showToast('All compartments cleared — use + to add harvests');
  };

  const handleSurpriseBox = () => {
    const pool = [...BOX_BUILDER_ITEMS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const stamp = Date.now();
    setSlots((prev) => prev.map((_, idx) => pool[idx % pool.length]));
    setSlotPopMap(Object.fromEntries(Array.from({ length: compartments }, (_, i) => [i, stamp + i])));
  };

  const handleAddCustomBox = () => {
    if (!homeIsFull) {
      const firstEmpty = activeSlots.findIndex((s) => !s);
      if (firstEmpty >= 0) setNextSlot(firstEmpty);
      showToast(`Please fill ${compartments - homeFilledCount} more compartment(s) using +`, 'warning');
      return;
    }
    addToCart(
      {
        key: `custom-${compartments}-${pkgStyle.id}-${filledSlots.map((s) => s.short).join('-')}`,
        name: `Custom ${compartments}-Slot ${pkgStyle.fullName}`,
        weight: `${(compartments * 250) / 1000}kg`,
        price: boxTotal,
        image: '/images/hero-build-box.webp',
        meta: giftNote ? `Note: "${giftNote}"` : filledSlots.map((s) => s.short).join(', '),
      },
      1,
      true
    );
  };

  return (
    <section id="box-builder" className="py-12 lg:py-section px-4 lg:px-8 max-w-[1280px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-label-sm text-light-secondary uppercase tracking-widest">
            Interactive Customiser
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
            Build Your Own Dry Fruit Box
          </h2>
          <p className="text-body-md text-light-on-surface-variant mt-1">
            Curate compartments, choose artisan packaging, and preview your custom box live.
          </p>
        </div>
        <Link to="/build-box" className="text-label-lg text-light-primary hover:underline inline-flex items-center gap-1 shrink-0">
          <span>Open Full Studio</span>
          <Icon name="arrow_forward" className="text-title-sm" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-6">
          <div>
            <h3 className="text-title-md text-light-on-surface mb-3">
              1. Select Box Size &amp; Compartments
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SIZE_ORDER.map((opt) => (
                <button
                  key={opt.count}
                  type="button"
                  aria-pressed={compartments === opt.count}
                  onClick={() => {
                    setCompartments(opt.count);
                    setBoxBasePrice(opt.base);
                    if (nextSlot >= opt.count) setNextSlot(0);
                  }}
                  className={`p-3 rounded text-left transition-colors ${
                    compartments === opt.count
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <span className={`block text-title-sm ${compartments === opt.count ? 'text-light-primary' : 'text-light-on-surface'}`}>
                    {opt.count} Compartments
                  </span>
                  <span className="block text-body-sm text-light-on-surface-variant tabular-nums">
                    {opt.weight} · +₹{opt.base} box
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-title-md text-light-on-surface mb-3">
              2. Choose Keepsake Packaging
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PACKAGING_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  aria-pressed={pkgStyle.id === style.id}
                  onClick={() => setPkgStyle(style)}
                  className={`px-3 py-2.5 rounded text-label-md transition-colors ${
                    pkgStyle.id === style.id
                      ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary font-semibold'
                      : 'border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-title-md text-light-on-surface">
                  3. Pick Dry Fruits for Your Compartments
                </h3>
                <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                  <strong className={homeIsFull ? 'text-success' : 'text-light-primary'}>
                    {homeFilledCount}/{compartments}
                  </strong>{' '}
                  compartments filled · 250g each
                  {homeFilledCount > 0 && ` · ~${homeProteinG}g protein`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearAllHomeSlots}
                  className="text-label-sm text-light-on-surface-variant hover:text-light-error transition-colors"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={handleSurpriseBox}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-light-secondary text-light-secondary bg-light-secondary-container/40 hover:bg-light-secondary-container text-label-sm font-semibold transition-colors"
                >
                  <Icon name="casino" className="text-body-sm" />
                  <span>Surprise Me</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BOX_BUILDER_ITEMS.map((item) => {
                const count = homeSlotCounts[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 transition-all bg-light-surface-container-low hover:shadow-sm ${
                      count > 0
                        ? 'border-light-primary ring-1 ring-light-primary/20 bg-light-surface-container-lowest'
                        : 'border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img src={item.image} alt={item.name} width={80} height={80} loading="lazy" decoding="async" className="w-20 h-20 rounded-md object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-title-sm font-semibold text-light-on-surface leading-snug">
                          {item.name}
                        </span>
                        <span className="block text-body-sm text-light-on-surface-variant">
                          {item.origin}
                        </span>
                        <span className="block text-title-sm text-light-primary font-semibold tabular-nums mt-0.5">
                          ₹{item.price250} <span className="text-body-sm font-normal text-light-on-surface-variant">/ 250g</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-light-outline-variant/60">
                      <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                        {count > 0 ? `${count * 250}g` : '250g / slot'}
                      </span>
                      <QuantityStepper
                        value={count}
                        decrementDisabled={count === 0}
                        decrementLabel={`Remove ${item.name} from box`}
                        incrementLabel={`Add ${item.name} to box`}
                        groupLabel={`${item.name} compartment count`}
                        onDecrement={() => handleRemoveNutFromBox(item.id)}
                        onIncrement={() => handleAddNutToBox(item)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-light-on-surface">
              4. Personalised Greeting Card Message (Optional)
            </span>
            <input
              type="text"
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Wishing you health, joy, and warm celebrations!"
              className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>

        {/* Live Box Preview */}
        <div className="lg:col-span-5 bg-light-surface-container border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-label-sm text-light-secondary uppercase">Live Box Preview</span>
              <h3 className="font-headline text-headline-md text-light-on-surface leading-tight">
                {pkgStyle.fullName} · {compartments} Slots
              </h3>
            </div>
            <Icon name="inventory_2" className="text-headline-md text-light-secondary shrink-0" />
          </div>

          <div className={`p-5 rounded-xl border border-gold-accent/60 shadow-inner transition-colors duration-300 ${pkgStyle.trayClass}`}>
            <div className="flex items-center justify-between mb-3 px-0.5">
              <span className={`font-headline text-title-lg tracking-wide ${pkgStyle.textClass}`}>
                Pistara · {pkgStyle.label}
              </span>
              <span className={`text-label-sm tabular-nums ${pkgStyle.textClass} opacity-90`}>
                {homeFilledCount}/{compartments} Filled · {homeWeightKg}kg
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {activeSlots.map((slot, idx) => {
                const isNext = idx === nextSlot % compartments;
                if (!slot) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className={`h-32 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-colors ${
                        pkgStyle.id === 'kraft' || pkgStyle.id === 'gold'
                          ? 'border-light-tertiary/45 bg-white/35 text-light-tertiary'
                          : 'border-gold-accent/55 bg-black/20 text-light-secondary-container'
                      } ${isNext ? 'ring-1 ring-gold-accent' : ''}`}
                    >
                      <Icon name="add_circle" className="text-title-lg opacity-85" />
                      <span className="text-label-sm font-medium">Slot {idx + 1} · Empty</span>
                    </div>
                  );
                }
                return (
                  <div
                    key={`${idx}-${slotPopMap[idx] || 0}`}
                    className={`relative h-32 rounded-lg overflow-hidden text-left border-2 transition-all animate-slot-pop ${
                      isNext
                        ? 'border-gold-accent ring-1 ring-gold-accent shadow-md'
                        : 'border-white/60 hover:border-gold-accent'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isNext}
                      aria-label={`Select slot ${idx + 1}: ${slot.name}`}
                      onClick={() => setNextSlot(idx)}
                      className="w-full h-full block text-left"
                    >
                      <img src={slot.image} alt="" width={400} height={300} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 py-2 pt-5">
                        <span className="block text-[11px] text-gold-accent font-medium leading-none">Slot {idx + 1} · 250g</span>
                        <span className="block text-label-md font-semibold text-white truncate mt-0.5">
                          {slot.short}
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${slot.name} from slot ${idx + 1}`}
                      onClick={(e) => handleClearHomeSlot(idx, e)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white hover:bg-light-error flex items-center justify-center shadow transition-colors"
                    >
                      <Icon name="close" className="text-[14px]" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-light-surface-container-lowest rounded p-4 border border-light-outline-variant flex flex-col gap-2">
            <div className="flex justify-between text-body-sm text-light-on-surface-variant">
              <span>Selected Assortment</span>
              <span className="tabular-nums">{formatINR(boxItemsTotal)}</span>
            </div>
            <div className="flex justify-between text-body-sm text-light-on-surface-variant">
              <span>Artisan Keepsake Box &amp; Card</span>
              <span className="tabular-nums">{formatINR(boxBasePrice)}</span>
            </div>
            <div className="flex justify-between text-title-lg text-light-primary font-semibold pt-2 border-t border-light-outline-variant">
              <span>Live Box Total</span>
              <span className="tabular-nums">{formatINR(boxTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddCustomBox}
            className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary py-3.5 px-6 rounded font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <Icon name="shopping_bag" className="text-title-md" />
            <span>
              {homeIsFull
                ? `Add Customised Box to Cart · ${formatINR(boxTotal)}`
                : `Fill ${compartments - homeFilledCount} More Compartment${compartments - homeFilledCount === 1 ? '' : 's'}`}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
