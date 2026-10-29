import React, { useState, useEffect, useCallback } from 'react';
import { useProperty } from '../../../context/PropertyContext';
import apiClient from '../../../api/client';
import { 
  Receipt, 
  CreditCard, 
  Search, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Printer, 
  RefreshCw, 
  X, 
  Building2, 
  User, 
  Wallet,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileCheck2,
  DollarSign,
  FileText
} from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function BillingPage() {
  const { selectedProperty } = useProperty();
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState({
    totalBilledAmount: 0,
    totalCollectedAmount: 0,
    totalOutstandingAmount: 0,
    totalInvoicesCount: 0,
    paidInvoicesCount: 0,
    pendingInvoicesCount: 0,
    overdueInvoicesCount: 0,
    collectionPercentage: 0
  });

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Format current Year-Month e.g. "2026-10"
  const getCurrentMonthStr = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStr());

  // Modals state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState(null);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'UPI',
    paymentGatewayRef: '',
    notes: ''
  });

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedInvoiceDetails, setSelectedInvoiceDetails] = useState(null);

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generateMonth, setGenerateMonth] = useState(getCurrentMonthStr());
  const [generatingInvoices, setGeneratingInvoices] = useState(false);
  const [generateResult, setGenerateResult] = useState('');

  const fetchBillingData = useCallback(async () => {
    if (!selectedProperty?.id) return;
    setLoading(true);
    try {
      const params = { propertyId: selectedProperty.id };
      if (selectedMonth && selectedMonth !== 'ALL') {
        params.monthYear = selectedMonth;
      }
      if (statusFilter !== 'ALL') {
        params.status = statusFilter;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const statsParams = { propertyId: selectedProperty.id };
      if (selectedMonth && selectedMonth !== 'ALL') {
        statsParams.monthYear = selectedMonth;
      }

      const [invoicesRes, statsRes] = await Promise.all([
        apiClient.get('/billing/invoices', { params }),
        apiClient.get('/billing/stats', { params: statsParams })
      ]);

      if (invoicesRes.success && invoicesRes.data) {
        setInvoices(invoicesRes.data);
      }
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Failed to load billing data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedProperty?.id, selectedMonth, statusFilter, searchQuery]);

  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);

  const handleOpenPayment = (invoice) => {
    setSelectedInvoiceForPayment(invoice);
    setPaymentForm({
      amount: invoice.balanceDue > 0 ? String(invoice.balanceDue) : '',
      paymentMethod: 'UPI',
      paymentGatewayRef: '',
      notes: ''
    });
    setPaymentError('');
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedInvoiceForPayment) return;

    const amt = parseFloat(paymentForm.amount);
    if (isNaN(amt) || amt <= 0) {
      setPaymentError('Please enter a valid payment amount greater than zero.');
      return;
    }

    if (amt > selectedInvoiceForPayment.balanceDue) {
      setPaymentError(`Payment amount (₹${amt}) cannot exceed remaining balance due (₹${selectedInvoiceForPayment.balanceDue}).`);
      return;
    }

    setPaymentSubmitting(true);
    setPaymentError('');

    try {
      const res = await apiClient.post(`/billing/invoices/${selectedInvoiceForPayment.id}/payments`, {
        amount: amt,
        paymentMethod: paymentForm.paymentMethod,
        paymentGatewayRef: paymentForm.paymentGatewayRef.trim() || null,
        notes: paymentForm.notes.trim() || null
      });

      if (res.success) {
        setShowPaymentModal(false);
        setSelectedInvoiceForPayment(null);
        await fetchBillingData();
      }
    } catch (err) {
      console.error('Payment record failed:', err);
      setPaymentError(err.message || 'Failed to record payment. Please check inputs.');
    } finally {
      setPaymentSubmitting(false);
    }
  };

  const handleOpenDetails = (invoice) => {
    setSelectedInvoiceDetails(invoice);
    setShowDetailsModal(true);
  };

  const handleGenerateInvoices = async () => {
    setGeneratingInvoices(true);
    setGenerateResult('');
    try {
      const res = await apiClient.post('/billing/invoices/generate', {
        propertyId: selectedProperty?.id,
        monthYear: generateMonth
      });
      if (res.success) {
        setGenerateResult(`Success: Generated ${res.data?.length || 0} invoices for ${generateMonth}.`);
        await fetchBillingData();
        setTimeout(() => {
          setShowGenerateModal(false);
          setGenerateResult('');
        }, 1800);
      }
    } catch (err) {
      setGenerateResult(`Error: ${err.message || 'Failed to generate invoices.'}`);
    } finally {
      setGeneratingInvoices(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const handleDownloadInvoicePDF = (invoice) => {
    if (!invoice) return;
    try {
      const propName = (selectedProperty?.name || 'StayHub PG').replace(/[^\x20-\x7E]/g, ' ');
      const propCode = (selectedProperty?.propertyCode || 'SH-BRANCH').replace(/[^\x20-\x7E]/g, ' ');

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;

      // 1. Top Brand Header
      doc.setFillColor(30, 58, 138); // Deep Navy
      doc.rect(0, 0, pageWidth, 26, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(255, 255, 255);
      doc.text('STAYHUB LIVING', margin, 11);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(219, 234, 254);
      doc.text('Resident Rent Invoice & Official Payment Receipt', margin, 17);

      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('Tax Invoice / Receipt', pageWidth - margin, 11, { align: 'right' });
      doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - margin, 17, { align: 'right' });

      // 2. Invoice & Branch Meta Bar
      let y = 35;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text(`Invoice #${invoice.invoiceNumber || 'INV-000'}`, margin, y);

      const isPaid = invoice.status === 'PAID';
      const statusColor = isPaid ? [22, 101, 52] : (invoice.status === 'OVERDUE' ? [153, 27, 27] : [161, 98, 7]);
      const statusBg = isPaid ? [240, 253, 244] : (invoice.status === 'OVERDUE' ? [254, 242, 242] : [254, 252, 232]);

      doc.setFillColor(statusBg[0], statusBg[1], statusBg[2]);
      doc.roundedRect(pageWidth - margin - 32, y - 6, 32, 8, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
      doc.text(invoice.status || 'PENDING', pageWidth - margin - 16, y - 1, { align: 'center' });

      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Property: ${propName} (${propCode})  |  Cycle: ${invoice.billingMonthYear}  |  Due Date: ${invoice.dueDate || 'N/A'}`, margin, y);

      // 3. Resident Details Card
      y += 6;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 20, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('BILLED TO (RESIDENT)', margin + 4, y + 5);
      doc.text('ROOM & OCCUPANCY DETAILS', margin + 95, y + 5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text((invoice.tenantName || 'Resident').replace(/[^\x20-\x7E]/g, ' '), margin + 4, y + 11);
      doc.text(`Room: ${invoice.roomNumber || '-'}  |  Bed: ${invoice.bedCode || '-'}`, margin + 95, y + 11);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`Phone: ${invoice.tenantPhone || 'N/A'}`, margin + 4, y + 16);
      doc.text(`Security Deposit On File: Yes`, margin + 95, y + 16);

      // 4. Line Items Table
      y += 28;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Itemized Charges Breakdown', margin, y);

      y += 4;
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, y, pageWidth - margin * 2, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text('Description / Fee Type', margin + 4, y + 4.8);
      doc.text('Amount (INR)', pageWidth - margin - 4, y + 4.8, { align: 'right' });

      y += 7;
      const items = [
        ['Base Bed Rent', invoice.baseRent],
        ['Electricity Charges', invoice.electricityCharge],
        ['Maintenance & Amenities Fee', invoice.maintenanceCharge],
        ['Additional Services / Add-ons', invoice.otherAddons],
        ['Overdue Late Fee', invoice.lateFee],
        ['Discounts / Concessions', invoice.discount ? -invoice.discount : 0]
      ].filter(([_, amt]) => amt && Number(amt) !== 0);

      items.forEach(([label, amt], idx) => {
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, pageWidth - margin * 2, 6.5, 'F');
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        doc.text(label, margin + 4, y + 4.5);
        doc.text(`INR ${Number(amt).toLocaleString('en-IN')}`, pageWidth - margin - 4, y + 4.5, { align: 'right' });
        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 6.5, pageWidth - margin, y + 6.5);
        y += 6.5;
      });

      // Total Row
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text('TOTAL INVOICE AMOUNT', margin + 4, y + 5.5);
      doc.text(`INR ${Number(invoice.totalAmount || 0).toLocaleString('en-IN')}`, pageWidth - margin - 4, y + 5.5, { align: 'right' });
      y += 8;

      // Settlement Summary Row
      y += 4;
      const sBoxW = (pageWidth - margin * 2 - 4) / 2;
      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(187, 247, 208);
      doc.roundedRect(margin, y, sBoxW, 14, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(22, 101, 52);
      doc.text('AMOUNT PAID SO FAR', margin + 4, y + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`INR ${Number(invoice.paidAmount || 0).toLocaleString('en-IN')}`, margin + 4, y + 10.5);

      const balCol = Number(invoice.balanceDue || 0) > 0 ? [153, 27, 27] : [22, 101, 52];
      const balBg = Number(invoice.balanceDue || 0) > 0 ? [254, 242, 242] : [240, 253, 244];
      doc.setFillColor(balBg[0], balBg[1], balBg[2]);
      doc.setDrawColor(balCol[0], balCol[1], balCol[2]);
      doc.roundedRect(margin + sBoxW + 4, y, sBoxW, 14, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(balCol[0], balCol[1], balCol[2]);
      doc.text('REMAINING BALANCE DUE', margin + sBoxW + 8, y + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`INR ${Number(invoice.balanceDue || 0).toLocaleString('en-IN')}`, margin + sBoxW + 8, y + 10.5);

      // Sign-off
      y += 24;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y, margin + 50, y);
      doc.line(pageWidth - margin - 50, y, pageWidth - margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text('Resident Acknowledgment', margin, y + 4);
      doc.text('StayHub Living Property Manager', pageWidth - margin, y + 4, { align: 'right' });

      // Footer
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text('This is a computer-generated receipt issued by StayHub PG Platform.', pageWidth / 2, pageHeight - 8, { align: 'center' });

      // Direct Blob download link for cross-browser safety
      const pdfBlob = doc.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `StayHub_Invoice_${invoice.invoiceNumber || 'INV'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
    } catch (err) {
      console.error('Invoice PDF download failed:', err);
      alert('Failed to generate Invoice PDF: ' + (err.message || 'Unknown error'));
    }
  };

  const handlePrintInvoice = (invoice) => {
    if (!invoice) return;
    const propName = selectedProperty?.name || 'StayHub PG';
    const propCode = selectedProperty?.propertyCode || 'SH-BRANCH';
    const isPaid = invoice.status === 'PAID';

    const items = [
      ['Base Bed Rent', invoice.baseRent],
      ['Electricity Charges', invoice.electricityCharge],
      ['Maintenance & Amenities Fee', invoice.maintenanceCharge],
      ['Additional Services / Add-ons', invoice.otherAddons],
      ['Overdue Late Fee', invoice.lateFee],
      ['Discounts / Concessions', invoice.discount ? -invoice.discount : 0]
    ].filter(([_, amt]) => amt && Number(amt) !== 0);

    const rowsHtml = items.map(([label, amt], idx) => `
      <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
        <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px;">${label}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; text-align: right; font-weight: 600;">₹${Number(amt).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    const printHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>StayHub Invoice #${invoice.invoiceNumber}</title>
          <style>
            @page { size: A4; margin: 12mm 15mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 0; }
            .banner { background: #1e3a8a; color: white; padding: 16px 20px; border-radius: 6px; margin-bottom: 14px; }
            .status-badge { display: inline-block; padding: 4px 10px; border-radius: 4px; font-weight: 700; font-size: 11px; background: ${isPaid ? '#dcfce7' : '#fee2e2'}; color: ${isPaid ? '#15803d' : '#b91c1c'}; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
            th { background: #0f172a; color: white; text-align: left; padding: 8px 10px; font-size: 11px; }
            .total-row { background: #f1f5f9; font-weight: 800; font-size: 13px; }
            .summary-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 24px; }
            .card { padding: 10px; border-radius: 6px; border: 1px solid #e2e8f0; }
            .signs { display: flex; justify-content: space-between; margin-top: 36px; padding-top: 16px; }
            .sign { width: 200px; border-top: 1px solid #94a3b8; text-align: center; font-size: 11px; color: #64748b; padding-top: 6px; }
          </style>
        </head>
        <body>
          <div class="banner">
            <h1 style="margin: 0; font-size: 20px; font-weight: 800;">STAYHUB LIVING</h1>
            <p style="margin: 3px 0 0; font-size: 12px; color: #bfdbfe;">Resident Rent Invoice & Official Payment Receipt</p>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 14px;">
            <div>
              <h2 style="margin: 0; font-size: 16px;">Invoice #${invoice.invoiceNumber}</h2>
              <span style="font-size: 11px; color: #64748b;">${propName} (${propCode}) • Cycle: ${invoice.billingMonthYear}</span>
            </div>
            <div style="text-align: right;">
              <span class="status-badge">${invoice.status || 'PENDING'}</span><br/>
              <span style="font-size: 10px; color: #64748b;">Due Date: ${invoice.dueDate || 'N/A'}</span>
            </div>
          </div>
          <div class="grid">
            <div>
              <span style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Resident Details</span><br/>
              <strong style="font-size: 13px;">${invoice.tenantName}</strong><br/>
              <span style="font-size: 11px; color: #64748b;">Phone: ${invoice.tenantPhone || 'N/A'}</span>
            </div>
            <div>
              <span style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Occupancy</span><br/>
              <strong style="font-size: 13px;">Room ${invoice.roomNumber} • Bed ${invoice.bedCode}</strong><br/>
              <span style="font-size: 11px; color: #64748b;">Security Deposit: On File</span>
            </div>
          </div>
          <table>
            <thead>
              <tr><th>Description / Charges</th><th style="text-align: right;">Amount (INR)</th></tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr class="total-row">
                <td style="padding: 10px;">TOTAL INVOICE CHARGES</td>
                <td style="padding: 10px; text-align: right;">₹${Number(invoice.totalAmount || 0).toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>
          <div class="summary-cards">
            <div class="card" style="background: #f0fdf4; border-color: #bbf7d0;">
              <span style="font-size: 10px; font-weight: 700; color: #166534; text-transform: uppercase;">Amount Paid</span><br/>
              <strong style="font-size: 14px; color: #15803d;">₹${Number(invoice.paidAmount || 0).toLocaleString('en-IN')}</strong>
            </div>
            <div class="card" style="background: ${Number(invoice.balanceDue || 0) > 0 ? '#fef2f2' : '#f0fdf4'}; border-color: ${Number(invoice.balanceDue || 0) > 0 ? '#fecaca' : '#bbf7d0'};">
              <span style="font-size: 10px; font-weight: 700; color: ${Number(invoice.balanceDue || 0) > 0 ? '#991b1b' : '#166534'}; text-transform: uppercase;">Remaining Balance Due</span><br/>
              <strong style="font-size: 14px; color: ${Number(invoice.balanceDue || 0) > 0 ? '#b91c1c' : '#15803d'};">₹${Number(invoice.balanceDue || 0).toLocaleString('en-IN')}</strong>
            </div>
          </div>
          <div class="signs">
            <div class="sign">Resident Acknowledgment</div>
            <div class="sign">Property Manager / Warden</div>
          </div>
          <div style="margin-top: 24px; text-align: center; font-size: 10px; color: #94a3b8;">
            Computer-generated receipt issued by StayHub PG Platform.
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
    frameDoc.write(printHtml);
    frameDoc.close();

    printFrame.contentWindow.focus();
    setTimeout(() => {
      printFrame.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(printFrame);
      }, 1000);
    }, 250);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: 'var(--accent-green-bg)',
            color: 'var(--accent-green-text)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            <CheckCircle2 size={12} /> Paid
          </span>
        );
      case 'PARTIALLY_PAID':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: 'var(--accent-amber-bg)',
            color: 'var(--accent-amber-text)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            <Clock size={12} /> Partially Paid
          </span>
        );
      case 'OVERDUE':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: 'var(--accent-red-bg)',
            color: 'var(--accent-red-text)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            <AlertCircle size={12} /> Overdue
          </span>
        );
      default:
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: 'var(--accent-blue-bg)',
            color: 'var(--accent-blue-text)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            <Clock size={12} /> Pending
          </span>
        );
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Header & Quick Actions (Screen 6) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#0F172A', margin: 0 }}>
            Payments
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '4px' }}>
            Rent collections, dues and payment ledger for {selectedProperty?.name || 'Green View PG'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Month Selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{
                padding: '8px 30px 8px 12px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: '#1E293B',
                appearance: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="2026-10">October 2026</option>
              <option value="2026-09">September 2026</option>
              <option value="2026-08">August 2026</option>
              <option value="ALL">All Cycles</option>
            </select>
          </div>

          <button 
            onClick={() => fetchBillingData()} 
            className="btn btn-outline"
            title="Refresh Invoices"
            style={{ padding: '8px 12px' }}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
          </button>
          
          <button
            onClick={() => setShowGenerateModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Sparkles size={15} />
            <span>Generate Invoices</span>
          </button>
        </div>
      </div>

      {/* 4 Financial KPI Summary Cards (Screen 6: Collected, Pending, Overdue, Collection Rate) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px'
      }}>
        {/* Total Collected */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #DCFCE7',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: '#DCFCE7',
              color: '#166534',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700
            }}>
              ₹
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#64748B', fontWeight: 500 }}>Collected</span>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#166534', letterSpacing: '-0.02em' }}>
            {formatCurrency(stats.totalCollectedAmount || 0)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#16A34A', fontWeight: 600 }}>
            {stats.paidInvoicesCount ?? 0} paid invoices
          </div>
        </div>

        {/* Pending Balance */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #FEF3C7',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: '#FEF3C7',
              color: '#92400E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700
            }}>
              ⏳
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#64748B', fontWeight: 500 }}>Pending</span>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#D97706', letterSpacing: '-0.02em' }}>
            {formatCurrency(stats.totalOutstandingAmount || 0)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#B45309', fontWeight: 600 }}>
            {stats.pendingInvoicesCount ?? 0} pending dues
          </div>
        </div>

        {/* Overdue */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #FEE2E2',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: '#FEE2E2',
              color: '#991B1B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700
            }}>
              ⚠️
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#64748B', fontWeight: 500 }}>Overdue</span>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#DC2626', letterSpacing: '-0.02em' }}>
            {formatCurrency(
              invoices.filter(i => i.status === 'OVERDUE').reduce((acc, i) => acc + (i.balanceDue || 0), 0) ||
              (stats.overdueInvoicesCount > 0 ? stats.totalOutstandingAmount : 0)
            )}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#DC2626', fontWeight: 600 }}>
            {stats.overdueInvoicesCount ?? 0} overdue with late fee
          </div>
        </div>

        {/* Collection Efficiency */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #DBEAFE',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: '#EFF6FF',
              color: '#1E40AF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700
            }}>
              📈
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#64748B', fontWeight: 500 }}>Collection Rate</span>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#2563EB', letterSpacing: '-0.02em' }}>
            {stats.collectionPercentage ?? 0}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: 600 }}>
            Collection efficiency
          </div>
        </div>
      </div>

      {/* Filter Toolbar (Screen 6 Tabs: All, Paid, Pending, Overdue) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All (${stats.totalInvoicesCount ?? 0})` },
            { id: 'PAID', label: `Paid (${stats.paidInvoicesCount ?? 0})` },
            { id: 'PENDING', label: `Pending (${stats.pendingInvoicesCount ?? 0})` },
            { id: 'OVERDUE', label: `Overdue (${stats.overdueInvoicesCount ?? 0})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: statusFilter === tab.id ? '1px solid #2563EB' : '1px solid #E2E8F0',
                backgroundColor: statusFilter === tab.id ? '#2563EB' : '#FFFFFF',
                color: statusFilter === tab.id ? '#FFFFFF' : '#64748B',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Search tenant name or invoice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '7px 10px 7px 32px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              outline: 'none',
              color: '#0F172A'
            }}
          />
        </div>
      </div>

      {/* Main Invoices Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Invoice #</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Resident & Bed</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Cycle</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Total Amount</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Paid</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Balance Due</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Due Date</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading monthly billing invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ padding: '48px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <FileCheck2 size={36} style={{ color: 'var(--text-light)' }} />
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9375rem' }}>No Invoices Found</div>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', maxWidth: '360px' }}>
                        No rent invoices match the active filters. Click "Generate Invoices" to create billing records for all residents.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr 
                    key={inv.id}
                    style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background-color 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {/* Invoice Number */}
                    <td style={{ padding: '14px 18px', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Receipt size={14} style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{inv.invoiceNumber}</span>
                      </div>
                    </td>

                    {/* Resident & Room/Bed */}
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{inv.tenantName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Room {inv.roomNumber || '—'} · Bed {inv.bedCode || '—'}
                      </div>
                    </td>

                    {/* Cycle */}
                    <td style={{ padding: '14px 18px', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {inv.billingMonthYear}
                    </td>

                    {/* Total Amount */}
                    <td style={{ padding: '14px 18px', fontWeight: 600 }}>
                      {formatCurrency(inv.totalAmount)}
                      {inv.lateFee > 0 && (
                        <div style={{ fontSize: '0.71875rem', color: 'var(--accent-red-text)' }}>
                          + Late fee {formatCurrency(inv.lateFee)}
                        </div>
                      )}
                    </td>

                    {/* Paid */}
                    <td style={{ padding: '14px 18px', color: inv.paidAmount > 0 ? 'var(--accent-green-text)' : 'var(--text-muted)', fontWeight: inv.paidAmount > 0 ? 600 : 400 }}>
                      {formatCurrency(inv.paidAmount)}
                    </td>

                    {/* Balance Due */}
                    <td style={{ padding: '14px 18px', fontWeight: 700, color: inv.balanceDue > 0 ? 'var(--accent-red-text)' : 'var(--text-muted)' }}>
                      {formatCurrency(inv.balanceDue)}
                    </td>

                    {/* Due Date */}
                    <td style={{ padding: '14px 18px', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {inv.dueDate}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 18px' }}>
                      {getStatusBadge(inv.status)}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                        {inv.status !== 'PAID' && (
                          <button
                            onClick={() => handleOpenPayment(inv)}
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                            title="Collect / Record Payment"
                          >
                            <CreditCard size={13} />
                            <span>Collect</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenDetails(inv)}
                          className="btn btn-outline"
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                          title="View Breakdown & Payments"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleDownloadInvoicePDF(inv)}
                          className="btn btn-outline"
                          style={{
                            padding: '6px 8px',
                            fontSize: '0.75rem',
                            color: '#DC2626',
                            borderColor: '#FECACA',
                            backgroundColor: '#FEF2F2'
                          }}
                          title="Download Invoice PDF"
                        >
                          <FileText size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Record / Collect Payment Modal */}
      {showPaymentModal && selectedInvoiceForPayment && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px', padding: '24px', boxShadow: 'var(--shadow-md)' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Record Rent Payment</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Invoice: {selectedInvoiceForPayment.invoiceNumber}
                </p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="btn btn-outline"
                style={{ padding: '4px 8px' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Resident & Balance Highlight Box */}
            <div style={{
              backgroundColor: 'var(--bg-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedInvoiceForPayment.tenantName}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Room {selectedInvoiceForPayment.roomNumber} · Bed {selectedInvoiceForPayment.bedCode}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Balance Due</span>
                <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-red-text)' }}>
                  {formatCurrency(selectedInvoiceForPayment.balanceDue)}
                </div>
              </div>
            </div>

            {paymentError && (
              <div style={{
                backgroundColor: 'var(--accent-red-bg)',
                color: 'var(--accent-red-text)',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8125rem',
                marginBottom: '16px'
              }}>
                {paymentError}
              </div>
            )}

            <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              {/* Payment Amount */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Amount (₹) *</label>
                  <button
                    type="button"
                    onClick={() => setPaymentForm(prev => ({ ...prev, amount: String(selectedInvoiceForPayment.balanceDue) }))}
                    style={{ background: 'none', border: 'none', color: 'var(--accent-blue-text)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Pay Full Balance
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="input-field"
                  placeholder="e.g. 9500"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                />
              </div>

              {/* Payment Method */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Payment Method *
                </label>
                <select
                  className="input-field"
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                >
                  <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                  <option value="CASH">Cash Payment</option>
                  <option value="BANK_TRANSFER">Bank Transfer (NEFT / IMPS)</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>

              {/* Transaction Gateway Ref / UTR */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Transaction Reference / UTR Number
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. UPI-REF-90281 or Cash Receipt #"
                  value={paymentForm.paymentGatewayRef}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentGatewayRef: e.target.value }))}
                />
              </div>

              {/* Notes */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Notes / Remarks
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Optional payment notes"
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentSubmitting}
                  className="btn btn-primary"
                >
                  {paymentSubmitting ? 'Recording...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Invoice Breakdown & Payment History Modal */}
      {showDetailsModal && selectedInvoiceDetails && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '620px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
            
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px', marginBottom: '18px' }}>
              <div>
                <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Rent Invoice & Receipt
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '2px' }}>
                  {selectedInvoiceDetails.invoiceNumber}
                </h2>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {selectedProperty?.name} · Cycle: {selectedInvoiceDetails.billingMonthYear}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => handleDownloadInvoicePDF(selectedInvoiceDetails)}
                  className="btn btn-outline"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    backgroundColor: '#FEF2F2',
                    borderColor: '#FECACA',
                    color: '#DC2626'
                  }}
                  title="Download Official PDF Invoice & Receipt"
                >
                  <FileText size={14} style={{ color: '#DC2626' }} />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => handlePrintInvoice(selectedInvoiceDetails)}
                  className="btn btn-outline"
                  style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                  title="Print this invoice (Clean receipt, not screen)"
                >
                  <Printer size={14} /> Print
                </button>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="btn btn-outline"
                  style={{ padding: '6px 8px' }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Resident Information Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px', backgroundColor: 'var(--bg-subtle)', padding: '14px', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Resident</span>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedInvoiceDetails.tenantName}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedInvoiceDetails.tenantPhone}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Room & Bed</span>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Room {selectedInvoiceDetails.roomNumber} · Bed {selectedInvoiceDetails.bedCode}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Due Date: {selectedInvoiceDetails.dueDate}</div>
              </div>
            </div>

            {/* Line Items Breakdown */}
            <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
              Charges Breakdown
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span>Base Bed Rent</span>
                <span style={{ fontWeight: 600 }}>{formatCurrency(selectedInvoiceDetails.baseRent)}</span>
              </div>
              {selectedInvoiceDetails.electricityCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span>Electricity Charge</span>
                  <span>{formatCurrency(selectedInvoiceDetails.electricityCharge)}</span>
                </div>
              )}
              {selectedInvoiceDetails.maintenanceCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span>Maintenance / Amenities</span>
                  <span>{formatCurrency(selectedInvoiceDetails.maintenanceCharge)}</span>
                </div>
              )}
              {selectedInvoiceDetails.otherAddons > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span>Additional Add-ons</span>
                  <span>{formatCurrency(selectedInvoiceDetails.otherAddons)}</span>
                </div>
              )}
              {selectedInvoiceDetails.lateFee > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--accent-red-text)' }}>
                  <span>Overdue Late Fee</span>
                  <span style={{ fontWeight: 600 }}>+{formatCurrency(selectedInvoiceDetails.lateFee)}</span>
                </div>
              )}
              {selectedInvoiceDetails.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--accent-green-text)' }}>
                  <span>Discount Applied</span>
                  <span>-{formatCurrency(selectedInvoiceDetails.discount)}</span>
                </div>
              )}

              {/* Total & Balances */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9375rem', fontWeight: 700, paddingTop: '8px', borderTop: '1px dashed var(--border-subtle)' }}>
                <span>Total Net Amount</span>
                <span>{formatCurrency(selectedInvoiceDetails.totalAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--accent-green-text)' }}>
                <span>Paid So Far</span>
                <span style={{ fontWeight: 600 }}>{formatCurrency(selectedInvoiceDetails.paidAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9375rem', fontWeight: 700, color: selectedInvoiceDetails.balanceDue > 0 ? 'var(--accent-red-text)' : 'var(--text-main)' }}>
                <span>Remaining Balance Due</span>
                <span>{formatCurrency(selectedInvoiceDetails.balanceDue)}</span>
              </div>
            </div>

            {/* Payment Transactions Ledger */}
            <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
              Recorded Transactions ({selectedInvoiceDetails.payments?.length || 0})
            </h4>
            {selectedInvoiceDetails.payments && selectedInvoiceDetails.payments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedInvoiceDetails.payments.map((p) => (
                  <div 
                    key={p.id}
                    style={{
                      padding: '10px 14px',
                      backgroundColor: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                        {formatCurrency(p.amount)} via {p.paymentMethod}
                      </div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                        {p.paymentGatewayRef ? `Ref: ${p.paymentGatewayRef} · ` : ''}{p.paymentTimestamp ? new Date(p.paymentTimestamp).toLocaleString() : ''}
                      </div>
                    </div>
                    <span style={{
                      backgroundColor: 'var(--accent-green-bg)',
                      color: 'var(--accent-green-text)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.6875rem',
                      fontWeight: 600
                    }}>
                      Success
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No payment transactions recorded yet for this invoice.
              </p>
            )}

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="btn btn-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Generate Monthly Invoices Confirmation */}
      {showGenerateModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '24px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-blue-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue-text)' }}>
                <Sparkles size={18} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Generate Monthly Invoices</h3>
            </div>

            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '18px' }}>
              This will automatically scan all active resident bed allocations in <strong style={{ color: 'var(--text-main)' }}>{selectedProperty?.name}</strong> and generate rent invoices for the designated billing month. Residents who have already been billed for this cycle will not be duplicated.
            </p>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                Billing Cycle Month (YYYY-MM)
              </label>
              <input
                type="text"
                className="input-field"
                value={generateMonth}
                onChange={(e) => setGenerateMonth(e.target.value)}
                placeholder="2026-10"
              />
            </div>

            {generateResult && (
              <div style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8125rem',
                marginBottom: '16px',
                backgroundColor: generateResult.startsWith('Error') ? 'var(--accent-red-bg)' : 'var(--accent-green-bg)',
                color: generateResult.startsWith('Error') ? 'var(--accent-red-text)' : 'var(--accent-green-text)'
              }}>
                {generateResult}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setShowGenerateModal(false)}
                className="btn btn-outline"
                disabled={generatingInvoices}
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateInvoices}
                disabled={generatingInvoices}
                className="btn btn-primary"
              >
                {generatingInvoices ? 'Generating...' : 'Start Billing Run'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
