import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import AdminSidebar from '../components/AdminSidebar';
import Breadcrumb from '../components/Breadcrumb';
import SEOHead from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { getInventoryImages } from '../utils/inventoryImages';
import { getLowStockCount, getPendingDispatchCount, getStockStatus } from '../utils/adminHelpers';

const QUICK_DELTAS = [-25, -10, -5, 5, 10, 25];

export default function AdminInventoryDetailPage() {
  const { invId } = useParams();
  const navigate = useNavigate();
  const { orders, inventory, adjustInventory, deleteInventoryItem } = useStore();

  const [customDelta, setCustomDelta] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [adjustError, setAdjustError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const item = useMemo(
    () => inventory.find((i) => i.id === invId) || null,
    [inventory, invId]
  );

  const images = useMemo(() => (item ? getInventoryImages(item) : []), [item]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    setActiveImgIdx(0);
  }, [invId]);

  const pendingCount = useMemo(() => getPendingDispatchCount(orders), [orders]);
  const lowStockCount = useMemo(() => getLowStockCount(inventory), [inventory]);

  const meta = item ? getStockStatus(item) : null;
  const unit = item?.unit || 'kg';
  const activeImg = images[activeImgIdx] || images[0] || '/images/almonds.webp';

  const hasCost = item && item.costPrice !== '' && item.costPrice !== undefined && item.costPrice !== null;
  const hasSell = item && item.sellingPrice !== '' && item.sellingPrice !== undefined && item.sellingPrice !== null;
  const marginRs = hasCost && hasSell ? Number(item.sellingPrice) - Number(item.costPrice) : null;
  const marginPct = marginRs !== null && Number(item.sellingPrice) > 0
    ? Math.round((marginRs / Number(item.sellingPrice)) * 100)
    : null;

  const handleCustomAdjust = (e) => {
    e.preventDefault();
    if (!item) return;
    const val = Number(customDelta);
    if (!Number.isFinite(val) || val === 0) {
      setAdjustError(`Enter a non-zero number of ${unit} (e.g. 15 or -5).`);
      return;
    }
    setAdjustError('');
    adjustInventory(item.id, val, adjustNote);
    setCustomDelta('');
    setAdjustNote('');
  };

  const handleDelete = () => {
    if (!item) return;
    deleteInventoryItem(item.id);
    navigate('/admin/inventory');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface overflow-x-clip">
      <SEOHead
        title={item ? `${item.name} — Inventory | Pistara` : 'Batch Not Found — Pistara'}
        description="Pistara merchant inventory batch details, gallery, pricing, and stock adjustment log."
        path={`/admin/inventory/${invId || ''}`}
        robots="noindex, nofollow"
      />

      <AdminSidebar
        mode="inventory-detail"
        invId={invId}
        pendingCount={pendingCount}
        lowStockCount={lowStockCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant px-4 sm:px-6 py-3.5 sticky top-0 z-20 print:static">
          <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Inventory', to: '/admin/inventory' },
                { label: item ? item.batch : 'Not Found' },
              ]}
            />

            {item && (
              <div className="flex items-center gap-2 print:hidden">
                <Link
                  to={`/admin/inventory/${item.id}/edit`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors"
                >
                  <Icon name="edit" className="text-body-md" />
                  <span>Edit Batch</span>
                </Link>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-medium text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <Icon name="print" className="text-body-md" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 max-w-[1180px] w-full mx-auto flex flex-col gap-6">
          {!item ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <Icon name="inventory_2" className="text-display-md text-light-outline" />
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Batch Not Found
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-md">
                We couldn&apos;t find this inventory batch in your cold-chain stock list.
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
              {/* Header with Gallery */}
              <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <div className="flex flex-col gap-2 shrink-0">
                    <img
                      src={activeImg}
                      alt={item.name}
                      width={88}
                      height={88}
                      loading="eager"
                      decoding="sync"
                      className="w-[88px] h-[88px] rounded-lg object-cover border border-light-outline-variant bg-light-surface-container-low shadow-sm"
                    />
                    {images.length > 1 && (
                      <div className="flex gap-1.5">
                        {images.map((src, idx) => (
                          <button
                            key={`${idx}-${src.slice(0, 24)}`}
                            type="button"
                            aria-label={`View image ${idx + 1} of ${images.length}`}
                            aria-pressed={idx === activeImgIdx}
                            onClick={() => setActiveImgIdx(idx)}
                            className={`w-7 h-7 rounded overflow-hidden border transition-colors ${
                              idx === activeImgIdx ? 'border-2 border-light-primary' : 'border-light-outline-variant'
                            }`}
                          >
                            <img src={src} alt="" width={28} height={28} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                        {item.name}
                      </h1>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                          meta.key === 'low'
                            ? 'bg-warning/15 text-warning border border-warning/30'
                            : meta.key === 'healthy'
                            ? 'bg-success/10 text-success border border-success/25'
                            : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                        }`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                      {item.sku ? `SKU: ${item.sku} · ` : ''}Batch #{item.batch}
                      {item.category ? ` · ${item.category}` : ''}
                      {item.origin ? ` · ${item.origin}` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="block text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    Current Stock
                  </span>
                  <span
                    className={`font-headline text-headline-lg font-semibold tabular-nums leading-none ${
                      meta.key === 'low' ? 'text-warning' : meta.key === 'healthy' ? 'text-success' : 'text-light-primary'
                    }`}
                  >
                    {item.stockKg} {unit}
                  </span>
                </div>
              </section>

              {/* KPI Cards */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Available Stock</span>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1 leading-none">
                    {item.stockKg} {unit}
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Max Capacity</span>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1 leading-none">
                    {item.maxKg} {unit}
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Capacity Fill</span>
                  <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1 leading-none">
                    {meta.pct}%
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm">
                  <span className="text-label-sm text-light-on-surface-variant">Reorder Alert</span>
                  <p className="font-headline text-headline-lg text-warning tabular-nums mt-1 leading-none">
                    {meta.reorder} {unit}
                  </p>
                </div>
              </section>

              {/* Capacity Bar */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-label-md">
                  <span className="font-semibold text-light-on-surface">Cold-Chain Bin Utilization</span>
                  <span className="tabular-nums text-light-on-surface-variant">
                    {item.stockKg} / {item.maxKg} {unit} ({meta.pct}%)
                  </span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-3.5 rounded-full transition-all duration-300 ${
                      meta.key === 'low' ? 'bg-warning' : meta.key === 'healthy' ? 'bg-success' : 'bg-light-primary'
                    }`}
                    style={{ width: `${meta.pct}%` }}
                  />
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Adjust Stock & Audit Log */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-5 print:hidden">
                    <div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        Adjust Stock Level
                      </h2>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                        Use quick buttons or enter a custom adjustment in <strong>{unit}</strong> (positive to restock, negative to deduct).
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {QUICK_DELTAS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => adjustInventory(item.id, d, d > 0 ? 'Quick restock' : 'Quick deduction')}
                          className={`px-3.5 py-2 rounded-md text-label-sm font-semibold tabular-nums transition-colors ${
                            d > 0
                              ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                              : 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                          }`}
                        >
                          {d > 0 ? `+${d} ${unit}` : `${d} ${unit}`}
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleCustomAdjust} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-4 border-t border-light-outline-variant items-end">
                      <label className="sm:col-span-3 flex flex-col gap-1">
                        <span className="text-label-sm font-medium text-light-on-surface-variant">Delta ({unit})</span>
                        <input
                          type="number"
                          value={customDelta}
                          onChange={(e) => {
                            setCustomDelta(e.target.value);
                            setAdjustError('');
                          }}
                          placeholder="e.g. 20 or -5"
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm tabular-nums focus:border-light-primary"
                        />
                      </label>
                      <label className="sm:col-span-6 flex flex-col gap-1">
                        <span className="text-label-sm font-medium text-light-on-surface-variant">Reason / Note (Optional)</span>
                        <input
                          type="text"
                          value={adjustNote}
                          onChange={(e) => setAdjustNote(e.target.value)}
                          placeholder="e.g. Received fresh harvest lot"
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm focus:border-light-primary"
                        />
                      </label>
                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          className="w-full py-2 px-4 rounded-md bg-light-primary text-light-on-primary text-label-sm font-semibold hover:bg-light-primary-container transition-colors"
                        >
                          Apply Adjustment
                        </button>
                      </div>
                      {adjustError && (
                        <p role="alert" className="sm:col-span-12 text-body-sm text-light-error font-medium">
                          {adjustError}
                        </p>
                      )}
                    </form>
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Stock Activity Log ({(item.history || []).length})
                    </h2>
                    {!(item.history && item.history.length > 0) ? (
                      <p className="text-body-sm text-light-on-surface-variant">
                        No manual stock adjustments recorded yet in this session.
                      </p>
                    ) : (
                      <div className="divide-y divide-light-outline-variant">
                        {item.history.map((entry) => (
                          <div key={entry.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-body-sm">
                            <div>
                              <p className="font-semibold text-light-on-surface">{entry.action}</p>
                              {entry.note && (
                                <p className="text-label-sm text-light-on-surface-variant">{entry.note}</p>
                              )}
                            </div>
                            <div className="text-right tabular-nums">
                              <span className="block font-medium text-light-primary">
                                Balance: {entry.stockAfter} {entry.unit || unit}
                              </span>
                              <span className="block text-label-sm text-light-on-surface-variant">
                                {entry.at}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                {/* Right: Metadata, Pricing & Delete */}
                <aside className="lg:col-span-4 flex flex-col gap-6">
                  {(hasCost || hasSell) && (
                    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-2.5 text-body-sm tabular-nums">
                      <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                        Pricing ({unit})
                      </h2>
                      {hasCost && (
                        <div className="flex justify-between gap-2">
                          <span className="text-light-on-surface-variant">Cost Price</span>
                          <span className="font-medium text-light-on-surface">{formatINR(Number(item.costPrice))}</span>
                        </div>
                      )}
                      {hasSell && (
                        <div className="flex justify-between gap-2">
                          <span className="text-light-on-surface-variant">Selling Price</span>
                          <span className="font-semibold text-light-primary">{formatINR(Number(item.sellingPrice))}</span>
                        </div>
                      )}
                      {marginRs !== null && (
                        <div className="flex justify-between gap-2 text-success font-medium pt-2 border-t border-light-outline-variant/60">
                          <span>Est. Margin</span>
                          <span>{formatINR(marginRs)} ({marginPct}%)</span>
                        </div>
                      )}
                    </section>
                  )}

                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-2.5 text-body-sm">
                    <h2 className="font-headline text-headline-sm text-light-on-surface pb-2.5 border-b border-light-outline-variant">
                      Batch Metadata
                    </h2>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">ID</span>
                      <span className="font-medium text-light-on-surface tabular-nums">{item.id}</span>
                    </div>
                    {item.sku && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">SKU</span>
                        <span className="font-semibold text-light-on-surface">{item.sku}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">Batch Code</span>
                      <span className="font-semibold text-light-primary">#{item.batch}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">Unit</span>
                      <span className="font-medium text-light-on-surface">{unit}</span>
                    </div>
                    {item.category && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Category</span>
                        <span className="font-medium text-light-on-surface">{item.category}</span>
                      </div>
                    )}
                    {item.grade && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Quality Grade</span>
                        <span className="font-medium text-light-on-surface">{item.grade}</span>
                      </div>
                    )}
                    {item.origin && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Origin</span>
                        <span className="font-medium text-light-on-surface text-right">{item.origin}</span>
                      </div>
                    )}
                    {item.supplier && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Supplier</span>
                        <span className="font-medium text-light-on-surface text-right">{item.supplier}</span>
                      </div>
                    )}
                    {item.warehouse && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Warehouse</span>
                        <span className="font-medium text-light-on-surface text-right">{item.warehouse}</span>
                      </div>
                    )}
                    {item.harvestDate && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Harvest / Packed</span>
                        <span className="font-medium text-light-on-surface tabular-nums">{item.harvestDate}</span>
                      </div>
                    )}
                    {item.expiryDate && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Best Before</span>
                        <span className="font-medium text-light-on-surface tabular-nums">{item.expiryDate}</span>
                      </div>
                    )}
                    {item.shelfLife && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Shelf Life</span>
                        <span className="font-medium text-light-on-surface">{item.shelfLife}</span>
                      </div>
                    )}
                    {item.updatedAt && (
                      <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">Last Updated</span>
                        <span className="font-medium text-light-on-surface tabular-nums text-right">{item.updatedAt}</span>
                      </div>
                    )}
                    {item.notes && (
                      <div className="pt-2.5 mt-1 border-t border-light-outline-variant">
                        <span className="block text-label-sm text-light-on-surface-variant mb-1">Notes</span>
                        <p className="text-light-on-surface leading-relaxed">{item.notes}</p>
                      </div>
                    )}
                  </section>

                  <section className="bg-light-surface-container-lowest border border-light-error/30 rounded-lg p-5 shadow-sm flex flex-col gap-3 print:hidden">
                    <h2 className="text-title-sm font-semibold text-light-error">
                      Remove Batch
                    </h2>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Deleting removes this batch permanently from your cold-chain inventory list.
                    </p>
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-md border border-light-error text-light-error text-label-sm font-semibold hover:bg-light-error-container/30 transition-colors"
                      >
                        <Icon name="delete" className="text-body-md" />
                        <span>Delete Batch</span>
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
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
