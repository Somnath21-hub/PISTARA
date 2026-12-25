import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import SearchableSelect from '../components/SearchableSelect';
import MultiImageUploader from '../components/MultiImageUploader';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { getInventoryImages, MAX_INVENTORY_IMAGES } from '../utils/inventoryImages';
import { getPackPricePair, getPackSizes } from '../utils/productPrices';
import { getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';

const UNIT_OPTIONS = [
  { value: 'kg', label: 'kg — Kilograms' },
  { value: 'gm', label: 'gm — Grams' },
  { value: 'g', label: 'g — Grams' },
  { value: 'ml', label: 'ml — Milliliters' },
  { value: 'L', label: 'L — Liters' },
  { value: 'pcs', label: 'pcs — Pieces' },
  { value: 'box', label: 'box — Boxes' },
  { value: 'pack', label: 'pack — Packs' },
  { value: 'jar', label: 'jar — Jars' },
  { value: 'dozen', label: 'dozen — Dozens' },
];

const CATEGORY_OPTIONS = [
  'Almonds',
  'Cashews',
  'Pistachios & Walnuts',
  'Dates, Figs & Raisins',
  'Seeds & Healthy Snacks',
  'Gift Hampers',
];

const CATEGORY_MAP = {
  almonds: 'Almonds',
  cashews: 'Cashews',
  pistachios: 'Pistachios & Walnuts',
  dried: 'Dates, Figs & Raisins',
  snacks: 'Seeds & Healthy Snacks',
};

const GRADE_OPTIONS = [
  'Premium / Grade A',
  'Export Select',
  'Organic Certified',
  'Standard',
];

export default function AdminInventoryFormPage() {
  const { invId } = useParams();
  const isEdit = Boolean(invId);
  const navigate = useNavigate();
  const {
    orders,
    inventory,
    products,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
  } = useStore();

  const existingItem = useMemo(
    () => (isEdit ? inventory.find((i) => i.id === invId) || null : null),
    [isEdit, inventory, invId]
  );

  // Form state
  const [selectedProductId, setSelectedProductId] = useState(existingItem?.sku?.toLowerCase() || '');
  const [name, setName] = useState(existingItem?.name || '');
  const [sku, setSku] = useState(existingItem?.sku || '');
  const [batch, setBatch] = useState(existingItem?.batch || '');
  const [category, setCategory] = useState(existingItem?.category || '');
  const [origin, setOrigin] = useState(existingItem?.origin || '');
  const [unit, setUnit] = useState(existingItem?.unit || 'kg');
  const [customUnit, setCustomUnit] = useState(
    existingItem?.unit && !UNIT_OPTIONS.some((o) => o.value === existingItem.unit)
      ? existingItem.unit
      : ''
  );
  const [isCustomUnit, setIsCustomUnit] = useState(
    Boolean(existingItem?.unit && !UNIT_OPTIONS.some((o) => o.value === existingItem.unit))
  );
  const activeUnit = isCustomUnit ? (customUnit.trim() || 'unit') : unit;
  const [stockKg, setStockKg] = useState(existingItem?.stockKg ?? 50);
  const [maxKg, setMaxKg] = useState(existingItem?.maxKg ?? 150);
  const [reorderPoint, setReorderPoint] = useState(existingItem?.reorderPoint ?? 25);
  const [costPrice, setCostPrice] = useState(existingItem?.costPrice ?? '');
  const [sellingPrice, setSellingPrice] = useState(existingItem?.sellingPrice ?? '');
  const [harvestDate, setHarvestDate] = useState(existingItem?.harvestDate || '');
  const [expiryDate, setExpiryDate] = useState(existingItem?.expiryDate || '');
  const [shelfLife, setShelfLife] = useState(existingItem?.shelfLife || '');
  const [supplier, setSupplier] = useState(existingItem?.supplier || '');
  const [warehouse, setWarehouse] = useState(existingItem?.warehouse || '');
  const [grade, setGrade] = useState(existingItem?.grade || GRADE_OPTIONS[0]);
  const [notes, setNotes] = useState(existingItem?.notes || '');
  const [images, setImages] = useState(() =>
    existingItem ? getInventoryImages(existingItem) : ['/images/almonds.webp']
  );
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!existingItem) return;
    setName(existingItem.name || '');
    setSku(existingItem.sku || '');
    setBatch(existingItem.batch || '');
    setCategory(existingItem.category || '');
    setOrigin(existingItem.origin || '');
    const nextUnit = existingItem.unit || 'kg';
    const knownUnit = UNIT_OPTIONS.some((o) => o.value === nextUnit);
    setUnit(knownUnit ? nextUnit : 'kg');
    setIsCustomUnit(!knownUnit);
    setCustomUnit(knownUnit ? '' : nextUnit);
    setStockKg(existingItem.stockKg ?? 0);
    setMaxKg(existingItem.maxKg ?? 100);
    setReorderPoint(existingItem.reorderPoint ?? 25);
    setCostPrice(existingItem.costPrice ?? '');
    setSellingPrice(existingItem.sellingPrice ?? '');
    setHarvestDate(existingItem.harvestDate || '');
    setExpiryDate(existingItem.expiryDate || '');
    setShelfLife(existingItem.shelfLife || '');
    setSupplier(existingItem.supplier || '');
    setWarehouse(existingItem.warehouse || '');
    setGrade(existingItem.grade || GRADE_OPTIONS[0]);
    setNotes(existingItem.notes || '');
    setImages(getInventoryImages(existingItem));
  }, [existingItem]);

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: p.id,
        label: p.name,
        sublabel: `${p.origin} · SKU: ${p.id.toUpperCase()}`,
        keywords: `${p.catalogCategory} ${p.id} ${p.fullTitle} ${p.origin}`,
        image: p.image,
        product: p,
      })),
    [products]
  );

  const handleSelectProduct = (opt) => {
    const p = opt.product;
    setSelectedProductId(p.id);
    setName(p.name);
    setSku(p.id.toUpperCase());
    setCategory(CATEGORY_MAP[p.catalogCategory] || '');
    setOrigin(p.specs?.origin || p.origin || '');
    setShelfLife(p.specs?.shelfLife || '');
    if (!notes.trim() && p.specs?.storage) setNotes(p.specs.storage);
    if (!batch.trim()) {
      const prefix = p.id.slice(0, 3).toUpperCase();
      setBatch(`${prefix}-${Math.floor(100 + Math.random() * 899)}`);
    }
    if (sellingPrice === '') {
      const sizes = getPackSizes(p);
      const targetKey = sizes.includes('1kg') ? '1kg' : sizes[sizes.length - 1];
      const { price: suggested } = getPackPricePair(p, targetKey);
      if (suggested > 0) setSellingPrice(suggested);
    }
    const gallerySrcs = [...new Set((p.gallery || []).map((g) => g.src).filter(Boolean))].slice(0, MAX_INVENTORY_IMAGES);
    if (gallerySrcs.length > 0) setImages(gallerySrcs);
    setErrors((prev) => ({ ...prev, name: undefined, batch: undefined }));
  };

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const previewPct = Math.min(100, Math.round(((Number(stockKg) || 0) / Math.max(1, Number(maxKg) || 1)) * 100));
  const previewIsLow = (Number(stockKg) || 0) <= (Number(reorderPoint) || 25);
  const previewStatus = previewIsLow ? 'Low Stock' : previewPct >= 60 ? 'Healthy' : 'Moderate';

  const costNum = costPrice === '' ? null : Number(costPrice);
  const sellNum = sellingPrice === '' ? null : Number(sellingPrice);
  const marginRs = costNum !== null && sellNum !== null && sellNum > 0 ? sellNum - costNum : null;
  const marginPct = marginRs !== null && sellNum > 0 ? Math.round((marginRs / sellNum) * 100) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Enter a product name or pick one from the dropdown.';
    if (!batch.trim()) nextErrors.batch = 'Enter a batch code (e.g. KMA-201).';
    if (isCustomUnit && !customUnit.trim()) nextErrors.unit = 'Enter a custom unit name.';
    if (Number(stockKg) < 0 || Number.isNaN(Number(stockKg))) nextErrors.stockKg = `Enter a valid stock quantity (0 or more ${activeUnit}).`;
    if (Number(maxKg) < 1 || Number.isNaN(Number(maxKg))) nextErrors.maxKg = `Max capacity must be at least 1 ${activeUnit}.`;
    if (Number(reorderPoint) < 1 || Number.isNaN(Number(reorderPoint))) nextErrors.reorderPoint = `Reorder point must be at least 1 ${activeUnit}.`;
    if (harvestDate && expiryDate && expiryDate < harvestDate) {
      nextErrors.expiryDate = 'Expiry date must be after the harvest/packing date.';
    }
    if (images.length === 0) {
      nextErrors.images = 'Add at least 1 product image.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = {
      name,
      sku,
      batch,
      unit: activeUnit,
      image: images[0],
      images,
      stockKg,
      maxKg,
      reorderPoint,
      category,
      origin,
      costPrice,
      sellingPrice,
      harvestDate,
      expiryDate,
      shelfLife,
      supplier,
      warehouse,
      grade,
      notes,
    };

    if (isEdit && existingItem) {
      updateInventoryItem(existingItem.id, payload);
      navigate(`/admin/inventory/${existingItem.id}`);
    } else {
      const created = createInventoryItem(payload);
      if (created) navigate(`/admin/inventory/${created.id}`);
    }
  };

  const handleDelete = () => {
    if (!existingItem) return;
    deleteInventoryItem(existingItem.id);
    navigate('/admin/inventory');
  };

  const inputClass = (field) =>
    `w-full rounded-md border bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary transition-colors ${
      errors[field] ? 'border-light-error' : 'border-light-outline-variant'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={isEdit ? `Edit Batch — Inventory | Pistara` : 'Add Inventory Batch — Pistara'}
        description="Create or edit Pistara dry fruit inventory batches with units, pricing, dates, and up to 5 images."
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
          <div className="max-w-[1220px] mx-auto flex flex-wrap items-center justify-between gap-3">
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

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1220px] w-full mx-auto flex flex-col gap-6">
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
                  Search a catalog product to auto-fill details, choose measurement unit (kg, gm, pcs, box, pack), and upload up to 5 images.
                </p>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT: Structured 4-Section Form */}
                <form onSubmit={handleSubmit} className="lg:col-span-8 flex flex-col gap-6">
                  {/* 1. Product & Identity */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      1. Product &amp; Identity
                    </h2>

                    <SearchableSelect
                      id="catalog-product-picker"
                      label="Select From Catalog (Auto-fills Details)"
                      options={productOptions}
                      value={selectedProductId}
                      placeholder="Search almonds, cashews, figs, dates, seeds..."
                      onSelect={handleSelectProduct}
                      onClear={() => setSelectedProductId('')}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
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
                          placeholder="e.g. Kashmiri Mamra Almonds"
                          className={inputClass('name')}
                        />
                        {errors.name && <span role="alert" className="text-label-sm text-light-error">{errors.name}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">SKU / Product Code</span>
                        <input
                          type="text"
                          value={sku}
                          onChange={(e) => setSku(e.target.value.toUpperCase())}
                          placeholder="e.g. MAMRA-250"
                          className={inputClass('sku')}
                        />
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
                          placeholder="e.g. KMA-204"
                          className={inputClass('batch')}
                        />
                        {errors.batch && <span role="alert" className="text-label-sm text-light-error">{errors.batch}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Category</span>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className={inputClass('category')}
                        >
                          <option value="">Select category...</option>
                          {CATEGORY_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Origin / Region</span>
                        <input
                          type="text"
                          value={origin}
                          onChange={(e) => setOrigin(e.target.value)}
                          placeholder="e.g. Pampore, Kashmir"
                          className={inputClass('origin')}
                        />
                      </label>
                    </div>
                  </section>

                  {/* 2. Stock, Measurement Unit & Pricing */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      2. Stock, Measurement Unit &amp; Pricing
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
                        <span className="text-label-md font-medium text-light-on-surface">Unit *</span>
                        <select
                          aria-label="Measurement unit"
                          value={isCustomUnit ? '__custom__' : unit}
                          onChange={(e) => {
                            if (e.target.value === '__custom__') {
                              setIsCustomUnit(true);
                            } else {
                              setIsCustomUnit(false);
                              setUnit(e.target.value);
                            }
                            setErrors((p) => ({ ...p, unit: undefined }));
                          }}
                          className={inputClass('unit')}
                        >
                          {UNIT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                          <option value="__custom__">Custom unit...</option>
                        </select>
                        {isCustomUnit && (
                          <input
                            type="text"
                            aria-label="Custom measurement unit"
                            value={customUnit}
                            onChange={(e) => {
                              setCustomUnit(e.target.value);
                              setErrors((p) => ({ ...p, unit: undefined }));
                            }}
                            placeholder="e.g. tin, tray, bundle"
                            className={inputClass('unit')}
                          />
                        )}
                        {errors.unit && <span role="alert" className="text-label-sm text-light-error">{errors.unit}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Current Stock ({activeUnit}) *</span>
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
                        <span className="text-label-md font-medium text-light-on-surface">Max Capacity ({activeUnit}) *</span>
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
                        <span className="text-label-md font-medium text-light-on-surface">Low-Stock Alert ({activeUnit}) *</span>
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
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant/60">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Cost Price (₹ / {activeUnit})</span>
                        <input
                          type="number"
                          min={0}
                          value={costPrice}
                          onChange={(e) => setCostPrice(e.target.value)}
                          placeholder={`Purchase cost per ${activeUnit}`}
                          className={`${inputClass('costPrice')} tabular-nums`}
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Selling Price (₹ / {activeUnit})</span>
                        <input
                          type="number"
                          min={0}
                          value={sellingPrice}
                          onChange={(e) => setSellingPrice(e.target.value)}
                          placeholder={`Retail price per ${activeUnit}`}
                          className={`${inputClass('sellingPrice')} tabular-nums`}
                        />
                      </label>
                    </div>
                  </section>

                  {/* 3. Quality, Dates & Storage */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      3. Quality, Dates &amp; Storage
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Harvest / Packed Date</span>
                        <input
                          type="date"
                          value={harvestDate}
                          onChange={(e) => {
                            setHarvestDate(e.target.value);
                            setErrors((p) => ({ ...p, expiryDate: undefined }));
                          }}
                          className={inputClass('harvestDate')}
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Best Before / Expiry</span>
                        <input
                          type="date"
                          aria-invalid={Boolean(errors.expiryDate)}
                          value={expiryDate}
                          onChange={(e) => {
                            setExpiryDate(e.target.value);
                            setErrors((p) => ({ ...p, expiryDate: undefined }));
                          }}
                          className={inputClass('expiryDate')}
                        />
                        {errors.expiryDate && <span role="alert" className="text-label-sm text-light-error">{errors.expiryDate}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Shelf Life</span>
                        <input
                          type="text"
                          value={shelfLife}
                          onChange={(e) => setShelfLife(e.target.value)}
                          placeholder="e.g. 9 Months"
                          className={inputClass('shelfLife')}
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Quality Grade</span>
                        <select
                          value={grade}
                          onChange={(e) => setGrade(e.target.value)}
                          className={inputClass('grade')}
                        >
                          {GRADE_OPTIONS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Supplier / Orchard</span>
                        <input
                          type="text"
                          value={supplier}
                          onChange={(e) => setSupplier(e.target.value)}
                          placeholder="e.g. Pampore Growers Co-op"
                          className={inputClass('supplier')}
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Warehouse / Bin</span>
                        <input
                          type="text"
                          value={warehouse}
                          onChange={(e) => setWarehouse(e.target.value)}
                          placeholder="e.g. Cold Room A-12"
                          className={inputClass('warehouse')}
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Storage &amp; Lot Notes</span>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Sealed in nitrogen-flushed drums at 18°C cold room."
                        className={`${inputClass('notes')} resize-y`}
                      />
                    </label>
                  </section>

                  {/* 4. Product Images (Max 5 Upload + Catalog Library) */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      4. Product Images
                    </h2>
                    <MultiImageUploader
                      images={images}
                      onChange={(next) => {
                        setImages(next);
                        if (next.length > 0) setErrors((p) => ({ ...p, images: undefined }));
                      }}
                    />
                    {errors.images && (
                      <p role="alert" className="text-body-sm text-light-error font-medium">
                        {errors.images}
                      </p>
                    )}
                  </section>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Link
                      to={isEdit && existingItem ? `/admin/inventory/${existingItem.id}` : '/admin/inventory'}
                      className="px-5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-md font-medium text-light-on-surface hover:border-light-primary"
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

                {/* RIGHT: Sticky Live Preview & Delete */}
                <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Live Preview
                    </h2>

                    <div className="flex flex-col gap-2">
                      <div className="aspect-[4/3] rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                        <img
                          src={images[0] || '/images/almonds.webp'}
                          alt={name.trim() || 'Inventory batch preview'}
                          width={320}
                          height={240}
                          loading="eager"
                          decoding="sync"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {images.length > 1 && (
                        <div className="flex gap-1.5 overflow-x-auto">
                          {images.map((src, idx) => (
                            <img
                              key={`${idx}-${src.slice(0, 24)}`}
                              src={src}
                              alt=""
                              width={44}
                              height={44}
                              loading="lazy"
                              decoding="async"
                              className={`w-11 h-11 rounded object-cover border ${
                                idx === 0 ? 'border-light-primary' : 'border-light-outline-variant'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-title-sm font-semibold text-light-on-surface">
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
                      <p className="text-label-sm text-light-on-surface-variant tabular-nums">
                        {sku.trim() ? `SKU: ${sku.trim()} · ` : ''}Batch #{batch.trim() || 'BATCH-000'}
                      </p>
                      <p className="text-label-sm text-light-on-surface-variant tabular-nums">
                        {Number(stockKg) || 0} / {Number(maxKg) || 0} {activeUnit} ({previewPct}%) · Alert ≤ {Number(reorderPoint) || 0} {activeUnit}
                      </p>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden mt-1">
                        <div
                          className={`h-2.5 rounded-full transition-all duration-300 ${
                            previewIsLow ? 'bg-warning' : previewPct >= 60 ? 'bg-success' : 'bg-light-primary'
                          }`}
                          style={{ width: `${previewPct}%` }}
                        />
                      </div>
                    </div>

                    {(sellNum !== null || costNum !== null) && (
                      <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1 text-body-sm tabular-nums">
                        {costNum !== null && (
                          <div className="flex justify-between">
                            <span className="text-light-on-surface-variant">Cost / {activeUnit}</span>
                            <span>{formatINR(costNum)}</span>
                          </div>
                        )}
                        {sellNum !== null && (
                          <div className="flex justify-between">
                            <span className="text-light-on-surface-variant">Selling / {activeUnit}</span>
                            <span className="font-semibold text-light-primary">{formatINR(sellNum)}</span>
                          </div>
                        )}
                        {marginRs !== null && (
                          <div className="flex justify-between text-success font-medium">
                            <span>Est. Margin</span>
                            <span>{formatINR(marginRs)} ({marginPct}%)</span>
                          </div>
                        )}
                      </div>
                    )}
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
