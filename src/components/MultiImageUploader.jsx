import React, { useRef, useState } from 'react';
import Icon from './Icon';
import { INVENTORY_IMAGE_OPTIONS, MAX_INVENTORY_IMAGES } from '../utils/inventoryImages';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Multi-image uploader & gallery selector with `+` add tile (max 5 images).
 * Supports uploading local files (stored as Data URLs) or choosing Pistara library assets.
 */
export default function MultiImageUploader({
  images = [],
  onChange,
  maxImages = MAX_INVENTORY_IMAGES,
}) {
  const fileInputRef = useRef(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const remaining = Math.max(0, maxImages - images.length);

  const handleFilePick = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    if (remaining <= 0) {
      setUploadError(`Maximum ${maxImages} images allowed. Remove an image to add another.`);
      return;
    }

    const validFiles = [];
    let skippedOversize = 0;
    let skippedType = 0;

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        skippedType += 1;
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        skippedOversize += 1;
        continue;
      }
      validFiles.push(file);
    }

    const sliced = validFiles.slice(0, remaining);
    const msgs = [];
    if (skippedType > 0) msgs.push(`${skippedType} non-image file(s) skipped.`);
    if (skippedOversize > 0) msgs.push(`${skippedOversize} image(s) exceeded the 2 MB limit.`);
    if (validFiles.length > remaining) msgs.push(`Only ${remaining} more image(s) added (max ${maxImages}).`);
    setUploadError(msgs.join(' '));

    if (sliced.length === 0) return;

    Promise.all(
      sliced.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      const additions = results.filter(Boolean);
      if (additions.length > 0) {
        onChange([...images, ...additions].slice(0, maxImages));
      }
    });
  };

  const handleRemove = (idx) => {
    setUploadError('');
    onChange(images.filter((_, i) => i !== idx));
  };

  const handleSetMain = (idx) => {
    if (idx === 0) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChange(next);
  };

  const handleAddFromLibrary = (src) => {
    setUploadError('');
    if (images.includes(src)) {
      const idx = images.indexOf(src);
      handleSetMain(idx);
      return;
    }
    if (images.length >= maxImages) {
      setUploadError(`Maximum ${maxImages} images reached. Remove an image first.`);
      return;
    }
    onChange([...images, src]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-label-md font-medium text-light-on-surface">
            Product Images ({images.length}/{maxImages})
          </span>
          <p className="text-label-sm text-light-on-surface-variant">
            Upload up to {maxImages} images (max 2 MB each). First image is the main display photo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowLibrary((v) => !v)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface text-label-sm font-medium text-light-primary hover:border-light-primary transition-colors"
        >
          <Icon name="photo_library" className="text-[15px]" />
          <span>{showLibrary ? 'Hide Library' : 'Pick From Catalog'}</span>
        </button>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilePick}
        className="sr-only"
        aria-label="Upload product images"
      />

      {/* 5-Slot Gallery Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {images.map((src, idx) => (
          <div
            key={`${idx}-${src.slice(0, 40)}`}
            className={`group relative aspect-square rounded-lg overflow-hidden border-2 bg-light-surface-container-low ${
              idx === 0 ? 'border-light-primary' : 'border-light-outline-variant'
            }`}
          >
            <img
              src={src}
              alt={`Product image ${idx + 1}`}
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            {idx === 0 ? (
              <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-light-primary text-gold-accent text-label-sm font-semibold">
                Main
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleSetMain(idx)}
                className="absolute bottom-1.5 left-1.5 right-1.5 py-1 rounded bg-black/70 text-white text-label-sm font-medium opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              >
                Set Main
              </button>
            )}
            <button
              type="button"
              aria-label={`Remove image ${idx + 1}`}
              onClick={() => handleRemove(idx)}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white hover:bg-light-error flex items-center justify-center transition-colors"
            >
              <Icon name="close" className="text-[14px]" />
            </button>
          </div>
        ))}

        {/* `+` Upload Tile (Shown whenever fewer than maxImages) */}
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={`Upload image (${remaining} slot${remaining === 1 ? '' : 's'} remaining)`}
            className="aspect-square rounded-lg border-2 border-dashed border-light-outline-variant bg-light-surface-container-low/50 hover:border-light-primary hover:bg-light-secondary-container/25 flex flex-col items-center justify-center gap-1 text-light-on-surface-variant hover:text-light-primary transition-all cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center">
              <Icon name="add" className="text-title-lg" />
            </span>
            <span className="text-label-sm font-semibold">Add Image</span>
            <span className="text-label-sm opacity-75 tabular-nums">{images.length}/{maxImages}</span>
          </button>
        )}
      </div>

      {uploadError && (
        <p role="alert" className="text-body-sm text-light-error font-medium">
          {uploadError}
        </p>
      )}

      {/* Optional Pistara Catalog Library Picker */}
      {showLibrary && (
        <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5 animate-fade-in">
          <span className="text-label-sm font-semibold text-light-on-surface-variant">
            Click to add from Pistara catalog library ({remaining} slot{remaining === 1 ? '' : 's'} left):
          </span>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {INVENTORY_IMAGE_OPTIONS.map((opt) => {
              const selected = images.includes(opt.src);
              return (
                <button
                  key={opt.src}
                  type="button"
                  aria-label={`Add ${opt.label} from catalog`}
                  aria-pressed={selected}
                  onClick={() => handleAddFromLibrary(opt.src)}
                  className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all ${
                    selected
                      ? 'border-light-primary ring-2 ring-light-primary/25'
                      : 'border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <img
                    src={opt.src}
                    alt={opt.label}
                    width={80}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  {selected && (
                    <span className="absolute inset-0 bg-light-primary/35 flex items-center justify-center">
                      <Icon name="check" className="text-white text-title-md" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
