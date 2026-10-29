import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  DollarSign, 
  Wrench, 
  CheckCircle2, 
  UserCheck, 
  Users 
} from 'lucide-react';

export default function NotificationsDropdown() {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationTab, setNotificationTab] = useState('ALL');
  const notificationsRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = [
    {
      id: 1,
      category: 'RENT',
      title: 'Rent payment overdue',
      description: 'Rohit Sharma • ₹8,500 pending',
      time: '10 min ago',
      color: '#EF4444',
      icon: DollarSign
    },
    {
      id: 2,
      category: 'COMPLAINTS',
      title: 'New complaint reported',
      description: 'Room 204 • Bathroom leakage',
      time: '1 hour ago',
      color: '#F59E0B',
      icon: Wrench
    },
    {
      id: 3,
      category: 'PAYMENTS',
      title: 'Payment received',
      description: 'Arjun Kumar • ₹8,500 via UPI',
      time: '2 hours ago',
      color: '#10B981',
      icon: CheckCircle2
    },
    {
      id: 4,
      category: 'SYSTEM',
      title: 'Maintenance completed',
      description: 'AC service • Room 102 completed by staff',
      time: '3 hours ago',
      color: '#3B82F6',
      icon: UserCheck
    },
    {
      id: 5,
      category: 'RENT',
      title: 'New resident registered',
      description: 'Neha Singh • Room 101, Bed A',
      time: 'Yesterday',
      color: '#8B5CF6',
      icon: Users
    }
  ];

  const filteredNotifications = notificationTab === 'ALL'
    ? notifications
    : notifications.filter(n => n.category === notificationTab);

  return (
    <div style={{ position: 'relative' }} ref={notificationsRef}>
      <button
        onClick={() => setNotificationsOpen(!notificationsOpen)}
        style={{
          position: 'relative',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '6px',
          borderRadius: '8px',
          color: '#64748B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        title="Notifications"
      >
        <Bell size={19} />
        <span style={{
          position: 'absolute',
          top: '4px',
          right: '4px',
          width: '8px',
          height: '8px',
          backgroundColor: '#EF4444',
          borderRadius: '50%'
        }} />
      </button>

      {notificationsOpen && (
        <div style={{
          position: 'absolute',
          top: '120%',
          right: '-40px',
          width: '380px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '14px',
          boxShadow: '0 15px 30px -5px rgba(0, 0, 0, 0.12)',
          zIndex: 100,
          overflow: 'hidden'
        }}>
          <div style={{ padding: '16px 18px 12px', borderBottom: '1px solid #F1F5F9' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: '#0F172A' }}>
                Notifications
              </h4>
              <span style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: 600, cursor: 'pointer' }}>
                Mark all as read
              </span>
            </div>

            {/* Tabs: All, Rent, Complaints, Payments, System */}
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
              {[
                { key: 'ALL', label: 'All' },
                { key: 'RENT', label: 'Rent (2)' },
                { key: 'COMPLAINTS', label: 'Complaints (1)' },
                { key: 'PAYMENTS', label: 'Payments (1)' },
                { key: 'SYSTEM', label: 'System (1)' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setNotificationTab(tab.key)}
                  style={{
                    padding: '4px 10px',
                    border: 'none',
                    borderRadius: '14px',
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    backgroundColor: notificationTab === tab.key ? '#2563EB' : '#F1F5F9',
                    color: notificationTab === tab.key ? '#FFFFFF' : '#64748B',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications list */}
          <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
            {filteredNotifications.map(n => {
              const IconComponent = n.icon;
              return (
                <div
                  key={n.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '12px 18px',
                    borderBottom: '1px solid #F8FAFC',
                    cursor: 'pointer',
                    transition: 'background-color 0.1s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: `${n.color}15`,
                    color: n.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <IconComponent size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A' }}>{n.title}</span>
                      <span style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>{n.time}</span>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '0.75rem', color: '#64748B', lineHeight: 1.3 }}>
                      {n.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
