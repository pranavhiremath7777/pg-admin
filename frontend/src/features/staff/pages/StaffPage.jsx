import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  ShieldCheck, 
  Wrench, 
  Sparkles, 
  MoreVertical, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  X,
  User,
  RefreshCw,
  Trash2,
  DollarSign
} from 'lucide-react';
import { useProperty } from '../../../context/PropertyContext';
import apiClient from '../../../api/client';

export default function StaffPage() {
  const { selectedProperty } = useProperty();
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionMenuOpenId, setActionMenuOpenId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Default dataset matching Screen 8 as baseline
  const defaultStaff = [
    { id: '1', name: 'Ramesh', role: 'Maintenance', phone: '9876543210', status: 'Available', avatarColor: '#3B82F6' },
    { id: '2', name: 'Sita', role: 'Housekeeping', phone: '9876543211', status: 'Working', avatarColor: '#10B981' },
    { id: '3', name: 'Mahesh', role: 'Security', phone: '9876543212', status: 'On Duty', avatarColor: '#F59E0B' },
    { id: '4', name: 'Priya', role: 'Housekeeping', phone: '9876543213', status: 'Available', avatarColor: '#8B5CF6' },
    { id: '5', name: 'Karan', role: 'Maintenance', phone: '9876543214', status: 'Leave', avatarColor: '#EF4444' },
    { id: '6', name: 'Sunil', role: 'Cook / Mess', phone: '9876543215', status: 'Working', avatarColor: '#EC4899' }
  ];

  const [staffList, setStaffList] = useState(defaultStaff);
  const [stats, setStats] = useState({
    total: 6,
    maintenance: 2,
    housekeeping: 2,
    security: 1,
    cookMess: 1,
    other: 0,
    available: 2,
    working: 2,
    onDuty: 1,
    onLeave: 1
  });

  const [formData, setFormData] = useState({
    name: '',
    role: 'Maintenance',
    phone: '',
    status: 'Available',
    salary: '',
    emergencyContact: ''
  });

  const fetchStaffData = useCallback(async () => {
    if (!selectedProperty?.id) return;
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        apiClient.get('/staff', { 
          params: { 
            propertyId: selectedProperty.id,
            role: activeTab !== 'ALL' && activeTab !== 'Other' ? activeTab : undefined,
            search: searchQuery.trim() || undefined
          } 
        }),
        apiClient.get('/staff/stats', { params: { propertyId: selectedProperty.id } })
      ]);

      if (listRes.success && Array.isArray(listRes.data) && listRes.data.length > 0) {
        setStaffList(listRes.data);
      }
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.warn('Using local staff fallback:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedProperty?.id, activeTab, searchQuery]);

  useEffect(() => {
    fetchStaffData();
  }, [fetchStaffData]);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];
      const chosenColor = colors[Math.floor(Math.random() * colors.length)];
      
      const payload = {
        propertyId: selectedProperty?.id,
        name: formData.name.trim(),
        role: formData.role,
        phone: formData.phone.trim(),
        status: formData.status,
        avatarColor: chosenColor,
        salary: formData.salary ? parseFloat(formData.salary) : null,
        emergencyContact: formData.emergencyContact ? formData.emergencyContact.trim() : null
      };

      const res = await apiClient.post('/staff', payload);
      if (res.success && res.data) {
        setStaffList(prev => [res.data, ...prev]);
      } else {
        // Local optimistic fallback
        const newStaff = {
          id: String(Date.now()),
          ...payload
        };
        setStaffList(prev => [newStaff, ...prev]);
      }

      setFormData({ name: '', role: 'Maintenance', phone: '', status: 'Available', salary: '', emergencyContact: '' });
      setShowAddModal(false);
      fetchStaffData();
    } catch (err) {
      // Local optimistic fallback
      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];
      const newStaff = {
        id: String(Date.now()),
        name: formData.name.trim(),
        role: formData.role,
        phone: formData.phone.trim(),
        status: formData.status,
        avatarColor: colors[Math.floor(Math.random() * colors.length)]
      };
      setStaffList(prev => [newStaff, ...prev]);
      setShowAddModal(false);
      setFormData({ name: '', role: 'Maintenance', phone: '', status: 'Available', salary: '', emergencyContact: '' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    // Optimistic UI update
    setStaffList(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
    setActionMenuOpenId(null);

    try {
      await apiClient.patch(`/staff/${id}/status`, { status: newStatus });
      fetchStaffData();
    } catch (err) {
      console.warn('Status change local only:', err);
    }
  };

  const handleDeleteStaff = async (id) => {
    // Optimistic UI update
    setStaffList(prev => prev.filter(s => s.id !== id));
    setActionMenuOpenId(null);

    try {
      await apiClient.delete(`/staff/${id}`);
      fetchStaffData();
    } catch (err) {
      console.warn('Delete local only:', err);
    }
  };

  // Tab counts
  const counts = {
    ALL: stats.total || staffList.length,
    Maintenance: stats.maintenance || staffList.filter(s => s.role === 'Maintenance').length,
    Housekeeping: stats.housekeeping || staffList.filter(s => s.role === 'Housekeeping').length,
    Security: stats.security || staffList.filter(s => s.role === 'Security').length,
    Other: (stats.other || 0) + (stats.cookMess || 0) || staffList.filter(s => !['Maintenance', 'Housekeeping', 'Security'].includes(s.role)).length
  };

  // Filtered List
  const filteredList = staffList.filter(s => {
    const matchesTab = activeTab === 'ALL' ? true : (
      activeTab === 'Other' 
        ? !['Maintenance', 'Housekeeping', 'Security'].includes(s.role) 
        : s.role === activeTab
    );
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.phone.includes(searchQuery);
    return matchesTab && matchesSearch;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Available':
        return { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' };
      case 'Working':
        return { bg: '#EFF6FF', text: '#1E40AF', dot: '#3B82F6' };
      case 'On Duty':
        return { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' };
      case 'Leave':
        return { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' };
      default:
        return { bg: '#F1F5F9', text: '#475569', dot: '#94A3B8' };
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header Row (Screen 8) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
            Staff
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '4px' }}>
            Manage housekeeping, security, and maintenance personnel for {selectedProperty?.name || 'Koramangala Main Branch'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={() => fetchStaffData()} 
            className="btn btn-outline"
            title="Refresh Staff Roster"
            style={{ padding: '8px 12px' }}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
          </button>

          <button
            onClick={() => {
              setFormData({ name: '', role: 'Maintenance', phone: '', status: 'Available', salary: '', emergencyContact: '' });
              setErrorMsg('');
              setShowAddModal(true);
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
            <span>Add Staff</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Cards Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '14px'
      }}>
        <div style={{ backgroundColor: '#FFFFFF', padding: '14px 18px', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Total Staff</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>{counts.ALL}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', padding: '14px 18px', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wrench size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Maintenance</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>{counts.Maintenance}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', padding: '14px 18px', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Housekeeping</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>{counts.Housekeeping}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', padding: '14px 18px', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#F5F3FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Security Personnel</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>{counts.Security}</div>
          </div>
        </div>
      </div>

      {/* Tabs & Search Bar (Screen 8) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { key: 'ALL', label: `All (${counts.ALL})` },
            { key: 'Maintenance', label: `Maintenance (${counts.Maintenance})` },
            { key: 'Housekeeping', label: `Housekeeping (${counts.Housekeeping})` },
            { key: 'Security', label: `Security (${counts.Security})` },
            { key: 'Other', label: `Other (${counts.Other})` }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: activeTab === tab.key ? '#2563EB' : '#FFFFFF',
                color: activeTab === tab.key ? '#FFFFFF' : '#64748B',
                boxShadow: activeTab === tab.key ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                border: activeTab === tab.key ? '1px solid #2563EB' : '1px solid #E2E8F0',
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
            placeholder="Search staff by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '7px 10px 7px 32px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              color: '#0F172A',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Staff Directory Table (Screen 8) */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Name</th>
              <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Role</th>
              <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Phone</th>
              <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
                  No staff members match the current filter or search criteria.
                </td>
              </tr>
            ) : (
              filteredList.map((staff, idx) => {
                const statusStyle = getStatusStyle(staff.status);
                const color = staff.avatarColor || '#3B82F6';
                return (
                  <tr
                    key={staff.id}
                    style={{
                      borderBottom: idx < filteredList.length - 1 ? '1px solid #F1F5F9' : 'none',
                      transition: 'background-color 0.1s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                  >
                    {/* Name with Avatar */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: `${color}18`,
                          color: color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.875rem'
                        }}>
                          {staff.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>
                            {staff.name}
                          </div>
                          {staff.emergencyContact && (
                            <div style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>
                              Emerg: {staff.emergencyContact}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td style={{ padding: '14px 20px', fontSize: '0.8125rem', color: '#475569' }}>
                      <span style={{ fontWeight: 500 }}>{staff.role}</span>
                    </td>

                    {/* Phone */}
                    <td style={{ padding: '14px 20px', fontSize: '0.8125rem', color: '#475569', fontFamily: 'monospace' }}>
                      {staff.phone}
                    </td>

                    {/* Status Pill */}
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: statusStyle.bg,
                        color: statusStyle.text
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: statusStyle.dot }} />
                        {staff.status}
                      </span>
                    </td>

                    {/* Action Menu */}
                    <td style={{ padding: '14px 20px', textAlign: 'center', position: 'relative' }}>
                      <button
                        onClick={() => setActionMenuOpenId(actionMenuOpenId === staff.id ? null : staff.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '6px',
                          color: '#94A3B8'
                        }}
                        title="Actions"
                      >
                        <MoreVertical size={16} />
                      </button>

                      {actionMenuOpenId === staff.id && (
                        <div style={{
                          position: 'absolute',
                          right: '20px',
                          top: '40px',
                          width: '160px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '8px',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                          padding: '4px',
                          zIndex: 20,
                          textAlign: 'left'
                        }}>
                          <div style={{ padding: '4px 8px', fontSize: '0.6875rem', fontWeight: 600, color: '#94A3B8' }}>
                            Set Status:
                          </div>
                          {['Available', 'Working', 'On Duty', 'Leave'].map(st => (
                            <button
                              key={st}
                              onClick={() => handleStatusChange(staff.id, st)}
                              style={{
                                width: '100%',
                                padding: '6px 8px',
                                border: 'none',
                                borderRadius: '4px',
                                background: staff.status === st ? '#F1F5F9' : 'none',
                                fontSize: '0.75rem',
                                color: staff.status === st ? '#2563EB' : '#334155',
                                fontWeight: staff.status === st ? 600 : 400,
                                cursor: 'pointer',
                                textAlign: 'left'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
                              onMouseLeave={(e) => {
                                if (staff.status !== st) e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              {st}
                            </button>
                          ))}
                          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px 0' }} />
                          <button
                            onClick={() => handleDeleteStaff(staff.id)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              border: 'none',
                              borderRadius: '4px',
                              background: 'none',
                              fontSize: '0.75rem',
                              color: '#EF4444',
                              cursor: 'pointer',
                              textAlign: 'left',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FEF2F2'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <Trash2 size={13} />
                            <span>Remove Staff</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Add Staff */}
      {showAddModal && (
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
          padding: '20px',
          zIndex: 100
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Add Staff Member
              </h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                <X size={20} />
              </button>
            </div>

            {errorMsg && (
              <div style={{ backgroundColor: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: '8px', fontSize: '0.8125rem', marginBottom: '16px' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAddStaff} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Department / Role *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem' }}
                  >
                    <option value="Maintenance">Maintenance</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="Security">Security</option>
                    <option value="Cook / Mess">Cook / Mess</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Initial Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem' }}
                  >
                    <option value="Available">Available</option>
                    <option value="Working">Working</option>
                    <option value="On Duty">On Duty</option>
                    <option value="Leave">Leave</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Phone Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Monthly Salary (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 18000"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 9876500000"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '9px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ padding: '9px 20px', backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  {submitting ? 'Adding...' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
