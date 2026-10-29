import React, { useState, useEffect } from 'react';
import { 
  Utensils, 
  Calendar, 
  Clock, 
  Users, 
  Sparkles, 
  UserX, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Coffee, 
  Sun, 
  Moon, 
  Cookie,
  RefreshCw,
  X,
  FileText
} from 'lucide-react';
import api from '../../../api/client';
import { useProperty } from '../../../context/PropertyContext';

const DAYS_OF_WEEK = [
  { key: 'MONDAY', label: 'Monday' },
  { key: 'TUESDAY', label: 'Tuesday' },
  { key: 'WEDNESDAY', label: 'Wednesday' },
  { key: 'THURSDAY', label: 'Thursday' },
  { key: 'FRIDAY', label: 'Friday' },
  { key: 'SATURDAY', label: 'Saturday' },
  { key: 'SUNDAY', label: 'Sunday' }
];

const MEAL_ICONS = {
  BREAKFAST: Coffee,
  LUNCH: Sun,
  SNACKS: Cookie,
  DINNER: Moon
};

const MEAL_COLORS = {
  BREAKFAST: { bg: 'rgba(245, 158, 11, 0.1)', text: '#d97706', border: 'rgba(245, 158, 11, 0.25)' },
  LUNCH: { bg: 'rgba(59, 130, 246, 0.1)', text: '#2563eb', border: 'rgba(59, 130, 246, 0.25)' },
  SNACKS: { bg: 'rgba(168, 85, 247, 0.1)', text: '#9333ea', border: 'rgba(168, 85, 247, 0.25)' },
  DINNER: { bg: 'rgba(99, 102, 241, 0.1)', text: '#4f46e5', border: 'rgba(99, 102, 241, 0.25)' }
};

