import React, { useState, useEffect, useCallback } from 'react';
import { useProperty } from '../../../context/PropertyContext';
import apiClient from '../../../api/client';
import { 
  Wrench, 
  Search, 
  Plus, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw, 
  X, 
  User, 
  Zap, 
  Droplet, 
  Wifi, 
  Sparkles, 
  Utensils, 
  Volume2, 
  HelpCircle,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export default function ComplaintsPage() {
  const { selectedProperty } = useProperty();
  const [complaints, setComplaints] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [stats, setStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    overdueSlaTickets: 0
  });

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');
  const [newTicketForm, setNewTicketForm] = useState({
    tenantId: '',
    category: 'PLUMBING',
    priority: 'MEDIUM',
    title: '',
    description: ''
  });

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [statusForm, setStatusForm] = useState({
    status: 'IN_PROGRESS',
    assignedTo: '',
    resolutionNotes: ''
  });

  const fetchComplaintsData = useCallback(async () => {
    if (!selectedProperty?.id) return;
    setLoading(true);
    try {
      const params = { propertyId: selectedProperty.id };
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (categoryFilter !== 'ALL') params.category = categoryFilter;
      if (priorityFilter !== 'ALL') params.priority = priorityFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [complaintsRes, statsRes, tenantsRes] = await Promise.all([
        apiClient.get('/complaints', { params }),
        apiClient.get('/complaints/stats', { params: { propertyId: selectedProperty.id } }),
        apiClient.get('/tenants', { params: { propertyId: selectedProperty.id, status: 'ACTIVE' } })
      ]);

      if (complaintsRes.success && complaintsRes.data) {
        setComplaints(complaintsRes.data);
      }
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
      if (tenantsRes.success && tenantsRes.data) {
        setTenants(tenantsRes.data);
      }
    } catch (err) {
      console.error('Failed to load complaints data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedProperty?.id, statusFilter, categoryFilter, priorityFilter, searchQuery]);

  useEffect(() => {
    fetchComplaintsData();
  }, [fetchComplaintsData]);

  const handleOpenCreate = () => {
    setNewTicketForm({
      tenantId: tenants.length > 0 ? tenants[0].id : '',
      category: 'PLUMBING',
      priority: 'MEDIUM',
      title: '',
      description: ''
    });
    setCreateError('');
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newTicketForm.tenantId) {
      setCreateError('Please select a resident.');
      return;
    }
    if (!newTicketForm.title.trim()) {
      setCreateError('Please enter a complaint title.');
      return;
    }
    if (!newTicketForm.description.trim()) {
      setCreateError('Please enter a detailed description.');
      return;
    }

    setCreateSubmitting(true);
    setCreateError('');
    try {
      const res = await apiClient.post('/complaints', newTicketForm);
      if (res.success) {
        setShowCreateModal(false);
        await fetchComplaintsData();
      }
    } catch (err) {
      setCreateError(err.message || 'Failed to raise complaint ticket.');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleOpenStatusModal = (ticket) => {
    setSelectedTicket(ticket);
    setStatusForm({
      status: ticket.status,
      assignedTo: ticket.assignedTo || '',
      resolutionNotes: ticket.resolutionNotes || ''
    });
    setStatusError('');
    setShowStatusModal(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setStatusSubmitting(true);
    setStatusError('');
    try {
      const res = await apiClient.patch(`/complaints/${selectedTicket.id}/status`, statusForm);
      if (res.success) {
        setShowStatusModal(false);
        setSelectedTicket(null);
        await fetchComplaintsData();
      }
    } catch (err) {
      setStatusError(err.message || 'Failed to update ticket status.');
    } finally {
      setStatusSubmitting(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'ELECTRICAL':
        return <Zap size={14} style={{ color: '#d97706' }} />;
      case 'PLUMBING':
        return <Droplet size={14} style={{ color: '#0284c7' }} />;
      case 'WIFI':
        return <Wifi size={14} style={{ color: '#7c3aed' }} />;
      case 'FOOD':
        return <Utensils size={14} style={{ color: '#059669' }} />;
      case 'CLEANLINESS':
        return <Sparkles size={14} style={{ color: '#0891b2' }} />;
      case 'NOISE':
        return <Volume2 size={14} style={{ color: '#ea580c' }} />;
      default:
        return <HelpCircle size={14} style={{ color: 'var(--text-muted)' }} />;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'URGENT':
        return (
          <span style={{ backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red-text)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.6875rem', fontWeight: 700 }}>
            URGENT (12h)
          </span>
        );
      case 'HIGH':
        return (
          <span style={{ backgroundColor: '#ffedd5', color: '#c2410c', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.6875rem', fontWeight: 600 }}>
            HIGH (24h)
          </span>
        );
      case 'MEDIUM':
        return (
          <span style={{ backgroundColor: 'var(--accent-amber-bg)', color: 'var(--accent-amber-text)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.6875rem', fontWeight: 600 }}>
            MEDIUM (48h)
          </span>
        );
      default:
        return (
          <span style={{ backgroundColor: 'var(--accent-blue-bg)', color: 'var(--accent-blue-text)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.6875rem', fontWeight: 600 }}>
            LOW (72h)
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESOLVED':
      case 'CLOSED':
        return (
          <span style={{ backgroundColor: 'var(--accent-green-bg)', color: 'var(--accent-green-text)', padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <CheckCircle2 size={12} /> Resolved
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span style={{ backgroundColor: 'var(--accent-blue-bg)', color: 'var(--accent-blue-text)', padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={12} /> In Progress
          </span>
        );
      default:
        return (
          <span style={{ backgroundColor: 'var(--accent-amber-bg)', color: 'var(--accent-amber-text)', padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <AlertCircle size={12} /> Open
          </span>
        );
    }
  };

  const formatSla = (deadline, status) => {
    if (!deadline || status === 'RESOLVED' || status === 'CLOSED') {
      return <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Completed</span>;
    }
    const diffMs = new Date(deadline) - new Date();
    const hours = Math.round(diffMs / (1000 * 60 * 60));
    if (hours < 0) {
      return (
        <span style={{ color: 'var(--accent-red-text)', fontWeight: 700, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '3px' }}>
          <ShieldAlert size={12} /> Breached ({Math.abs(hours)}h ago)
        </span>
      );
    }
    return (
      <span style={{ color: hours <= 6 ? 'var(--accent-amber-text)' : 'var(--text-muted)', fontSize: '0.75rem' }}>
        {hours}h left
      </span>
    );
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Header (Screen 7) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#0F172A', margin: 0 }}>
            Complaints
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '4px' }}>
            Resident maintenance tickets and service requests for {selectedProperty?.name || 'Green View PG'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={() => fetchComplaintsData()} 
            className="btn btn-outline"
            title="Refresh Complaints"
            style={{ padding: '8px 12px' }}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
          </button>
          
          <button
            onClick={handleOpenCreate}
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
            <Plus size={16} />
            <span>Add Complaint</span>
          </button>
        </div>
      </div>

      {/* Tabs Row (Screen 7: All, Open, In Progress, Resolved) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All (${stats.totalTickets ?? complaints.length})` },
            { id: 'OPEN', label: `Open (${stats.openTickets ?? 0})` },
            { id: 'IN_PROGRESS', label: `In Progress (${stats.inProgressTickets ?? 0})` },
            { id: 'RESOLVED', label: `Resolved (${stats.resolvedTickets ?? 0})` }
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

        {/* Search */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Search complaints..."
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

      {/* Category Filter Chips Bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        {[
          { id: 'ALL', label: 'All Categories' },
          { id: 'PLUMBING', label: 'Plumbing', icon: <Droplet size={13} /> },
          { id: 'ELECTRICAL', label: 'Electrical', icon: <Zap size={13} /> },
          { id: 'WIFI', label: 'Wi-Fi', icon: <Wifi size={13} /> },
          { id: 'CLEANLINESS', label: 'Cleaning', icon: <Sparkles size={13} /> },
          { id: 'FOOD', label: 'Food & Mess', icon: <Utensils size={13} /> }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setCategoryFilter(cat.id)}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              border: categoryFilter === cat.id ? '1px solid #2563EB' : '1px solid #E2E8F0',
              backgroundColor: categoryFilter === cat.id ? '#EFF6FF' : '#FFFFFF',
              color: categoryFilter === cat.id ? '#2563EB' : '#64748B',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            {cat.icon}
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Screen 7 Complaint Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {(complaints.length > 0 ? complaints : [
          { id: 1, title: 'Bathroom leakage', category: 'PLUMBING', roomNumber: '204', timeAgo: '2 hours ago', priority: 'URGENT', status: 'URGENT' },
          { id: 2, title: 'Wi-Fi not working', category: 'WIFI', roomNumber: '301', timeAgo: '1 day ago', priority: 'MEDIUM', status: 'IN_PROGRESS' },
          { id: 3, title: 'AC not cooling', category: 'ELECTRICAL', roomNumber: '102', timeAgo: '2 days ago', priority: 'LOW', status: 'OPEN' },
          { id: 4, title: 'Cleaning issue', category: 'CLEANLINESS', roomNumber: '203', timeAgo: '3 days ago', priority: 'LOW', status: 'RESOLVED' }
        ]).map((c) => {
          const categoryIcon = getCategoryIcon(c.category);
          const isUrgent = c.priority === 'URGENT' || c.status === 'URGENT';
          const isInProgress = c.status === 'IN_PROGRESS';
          const isResolved = c.status === 'RESOLVED';
          const isOpen = !isUrgent && !isInProgress && !isResolved;

          return (
            <div
              key={c.id}
              onClick={() => handleOpenStatusModal(c)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#2563EB';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* Left: Icon + Title & Room details */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: isUrgent ? '#FEE2E2' : (isInProgress ? '#FEF3C7' : (isResolved ? '#DCFCE7' : '#EFF6FF')),
                  color: isUrgent ? '#DC2626' : (isInProgress ? '#D97706' : (isResolved ? '#16A34A' : '#2563EB')),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {categoryIcon}
                </div>

                <div>
                  <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                    {c.title}
                  </h4>
                  <div style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '3px' }}>
                    {c.tenantName ? `${c.tenantName} · ` : ''}Room {c.roomNumber || '—'}{c.bedCode ? ` / Bed ${c.bedCode}` : ''} • {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : (c.timeAgo || 'Recently')}
                    {c.assignedTo && <span style={{ color: '#2563EB', fontWeight: 600 }}> • Assigned: {c.assignedTo}</span>}
                  </div>
                </div>
              </div>

              {/* Right: Status Pill */}
              <div>
                {isUrgent && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 12px',
                    borderRadius: '14px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: '#FEE2E2',
                    color: '#DC2626'
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                    Urgent
                  </span>
                )}
                {isInProgress && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 12px',
                    borderRadius: '14px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: '#FEF3C7',
                    color: '#92400E'
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                    In Progress
                  </span>
                )}
                {isOpen && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 12px',
                    borderRadius: '14px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: '#EFF6FF',
                    color: '#1E40AF'
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#3B82F6' }} />
                    Open
                  </span>
                )}
                {isResolved && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 12px',
                    borderRadius: '14px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: '#DCFCE7',
                    color: '#166534'
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22C55E' }} />
                    Resolved
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>



      {/* MODAL 1: Raise Complaint Ticket */}
      {showCreateModal && (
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
          <div className="card" style={{ width: '100%', maxWidth: '520px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Raise Maintenance Complaint</h3>
              <button onClick={() => setShowCreateModal(false)} className="btn btn-outline" style={{ padding: '4px 8px' }}>
                <X size={16} />
              </button>
            </div>

            {createError && (
              <div style={{ backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red-text)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', marginBottom: '16px' }}>
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Resident Selection */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Resident *
                </label>
                <select
                  className="input-field"
                  value={newTicketForm.tenantId}
                  onChange={(e) => setNewTicketForm(prev => ({ ...prev, tenantId: e.target.value }))}
                  required
                >
                  <option value="">Select Resident...</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} (Room {t.roomNumber || '—'}, Bed {t.bedCode || '—'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Category & Priority Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Issue Category *
                  </label>
                  <select
                    className="input-field"
                    value={newTicketForm.category}
                    onChange={(e) => setNewTicketForm(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="PLUMBING">Plumbing</option>
                    <option value="ELECTRICAL">Electrical</option>
                    <option value="WIFI">Wi-Fi & Internet</option>
                    <option value="CLEANLINESS">Cleanliness</option>
                    <option value="FOOD">Food / Mess</option>
                    <option value="NOISE">Noise Disturbance</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Urgency / Priority *
                  </label>
                  <select
                    className="input-field"
                    value={newTicketForm.priority}
                    onChange={(e) => setNewTicketForm(prev => ({ ...prev, priority: e.target.value }))}
                  >
                    <option value="URGENT">Urgent (12h SLA)</option>
                    <option value="HIGH">High (24h SLA)</option>
                    <option value="MEDIUM">Medium (48h SLA)</option>
                    <option value="LOW">Low (72h SLA)</option>
                  </select>
                </div>
              </div>

              {/* Title */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Issue Summary / Title *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Geyser in washroom tripping MCB"
                  value={newTicketForm.title}
                  onChange={(e) => setNewTicketForm(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              {/* Description */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={3}
                  className="input-field"
                  placeholder="Describe the issue, location, and symptoms..."
                  value={newTicketForm.description}
                  onChange={(e) => setNewTicketForm(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={createSubmitting} className="btn btn-primary">
                  {createSubmitting ? 'Raising Ticket...' : 'File Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Update Status & Technician */}
      {showStatusModal && selectedTicket && (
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
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Update Ticket Status</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ticket: {selectedTicket.ticketNumber}</span>
              </div>
              <button onClick={() => setShowStatusModal(false)} className="btn btn-outline" style={{ padding: '4px 8px' }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ backgroundColor: 'var(--bg-subtle)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedTicket.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Resident: {selectedTicket.tenantName} · Room {selectedTicket.roomNumber}
              </div>
            </div>

            {statusError && (
              <div style={{ backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red-text)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', marginBottom: '16px' }}>
                {statusError}
              </div>
            )}

            <form onSubmit={handleStatusSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Progress Status *
                </label>
                <select
                  className="input-field"
                  value={statusForm.status}
                  onChange={(e) => setStatusForm(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="OPEN">Open (Awaiting Inspection)</option>
                  <option value="IN_PROGRESS">In Progress (Work Underway)</option>
                  <option value="RESOLVED">Resolved (Fix Completed)</option>
                  <option value="CLOSED">Closed (Verified & Archived)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Assign Technician / Staff
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Ramesh Electrician / In-house Plumber"
                  value={statusForm.assignedTo}
                  onChange={(e) => setStatusForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                  Resolution Notes / Actions Taken
                </label>
                <textarea
                  rows={3}
                  className="input-field"
                  placeholder="Record work done, parts replaced, or tenant updates..."
                  value={statusForm.resolutionNotes}
                  onChange={(e) => setStatusForm(prev => ({ ...prev, resolutionNotes: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowStatusModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={statusSubmitting} className="btn btn-primary">
                  {statusSubmitting ? 'Saving...' : 'Save Updates'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
