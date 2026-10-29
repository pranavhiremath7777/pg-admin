import React, { useState, useEffect } from 'react';
import {
  Bell,
  Pin,
  PinOff,
  AlertTriangle,
  Wrench,
  Sparkles,
  ShieldAlert,
  Info,
  Calendar,
  Clock,
  Search,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Radio,
  Share2,
  Users,
  Eye,
  Megaphone
} from 'lucide-react';
import api from '../../../api/client';
import { useProperty } from '../../../context/PropertyContext';
import { useAuth } from '../../../context/AuthContext';

const CATEGORY_META = {
  GENERAL: { label: 'General Announcement', icon: Bell, color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.25)' },
  MAINTENANCE: { label: 'Maintenance & Utilities', icon: Wrench, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.25)' },
  EMERGENCY: { label: 'Urgent / Emergency', icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)' },
  EVENT: { label: 'Community & Events', icon: Sparkles, color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)', border: 'rgba(139, 92, 246, 0.25)' },
  RULE_UPDATE: { label: 'Campus Guidelines', icon: ShieldAlert, color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.25)' }
};

const PRIORITY_BADGES = {
  NORMAL: { label: 'Normal', color: '#64748b', bg: 'rgba(100, 116, 139, 0.1)' },
  HIGH: { label: 'High Priority', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  URGENT: { label: 'Critical Alert', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' }
};

export default function NoticesPage() {
  const { selectedProperty } = useProperty();
  const { user } = useAuth();

  const [notices, setNotices] = useState([]);
  const [stats, setStats] = useState({ totalNotices: 0, pinnedNotices: 0, urgentNotices: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [pinnedOnly, setPinnedOnly] = useState(false);

  // Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'GENERAL',
    priority: 'NORMAL',
    pinned: false,
    authorName: 'Property Management',
    expiresDays: '7'
  });

  const showToast = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async () => {
    if (!selectedProperty) return;
    setLoading(true);
    try {
      const url = `/notices?propertyId=${selectedProperty.id}` +
        (categoryFilter !== 'ALL' ? `&category=${categoryFilter}` : '') +
        (priorityFilter !== 'ALL' ? `&priority=${priorityFilter}` : '') +
        (pinnedOnly ? `&pinnedOnly=true` : '') +
        (searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : '');

      const [noticesRes, statsRes] = await Promise.all([
        api.get(url),
        api.get(`/notices/stats?propertyId=${selectedProperty.id}`)
      ]);

      const nList = noticesRes?.data?.data !== undefined ? noticesRes.data.data : (noticesRes?.data || noticesRes);
      if (Array.isArray(nList)) {
        setNotices(nList);
      }
      const st = statsRes?.data?.data !== undefined ? statsRes.data.data : (statsRes?.data || statsRes);
      if (st && typeof st === 'object') {
        setStats(st);
      }
    } catch (err) {
      console.error('Failed to load notices', err);
      showToast('Could not load notice board data', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProperty, categoryFilter, priorityFilter, pinnedOnly]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedProperty) {
        loadData();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle Create Notice
  const handleCreateNotice = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Please enter an announcement title', true);
      return;
    }
    if (!formData.content.trim()) {
      showToast('Please provide the announcement details', true);
      return;
    }

    setActionLoading(true);
    try {
      let expiresAt = null;
      if (formData.expiresDays && Number(formData.expiresDays) > 0) {
        const d = new Date();
        d.setDate(d.getDate() + Number(formData.expiresDays));
        expiresAt = d.toISOString();
      }

      await api.post('/notices', {
        propertyId: selectedProperty.id,
        title: formData.title.trim(),
        content: formData.content.trim(),
        category: formData.category,
        priority: formData.priority,
        pinned: formData.pinned,
        authorName: formData.authorName || user?.fullName || 'Property Management',
        expiresAt: expiresAt
      });

      showToast('Announcement published successfully!');
      setCreateModalOpen(false);
      setFormData({
        title: '',
        content: '',
        category: 'GENERAL',
        priority: 'NORMAL',
        pinned: false,
        authorName: 'Property Management',
        expiresDays: '7'
      });
      loadData();
    } catch (err) {
      console.error('Failed to publish notice', err);
      showToast('Could not publish announcement', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Pin
  const handleTogglePin = async (noticeId, currentPinned) => {
    setActionLoading(true);
    try {
      await api.patch(`/notices/${noticeId}/pin`);
      showToast(currentPinned ? 'Notice unpinned from top' : 'Notice pinned to top of board');
      loadData();
    } catch (err) {
      console.error('Failed to toggle pin', err);
      showToast('Could not update pin status', true);
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Notice
  const handleDeleteNotice = async (noticeId, title) => {
    if (!window.confirm(`Are you sure you want to retract and delete "${title}"?`)) return;

    setActionLoading(true);
    try {
      await api.delete(`/notices/${noticeId}`);
      showToast('Announcement retracted successfully');
      loadData();
    } catch (err) {
      console.error('Failed to delete notice', err);
      showToast('Could not delete notice', true);
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '--';
    const d = new Date(isoString);
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatRelativeTime = (isoString) => {
    if (!isoString) return '';
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const pinnedNotices = notices.filter(n => n.pinned);
  const regularNotices = notices.filter(n => !n.pinned);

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
              Notice Board & Broadcast
            </h1>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '20px',
              backgroundColor: 'rgba(99, 102, 241, 0.12)',
              color: 'var(--primary)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <Radio size={13} className="animate-pulse" />
              Live Campus Broadcast
            </span>
          </div>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Publish official property advisories, maintenance alerts, festive gatherings, and urgent campus communications.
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
            onClick={() => setCreateModalOpen(true)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontWeight: 600 }}
          >
            <Plus size={18} />
            Post Announcement
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px',
        marginBottom: '28px'
      }}>
        {/* Card 1: Active Notices */}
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
              Active Announcements
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {stats.totalNotices}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                broadcasts published
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: 'var(--primary)' }}>
              <Megaphone size={13} />
              Live on Resident Feed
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
            <Bell size={26} />
          </div>
        </div>

        {/* Card 2: Pinned Highlights */}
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
              Pinned Highlights
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: '#f59e0b' }}>
                {stats.pinnedNotices}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                pinned to top
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: '#d97706' }}>
              <Pin size={13} />
              Immediate visibility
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
            <Pin size={26} />
          </div>
        </div>

        {/* Card 3: Urgent / High Priority */}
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
              Critical / Urgent Alerts
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: '#ef4444' }}>
                {stats.urgentNotices}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                priority notices
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: '#dc2626' }}>
              <AlertTriangle size={13} />
              Power & security updates
            </div>
          </div>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ef4444'
          }}>
            <AlertTriangle size={26} />
          </div>
        </div>

        {/* Card 4: Broadcast Delivery Reach */}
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
              Campus Delivery Reach
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>
                100% Reach
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <Users size={13} />
              Auto-synced to all resident portals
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
            <Users size={26} />
          </div>
        </div>
      </div>

      {/* Control Bar: Categories & Filters */}
      <div className="card" style={{
        padding: '16px 20px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Category Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setCategoryFilter('ALL')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: categoryFilter === 'ALL' ? 'var(--primary)' : 'var(--bg-app)',
              color: categoryFilter === 'ALL' ? '#ffffff' : 'var(--text-muted)',
              transition: 'all 0.15s'
            }}
          >
            All Notices
          </button>

          {Object.entries(CATEGORY_META).map(([key, meta]) => {
            const Icon = meta.icon;
            const isSelected = categoryFilter === key;
            return (
              <button
                key={key}
                onClick={() => setCategoryFilter(key)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: isSelected ? `1px solid ${meta.color}` : '1px solid var(--border-subtle)',
                  backgroundColor: isSelected ? meta.bg : 'var(--bg-app)',
                  color: isSelected ? meta.color : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s'
                }}
              >
                <Icon size={14} />
                {meta.label}
              </button>
            );
          })}
        </div>

        {/* Search & Pinned Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={pinnedOnly}
              onChange={(e) => setPinnedOnly(e.target.checked)}
              style={{ accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            Pinned Only
          </label>

          <div style={{ position: 'relative', width: '260px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', width: '100%', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </div>

      {/* Section 1: Pinned Announcements (If Any) */}
      {pinnedNotices.length > 0 && !pinnedOnly && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Pin size={18} style={{ color: '#f59e0b', transform: 'rotate(45deg)' }} />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
              Pinned High-Priority Advisories ({pinnedNotices.length})
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '20px' }}>
            {pinnedNotices.map((n) => {
              const meta = CATEGORY_META[n.category] || CATEGORY_META.GENERAL;
              const priorityInfo = PRIORITY_BADGES[n.priority] || PRIORITY_BADGES.NORMAL;
              const Icon = meta.icon;

              return (
                <div
                  key={n.id}
                  className="card"
                  style={{
                    padding: '24px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-surface)',
                    border: `1.5px solid ${n.priority === 'URGENT' ? 'rgba(239, 68, 68, 0.4)' : meta.border}`,
                    boxShadow: n.priority === 'URGENT' ? '0 10px 25px -5px rgba(239, 68, 68, 0.1)' : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}
                >
                  {/* Card Header */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          backgroundColor: meta.bg,
                          color: meta.color,
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          <Icon size={13} />
                          {meta.label}
                        </span>

                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          backgroundColor: priorityInfo.bg,
                          color: priorityInfo.color,
                          fontSize: '0.6875rem',
                          fontWeight: 700
                        }}>
                          {priorityInfo.label}
                        </span>
                      </div>

                      {/* Pin & Delete Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => handleTogglePin(n.id, n.pinned)}
                          disabled={actionLoading}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#f59e0b',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                          title="Unpin Notice"
                        >
                          <PinOff size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteNotice(n.id, n.title)}
                          disabled={actionLoading}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-muted)',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                          title="Delete Notice"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 10px', lineHeight: 1.4 }}>
                      {n.title}
                    </h3>

                    <p style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-main)',
                      lineHeight: 1.6,
                      margin: '0 0 18px',
                      whiteSpace: 'pre-line'
                    }}>
                      {n.content}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '14px',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)'
                  }}>
                    <span style={{ fontWeight: 600 }}>
                      By {n.authorName}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={12} />
                      <span>{formatRelativeTime(n.createdAt)} ({formatDate(n.createdAt)})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 2: All Announcements Feed */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
            {pinnedOnly ? 'Pinned Announcements' : 'Campus Bulletin Feed'} ({regularNotices.length})
          </h2>
        </div>

        {loading && notices.length === 0 ? (
          <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <RefreshCw size={32} className="animate-spin" style={{ margin: '0 auto 12px' }} />
            <p style={{ margin: 0, fontWeight: 500 }}>Loading campus notice board...</p>
          </div>
        ) : regularNotices.length === 0 && (!pinnedNotices.length || pinnedOnly) ? (
          <div className="card" style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'rgba(99, 102, 241, 0.1)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <Bell size={30} />
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-main)' }}>
              No Announcements Found
            </h3>
            <p style={{ margin: '0 0 18px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {searchQuery ? 'No notices matched your search criteria.' : 'No notices have been published in this category yet.'}
            </p>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              Post Announcement
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
            {regularNotices.map((n) => {
              const meta = CATEGORY_META[n.category] || CATEGORY_META.GENERAL;
              const priorityInfo = PRIORITY_BADGES[n.priority] || PRIORITY_BADGES.NORMAL;
              const Icon = meta.icon;

              return (
                <div
                  key={n.id}
                  className="card"
                  style={{
                    padding: '22px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'transform 0.15s, box-shadow 0.15s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px -4px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Top Category & Controls */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          backgroundColor: meta.bg,
                          color: meta.color,
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          <Icon size={13} />
                          {meta.label}
                        </span>

                        {n.priority !== 'NORMAL' && (
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: priorityInfo.bg,
                            color: priorityInfo.color,
                            fontSize: '0.6875rem',
                            fontWeight: 700
                          }}>
                            {priorityInfo.label}
                          </span>
                        )}
                      </div>

                      {/* Pin & Delete Buttons */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => handleTogglePin(n.id, n.pinned)}
                          disabled={actionLoading}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-muted)',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                          title="Pin Notice to Top"
                        >
                          <Pin size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteNotice(n.id, n.title)}
                          disabled={actionLoading}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-muted)',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                          title="Delete Notice"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 10px', lineHeight: 1.4 }}>
                      {n.title}
                    </h3>

                    <p style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-muted)',
                      lineHeight: 1.6,
                      margin: '0 0 18px',
                      whiteSpace: 'pre-line'
                    }}>
                      {n.content}
                    </p>
                  </div>

                  {/* Card Bottom */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)'
                  }}>
                    <span>By {n.authorName}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={12} />
                      <span>{formatRelativeTime(n.createdAt)} ({formatDate(n.createdAt)})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Post New Announcement */}
      {createModalOpen && (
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
            maxWidth: '560px',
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
                  <Megaphone size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Post New Campus Announcement
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {selectedProperty?.name || 'All Residents'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateNotice} style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Title */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Announcement Headline <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. BESCOM Power Cut & Generator Timings"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    style={{ width: '100%' }}
                  />
                </div>

                {/* Category & Priority */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                      <option value="GENERAL">General Announcement</option>
                      <option value="MAINTENANCE">Maintenance & Utilities</option>
                      <option value="EMERGENCY">Urgent / Emergency Alert</option>
                      <option value="EVENT">Community & Events</option>
                      <option value="RULE_UPDATE">Campus Guidelines</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Priority Level:
                    </label>
                    <select
                      className="input"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      <option value="NORMAL">Normal</option>
                      <option value="HIGH">High Priority</option>
                      <option value="URGENT">Critical / Urgent Alert</option>
                    </select>
                  </div>
                </div>

                {/* Notice Details Content */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Announcement Details / Body <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <textarea
                    className="input"
                    rows={4}
                    placeholder="Provide full description, timings, affected floors, and guidelines for residents..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                    style={{ width: '100%', resize: 'vertical' }}
                  />
                </div>

                {/* Author & Expiry */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Published By:
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={formData.authorName}
                      onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                      placeholder="e.g. Property Management"
                      style={{ width: '100%' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Auto-Expire After:
                    </label>
                    <select
                      className="input"
                      value={formData.expiresDays}
                      onChange={(e) => setFormData({ ...formData, expiresDays: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      <option value="3">3 Days</option>
                      <option value="7">7 Days (1 Week)</option>
                      <option value="14">14 Days (2 Weeks)</option>
                      <option value="30">30 Days (1 Month)</option>
                      <option value="0">Never (Persistent)</option>
                    </select>
                  </div>
                </div>

                {/* Pinned Checkbox */}
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-app)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Pin size={18} style={{ color: '#f59e0b' }} />
                    <div>
                      <strong style={{ fontSize: '0.875rem', display: 'block', color: 'var(--text-main)' }}>
                        Pin to Top of Notice Board
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Keep notice highlighted at the very top for all residents.
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.pinned}
                    onChange={(e) => setFormData({ ...formData, pinned: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />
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
                  onClick={() => setCreateModalOpen(false)}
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
                  {actionLoading ? <RefreshCw size={16} className="animate-spin" /> : <Megaphone size={16} />}
                  Publish Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
