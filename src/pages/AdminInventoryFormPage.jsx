import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { INVENTORY_IMAGE_OPTIONS, getInventoryImage } from '../utils/inventoryImages';
import { getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';

export default function AdminInventoryFormPage() {
  const { invId } = useParams();
  const isEdit = Boolean(invId);
  const navigate = useNavigate();
  const {
    orders,
    inventory,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
  } = useStore();

  const existingItem = useMemo(
    () => (isEdit ? inventory.find((i) => i.id === invId) || null : null),
    [isEdit, inventory, invId]
  );

  const [name, setName] = useState(existingItem?.name || '');
  const [batch, setBatch] = useState(existingItem?.batch || '');
  const [image, setImage] = useState(existingItem ? getInventoryImage(existingItem) : '/images/almonds.webp');
  const [stockKg, setStockKg] = useState(existingItem?.stockKg ?? 50);
  const [maxKg, setMaxKg] = useState(existingItem?.maxKg ?? 150);
  const [reorderPoint, setReorderPoint] = useState(existingItem?.reorderPoint ?? 25);
  const [category, setCategory] = useState(existingItem?.category || '');
  const [origin, setOrigin] = useState(existingItem?.origin || '');
  const [notes, setNotes] = useState(existingItem?.notes || '');
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!existingItem) return;
    setName(existingItem.name || '');
    setBatch(existingItem.batch || '');
    setImage(getInventoryImage(existingItem));
    setStockKg(existingItem.stockKg ?? 0);
    setMaxKg(existingItem.maxKg ?? 100);
    setReorderPoint(existingItem.reorderPoint ?? 25);
    setCategory(existingItem.category || '');
    setOrigin(existingItem.origin || '');
    setNotes(existingItem.notes || '');
  }, [existingItem]);

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const previewPct = Math.min(100, Math.round(((Number(stockKg) || 0) / Math.max(1, Number(maxKg) || 1)) * 100));
  const previewIsLow = (Number(stockKg) || 0) <= (Number(reorderPoint) || 25);
  const previewStatus = previewIsLow ? 'Low Stock' : previewPct >= 60 ? 'Healthy' : 'Moderate';

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Enter a product name.';
    if (!batch.trim()) nextErrors.batch = 'Enter a batch code (e.g. KMA-201).';
    if (Number(stockKg) < 0 || Number.isNaN(Number(stockKg))) nextErrors.stockKg = 'Enter a valid stock quantity (0 or more).';
    if (Number(maxKg) < 1 || Number.isNaN(Number(maxKg))) nextErrors.maxKg = 'Max capacity must be at least 1 kg.';
    if (Number(reorderPoint) < 1 || Number.isNaN(Number(reorderPoint))) nextErrors.reorderPoint = 'Reorder point must be at least 1 kg.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    if (isEdit && existingItem) {
      updateInventoryItem(existingItem.id, {
        name,
        batch,
        image,
        stockKg,
        maxKg,
        reorderPoint,
        category,
        origin,
        notes,
      });
      navigate(`/admin/inventory/${existingItem.id}`);
    } else {
      const created = createInventoryItem({
        name,
        batch,
        image,
        stockKg,
        maxKg,
        reorderPoint,
        category,
        origin,
        notes,
      });
      if (created) navigate(`/admin/inventory/${created.id}`);
    }
  };

  const handleDelete = () => {
    if (!existingItem) return;
    deleteInventoryItem(existingItem.id);
    navigate('/admin/inventory');
  };

  const inputClass = (field) =>
    `w-full rounded-md border bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary ${
      errors[field] ? 'border-light-error' : 'border-light-outline-variant'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={isEdit ? `Edit Batch — Inventory | Pistara` : 'Add Inventory Batch — Pistara'}
        description="Create or edit Pistara cold-chain dry fruit inventory batches."
        path={isEdit ? `/admin/inventory/${invId}/edit` : '/admin/inventory/new'}
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="inventory-form"
        invId={invId || ''}
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Inventory', to: '/admin/inventory' },
                ...(isEdit && existingItem
                  ? [
                      { label: existingItem.batch, to: `/admin/inventory/${existingItem.id}` },
                      { label: 'Edit' },
                    ]
                  : [{ label: isEdit ? 'Not Found' : 'Add Batch' }]),
              ]}
            />
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1180px] w-full mx-auto flex flex-col gap-6">
          {isEdit && !existingItem ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="inventory_2" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Batch Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find this inventory batch to edit.
              </p>
              <Link
                to="/admin/inventory"
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Back to Inventory
              </Link>
            </div>
          ) : (
            <>
              <section>
                <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                  {isEdit ? 'Edit Inventory Batch' : 'Add New Inventory Batch'}
                </h1>
                <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                  {isEdit
                    ? `Update stock details and cold-chain capacity for batch #${existingItem.batch}.`
                    : 'Register a fresh harvest batch to track cold-chain stock levels.'}
                </p>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSubmit}
                  className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5 sm:col-span-2">
                      <span className="text-label-md font-medium text-light-on-surface">Product Name *</span>
                      <input
                        type="text"
                        aria-invalid={Boolean(errors.name)}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="e.g. Afghan Figs (Anjeer)"
                        className={inputClass('name')}
                      />
                      {errors.name && <span role="alert" className="text-label-sm text-light-error">{errors.name}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Batch Code *</span>
                      <input
                        type="text"
                        aria-invalid={Boolean(errors.batch)}
                        value={batch}
                        onChange={(e) => {
                          setBatch(e.target.value.toUpperCase());
                          setErrors((p) => ({ ...p, batch: undefined }));
                        }}
                        placeholder="e.g. AFG-304"
                        className={inputClass('batch')}
                      />
                      {errors.batch && <span role="alert" className="text-label-sm text-light-error">{errors.batch}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Category (Optional)</span>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="e.g. Almonds, Cashews, Dried Figs"
                        className={inputClass('category')}
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Current Stock (kg) *</span>
                      <input
                        type="number"
                        min={0}
                        aria-invalid={Boolean(errors.stockKg)}
                        value={stockKg}
                        onChange={(e) => {
                          setStockKg(e.target.value);
                          setErrors((p) => ({ ...p, stockKg: undefined }));
                        }}
                        className={`${inputClass('stockKg')} tabular-nums`}
                      />
                      {errors.stockKg && <span role="alert" className="text-label-sm text-light-error">{errors.stockKg}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Max Capacity (kg) *</span>
                      <input
                        type="number"
                        min={1}
                        aria-invalid={Boolean(errors.maxKg)}
                        value={maxKg}
                        onChange={(e) => {
                          setMaxKg(e.target.value);
                          setErrors((p) => ({ ...p, maxKg: undefined }));
                        }}
                        className={`${inputClass('maxKg')} tabular-nums`}
                      />
                      {errors.maxKg && <span role="alert" className="text-label-sm text-light-error">{errors.maxKg}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Reorder Threshold (kg) *</span>
                      <input
                        type="number"
                        min={1}
                        aria-invalid={Boolean(errors.reorderPoint)}
                        value={reorderPoint}
                        onChange={(e) => {
                          setReorderPoint(e.target.value);
                          setErrors((p) => ({ ...p, reorderPoint: undefined }));
                        }}
                        className={`${inputClass('reorderPoint')} tabular-nums`}
                      />
                      {errors.reorderPoint && <span role="alert" className="text-label-sm text-light-error">{errors.reorderPoint}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Origin (Optional)</span>
                      <input
                        type="text"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder="e.g. Kashmir, Goa, Afghanistan"
                        className={inputClass('origin')}
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 sm:col-span-2">
                      <span className="text-label-md font-medium text-light-on-surface">Storage / Lot Notes (Optional)</span>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Sealed in nitrogen-flushed drums at 18°C cold room."
                        className={`${inputClass('notes')} resize-y`}
                      />
                    </label>

                    <div className="sm:col-span-2 flex flex-col gap-2">
                      <span className="text-label-md font-medium text-light-on-surface">Product Image</span>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {INVENTORY_IMAGE_OPTIONS.map((opt) => {
                          const selected = image === opt.src;
                          return (
                            <button
                              key={opt.src}
                              type="button"
                              aria-label={`Choose ${opt.label} image`}
                              aria-pressed={selected}
                              onClick={() => setImage(opt.src)}
                              className={`rounded-md overflow-hidden aspect-square border-2 transition-all ${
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
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                    <Link
                      to={isEdit && existingItem ? `/admin/inventory/${existingItem.id}` : '/admin/inventory'}
                      className="px-4 py-2.5 rounded-md border border-light-outline-variant text-label-md font-medium text-light-on-surface hover:border-light-primary"
                    >
                      Cancel
                    </Link>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
                    >
                      <Icon name="save" className="text-title-sm" />
                      <span>{isEdit ? 'Save Changes' : 'Create Batch'}</span>
                    </button>
                  </div>
                </form>

                {/* Right: Live Preview & Delete */}
                <aside className="lg:col-span-4 flex flex-col gap-6">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Live Preview
                    </h2>
                    <div className="flex items-center gap-3">
                      <img
                        src={image || '/images/almonds.webp'}
                        alt={name.trim() || 'Inventory batch preview'}
                        width={64}
                        height={64}
                        loading="eager"
                        decoding="sync"
                        className="w-16 h-16 rounded-md object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <p className="text-title-sm font-semibold text-light-on-surface truncate">
                            {name.trim() || 'Product Name'}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-label-sm font-medium ${
                              previewIsLow
                                ? 'bg-warning/15 text-warning border border-warning/30'
                                : previewPct >= 60
                                ? 'bg-success/10 text-success border border-success/25'
                                : 'bg-light-surface-container text-light-on-surface-variant'
                            }`}
                          >
                            {previewStatus}
                          </span>
                        </div>
                        <p className="text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                          Batch #{batch.trim() || 'BATCH-000'} · {Number(stockKg) || 0} / {Number(maxKg) || 0} kg ({previewPct}%)
                        </p>
                      </div>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          previewIsLow ? 'bg-warning' : previewPct >= 60 ? 'bg-success' : 'bg-light-primary'
                        }`}
                        style={{ width: `${previewPct}%` }}
                      />
                    </div>
                  </section>

                  {isEdit && existingItem && (
                    <section className="bg-light-surface-container-lowest border border-light-error/30 rounded-lg p-5 shadow-sm flex flex-col gap-3">
                      <h2 className="text-title-sm font-semibold text-light-error">
                        Delete Batch
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant">
                        Permanently remove batch #{existingItem.batch} from inventory.
                      </p>
                      {!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="py-2 px-4 rounded-md border border-light-error text-light-error text-label-sm font-semibold hover:bg-light-error-container/30"
                        >
                          Delete Batch
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleDelete}
                            className="flex-1 py-2 px-3 rounded-md bg-light-error text-light-on-error text-label-sm font-semibold"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="px-3 py-2 rounded-md border border-light-outline-variant text-label-sm font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </section>
                  )}
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
