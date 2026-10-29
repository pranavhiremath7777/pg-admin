import React from 'react';

export default function Footer() {
  return (
    <footer style={{
      height: '44px',
      backgroundColor: '#FFFFFF',
      borderTop: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      fontSize: '0.75rem',
      color: '#64748B',
      flexShrink: 0
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>© {new Date().getFullYear()} PG Admin Management System</span>
        <span>•</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span style={{
            display: 'inline-block',
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: '#10B981'
          }} />
          All systems operational
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <a 
          href="#help" 
          onClick={(e) => { e.preventDefault(); alert('Support: support@pgadmin.com'); }}
          style={{ color: '#64748B', textDecoration: 'none' }}
        >
          Support
        </a>
        <a 
          href="#terms" 
          onClick={(e) => { e.preventDefault(); }}
          style={{ color: '#64748B', textDecoration: 'none' }}
        >
          Privacy & Terms
        </a>
        <span style={{ color: '#94A3B8' }}>v1.0.0</span>
      </div>
    </footer>
  );
}
