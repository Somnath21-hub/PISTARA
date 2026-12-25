import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import MultiImageUploader from '../components/MultiImageUploader';
import useDialogBehavior from '../hooks/useDialogBehavior';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { MAX_INVENTORY_IMAGES } from '../utils/inventoryImages';
import {
  PRESET_PACK_SIZES,
  PACK_UNIT_OPTIONS,
  SERVING_BASIS_PRESETS,
  formatPackLabel,
  parsePackSize,
} from '../utils/productPrices';
import { getLowStockCount, getPendingDispatchCount } from '../utils/adminHelpers';

const CATALOG_CATEGORIES = [
  { value: 'almonds', label: 'Almonds' },
  { value: 'cashews', label: 'Cashews' },
  { value: 'pistachios', label: 'Pistachios & Walnuts' },
  { value: 'dried', label: 'Dates, Figs & Raisins' },
  { value: 'snacks', label: 'Seeds & Healthy Snacks' },
];

const HOME_CATEGORIES = [
  { value: 'nuts', label: 'Nuts' },
  { value: 'dried', label: 'Dates & Figs' },
  { value: 'snacks', label: 'Healthy Snacks' },
];

const DEFAULT_PACK_ROWS = [
  { size: '100g', sell: 249, mrp: 299 },
  { size: '250g', sell: 549, mrp: 699 },
  { size: '500g', sell: 1049, mrp: 1349 },
  { size: '1kg', sell: 1999, mrp: 2599 },
];

function pricesToRows(pricesObj) {
  const entries = Object.entries(pricesObj || {});
  const source = entries.length > 0
    ? entries.map(([size, pair]) => ({ size, sell: pair?.[0] ?? '', mrp: pair?.[1] ?? '' }))
    : DEFAULT_PACK_ROWS;
  return source.map((row, idx) => {
    const parsed = parsePackSize(row.size);
    return {
      key: `pack-${idx}-${row.size}`,
      qty: parsed.qty,
      unit: parsed.unit,
      customUnit: parsed.customUnit,
      sell: row.sell,
      mrp: row.mrp,
    };
  });
}

function getRowSizeLabel(row) {
  return formatPackLabel(row.qty, row.unit, row.customUnit);
}

const DEFAULT_NUTRITION = [
  ['Energy', ''],
  ['Protein', ''],
  ['Dietary Fibre', ''],
  ['Total Fat (Natural Oils)', ''],
  ['Carbohydrates', ''],
];

