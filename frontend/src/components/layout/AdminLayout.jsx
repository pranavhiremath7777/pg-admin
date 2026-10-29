import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

export default function AdminLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* Top Header with Search, Switcher, Notifications & Profile */}
      <Header />

      {/* Main Workspace Container: Sidebar + Content Canvas */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Page Content Canvas */}
        <main style={{ flex: 1, padding: '28px 32px', overflowY: 'auto', backgroundColor: '#F8FAFC' }}>
          <Outlet />
        </main>
      </div>

      {/* Subtle Bottom Footer */}
      <Footer />
    </div>
  );
}
