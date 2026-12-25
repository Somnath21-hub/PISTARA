import React, { useRef } from 'react';
import Icon from '../../Icon';
import useDialogBehavior from '../../../hooks/useDialogBehavior';
import { PRESET_PACK_SIZES, PACK_UNIT_OPTIONS } from '../../../utils/productPrices';

/**
 * Accessible pop-up modal to add preset or custom pack sizes to a catalog product.
 */
export default function AddPackSizeModal({
  isOpen,
  onClose,
  packRows,
  getRowSizeLabel,
  onAddPreset,
  customPackVal,
  onCustomPackValChange,
  customPackUnit,
  onCustomPackUnitChange,
  customPackUnitLabel,
  onCustomPackUnitLabelChange,
  onAddCustomPack,
  addPackError,
}) {
  const closeBtnRef = useRef(null);
  useDialogBehavior(isOpen, onClose, closeBtnRef);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add pack size"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-lg w-full p-6 shadow-2xl relative flex flex-col gap-5 animate-fade-in">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close add pack size modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary transition-colors"
        >
          <Icon name="close" />
        </button>

        <div className="pr-10">
          <h3 className="font-headline text-headline-md text-light-on-surface">
            Add Pack Size
          </h3>
          <p className="text-body-sm text-light-on-surface-variant mt-1">
            Pick one or more preset sizes, or create a custom pack size with any unit.
          </p>
        </div>

        <div>
          <span className="block text-label-sm font-semibold text-light-on-surface-variant mb-2">
            Quick choose preset size:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_PACK_SIZES.map((preset) => {
              const added = packRows.some(
                (r) => getRowSizeLabel(r).toLowerCase() === preset.toLowerCase()
              );
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={added}
                  onClick={() => onAddPreset(preset)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label-sm font-medium border transition-colors ${
                    added
                      ? 'border-success/30 bg-success/10 text-success cursor-default'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary hover:text-light-primary'
                  }`}
                >
                  <Icon name={added ? 'check' : 'add'} className="text-[14px]" />
                  <span>{preset}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2.5">
          <span className="text-label-sm font-semibold text-light-on-surface-variant">
            Or add custom pack size:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type={customPackUnit === 'custom' ? 'text' : 'number'}
              min={customPackUnit === 'custom' ? undefined : '0.1'}
              step={customPackUnit === 'custom' ? undefined : 'any'}
              aria-label="Custom pack size value"
              value={customPackVal}
              onChange={(e) => onCustomPackValChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onAddCustomPack();
                }
              }}
              placeholder={
                customPackUnit === 'custom'
                  ? 'e.g. Gift Tin, Trial Pack'
                  : 'e.g. 300 or 1.5'
              }
              className="flex-1 min-w-[140px] rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
            />
            <select
              aria-label="Custom pack size unit"
              value={customPackUnit}
              onChange={(e) => onCustomPackUnitChange(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
            >
              {PACK_UNIT_OPTIONS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
            {customPackUnit === 'custom' && (
              <input
                type="text"
                aria-label="Custom unit name"
                value={customPackUnitLabel}
                onChange={(e) => onCustomPackUnitLabelChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onAddCustomPack();
                  }
                }}
                placeholder="Unit (optional, e.g. tray)"
                className="w-full sm:w-44 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
              />
            )}
            <button
              type="button"
              onClick={onAddCustomPack}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              <Icon name="add" className="text-[16px]" />
              <span>Add</span>
            </button>
          </div>
          {addPackError && (
            <p role="alert" className="text-label-sm text-light-error font-medium">
              {addPackError}
            </p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
