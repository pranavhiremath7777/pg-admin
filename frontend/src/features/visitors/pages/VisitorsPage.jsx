import React, { useState, useEffect } from 'react';
import {
  Shield,
  UserCheck,
  UserX,
  Search,
  Plus,
  RefreshCw,
  Clock,
  QrCode,
  Phone,
  Home,
  CheckCircle2,
  AlertCircle,
  X,
  Printer,
  Calendar,
  LogOut,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import api from '../../../api/client';
import { useProperty } from '../../../context/PropertyContext';

const PURPOSE_PRESETS = [
  'Friend / Personal Guest',
  'Parents / Family Visit',
  'Food / Package Delivery',
  'Study & Project Work',
  'Maintenance / Service Tech',
  'Other'
];

export default function VisitorsPage() {
  const { selectedProperty } = useProperty();

  const [visitors, setVisitors] = useState([]);
  const [stats, setStats] = useState({ currentlyInside: 0, todayTotal: 0, checkedOutToday: 0 });
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, CHECKED_IN, CHECKED_OUT

  // Modals
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [viewPassModalData, setViewPassModalData] = useState(null);

  // Form State
  const [checkInForm, setCheckInForm] = useState({
    tenantId: '',
    visitorName: '',
    visitorPhone: '',
    purpose: 'Friend / Personal Guest',
    customPurpose: ''
  });

  const showToast = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async () => {
    if (!selectedProperty) return;
    setLoading(true);
    try {
      const [visRes, statsRes, tenantsRes] = await Promise.all([
        api.get(`/visitors?propertyId=${selectedProperty.id}${statusFilter !== 'ALL' ? `&status=${statusFilter}` : ''}${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''}`),
        api.get(`/visitors/stats?propertyId=${selectedProperty.id}`),
        api.get(`/tenants?propertyId=${selectedProperty.id}`)
      ]);

      const vList = visRes?.data?.data !== undefined ? visRes.data.data : (visRes?.data || visRes);
      if (Array.isArray(vList)) {
        setVisitors(vList);
      }

      const st = statsRes?.data?.data !== undefined ? statsRes.data.data : (statsRes?.data || statsRes);
      if (st && typeof st === 'object') {
        setStats(st);
      }

      const rawTenants = tenantsRes?.data?.data !== undefined ? tenantsRes.data.data : (tenantsRes?.data || tenantsRes);
      if (Array.isArray(rawTenants)) {
        const active = rawTenants.filter(t => t.tenantStatus === 'ACTIVE');
        setTenants(active);
        if (active.length > 0 && !checkInForm.tenantId) {
          setCheckInForm(prev => ({ ...prev, tenantId: active[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load visitor data', err);
      showToast('Could not load visitor logs', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProperty, statusFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedProperty) {
        loadData();
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle Check-In
  const handleCheckInSubmit = async (e) => {
    e.preventDefault();
    if (!checkInForm.tenantId) {
      showToast('Please select the resident being visited', true);
      return;
    }
    if (!checkInForm.visitorName.trim()) {
      showToast('Please enter the visitor name', true);
      return;
    }
    if (!checkInForm.visitorPhone.trim()) {
      showToast('Please enter visitor phone number', true);
      return;
    }

    const finalPurpose = checkInForm.purpose === 'Other' && checkInForm.customPurpose.trim() 
      ? checkInForm.customPurpose.trim() 
      : checkInForm.purpose;

    setActionLoading(true);
    try {
      const res = await api.post('/visitors/check-in', {
        propertyId: selectedProperty.id,
        tenantId: checkInForm.tenantId,
        visitorName: checkInForm.visitorName.trim(),
        visitorPhone: checkInForm.visitorPhone.trim(),
        purpose: finalPurpose
      });

      const passData = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
      showToast(`Gate Pass ${passData?.passNumber || ''} issued for ${passData?.visitorName || 'visitor'}!`);
      setCheckInModalOpen(false);
      // Reset form
      setCheckInForm(prev => ({
        ...prev,
        visitorName: '',
        visitorPhone: '',
        purpose: 'Friend / Personal Guest',
        customPurpose: ''
      }));
      // Automatically show the digital pass
      if (passData) {
        setViewPassModalData(passData);
      }
      loadData();
    } catch (err) {
      console.error('Failed to check in visitor', err);
      showToast(err.response?.data?.message || 'Check-in failed', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Check-Out
  const handleCheckOut = async (visitorId, visitorName) => {
    setActionLoading(true);
    try {
      await api.patch(`/visitors/${visitorId}/check-out`);
      showToast(`${visitorName} has been checked out successfully!`);
      loadData();
    } catch (err) {
      console.error('Failed to check out visitor', err);
      showToast('Check-out failed', true);
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return '--';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDate = (isoString) => {
    if (!isoString) return '--';
    const date = new Date(isoString);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDuration = (mins) => {
    if (!mins && mins !== 0) return '--';
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hours}h ${remMins}m`;
  };

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          padding: '12px 20px',
          borderRadius: '8px',
          backgroundColor: toastMessage.isError ? '#ef4444' : '#10b981',
          color: '#ffffff',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 600,
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {toastMessage.isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          {toastMessage.text}
        </div>
      )}

      {/* Page Header */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Gate & Visitor Management
            </h1>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '20px',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              color: '#059669',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 8px #10b981'
              }} />
              Security Gate Active
            </span>
          </div>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Digital visitor check-in, real-time campus headcounts, resident authorizations, and audit passes.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={loadData}
            disabled={loading}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            onClick={() => setCheckInModalOpen(true)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontWeight: 600 }}
          >
            <Plus size={18} />
            New Gate Check-In
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px',
        marginBottom: '28px'
      }}>
        {/* Card 1: Currently Inside */}
        <div className="card" style={{
          padding: '20px 24px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Currently Inside PG
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: '#10b981' }}>
                {stats.currentlyInside}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                visitors on premises
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: '#059669' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
              Live gate badge pass active
            </div>
          </div>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#10b981'
          }}>
            <Shield size={26} />
          </div>
        </div>

        {/* Card 2: Today's Total Check-Ins */}
        <div className="card" style={{
          padding: '20px 24px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Today's Total Entries
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats.todayTotal}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                passes issued today
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: 'var(--primary)' }}>
              <UserCheck size={14} />
              Verified & logged
            </div>
          </div>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)'
          }}>
            <UserCheck size={26} />
          </div>
        </div>

        {/* Card 3: Checked Out Today */}
        <div className="card" style={{
          padding: '20px 24px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Checked Out Today
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: '#6366f1' }}>
                {stats.checkedOutToday}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                exits logged
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: '#64748b' }}>
              <LogOut size={14} />
              Gate clearances recorded
            </div>
          </div>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#6366f1'
          }}>
            <LogOut size={26} />
          </div>
        </div>

        {/* Card 4: Security Policy */}
        <div className="card" style={{
          padding: '20px 24px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Campus Security
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>
                10:00 PM Curfew
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <Clock size={14} />
              All visitors must exit by curfew
            </div>
          </div>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f59e0b'
          }}>
            <Clock size={26} />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="card" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden'
      }}>
        {/* Table Filter & Search Controls */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          {/* Status Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => setStatusFilter('ALL')}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === 'ALL' ? 'var(--primary)' : 'var(--bg-app)',
                color: statusFilter === 'ALL' ? '#ffffff' : 'var(--text-muted)',
                transition: 'all 0.2s'
              }}
            >
              All Passes ({visitors.length})
            </button>
            <button
              onClick={() => setStatusFilter('CHECKED_IN')}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === 'CHECKED_IN' ? '#10b981' : 'var(--bg-app)',
                color: statusFilter === 'CHECKED_IN' ? '#ffffff' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: statusFilter === 'CHECKED_IN' ? '#ffffff' : '#10b981' }} />
              Currently Inside ({stats.currentlyInside})
            </button>
            <button
              onClick={() => setStatusFilter('CHECKED_OUT')}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === 'CHECKED_OUT' ? 'var(--text-muted)' : 'var(--bg-app)',
                color: statusFilter === 'CHECKED_OUT' ? '#ffffff' : 'var(--text-muted)',
                transition: 'all 0.2s'
              }}
            >
              Checked Out
            </button>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              placeholder="Search visitor, phone, pass..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', width: '100%', fontSize: '0.875rem' }}
            />
          </div>
        </div>

        {/* Visitors Log Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{
                backgroundColor: 'rgba(0, 0, 0, 0.02)',
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                <th style={{ padding: '14px 20px', fontWeight: 700 }}>Pass ID & Visitor</th>
                <th style={{ padding: '14px 20px', fontWeight: 700 }}>Host Resident</th>
                <th style={{ padding: '14px 20px', fontWeight: 700 }}>Purpose</th>
                <th style={{ padding: '14px 20px', fontWeight: 700 }}>Check-In Time</th>
                <th style={{ padding: '14px 20px', fontWeight: 700 }}>Dwell Duration</th>
                <th style={{ padding: '14px 20px', fontWeight: 700 }}>Status</th>
                <th style={{ padding: '14px 20px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && visitors.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 12px' }} />
                    <p style={{ margin: 0, fontWeight: 500 }}>Loading gate logs...</p>
                  </td>
                </tr>
              ) : visitors.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 14px'
                    }}>
                      <Shield size={28} />
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      No Visitor Passes Found
                    </h3>
                    <p style={{ margin: '0 0 16px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      {searchQuery ? 'No visitors match your search criteria.' : 'No visitors have checked in under this filter yet.'}
                    </p>
                    <button
                      onClick={() => setCheckInModalOpen(true)}
                      className="btn btn-primary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Plus size={16} />
                      Issue Gate Check-In
                    </button>
                  </td>
                </tr>
              ) : (
                visitors.map((v) => {
                  const isInside = v.status === 'CHECKED_IN';
                  return (
                    <tr
                      key={v.id}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        transition: 'background-color 0.15s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.015)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      {/* Pass ID & Visitor */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            backgroundColor: isInside ? 'rgba(16, 185, 129, 0.12)' : 'rgba(100, 116, 139, 0.12)',
                            color: isInside ? '#059669' : '#475569',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.875rem'
                          }}>
                            {v.visitorName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-main)' }}>
                                {v.visitorName}
                              </span>
                              <button
                                onClick={() => setViewPassModalData(v)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  color: 'var(--primary)',
                                  display: 'flex',
                                  alignItems: 'center'
                                }}
                                title="View Digital Pass Badge"
                              >
                                <QrCode size={15} />
                              </button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                              <span style={{
                                fontFamily: 'monospace',
                                fontSize: '0.75rem',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                backgroundColor: 'var(--bg-app)',
                                color: 'var(--text-muted)',
                                border: '1px solid var(--border-subtle)'
                              }}>
                                {v.passNumber}
                              </span>
                              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Phone size={12} />
                                {v.visitorPhone}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Host Resident */}
                      <td style={{ padding: '16px 20px' }}>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-main)' }}>
                            {v.tenantName || 'Resident'}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: 'var(--primary)',
                              backgroundColor: 'rgba(99, 102, 241, 0.08)',
                              padding: '2px 8px',
                              borderRadius: '4px'
                            }}>
                              Room {v.hostRoomNumber || '--'} · Bed {v.hostBedCode || '--'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Purpose */}
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          fontSize: '0.8125rem',
                          color: 'var(--text-main)',
                          backgroundColor: 'var(--bg-app)',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-subtle)',
                          display: 'inline-block'
                        }}>
                          {v.purpose || 'Visit'}
                        </span>
                      </td>

                      {/* Check-In Time */}
                      <td style={{ padding: '16px 20px' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-main)' }}>
                            {formatTime(v.checkInTime)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {formatDate(v.checkInTime)}
                          </div>
                        </div>
                      </td>

                      {/* Duration */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={14} style={{ color: v.durationMinutes > 180 ? '#f59e0b' : 'var(--text-muted)' }} />
                          <span style={{
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: v.durationMinutes > 180 ? '#d97706' : 'var(--text-main)'
                          }}>
                            {formatDuration(v.durationMinutes)}
                          </span>
                          {isInside && (
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontStyle: 'italic' }}>
                              (live)
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '16px 20px' }}>
                        {isInside ? (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            backgroundColor: 'rgba(16, 185, 129, 0.12)',
                            color: '#059669',
                            fontWeight: 700,
                            fontSize: '0.75rem'
                          }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                            Inside PG
                          </span>
                        ) : (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            backgroundColor: 'rgba(100, 116, 139, 0.1)',
                            color: '#64748b',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}>
                            <CheckCircle2 size={12} />
                            Checked Out
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                          {isInside ? (
                            <button
                              onClick={() => handleCheckOut(v.id, v.visitorName)}
                              disabled={actionLoading}
                              className="btn btn-secondary"
                              style={{
                                fontSize: '0.8125rem',
                                padding: '6px 12px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#dc2626',
                                borderColor: 'rgba(239, 68, 68, 0.3)'
                              }}
                            >
                              <LogOut size={14} />
                              Check Out
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Exited at {formatTime(v.checkOutTime)}
                            </span>
                          )}

                          <button
                            onClick={() => setViewPassModalData(v)}
                            className="btn btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
                            title="Digital Pass"
                          >
                            <QrCode size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Issue Gate Check-In Pass */}
      {checkInModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '18px 24px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(99, 102, 241, 0.12)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Shield size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Gate Check-In / Issue Pass
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {selectedProperty?.name || 'Main Property'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setCheckInModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCheckInSubmit} style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Host Resident */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Select Host Resident <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    className="input"
                    value={checkInForm.tenantId}
                    onChange={(e) => setCheckInForm({ ...checkInForm, tenantId: e.target.value })}
                    required
                    style={{ width: '100%' }}
                  >
                    <option value="">-- Choose Resident --</option>
                    {tenants.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.fullName} (Room {t.roomNumber || 'TBD'} - Bed {t.bedCode || 'TBD'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Visitor Name & Mobile */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Visitor Full Name <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Ramesh Kumar"
                      value={checkInForm.visitorName}
                      onChange={(e) => setCheckInForm({ ...checkInForm, visitorName: e.target.value })}
                      required
                      style={{ width: '100%' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Visitor Mobile Phone <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="tel"
                      className="input"
                      placeholder="e.g. 9876543210"
                      value={checkInForm.visitorPhone}
                      onChange={(e) => setCheckInForm({ ...checkInForm, visitorPhone: e.target.value })}
                      required
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                {/* Purpose of Visit */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '8px' }}>
                    Purpose of Visit
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                    {PURPOSE_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        onClick={() => setCheckInForm({ ...checkInForm, purpose: preset })}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: checkInForm.purpose === preset ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                          backgroundColor: checkInForm.purpose === preset ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-app)',
                          color: checkInForm.purpose === preset ? 'var(--primary)' : 'var(--text-muted)',
                          transition: 'all 0.15s'
                        }}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  {checkInForm.purpose === 'Other' && (
                    <input
                      type="text"
                      className="input"
                      placeholder="Specify custom reason / agency..."
                      value={checkInForm.customPurpose}
                      onChange={(e) => setCheckInForm({ ...checkInForm, customPurpose: e.target.value })}
                      style={{ width: '100%', marginTop: '6px' }}
                    />
                  )}
                </div>

                {/* Gate Security Notice */}
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(245, 158, 11, 0.08)',
                  border: '1px solid rgba(245, 158, 11, 0.2)',
                  fontSize: '0.75rem',
                  color: '#92400e',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#d97706' }} />
                  <div>
                    <strong>Campus Guidelines:</strong> Digital pass will be registered with entry timestamp. Visitors must be checked out at the security desk before leaving.
                  </div>
                </div>
              </div>

              {/* Modal Buttons */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '12px',
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid var(--border-subtle)'
              }}>
                <button
                  type="button"
                  onClick={() => setCheckInModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={actionLoading}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
                >
                  {actionLoading ? <RefreshCw size={16} className="animate-spin" /> : <Shield size={16} />}
                  Issue Gate Pass & Check In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Digital Visitor Pass Slip */}
      {viewPassModalData && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            maxWidth: '440px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden'
          }}>
            {/* Pass Header */}
            <div style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
              padding: '24px',
              color: '#ffffff',
              position: 'relative',
              textAlign: 'center'
            }}>
              <button
                onClick={() => setViewPassModalData(null)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={16} />
              </button>

              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <Shield size={28} />
              </div>
              <h2 style={{ margin: '0 0 4px', fontSize: '1.25rem', fontWeight: 800 }}>
                STAYHUB VISITOR PASS
              </h2>
              <div style={{
                display: 'inline-block',
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                letterSpacing: '0.1em',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                padding: '4px 12px',
                borderRadius: '6px',
                marginTop: '4px'
              }}>
                {viewPassModalData.passNumber}
              </div>
            </div>

            {/* Pass Body */}
            <div style={{ padding: '24px' }}>
              {/* QR Mockup & Status */}
              <div style={{
                textAlign: 'center',
                padding: '16px',
                backgroundColor: 'var(--bg-app)',
                borderRadius: '12px',
                border: '1px dashed var(--border-subtle)',
                marginBottom: '20px'
              }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '14px',
                  backgroundColor: '#ffffff',
                  borderRadius: '10px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                  marginBottom: '10px'
                }}>
                  <QrCode size={110} style={{ color: '#1e293b' }} />
                </div>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: viewPassModalData.status === 'CHECKED_IN' ? '#059669' : '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}>
                  {viewPassModalData.status === 'CHECKED_IN' ? (
                    <>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                      ACTIVE ENTRY PASS · CAMPUS AUTHORIZED
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} />
                      CHECKED OUT · PASS EXPIRED
                    </>
                  )}
                </div>
              </div>

              {/* Pass Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '0.8125rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginBottom: '2px' }}>
                    Visitor Name
                  </span>
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.9375rem' }}>
                    {viewPassModalData.visitorName}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginBottom: '2px' }}>
                    Contact Phone
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {viewPassModalData.visitorPhone}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginBottom: '2px' }}>
                    Host Resident
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {viewPassModalData.tenantName || 'Resident'}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginBottom: '2px' }}>
                    Host Location
                  </span>
                  <strong style={{ color: 'var(--primary)' }}>
                    Room {viewPassModalData.hostRoomNumber || '--'} · Bed {viewPassModalData.hostBedCode || '--'}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginBottom: '2px' }}>
                    Check-In Time
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {formatTime(viewPassModalData.checkInTime)}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginBottom: '2px' }}>
                    Purpose
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {viewPassModalData.purpose}
                  </strong>
                </div>
              </div>

              {/* Bottom Actions */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid var(--border-subtle)'
              }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem' }}
                >
                  <Printer size={15} />
                  Print Pass
                </button>

                {viewPassModalData.status === 'CHECKED_IN' ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleCheckOut(viewPassModalData.id, viewPassModalData.visitorName);
                      setViewPassModalData(null);
                    }}
                    className="btn btn-primary"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.8125rem',
                      backgroundColor: '#dc2626'
                    }}
                  >
                    <LogOut size={15} />
                    Check Out Now
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setViewPassModalData(null)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.8125rem' }}
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
