import React from 'react';
import Icon from '../../Icon';
import { formatINR } from '../../../data/catalog';

export default function BoxBuilderPreviewSection({
  size,
  pkg,
  activeSlots,
  filledCount,
  isComplete,
  recipient,
  giftNote,
  extraSum,
  boxQty,
  onBoxQtyChange,
  totalPrice,
  onClearSlot,
  onAddToBag,
  onBuyNow,
}) {
  return (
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
                  onClick={() => onClearSlot(idx)}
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
              onClick={() => onBoxQtyChange((q) => Math.max(1, q - 1))}
              className="w-8 h-8 flex items-center justify-center hover:bg-light-surface-container"
            >
              −
            </button>
            <span className="w-8 text-center text-label-md font-semibold tabular-nums">{boxQty}</span>
            <button
              type="button"
              aria-label="Increase box quantity"
              onClick={() => onBoxQtyChange((q) => q + 1)}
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
          onClick={onAddToBag}
          className="flex-1 py-3 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors"
        >
          Add to Bag
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          className="flex-1 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors"
        >
          {isComplete ? 'Buy Now' : `Fill ${size.slots - filledCount} More`}
        </button>
      </div>
    </aside>
  );
}