function slugify(str = '') {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function AdminCatalogFormPage() {
  const { productId } = useParams();
  const isEdit = Boolean(productId);
  const navigate = useNavigate();
  const {
    orders,
    inventory,
    products,
    categories,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useStore();

  const catalogCategoryOptions = useMemo(() => {
    const map = new Map(CATALOG_CATEGORIES.map((c) => [c.value, c.label]));
    for (const c of categories) {
      if (c.filterCat && c.filterCat !== 'all' && !map.has(c.filterCat)) {
        map.set(c.filterCat, c.name);
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [categories]);

  const existing = useMemo(
    () => (isEdit ? products.find((p) => p.id === productId || p.slug === productId) || null : null),
    [isEdit, products, productId]
  );

  const [name, setName] = useState(existing?.name || '');
  const [fullTitle, setFullTitle] = useState(existing?.fullTitle || '');
  const [id, setId] = useState(existing?.id || '');
  const [slug, setSlug] = useState(existing?.slug || '');
  const [catalogCategory, setCatalogCategory] = useState(existing?.catalogCategory || 'almonds');
  const [homeCategory, setHomeCategory] = useState(existing?.homeCategory || 'nuts');
  const [origin, setOrigin] = useState(existing?.origin || '');
  const [badge, setBadge] = useState(existing?.badge || '');
  const [inStock, setInStock] = useState(existing ? Boolean(existing.inStock) : true);
  const [packRows, setPackRows] = useState(() => pricesToRows(existing?.prices));
  const [showAddPack, setShowAddPack] = useState(false);
  const [customPackVal, setCustomPackVal] = useState('');
  const [customPackUnit, setCustomPackUnit] = useState('gm');
  const [customPackUnitLabel, setCustomPackUnitLabel] = useState('');
  const [addPackError, setAddPackError] = useState('');
  const closeAddPackBtnRef = useRef(null);
  const [servingSize, setServingSize] = useState(existing?.servingSize || '100g');
  const [description, setDescription] = useState(existing?.description || '');
  const [ingredients, setIngredients] = useState(existing?.ingredients || '');
  const [story, setStory] = useState(existing?.story || '');
  const [shelfLife, setShelfLife] = useState(existing?.specs?.shelfLife || '');
  const [packaging, setPackaging] = useState(existing?.specs?.packaging || '');
  const [allergen, setAllergen] = useState(existing?.specs?.allergen || '');
  const [storage, setStorage] = useState(existing?.specs?.storage || '');
  const [nutrition, setNutrition] = useState(() =>
    existing?.nutrition?.length ? existing.nutrition : DEFAULT_NUTRITION
  );
  const [images, setImages] = useState(() => {
    if (!existing) return ['/images/almonds.webp'];
    const srcs = (existing.gallery || []).map((g) => g.src).filter(Boolean);
    return srcs.length > 0 ? srcs.slice(0, MAX_INVENTORY_IMAGES) : [existing.image];
  });
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setName(existing.name || '');
    setFullTitle(existing.fullTitle || '');
    setId(existing.id || '');
    setSlug(existing.slug || '');
    setCatalogCategory(existing.catalogCategory || 'almonds');
    setHomeCategory(existing.homeCategory || 'nuts');
    setOrigin(existing.origin || '');
    setBadge(existing.badge || '');
    setInStock(Boolean(existing.inStock));
    setPackRows(pricesToRows(existing.prices));
    setServingSize(existing.servingSize || '100g');
    setDescription(existing.description || '');
    setIngredients(existing.ingredients || '');
    setStory(existing.story || '');
    setShelfLife(existing.specs?.shelfLife || '');
    setPackaging(existing.specs?.packaging || '');
    setAllergen(existing.specs?.allergen || '');
    setStorage(existing.specs?.storage || '');
    setNutrition(existing.nutrition?.length ? existing.nutrition : DEFAULT_NUTRITION);
    const srcs = (existing.gallery || []).map((g) => g.src).filter(Boolean);
    setImages(srcs.length > 0 ? srcs.slice(0, MAX_INVENTORY_IMAGES) : [existing.image]);
  }, [existing]);

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const handleNameChange = (val) => {
    setName(val);
    if (!isEdit) {
      if (!slug || slug === slugify(name)) setSlug(slugify(val));
      if (!id || id === slugify(name)) setId(slugify(val));
    }
    setErrors((p) => ({ ...p, name: undefined }));
  };

  const handlePackFieldChange = (rowIdx, field, rawVal) => {
    setPackRows((prev) =>
      prev.map((row, idx) => (idx === rowIdx ? { ...row, [field]: rawVal } : row))
    );
    setErrors((p) => ({ ...p, prices: undefined }));
  };

  const handlePriceChange = (rowIdx, field, rawVal) => {
    const num = rawVal === '' ? '' : Math.max(0, Number(rawVal) || 0);
    setPackRows((prev) =>
      prev.map((row, idx) => (idx === rowIdx ? { ...row, [field]: num } : row))
    );
  };

  const addPackSize = (rawLabel) => {
    const label = rawLabel.trim();
    if (!label) {
      setAddPackError('Enter a pack size value or label.');
      return false;
    }
    const exists = packRows.some((r) => getRowSizeLabel(r).toLowerCase() === label.toLowerCase());
    if (exists) {
      setAddPackError(`"${label}" is already added.`);
      return false;
    }
    const parsed = parsePackSize(label);
    setPackRows((prev) => [
      ...prev,
      {
        key: `pack-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        qty: parsed.qty,
        unit: parsed.unit,
        customUnit: parsed.customUnit,
        sell: '',
        mrp: '',
      },
    ]);
    setAddPackError('');
    setErrors((p) => ({ ...p, prices: undefined }));
    return true;
  };

  const handleAddCustomPack = () => {
    if (customPackUnit === 'custom' && !customPackVal.trim()) {
      setAddPackError('Enter a pack size or custom label.');
      return;
    }
    const label = formatPackLabel(customPackVal, customPackUnit, customPackUnitLabel);
    if (addPackSize(label)) {
      setCustomPackVal('');
      setCustomPackUnitLabel('');
    }
  };

  const handleRemovePack = (rowIdx) => {
    setPackRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== rowIdx);
    });
    setErrors((p) => ({ ...p, prices: undefined }));
  };

  const openAddPackPicker = () => {
    setAddPackError('');
    setShowAddPack(true);
  };

  const closeAddPackModal = useCallback(() => {
    setShowAddPack(false);
    setAddPackError('');
  }, []);

  useDialogBehavior(showAddPack, closeAddPackModal, closeAddPackBtnRef);

  const handleNutritionChange = (rowIdx, colIdx, val) => {
    setNutrition((prev) =>
      prev.map((row, idx) => (idx === rowIdx ? (colIdx === 0 ? [val, row[1]] : [row[0], val]) : row))
    );
  };

  const handleAddNutritionRow = () => {
    setNutrition((prev) => [...prev, ['', '']]);
  };

  const handleRemoveNutritionRow = (rowIdx) => {
    setNutrition((prev) => prev.filter((_, idx) => idx !== rowIdx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Enter a product name.';
    if (!id.trim() && !isEdit) nextErrors.id = 'Enter a unique product ID.';
    if (!slug.trim()) nextErrors.slug = 'Enter a URL slug.';
    if (!origin.trim()) nextErrors.origin = 'Enter the product origin.';
    if (!description.trim()) nextErrors.description = 'Enter a short product description.';
    if (images.length === 0) nextErrors.images = 'Add at least 1 product image.';
    if (packRows.length === 0) {
      nextErrors.prices = 'Add at least 1 pack size with selling price & MRP.';
    } else {
      const seenLabels = new Set();
      for (const row of packRows) {
        const label = getRowSizeLabel(row);
        if (!label) {
          nextErrors.prices = 'Every pack row needs a size/quantity value.';
          break;
        }
        const lower = label.toLowerCase();
        if (seenLabels.has(lower)) {
          nextErrors.prices = `Duplicate pack size "${label}". Please make each pack size unique.`;
          break;
        }
        seenLabels.add(lower);
        if (!row.sell || Number(row.sell) <= 0 || !row.mrp || Number(row.mrp) <= 0) {
          nextErrors.prices = `Enter valid selling price & MRP for all pack sizes (missing ${label}).`;
          break;
        }
        if (Number(row.sell) > Number(row.mrp)) {
          nextErrors.prices = `Selling price cannot exceed MRP for ${label}.`;
          break;
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const normalizedPrices = {};
    for (const row of packRows) {
      normalizedPrices[getRowSizeLabel(row)] = [Number(row.sell), Number(row.mrp)];
    }

    const payload = {
      id,
      slug,
      name,
      fullTitle: fullTitle || name,
      origin,
      catalogCategory,
      homeCategory,
      badge,
      inStock,
      prices: normalizedPrices,
      servingSize: servingSize.trim() || '100g',
      description,
      ingredients,
      story,
      specs: { origin, shelfLife, packaging, allergen, storage },
      nutrition,
      images,
    };

    setErrors({});
    if (isEdit && existing) {
      if (updateProduct(existing.id, payload)) {
        navigate('/admin/catalog');
      }
    } else {
      const created = createProduct(payload);
      if (created) navigate('/admin/catalog');
    }
  };

  const handleDelete = () => {
    if (!existing) return;
    deleteProduct(existing.id);
    navigate('/admin/catalog');
  };

  const previewRow =
    packRows.find((r) => ['250g', '250gm'].includes(getRowSizeLabel(r).toLowerCase())) ||
    packRows[0] ||
    { qty: '250', unit: 'g', customUnit: '', sell: 0, mrp: 0 };
  const previewSell = previewRow.sell;
  const previewMrp = previewRow.mrp;
  const previewSize = getRowSizeLabel(previewRow) || 'Pack';
  const previewDiscount =
    Number(previewMrp) > 0 && Number(previewSell) > 0
      ? Math.round(((Number(previewMrp) - Number(previewSell)) / Number(previewMrp)) * 100)
      : 0;

  const inputClass = (field) =>
    `w-full rounded-md border bg-light-surface px-3 py-2.5 text-body-sm focus:border-light-primary transition-colors ${
      errors[field] ? 'border-light-error' : 'border-light-outline-variant'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={isEdit ? 'Edit Product — Catalog | Pistara' : 'Add Product — Catalog | Pistara'}
        description="Create or edit Pistara catalog products, pack prices, specifications, nutrition facts, and gallery images."
        path={isEdit ? `/admin/catalog/${productId}/edit` : '/admin/catalog/new'}
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="catalog-form"
        productId={productId || ''}
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-[1220px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Catalog', to: '/admin/catalog' },
                { label: isEdit ? (existing ? `Edit ${existing.name}` : 'Not Found') : 'Add Product' },
              ]}
            />
            {isEdit && existing && (
              <Link
                to={`/product/${existing.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-primary hover:border-light-primary"
              >
                <Icon name="open_in_new" className="text-[15px]" />
                <span>View Live</span>
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1220px] w-full mx-auto flex flex-col gap-6">
          {isEdit && !existing ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="storefront" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Product Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find this catalog product to edit.
              </p>
              <Link
                to="/admin/catalog"
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                Back to Catalog
              </Link>
            </div>
          ) : (
            <>
              <section>
                <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                  {isEdit ? 'Edit Catalog Product' : 'Create New Product'}
                </h1>
                <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                  Manage identity, pack-size pricing, harvest story, specifications, nutrition facts, and up to 5 images.
                </p>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleSubmit} className="lg:col-span-8 flex flex-col gap-6">
                  {/* 1. Identity */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      1. Basic Identity &amp; Category
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Product Name *</span>
                        <input
                          type="text"
                          aria-invalid={Boolean(errors.name)}
                          value={name}
                          onChange={(e) => handleNameChange(e.target.value)}
                          placeholder="e.g. Kashmiri Mamra Almonds"
                          className={inputClass('name')}
                        />
                        {errors.name && <span role="alert" className="text-label-sm text-light-error">{errors.name}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Full Display Title</span>
                        <input
                          type="text"
                          value={fullTitle}
                          onChange={(e) => setFullTitle(e.target.value)}
                          placeholder="e.g. Kashmiri Mamra Almonds (Organic Grade)"
                          className={inputClass('fullTitle')}
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Product ID / SKU *</span>
                        <input
                          type="text"
                          disabled={isEdit}
                          aria-invalid={Boolean(errors.id)}
                          value={id}
                          onChange={(e) => {
                            setId(slugify(e.target.value));
                            setErrors((p) => ({ ...p, id: undefined }));
                          }}
                          placeholder="e.g. mamra"
                          className={`${inputClass('id')} disabled:opacity-60`}
                        />
                        {errors.id && <span role="alert" className="text-label-sm text-light-error">{errors.id}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">URL Slug *</span>
                        <input
                          type="text"
                          aria-invalid={Boolean(errors.slug)}
                          value={slug}
                          onChange={(e) => {
                            setSlug(slugify(e.target.value));
                            setErrors((p) => ({ ...p, slug: undefined }));
                          }}
                          placeholder="e.g. kashmiri-mamra-almonds"
                          className={inputClass('slug')}
                        />
                        {errors.slug && <span role="alert" className="text-label-sm text-light-error">{errors.slug}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Catalog Category *</span>
                        <select
                          value={catalogCategory}
                          onChange={(e) => setCatalogCategory(e.target.value)}
                          className={inputClass('catalogCategory')}
                        >
                          {catalogCategoryOptions.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Homepage Group</span>
                        <select
                          value={homeCategory}
                          onChange={(e) => setHomeCategory(e.target.value)}
                          className={inputClass('homeCategory')}
                        >
                          {HOME_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Origin / Region *</span>
                        <input
                          type="text"
                          aria-invalid={Boolean(errors.origin)}
                          value={origin}
                          onChange={(e) => {
                            setOrigin(e.target.value);
                            setErrors((p) => ({ ...p, origin: undefined }));
                          }}
                          placeholder="e.g. Pampore, Kashmir"
                          className={inputClass('origin')}
                        />
                        {errors.origin && <span role="alert" className="text-label-sm text-light-error">{errors.origin}</span>}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Highlight Badge</span>
                        <input
                          type="text"
                          value={badge}
                          onChange={(e) => setBadge(e.target.value)}
                          placeholder="e.g. Best Seller, Chef Pick"
                          className={inputClass('badge')}
                        />
                      </label>

                      <label className="sm:col-span-2 flex items-center gap-2.5 text-body-sm cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={inStock}
                          onChange={(e) => setInStock(e.target.checked)}
                          className="w-4 h-4 rounded border-light-outline-variant accent-light-primary"
                        />
                        <span className="font-medium text-light-on-surface">In Stock (available for purchase)</span>
                      </label>
                    </div>
                  </section>

                  {/* 2. Pack Sizes & Pricing */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant">
                      <div>
                        <h2 className="font-headline text-headline-sm text-light-on-surface">
                          2. Pack Sizes &amp; Pricing (INR)
                        </h2>
                        <p className="text-label-sm text-light-on-surface-variant">
                          Add presets or create custom pack sizes dynamically ({packRows.length} active).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openAddPackPicker}
                        aria-haspopup="dialog"
                        aria-expanded={showAddPack}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-primary/30 bg-light-primary/5 text-label-sm font-semibold text-light-primary hover:bg-light-primary/10 transition-colors"
                      >
                        <Icon name="add" className="text-[16px]" />
                        <span>Add Pack Size</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {packRows.map((row, idx) => {
                        const { key, qty, unit, customUnit, sell, mrp } = row;
                        const sizeLabel = getRowSizeLabel(row) || `Pack ${idx + 1}`;
                        const pct =
                          Number(mrp) > 0 && Number(sell) > 0 && Number(sell) <= Number(mrp)
                            ? Math.round(((Number(mrp) - Number(sell)) / Number(mrp)) * 100)
                            : 0;
                        return (
                          <div key={key} className="p-3.5 rounded-md border border-light-outline-variant bg-light-surface-container-low/50 flex flex-col gap-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <input
                                  type="text"
                                  aria-label={`Pack size value ${idx + 1}`}
                                  value={qty}
                                  onChange={(e) => handlePackFieldChange(idx, 'qty', e.target.value)}
                                  placeholder="Size"
                                  className="w-20 rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm font-semibold text-light-on-surface tabular-nums focus:border-light-primary"
                                />
                                <select
                                  aria-label={`Pack size unit ${idx + 1}`}
                                  value={unit}
                                  onChange={(e) => handlePackFieldChange(idx, 'unit', e.target.value)}
                                  className="rounded border border-light-outline-variant bg-light-surface px-1.5 py-1 text-body-sm text-light-on-surface focus:border-light-primary"
                                >
                                  {PACK_UNIT_OPTIONS.map((u) => (
                                    <option key={u.value} value={u.value}>
                                      {u.label}
                                    </option>
                                  ))}
                                </select>
                                {unit === 'custom' && (
                                  <input
                                    type="text"
                                    aria-label={`Custom unit for pack ${idx + 1}`}
                                    value={customUnit}
                                    onChange={(e) => handlePackFieldChange(idx, 'customUnit', e.target.value)}
                                    placeholder="unit"
                                    className="w-16 rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm text-light-on-surface focus:border-light-primary"
                                  />
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {pct > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-success/10 text-success text-label-sm font-semibold tabular-nums">
                                    {pct}% OFF
                                  </span>
                                )}
                                {packRows.length > 1 && (
                                  <button
                                    type="button"
                                    aria-label={`Remove ${sizeLabel} pack size`}
                                    onClick={() => handleRemovePack(idx)}
                                    className="w-6 h-6 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/30 flex items-center justify-center transition-colors"
                                  >
                                    <Icon name="close" className="text-[15px]" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                              <label className="flex flex-col gap-1">
                                <span className="text-label-sm text-light-on-surface-variant">Selling (₹)</span>
                                <input
                                  type="number"
                                  min={1}
                                  value={sell}
                                  onChange={(e) => {
                                    handlePriceChange(idx, 'sell', e.target.value);
                                    setErrors((p) => ({ ...p, prices: undefined }));
                                  }}
                                  className="rounded-md border border-light-outline-variant bg-light-surface px-2.5 py-2 text-body-sm tabular-nums focus:border-light-primary"
                                />
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="text-label-sm text-light-on-surface-variant">MRP (₹)</span>
                                <input
                                  type="number"
                                  min={1}
                                  value={mrp}
                                  onChange={(e) => {
                                    handlePriceChange(idx, 'mrp', e.target.value);
                                    setErrors((p) => ({ ...p, prices: undefined }));
                                  }}
                                  className="rounded-md border border-light-outline-variant bg-light-surface px-2.5 py-2 text-body-sm tabular-nums focus:border-light-primary"
                                />
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {errors.prices && (
                      <p role="alert" className="text-body-sm text-light-error font-medium">
                        {errors.prices}
                      </p>
                    )}
                  </section>

                  {/* 3. Descriptions & Harvest Story */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      3. Description, Ingredients &amp; Story
                    </h2>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Short Description *</span>
                      <textarea
                        rows={3}
                        aria-invalid={Boolean(errors.description)}
                        value={description}
                        onChange={(e) => {
                          setDescription(e.target.value);
                          setErrors((p) => ({ ...p, description: undefined }));
                        }}
                        placeholder="Highlight origin, taste, crunch, and processing quality..."
                        className={`${inputClass('description')} resize-y`}
                      />
                      {errors.description && <span role="alert" className="text-label-sm text-light-error">{errors.description}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Ingredients</span>
                      <input
                        type="text"
                        value={ingredients}
                        onChange={(e) => setIngredients(e.target.value)}
                        placeholder="e.g. 100% Raw Whole Kashmiri Mamra Almonds."
                        className={inputClass('ingredients')}
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md font-medium text-light-on-surface">Harvest Story</span>
                      <textarea
                        rows={2}
                        value={story}
                        onChange={(e) => setStory(e.target.value)}
                        placeholder="Share how this harvest is grown, graded, or enjoyed..."
                        className={`${inputClass('story')} resize-y`}
                      />
                    </label>
                  </section>

                  {/* 4. Specs */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      4. Product Specifications
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Shelf Life</span>
                        <input
                          type="text"
                          value={shelfLife}
                          onChange={(e) => setShelfLife(e.target.value)}
                          placeholder="e.g. 9 Months (Sealed)"
                          className={inputClass('shelfLife')}
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Packaging</span>
                        <input
                          type="text"
                          value={packaging}
                          onChange={(e) => setPackaging(e.target.value)}
                          placeholder="e.g. Nitrogen-Flushed Jar"
                          className={inputClass('packaging')}
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Allergen Info</span>
                        <input
                          type="text"
                          value={allergen}
                          onChange={(e) => setAllergen(e.target.value)}
                          placeholder="e.g. Tree Nuts (Almonds)"
                          className={inputClass('allergen')}
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="text-label-md font-medium text-light-on-surface">Storage Instructions</span>
                        <input
                          type="text"
                          value={storage}
                          onChange={(e) => setStorage(e.target.value)}
                          placeholder="e.g. Store in a cool, dry place."
                          className={inputClass('storage')}
                        />
                      </label>
                    </div>
                  </section>

                  {/* 5. Nutrition & Images */}
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant">
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        5. Nutrition Facts (Per {servingSize.trim() || '100g'})
                      </h2>
                      <div className="flex items-center gap-2.5">
                        <label className="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant">
                          <span>Per</span>
                          <input
                            type="text"
                            list="serving-basis-presets"
                            aria-label="Nutrition serving size and unit"
                            value={servingSize}
                            onChange={(e) => setServingSize(e.target.value)}
                            placeholder="100g / 100gm / 1 box"
                            className="w-28 rounded-md border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm text-light-on-surface focus:border-light-primary"
                          />
                          <datalist id="serving-basis-presets">
                            {SERVING_BASIS_PRESETS.map((preset) => (
                              <option key={preset} value={preset} />
                            ))}
                          </datalist>
                        </label>
                        <button
                          type="button"
                          onClick={handleAddNutritionRow}
                          className="inline-flex items-center gap-1 text-label-sm font-semibold text-light-primary hover:underline"
                        >
                          <Icon name="add" className="text-[16px]" />
                          <span>Add Row</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {nutrition.map(([label, val], idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            aria-label={`Nutrient name row ${idx + 1}`}
                            value={label}
                            onChange={(e) => handleNutritionChange(idx, 0, e.target.value)}
                            placeholder="Nutrient (e.g. Protein)"
                            className="flex-1 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
                          />
                          <input
                            type="text"
                            aria-label={`Nutrient value row ${idx + 1}`}
                            value={val}
                            onChange={(e) => handleNutritionChange(idx, 1, e.target.value)}
                            placeholder="Value (e.g. 21.2 g)"
                            className="w-36 sm:w-44 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm tabular-nums focus:border-light-primary"
                          />
                          <button
                            type="button"
                            aria-label={`Remove nutrition row ${idx + 1}`}
                            onClick={() => handleRemoveNutritionRow(idx)}
                            className="p-2 rounded-md text-light-on-surface-variant hover:text-light-error transition-colors"
                          >
                            <Icon name="close" className="text-[16px]" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      6. Product Images (Max 5)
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
                      to="/admin/catalog"
                      className="px-5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-md font-medium text-light-on-surface hover:border-light-primary"
                    >
                      Cancel
                    </Link>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
                    >
                      <Icon name="save" className="text-title-sm" />
                      <span>{isEdit ? 'Save Product' : 'Create Product'}</span>
                    </button>
                  </div>
                </form>

                {/* Sticky Live Card Preview */}
                <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Storefront Preview
                    </h2>
                    <div className="rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                      <div className="relative aspect-square bg-light-surface-container-low">
                        <img
                          src={images[0] || '/images/almonds.webp'}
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
                        <span className={`inline-flex self-start mt-1 px-2 py-0.5 rounded-full text-label-sm font-medium ${inStock ? 'bg-success/10 text-success' : 'bg-warning/15 text-warning'}`}>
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
                          onClick={() => setConfirmDelete(true)}
                          className="py-2 px-4 rounded-md border border-light-error text-light-error text-label-sm font-semibold hover:bg-light-error-container/30"
                        >
                          Delete Product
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

      {/* Add Pack Size Pop-up Modal */}
      {showAddPack && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add pack size"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAddPackModal();
          }}
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-lg w-full p-6 shadow-2xl relative flex flex-col gap-5 animate-fade-in">
            <button
              ref={closeAddPackBtnRef}
              type="button"
              onClick={closeAddPackModal}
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
                      onClick={() => addPackSize(preset)}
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
                  onChange={(e) => {
                    setCustomPackVal(e.target.value);
                    setAddPackError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomPack();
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
                  onChange={(e) => {
                    setCustomPackUnit(e.target.value);
                    setCustomPackUnitLabel('');
                    setAddPackError('');
                  }}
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
                    onChange={(e) => {
                      setCustomPackUnitLabel(e.target.value);
                      setAddPackError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomPack();
                      }
                    }}
                    placeholder="Unit (optional, e.g. tray)"
                    className="w-full sm:w-44 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
                  />
                )}
                <button
                  type="button"
                  onClick={handleAddCustomPack}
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
                onClick={closeAddPackModal}
                className="px-5 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold hover:bg-light-primary-container transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
