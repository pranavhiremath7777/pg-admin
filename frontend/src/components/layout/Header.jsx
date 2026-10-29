import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import BranchSwitcher from './BranchSwitcher';
import NotificationsDropdown from './NotificationsDropdown';
import ProfileMenu from './ProfileMenu';

export default function Header() {
  const navigate = useNavigate();
  const [headerSearch, setHeaderSearch] = useState('');

  return (
    <header style={{
      height: '64px',
      backgroundColor: '#FFFFFF',
      borderBottom: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      {/* Left Side: Logo & Branch Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Logo */}
        <div 
          onClick={() => navigate('/dashboard')} 
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
        >
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Home size={18} strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: '1.125rem', fontWeight: 800, color: '#1E293B', letterSpacing: '-0.02em' }}>
            PG Admin
          </span>
        </div>

        <div style={{ height: '24px', width: '1px', backgroundColor: '#E2E8F0' }} />

        {/* Branch Switcher Dropdown */}
        <BranchSwitcher />
      </div>

      {/* Center: Global Search Bar */}
      <div style={{
        flex: '1',
        maxWidth: '380px',
        margin: '0 24px',
        position: 'relative'
      }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        <input
          type="text"
          placeholder="Search by name, room or phone..."
          value={headerSearch}
          onChange={(e) => setHeaderSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '7px 12px 7px 36px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            fontSize: '0.8125rem',
            color: '#1E293B',
            outline: 'none',
            transition: 'border-color 0.15s'
          }}
          onFocus={(e) => e.target.style.borderColor = '#2563EB'}
          onBlur={(e) => e.target.style.borderColor = '#E2E8F0'}
        />
      </div>

      {/* Right Side: Notification Bell & Profile Popover */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <NotificationsDropdown />
        <ProfileMenu />
      </div>
    </header>
  );
}