export default function MessPlannerPage() {
  const { selectedProperty } = useProperty();

  // State
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedDayTab, setSelectedDayTab] = useState(() => {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return days[new Date().getDay()];
  });

  const [forecastData, setForecastData] = useState(null);
  const [weeklyMenu, setWeeklyMenu] = useState([]);
  const [activeTenants, setActiveTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Modals
  const [optOutModalOpen, setOptOutModalOpen] = useState(false);
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [expandedMealOptOuts, setExpandedMealOptOuts] = useState({});

  // Form states
  const [optOutForm, setOptOutForm] = useState({
    tenantId: '',
    mealDate: selectedDate,
    mealType: 'DINNER',
    reason: 'Dining outside with team'
  });

  const [menuForm, setMenuForm] = useState({
    dayOfWeek: selectedDayTab,
    mealType: 'LUNCH',
    title: '',
    itemsDescription: '',
    timings: '12:30 PM - 02:30 PM',
    cutoffTime: '08:30 AM',
    isSpecial: false
  });

  const showToast = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async () => {
    if (!selectedProperty) return;
    setLoading(true);
    try {
      const [forecastRes, menuRes, tenantsRes] = await Promise.all([
        api.get(`/mess/forecast?propertyId=${selectedProperty.id}&date=${selectedDate}`),
        api.get(`/mess/menu?propertyId=${selectedProperty.id}`),
        api.get(`/tenants?propertyId=${selectedProperty.id}`)
      ]);

      const forecast = forecastRes?.data?.data !== undefined ? forecastRes.data.data : (forecastRes?.data || forecastRes);
      if (forecast && typeof forecast === 'object') {
        setForecastData(forecast);
      }

      const menu = menuRes?.data?.data !== undefined ? menuRes.data.data : (menuRes?.data || menuRes);
      if (Array.isArray(menu)) {
        setWeeklyMenu(menu);
      }

      const rawTenants = tenantsRes?.data?.data !== undefined ? tenantsRes.data.data : (tenantsRes?.data || tenantsRes);
      if (Array.isArray(rawTenants)) {
        const active = rawTenants.filter(t => t.tenantStatus === 'ACTIVE');
        setActiveTenants(active);
        if (active.length > 0 && !optOutForm.tenantId) {
          setOptOutForm(prev => ({ ...prev, tenantId: active[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load mess data', err);
      showToast('Could not fetch mess & kitchen data', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProperty, selectedDate]);

  // Handle resident opt-out submission
  const handleRecordOptOut = async (e) => {
    e.preventDefault();
    if (!optOutForm.tenantId) {
      showToast('Please select a resident', true);
      return;
    }
    setActionLoading(true);
    try {
      await api.post('/mess/opt-out', {
        propertyId: selectedProperty.id,
        tenantId: optOutForm.tenantId,
        mealDate: optOutForm.mealDate,
        mealType: optOutForm.mealType,
        reason: optOutForm.reason
      });
      showToast('Meal opt-out recorded successfully! Kitchen headcount updated.');
      setOptOutModalOpen(false);
      loadData();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to record opt-out';
      showToast(errMsg, true);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle opt-out cancellation
  const handleCancelOptOut = async (optOutId) => {
    if (!window.confirm('Cancel this meal opt-out and restore resident diner headcount?')) return;
    try {
      await api.delete(`/api/v1/mess/opt-out/${optOutId}`);
      showToast('Opt-out cancelled. Headcount restored.');
      loadData();
    } catch (err) {
      showToast('Failed to cancel opt-out', true);
    }
  };

  // Handle menu item saving
  const handleSaveMenu = async (e) => {
    e.preventDefault();
    if (!menuForm.title.trim()) {
      showToast('Dish title is required', true);
      return;
    }
    setActionLoading(true);
    try {
      await api.post('/mess/menu', {
        propertyId: selectedProperty.id,
        dayOfWeek: menuForm.dayOfWeek,
        mealType: menuForm.mealType,
        title: menuForm.title,
        itemsDescription: menuForm.itemsDescription,
        timings: menuForm.timings,
        cutoffTime: menuForm.cutoffTime,
        isSpecial: menuForm.isSpecial
      });
      showToast('Menu item updated successfully!');
      setMenuModalOpen(false);
      loadData();
    } catch (err) {
      showToast('Failed to save menu dish', true);
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModalForMeal = (mealType) => {
    const existing = weeklyMenu.find(m => m.dayOfWeek === selectedDayTab && m.mealType === mealType);
    if (existing) {
      setMenuForm({
        dayOfWeek: selectedDayTab,
        mealType: existing.mealType,
        title: existing.title,
        itemsDescription: existing.itemsDescription || '',
        timings: existing.timings || '',
        cutoffTime: existing.cutoffTime || '',
        isSpecial: Boolean(existing.isSpecial)
      });
    } else {
      setMenuForm({
        dayOfWeek: selectedDayTab,
        mealType: mealType,
        title: '',
        itemsDescription: '',
        timings: mealType === 'BREAKFAST' ? '07:30 AM - 10:00 AM' : mealType === 'LUNCH' ? '12:30 PM - 02:30 PM' : mealType === 'SNACKS' ? '05:00 PM - 06:30 PM' : '08:00 PM - 10:15 PM',
        cutoffTime: mealType === 'BREAKFAST' ? '10:00 PM (Previous Night)' : mealType === 'LUNCH' ? '08:30 AM' : mealType === 'SNACKS' ? '03:00 PM' : '05:00 PM',
        isSpecial: false
      });
    }
    setMenuModalOpen(true);
  };

  const todayDayOfWeek = (() => {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return days[new Date().getDay()];
  })();

  const mealsList = ['BREAKFAST', 'LUNCH', 'SNACKS', 'DINNER'];

  // Headcount metrics
  const activeCount = forecastData?.activeResidentsCount || activeTenants.length || 0;
  const totalOptOutsToday = forecastData?.totalOptOutsToday || 0;
  const avgAttendance = activeCount > 0 
    ? Math.round(((activeCount * 4 - totalOptOutsToday) / (activeCount * 4)) * 100) 
    : 100;

  return (
    <div style={{ padding: '24px', maxWidth: '1440px', margin: '0 auto' }}>
      {/* Toast Notification */}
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

      {/* Header Section */}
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
            <Utensils style={{ color: 'var(--primary)' }} size={28} />
            Food & Mess Planning
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Weekly scheduled menus, resident meal opt-outs, and live kitchen preparation headcount
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Date Picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--bg-surface)', padding: '6px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Date:</span>
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'inherit',
                fontSize: '0.875rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>

          <button 
            onClick={() => setOptOutModalOpen(true)}
            className="btn btn-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}
          >
            <UserX size={16} />
            <span>Simulate Opt-Out</span>
          </button>

          <button 
            onClick={() => openEditModalForMeal('LUNCH')}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}
          >
            <Plus size={16} />
            <span>Add / Edit Dish</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {/* Active Residents */}
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Eligible Diners</span>
            <Users size={18} style={{ color: '#3b82f6' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{activeCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Active tenants registered
          </div>
        </div>

        {/* Breakfast Headcount */}
        {(() => {
          const bf = forecastData?.meals?.find(m => m.mealType === 'BREAKFAST');
          const expected = bf?.expectedHeadcount ?? activeCount;
          const opt = bf?.optOutCount ?? 0;
          return (
            <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Breakfast Diners</span>
                <Coffee size={18} style={{ color: '#f59e0b' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f59e0b' }}>
                {expected} <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {activeCount}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: opt > 0 ? '#dc2626' : 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>
                {opt > 0 ? `${opt} opted out` : '100% full turnout'}
              </div>
            </div>
          );
        })()}

        {/* Lunch Headcount */}
        {(() => {
          const ln = forecastData?.meals?.find(m => m.mealType === 'LUNCH');
          const expected = ln?.expectedHeadcount ?? activeCount;
          const opt = ln?.optOutCount ?? 0;
          return (
            <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #2563eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Lunch Diners</span>
                <Sun size={18} style={{ color: '#2563eb' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#2563eb' }}>
                {expected} <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {activeCount}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: opt > 0 ? '#dc2626' : 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>
                {opt > 0 ? `${opt} opted out` : '100% full turnout'}
              </div>
            </div>
          );
        })()}

        {/* Dinner Headcount */}
        {(() => {
          const dn = forecastData?.meals?.find(m => m.mealType === 'DINNER');
          const expected = dn?.expectedHeadcount ?? activeCount;
          const opt = dn?.optOutCount ?? 0;
          return (
            <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #4f46e5' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Dinner Diners</span>
                <Moon size={18} style={{ color: '#4f46e5' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#4f46e5' }}>
                {expected} <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {activeCount}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: opt > 0 ? '#dc2626' : 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>
                {opt > 0 ? `${opt} opted out` : '100% full turnout'}
              </div>
            </div>
          );
        })()}

        {/* Kitchen Wastage Prevention */}
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Turnout Ratio</span>
            <Sparkles size={18} style={{ color: '#10b981' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#10b981' }}>
            {avgAttendance}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalOptOutsToday} total portions saved today
          </div>
        </div>
      </div>

      {/* Day of Week Selector Bar */}
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
        padding: '6px',
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        marginBottom: '24px'
      }}>
        {DAYS_OF_WEEK.map((d) => {
          const isSelected = selectedDayTab === d.key;
          const isToday = todayDayOfWeek === d.key;
          return (
            <button
              key={d.key}
              onClick={() => setSelectedDayTab(d.key)}
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                color: isSelected ? 'var(--primary-text)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontWeight: isSelected ? 700 : 500,
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.15s'
              }}
            >
              <span>{d.label}</span>
              {isToday && (
                <span style={{
                  fontSize: '0.6875rem',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'var(--primary)',
                  color: isSelected ? '#ffffff' : 'var(--primary-text)',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}>
                  Today
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Meal Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {mealsList.map((mealType) => {
          const Icon = MEAL_ICONS[mealType] || Utensils;
          const theme = MEAL_COLORS[mealType];
          
          // Find matching menu from weeklyMenu for selectedDayTab
          const menuItem = weeklyMenu.find(m => m.dayOfWeek === selectedDayTab && m.mealType === mealType);
          // Find forecast data if selectedDayTab is the date's day
          const forecastMeal = forecastData?.meals?.find(m => m.mealType === mealType);

          const expectedDiners = forecastMeal?.expectedHeadcount ?? activeCount;
          const optOutCount = forecastMeal?.optOutCount ?? 0;
          const optOutList = forecastMeal?.optedOutResidents || [];
          const isExpanded = Boolean(expandedMealOptOuts[mealType]);

          return (
            <div 
              key={mealType} 
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                border: `1px solid var(--border-subtle)`,
                position: 'relative'
              }}
            >
              {/* Card Header */}
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                backgroundColor: theme.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--bg-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: theme.text,
                    border: `1px solid ${theme.border}`
                  }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: theme.text }}>
                      {mealType}
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <Clock size={12} />
                      <span>{menuItem?.timings || 'Daily Meal Timing'}</span>
                    </div>
                  </div>
                </div>

                {menuItem?.isSpecial && (
                  <div style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    backgroundColor: '#fef3c7',
                    color: '#b45309',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Sparkles size={12} /> Special
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Dish Title */}
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Scheduled Dishes
                  </div>
                  <div style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {menuItem?.title || 'No meal scheduled yet'}
                  </div>
                  {menuItem?.itemsDescription && (
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
                      {menuItem.itemsDescription}
                    </div>
                  )}
                </div>

                {/* Cutoff Pill */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  backgroundColor: 'var(--bg-app)',
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-muted)'
                }}>
                  <AlertCircle size={13} style={{ color: '#d97706' }} />
                  <span>Opt-Out Cutoff: <strong>{menuItem?.cutoffTime || 'Standard rules apply'}</strong></span>
                </div>

                {/* Headcount Forecast Bar */}
                <div style={{
                  backgroundColor: 'var(--bg-app)',
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '0.8125rem' }}>
                    <span style={{ fontWeight: 600 }}>Kitchen Preparation:</span>
                    <span style={{ fontWeight: 700, color: theme.text }}>
                      {expectedDiners} / {activeCount} Diners
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ height: '8px', backgroundColor: 'var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${activeCount > 0 ? (expectedDiners / activeCount) * 100 : 100}%`,
                      backgroundColor: theme.text,
                      borderRadius: '4px',
                      transition: 'width 0.3s'
                    }} />
                  </div>

                  {optOutCount > 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 600 }}>
                        {optOutCount} resident(s) opted out
                      </span>
                      <button
                        onClick={() => setExpandedMealOptOuts(prev => ({ ...prev, [mealType]: !prev[mealType] }))}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--primary)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px',
                          padding: 0
                        }}
                      >
                        {isExpanded ? 'Hide Details' : 'View Names'}
                        <ChevronRight size={13} style={{ transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                      </button>
                    </div>
                  )}

                  {/* Expanded Opt-Outs Drawer */}
                  {isExpanded && optOutList.length > 0 && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {optOutList.map((res) => (
                        <div key={res.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', backgroundColor: 'var(--bg-surface)', padding: '6px 8px', borderRadius: '4px' }}>
                          <div>
                            <div style={{ fontWeight: 600 }}>
                              {res.tenantName} {res.roomNumber && `(Rm ${res.roomNumber}-${res.bedCode || ''})`}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.6875rem' }}>
                              Reason: {res.reason}
                            </div>
                          </div>
                          <button
                            onClick={() => handleCancelOptOut(res.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              padding: '2px 4px'
                            }}
                            title="Cancel opt-out"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div style={{
                padding: '12px 20px',
                borderTop: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px'
              }}>
                <button
                  onClick={() => openEditModalForMeal(mealType)}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: '0.8125rem' }}
                >
                  Edit Menu Dish
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Record Opt-Out Simulation Modal */}
      {optOutModalOpen && (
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
                <UserX size={20} style={{ color: '#dc2626' }} />
                Simulate Resident Meal Opt-Out
              </h3>
              <button 
                onClick={() => setOptOutModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordOptOut} style={{ padding: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Select Resident */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Select Active Resident:
                  </label>
                  <select
                    className="input"
                    value={optOutForm.tenantId}
                    onChange={(e) => setOptOutForm({ ...optOutForm, tenantId: e.target.value })}
                    required
                    style={{ width: '100%' }}
                  >
                    <option value="">-- Choose Resident --</option>
                    {activeTenants.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.fullName} ({t.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date & Meal Type */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Meal Date:
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={optOutForm.mealDate}
                      onChange={(e) => setOptOutForm({ ...optOutForm, mealDate: e.target.value })}
                      required
                      style={{ width: '100%' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Meal Type:
                    </label>
                    <select
                      className="input"
                      value={optOutForm.mealType}
                      onChange={(e) => setOptOutForm({ ...optOutForm, mealType: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      <option value="BREAKFAST">Breakfast</option>
                      <option value="LUNCH">Lunch</option>
                      <option value="SNACKS">Evening Snacks</option>
                      <option value="DINNER">Dinner</option>
                    </select>
                  </div>
                </div>

                {/* Opt-out reason */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Reason for Skipping:
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Dinner with office team, Fasting, Traveling home"
                    value={optOutForm.reason}
                    onChange={(e) => setOptOutForm({ ...optOutForm, reason: e.target.value })}
                    required
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{
                  padding: '10px 12px',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <AlertCircle size={16} />
                  <span>Submitting immediately deducts 1 diner from the kitchen headcount forecast.</span>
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
                  onClick={() => setOptOutModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn btn-primary"
                  style={{ backgroundColor: '#dc2626', borderColor: '#dc2626' }}
                >
                  {actionLoading ? 'Recording...' : 'Confirm Meal Opt-Out'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Menu Item Modal */}
      {menuModalOpen && (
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
            maxWidth: '560px',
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
                <Utensils size={20} style={{ color: 'var(--primary)' }} />
                Edit Scheduled Menu Dish
              </h3>
              <button 
                onClick={() => setMenuModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveMenu} style={{ padding: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Day & Meal */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Day of Week:
                    </label>
                    <select
                      className="input"
                      value={menuForm.dayOfWeek}
                      onChange={(e) => setMenuForm({ ...menuForm, dayOfWeek: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      {DAYS_OF_WEEK.map(d => (
                        <option key={d.key} value={d.key}>{d.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Meal Type:
                    </label>
                    <select
                      className="input"
                      value={menuForm.mealType}
                      onChange={(e) => setMenuForm({ ...menuForm, mealType: e.target.value })}
                      style={{ width: '100%' }}
                    >
                      <option value="BREAKFAST">Breakfast</option>
                      <option value="LUNCH">Lunch</option>
                      <option value="SNACKS">Evening Snacks</option>
                      <option value="DINNER">Dinner</option>
                    </select>
                  </div>
                </div>

                {/* Dish Title */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Main Dish Name:
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Masala Dosa, Sambar & Chutney"
                    value={menuForm.title}
                    onChange={(e) => setMenuForm({ ...menuForm, title: e.target.value })}
                    required
                    style={{ width: '100%' }}
                  />
                </div>

                {/* Items Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                    Full Item Breakdown:
                  </label>
                  <textarea
                    className="input"
                    rows={3}
                    placeholder="List all side dishes, chutneys, beverages included..."
                    value={menuForm.itemsDescription}
                    onChange={(e) => setMenuForm({ ...menuForm, itemsDescription: e.target.value })}
                    style={{ width: '100%', resize: 'vertical' }}
                  />
                </div>

                {/* Timings & Cutoff */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Serving Timings:
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. 07:30 AM - 10:00 AM"
                      value={menuForm.timings}
                      onChange={(e) => setMenuForm({ ...menuForm, timings: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                      Opt-Out Cutoff Time:
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. 10:00 PM (Previous Night)"
                      value={menuForm.cutoffTime}
                      onChange={(e) => setMenuForm({ ...menuForm, cutoffTime: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                {/* Chef Special Checkbox */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem' }}>
                  <input
                    type="checkbox"
                    checked={menuForm.isSpecial}
                    onChange={(e) => setMenuForm({ ...menuForm, isSpecial: e.target.checked })}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <span>Mark as <strong>Chef's Special Feast</strong> (highlights card)</span>
                </label>
              </div>

              <div style={{
                marginTop: '24px',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px'
              }}>
                <button
                  type="button"
                  onClick={() => setMenuModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn btn-primary"
                >
                  {actionLoading ? 'Saving...' : 'Save Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
