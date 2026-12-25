export const BASE_CATALOG_CATEGORIES = [
  { value: 'almonds', label: 'Almonds' },
  { value: 'cashews', label: 'Cashews' },
  { value: 'pistachios', label: 'Pistachios & Walnuts' },
  { value: 'dried', label: 'Dates, Figs & Raisins' },
  { value: 'snacks', label: 'Seeds & Healthy Snacks' },
];

export const CATEGORY_LABELS = Object.fromEntries(
  BASE_CATALOG_CATEGORIES.map((c) => [c.value, c.label])
);

export function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function csvCell(value) {
  const raw = value == null ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadCsv(filename, headers, rows) {
  const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseOrderTimestamp(order) {
  const full = Date.parse(`${order?.date || ''} ${order?.time || ''}`.trim());
  if (!Number.isNaN(full)) return full;
  const dateOnly = Date.parse(order?.date || '');
  return Number.isNaN(dateOnly) ? 0 : dateOnly;
}

export function formatTimestamp(date = new Date()) {
  const d = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const t = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();
  return `${d} · ${t}`;
}

export function getStockStatus(item) {
  const reorder = Math.max(1, Number(item?.reorderPoint) || 25);
  const maxKg = Math.max(1, Number(item?.maxKg) || 1);
  const stockKg = Math.max(0, Number(item?.stockKg) || 0);
  const pct = Math.min(100, Math.round((stockKg / maxKg) * 100));
  if (stockKg <= reorder) return { key: 'low', label: 'Low Stock', pct, reorder };
  if (pct >= 60) return { key: 'healthy', label: 'Healthy', pct, reorder };
  return { key: 'moderate', label: 'Moderate', pct, reorder };
}

export function getLowStockCount(inventory = []) {
  return inventory.filter((item) => item.stockKg <= (Number(item.reorderPoint) || 25)).length;
}

export function getPendingDispatchCount(orders = []) {
  return orders.filter((o) => o.adminStatus === 'Packing').length;
}
