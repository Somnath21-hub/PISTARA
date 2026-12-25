import React from 'react';
import QuantityStepper from '../../QuantityStepper';
import { BOX_BUILDER_ITEMS, formatINR } from '../../../data/catalog';

export default function BoxBuilderControlsSection({
  boxSizes,
  packagingOpts,
  size,
  onSizeChange,
  pkg,
  onPkgChange,
  filledCount,
  itemCounts,
  onAddItem,
  onRemoveItem,
  onClearAll,
  onSurpriseMe,
  recipient,
  onRecipientChange,
  giftNote,
  onGiftNoteChange,
}) {
  return (
    <div className="lg:col-span-7 flex flex-col gap-6">
      {/* Step 1: Size & Finish */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-5">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          1. Box Size &amp; Finish
        </h2>

        <div className="grid grid-cols-3 gap-3">
          {boxSizes.map((s) => {
            const selected = size.slots === s.slots;
            return (
              <button
                key={s.slots}
                type="button"
                aria-pressed={selected}
                onClick={() => onSizeChange(s)}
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
          {packagingOpts.map((opt) => {
            const selected = pkg.id === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onPkgChange(opt)}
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
              onClick={onClearAll}
              className="text-light-on-surface-variant hover:text-light-error transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={onSurpriseMe}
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
                  <QuantityStepper
                    value={count}
                    decrementDisabled={count === 0}
                    decrementLabel={`Remove one ${item.name} compartment`}
                    incrementLabel={`Add one ${item.name} compartment`}
                    groupLabel={`${item.name} compartment count`}
                    onDecrement={() => onRemoveItem(item.id)}
                    onIncrement={() => onAddItem(item)}
                  />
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
              onChange={(e) => onRecipientChange(e.target.value)}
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
              onChange={(e) => onGiftNoteChange(e.target.value)}
              placeholder="Wishing you health & joy!"
              className="rounded border border-light-outline-variant px-3 py-2.5 text-body-sm focus:border-light-primary"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
