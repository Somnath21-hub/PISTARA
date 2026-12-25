export const INVENTORY_IMAGE_OPTIONS = [
  { label: 'Almonds', src: '/images/almonds.webp' },
  { label: 'Cashews', src: '/images/cashews.webp' },
  { label: 'Pistachios', src: '/images/pistachios.webp' },
  { label: 'Walnuts', src: '/images/walnuts.webp' },
  { label: 'Dates & Figs', src: '/images/dates-figs.webp' },
  { label: 'Raisins & Seeds', src: '/images/raisins-seeds.webp' },
  { label: 'Trail Mix', src: '/images/trail-mix.webp' },
  { label: 'Royal Hamper', src: '/images/hamper-royal.webp' },
];

export const MAX_INVENTORY_IMAGES = 5;

export function getInventoryImage(item) {
  if (Array.isArray(item?.images) && item.images.length > 0 && item.images[0]) {
    return item.images[0];
  }
  if (item?.image) return item.image;
  const name = (item?.name || '').toLowerCase();
  if (name.includes('cashew') || name.includes('kaju')) return '/images/cashews.webp';
  if (name.includes('pistach') || name.includes('pista')) return '/images/pistachios.webp';
  if (name.includes('walnut') || name.includes('akhrot')) return '/images/walnuts.webp';
  if (name.includes('date') || name.includes('fig') || name.includes('anjeer')) return '/images/dates-figs.webp';
  if (name.includes('raisin') || name.includes('kishmish') || name.includes('seed')) return '/images/raisins-seeds.webp';
  if (name.includes('trail') || name.includes('mix')) return '/images/trail-mix.webp';
  if (name.includes('hamper')) return '/images/hamper-royal.webp';
  return '/images/almonds.webp';
}

export function getInventoryImages(item) {
  if (Array.isArray(item?.images) && item.images.length > 0) {
    return item.images.filter(Boolean).slice(0, MAX_INVENTORY_IMAGES);
  }
  return [getInventoryImage(item)];
}
