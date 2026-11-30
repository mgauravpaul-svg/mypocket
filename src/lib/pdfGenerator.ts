import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction, UserProfile } from '../types';

interface StatementData {
  user: UserProfile;
  month: number; // 1 - 12
  year: number;
  transactions: Transaction[];
  openingBalance: number;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const generateMonthlyStatementPDF = (data: StatementData): jsPDF => {
  const { user, month, year, transactions, openingBalance } = data;
  const monthName = MONTH_NAMES[month - 1];

  // 1. Filter and sort transactions chronologically (oldest to newest for statement ledger)
  const monthTxs = transactions
    .filter(t => {
      const d = new Date(t.date);
      return (d.getMonth() + 1) === month && d.getFullYear() === year;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // 2. Calculate summary totals
  let totalIncome = 0;
  let totalExpense = 0;
  let runningBalance = openingBalance;

  const tableRows = monthTxs.map((tx) => {
    const isIncome = tx.type === 'income';
    const amount = Number(tx.amount) || 0;

    if (isIncome) {
      totalIncome += amount;
      runningBalance += amount;
    } else {
      totalExpense += amount;
      runningBalance -= amount;
    }

    const sourceOrMerchant = isIncome ? (tx.source || 'Direct') : (tx.whereSpent || 'General');
    const desc = tx.whatPurchased 
      ? `${tx.whatPurchased}${tx.reason ? ` (${tx.reason})` : ''}`
      : (tx.reason || tx.description || '-');
    const category = isIncome ? 'Income' : (tx.category || 'General');

    return [
      tx.date,
      isIncome ? 'INCOME' : 'EXPENSE',
      sourceOrMerchant,
      desc,
      category,
      isIncome ? `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-',
      !isIncome ? `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-',
      `Rs. ${runningBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
    ];
  });

  const closingBalance = openingBalance + totalIncome - totalExpense;
  const netSavings = totalIncome - totalExpense;

  // Initialize jsPDF (Portrait, A4)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Color Palette - Bank Statement Navy / Emerald
  const brandDark = [15, 23, 42];    // slate-900
  const brandGreen = [16, 185, 129]; // emerald-500
  const brandBlue = [37, 99, 235];   // blue-600
  const brandRed = [239, 68, 68];    // red-500
  const borderGray = [226, 232, 240];// slate-200
  const lightBg = [248, 250, 252];   // slate-50

  // ==========================================
  // PAGE 1: MONTHLY FINANCIAL SUMMARY
  // ==========================================

  // Top Accent Bar
  doc.setFillColor(16, 185, 129);
  doc.rect(0, 0, pageWidth, 5, 'F');

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(14, 12, pageWidth - 28, 28, 4, 4, 'F');

  // Logo / Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('MyPocket', 22, 24);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('PERSONAL ACCOUNT STATEMENT', 22, 32);

  // Statement Period Tag (Right side of banner)
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(`${monthName.toUpperCase()} ${year}`, pageWidth - 22, 24, { align: 'right' });

  doc.setFontSize(8);
  doc.setTextColor(52, 211, 153);
  doc.text(`Official Generated Statement`, pageWidth - 22, 32, { align: 'right' });

  // Account Holder Info Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 46, pageWidth - 28, 26, 3, 3, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('ACCOUNT HOLDER DETAILS', 20, 52);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(user.fullName || 'Gaurav Paul', 20, 59);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Email: ${user.email || 'gaurav.pocket@example.com'}`, 20, 65);

  // Right side of user box: Meta details
  doc.text(`Currency: INR (Rs.)`, pageWidth - 20, 53, { align: 'right' });
  doc.text(`Total Transactions: ${monthTxs.length}`, pageWidth - 20, 59, { align: 'right' });
  doc.text(`Generated On: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, pageWidth - 20, 65, { align: 'right' });

  // 4 Main Metric KPI Cards
  const cardY = 78;
  const cardW = (pageWidth - 28 - 9) / 4;
  const cardH = 26;

  // Card 1: Opening Balance
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, cardY, cardW, cardH, 3, 3, 'FD');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('OPENING BALANCE', 14 + cardW / 2, cardY + 7, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`Rs. ${openingBalance.toLocaleString('en-IN')}`, 14 + cardW / 2, cardY + 18, { align: 'center' });

  // Card 2: Total Income
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14 + cardW + 3, cardY, cardW, cardH, 3, 3, 'FD');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(22, 101, 52);
  doc.text('TOTAL INCOME', 14 + cardW + 3 + cardW / 2, cardY + 7, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(21, 128, 61);
  doc.text(`Rs. ${totalIncome.toLocaleString('en-IN')}`, 14 + cardW + 3 + cardW / 2, cardY + 18, { align: 'center' });

  // Card 3: Total Expenses
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(14 + (cardW + 3) * 2, cardY, cardW, cardH, 3, 3, 'FD');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(153, 27, 27);
  doc.text('TOTAL EXPENSES', 14 + (cardW + 3) * 2 + cardW / 2, cardY + 7, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(185, 28, 28);
  doc.text(`Rs. ${totalExpense.toLocaleString('en-IN')}`, 14 + (cardW + 3) * 2 + cardW / 2, cardY + 18, { align: 'center' });

  // Card 4: Closing Balance
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(14 + (cardW + 3) * 3, cardY, cardW, cardH, 3, 3, 'FD');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(55, 48, 163);
  doc.text('CLOSING BALANCE', 14 + (cardW + 3) * 3 + cardW / 2, cardY + 7, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(67, 56, 202);
  doc.text(`Rs. ${closingBalance.toLocaleString('en-IN')}`, 14 + (cardW + 3) * 3 + cardW / 2, cardY + 18, { align: 'center' });

  // Cashflow Visual Representation Box
  const barY = 112;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, barY, pageWidth - 28, 62, 3, 3, 'FD');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Cashflow Health & Net Savings', 20, barY + 10);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Net Monthly Savings: Rs. ${netSavings.toLocaleString('en-IN')} (${totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0}% savings rate)`, 20, barY + 16);

  // Ratio Comparison Bars
  const totalVolume = Math.max(1, totalIncome + totalExpense);
  const incomePct = Math.round((totalIncome / totalVolume) * 100);
  const expensePct = 100 - incomePct;

  const barWidth = pageWidth - 68;
  const incomeBarW = (barWidth * incomePct) / 100;
  const expenseBarW = barWidth - incomeBarW;

  // Draw Cashflow distribution bar
  const visualBarY = barY + 23;
  doc.setFillColor(16, 185, 129); // Green
  doc.roundedRect(20, visualBarY, incomeBarW, 10, 2, 2, 'F');

  doc.setFillColor(239, 68, 68); // Red
  doc.roundedRect(20 + incomeBarW + 1, visualBarY, expenseBarW, 10, 2, 2, 'F');

  // Legend
  doc.setFontSize(8);
  doc.setTextColor(16, 185, 129);
  doc.text(`Income: ${incomePct}% (Rs. ${totalIncome.toLocaleString('en-IN')})`, 20, visualBarY + 17);

  doc.setTextColor(239, 68, 68);
  doc.text(`Expenses: ${expensePct}% (Rs. ${totalExpense.toLocaleString('en-IN')})`, pageWidth - 20, visualBarY + 17, { align: 'right' });

  // Income sources summary table on page 1
  const sourcesMap: Record<string, number> = {};
  monthTxs.filter(t => t.type === 'income').forEach(t => {
    const s = t.source || 'Other';
    sourcesMap[s] = (sourcesMap[s] || 0) + Number(t.amount);
  });

  const categoriesMap: Record<string, number> = {};
  monthTxs.filter(t => t.type === 'expense').forEach(t => {
    const c = t.category || 'Other';
    categoriesMap[c] = (categoriesMap[c] || 0) + Number(t.amount);
  });

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Key Income Contributors:', 20, visualBarY + 28);
  doc.text('Top Spending Categories:', (pageWidth / 2) + 5, visualBarY + 28);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);

  let sY = visualBarY + 34;
  Object.entries(sourcesMap).slice(0, 3).forEach(([name, amt]) => {
    doc.text(`• ${name}: Rs. ${amt.toLocaleString('en-IN')}`, 20, sY);
    sY += 5;
  });

  let cY = visualBarY + 34;
  Object.entries(categoriesMap).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([name, amt]) => {
    doc.text(`• ${name}: Rs. ${amt.toLocaleString('en-IN')}`, (pageWidth / 2) + 5, cY);
    cY += 5;
  });

  // Statement Authorization Note
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 182, pageWidth - 28, 60, 3, 3, 'FD');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Statement Declaration & Verification', 20, 192);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(
    'This statement reflects all debits, credits, pocket transfers, and categorized expenses\n' +
    'recorded in your secure MyPocket ledger for the period stated above. This digital record\n' +
    'is generated for personal financial accounting, student expenditure audits, and family budget tracking.\n' +
    'The complete itemized transaction ledger begins on Page 2.',
    20, 200
  );

  // Digital Signature seal representation
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.5);
  doc.roundedRect(pageWidth - 75, 218, 55, 18, 2, 2, 'D');
  doc.setFontSize(7.5);
  doc.setTextColor(16, 185, 129);
  doc.setFont('helvetica', 'bold');
  doc.text('MYPOCKET VERIFIED', pageWidth - 47.5, 225, { align: 'center' });
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.text('DIGITALLY CERTIFIED LEDGER', pageWidth - 47.5, 230, { align: 'center' });

