import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronDown, 
  User as UserIcon, 
  ArrowLeftRight, 
  Settings, 
  HelpCircle, 
  LogOut 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProperty } from '../../context/PropertyContext';

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const { clearSelectedProperty } = useProperty();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSwitchBranch = () => {
    setProfileMenuOpen(false);
    clearSelectedProperty();
    navigate('/select-branch');
  };

  return (
    <div style={{ position: 'relative' }} ref={profileRef}>
      <button
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '4px 6px',
          borderRadius: '8px'
        }}
      >
        <div style={{
          width: '32px',
          height: '32px',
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
          A
        </div>
        <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1E293B' }}>Admin</span>
        <ChevronDown size={14} style={{ color: '#94A3B8' }} />
      </button>

      {profileMenuOpen && (
        <div style={{
          position: 'absolute',
          top: '120%',
          right: 0,
          width: '230px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
          padding: '8px',
          zIndex: 100
        }}>
          {/* User card header */}
          <div style={{ padding: '8px 10px 12px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '10px' }}>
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
              fontSize: '0.875rem'
            }}>
              A
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>
                {user?.fullName || 'Admin'}
              </div>
              <div style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>
                {user?.email || 'admin@example.com'}
              </div>
            </div>
          </div>

          {/* Popover Actions */}
          <div style={{ padding: '6px 0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <button
              onClick={() => { setProfileMenuOpen(false); navigate('/settings'); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 10px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: 'transparent',
                color: '#334155',
                fontSize: '0.8125rem',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <UserIcon size={16} style={{ color: '#64748B' }} />
              <span>My Profile</span>
            </button>

            <button
              onClick={handleSwitchBranch}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 10px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: 'transparent',
                color: '#334155',
                fontSize: '0.8125rem',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <ArrowLeftRight size={16} style={{ color: '#2563EB' }} />
              <span style={{ color: '#2563EB', fontWeight: 600 }}>Switch PG</span>
            </button>

            <button
              onClick={() => { setProfileMenuOpen(false); navigate('/settings'); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 10px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: 'transparent',
                color: '#334155',
                fontSize: '0.8125rem',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <Settings size={16} style={{ color: '#64748B' }} />
              <span>System Settings</span>
            </button>

            <button
              onClick={() => { setProfileMenuOpen(false); alert('Help docs and support available 24/7 at support@pgadmin.com'); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 10px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: 'transparent',
                color: '#334155',
                fontSize: '0.8125rem',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <HelpCircle size={16} style={{ color: '#64748B' }} />
              <span>Help & Support</span>
            </button>
          </div>

          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px 0' }} />

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: '#EF4444',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FEF2F2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
