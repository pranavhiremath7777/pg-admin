import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useProperty } from '../../../context/PropertyContext';
import { 
  Home, 
  MapPin, 
  DoorOpen, 
  Users, 
  ArrowRight, 
  Plus, 
  LogOut, 
  Bell, 
  CheckCircle2, 
  X,
  Building2
} from 'lucide-react';

export default function SelectBranchPage() {
  const { user, logout } = useAuth();
  const { properties, selectProperty, createProperty, loading } = useProperty();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    propertyCode: '',
    addressLine: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    managerName: '',
    managerPhone: '',
    totalFloors: 3,
    lateFeePerDay: 100,
    noticePeriodDays: 30
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSelect = (property) => {
    selectProperty(property);
    navigate('/dashboard');
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await createProperty(formData);
      if (res.success) {
        setShowModal(false);
        selectProperty(res.data);
        navigate('/dashboard');
      } else {
        setError(res.message || 'Failed to create PG property');
      }
    } catch (err) {
      setError('An error occurred while creating branch');
    } finally {
      setSubmitting(false);
    }
  };

  // Preset sample details for visual parity with Screen 2 if properties have sparse mock info
  const getBranchMeta = (prop, index) => {
    const addresses = ['Koramangala, Bengaluru', 'HSR Layout, Bengaluru', 'Indiranagar, Bengaluru'];
    const roomsCount = [38, 24, 30];
    const residentsCount = [36, 22, 28];

    return {
      address: prop.addressLine ? `${prop.addressLine}, ${prop.city}` : addresses[index % addresses.length],
      rooms: roomsCount[index % roomsCount.length],
      residents: residentsCount[index % residentsCount.length],
      status: 'Active'
    };
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F8FAFC',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* Top Header */}
      <header style={{
        height: '64px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 36px',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}>
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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

        {/* Right User Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748B',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Notifications"
          >
            <Bell size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '34px',
              height: '34px',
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
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>
                {user?.fullName || 'Admin'}
              </span>
              <span style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>
                {user?.email || 'admin@example.com'}
              </span>
            </div>
          </div>

          <button
            onClick={() => { logout(); navigate('/login'); }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#94A3B8',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              marginLeft: '4px'
            }}
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Center Canvas */}
      <main style={{
        flex: 1,
        maxWidth: '820px',
        width: '100%',
        margin: '0 auto',
        padding: '48px 24px'
      }}>
        {/* Welcome Headline */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.fullName || 'Admin'}!
          </h1>
          <p style={{ fontSize: '0.9375rem', color: '#64748B', marginTop: '6px' }}>
            Select a PG to continue
          </p>
        </div>

        {/* Property Cards Stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {properties && properties.length > 0 ? (
            properties.map((prop, index) => {
              const meta = getBranchMeta(prop, index);
              return (
                <div
                  key={prop.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '20px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#2563EB';
                    e.currentTarget.style.boxShadow = '0 6px 12px -2px rgba(37, 99, 235, 0.08), 0 3px 6px -2px rgba(37, 99, 235, 0.05)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0';
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                  onClick={() => handleSelect(prop)}
                >
                  {/* Left: Building Image + Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{
                      width: '90px',
                      height: '80px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      backgroundColor: '#F1F5F9',
                      flexShrink: 0
                    }}>
                      <img
                        src="/images/pg_building.jpg"
                        alt={prop.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                          {prop.name}
                        </h3>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          backgroundColor: '#DCFCE7',
                          color: '#166534'
                        }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22C55E' }} />
                          Active
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#64748B' }}>
                        <MapPin size={14} style={{ color: '#94A3B8' }} />
                        <span>{meta.address}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '2px', fontSize: '0.8125rem' }}>
                        <div>
                          <strong style={{ color: '#0F172A', fontWeight: 700 }}>{meta.rooms}</strong>
                          <span style={{ color: '#64748B', marginLeft: '4px' }}>Rooms</span>
                        </div>
                        <div>
                          <strong style={{ color: '#0F172A', fontWeight: 700 }}>{meta.residents}</strong>
                          <span style={{ color: '#64748B', marginLeft: '4px' }}>Residents</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Open Button */}
                  <div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(prop);
                      }}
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
                      <span>Open</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{
              padding: '48px',
              textAlign: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              color: '#64748B'
            }}>
              <Building2 size={36} style={{ color: '#94A3B8', marginBottom: '12px' }} />
              <p>No PG properties found. Add your first PG to begin.</p>
            </div>
          )}

          {/* Add New PG Button / Dashed Card */}
          <button
            onClick={() => setShowModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '16px',
              backgroundColor: '#FFFFFF',
              border: '1.5px dashed #CBD5E1',
              borderRadius: '12px',
              color: '#2563EB',
              fontSize: '0.9375rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
              marginTop: '4px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#2563EB';
              e.currentTarget.style.backgroundColor = '#EFF6FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#CBD5E1';
              e.currentTarget.style.backgroundColor = '#FFFFFF';
            }}
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Add New PG</span>
          </button>
        </div>
      </main>

      {/* Modal: Add New PG */}
      {showModal && (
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
          padding: '20px',
          zIndex: 100
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            maxWidth: '520px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Add New PG Property
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '2px' }}>
                  Register a new branch under your management organization.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#FEF2F2',
                color: '#DC2626',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                marginBottom: '16px'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleCreateBranch} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  PG Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maple PG"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Branch Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MPG-01"
                    value={formData.propertyCode}
                    onChange={(e) => setFormData({ ...formData, propertyCode: e.target.value.toUpperCase() })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Area / Locality
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Indiranagar"
                    value={formData.addressLine}
                    onChange={(e) => setFormData({ ...formData, addressLine: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Total Floors
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalFloors}
                    onChange={(e) => setFormData({ ...formData, totalFloors: Number(e.target.value) })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '9px 16px',
                    backgroundColor: '#F1F5F9',
                    color: '#475569',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '9px 20px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  {submitting ? 'Creating...' : 'Create PG'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