  // Page 1 Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('MyPocket — Know Your Money. Control Your Spending.', 14, pageHeight - 12);
  doc.text('Page 1 of {total_pages_count_sub_tag}', pageWidth - 14, pageHeight - 12, { align: 'right' });

  // ==========================================
  // PAGE 2 ONWARDS: ITEMISED TRANSACTION TABLE
  // ==========================================
  doc.addPage();

  autoTable(doc, {
    startY: 22,
    head: [[
      'Date',
      'Type',
      'Source / Merchant',
      'Description',
      'Category',
      'Income',
      'Expense',
      'Balance'
    ]],
    body: tableRows.length > 0 ? tableRows : [
      ['-', 'No Transactions', '-', `No transactions recorded in ${monthName} ${year}`, '-', '-', '-', `Rs. ${openingBalance.toLocaleString('en-IN')}`]
    ],
    foot: [[
      'TOTALS',
      '',
      '',
      `${monthTxs.length} Transactions Recorded`,
      '',
      `Rs. ${totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Rs. ${totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Rs. ${closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
    ]],
    theme: 'striped',
    styles: {
      fontSize: 7.5,
      cellPadding: 2.2,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left'
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left'
    },
    columnStyles: {
      0: { cellWidth: 18 }, // Date
      1: { cellWidth: 16, fontStyle: 'bold' }, // Type
      2: { cellWidth: 26 }, // Source / Merchant
      3: { cellWidth: 46 }, // Description
      4: { cellWidth: 26 }, // Category
      5: { cellWidth: 20, halign: 'right', textColor: [22, 101, 52] }, // Income
      6: { cellWidth: 20, halign: 'right', textColor: [185, 28, 28] }, // Expense
      7: { cellWidth: 22, halign: 'right', fontStyle: 'bold' } // Balance
    },
    margin: { top: 22, left: 8, right: 8, bottom: 18 },
    didDrawPage: (hookData) => {
      // Header for Page 2 and above
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 12, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text(`MyPocket Statement — ${monthName} ${year} Ledger`, 10, 8);

      doc.setFontSize(7.5);
      doc.setTextColor(203, 213, 225);
      doc.text(`Account: ${user.fullName}`, pageWidth - 10, 8, { align: 'right' });

      // Footer
      doc.setDrawColor(226, 232, 240);
      doc.line(8, pageHeight - 12, pageWidth - 8, pageHeight - 12);

      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.text('MyPocket Confidential Ledger Statement', 10, pageHeight - 7);
      
      const pageStr = `Page ${hookData.pageNumber} of {total_pages_count_sub_tag}`;
      doc.text(pageStr, pageWidth - 10, pageHeight - 7, { align: 'right' });
    }
  });

  // Replace total page count tag across all pages
  if (typeof (doc as any).putTotalPages === 'function') {
    (doc as any).putTotalPages('{total_pages_count_sub_tag}');
  }

  return doc;
};
