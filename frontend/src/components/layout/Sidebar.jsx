import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutGrid, 
  Users, 
  Bed, 
  Receipt, 
  Wrench, 
  UserCheck, 
  TrendingDown, 
  BarChart2, 
  UtensilsCrossed, 
  Shield, 
  Bell, 
  Settings 
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/tenants', label: 'Residents', icon: Users },
  { to: '/rooms', label: 'Rooms', icon: Bed },
  { to: '/billing', label: 'Payments', icon: Receipt },
  { to: '/complaints', label: 'Complaints', icon: Wrench },
  { to: '/staff', label: 'Staff', icon: UserCheck },
  { to: '/expenses', label: 'Expenses', icon: TrendingDown },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
  { to: '/mess', label: 'Mess Planner', icon: UtensilsCrossed },
  { to: '/visitors', label: 'Gate & Visitors', icon: Shield },
  { to: '/notices', label: 'Notices', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Sidebar() {
  return (
    <aside style={{
      width: '210px',
      backgroundColor: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      padding: '16px 10px',
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      flexShrink: 0
    }}>
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 12px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '0.8125rem',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? '#2563EB' : '#64748B',
              backgroundColor: isActive ? '#EFF6FF' : 'transparent',
              transition: 'all 0.15s'
            })}
          >
            <Icon size={17} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </aside>
  );
}
