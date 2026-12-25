import { downloadCsv } from './adminHelpers';

export function exportOrdersCsv(orders, label = 'all') {
  const headers = ['Order ID', 'Date', 'Customer', 'City', 'Items', 'Total INR', 'Payment', 'Status'];
  const rows = orders.map((o) => [
    o.id,
    o.date,
    o.customer,
    o.city,
    o.items.map((i) => `${i.name} x${i.qty}`).join('; '),
    o.total,
    o.paymentStatus,
    o.adminStatus,
  ]);
  downloadCsv(`pistara-orders-${label}.csv`, headers, rows);
}
