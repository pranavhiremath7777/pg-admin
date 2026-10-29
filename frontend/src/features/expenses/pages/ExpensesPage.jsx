import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Receipt, 
  Plus, 
  Trash2, 
  Calendar, 
  Filter, 
  CheckCircle2, 
  AlertCircle, 
  PieChart, 
  X,
  CreditCard,
  ShoppingBag,
  Zap,
  Droplets,
  Wifi,
  Wrench,
  Users,
  MoreHorizontal,
  Download,
  FileSpreadsheet,
  Printer,
  FileText
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import api from '../../../api/client';
import { useProperty } from '../../../context/PropertyContext';

const CATEGORY_META = {
  GROCERY: { label: 'Food & Groceries', icon: ShoppingBag, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
  STAFF_SALARY: { label: 'Staff Salaries', icon: Users, color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
  ELECTRICITY_BILL: { label: 'Electricity (BESCOM)', icon: Zap, color: '#eab308', bg: 'rgba(234, 179, 8, 0.1)' },
  WATER_BILL: { label: 'Water Supply', icon: Droplets, color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)' },
  INTERNET: { label: 'Wi-Fi & Internet', icon: Wifi, color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)' },
  REPAIRS: { label: 'Repairs & Maintenance', icon: Wrench, color: '#ec4899', bg: 'rgba(236, 72, 153, 0.1)' },
  OTHER: { label: 'Miscellaneous', icon: MoreHorizontal, color: '#64748b', bg: 'rgba(100, 116, 139, 0.1)' }
};

export default function ExpensesPage() {
  const { selectedProperty } = useProperty();

  const [pnlData, setPnlData] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Filters
  const [selectedMonth, setSelectedMonth] = useState('2026-10');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    category: 'GROCERY',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMode: 'UPI',
    vendorName: '',
    description: ''
  });

  const showToast = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async () => {
    if (!selectedProperty) return;
    setLoading(true);
    try {
      const pnlUrl = `/expenses/pnl?propertyId=${selectedProperty.id}&monthYear=${selectedMonth}`;
      const expUrl = `/expenses?propertyId=${selectedProperty.id}&monthYear=${selectedMonth}${selectedCategory !== 'ALL' ? `&category=${selectedCategory}` : ''}`;

      const [pnlRes, expRes] = await Promise.all([
        api.get(pnlUrl),
        api.get(expUrl)
      ]);

      const pnl = pnlRes?.data?.data !== undefined ? pnlRes.data.data : (pnlRes?.data || pnlRes);
      if (pnl && typeof pnl === 'object') {
        setPnlData(pnl);
      }

      const expList = expRes?.data?.data !== undefined ? expRes.data.data : (expRes?.data || expRes);
      if (Array.isArray(expList)) {
        setExpenses(expList);
      }
    } catch (err) {
      console.error('Failed to load expenses', err);
      showToast('Could not load financial data', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProperty, selectedMonth, selectedCategory]);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      showToast('Please enter a valid amount', true);
      return;
    }
    setActionLoading(true);
    try {
      await api.post('/expenses', {
        propertyId: selectedProperty.id,
        category: formData.category,
        amount: Number(formData.amount),
        expenseDate: formData.expenseDate,
        paymentMode: formData.paymentMode,
        vendorName: formData.vendorName,
        description: formData.description
      });
      showToast('Expense logged successfully!');
      setCreateModalOpen(false);
      setFormData({
        category: 'GROCERY',
        amount: '',
        expenseDate: new Date().toISOString().split('T')[0],
        paymentMode: 'UPI',
        vendorName: '',
        description: ''
      });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to log expense', true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense record?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      showToast('Expense deleted successfully');
      loadData();
    } catch (err) {
      showToast('Failed to delete expense', true);
    }
  };

  const handleDownloadPDF = () => {
    try {
      const propName = (selectedProperty?.name || 'StayHub PG').replace(/[^\x20-\x7E]/g, ' ');
      const propCode = (selectedProperty?.propertyCode || 'SH-BRANCH').replace(/[^\x20-\x7E]/g, ' ');
      const periodLabel = selectedMonth === 'ALL' ? 'All Time' : selectedMonth;
      const totalAmount = expenses ? expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0) : 0;

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // --- 1. HEADER BANNER ---
      doc.setFillColor(30, 58, 138); // Deep Navy #1E3A8A
      doc.rect(0, 0, pageWidth, 28, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text('STAYHUB LIVING', margin, 12);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(219, 234, 254);
      doc.text('Operational Expenses & Financial P&L Statement', margin, 18);

      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      const dateGenerated = `Generated: ${new Date().toLocaleDateString('en-IN')}`;
      doc.text(dateGenerated, pageWidth - margin, 12, { align: 'right' });
      doc.text(`Ref: STMT-${periodLabel.replace('-', '')}`, pageWidth - margin, 18, { align: 'right' });

      // --- 2. PROPERTY DETAILS BAR ---
      let yPos = 36;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42); // #0F172A
      doc.text(propName, margin, yPos);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Branch Code: ${propCode}  |  Period: ${periodLabel}  |  Category Filter: ${selectedCategory}`, margin, yPos + 5);

      // --- 3. FINANCIAL SUMMARY BOXES ---
      yPos += 11;
      const boxWidth = (pageWidth - margin * 2 - 8) / 3;
      const boxHeight = 16;

      // Box 1: Revenue Collected
      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(187, 247, 208);
      doc.roundedRect(margin, yPos, boxWidth, boxHeight, 2, 2, 'FD');
      doc.setFontSize(7.5);
      doc.setTextColor(22, 101, 52);
      doc.text('RENT REVENUE INTAKE', margin + 4, yPos + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`INR ${Number(pnlData?.totalRevenueCollected || 0).toLocaleString('en-IN')}`, margin + 4, yPos + 12);

      // Box 2: Total Expenses
      const box2X = margin + boxWidth + 4;
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(254, 202, 202);
      doc.roundedRect(box2X, yPos, boxWidth, boxHeight, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(153, 27, 27);
      doc.text('TOTAL EXPENSES PAID', box2X + 4, yPos + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`INR ${totalAmount.toLocaleString('en-IN')}`, box2X + 4, yPos + 12);

      // Box 3: Net Operating Profit / Balance
      const box3X = margin + (boxWidth + 4) * 2;
      const netProfitVal = Number(pnlData?.netProfit || (Number(pnlData?.totalRevenueCollected || 0) - totalAmount));
      const isNetPositive = netProfitVal >= 0;
      doc.setFillColor(isNetPositive ? 239 : 254, isNetPositive ? 246 : 242, isNetPositive ? 255 : 242);
      doc.setDrawColor(isNetPositive ? 191 : 254, isNetPositive ? 219 : 202, isNetPositive ? 254 : 202);
      doc.roundedRect(box3X, yPos, boxWidth, boxHeight, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(isNetPositive ? 29 : 153, isNetPositive ? 78 : 27, isNetPositive ? 216 : 27);
      doc.text('NET OPERATING BALANCE', box3X + 4, yPos + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`${isNetPositive ? '+' : ''}INR ${netProfitVal.toLocaleString('en-IN')}`, box3X + 4, yPos + 12);

      // --- 4. EXPENSE TABLE OR NIL NOTICE ---
      if (!expenses || expenses.length === 0) {
        yPos += 22;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin, yPos, pageWidth - margin * 2, 28, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(30, 58, 138);
        doc.text('NIL OPERATIONAL EXPENDITURE STATEMENT', pageWidth / 2, yPos + 10, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`No operational expenses were incurred or recorded for ${periodLabel}.`, pageWidth / 2, yPos + 17, { align: 'center' });
        doc.text(`Total Expenditure Recorded: INR 0.00  |  Audit Status: Certified Zero Expense`, pageWidth / 2, yPos + 22, { align: 'center' });
        yPos += 36;
      } else {
        yPos += 23;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text('Itemized Operational Expense Records', margin, yPos);

        yPos += 4;
        // Table Header
        doc.setFillColor(15, 23, 42); // #0F172A
        doc.rect(margin, yPos, pageWidth - margin * 2, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);

        const colX = {
          date: margin + 3,
          category: margin + 26,
          vendor: margin + 70,
          mode: margin + 122,
          amount: pageWidth - margin - 3
        };

        doc.text('Date', colX.date, yPos + 5);
        doc.text('Category', colX.category, yPos + 5);
        doc.text('Vendor / Payee / Description', colX.vendor, yPos + 5);
        doc.text('Mode', colX.mode, yPos + 5);
        doc.text('Amount (INR)', colX.amount, yPos + 5, { align: 'right' });

        yPos += 7;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);

        expenses.forEach((e, idx) => {
          // Check page overflow
          if (yPos > pageHeight - 26) {
            doc.addPage();
            yPos = 16;
            // Re-draw table header on new page
            doc.setFillColor(15, 23, 42);
            doc.rect(margin, yPos, pageWidth - margin * 2, 7, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.5);
            doc.setTextColor(255, 255, 255);
            doc.text('Date', colX.date, yPos + 5);
            doc.text('Category', colX.category, yPos + 5);
            doc.text('Vendor / Payee / Description', colX.vendor, yPos + 5);
            doc.text('Mode', colX.mode, yPos + 5);
            doc.text('Amount (INR)', colX.amount, yPos + 5, { align: 'right' });
            yPos += 7;
            doc.setFont('helvetica', 'normal');
          }

          // Alternating row background
          if (idx % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, yPos, pageWidth - margin * 2, 6.5, 'F');
          }

          doc.setTextColor(30, 41, 59);
          doc.text(e.expenseDate || '-', colX.date, yPos + 4.5);

          const catLabel = (CATEGORY_META[e.category]?.label || e.category || '').replace(/[^\x20-\x7E]/g, ' ');
          doc.text(catLabel.substring(0, 22), colX.category, yPos + 4.5);

          const vendorDesc = `${e.vendorName ? e.vendorName + ' - ' : ''}${e.description || ''}`.replace(/[^\x20-\x7E]/g, ' ');
          doc.text(vendorDesc.substring(0, 34), colX.vendor, yPos + 4.5);

          doc.text((e.paymentMode || 'UPI').substring(0, 10), colX.mode, yPos + 4.5);

          doc.setFont('helvetica', 'bold');
          doc.text(`INR ${Number(e.amount || 0).toLocaleString('en-IN')}`, colX.amount, yPos + 4.5, { align: 'right' });
          doc.setFont('helvetica', 'normal');

          // Thin separator
          doc.setDrawColor(241, 245, 249);
          doc.line(margin, yPos + 6.5, pageWidth - margin, yPos + 6.5);

          yPos += 6.5;
        });

        // --- 5. TOTAL ROW ---
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos, pageWidth - margin * 2, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text('TOTAL OPERATIONAL EXPENDITURE', colX.date, yPos + 5.5);
        doc.text(`INR ${totalAmount.toLocaleString('en-IN')}`, colX.amount, yPos + 5.5, { align: 'right' });
        yPos += 8;
      }

      // --- 6. SIGNATURE & VERIFICATION BLOCK ---
      yPos += 14;
      if (yPos > pageHeight - 30) {
        doc.addPage();
        yPos = 20;
      }

      doc.setDrawColor(203, 213, 225);
      doc.line(margin, yPos + 10, margin + 55, yPos + 10);
      doc.line(pageWidth - margin - 55, yPos + 10, pageWidth - margin, yPos + 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Prepared by: Operations Desk', margin, yPos + 14);
      doc.text('Authorized Signatory / Warden', pageWidth - margin, yPos + 14, { align: 'right' });

      // --- 7. FOOTER PAGE NUMBERS ---
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(`StayHub PG ERP  -  Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
      }

      const cleanProp = propName.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `StayHub_Expenses_${cleanProp}_${periodLabel}.pdf`;

      // Use explicit Blob download link for cross-browser safety
      const pdfBlob = doc.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);

      showToast(`PDF Statement downloaded successfully (${expenses?.length || 0} records)!`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      showToast('Failed to generate PDF: ' + (err.message || 'Unknown error'), true);
    }
  };

  const handleDownloadExpenses = () => {
    const propName = selectedProperty?.name || 'StayHub PG';
    const propCode = selectedProperty?.propertyCode || 'SH-BRANCH';
    const periodLabel = selectedMonth === 'ALL' ? 'All Time' : selectedMonth;
    const totalAmount = expenses ? expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0) : 0;

    // CSV header with UTF-8 BOM for Microsoft Excel compatibility
    let csv = '\uFEFF';
    csv += `StayHub PG Platform - Operational Expense Ledger\n`;
    csv += `Property Name,"${propName.replace(/"/g, '""')}"\n`;
    csv += `Branch Code,"${propCode}"\n`;
    csv += `Billing Period,"${periodLabel}"\n`;
    csv += `Category Filter,"${selectedCategory}"\n`;
    csv += `Total Expenses Recorded,"INR ${totalAmount.toLocaleString('en-IN')}"\n`;
    csv += `Export Timestamp,"${new Date().toLocaleString('en-IN')}"\n\n`;

    if (pnlData) {
      csv += `--- FINANCIAL SUMMARY ---\n`;
      csv += `Rent Revenue Collected,"INR ${Number(pnlData.totalRevenueCollected || 0).toLocaleString('en-IN')}"\n`;
      csv += `Total Operational Expenses,"INR ${Number(pnlData.totalExpenses || totalAmount).toLocaleString('en-IN')}"\n`;
      csv += `Net Operating Balance,"INR ${Number(pnlData.netProfit || 0).toLocaleString('en-IN')}"\n\n`;
    }

    csv += `Date,Expense ID,Category,Vendor / Payee,Description,Payment Mode,Amount (INR)\n`;

    if (!expenses || expenses.length === 0) {
      csv += `"N/A","N/A","NIL EXPENSES","No operational expenses recorded for this billing cycle","-","-",0.00\n`;
    } else {
      expenses.forEach(e => {
        const catLabel = CATEGORY_META[e.category]?.label || e.category;
        const dateStr = e.expenseDate || '';
        const idStr = e.id || '';
        const vendor = (e.vendorName || 'General / Local').replace(/"/g, '""');
        const desc = (e.description || '').replace(/"/g, '""');
        const mode = e.paymentMode || 'UPI';
        const amt = Number(e.amount || 0).toFixed(2);

        csv += `"${dateStr}","${idStr}","${catLabel}","${vendor}","${desc}","${mode}",${amt}\n`;
      });
    }

    csv += `\n"TOTAL",,,,,,"${totalAmount.toFixed(2)}"\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanProp = propName.replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `StayHub_Expenses_${cleanProp}_${periodLabel}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Expense statement CSV downloaded (${expenses?.length || 0} records)!`);
  };

  // Dedicated Print Function: Prints ONLY the official expense statement (never the web page screen)
  const handlePrintExpenses = () => {
    const propName = selectedProperty?.name || 'StayHub PG';
    const propCode = selectedProperty?.propertyCode || 'SH-BRANCH';
    const periodLabel = selectedMonth === 'ALL' ? 'All Time' : selectedMonth;
    const totalAmount = expenses ? expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0) : 0;
    const revenueIntake = Number(pnlData?.totalRevenueCollected || 0);
    const netBal = Number(pnlData?.netProfit || (revenueIntake - totalAmount));
    const isNetPos = netBal >= 0;

    let rowsHtml = '';
    if (!expenses || expenses.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 24px; color: #64748b; font-style: italic; background: #f8fafc;">
            <strong>NIL EXPENSES RECORDED</strong><br/>
            No operational expenses were incurred or logged for ${periodLabel}.
          </td>
        </tr>
      `;
    } else {
      rowsHtml = expenses.map((e, i) => {
        const catLabel = CATEGORY_META[e.category]?.label || e.category;
        const vendor = e.vendorName ? `<strong>${e.vendorName}</strong><br/>` : '';
        const desc = e.description || '-';
        const bg = i % 2 === 0 ? '#ffffff' : '#f8fafc';
        return `
          <tr style="background-color: ${bg};">
            <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px;">${e.expenseDate || '-'}</td>
            <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; font-weight: 600;">${catLabel}</td>
            <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px;">${vendor}<span style="color: #64748b;">${desc}</span></td>
            <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px;">${e.paymentMode || 'UPI'}</td>
            <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; text-align: right; font-weight: 700;">₹${Number(e.amount || 0).toLocaleString('en-IN')}</td>
          </tr>
        `;
      }).join('');
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>StayHub Expense Statement - ${propName} - ${periodLabel}</title>
          <style>
            @page {
              size: A4;
              margin: 12mm 15mm;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              color: #0f172a;
              background: #ffffff;
              margin: 0;
              padding: 0;
            }
            .header-banner {
              background: #1e3a8a;
              color: #ffffff;
              padding: 16px 20px;
              border-radius: 6px;
              margin-bottom: 16px;
            }
            .header-banner h1 {
              margin: 0;
              font-size: 20px;
              font-weight: 800;
              letter-spacing: -0.02em;
            }
            .header-banner p {
              margin: 4px 0 0 0;
              font-size: 12px;
              color: #bfdbfe;
            }
            .meta-bar {
              display: flex;
              justify-content: space-between;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 10px;
              margin-bottom: 16px;
              font-size: 12px;
            }
            .kpi-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 12px;
              margin-bottom: 20px;
            }
            .kpi-card {
              border: 1px solid #e2e8f0;
              border-radius: 6px;
              padding: 12px;
            }
            .kpi-title {
              font-size: 10px;
              font-weight: 700;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            .kpi-value {
              font-size: 16px;
              font-weight: 800;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            th {
              background: #0f172a;
              color: #ffffff;
              text-align: left;
              padding: 8px 10px;
              font-size: 11px;
              font-weight: 700;
            }
            .footer-sign {
              display: flex;
              justify-content: space-between;
              margin-top: 40px;
              padding-top: 20px;
            }
            .sign-box {
              width: 200px;
              border-top: 1px solid #94a3b8;
              text-align: center;
              font-size: 11px;
              color: #64748b;
              padding-top: 6px;
            }
          </style>
        </head>
        <body>
          <div class="header-banner">
            <h1>STAYHUB LIVING</h1>
            <p>Official Operational Expenses & Financial P&L Statement</p>
          </div>
          <div class="meta-bar">
            <div>
              <strong>${propName}</strong> (${propCode})<br/>
              <span style="color: #64748b;">Billing Period: ${periodLabel} | Filter: ${selectedCategory}</span>
            </div>
            <div style="text-align: right; color: #64748b;">
              Generated: ${new Date().toLocaleDateString('en-IN')}<br/>
              Ref: STMT-${periodLabel.replace('-', '')}
            </div>
          </div>
          <div class="kpi-grid">
            <div class="kpi-card" style="background: #f0fdf4; border-color: #bbf7d0;">
              <div class="kpi-title" style="color: #166534;">Rent Revenue Intake</div>
              <div class="kpi-value" style="color: #15803d;">₹${revenueIntake.toLocaleString('en-IN')}</div>
            </div>
            <div class="kpi-card" style="background: #fef2f2; border-color: #fecaca;">
              <div class="kpi-title" style="color: #991b1b;">Total Expenses Paid</div>
              <div class="kpi-value" style="color: #b91c1c;">₹${totalAmount.toLocaleString('en-IN')}</div>
            </div>
            <div class="kpi-card" style="background: ${isNetPos ? '#eff6ff' : '#fef2f2'}; border-color: ${isNetPos ? '#bfdbfe' : '#fecaca'};">
              <div class="kpi-title" style="color: ${isNetPos ? '#1e40af' : '#991b1b'};">Net Operating Balance</div>
              <div class="kpi-value" style="color: ${isNetPos ? '#1d4ed8' : '#b91c1c'};">${isNetPos ? '+' : ''}₹${netBal.toLocaleString('en-IN')}</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Vendor / Payee / Details</th>
                <th>Mode</th>
                <th style="text-align: right;">Amount (INR)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr style="background: #f1f5f9; font-weight: 700;">
                <td colspan="4" style="padding: 10px; font-size: 12px;">TOTAL OPERATIONAL EXPENDITURE</td>
                <td style="padding: 10px; font-size: 13px; text-align: right;">₹${totalAmount.toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>
          <div class="footer-sign">
            <div class="sign-box">Prepared by: Operations Desk</div>
            <div class="sign-box">Authorized Signatory / Warden</div>
          </div>
          <div style="margin-top: 30px; text-align: center; font-size: 10px; color: #94a3b8;">
            StayHub PG ERP Platform • Official Computer-Generated Document
          </div>
        </body>
      </html>
    `;

    const printFrame = document.createElement('iframe');
    printFrame.style.position = 'fixed';
    printFrame.style.right = '0';
    printFrame.style.bottom = '0';
    printFrame.style.width = '0';
    printFrame.style.height = '0';
    printFrame.style.border = '0';
    document.body.appendChild(printFrame);

    const frameDoc = printFrame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(printContent);
    frameDoc.close();

    printFrame.contentWindow.focus();
    setTimeout(() => {
      printFrame.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(printFrame);
      }, 1000);
    }, 250);
  };

  const revenue = Number(pnlData?.totalRevenueCollected || 0);
  const totalExp = Number(pnlData?.totalExpenses || 0);
  const netProfit = Number(pnlData?.netProfit || (revenue - totalExp));
  const isProfitable = netProfit >= 0;
  const margin = pnlData?.profitMarginPercent ?? (revenue > 0 ? (netProfit / revenue) * 100 : 0);

  return (
    <div style={{ padding: '24px', maxWidth: '1440px', margin: '0 auto' }}>
      {/* Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          zIndex: 1000,
          backgroundColor: toastMessage.isError ? '#dc2626' : '#16a34a',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 500,
          fontSize: '0.875rem'
        }}>
          {toastMessage.isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp style={{ color: 'var(--primary)' }} size={28} />
            Expenses & Financial P&L
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Operational expenses, category cost breakdown, and branch net profit analysis
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Month Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--bg-surface)', padding: '6px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Month:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'inherit',
                fontSize: '0.875rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="2026-10">October 2026</option>
              <option value="2026-09">September 2026</option>
              <option value="2026-08">August 2026</option>
              <option value="ALL">All Time</option>
            </select>
          </div>

          {/* Download PDF Button */}
          <button
            onClick={handleDownloadPDF}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#DC2626',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
            title="Download Formal PDF Statement"
          >
            <FileText size={15} style={{ color: '#DC2626' }} />
            <span>Download PDF</span>
          </button>

          {/* Download CSV Button */}
          <button
            onClick={handleDownloadExpenses}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-main)',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
            title="Download Expense Ledger as CSV / Excel"
          >
            <Download size={15} style={{ color: 'var(--primary)' }} />
            <span>Download CSV</span>
          </button>

          {/* Print Statement Button */}
          <button
            onClick={handlePrintExpenses}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-main)',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
            title="Print Official Expense Statement (Only the statement, not screen)"
          >
            <Printer size={15} style={{ color: 'var(--text-muted)' }} />
            <span>Print</span>
          </button>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}
          >
            <Plus size={16} />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {/* Total Rent Invoiced */}
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #6366f1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Rent Invoiced</span>
            <Receipt size={18} style={{ color: '#6366f1' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>
            ₹{Number(pnlData?.totalRentInvoiced || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Total billed for {selectedMonth}
          </div>
        </div>

        {/* Revenue Collected */}
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Revenue Collected</span>
            <TrendingUp size={18} style={{ color: '#10b981' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#10b981' }}>
            ₹{revenue.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Realized rent income
          </div>
        </div>

        {/* Total Expenses */}
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #ef4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Expenses</span>
            <TrendingDown size={18} style={{ color: '#ef4444' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#ef4444' }}>
            ₹{totalExp.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Operational branch costs
          </div>
        </div>

        {/* Net Profit / Loss */}
        <div className="card" style={{ padding: '16px 20px', borderLeft: `4px solid ${isProfitable ? '#10b981' : '#dc2626'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Net Profit / Loss</span>
            <DollarSign size={18} style={{ color: isProfitable ? '#10b981' : '#dc2626' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: isProfitable ? '#10b981' : '#dc2626' }}>
            {isProfitable ? '+' : ''}₹{netProfit.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Operating margin: <strong>{margin.toFixed(1)}%</strong>
          </div>
        </div>
      </div>

      {/* Expense Category Breakdown Section */}
      {pnlData?.categoryBreakdown && pnlData.categoryBreakdown.length > 0 && (
        <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <PieChart size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
              Expense Breakdown by Category ({selectedMonth})
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {pnlData.categoryBreakdown.map((cat) => {
              const meta = CATEGORY_META[cat.category] || CATEGORY_META.OTHER;
              const Icon = meta.icon;
              return (
                <div 
                  key={cat.category}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-app)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: meta.color }}>
                        <Icon size={16} />
                      </div>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{meta.label}</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.9375rem' }}>
                      ₹{Number(cat.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ height: '6px', backgroundColor: 'var(--border-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${cat.percentage}%`,
                      backgroundColor: meta.color,
                      borderRadius: '3px'
                    }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>{cat.count} expense(s) logged</span>
                    <span style={{ fontWeight: 600 }}>{cat.percentage.toFixed(1)}% of total</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Filter Pills */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        overflowX: 'auto',
        marginBottom: '20px',
        paddingBottom: '4px'
      }}>
        <button
          onClick={() => setSelectedCategory('ALL')}
          style={{
            padding: '6px 14px',
            borderRadius: '20px',
            border: 'none',
            backgroundColor: selectedCategory === 'ALL' ? 'var(--primary)' : 'var(--bg-surface)',
            color: selectedCategory === 'ALL' ? 'var(--primary-text)' : 'var(--text-muted)',
            fontWeight: selectedCategory === 'ALL' ? 700 : 500,
            fontSize: '0.8125rem',
            cursor: 'pointer',
            transition: 'all 0.15s',
            border: '1px solid var(--border-subtle)'
          }}
        >
          All Categories ({expenses.length})
        </button>

        {Object.entries(CATEGORY_META).map(([key, meta]) => (
          <button
            key={key}
            onClick={() => setSelectedCategory(key)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: 'none',
              backgroundColor: selectedCategory === key ? 'var(--primary)' : 'var(--bg-surface)',
              color: selectedCategory === key ? 'var(--primary-text)' : 'var(--text-muted)',
              fontWeight: selectedCategory === key ? 700 : 500,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s',
              border: '1px solid var(--border-subtle)'
            }}
          >
            {meta.label}
          </button>
        ))}
      </div>

      {/* Expenses Ledger Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
              Operational Expense Ledger
            </h3>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Showing {expenses.length} record(s) • Total: ₹{expenses.reduce((s, e) => s + Number(e.amount || 0), 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleDownloadPDF}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#DC2626',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              title="Download formal operational expense statement as PDF (Works for all months)"
            >
              <FileText size={14} style={{ color: '#DC2626' }} />
              <span>Export PDF</span>
            </button>

            <button
              onClick={handleDownloadExpenses}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--primary)',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              title="Export filtered expense items to Excel / CSV"
            >
              <FileSpreadsheet size={14} />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handlePrintExpenses}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              title="Print official Expense Statement (Only the statement, not the screen UI)"
            >
              <Printer size={14} />
              <span>Print Statement</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading expenses...
          </div>
        ) : expenses.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center' }}>
            <Receipt size={40} style={{ color: 'var(--text-light)', margin: '0 auto 12px auto' }} />
            <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem' }}>No expenses found</h4>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No operational expenses logged for this month and category.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-app)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)' }}>Date</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)' }}>Category</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)' }}>Vendor / Payee</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)' }}>Description</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)' }}>Payment Mode</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'right' }}>Amount</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => {
                  const meta = CATEGORY_META[exp.category] || CATEGORY_META.OTHER;
                  const Icon = meta.icon;
                  return (
                    <tr key={exp.id} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background-color 0.1s' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 500, whiteSpace: 'nowrap' }}>
                        {exp.expenseDate}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          backgroundColor: meta.bg,
                          color: meta.color,
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          <Icon size={12} />
                          {meta.label}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600 }}>
                        {exp.vendorName || '—'}
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-muted)', maxWidth: '280px' }}>
                        {exp.description || '—'}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          backgroundColor: 'var(--bg-app)',
                          border: '1px solid var(--border-subtle)',
                          fontWeight: 600
                        }}>
                          {exp.paymentMode || 'UPI'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#ef4444', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        -₹{Number(exp.amount).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '4px 6px',
                            borderRadius: '4px'
                          }}
                          title="Delete expense"
                        >
                          <Trash2 size={15} style={{ color: '#ef4444' }} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Expense Modal */}
      {createModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            width: '100%',
            maxWidth: '520px',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={20} style={{ color: 'var(--primary)' }} />
                Log Operational Expense
              </h3>
              <button 
                onClick={() => setCreateModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} style={{ padding: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Category & Amount */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Category:
                    </label>
                    <select
                      className="input"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      {Object.entries(CATEGORY_META).map(([key, meta]) => (
                        <option key={key} value={key}>{meta.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Amount (₹):
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="input"
                      placeholder="e.g. 5000"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      required
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                {/* Date & Payment Mode */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Expense Date:
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={formData.expenseDate}
                      onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                      required
                      style={{ width: '100%' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Payment Mode:
                    </label>
                    <select
                      className="input"
                      value={formData.paymentMode}
                      onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      <option value="UPI">UPI</option>
                      <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                      <option value="CASH">Cash</option>
                      <option value="CHEQUE">Cheque</option>
                    </select>
                  </div>
                </div>

                {/* Vendor / Payee */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Vendor / Payee Name:
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. BESCOM, Metro Wholesale, Staff Payroll"
                    value={formData.vendorName}
                    onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                    style={{ width: '100%' }}
                  />
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Description / Bill Details:
                  </label>
                  <textarea
                    className="input"
                    rows={3}
                    placeholder="Add details, invoice bill numbers or item summary..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{ width: '100%', resize: 'vertical' }}
                  />
                </div>
              </div>

              <div style={{
                marginTop: '24px',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px'
              }}>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn btn-primary"
                >
                  {actionLoading ? 'Saving...' : 'Record Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
