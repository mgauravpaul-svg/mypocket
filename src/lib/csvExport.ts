import { Transaction } from '../types';

export const exportTransactionsToCSV = (transactions: Transaction[], filename = 'MyPocket_Transactions.csv') => {
  // Define CSV headers
  const headers = [
    'Date',
    'Time',
    'Type',
    'Source / Merchant',
    'Item / What Purchased',
    'Reason',
    'Category',
    'Payment Method',
    'Income (INR)',
    'Expense (INR)',
    'Description',
    'Notes'
  ];

  const escapeCSV = (val: string | number | undefined | null) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = transactions.map(t => {
    const isIncome = t.type === 'income';
    const sourceOrMerchant = isIncome ? (t.source || '') : (t.whereSpent || '');
    const item = t.whatPurchased || '';
    const reason = t.reason || '';
    const category = isIncome ? 'Income' : (t.category || '');
    const paymentMethod = t.paymentMethod || '';
    const incomeAmt = isIncome ? t.amount : '';
    const expenseAmt = !isIncome ? t.amount : '';
    const desc = t.description || '';
    const notes = t.notes || '';

    return [
      escapeCSV(t.date),
      escapeCSV(t.time),
      escapeCSV(t.type.toUpperCase()),
      escapeCSV(sourceOrMerchant),
      escapeCSV(item),
      escapeCSV(reason),
      escapeCSV(category),
      escapeCSV(paymentMethod),
      escapeCSV(incomeAmt),
      escapeCSV(expenseAmt),
      escapeCSV(desc),
      escapeCSV(notes)
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
