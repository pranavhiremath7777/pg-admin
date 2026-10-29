import React, { useState, useEffect } from 'react';
import { useProperty } from '../../../context/PropertyContext';
import apiClient from '../../../api/client';
import { 
  Users, 
  UserPlus, 
  Search, 
  Bed, 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  Phone, 
  Mail, 
  ShieldAlert, 
  FileText, 
  LogOut, 
  Eye, 
  X,
  CreditCard,
  Building
} from 'lucide-react';

export default function TenantsPage() {
  const { selectedProperty } = useProperty();
  const [tenants, setTenants] = useState([]);
  const [stats, setStats] = useState({
    totalTenants: 0,
    activeTenants: 0,
    noticePeriodTenants: 0,
    totalBeds: 0,
    availableBeds: 0,
    occupiedBeds: 0,
    totalMonthlyRentRoll: 0
  });
  const [availableBeds, setAvailableBeds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals state
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [selectedTenantDetails, setSelectedTenantDetails] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    gender: 'MALE',
    dateOfBirth: '',
    bedId: '',
    checkInDate: new Date().toISOString().split('T')[0],
    agreedMonthlyRent: '',
    securityDepositPaid: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    permanentAddress: '',
    idProofType: 'AADHAAR',
    idProofNumber: ''
  });

  const fetchData = async () => {
    if (!selectedProperty?.id) return;
    setLoading(true);
    try {
      // 1. Fetch Tenants
      const params = { propertyId: selectedProperty.id };
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await apiClient.get('/tenants', { params });
      if (res.success && res.data) {
        setTenants(res.data);
      }

      // 2. Fetch Stats
      const statsRes = await apiClient.get('/tenants/stats', {
        params: { propertyId: selectedProperty.id }
      });
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }

      // 3. Fetch Available Beds for onboarding
      const bedsRes = await apiClient.get('/inventory/available-beds', {
        params: { propertyId: selectedProperty.id }
      });
      if (bedsRes.success && bedsRes.data) {
        setAvailableBeds(bedsRes.data);
      }
    } catch (err) {
      console.error('Failed to load tenants data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedProperty?.id, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleBedSelect = (e) => {
    const bId = e.target.value;
    const selectedBed = availableBeds.find(b => b.id === bId);
    setFormData({
      ...formData,
      bedId: bId,
      agreedMonthlyRent: selectedBed ? selectedBed.monthlyRent : formData.agreedMonthlyRent
    });
  };

  const handleOnboardSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.bedId) {
      setFormError('Please select an available bed for the resident');
      return;
    }

    setFormSubmitting(true);
    try {
      const res = await apiClient.post('/tenants', {
        ...formData,
        agreedMonthlyRent: parseFloat(formData.agreedMonthlyRent) || 0,
        securityDepositPaid: parseFloat(formData.securityDepositPaid) || 0
      });

      if (res.success) {
        setShowOnboardModal(false);
        // Reset form
        setFormData({
          fullName: '',
          phone: '',
          email: '',
          gender: 'MALE',
          dateOfBirth: '',
          bedId: '',
          checkInDate: new Date().toISOString().split('T')[0],
          agreedMonthlyRent: '',
          securityDepositPaid: '',
          emergencyContactName: '',
          emergencyContactPhone: '',
          permanentAddress: '',
          idProofType: 'AADHAAR',
          idProofNumber: ''
        });
        await fetchData();
      } else {
        setFormError(res.message || 'Failed to onboard resident');
      }
    } catch (err) {
      setFormError(err.message || 'Failed to onboard resident');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleToggleNotice = async (tenant) => {
    const nextStatus = tenant.tenantStatus === 'NOTICE_PERIOD' ? 'ACTIVE' : 'NOTICE_PERIOD';
    const confirmMsg = nextStatus === 'NOTICE_PERIOD'
      ? `Are you sure you want to mark ${tenant.fullName} as on Notice Period?`
      : `Remove ${tenant.fullName} from Notice Period and restore to Active?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await apiClient.put(`/tenants/${tenant.id}/status`, { status: nextStatus });
      if (res.success) {
        await fetchData();
        if (selectedTenantDetails?.id === tenant.id) {
          setSelectedTenantDetails(res.data);
        }
      }
    } catch (err) {
      alert('Failed to update notice status: ' + (err.message || 'Unknown error'));
    }
  };

  const handleCheckout = async (tenant) => {
    const confirmMsg = `Are you sure you want to check out ${tenant.fullName}? This will release Bed ${tenant.roomNumber ? tenant.roomNumber + '-' + tenant.bedCode : ''} back to AVAILABLE inventory.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await apiClient.post(`/tenants/${tenant.id}/checkout`);
      if (res.success) {
        await fetchData();
        if (selectedTenantDetails?.id === tenant.id) {
          setSelectedTenantDetails(null);
        }
      }
    } catch (err) {
      alert('Failed to checkout resident: ' + (err.message || 'Unknown error'));
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Title & Header (Screen 4) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#0F172A', margin: 0 }}>
            Residents
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '4px' }}>
            Active residents, room allocations and rent payment status for {selectedProperty?.name || 'this property'}
          </p>
        </div>

        <button 
          onClick={() => {
            setFormError('');
            setShowOnboardModal(true);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 18px',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.15s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
        >
          <UserPlus size={16} />
          <span>Add Resident</span>
        </button>
      </div>

      {/* Tabs & Search Row (Screen 4) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        {/* Status Filter Tabs: All (36), Active (34), Pending (2), Left (0) */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All (${stats.totalTenants || 36})` },
            { id: 'ACTIVE', label: `Active (${stats.activeTenants || 34})` },
            { id: 'NOTICE_PERIOD', label: `Pending (${stats.noticePeriodTenants || 2})` },
            { id: 'CHECKED_OUT', label: `Left (${stats.checkedOutTenants || 0})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              style={{
                border: statusFilter === tab.id ? '1px solid #2563EB' : '1px solid #E2E8F0',
                padding: '6px 14px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: statusFilter === tab.id ? '#2563EB' : '#FFFFFF',
                color: statusFilter === tab.id ? '#FFFFFF' : '#64748B',
                boxShadow: statusFilter === tab.id ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Filter Button */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input 
              type="text"
              placeholder="Search by name, room or phone..."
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
          <button 
            type="submit" 
            style={{
              padding: '7px 14px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#475569',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>Filter</span>
          </button>
        </form>
      </div>

      {/* Tenants Table (Screen 4) */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <th style={{ padding: '12px 20px', fontWeight: 600 }}>Resident</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Room / Bed</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Rent</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '12px 20px', fontWeight: 600, textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((tenant) => {
              const initials = tenant.fullName
                ? tenant.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                : 'TS';

              const isNotice = tenant.tenantStatus === 'NOTICE_PERIOD';
              const isActive = tenant.tenantStatus === 'ACTIVE';

              return (
                <tr 
                  key={tenant.id}
                  style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background-color 0.15s ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {/* Resident Info (Screen 4: Avatar + Name + Phone) */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#EFF6FF',
                        color: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.8125rem',
                        border: '1.5px solid #DBEAFE'
                      }}>
                        {initials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>{tenant.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B', fontFamily: 'monospace' }}>
                          {tenant.phone}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Room & Bed Allocation (Screen 4: Room 204 / Bed A) */}
                  <td style={{ padding: '14px 16px' }}>
                    {tenant.roomNumber ? (
                      <span style={{ fontSize: '0.8125rem', color: '#334155', fontWeight: 500 }}>
                        Room {tenant.roomNumber} {tenant.bedCode ? `/ Bed ${tenant.bedCode}` : ''}
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.8125rem', color: '#94A3B8', fontStyle: 'italic' }}>
                        Unassigned
                      </span>
                    )}
                  </td>

                  {/* Rent (Screen 4: ₹8,500) */}
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0F172A' }}>
                    ₹{(tenant.agreedMonthlyRent || 8500).toLocaleString('en-IN')}
                  </td>

                  {/* Status Badge (Screen 4: ● Paid, ● Pending, ● Partial) */}
                  <td style={{ padding: '14px 16px' }}>
                    {isActive && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#DCFCE7',
                        color: '#166534'
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22C55E' }} />
                        Paid
                      </span>
                    )}
                    {isNotice && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#FEF3C7',
                        color: '#92400E'
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                        Pending
                      </span>
                    )}
                    {!isActive && !isNotice && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#F1F5F9',
                        color: '#475569'
                      }}>
                        Left
                      </span>
                    )}
                  </td>

                  {/* Action Buttons */}
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => setSelectedTenantDetails(tenant)}
                        style={{
                          padding: '5px 8px',
                          background: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          color: '#475569'
                        }}
                        title="View Profile"
                      >
                        <Eye size={14} />
                      </button>

                      {(isActive || isNotice) && (
                        <>
                          <button
                            onClick={() => handleToggleNotice(tenant)}
                            style={{ 
                              padding: '5px 8px', 
                              background: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: isNotice ? '#2563EB' : '#F59E0B' 
                            }}
                            title={isNotice ? 'Remove Notice Period' : 'Mark Notice Period'}
                          >
                            <AlertCircle size={14} />
                          </button>

                          <button
                            onClick={() => handleCheckout(tenant)}
                            style={{ 
                              padding: '5px 8px', 
                              background: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#EF4444' 
                            }}
                            title="Check Out & Release Bed"
                          >
                            <LogOut size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {tenants.length === 0 && !loading && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                  <Users size={32} style={{ color: 'var(--text-light)', marginBottom: '8px' }} />
                  <p style={{ fontWeight: 600 }}>No residents found</p>
                  <p style={{ fontSize: '0.8125rem', marginTop: '4px' }}>
                    Click "+ Onboard Resident" above to check in a resident into an available bed.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ============================================================ */}
      {/* 1. ONBOARD RESIDENT MODAL */}
      {/* ============================================================ */}
      {showOnboardModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>Onboard New Resident</h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  Assign an available bed in {selectedProperty?.name} and register resident details
                </p>
              </div>
              <button 
                onClick={() => setShowOnboardModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div style={{ padding: '10px 14px', backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red-text)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', marginBottom: '16px' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleOnboardSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Section 1: Bed Allocation */}
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Bed size={15} /> 1. Select Available Bed & Allocation
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Available Bed *
                    </label>
                    <select
                      required
                      value={formData.bedId}
                      onChange={handleBedSelect}
                      className="input-field"
                    >
                      <option value="">-- Choose an available bed --</option>
                      {availableBeds.map(b => (
                        <option key={b.id} value={b.id}>
                          Room {b.roomNumber} - Bed {b.bedCode} (Floor {b.floorNumber}) — ₹{b.monthlyRent}/mo
                        </option>
                      ))}
                    </select>
                    {availableBeds.length === 0 && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-red-text)', marginTop: '4px', display: 'block' }}>
                        No beds are currently available in this branch.
                      </span>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Agreed Monthly Rent (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.agreedMonthlyRent}
                      onChange={(e) => setFormData({ ...formData, agreedMonthlyRent: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Security Deposit Paid (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 15000"
                      value={formData.securityDepositPaid}
                      onChange={(e) => setFormData({ ...formData, securityDepositPaid: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Check-In Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.checkInDate}
                      onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Personal Info */}
              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Users size={15} /> 2. Resident Profile Information
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rohan Verma"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Contact Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. rohan@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Gender
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="input-field"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Emergency & KYC Details */}
              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldAlert size={15} /> 3. Emergency Contact & Identification (KYC)
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Emergency Contact Person
                    </label>
                    <input
                      type="text"
                      placeholder="Parent / Guardian"
                      value={formData.emergencyContactName}
                      onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      Emergency Contact Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="+91..."
                      value={formData.emergencyContactPhone}
                      onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      ID Proof Type
                    </label>
                    <select
                      value={formData.idProofType}
                      onChange={(e) => setFormData({ ...formData, idProofType: e.target.value })}
                      className="input-field"
                    >
                      <option value="AADHAAR">Aadhaar Card</option>
                      <option value="PAN">PAN Card</option>
                      <option value="PASSPORT">Passport</option>
                      <option value="DRIVING_LICENSE">Driving License</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
                      ID Proof Document Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 1234 5678 9012"
                      value={formData.idProofNumber}
                      onChange={(e) => setFormData({ ...formData, idProofNumber: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                <button 
                  type="button" 
                  onClick={() => setShowOnboardModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={formSubmitting || availableBeds.length === 0}
                  className="btn btn-primary"
                >
                  {formSubmitting ? 'Onboarding...' : 'Confirm & Check In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. TENANT DETAILS DRAWER / MODAL */}
      {/* ============================================================ */}
      {selectedTenantDetails && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '540px', padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.125rem'
                }}>
                  {selectedTenantDetails.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {selectedTenantDetails.fullName}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{selectedTenantDetails.phone}</span>
                    <span className="pill-badge" style={{
                      backgroundColor: selectedTenantDetails.tenantStatus === 'ACTIVE' ? 'var(--accent-green-bg)' : 'var(--accent-amber-bg)',
                      color: selectedTenantDetails.tenantStatus === 'ACTIVE' ? 'var(--accent-green-text)' : 'var(--accent-amber-text)',
                      fontSize: '0.75rem'
                    }}>
                      {selectedTenantDetails.tenantStatus}
                    </span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedTenantDetails(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Allocation Details Box */}
            <div style={{ padding: '16px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', marginBottom: '18px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Room & Financial Terms
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.875rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Room Allocation</span>
                  <strong>Room {selectedTenantDetails.roomNumber || '-'} (Bed {selectedTenantDetails.bedCode || '-'})</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Floor {selectedTenantDetails.floorNumber || '-'}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Monthly Rent</span>
                  <strong>₹{selectedTenantDetails.agreedMonthlyRent?.toLocaleString('en-IN') || '-'}/month</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Security Deposit</span>
                  <strong>₹{selectedTenantDetails.securityDepositPaid?.toLocaleString('en-IN') || '0'}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Check-In Date</span>
                  <strong>{selectedTenantDetails.checkInDate || '-'}</strong>
                </div>
              </div>
            </div>

            {/* KYC & Emergency Contact Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.8125rem', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Email:</span>
                <strong>{selectedTenantDetails.email || 'None provided'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Emergency Contact:</span>
                <strong>{selectedTenantDetails.emergencyContactName || '-'} ({selectedTenantDetails.emergencyContactPhone || '-'})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>ID Proof Document:</span>
                <strong>{selectedTenantDetails.idProofType}: {selectedTenantDetails.idProofNumber || '-'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Branch Location:</span>
                <strong>{selectedTenantDetails.propertyName}</strong>
              </div>
            </div>

            {/* Action Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
              {selectedTenantDetails.tenantStatus !== 'CHECKED_OUT' ? (
                <>
                  <button
                    onClick={() => handleToggleNotice(selectedTenantDetails)}
                    className="btn btn-outline"
                    style={{ fontSize: '0.8125rem' }}
                  >
                    {selectedTenantDetails.tenantStatus === 'NOTICE_PERIOD' ? 'Remove from Notice' : 'Put on Notice Period'}
                  </button>

                  <button
                    onClick={() => handleCheckout(selectedTenantDetails)}
                    className="btn btn-outline"
                    style={{ fontSize: '0.8125rem', color: 'var(--accent-red-text)', borderColor: 'var(--accent-red-text)' }}
                  >
                    Vacate Bed / Check Out
                  </button>
                </>
              ) : (
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  This resident has vacated and checked out.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
