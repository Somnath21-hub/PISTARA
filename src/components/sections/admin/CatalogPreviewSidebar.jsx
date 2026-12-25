import React from 'react';
import { formatINR } from '../../../data/catalog';

/**
 * Sticky storefront preview card and inline-confirmed delete box for AdminCatalogFormPage.
 */
export default function CatalogPreviewSidebar({
  image,
  name,
  origin,
  badge,
  inStock,
  previewSell,
  previewMrp,
  previewDiscount,
  previewSize,
  isEdit,
  existing,
  confirmDelete,
  onSetConfirmDelete,
  onDelete,
}) {
  return (
    <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
          Storefront Preview
        </h2>
        <div className="rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
          <div className="relative aspect-square bg-light-surface-container-low">
            <img
              src={image || '/images/almonds.webp'}
              alt={name.trim() || 'Product preview'}
              width={320}
              height={320}
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover"
            />
            {badge.trim() && (
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-semibold">
                {badge.trim()}
              </span>
            )}
          </div>
          <div className="p-4 flex flex-col gap-1.5">
            <span className="text-label-sm text-light-secondary uppercase tracking-wider">
              {origin.trim() || 'Origin Region'}
            </span>
            <h3 className="font-headline text-headline-sm text-light-on-surface leading-tight">
              {name.trim() || 'Product Name'}
            </h3>
            <div className="flex items-baseline gap-2 tabular-nums pt-1">
              <span className="text-title-lg font-semibold text-light-primary">
                {previewSell ? formatINR(Number(previewSell)) : '₹0'}
              </span>
              {Number(previewMrp) > Number(previewSell) && (
                <span className="text-body-sm text-light-on-surface-variant line-through">
                  {formatINR(Number(previewMrp))}
                </span>
              )}
              {previewDiscount > 0 && (
                <span className="text-label-sm text-success font-semibold">
                  {previewDiscount}% OFF
                </span>
              )}
              <span className="text-label-sm text-light-on-surface-variant ml-auto">{previewSize}</span>
            </div>
            <span
              className={`inline-flex self-start mt-1 px-2 py-0.5 rounded-full text-label-sm font-medium ${
                inStock ? 'bg-success/10 text-success' : 'bg-warning/15 text-warning'
              }`}
            >
              {inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>
      </section>

      {isEdit && existing && (
        <section className="bg-light-surface-container-lowest border border-light-error/30 rounded-lg p-5 shadow-sm flex flex-col gap-3">
          <h2 className="text-title-sm font-semibold text-light-error">
            Delete Product
          </h2>
          <p className="text-body-sm text-light-on-surface-variant">
            Permanently remove &ldquo;{existing.name}&rdquo; from your admin catalog.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => onSetConfirmDelete(true)}
              className="py-2 px-4 rounded-md border border-light-error text-light-error text-label-sm font-semibold hover:bg-light-error-container/30"
            >
              Delete Product
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onDelete}
                className="flex-1 py-2 px-3 rounded-md bg-light-error text-light-on-error text-label-sm font-semibold"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => onSetConfirmDelete(false)}
                className="px-3 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      )}
    </aside>
  );
}
