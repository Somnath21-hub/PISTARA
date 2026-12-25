export function exportOrdersCsv(orders, label = 'all') {
  const header = ['Order ID', 'Date', 'Customer', 'City', 'Items', 'Total INR', 'Payment', 'Status'];
  const rows = orders.map((o) => [
    o.id,
    o.date,
    `"${o.customer.replace(/"/g, '""')}"`,
    `"${o.city.replace(/"/g, '""')}"`,
    `"${o.items.map((i) => `${i.name} x${i.qty}`).join('; ').replace(/"/g, '""')}"`,
    o.total,
    `"${o.paymentStatus}"`,
    o.adminStatus,
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pistara-orders-${label}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
