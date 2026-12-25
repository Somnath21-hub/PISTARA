function parseOrderTimestamp(order) {
  const full = Date.parse(`${order.date} ${order.time || ''}`.trim());
  if (!Number.isNaN(full)) return full;
  const dateOnly = Date.parse(order.date);
  return Number.isNaN(dateOnly) ? 0 : dateOnly;
}

export function getCustomerKey(order) {
  const digits = (order.phone || '').replace(/\D/g, '');
  if (digits) return digits;
  return (order.customer || 'customer')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-');
}

const AVATAR_POOL = [
  '/images/avatar-f1.svg',
  '/images/avatar-m1.svg',
  '/images/avatar-f2.svg',
  '/images/avatar-m2.svg',
];

const CUSTOMER_AVATAR_MAP = {
  'ananya sharma': '/images/avatar-f1.svg',
  'rohan kapoor': '/images/avatar-m1.svg',
  'priya nair': '/images/avatar-f2.svg',
  'vikramaditya mehta': '/images/avatar-m2.svg',
};

export function getCustomerAvatar(name = '', seed = '') {
  const normalized = name.trim().toLowerCase();
  if (CUSTOMER_AVATAR_MAP[normalized]) return CUSTOMER_AVATAR_MAP[normalized];
  const key = seed || normalized || 'pistara';
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 100000;
  }
  return AVATAR_POOL[hash % AVATAR_POOL.length];
}

export function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function aggregateCustomers(orders = []) {
  const map = new Map();

  for (const order of orders) {
    const key = getCustomerKey(order);
    const ts = parseOrderTimestamp(order);
    const isPrepaid = order.paymentStatus?.startsWith('PAID');

    if (!map.has(key)) {
      map.set(key, {
        key,
        name: order.customer,
        avatar: getCustomerAvatar(order.customer, key),
        phone: order.phone || '',
        city: order.city || '',
        addressLabel: order.addressLabel || 'Home',
        primaryAddress: order.address || '',
        addresses: [],
        orders: [],
        orderCount: 0,
        totalSpent: 0,
        totalDiscount: 0,
        avgOrderValue: 0,
        deliveredCount: 0,
        packingCount: 0,
        dispatchedCount: 0,
        activeCount: 0,
        prepaidCount: 0,
        codCount: 0,
        couponsUsed: [],
        itemsMap: new Map(),
        firstOrderTs: ts,
        firstOrderDate: order.date,
        lastOrderTs: ts,
        lastOrderDate: order.date,
        lastOrderId: order.id,
      });
    }

    const entry = map.get(key);
    entry.orders.push(order);
    entry.orderCount += 1;
    entry.totalSpent += order.total || 0;
    entry.totalDiscount += order.discount || 0;

    if (order.adminStatus === 'Delivered') entry.deliveredCount += 1;
    if (order.adminStatus === 'Packing') entry.packingCount += 1;
    if (order.adminStatus === 'Dispatched') entry.dispatchedCount += 1;

    if (isPrepaid) entry.prepaidCount += 1;
    else entry.codCount += 1;

    if (order.couponCode && !entry.couponsUsed.includes(order.couponCode)) {
      entry.couponsUsed.push(order.couponCode);
    }

    if (
      order.address &&
      !entry.addresses.some((a) => a.address === order.address)
    ) {
      entry.addresses.push({
        label: order.addressLabel || 'Home',
        address: order.address,
        city: order.city || '',
      });
    }

    for (const item of order.items || []) {
      const existing = entry.itemsMap.get(item.name);
      if (existing) {
        existing.qty += item.qty || 1;
        existing.spend += (item.price || 0) * (item.qty || 1);
      } else {
        entry.itemsMap.set(item.name, {
          name: item.name,
          image: item.image || '/images/almonds.webp',
          qty: item.qty || 1,
          spend: (item.price || 0) * (item.qty || 1),
        });
      }
    }

    if (ts >= entry.lastOrderTs) {
      entry.lastOrderTs = ts;
      entry.lastOrderDate = order.date;
      entry.lastOrderId = order.id;
      entry.city = order.city || entry.city;
      entry.addressLabel = order.addressLabel || entry.addressLabel;
      entry.primaryAddress = order.address || entry.primaryAddress;
    }

    if (ts > 0 && (entry.firstOrderTs === 0 || ts < entry.firstOrderTs)) {
      entry.firstOrderTs = ts;
      entry.firstOrderDate = order.date;
    }
  }

  return [...map.values()].map((c) => {
    const sortedOrders = [...c.orders].sort(
      (a, b) => parseOrderTimestamp(b) - parseOrderTimestamp(a)
    );
    const topProducts = [...c.itemsMap.values()].sort((a, b) => b.qty - a.qty);
    const { itemsMap, ...rest } = c;
    return {
      ...rest,
      orders: sortedOrders,
      topProducts,
      activeCount: c.packingCount + c.dispatchedCount,
      avgOrderValue: c.orderCount ? Math.round(c.totalSpent / c.orderCount) : 0,
      hasUsedCoupon: c.couponsUsed.length > 0,
      isRepeat: c.orderCount >= 2,
      isHighValue: c.totalSpent >= 5000,
    };
  });
}

export function exportCustomersCsv(customers, label = 'all') {
  const header = [
    'Customer',
    'Phone',
    'City',
    'Address Type',
    'Orders',
    'Active Orders',
    'Delivered Orders',
    'Lifetime Spend INR',
    'Avg Order Value INR',
    'Prepaid Orders',
    'COD Orders',
    'Last Order ID',
    'Last Order Date',
  ];
  const rows = customers.map((c) => [
    `"${c.name.replace(/"/g, '""')}"`,
    `"${c.phone.replace(/"/g, '""')}"`,
    `"${c.city.replace(/"/g, '""')}"`,
    `"${c.addressLabel}"`,
    c.orderCount,
    c.activeCount,
    c.deliveredCount,
    c.totalSpent,
    c.avgOrderValue,
    c.prepaidCount,
    c.codCount,
    c.lastOrderId,
    c.lastOrderDate,
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pistara-customers-${label}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
