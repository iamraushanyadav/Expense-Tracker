const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export const exportToCSV = (data, filename = 'spendflow_transactions.csv') => {
  if (!data?.length) return alert('No transactions available to export.');

  const headers = ['ID', 'Type', 'Title / Source', 'Category', 'Amount', 'Date', 'Payment Method', 'Description'];
  const rows = data.map((i) => [
    esc(i._id || i.id),
    esc(i.type || 'Expense'),
    esc(i.title || i.source),
    esc(i.category),
    i.amount,
    esc(i.date ? new Date(i.date).toISOString().split('T')[0] : ''),
    esc(i.paymentMethod || 'N/A'),
    esc(i.description),
  ]);

  const url = URL.createObjectURL(
    new Blob([[headers.join(','), ...rows.map((r) => r.join(','))].join('\n')], { type: 'text/csv;charset=utf-8;' })
  );
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
};

export const printFinancialReport = () => window.print();
