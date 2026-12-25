import React, { useRef } from 'react';
import Icon from '../../Icon';
import useDialogBehavior from '../../../hooks/useDialogBehavior';
import { INVENTORY_IMAGE_OPTIONS } from '../../../utils/inventoryImages';
import { slugify } from '../../../utils/adminHelpers';

/**
 * Accessible create/edit modal for AdminCategoriesPage with image upload & library picker.
 */
export default function CategoryFormModal({
  isOpen,
  editingCat,
  onClose,
  onSubmit,
  name,
  onNameChange,
  catId,
  onCatIdChange,
  subtitle,
  onSubtitleChange,
  filterCat,
  onFilterCatChange,
  filterTargetOptions,
  image,
  onSelectImage,
  onImageUpload,
  active,
  onActiveChange,
  showOnHome,
  onShowOnHomeChange,
  formErrors,
  uploadError,
  confirmDelete,
  onSetConfirmDelete,
  onDelete,
}) {
  const closeBtnRef = useRef(null);
  const fileInputRef = useRef(null);

  useDialogBehavior(isOpen, onClose, closeBtnRef);

  if (!isOpen) return null;

  const inputClass = (field) =>
    `w-full rounded-md border bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary transition-colors ${
      formErrors[field] ? 'border-light-error' : 'border-light-outline-variant'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingCat ? `Edit category ${editingCat.name}` : 'Add category'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative animate-fade-in">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close category modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary transition-colors"
        >
          <Icon name="close" />
        </button>

        <div className="pr-10">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {editingCat ? 'Edit Category' : 'Add New Category'}
          </h2>
          <p className="text-body-sm text-light-on-surface-variant mt-1">
            Configure display details, cover image, storefront placement, and shop filter mapping.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="flex flex-col gap-1">
              <span className="text-label-md font-medium text-light-on-surface">Category Name *</span>
              <input
                type="text"
                aria-invalid={Boolean(formErrors.name)}
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="e.g. Dry Fruit Laddoos"
                className={inputClass('name')}
              />
              {formErrors.name && (
                <span role="alert" className="text-label-sm text-light-error">
                  {formErrors.name}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md font-medium text-light-on-surface">Category ID / Slug *</span>
              <input
                type="text"
                disabled={Boolean(editingCat)}
                aria-invalid={Boolean(formErrors.id)}
                value={catId}
                onChange={(e) => onCatIdChange(slugify(e.target.value))}
                placeholder="e.g. dry-fruit-laddoos"
                className={`${inputClass('id')} disabled:opacity-60`}
              />
              {formErrors.id && (
                <span role="alert" className="text-label-sm text-light-error">
                  {formErrors.id}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md font-medium text-light-on-surface">Subtitle</span>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => onSubtitleChange(e.target.value)}
                placeholder="e.g. No Refined Sugar"
                className={inputClass('subtitle')}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md font-medium text-light-on-surface">Shop Filter Key</span>
              <input
                type="text"
                list="category-filter-presets"
                value={filterCat}
                onChange={(e) => onFilterCatChange(e.target.value)}
                placeholder="e.g. almonds or snacks"
                className={inputClass('filterCat')}
              />
              <datalist id="category-filter-presets">
                {filterTargetOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </datalist>
            </label>
          </div>

          {/* Cover Image */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-label-md font-medium text-light-on-surface">Cover Image *</span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface text-label-sm font-medium text-light-primary hover:border-light-primary transition-colors"
              >
                <Icon name="upload" className="text-[15px]" />
                <span>Upload Image</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onImageUpload}
                className="sr-only"
                aria-label="Upload category cover image"
              />
            </div>

            <div className="flex items-start gap-3">
              <img
                src={image || '/images/almonds.webp'}
                alt={name.trim() || 'Category preview'}
                width={72}
                height={72}
                className="w-[72px] h-[72px] rounded-md object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
              />
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 flex-1">
                {INVENTORY_IMAGE_OPTIONS.map((opt) => {
                  const selected = image === opt.src;
                  return (
                    <button
                      key={opt.src}
                      type="button"
                      aria-label={`Choose ${opt.label}`}
                      aria-pressed={selected}
                      onClick={() => onSelectImage(opt.src)}
                      className={`relative aspect-square rounded overflow-hidden border-2 transition-all ${
                        selected
                          ? 'border-light-primary ring-2 ring-light-primary/25'
                          : 'border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <img
                        src={opt.src}
                        alt={opt.label}
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
            {uploadError && (
              <p role="alert" className="text-label-sm text-light-error">
                {uploadError}
              </p>
            )}
            {formErrors.image && (
              <p role="alert" className="text-label-sm text-light-error">
                {formErrors.image}
              </p>
            )}
          </div>

          {/* Visibility Toggles */}
          <div className="flex flex-wrap gap-5 pt-2 border-t border-light-outline-variant">
            <label className="flex items-center gap-2 text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => onActiveChange(e.target.checked)}
                className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
              />
              <span className="font-medium text-light-on-surface">Active (visible in store)</span>
            </label>
            <label className="flex items-center gap-2 text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={showOnHome}
                onChange={(e) => onShowOnHomeChange(e.target.checked)}
                className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
              />
              <span className="font-medium text-light-on-surface">Show on Homepage grid</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
            <div>
              {editingCat && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => onSetConfirmDelete(true)}
                  className="px-3.5 py-2 rounded-md border border-light-error/50 text-light-error text-label-sm font-semibold hover:bg-light-error-container/30 transition-colors"
                >
                  Delete
                </button>
              )}
              {editingCat && confirmDelete && (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onDelete}
                    className="px-3.5 py-2 rounded-md bg-light-error text-light-on-error text-label-sm font-semibold"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetConfirmDelete(false)}
                    className="px-3 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium"
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md font-medium hover:border-light-primary transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
              >
                <Icon name="save" className="text-title-sm" />
                <span>{editingCat ? 'Save Changes' : 'Create Category'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
