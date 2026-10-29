import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PropertyProvider, useProperty } from './context/PropertyContext';
import AdminLayout from './components/layout/AdminLayout';
import LoginPage from './features/auth/pages/LoginPage';
import SelectBranchPage from './features/properties/pages/SelectBranchPage';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import TenantsPage from './features/tenants/pages/TenantsPage';
import BedMatrixPage from './features/inventory/pages/BedMatrixPage';
import BillingPage from './features/billing/pages/BillingPage';
import ComplaintsPage from './features/complaints/pages/ComplaintsPage';
import StaffPage from './features/staff/pages/StaffPage';
import ReportsPage from './features/reports/pages/ReportsPage';
import SettingsPage from './features/settings/pages/SettingsPage';
import ExpensesPage from './features/expenses/pages/ExpensesPage';
import MessPlannerPage from './features/mess/pages/MessPlannerPage';
import VisitorsPage from './features/visitors/pages/VisitorsPage';
import NoticesPage from './features/notices/pages/NoticesPage';

// Requires user to be logged in
function AuthGuard({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Requires user to be logged in AND to have chosen a branch
function BranchRequiredGuard({ children }) {
  const { isAuthenticated } = useAuth();
  const { selectedProperty, loading } = useProperty();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If local storage has a saved branch and properties are still loading, wait briefly
  const savedPropId = localStorage.getItem('stayhub_selected_property_id');
  if (loading && savedPropId && !selectedProperty) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        color: '#64748B',
        fontSize: '0.9375rem',
        fontFamily: 'Inter, system-ui, sans-serif'
      }}>
        Loading your PG workspace...
      </div>
    );
  }

  // If no branch is selected, strictly redirect to branch selector
  if (!selectedProperty) {
    return <Navigate to="/select-branch" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Branch Selection Page (Post-login landing screen) */}
      <Route
        path="/select-branch"
        element={
          <AuthGuard>
            <SelectBranchPage />
          </AuthGuard>
        }
      />

      {/* Redirect legacy /properties to branch selection page */}
      <Route path="/properties" element={<Navigate to="/select-branch" replace />} />

      {/* Protected Admin Console Routes (Branch selection strictly required) */}
      <Route
        path="/"
        element={
          <BranchRequiredGuard>
            <AdminLayout />
          </BranchRequiredGuard>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="tenants" element={<TenantsPage />} />
        <Route path="residents" element={<TenantsPage />} />
        <Route path="rooms" element={<BedMatrixPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="payments" element={<BillingPage />} />
        <Route path="complaints" element={<ComplaintsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="mess" element={<MessPlannerPage />} />
        <Route path="visitors" element={<VisitorsPage />} />
        <Route path="notices" element={<NoticesPage />} />
      </Route>

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PropertyProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </PropertyProvider>
    </AuthProvider>
  );
}
