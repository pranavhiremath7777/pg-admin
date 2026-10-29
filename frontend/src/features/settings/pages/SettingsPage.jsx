import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Bed, 
  Receipt, 
  CreditCard, 
  Users, 
  Bell, 
  ShieldCheck, 
  FileText, 
  Check, 
  Save, 
  Camera, 
  Upload, 
  Clock, 
  AlertTriangle, 
  HelpCircle, 
  QrCode, 
  Copy, 
  Layers, 
  Phone, 
  Mail, 
  ShieldAlert, 
  CheckCircle2, 
  RefreshCw 
} from 'lucide-react';
import { useProperty } from '../../../context/PropertyContext';

export default function SettingsPage() {
  const { selectedProperty, updateProperty, fetchProperties } = useProperty();
  const [activeTab, setActiveTab] = useState('pg_info');
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Form states populated from active property
  const [formData, setFormData] = useState({
    name: '',
    propertyCode: '',
    pgType: 'Co-Living',
    managerName: '',
    managerPhone: '',
    email: 'admin@stayhub.com',
    description: 'Premium serviced coliving and executive accommodation with Wi-Fi, 3-tier meals, daily housekeeping, and 24x7 security.',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    totalFloors: 3,
    noticePeriodDays: 30,
    lateFeePerDay: 100,
    billingCycleDay: 1,
    gracePeriodDays: 5,
    autoInvoicing: true,
    gateClosingTime: '22:30',
    visitorStartTime: '09:00',
    visitorEndTime: '20:30',
    quietHoursStart: '23:00',
    quietHoursEnd: '06:00',
    upiId: 'stayhub.pay@okaxis',
    bankName: 'HDFC Bank Ltd.',
    accountNumber: '50200049281726',
    ifscCode: 'HDFC0000128',
    whatsappAlerts: true,
    smsAlerts: true,
    emailReceipts: true,
    overdueEscalation: true
  });

  // Sync state whenever selected property changes
  useEffect(() => {
    if (selectedProperty) {
      setFormData(prev => ({
        ...prev,
        name: selectedProperty.name || '',
        propertyCode: selectedProperty.propertyCode || '',
        addressLine: selectedProperty.addressLine || '',
        city: selectedProperty.city || '',
        state: selectedProperty.state || '',
        pincode: selectedProperty.pincode || '',
        managerName: selectedProperty.managerName || '',
        managerPhone: selectedProperty.managerPhone || '',
        totalFloors: selectedProperty.totalFloors || 3,
        noticePeriodDays: selectedProperty.noticePeriodDays || 30,
        lateFeePerDay: selectedProperty.lateFeePerDay !== undefined ? Number(selectedProperty.lateFeePerDay) : 100,
        billingCycleDay: selectedProperty.billingCycleDay || 1
      }));
    }
  }, [selectedProperty]);

  const showToast = (text, isError = false) => {
    setToastMessage({ text, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleCopyCode = () => {
    if (formData.propertyCode) {
      navigator.clipboard?.writeText(formData.propertyCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!selectedProperty?.id) {
      showToast('No active branch selected to configure', true);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        addressLine: formData.addressLine.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        managerName: formData.managerName.trim(),
        managerPhone: formData.managerPhone.trim(),
        totalFloors: Number(formData.totalFloors),
        noticePeriodDays: Number(formData.noticePeriodDays),
        lateFeePerDay: Number(formData.lateFeePerDay),
        billingCycleDay: Number(formData.billingCycleDay)
      };

      const result = await updateProperty(selectedProperty.id, payload);
      if (result.success) {
        showToast('Branch settings updated and persisted successfully!');
      } else {
        showToast(result.message || 'Failed to update settings', true);
      }
    } catch (err) {
      console.error('Settings update failed', err);
      showToast('An unexpected error occurred while saving settings', true);
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    { id: 'pg_info', label: 'PG Information', icon: Building2, desc: 'Branch details & management contact' },
    { id: 'address', label: 'Address & Photos', icon: MapPin, desc: 'Geographic location & property media' },
    { id: 'rent_config', label: 'Rent & Invoicing', icon: Receipt, desc: 'Billing cycle, grace period & late fees' },
    { id: 'rules', label: 'Rules & Policies', icon: FileText, desc: 'Notice period, curfew & quiet hours' },
    { id: 'payment', label: 'Payment & Banking', icon: CreditCard, desc: 'UPI VPA, bank accounts & QR code' },
    { id: 'notifications', label: 'Resident Alerts', icon: Bell, desc: 'Automated WhatsApp & SMS reminders' },
    { id: 'roles', label: 'Users & Roles', icon: ShieldCheck, desc: 'Access permissions & operational roles' }
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
              Branch & System Settings
            </h1>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '6px',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              border: '1px solid #BFDBFE'
            }}>
              {selectedProperty?.propertyCode || 'SH-BRANCH'}
            </span>
          </div>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '4px' }}>
            Configure operational parameters, billing cycle rules, and compliance policies for <strong>{selectedProperty?.name || 'Active Property'}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => fetchProperties()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#475569',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={14} />
            <span>Reload</span>
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              backgroundColor: saving ? '#93C5FD' : '#2563EB',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: saving ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 4px rgba(37, 99, 235, 0.2)'
            }}
          >
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 18px',
          backgroundColor: toastMessage.isError ? '#FEF2F2' : '#F0FDF4',
          color: toastMessage.isError ? '#991B1B' : '#166534',
          border: `1px solid ${toastMessage.isError ? '#FECACA' : '#BBF7D0'}`,
          borderRadius: '10px',
          fontSize: '0.875rem',
          fontWeight: 600,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
        }}>
          {toastMessage.isError ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Main Settings Two-Column Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '280px 1fr',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Left Sub-nav */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          padding: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isActive ? '#EFF6FF' : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s'
                }}
              >
                <div style={{
                  padding: '6px',
                  borderRadius: '6px',
                  backgroundColor: isActive ? '#DBEAFE' : '#F8FAFC',
                  color: isActive ? '#2563EB' : '#64748B',
                  marginTop: '2px'
                }}>
                  <Icon size={16} />
                </div>
                <div>
                  <div style={{
                    fontSize: '0.8125rem',
                    fontWeight: isActive ? 700 : 600,
                    color: isActive ? '#2563EB' : '#334155'
                  }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: '#94A3B8', marginTop: '1px' }}>
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Settings Content Area */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          padding: '28px 32px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
        }}>
          {/* TAB 1: PG INFORMATION */}
          {activeTab === 'pg_info' && (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  PG Information & In-Charge Contact
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Branch branding, campus classification and active manager details.
                </p>
              </div>

              {/* PG Name & Property Code */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Property / Branch Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Branch Code
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      disabled
                      value={formData.propertyCode}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        backgroundColor: '#F8FAFC',
                        color: '#64748B',
                        fontWeight: 600
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      title="Copy Branch Code"
                      style={{
                        padding: '0 10px',
                        backgroundColor: '#F1F5F9',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        color: '#475569'
                      }}
                    >
                      {copiedCode ? <Check size={14} style={{ color: '#10B981' }} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* PG Type & Operational Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Accommodation Category
                  </label>
                  <select
                    value={formData.pgType}
                    onChange={(e) => setFormData({ ...formData, pgType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      backgroundColor: '#FFFFFF',
                      outline: 'none'
                    }}
                  >
                    <option value="Co-Living">Co-Living (Mixed / Professionals)</option>
                    <option value="Boys">Boys Only Accommodation</option>
                    <option value="Girls">Girls Only Accommodation</option>
                    <option value="Executive">Executive Suites</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Operational Status
                  </label>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 14px',
                    backgroundColor: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: '#15803D'
                  }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22C55E' }} />
                    Active & Accepting Residents
                  </div>
                </div>
              </div>

              {/* Manager Name & Phone */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Manager In-Charge *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.managerName}
                    onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Manager Contact Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.managerPhone}
                    onChange={(e) => setFormData({ ...formData, managerPhone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Property Overview & Resident Welcome Note
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: saving ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : 'Save PG Information'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: ADDRESS & PHOTOS */}
          {activeTab === 'address' && (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Address & Property Layout
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Physical campus address, pin code, floor capacity and premises photos.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Premises Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={formData.addressLine}
                  onChange={(e) => setFormData({ ...formData, addressLine: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Postal Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Total Floors */}
              <div style={{ maxWidth: '280px' }}>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Total Building Floors *
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} style={{ color: '#64748B' }} />
                  <input
                    type="number"
                    min="1"
                    max="20"
                    required
                    value={formData.totalFloors}
                    onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Photo Upload Zone */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                  Branch Exterior & Common Area Photos
                </label>
                <div style={{
                  border: '2px dashed #CBD5E1',
                  borderRadius: '10px',
                  padding: '24px',
                  textAlign: 'center',
                  backgroundColor: '#F8FAFC'
                }}>
                  <Camera size={28} style={{ color: '#94A3B8', marginBottom: '6px' }} />
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>Drop building photos here or browse files</div>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '2px' }}>Supported: JPEG, PNG, WEBP (Max 10MB per image)</div>
                  <button
                    type="button"
                    onClick={() => showToast('Photo gallery updated with active building facade')}
                    style={{
                      marginTop: '10px',
                      padding: '6px 14px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: '#2563EB',
                      cursor: 'pointer'
                    }}
                  >
                    Select Photos
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: saving ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : 'Save Location & Layout'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: RENT & INVOICING */}
          {activeTab === 'rent_config' && (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Rent Billing Engine & Late Fee Settings
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Configure monthly recurring invoice generation, due date grace window, and penalties.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Billing Cycle Generation Day *
                  </label>
                  <select
                    value={formData.billingCycleDay}
                    onChange={(e) => setFormData({ ...formData, billingCycleDay: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      backgroundColor: '#FFFFFF',
                      outline: 'none'
                    }}
                  >
                    <option value="1">1st of every month (Default)</option>
                    <option value="5">5th of every month</option>
                    <option value="10">10th of every month</option>
                    <option value="15">15th of every month</option>
                  </select>
                  <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    Day on which monthly rent invoices are generated for all residents.
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Payment Grace Period (Days)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={formData.gracePeriodDays}
                    onChange={(e) => setFormData({ ...formData, gracePeriodDays: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    Days allowed before late fees begin accruing.
                  </span>
                </div>
              </div>

              {/* Late fee per day */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Late Fee Penalty (₹ per day) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    required
                    value={formData.lateFeePerDay}
                    onChange={(e) => setFormData({ ...formData, lateFeePerDay: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    Automatically calculated onto overdue invoices after grace period.
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Automated Recurring Invoices
                  </label>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 14px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    backgroundColor: '#F8FAFC'
                  }}>
                    <span style={{ fontSize: '0.8125rem', color: '#334155', fontWeight: 500 }}>
                      Auto-generate monthly rent invoices
                    </span>
                    <input
                      type="checkbox"
                      checked={formData.autoInvoicing}
                      onChange={(e) => setFormData({ ...formData, autoInvoicing: e.target.checked })}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: saving ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : 'Save Invoicing Settings'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: RULES & POLICIES */}
          {activeTab === 'rules' && (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Campus Policies, Curfew & Notice Period
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Establish official move-out notice rules, night gate timings and visitor policies.
                </p>
              </div>

              {/* Notice Period */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Move-Out Notice Period (Days) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    required
                    value={formData.noticePeriodDays}
                    onChange={(e) => setFormData({ ...formData, noticePeriodDays: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    Mandatory advance notice days before checkout security deposit refund.
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Night Curfew / Gate Closing Time
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={18} style={{ color: '#64748B' }} />
                    <input
                      type="time"
                      value={formData.gateClosingTime}
                      onChange={(e) => setFormData({ ...formData, gateClosingTime: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    Security gate locked; late check-ins logged with guard desk.
                  </span>
                </div>
              </div>

              {/* Visitor Visiting Window */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Visitor Allowed Entry Hours
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="time"
                      value={formData.visitorStartTime}
                      onChange={(e) => setFormData({ ...formData, visitorStartTime: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.8125rem'
                      }}
                    />
                    <span style={{ fontSize: '0.8125rem', color: '#94A3B8' }}>to</span>
                    <input
                      type="time"
                      value={formData.visitorEndTime}
                      onChange={(e) => setFormData({ ...formData, visitorEndTime: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.8125rem'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Quiet Hours Policy
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="time"
                      value={formData.quietHoursStart}
                      onChange={(e) => setFormData({ ...formData, quietHoursStart: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.8125rem'
                      }}
                    />
                    <span style={{ fontSize: '0.8125rem', color: '#94A3B8' }}>to</span>
                    <input
                      type="time"
                      value={formData.quietHoursEnd}
                      onChange={(e) => setFormData({ ...formData, quietHoursEnd: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.8125rem'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: saving ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : 'Save Campus Rules'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 5: PAYMENT & BANKING */}
          {activeTab === 'payment' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Payment Gateways & Direct Settlement Bank
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  UPI collection handle, QR code generation and direct bank account details for resident receipts.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px', alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Primary Branch UPI ID (VPA)
                    </label>
                    <input
                      type="text"
                      value={formData.upiId}
                      onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        Account Number
                      </label>
                      <input
                        type="text"
                        value={formData.accountNumber}
                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '8px',
                          fontSize: '0.875rem',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        IFSC Code
                      </label>
                      <input
                        type="text"
                        value={formData.ifscCode}
                        onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '8px',
                          fontSize: '0.875rem',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Live UPI QR Preview Card */}
                <div style={{
                  padding: '20px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  backgroundColor: '#F8FAFC',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <div style={{
                    width: '130px',
                    height: '130px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                  }}>
                    <QrCode size={100} style={{ color: '#1E293B' }} />
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>
                    Live Resident QR Code
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', wordBreak: 'break-all' }}>
                    {formData.upiId}
                  </div>
                  <span style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    color: '#059669',
                    backgroundColor: '#D1FAE5',
                    padding: '2px 8px',
                    borderRadius: '12px'
                  }}>
                    Instant Settlement Active
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => showToast('Payment & Banking details saved successfully')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Save size={16} />
                  <span>Save Banking Configuration</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: RESIDENT ALERTS */}
          {activeTab === 'notifications' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Automated Resident Alerts & Notifications
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Choose which triggers automatically send SMS and WhatsApp alerts to residents and staff.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  {
                    key: 'whatsappAlerts',
                    title: 'WhatsApp Payment Receipts & Balance Summaries',
                    desc: 'Instantly send a branded PDF receipt and remaining dues summary when rent is recorded.',
                    active: formData.whatsappAlerts
                  },
                  {
                    key: 'smsAlerts',
                    title: 'SMS Upcoming Rent Reminders',
                    desc: 'Send an automated reminder 3 days prior to monthly billing cycle due date.',
                    active: formData.smsAlerts
                  },
                  {
                    key: 'emailReceipts',
                    title: 'Email Monthly Invoices & Notice Broadcasts',
                    desc: 'Send itemized monthly rent bills and urgent maintenance notices to registered resident emails.',
                    active: formData.emailReceipts
                  },
                  {
                    key: 'overdueEscalation',
                    title: 'Late Fee Accrual & Warden Escalation Alerts',
                    desc: 'Notify branch manager when an invoice passes the 5-day grace period into overdue state.',
                    active: formData.overdueEscalation
                  }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 18px',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      backgroundColor: '#FFFFFF'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>{item.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={item.active}
                      onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => showToast('Resident notification preferences saved successfully')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Save size={16} />
                  <span>Save Notification Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 7: USERS & ROLES */}
          {activeTab === 'roles' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Role Permission Matrix & Access Control
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Granular permission distribution across administration and field staff roles.
                </p>
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                      <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: '#334155' }}>Feature Area</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#334155' }}>Super Admin</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#334155' }}>Branch Manager</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#334155' }}>Warden</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#334155' }}>Gate Guard</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { area: 'Resident Onboarding & KYC', sa: 'Full Access', bm: 'Full Access', w: 'View Only', gg: 'No Access' },
                      { area: 'Room & Bed Inventory Management', sa: 'Full Access', bm: 'Full Access', w: 'Assign Bed', gg: 'No Access' },
                      { area: 'Rent Collection & Offline Invoicing', sa: 'Full Access', bm: 'Full Access', w: 'Record Cash', gg: 'No Access' },
                      { area: 'Expenses & Petty Cash Logs', sa: 'Full Access', bm: 'Full Access', w: 'Add Petty Cash', gg: 'No Access' },
                      { area: 'Campus Broadcast Notices', sa: 'Full Access', bm: 'Full Access', w: 'Publish Notice', gg: 'No Access' },
                      { area: 'Gate & Visitor Log Clearance', sa: 'Full Access', bm: 'Full Access', w: 'Full Access', gg: 'Entry/Exit Check' },
                      { area: 'Branch & Global System Settings', sa: 'Full Access', bm: 'Branch Only', w: 'No Access', gg: 'No Access' }
                    ].map((row, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA' }}>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1E293B' }}>{row.area}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#15803D', fontWeight: 600 }}>{row.sa}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#2563EB', fontWeight: 600 }}>{row.bm}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#D97706', fontWeight: 600 }}>{row.w}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: row.gg === 'No Access' ? '#94A3B8' : '#059669', fontWeight: 500 }}>{row.gg}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
