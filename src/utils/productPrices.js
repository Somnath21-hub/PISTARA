export const PRESET_PACK_SIZES = [
  '50g',
  '100g',
  '150g',
  '200g',
  '250g',
  '500g',
  '750g',
  '1kg',
  '2kg',
  '5kg',
  '100gm',
  '250gm',
  '500gm',
  '1 pack',
  '1 box',
  '6 pcs',
  '12 pcs',
];

export const PACK_UNIT_OPTIONS = [
  { value: 'g', label: 'g' },
  { value: 'gm', label: 'gm' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'L', label: 'L' },
  { value: 'pcs', label: 'pcs' },
  { value: 'pack', label: 'pack' },
  { value: 'box', label: 'box' },
  { value: 'jar', label: 'jar' },
  { value: 'dozen', label: 'dozen' },
  { value: 'custom', label: 'Custom unit' },
];

export const SERVING_BASIS_PRESETS = [
  '100g',
  '100gm',
  '100ml',
  '30g',
  '50g',
  '1 pack',
  '1 piece',
  '1 box',
];

const KNOWN_UNITS = PACK_UNIT_OPTIONS.filter((u) => u.value !== 'custom').map((u) => u.value);
const SPACED_UNITS = new Set(['pcs', 'pack', 'box', 'jar', 'dozen']);

export function formatPackLabel(rawVal, unit, customUnit = '') {
  const val = String(rawVal || '').trim();
  if (!val) return '';
  if (unit === 'custom') {
    const cu = customUnit.trim();
    return cu ? `${val} ${cu}` : val;
  }
  return SPACED_UNITS.has(unit) ? `${val} ${unit}` : `${val}${unit}`;
}

export function parsePackSize(sizeStr = '') {
  const raw = String(sizeStr || '').trim();
  if (!raw) return { qty: '', unit: 'gm', customUnit: '' };
  const match = raw.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)?$/);
  if (match) {
    const qty = match[1];
    const parsedUnit = match[2] || '';
    if (!parsedUnit) return { qty, unit: 'custom', customUnit: '' };
    const knownMatch = KNOWN_UNITS.find((u) => u.toLowerCase() === parsedUnit.toLowerCase());
    if (knownMatch) return { qty, unit: knownMatch, customUnit: '' };
    return { qty, unit: 'custom', customUnit: parsedUnit };
  }
  return { qty: raw, unit: 'custom', customUnit: '' };
}

export function getPackSizes(product) {
  const keys = Object.keys(product?.prices || {});
  return keys.length > 0 ? keys : ['250g'];
}

export function getDefaultPackSize(product) {
  const keys = getPackSizes(product);
  if (keys.includes('250g')) return '250g';
  if (keys.includes('250gm')) return '250gm';
  return keys[0];
}

export function getPackPricePair(product, packSize) {
  const size = packSize && product?.prices?.[packSize] ? packSize : getDefaultPackSize(product);
  const pair = product?.prices?.[size];
  return {
    packSize: size,
    price: Number(pair?.[0]) || 0,
    mrp: Number(pair?.[1]) || 0,
  };
}
